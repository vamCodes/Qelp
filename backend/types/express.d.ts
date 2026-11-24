declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: "member" | "moderator" | "admin" };
    }
  }
}

export {};