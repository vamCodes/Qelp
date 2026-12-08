import { Schema, model, type InferSchemaType } from "mongoose";

// profile: weak entity, has_profile is 1:1 and total -> embedded, required
const profileSchema = new Schema(
  {
    fitness_level: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
    goals: { type: [String], default: [] },
    pronouns: { type: String, trim: true, maxlength: 40 },
    bio: { type: String, maxlength: 500 },
    sexuality:    { type: String, enum: ["lesbian","gay","bisexual","pansexual","asexual","queer","straight","questioning"] },
    avatar:       { type: String, default: "orb" },
    ring:         { type: String, default: "none" },
    visibility: { type: String, enum: ["public", "private"], default: "private" },
  },
  { _id: false }
);

const userSchema = new Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  password_hash: { type: String, required: true, select: false },
  role: { type: String, enum: ["member", "moderator", "admin"], default: "member" },
  profile: { type: profileSchema, required: true },
  created_at: { type: Date, default: Date.now, immutable: true },
});

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User = model("User", userSchema);