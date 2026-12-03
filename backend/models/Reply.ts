import { Schema, model, type InferSchemaType } from "mongoose";

// reply: weak entity, identified by discussion + reply_no. REFERENCED because a thread can grow without limit.
const replySchema = new Schema({
  discussion_id: { type: Schema.Types.ObjectId, ref: "Discussion", required: true },
  reply_no: { type: Number, min: 1 }, // discriminator, assigned per discussion
  author_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  body: { type: String, required: true, maxlength: 5000 },
  created_at: { type: Date, default: Date.now, immutable: true },
});

replySchema.pre("validate", async function () {
  if (this.isNew && this.reply_no == null) {
    const last = await Reply.findOne({ discussion_id: this.discussion_id })
      .sort({ reply_no: -1 })
      .select("reply_no")
      .lean();
    this.reply_no = (last?.reply_no ?? 0) + 1;
  }
});

// weak-entity key, and it also serves "replies of a discussion, in order"
replySchema.index({ discussion_id: 1, reply_no: 1 }, { unique: true });
replySchema.index({ author_id: 1 });

export type ReplyDoc = InferSchemaType<typeof replySchema>;
export const Reply = model("Reply", replySchema);