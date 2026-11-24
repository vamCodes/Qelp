import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { HttpError } from "../utils/httpError.js";

//every error becomes a JSON response.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // Errors we threw on purpose, like HttpError(404, "...")
  // this will be used when we create apis and the user sends a request to a resource that does not exist.
  if (err instanceof HttpError) { // we have extended this class remember.
    return res.status(err.status).json({ error: { message: err.message } });
  }

  // Mongoose validation failed (a required field is missing, a bad enum value...)
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: { message: "Validation failed", details } });
  }

  // A bad id, like /api/activities/not-an-id
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: { message: `Invalid value for ${err.path}` } });
  }

  // Duplicate value in a unique index (MongoDB error code 11000)
  if (typeof err === "object" && err !== null && (err as { code?: number }).code === 11000) {
    return res.status(409).json({ error: { message: "That value already exists" } });
  }

  // Anything else is a bug. Log it, but do not leak details to the client.
  console.error(err);
  return res.status(500).json({ error: { message: "Internal server error" } });
}