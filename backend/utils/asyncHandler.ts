import type { NextFunction, Request, RequestHandler, Response } from "express";

// Express 4 does not catch errors thrown inside async handlers.
// This wrapper passes them to the error handler instead of crashing.
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

