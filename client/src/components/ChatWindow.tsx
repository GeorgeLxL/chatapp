import { useEffect, useRef, useState } from "react";
import * as api from "../api";
import { connectSocket, getSocket } from "../socket";
import type { Message, Selection, User } from "../types";

interface Props {
  me: User;
  selection: Selection;
}

export function ChatWindow({ me, selection }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const title =
    selection.type === "all" ? "# all" : `@ ${selection.user.username}`;

  // Load history from the REST API whenever the selected conversation changes.
  useEffect(() => {
    let cancelled = false;
    const load =
      selection.type === "all"
        ? api.getBroadcastHistory(me.id)
        : api.getDmHistory(me.id, selection.user.id);

    load.then((history) => {
      if (!cancelled) setMessages(history);
    });

    return () => {
      cancelled = true;
    };
  }, [me.id, selection]);

  // Auto-scroll to the newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // SOCKET.IO — RECEIVING (broadcast only).
  // Append incoming broadcast messages while we're viewing #all.
  useEffect(() => {
    const socket = connectSocket(me.id);

    function onMessage(msg: Message) {
      // Broadcast messages (recipientId === null) go to everyone in #all; DMs only go to the sender + recipient.
      // DM messages (recipientId !== null) go only to the sender + recipient, 
      // and only if we're viewing that DM thread.
      if (selection.type === "all" && msg.recipientId === null) {
        setMessages((prev) => [...prev, msg]);
      } else {
        setMessages((prev) => {
          if (
            selection.type === "dm" &&
            msg.recipientId !== null &&
            ((msg.senderId === selection.user.id && msg.recipientId === me.id) ||
              (msg.senderId === me.id && msg.recipientId === selection.user.id))
          ) {
            return [...prev, msg];
          }
          return prev;
        });
      }
    }

    socket.on("chat:message", onMessage);
    socket.on("chat:dm", onMessage);
    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:dm", onMessage);
    };
  }, [me.id, selection]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;

    if (selection.type === "all") {
      // BROADCAST: emit to the server; don't push locally — the server echoes
      // it back via "chat:message" so every client (incl. us) stays in sync.
      getSocket()?.emit("chat:message", { content });
    } else {
      // DM: emit to the server; the server sends it only to the recipient + sender.
      getSocket()?.emit("chat:dm", { content, recipientId: selection.user.id });
    }

    setDraft("");
  }

  return (
    <main className="chat">
      <header className="chat-head">{title}</header>

      <div className="messages">
        {messages.length === 0 && (
          <p className="empty">No messages yet.</p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`message ${msg.senderId === me.id ? "mine" : ""}`}
          >
            <span className="author">{msg.sender.username}</span>
            <span className="bubble">{msg.content}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="composer" onSubmit={handleSend}>
        <input
          placeholder={`Message ${title}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </main>
  );
}
