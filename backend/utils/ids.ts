import { isValidObjectId, Types } from "mongoose";
import { HttpError } from "./httpError.js";

// Turns an id from a URL or request body into an ObjectId, or throws a 400.
export function parseId(value: unknown, label = "id"): Types.ObjectId {
  if (typeof value !== "string" || !isValidObjectId(value)) {
    throw new HttpError(400, `invalid ${label}`);
  }
  return new Types.ObjectId(value);
}