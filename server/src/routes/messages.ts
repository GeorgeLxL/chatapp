import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireUser } from "../middleware/auth.js";

export const messagesRouter = Router();

const include = {
  sender: { select: { id: true, username: true } },
} as const;

// GET /api/messages/all — broadcast history (#all channel).
messagesRouter.get("/all", requireUser, async (_req, res) => {
  const messages = await prisma.message.findMany({
    where: { recipientId: null },
    include,
    orderBy: { createdAt: "asc" },
  });

  res.json(messages);
});

// GET /api/messages/dm/:peerId — DM history between the caller and :peerId.
messagesRouter.get("/dm/:peerId", requireUser, async (req, res) => {
  const me = req.userId!;
  const peerId = Number(req.params.peerId);
  if (Number.isNaN(peerId)) {
    return res.status(400).json({ error: "invalid peerId" });
  }

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: me, recipientId: peerId },
        { senderId: peerId, recipientId: me },
      ],
    },
    include,
    orderBy: { createdAt: "asc" },
  });

  res.json(messages);
});
