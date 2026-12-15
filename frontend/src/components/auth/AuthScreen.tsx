import Link from "next/link";
import { Icon, type IconName } from "../ui/Icon";

/** Общий каркас экранов «Вход» и «Регистрация»: форма слева, типы аккаунтов справа, нижняя навигация. */
export function AuthScreen({ children, sideTitle }: { children: React.ReactNode; sideTitle: string }) {
  return (
    <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-8 px-3 py-6 md:px-8">
      <Link href="/" className="btn btn-ghost self-start">
        ← Главное меню
      </Link>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,640px)_minmax(0,1fr)] lg:gap-20 lg:px-10">
        {children}
        <AccountTypes title={sideTitle} />
      </div>
      <BottomNav />
    </main>
  );
}

// Тип аккаунта по почте: @st.guap.ru (и @guap.ru у сотрудников) — студент ГУАП, иначе гость.
// Проверяет бэкенд (is_university в /me); подтверждения почты письмом пока нет.
function AccountTypes({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-5">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <AccountCard
        icon="cap"
        name="Студент ГУАП"
        hint="почта @st.guap.ru"
        tone="sky"
        perks={[
          ["Видео и каталог тем", true],
          ["Загрузка лекций", true],
          ["Менторство: заявки и отклики", true],
        ]}
      />
      <AccountCard
        icon="rocket"
        name="Гость"
        hint="любая почта"
        tone="lime"
        perks={[
          ["Видео и каталог тем", true],
          ["Загрузка лекций", false],
          ["Менторство", false],
        ]}
      />
      <p className="text-xs text-mute">Тип аккаунта определяется по почте, указанной при регистрации. Сотрудники вуза с почтой @guap.ru — тоже с полным доступом.</p>
    </section>
  );
}

function AccountCard({
  icon,
  name,
  hint,
  tone,
  perks,
}: {
  icon: IconName;
  name: string;
  hint: string;
  tone: "sky" | "lime";
  perks: [string, boolean][];
}) {
  const sky = tone === "sky";
  return (
    <div
      className={`flex flex-col gap-3 rounded-[28px] border-[1.5px] bg-space-900/80 p-6 ${
        sky ? "border-neon/80 shadow-[0_0_20px_rgb(92_203_239/0.22)]" : "border-lime/80 shadow-[0_0_20px_rgb(216_228_58/0.22)]"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon name={icon} className={`size-9 ${sky ? "text-neon" : "text-lime"}`} />
        <div>
          <p className="font-display text-xl font-bold">{name}</p>
          <p className={`text-sm ${sky ? "text-neon" : "text-lime"}`}>{hint}</p>
        </div>
      </div>
      {perks.map(([text, ok]) => (
        <p key={text} className={`flex items-center gap-3 text-sm ${ok ? "text-ink" : "text-mute"}`}>
          <span className={`font-display font-bold ${ok ? "text-lime" : "text-rose"}`}>{ok ? "✓" : "✕"}</span>
          {text}
        </p>
      ))}
    </div>
  );
}

// Нижняя полоса из макета: «билеты» с иконкой. Левый край пунктиром — как линия отрыва.
const BOTTOM_LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Главная", icon: "home" },
  { href: "/soon/news", label: "Объявления", icon: "notice" },
  { href: "/soon/profile", label: "Профиль", icon: "user" },
  { href: "/soon/feedback", label: "Обратная связь", icon: "bird" },
];

export function BottomNav() {
  return (
    <nav className="mt-auto grid grid-cols-2 gap-3 rounded-[40px] border-[1.5px] border-neon/40 bg-space-900/75 p-3 shadow-[0_10px_30px_rgb(0_0_0/0.5),0_0_24px_rgb(92_203_239/0.25)] backdrop-blur-md md:grid-cols-4 md:gap-6 md:p-4">
      {BOTTOM_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="flex min-h-14 items-center gap-3 rounded-r-full border-[1.5px] border-l-2 border-neon/55 border-l-neon/40 [border-left-style:dashed] bg-[linear-gradient(90deg,#173040,#2c5a6a)] py-2 pr-5 pl-5 font-display text-sm font-bold text-[#ddf4fb] shadow-[0_0_7px_rgb(92_203_239/0.25)] transition hover:brightness-125 md:min-h-16 md:text-base"
        >
          <Icon name={l.icon} className="size-7 shrink-0 text-neon" />
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
