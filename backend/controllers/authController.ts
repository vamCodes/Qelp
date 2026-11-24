import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";
import { createToken } from "../utils/jwt.js";

// safe user is a signature that we have to return to the client without passpword changes.
function toSafeUser(user: { toObject(): Record<string, unknown> }) {
  const u = user.toObject();
  return {
    id: String(u._id),
    username: u.username,
    email: u.email,
    role: u.role,
    profile: u.profile,
    created_at: u.created_at,
  };
}
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    throw new HttpError(400, "email and password are required");
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new HttpError(401, "Invalid credentials");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select("+password_hash");
    if (!user) {
  throw new HttpError(401, "Invalid credentials");
}

const passwordHash = user.get("password_hash") as string;

  // Same response whether the email is unknown or the password is wrong.
  if (!(await bcrypt.compare(password, passwordHash))) {
    throw new HttpError(401, "Invalid credentials");
  }

  return res.json({
    token: createToken(String(user._id)),
    user: toSafeUser(user),
  });
});
export const register = asyncHandler(async (req, res) => {
  // accept them from req.body

  const { username, email, password, profile } = req.body ?? {};

  if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
    throw new HttpError(400, "username, email and password are required");
  }
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new HttpError(400, "password must be at least 8 characters and at most 72 bytes");
  }
  if (typeof profile !== "object" || profile === null) {
    throw new HttpError(400, "profile is required");
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    username,
    email,
    password_hash,
    // role is never read from the request: new accounts are always members
    profile: {
      fitness_level: profile.fitness_level,
      goals: profile.goals,
      pronouns: profile.pronouns,
      bio: profile.bio,
      visibility: profile.visibility,
    },
  });

  return res.status(201).json({
    token: createToken(String(user._id)),
    user: toSafeUser(user),
  });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, "Authentication required");
  }
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new HttpError(404, "User not found");
  }
  return res.json({ user: toSafeUser(user) });
});
