"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { UserRole } from "@/lib/api";
import { SOON_SECTIONS } from "@/lib/sections";
import { useAuth } from "./AuthProvider";
import { AuthLink } from "./auth/AuthLink";
import { Icon, type IconName } from "./ui/Icon";

export const ROLE_LABEL: Record<UserRole, string> = {
  user: "Участник",
  moderator: "Модератор",
  admin: "Администратор",
};

// Крупное слово в шапке — как в макете: у каждой страницы своё.
function titleFor(path: string): string {
  if (path === "/") return "Главное меню";
  if (path === "/login") return "Вход";
  if (path === "/register") return "Регистрация";
  if (path === "/upload") return "Загрузка";
  if (path.startsWith("/videos/")) return "Проверка";
  if (path.startsWith("/moderation")) return "Модерация";
  if (path === "/admin") return "Служебное";
  if (path === "/topics" || path.startsWith("/topics/")) return "Темы";
  if (path.startsWith("/watch/")) return "Просмотр";
  if (path === "/mentorship/requests") return "Заявки";
  if (path === "/mentorship/new") return "Заявка";
  if (path === "/mentorship/mine") return "Мои заявки";
  if (path.startsWith("/mentorship")) return "Менторство";
  if (path.startsWith("/soon/")) return SOON_SECTIONS[path.slice("/soon/".length)]?.title ?? "Скоро";
  return "Реакция";
}

// usePathname на страницах с [id] известен только во время запроса — с cacheComponents
// такой компонент должен сидеть внутри Suspense. Поэтому чтение адреса вынесено в листья.
function PageTitle({ className }: { className: string }) {
  return <span className={className}>{titleFor(usePathname())}</span>;
}

export function Header() {
  return (
    // relative z-40: выпадающее меню профиля должно лежать поверх панелей страницы
    <header id="top" className="relative z-40 px-3 pt-3 md:px-6 md:pt-5">
      <div className="relative">
        {/* Чёрная плашка со скосом — отдельный фоновый слой. clip-path обрезает всё внутри элемента,
            поэтому содержимое (и меню профиля) лежит рядом, а не внутри него. Тень — на обёртке слоя:
            clip-path у самой плашки срезал бы и её. */}
        <div aria-hidden="true" className="absolute inset-0 [filter:drop-shadow(12px_3px_14px_rgb(78_188_124/0.4))]">
          <div className="size-full rounded-[44px] bg-black [clip-path:polygon(0_0,100%_0,calc(100%-22px)_100%,0_100%)] md:[clip-path:polygon(0_0,100%_0,calc(100%-48px)_100%,0_100%)]" />
        </div>
        <div className="relative flex items-center gap-4 py-3 pr-9 pl-5 md:gap-8 md:py-5 md:pr-20 md:pl-10">
          <Link href="/" className="shrink-0" aria-label="Реакция.ГУАП — главное меню">
            <Image
              src="/design/logo.png"
              alt="Реакция.ГУАП"
              width={633}
              height={85}
              priority
              unoptimized
              className="h-7 w-auto sm:h-9 lg:h-12"
            />
          </Link>
          <h1 className="hidden min-w-0 flex-1 md:block">
            <Suspense>
              <PageTitle className="page-title block truncate text-2xl lg:text-4xl xl:text-5xl" />
            </Suspense>
          </h1>
          <div className="ml-auto shrink-0">
            <UserChip />
          </div>
        </div>
      </div>
      {/* На узких экранах слово-заголовок не помещается в плашку — выводим его под ней */}
      <p className="mt-3 text-center md:hidden">
        <Suspense>
          <PageTitle className="page-title text-2xl" />
        </Suspense>
      </p>
    </header>
  );
}

function UserChip() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Закрываем меню кликом мимо него
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (loading) return <span className="block h-12 w-12 sm:w-44" />;

  if (!user)
    return (
      <AuthLink to="/login" aria-label="Войти" className="btn btn-ghost min-h-12 gap-3 p-1.5 sm:pr-5">
        <Avatar />
        <span className="hidden sm:inline">Войти</span>
      </AuthLink>
    );

  const staff = user.role === "moderator" || user.role === "admin";
  return (
    <div ref={box} className="relative">
      {/* Пунктирная «орбита» вокруг профиля */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Меню профиля"
        className="rounded-full border border-dashed border-lime/70 p-1.5 transition hover:border-lime"
      >
        <span className="flex items-center gap-3 rounded-full border border-neon/60 bg-[#0f2430] p-1.5 sm:pr-5">
          <Avatar />
          <span className="hidden flex-col items-start text-left sm:flex">
            <span className="max-w-40 truncate font-display text-sm font-bold">{user.name}</span>
            <span className="text-xs text-neon">{ROLE_LABEL[user.role]}</span>
          </span>
        </span>
      </button>
      {open && (
        <nav
          onClick={() => setOpen(false)}
          className="panel absolute top-full right-0 z-30 mt-2 flex w-56 flex-col gap-1 p-2 text-sm"
        >
          <MenuLink href="/upload" icon="upload">
            Загрузить видео
          </MenuLink>
          {staff && (
            <MenuLink href="/moderation" icon="shield">
              Модерация
            </MenuLink>
          )}
          {user.role === "admin" && (
            <MenuLink href="/admin" icon="wrench">
              Служебное
            </MenuLink>
          )}
          <button
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-rose hover:bg-white/5"
          >
            <Icon name="logout" className="size-4" />
            Выйти
          </button>
        </nav>
      )}
    </div>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: IconName; children: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/5">
      <Icon name={icon} className="size-4 text-neon" />
      {children}
    </Link>
  );
}

export function Avatar({ size = "size-9" }: { size?: string }) {
  return (
    <span
      className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#9be6f7,#8fb9d6_40%,#b79ce6_75%,#e4ee8c)] text-[#0f202b]`}
    >
      <Icon name="user" className="size-1/2" strokeWidth={2.2} />
    </span>
  );
}
