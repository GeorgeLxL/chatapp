import { createServer } from "node:http";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { prisma } from "./prisma.js";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { messagesRouter } from "./routes/messages.js";

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Server is running");
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/messages", messagesRouter);

// Express needs to share the raw HTTP server with Socket.IO so the WebSocket
// upgrade requests hit the same port.
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: CLIENT_ORIGIN } });

io.on("connection", (socket) => {
  // The client tells us who it is during the handshake (socket.ts -> auth).
  const userId = Number(socket.handshake.auth?.userId);
  socket.join(String(userId));
  console.log(`+ socket ${socket.id} connected (user ${userId})`);

  // BROADCAST ONLY. recipientId is null => goes to everyone on #all.
  socket.on("chat:message", async (payload: { content: string }) => {
    const content = payload?.content?.trim();
    if (!content || !userId) return;

    const saved = await prisma.message.create({
      data: { content, senderId: userId, recipientId: null },
      include: { sender: { select: { id: true, username: true } } },
    });

    // io.emit -> every connected client, including the sender.
    io.emit("chat:message", saved);
  });

  // DM ONLY. recipientId is not null => goes only to the sender + recipient.
  socket.on("chat:dm", async (payload: { content: string; recipientId: number }) => {
    const { content, recipientId } = payload;
    if (!content || !userId || userId === recipientId) return;

    const saved = await prisma.message.create({
      data: { content, senderId: userId, recipientId },
      include: { sender: { select: { id: true, username: true } }, recipient: { select: { id: true, username: true } } },
    });

    io.to(String(recipientId)).to(String(userId)).emit("chat:dm", saved);
  });


  socket.on("disconnect", (reason) => {
    console.log(`- socket ${socket.id} disconnected (${reason})`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
