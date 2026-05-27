import React from "react";
import { Link, NavLink } from "react-router-dom";
import { Bot, CalendarDays, ChevronDown, LayoutDashboard, LogOut, Sparkles, Ticket, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
          <div className="profile-menu">
            <button className="profile-trigger" title="Open profile menu">
              <span className="avatar">{initials || <UserRound size={18} />}</span>
              <span className="profile-copy">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
              <ChevronDown size={16} />
            </button>
            <div className="profile-dropdown">
              <Link to={user.role === "organiser" ? "/organizer" : user.role === "admin" ? "/admin" : "/my-tickets"}>
                Dashboard
              </Link>
              {user.role === "attendee" && <Link to="/recommendations">AI recommendations</Link>}
              <button onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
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
