"use client";

import { useAuth } from "./AuthProvider";
import { RequireAuth } from "./RequireAuth";
import { Icon } from "./ui/Icon";

/**
 * Разделы только для почты ГУАП (студенты @st.guap.ru, сотрудники @guap.ru) и персонала сайта.
 * Удобство интерфейса, а не защита: настоящую проверку делает бэкенд (403).
 */
export function UniversityGate({ what, children }: { what: string; children: React.ReactNode }) {
  return (
    <RequireAuth what={what}>
      <UniversityOnly what={what}>{children}</UniversityOnly>
    </RequireAuth>
  );
}

function UniversityOnly({ what, children }: { what: string; children: React.ReactNode }) {
  const { user } = useAuth();
  if (user && (user.is_university || user.role !== "user")) return children;
  return (
    <div className="panel flex flex-col items-start gap-3 p-8">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <Icon name="cap" className="size-6 text-lime" /> Только для студентов и сотрудников ГУАП
      </h2>
      <p className="text-ink-2">
        Чтобы {what}, нужен аккаунт с почтой вуза: <b className="text-ink">…@st.guap.ru</b> для студентов или{" "}
        <b className="text-ink">…@guap.ru</b> для сотрудников. Вы вошли как <b className="text-ink">{user?.name}</b> —
        это гостевой аккаунт: смотреть видео и каталог тем можно, а {what} — нет.
      </p>
    </div>
  );
}
