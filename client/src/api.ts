import type { Message, User } from "./types";

const BASE = "http://localhost:5000/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

// --- auth ---
export function register(username: string, password: string): Promise<User> {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function login(username: string, password: string): Promise<User> {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

// --- data (these send the logged-in user's id via x-user-id) ---
export function getUsers(meId: number): Promise<User[]> {
  return request("/users", { headers: { "x-user-id": String(meId) } });
}

export function getBroadcastHistory(meId: number): Promise<Message[]> {
  return request("/messages/all", { headers: { "x-user-id": String(meId) } });
}

export function getDmHistory(meId: number, peerId: number): Promise<Message[]> {
  return request(`/messages/dm/${peerId}`, {
    headers: { "x-user-id": String(meId) },
  });
}
