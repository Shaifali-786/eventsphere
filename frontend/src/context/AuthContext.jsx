// import { createContext, useContext, useEffect, useMemo, useState } from "react";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import { api } from "../services/api";

const AuthContext = createContext(null);

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(() => {
//     const saved = localStorage.getItem("eventsphere_user");
//     return saved ? JSON.parse(saved) : null;
//   });
//   const [loading, setLoading] = useState(false);

  export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("eventsphere_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem("eventsphere_user");
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("eventsphere_token")) return;

    api("/auth/me")
      .then(({ user: freshUser }) => {
        setUser(freshUser);
        localStorage.setItem("eventsphere_user", JSON.stringify(freshUser));
      })
      .catch(() => {
        localStorage.removeItem("eventsphere_token");
        localStorage.removeItem("eventsphere_user");
        setUser(null);
      });
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem("eventsphere_token", data.token);
      localStorage.setItem("eventsphere_user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const data = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      localStorage.setItem("eventsphere_token", data.token);
      localStorage.setItem("eventsphere_user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("eventsphere_token");
    localStorage.removeItem("eventsphere_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
