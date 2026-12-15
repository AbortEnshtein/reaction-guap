"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ApiError, api, setUnauthorizedHandler, type UserOut } from "@/lib/api";
import { currentPath, safeNext, withNext } from "@/lib/returnTo";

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
  const router = useRouter();
  const redirecting = useRef(false); // несколько запросов сразу получат 401 — переходим один раз

  useEffect(() => {
    api
      .me()
      .then(setUser)
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) console.warn("me failed", e);
      })
      .finally(() => setLoading(false));
  }, []);

  // Сессия истекла посреди работы: сбрасываем пользователя и ведём на вход,
  // запомнив страницу (?next=) и пометив причину (&expired=1) — после входа вернёмся сюда же.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      const path = window.location.pathname;
      if (redirecting.current || path === "/login" || path === "/register") return;
      redirecting.current = true;
      const next = withNext("/login", safeNext(currentPath()));
      router.replace(next + (next.includes("?") ? "&" : "?") + "expired=1");
    });
    return () => setUnauthorizedHandler(null);
  }, [router]);

  useEffect(() => {
    if (user) redirecting.current = false; // вошли снова — следующий 401 опять приведёт на вход
  }, [user]);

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
