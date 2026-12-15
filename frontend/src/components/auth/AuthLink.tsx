"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { currentPath, nextFromLocation, safeNext, withNext } from "@/lib/returnTo";

/**
 * Ссылка на вход/регистрацию, которая запоминает, откуда пришли (?next=…).
 * Адрес берём в момент клика из window.location, а не через useSearchParams: тот с cacheComponents
 * потребовал бы Suspense вокруг шапки и всех мест, где стоит ссылка.
 * keepNext — для переключателя «Вход ↔ Регистрация»: передать дальше уже имеющийся next.
 */
export function AuthLink({
  to,
  keepNext = false,
  className,
  children,
  ...rest
}: {
  to: "/login" | "/register";
  keepNext?: boolean;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  const router = useRouter();
  return (
    <Link
      href={to}
      className={className}
      {...rest}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // открыть в новой вкладке — как обычно
        e.preventDefault();
        router.push(withNext(to, keepNext ? nextFromLocation() : safeNext(currentPath())));
      }}
    >
      {children}
    </Link>
  );
}
