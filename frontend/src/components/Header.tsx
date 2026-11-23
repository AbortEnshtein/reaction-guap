"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

const ROLE_LABEL = { user: null, moderator: "модератор", admin: "админ" } as const;

export function Header() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-4 px-4">
        <Link href="/" className="font-semibold">
          Лекции
        </Link>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {loading ? null : user ? (
            <>
              <span>
                {user.name}
                {ROLE_LABEL[user.role] && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    {ROLE_LABEL[user.role]}
                  </span>
                )}
              </span>
              <button
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
                className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Выйти
              </button>
            </>
          ) : (
            <Link href="/login" className="text-blue-600 hover:underline">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
