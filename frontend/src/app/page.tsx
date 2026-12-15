import Link from "next/link";
import { MentorshipTeaser } from "@/components/home/MentorshipTeaser";
import { OrbitMenu } from "@/components/home/OrbitMenu";
import { ElementTile } from "@/components/layout/SideNav";
import { Icon } from "@/components/ui/Icon";
import { Planet } from "@/components/ui/Planet";

// Главное меню по макету: орбиты с разделами, плитки разделов, менторство, обратная связь, подвал.
const SECTIONS = [
  { short: "Вд", label: "Видео", hint: "загрузка · хаб · хост", href: "/upload" },
  { short: "Мт", label: "Материалы", hint: "книги · курсы", href: "/soon/materials" },
  { short: "Мн", label: "Менторство", hint: "темы · заявки · запись", href: "/mentorship" },
  { short: "Пф", label: "Профиль", hint: "вход · данные", href: "/soon/profile" },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-14 px-3 py-8 md:px-8">
      <section className="flex flex-col gap-4">
        <h2 className="heading-pill self-start text-lg">Куда летим сегодня?</h2>
        <OrbitMenu />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="heading-pill self-start text-lg">Разделы</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
          {SECTIONS.map((s, i) => (
            <ElementTile key={s.href} {...s} number={i + 1} big />
          ))}
        </div>
      </section>

      <MentorshipTeaser />

      <section className="panel flex flex-col items-start gap-5 p-6 md:flex-row md:items-center md:px-10">
        <Planet icon="bird" size={84} />
        <div className="flex-1">
          <h2 className="font-display text-xl font-bold">Обратная связь</h2>
          <p className="mt-1 text-sm text-ink-2">
            Оставь отзыв о занятиях, задай вопрос, предложи нововведения на почту или оцени сайт подробно в анкете
          </p>
        </div>
        <Link href="/soon/feedback" className="btn btn-ghost min-h-14 gap-3 px-6 text-base">
          <Icon name="bird" className="size-6 text-neon" />
          Обратная связь
        </Link>
      </section>

      <Footer />
    </main>
  );
}

function Footer() {
  return (
    <footer className="flex flex-col items-center gap-5 rounded-[40px] border border-white/10 bg-black/80 px-8 py-6 md:flex-row md:justify-between">
      <div className="flex items-center gap-4">
        <span className="text-3xl text-lime [text-shadow:0_0_10px_rgb(216_228_58/0.6)]">⬡</span>
        <div>
          <p className="font-display font-bold">Химия — тоже космос</p>
          <p className="text-xs text-mute">учимся вместе · разбираем · спрашиваем</p>
        </div>
      </div>
      <Link href="/soon/news" className="btn btn-ghost gap-3 px-6">
        <Icon name="notice" className="size-5 text-neon" />
        Объявления
      </Link>
      <div className="flex items-center gap-6">
        <div className="text-right">
          <nav className="flex flex-wrap justify-end gap-x-2 font-display text-sm font-bold">
            <Link href="/upload" className="hover:text-neon">
              Видео
            </Link>
            ·
            <Link href="/soon/materials" className="hover:text-neon">
              Материалы
            </Link>
            ·
            <Link href="/mentorship" className="hover:text-neon">
              Менторство
            </Link>
            ·
            <Link href="/soon/profile" className="hover:text-neon">
              Профиль
            </Link>
          </nav>
          <p className="text-xs text-mute">© 2026 · с любовью к химии</p>
        </div>
        <a href="#top" className="btn btn-ghost">
          Наверх ↑
        </a>
      </div>
    </footer>
  );
}
