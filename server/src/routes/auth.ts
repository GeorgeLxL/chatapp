import { Router } from "express";
import { prisma } from "../prisma.js";

export const authRouter = Router();

// POST /api/auth/register  { username, password }
authRouter.post("/register", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return res.status(409).json({ error: "username already taken" });
  }

  const user = await prisma.user.create({
    data: { username, password },
    select: { id: true, username: true },
  });

  res.status(201).json(user);
});

// POST /api/auth/login  { username, password }
authRouter.post("/login", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "invalid credentials" });
  }

  res.json({ id: user.id, username: user.username });
});
