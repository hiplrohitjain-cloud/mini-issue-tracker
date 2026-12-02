import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  UserRound,
  CheckSquare,
} from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <CheckSquare size={25} />
        <span>Issue Tracker</span>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav>
        <NavLink to="/dashboard">
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink to="/tasks">
          <ListTodo size={18} />
          My Tasks
        </NavLink>

        <NavLink to="/profile">
          <UserRound size={18} />
          Profile
        </NavLink>
      </nav>
    </aside>
  );
}