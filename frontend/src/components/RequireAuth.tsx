"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";

// Удобство для интерфейса, а не защита: настоящую проверку делает бэкенд (401/403).
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-zinc-500">Загрузка…</p>;
  if (!user)
    return (
      <p className="rounded-lg bg-zinc-100 p-4 dark:bg-zinc-900">
        Чтобы загружать видео,{" "}
        <Link href="/login" className="text-blue-600 hover:underline">
          войдите или зарегистрируйтесь
        </Link>
        .
      </p>
    );
  return children;
}
