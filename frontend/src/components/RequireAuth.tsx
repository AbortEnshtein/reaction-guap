"use client";

import { useAuth } from "./AuthProvider";
import { AuthLink } from "./auth/AuthLink";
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
          {/* после входа вернём сюда же, вместе с параметрами адреса (предвыбор заявки и т.п.) */}
          <AuthLink to="/login" className="btn btn-neon">
            ✦ Войти
          </AuthLink>
          <AuthLink to="/register" className="btn btn-ghost min-h-13">
            Регистрация
          </AuthLink>
        </div>
      </div>
    );
  return children;
}
