import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { currentUser } from "../utils/currentUser.js";
import { HttpError } from "../utils/httpError.js";

// Keep these lists in sync with frontend/src/components/avatars.ts and src/api/types.ts.
const AVATARS = [
  "orb", "moon", "cloud", "leaf", "flame", "wave", "star", "peak",
  "pebble", "bloom", "drop", "sprout", "comet", "shell", "lotus", "heart",
];
const RINGS = ["none", "rainbow", "trans", "bi", "pan", "nonbinary", "lesbian", "ace"];
const SEXUALITIES = ["lesbian", "gay", "bisexual", "pansexual", "asexual", "queer", "straight", "questioning"];

// What the app is allowed to see of a profile.
function publicProfile(profile: any) {
  const p = profile ?? {};
  return {
    display_name: p.display_name ?? null,
    pronouns: p.pronouns ?? null,
    sexuality: p.sexuality ?? null,
    avatar: p.avatar ?? "orb",
    ring: p.ring ?? "none",
  };
}

// GET /api/profile
export const getProfile = asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const user: any = await User.findById(me.id).lean();
  if (!user) throw new HttpError(404, "User not found");
  return res.json({ profile: publicProfile(user.profile) });
});

// PATCH /api/profile   (send only the fields you want to change)
// An empty string or null clears display_name, pronouns or sexuality.
export const updateProfile = asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const { display_name, pronouns, sexuality, avatar, ring } = req.body ?? {};
  const user: any = await User.findById(me.id);
  if (!user) throw new HttpError(404, "User not found");

  const text = (value: unknown, label: string, max: number): string | undefined => {
    if (value === null || value === "") return undefined; // clear it
    if (typeof value !== "string" || value.trim().length > max) {
      throw new HttpError(400, `${label} must be text up to ${max} characters`);
    }
    return value.trim();
  };

  if (display_name !== undefined) user.profile.display_name = text(display_name, "display_name", 40);
  if (pronouns !== undefined) user.profile.pronouns = text(pronouns, "pronouns", 40);
  if (sexuality !== undefined) {
    if (sexuality !== null && sexuality !== "" && !SEXUALITIES.includes(sexuality)) {
      throw new HttpError(400, `sexuality must be one of: ${SEXUALITIES.join(", ")}`);
    }
    user.profile.sexuality = sexuality || undefined;
  }
  if (avatar !== undefined) {
    if (!AVATARS.includes(avatar)) throw new HttpError(400, `avatar must be one of: ${AVATARS.join(", ")}`);
    user.profile.avatar = avatar;
  }
  if (ring !== undefined) {
    if (!RINGS.includes(ring)) throw new HttpError(400, `ring must be one of: ${RINGS.join(", ")}`);
    user.profile.ring = ring;
  }

  await user.save();
  return res.json({ profile: publicProfile(user.profile) });
});
