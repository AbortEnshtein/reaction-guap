"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { Loading } from "./ui/Loading";

// Удобство для интерфейса, а не защита: настоящую проверку делает бэкенд (401/403).
export function RequireAuth({ children, what = "продолжить" }: { children: React.ReactNode; what?: string }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user)
    return (
      <div className="panel flex flex-col items-start gap-4 p-8">
        <h2 className="font-display text-xl font-bold">Нужно войти</h2>
        <p className="text-ink-2">Чтобы {what}, войдите или зарегистрируйтесь.</p>
        <div className="flex gap-3">
          <Link href="/login" className="btn btn-neon">
            ✦ Войти
          </Link>
          <Link href="/register" className="btn btn-ghost min-h-13">
            Регистрация
          </Link>
        </div>
      </div>
    );
  return children;
}
