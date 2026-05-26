import React from "react";
import { Link, NavLink } from "react-router-dom";
import { Bot, CalendarDays, LayoutDashboard, LogOut, Sparkles, Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <Link className="brand" to="/">
        <Sparkles size={24} />
        <span>EventSphere</span>
      </Link>

      <nav className="nav">
        <NavLink className={navClass} to="/events">
          <CalendarDays size={18} />
          Events
        </NavLink>
        {user?.role === "attendee" && (
          <>
            <NavLink className={navClass} to="/my-tickets">
              <Ticket size={18} />
              Tickets
            </NavLink>
            <NavLink className={navClass} to="/recommendations">
              <Bot size={18} />
              AI Picks
            </NavLink>
          </>
        )}
        {user?.role === "organiser" && (
          <NavLink className={navClass} to="/organizer">
            <LayoutDashboard size={18} />
            Organizer
          </NavLink>
        )}
        {user?.role === "admin" && (
          <NavLink className={navClass} to="/admin">
            <LayoutDashboard size={18} />
            Admin
          </NavLink>
        )}
      </nav>

      <div className="auth-actions">
        {user ? (
          <>
            <span className="user-pill">{user.name}</span>
            <button className="icon-button" onClick={logout} title="Log out">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <Link className="ghost-button" to="/login">
              Login
            </Link>
            <Link className="primary-button" to="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
