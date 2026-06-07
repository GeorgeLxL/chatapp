import { io, type Socket } from "socket.io-client";

// One shared socket for the whole app. We create it lazily once we know the
// logged-in user's id (sent in the handshake `auth` so the server knows who
// is connecting).
let socket: Socket | null = null;

export function connectSocket(userId: number): Socket {
  if (!socket) {
    socket = io("http://localhost:5000", { auth: { userId } });
  }
  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
