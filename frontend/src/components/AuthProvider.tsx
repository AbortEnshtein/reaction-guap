"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, api, type UserOut } from "@/lib/api";

type Auth = {
  user: UserOut | null;
  loading: boolean;
  setUser: (u: UserOut | null) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

// Один раз спрашиваем /me и раздаём результат всем компонентам через контекст.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserOut | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .me()
      .then(setUser)
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) console.warn("me failed", e);
      })
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(async () => {
    await api.logout().catch(() => {});
    setUser(null);
  }, []);

  return <AuthContext value={{ user, loading, setUser, logout }}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth вне AuthProvider");
  return ctx;
}
