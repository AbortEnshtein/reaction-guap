import Link from "next/link";
import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Icon } from "@/components/ui/Icon";
import { Planet } from "@/components/ui/Planet";
import { NEAREST, PLACES, REQUESTS } from "@/lib/mentorshipMock";
import { MENTOR_NAV } from "@/lib/nav";

// Менторство · выбор действия. ЗАГЛУШКА: бэкенда менторства ещё нет, цифры из mentorshipMock.
export default function MentorshipPage() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="heading-pill self-start text-2xl">Чем займёмся?</h2>
          <p className="self-start rounded-full bg-black/50 px-4 py-1.5 text-xs text-ink-2">
            Менторство — студенты ГУАП помогают друг другу разобраться в темах химии
          </p>
          <DemoBadge />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <ChoiceCard
            tone="lime"
            kicker="Нужна помощь"
            title="Оставить заявку"
            glyph="hand"
            text="Выбери тему, удобный день, время и место — ментор откликнется и разберёт с тобой вопрос."
            steps={["Тема и вопрос", "День в календаре", "Время и место"]}
            foot="ответ обычно за день"
            cta="Создать заявку →"
            href="/mentorship/new"
          />
          <ChoiceCard
            tone="sky"
            kicker="Хочу помочь"
            title="Откликнуться на заявки"
            glyph="chat"
            text="Найди заявки по своей теме, дате и месту — помоги разобраться и подними рейтинг помощи в профиле."
            steps={["Поиск по темам", "Фильтр по датам", "Фильтр по местам"]}
            foot={`${REQUESTS.length} открытых заявок · ${PLACES.length} места`}
            cta="Смотреть заявки →"
            href="/mentorship/requests"
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="panel flex flex-col gap-2 p-6">
            <h3 className="flex items-center gap-2 font-display font-bold">
              <Icon name="calendar" className="size-5 text-lime" /> Твоя ближайшая встреча
            </h3>
            <p className="font-display text-3xl font-black text-lime [text-shadow:0_0_14px_rgb(216_228_58/0.5)] md:text-4xl">
              через {NEAREST.countdown.replace(/ \d+ мин$/, "")}
            </p>
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
              <span className="flex items-center gap-1.5">
                <Icon name="clock" className="size-4 text-neon" /> {NEAREST.date} · {NEAREST.time}
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="pin" className="size-4 text-neon" /> {NEAREST.place}
              </span>
            </p>
            <p className="text-xs text-mute">
              Тема: {NEAREST.topic} · ментор {NEAREST.mentor}
            </p>
          </section>

          <section className="panel-dashed flex flex-col gap-2 p-6">
            <h3 className="flex items-center gap-2 font-display font-bold text-lime">
              <Icon name="book" className="size-5" /> Как это работает
            </h3>
            <ol className="flex list-inside list-decimal flex-col gap-1.5 text-sm text-ink-2">
              <li>Студент оставляет заявку: тема, день, время и место.</li>
              <li>Менторы видят заявки по своим темам и откликаются.</li>
              <li>После встречи студент оставляет отзыв — он идёт в рейтинг помощи ментора.</li>
              <li>Менторство доступно студентам ГУАП.</li>
            </ol>
          </section>
        </div>
      </div>
    </WithSidebar>
  );
}

function ChoiceCard({
  tone,
  kicker,
  title,
  glyph,
  text,
  steps,
  foot,
  cta,
  href,
}: {
  tone: "lime" | "sky";
  kicker: string;
  title: string;
  glyph: "hand" | "chat";
  text: string;
  steps: string[];
  foot: string;
  cta: string;
  href: string;
}) {
  const lime = tone === "lime";
  return (
    <section className={`panel ${lime ? "panel-lime" : ""} flex flex-col gap-4 p-6`}>
      <div className="flex items-center gap-4">
        <Planet glyph={<Icon name={glyph} className="size-full" strokeWidth={2.2} />} size={76} />
        <div>
          <p className={`text-xs ${lime ? "text-lime" : "text-neon"}`}>{kicker}</p>
          <h3 className="font-display text-2xl font-bold [text-shadow:0_0_12px_rgb(255_255_255/0.35)]">{title}</h3>
        </div>
      </div>
      <p className="text-sm text-ink-2">{text}</p>
      <ol className="flex flex-col gap-2 text-sm">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-3">
            <span
              className={`flex h-5 w-3 items-center justify-center rounded font-display text-[10px] font-bold text-space-900 ${
                lime ? "bg-lime" : "bg-neon"
              }`}
            >
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <span className="text-xs text-mute">{foot}</span>
        <Link href={href} className={`btn ${lime ? "btn-lime" : "btn-sky"}`}>
          {cta}
        </Link>
      </div>
    </section>
  );
}
