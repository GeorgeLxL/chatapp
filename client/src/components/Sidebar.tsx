import type { Selection, User } from "../types";

interface Props {
  me: User;
  users: User[];
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onLogout: () => void;
}

function isActive(selection: Selection, target: Selection): boolean {
  if (selection.type === "all" && target.type === "all") return true;
  if (selection.type === "dm" && target.type === "dm") {
    return selection.user.id === target.user.id;
  }
  return false;
}

export function Sidebar({ me, users, selection, onSelect, onLogout }: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <span className="me">@{me.username}</span>
        <button className="link" onClick={onLogout}>
          logout
        </button>
      </div>

      <nav className="channels">
        <button
          className={`channel ${isActive(selection, { type: "all" }) ? "active" : ""}`}
          onClick={() => onSelect({ type: "all" })}
        >
          # all
        </button>

        <div className="section-label">Direct messages</div>
        {users.map((user) => (
          <button
            key={user.id}
            className={`channel ${
              isActive(selection, { type: "dm", user }) ? "active" : ""
            }`}
            onClick={() => onSelect({ type: "dm", user })}
          >
            @ {user.username}
          </button>
        ))}
      </nav>
    </aside>
  );
}
