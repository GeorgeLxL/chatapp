import type { Request, Response, NextFunction } from "express";

// Minimal "auth" for a learning project: the client sends the logged-in user's
// id in the `x-user-id` header. No tokens/sessions — just enough to know who is
// asking. Replace with real auth later if you want.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  const raw = req.header("x-user-id");
  const userId = Number(raw);

  if (!raw || Number.isNaN(userId)) {
    return res.status(401).json({ error: "Missing or invalid x-user-id header" });
  }

  req.userId = userId;
  next();
}
