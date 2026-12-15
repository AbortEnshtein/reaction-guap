import Link from "next/link";
import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { NearestMeeting } from "@/components/mentorship/NearestMeeting";
import { Icon } from "@/components/ui/Icon";
import { Planet } from "@/components/ui/Planet";
import { PLACES } from "@/lib/mentorship";
import { MENTOR_NAV } from "@/lib/nav";

// Менторство · выбор действия. Ближайшая встреча — из API, остальное — описание раздела.
export default function MentorshipPage() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="heading-pill self-start text-2xl">Чем займёмся?</h2>
          <p className="self-start rounded-full bg-black/50 px-4 py-1.5 text-xs text-ink-2">
            Менторство — студенты ГУАП помогают друг другу разобраться в темах химии
          </p>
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
            foot={`${PLACES.length} места встреч · только почта ГУАП`}
            cta="Смотреть заявки →"
            href="/mentorship/requests"
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <NearestMeeting />

          <section className="panel-dashed flex flex-col gap-2 p-6">
            <h3 className="flex items-center gap-2 font-display font-bold text-lime">
              <Icon name="book" className="size-5" /> Как это работает
            </h3>
            <ol className="flex list-inside list-decimal flex-col gap-1.5 text-sm text-ink-2">
              <li>Студент оставляет заявку: тема, день, время и место.</li>
              <li>Менторы видят заявки по своим темам и откликаются.</li>
              <li>Автор подтверждает встречу — участники видят почту друг друга, чтобы договориться.</li>
              <li>Менторство доступно с почтой ГУАП: @st.guap.ru у студентов, @guap.ru у сотрудников.</li>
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
