import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";
import { verifyToken } from "../utils/jwt.js";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new HttpError(401, "Authentication required");
  }

  let userId: string;
  try {
    userId = verifyToken(header.slice("Bearer ".length));
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }

  // Look the user up, so a deleted account cannot keep using an old token,
  // and so we always have the current role.
  const user = await User.findById(userId).select("role");
  if (!user) {
    throw new HttpError(401, "Account no longer exists");
  }

  req.user = {
    id: String(user._id),
    role: user.get("role") as "member" | "moderator" | "admin",
  };
  next();
});