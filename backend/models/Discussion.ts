import { Schema, model, type InferSchemaType } from "mongoose";

// discussion: strong entity. starts (user 1:many) -> author_id, belongs_to (topic 1:many) -> topic_id.
const discussionSchema = new Schema({
  author_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  topic_id: { type: Schema.Types.ObjectId, ref: "Topic", required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  body: { type: String, required: true, maxlength: 10000 },
  status: { type: String, enum: ["open", "closed", "hidden"], default: "open" },
  created_at: { type: Date, default: Date.now, immutable: true },
  updated_at: { type: Date, default: Date.now },
});

discussionSchema.index({ topic_id: 1, created_at: -1 }); // discussions in a topic, newest first
discussionSchema.index({ author_id: 1 });

export type DiscussionDoc = InferSchemaType<typeof discussionSchema>;
export const Discussion = model("Discussion", discussionSchema);