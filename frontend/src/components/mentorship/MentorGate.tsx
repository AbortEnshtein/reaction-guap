"use client";

import { useAuth } from "../AuthProvider";
import { RequireAuth } from "../RequireAuth";
import { Icon } from "../ui/Icon";

/** Менторство — только для почты вуза (и админа). Настоящая проверка — на бэкенде (403). */
export function MentorGate({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth what="участвовать в менторстве">
      <UniversityOnly>{children}</UniversityOnly>
    </RequireAuth>
  );
}

function UniversityOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user && (user.is_university || user.role === "admin")) return children;
  return (
    <div className="panel flex flex-col items-start gap-3 p-8">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <Icon name="cap" className="size-6 text-lime" /> Только для студентов и преподавателей ГУАП
      </h2>
      <p className="text-ink-2">
        Менторство доступно аккаунтам с почтой вуза (<b className="text-ink">…@guap.ru</b>). Вы вошли как{" "}
        <b className="text-ink">{user?.name}</b> — зарегистрируйтесь с университетской почтой, чтобы оставлять заявки и
        откликаться на них.
      </p>
    </div>
  );
}
