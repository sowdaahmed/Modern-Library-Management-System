import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("auth");
    if (saved) {
      try {
        const { user: u, token: t } = JSON.parse(saved);
        if (u && t) {
          setUser(u);
          setToken(t);
        }
      } catch {
        localStorage.removeItem("auth");
      }
    }
  }, []);

  const login = (u, t) => {
    // Ensure hardcoded admin always has role "admin"
    const normalizedUser =
      u?.email === "ayanmoha4949@gmail.com"
        ? { ...u, role: "admin" }
        : u;

    setUser(normalizedUser);
    setToken(t);
    localStorage.setItem("auth", JSON.stringify({ user: normalizedUser, token: t }));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth");
  };

  const value = useMemo(
    () => ({ user, token, login, logout }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
