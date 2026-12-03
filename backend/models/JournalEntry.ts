import { Schema, model, type InferSchemaType } from "mongoose";





export const MOODS = [
  // Uplifted & Energized
  "inspired", "joyful", "excited", "confident", "grateful", "hopeful", "playful", "motivated",
  // Calm & Neutral
  "okay", "calm", "content", "focused", "relaxed", "reflective", "nostalgic",
  // Low & Heavy
  "sad", "drained", "bored", "lesser", "lonely", "numb", "unmotivated", "melancholic",
  // Tense & Overwhelmed
  "anxious", "stressed", "overwhelmed", "frustrated", "irritable", "restless",
] as const;

export type Mood = (typeof MOODS)[number];


// logs: many:many between journal_entry and activity, with duration_minutes.
// A single entry logs only a few activities, so they are EMBEDDED; each one references an Activity.
const loggedActivitySchema = new Schema(
  {
    activity_id: { type: Schema.Types.ObjectId, ref: "Activity", required: true },
    duration_minutes: { type: Number, required: true, min: 1, max: 1440 },
  },
  { _id: false }// does'nt have its own id
);

// journal_entry: weak entity, identified by owner + entry_no.
// REFERENCED by user_id because a user's entries grow without limit.
const journalEntrySchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  entry_no: { type: Number, min: 1 }, // discriminator, assigned per user
  entry_date: { type: Date, required: true },
  mood: { type: String, enum: MOODS, required: true },
  content: { type: String, required: true, maxlength: 10000 },
  is_private: { type: Boolean, default: true },
  activities: { type: [loggedActivitySchema], default: [] },
  created_at: { type: Date, default: Date.now, immutable: true },
  updated_at: { type: Date, default: Date.now },
});

// Assign the next entry_no for this user. The unique index below makes a race fail loudly.
journalEntrySchema.pre("validate", async function () {
  if (this.isNew && this.entry_no == null) {
    const last = await JournalEntry.findOne({ user_id: this.user_id })
      .sort({ entry_no: -1 })
      .select("entry_no")
      .lean();
    this.entry_no = (last?.entry_no ?? 0) + 1;
  }
});

// weak-entity key
journalEntrySchema.index({ user_id: 1, entry_no: 1 }, { unique: true });
// query: a user's entries within a date range
journalEntrySchema.index({ user_id: 1, entry_date: -1 });

export type JournalEntryDoc = InferSchemaType<typeof journalEntrySchema>;
export const JournalEntry = model("JournalEntry", journalEntrySchema);