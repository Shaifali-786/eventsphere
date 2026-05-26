import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const demoAccounts = [
  ["Attendee", "attendee@eventsphere.dev"],
  ["Organiser", "organiser@eventsphere.dev"],
  ["Admin", "admin@eventsphere.dev"]
];

export function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "attendee@eventsphere.dev", password: "Password@123" });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === "organiser" ? "/organizer" : user.role === "admin" ? "/admin" : "/events");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Welcome back</p>
        <h1>Login</h1>
        {error && <div className="alert">{error}</div>}
        <label>
          Email
          <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </label>
        <button className="primary-button full" disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>
        <div className="demo-row">
          {demoAccounts.map(([label, email]) => (
            <button type="button" key={email} onClick={() => setForm({ email, password: "Password@123" })}>
              {label}
            </button>
          ))}
        </div>
        <p>
          New here? <Link to="/register">Create account</Link>
        </p>
      </form>
    </main>
  );
}

export function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "attendee",
    interests: "Technology, AI"
  });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const user = await register({
        ...form,
        interests: form.interests.split(",").map((item) => item.trim()).filter(Boolean)
      });
      navigate(user.role === "organiser" ? "/organizer" : "/events");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Join EventSphere</p>
        <h1>Create account</h1>
        {error && <div className="alert">{error}</div>}
        <label>
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        </label>
        <label>
          Role
          <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="attendee">Attendee</option>
            <option value="organiser">Organiser</option>
          </select>
        </label>
        <label>
          Interests
          <input value={form.interests} onChange={(event) => setForm({ ...form, interests: event.target.value })} />
        </label>
        <button className="primary-button full" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>
      </form>
    </main>
  );
}
