"use client";

import { useState } from "react";
import { DEMO_TODAY, PLACES, REQUESTS, type MentorRequest } from "@/lib/mentorshipMock";
import { Avatar } from "../Header";
import { DemoBadge } from "../ui/DemoBadge";
import { Icon } from "../ui/Icon";

// Заявки на менторство. ЗАГЛУШКА: фильтры настоящие, но работают по выдуманному списку,
// а «Откликнуться» ничего не отправляет — эндпоинтов ещё нет.

const DATES = [
  { id: "all", label: "Все даты" },
  { id: "today", label: "Сегодня" },
  { id: "tomorrow", label: "Завтра" },
  { id: "week", label: "На неделе" },
] as const;
type DateFilter = (typeof DATES)[number]["id"];

// «Сегодня» в демо — DEMO_TODAY сентября, чтобы фильтры что-то находили
function matchDate(r: MentorRequest, f: DateFilter): boolean {
  if (f === "all") return true;
  if (f === "today") return r.day === DEMO_TODAY;
  if (f === "tomorrow") return r.day === DEMO_TODAY + 1;
  return r.day >= DEMO_TODAY && r.day < DEMO_TODAY + 7;
}

export function RequestsBoard() {
  const [query, setQuery] = useState("");
  const [date, setDate] = useState<DateFilter>("all");
  const [place, setPlace] = useState<string | null>(null);
  const [replied, setReplied] = useState<number | null>(null);

  const q = query.trim().toLowerCase();
  const found = REQUESTS.filter(
    (r) =>
      matchDate(r, date) &&
      (!place || r.place === place) &&
      (!q || `${r.tag} ${r.title} ${r.text}`.toLowerCase().includes(q)),
  ).sort((a, b) => a.day - b.day);

  return (
    <div className="flex flex-col gap-5">
      <section className="panel flex flex-col gap-4 p-5">
        <div className="flex flex-wrap gap-3">
          <label className="relative min-w-60 flex-1">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-mute" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по темам и вопросам: например, «ионные уравнения»"
              className="field rounded-full pl-12"
            />
          </label>
          <button disabled className="btn btn-ghost border-lime/70" title="Скоро">
            <Icon name="list" className="size-4 text-lime" /> Темы по разделам
          </button>
        </div>

        <FilterRow icon="calendar" label="Дата">
          {DATES.map((d) => (
            <button key={d.id} className="chip" aria-pressed={date === d.id} onClick={() => setDate(d.id)}>
              {d.label}
            </button>
          ))}
        </FilterRow>
        <FilterRow icon="pin" label="Место">
          <button className="chip" aria-pressed={place === null} onClick={() => setPlace(null)}>
            Все места
          </button>
          {PLACES.map((p) => (
            <button key={p} className="chip" aria-pressed={place === p} onClick={() => setPlace(p)}>
              {p}
            </button>
          ))}
        </FilterRow>
        <p className="flex items-center gap-2 text-xs text-ink-2">
          <Icon name="filter" className="size-4 text-neon" /> Сначала ближайшие ·{" "}
          <span className="text-mute">
            найдено {found.length} из {REQUESTS.length}
          </span>
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="heading-pill text-xl">Открытые заявки</h2>
        <DemoBadge />
      </div>

      {found.length === 0 && <p className="text-ink-2">Ничего не нашлось — попробуйте другие фильтры.</p>}

      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {found.map((r) => (
          <li key={r.id} className="panel flex flex-col gap-3 p-5">
            <div className="flex items-center gap-2">
              <span className="tag">{r.tag}</span>
              <span className="tag tag-violet">{r.grade}</span>
              <span className="ml-auto text-xs text-mute">откликов: {r.replies}</span>
            </div>
            <h3 className="font-display text-lg leading-snug font-bold">{r.title}</h3>
            <p className="text-sm text-ink-2">{r.text}</p>
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2">
              <span className="flex items-center gap-1.5">
                <Icon name="calendar" className="size-4 text-lime" /> {r.date} · {r.slot}
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="pin" className="size-4 text-lime" /> {r.place}
              </span>
            </p>
            <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-3">
              <Avatar size="size-8" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-bold">{r.author}</p>
                <p className="text-xs text-mute">Студент ГУАП</p>
              </div>
              <button onClick={() => setReplied(r.id)} className="btn btn-ghost">
                <Icon name="hand" className="size-4 text-neon" />
                {replied === r.id ? "Скоро!" : "Откликнуться"}
              </button>
            </div>
            {replied === r.id && (
              <p className="text-xs text-lime">Отклики заработают, когда у менторства появится бэкенд.</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterRow({ icon, label, children }: { icon: "calendar" | "pin"; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex w-20 items-center gap-2 font-display text-sm font-bold">
        <Icon name={icon} className="size-4 text-neon" /> {label}
      </span>
      {children}
    </div>
  );
}
