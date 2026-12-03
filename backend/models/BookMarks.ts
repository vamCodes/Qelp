import { Schema, model, type InferSchemaType } from "mongoose";

// bookmarks: user <-> resource, many:many with its own attribute saved_at.
// Own collection because it grows per user (like a relational join table).
const bookmarkSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  resource_id: { type: Schema.Types.ObjectId, ref: "Resource", required: true },
  saved_at: { type: Date, default: Date.now },
});

// a user can save a resource only once; also serves "my bookmarks"
bookmarkSchema.index({ user_id: 1, resource_id: 1 }, { unique: true });

export type BookmarkDoc = InferSchemaType<typeof bookmarkSchema>;
export const Bookmark = model("Bookmark", bookmarkSchema);