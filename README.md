# Socket.IO Chat App

A small learning project for practicing **Socket.IO** — real-time **broadcast** (`#all`)
and **direct messages** — built manually on top of a React + Express + Prisma stack.

## Stack

| Part   | Tech                                            |
| ------ | ----------------------------------------------- |
| Client | Vite, React, TypeScript, `socket.io-client`     |
| Server | Express, TypeScript, Socket.IO, Prisma (SQLite) |

## Project structure

```
.
├── client/   # Vite + React frontend (port 5173)
└── server/   # Express + Socket.IO + Prisma backend (port 5000)
```

## How the realtime layer works

- Each user **joins a room named after their own id** when their socket connects.
- **Broadcast** (`#all`): server saves the message, then `io.emit("chat:message", ...)`
  to every connected client.
- **Direct message**: server saves the message, then emits to the **recipient's room
  and the sender's room** — `io.to(recipientId).to(senderId).emit("chat:dm", ...)` —
  so both parties (and only them) receive it.
- Messages are persisted with Prisma; history loads over REST, live updates over the socket.

## Getting started

Requires Node.js 20+.

### 1. Server

```bash
cd server
npm install
cp .env.example .env          # Windows: copy .env.example .env
npx prisma migrate dev        # creates the SQLite DB + tables
npm run dev                   # http://localhost:5000
```

### 2. Client

```bash
cd client
npm install
npm run dev                   # http://localhost:5173
```

### 3. Try it

1. Register 2–3 users (e.g. `user1`, `user2`, `user3`).
2. Log in as each in separate browser windows/profiles.
3. Chat on **#all** (broadcast) or click a username to **DM** them.

## REST API

| Method | Route                       | Description                |
| ------ | --------------------------- | -------------------------- |
| POST   | `/api/auth/register`        | Create a user              |
| POST   | `/api/auth/login`           | Log in                     |
| GET    | `/api/users`                | List other users (sidebar) |
| GET    | `/api/messages/all`         | Broadcast history          |
| GET    | `/api/messages/dm/:peerId`  | DM history with a user     |

> ⚠️ **Learning project, not production.** Passwords are stored in plaintext and
> identity is passed via an `x-user-id` header — do not use this as-is for anything real.

## Socket events

| Event          | Direction        | Payload                          |
| -------------- | ---------------- | -------------------------------- |
| `chat:message` | client ↔ server  | `{ content }` (broadcast)        |
| `chat:dm`      | client ↔ server  | `{ content, recipientId }` (DM)  |
