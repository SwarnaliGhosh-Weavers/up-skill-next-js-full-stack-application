"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import Cookies from "js-cookie";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
}

interface AuthContextType {
  user: AuthUser | null;
  hydrated: boolean;
  setSession: (user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore user info from cookie on mount (tokens are httpOnly, handled server-side)
  useEffect(() => {
    const stored = Cookies.get("user");
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
    setHydrated(true);
  }, []);

  // Called after server action login succeeds — store user info for UI
  const setSession = (user: AuthUser) => {
    setUser(user);
    // Non-httpOnly: only stores display info (name, role), not tokens
    Cookies.set("user", JSON.stringify(user), { expires: 7, sameSite: "lax" });
  };

  const logout = () => {
    setUser(null);
    Cookies.remove("user");
    // httpOnly token cookies are cleared by the server logout action
  };

  return (
    <AuthContext.Provider value={{ user, hydrated, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
