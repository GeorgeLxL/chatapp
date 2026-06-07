import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireUser } from "../middleware/auth.js";

export const usersRouter = Router();

// GET /api/users — everyone except the caller (for the sidebar DM list).
usersRouter.get("/", requireUser, async (req, res) => {
  const users = await prisma.user.findMany({
    where: { id: { not: req.userId } },
    select: { id: true, username: true },
    orderBy: { id: "asc" },
  });

  res.json(users);
});
