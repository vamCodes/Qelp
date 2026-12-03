import { Schema, model, type InferSchemaType } from "mongoose";

// contains: many:many relationship between activity_list (weak entity) and
// activity (strong entity), with attributes added_at, position, notes.
// Embedded as items inside the list; each item references an Activity.
const itemSchema = new Schema(
  {
    activity_id: { type: Schema.Types.ObjectId, ref: "Activity", required: true },
    position: { type: Number, required: true, min: 0 },
    notes: { type: String, maxlength: 500 },
    added_at: { type: Date, default: Date.now },
  },
  { _id: false }
);

// activity_list: weak entity. Identified by its owner (owns = identifying,
// total) plus the discriminator list_name.
const activityListSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  list_name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, maxlength: 500 },
  visibility: { type: String, enum: ["public", "private"], default: "private" },
  items: { type: [itemSchema], default: [] },
  created_at: { type: Date, default: Date.now, immutable: true },
});

// weak-entity key = owner + discriminator
activityListSchema.index({ user_id: 1, list_name: 1 }, { unique: true });

// The same activity cannot appear twice in one list.
activityListSchema.path("items").validate(function (items: { activity_id: unknown }[]) {
  const ids = items.map((i) => String(i.activity_id));
  return new Set(ids).size === ids.length;
}, "An activity can only appear once per list");

export type ActivityListDoc = InferSchemaType<typeof activityListSchema>;
export const ActivityList = model("ActivityList", activityListSchema);