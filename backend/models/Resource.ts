import { Schema, model, type InferSchemaType } from "mongoose";

// resource: strong entity. tagged_with (resource <-> topic) -> topic_ids, supports (resource <-> activity) -> activity_ids.
const resourceSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  type: { type: String, enum: ["article", "video", "guide", "podcast", "other"], required: true },
  url: { type: String, required: true, match: /^https?:\/\/\S+$/ },
  summary: { type: String, required: true, maxlength: 2000 },
  published_date: { type: Date },
  topic_ids: [{ type: Schema.Types.ObjectId, ref: "Topic" }],
  activity_ids: [{ type: Schema.Types.ObjectId, ref: "Activity" }],
  created_at: { type: Date, default: Date.now, immutable: true },
});

resourceSchema.index({ topic_ids: 1 });
resourceSchema.index({ activity_ids: 1 });
resourceSchema.index({ title: "text", summary: "text" }); // search

export type ResourceDoc = InferSchemaType<typeof resourceSchema>;
export const Resource = model("Resource", resourceSchema);