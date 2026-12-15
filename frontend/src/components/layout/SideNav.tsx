"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { SITE_TILES } from "@/lib/sections";
import { Icon, type IconName } from "../ui/Icon";

export type NavItem = { href: string; label: string; icon: IconName; badge?: string };

/** Левая колонка страниц из макета: навигация раздела + плитки сайта. */
export function Sidebar({ title, items, children }: { title: string; items: NavItem[]; children?: React.ReactNode }) {
  return (
    <aside className="flex flex-col gap-4">
      <nav className="panel-dark flex flex-col gap-1 p-3">
        <p className="px-2 pt-1 pb-2 text-xs font-semibold tracking-wider text-mute uppercase">{title}</p>
        {items.map((item) => (
          // Подсветка активного пункта читает адрес — на страницах с [id] это возможно
          // только во время запроса, поэтому каждый пункт в своём Suspense (cacheComponents).
          <Suspense key={item.href} fallback={<NavLink item={item} active={false} />}>
            <ActiveNavLink item={item} />
          </Suspense>
        ))}
        {children}
        <Link href="/" className="btn btn-ghost mt-2 self-start">
          ← Главное меню
        </Link>
      </nav>
      <SiteTiles />
    </aside>
  );
}

function ActiveNavLink({ item }: { item: NavItem }) {
  const path = usePathname();
  return <NavLink item={item} active={path === item.href} />;
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-3 rounded-2xl px-3 py-2.5 font-display text-sm font-bold transition ${
        active
          ? "border border-neon/70 bg-neon/10 shadow-[0_0_14px_rgb(92_203_239/0.35)]"
          : "border border-transparent text-ink-2 hover:bg-white/5"
      }`}
    >
      {active && <span className="absolute top-2 bottom-2 left-1.5 w-1 rounded-full bg-lime" />}
      <Icon name={item.icon} className={`size-5 shrink-0 ${active ? "text-lime" : "text-neon"}`} />
      <span className="truncate">{item.label}</span>
      {item.badge && <span className="tag ml-auto">{item.badge}</span>}
    </Link>
  );
}

/** Блок «Сайт «Реакция»»: шесть плиток-сокращений, как клетки таблицы Менделеева. */
export function SiteTiles() {
  return (
    <nav className="panel-dark p-3">
      <p className="px-2 pt-1 pb-3 text-xs font-semibold tracking-wider text-mute uppercase">Сайт «Реакция»</p>
      <div className="grid grid-cols-2 gap-2">
        {SITE_TILES.map((t) => (
          <ElementTile key={t.href} {...t} />
        ))}
      </div>
    </nav>
  );
}

export function ElementTile({
  short,
  label,
  href,
  number,
  hint,
  big = false,
}: {
  short: string;
  label: string;
  href: string;
  number?: number;
  hint?: string;
  big?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex flex-col items-center justify-center rounded-2xl border border-neon/50 bg-[linear-gradient(160deg,#13212c,#1b3340)] text-center shadow-[0_0_10px_rgb(92_203_239/0.15)] transition hover:border-neon hover:shadow-[0_0_18px_rgb(92_203_239/0.4)] ${
        big ? "aspect-[19/14] gap-1 p-5" : "aspect-[4/3] p-2"
      }`}
    >
      {number != null && <span className="absolute top-3 left-4 font-display text-sm font-bold text-neon">{number}</span>}
      <span className="absolute top-2 right-3 text-[10px] text-lime">✦</span>
      <span className={`font-display font-black text-white ${big ? "text-6xl lg:text-7xl" : "text-2xl"}`}>{short}</span>
      <span className={`text-ink-2 ${big ? "font-display text-base font-bold" : "text-[11px]"}`}>{label}</span>
      {hint && <span className="text-xs text-mute">{hint}</span>}
    </Link>
  );
}

/** Каркас страницы с левым сайдбаром. */
export function WithSidebar({ aside, children }: { aside: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-[1500px] flex-1 gap-6 px-3 py-6 md:px-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <div className="order-2 lg:order-1">{aside}</div>
      <div className="order-1 min-w-0 lg:order-2">{children}</div>
    </main>
  );
}
