import type { Request } from "express";
import { HttpError } from "./httpError.js";

// Returns the logged-in user set by the authenticate middleware, or throws a 401.
export function currentUser(req: Request) {
  if (!req.user) {
    throw new HttpError(401, "Authentication required");
  }
  return req.user;
}