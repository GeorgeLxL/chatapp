export interface User {
  id: number;
  username: string;
}

export interface Message {
  id: number;
  content: string;
  createdAt: string;
  senderId: number;
  recipientId: number | null; // null => broadcast (#all)
  sender: { id: number; username: string };
}

// Which conversation is open in the main panel.
export type Selection = { type: "all" } | { type: "dm"; user: User };
