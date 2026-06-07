import { useEffect, useState } from "react";
import * as api from "./api";
import { Login } from "./components/Login";
import { Sidebar } from "./components/Sidebar";
import { ChatWindow } from "./components/ChatWindow";
import { disconnectSocket } from "./socket";
import type { Selection, User } from "./types";
import "./App.css";

const STORAGE_KEY = "chat-user";

function App() {
  const [me, setMe] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as User) : null;
  });
  const [users, setUsers] = useState<User[]>([]);
  const [selection, setSelection] = useState<Selection>({ type: "all" });

  // Load the other users for the sidebar once logged in.
  useEffect(() => {
    if (!me) return;
    api.getUsers(me.id).then(setUsers).catch(console.error);
  }, [me]);

  function handleLogin(user: User) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    setMe(user);
  }

  function handleLogout() {
    disconnectSocket();
    localStorage.removeItem(STORAGE_KEY);
    setMe(null);
    setUsers([]);
    setSelection({ type: "all" });
  }

  if (!me) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="layout">
      <Sidebar
        me={me}
        users={users}
        selection={selection}
        onSelect={setSelection}
        onLogout={handleLogout}
      />
      <ChatWindow me={me} selection={selection} />
    </div>
  );
}

export default App;
