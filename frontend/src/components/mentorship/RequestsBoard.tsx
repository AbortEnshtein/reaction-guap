"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, type MentorRequestOut, api } from "@/lib/api";
import { topicsById, useCatalog } from "@/lib/catalog";
import { PLACES, dayLabel, parseDay, shortName, today, timeLabel } from "@/lib/mentorship";
import { usePoll } from "@/lib/usePoll";
import { useAuth } from "../AuthProvider";
import { Avatar } from "../Header";
import { Icon } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";

// Открытые заявки (pending) для менторов: поиск, фильтры по дате и месту, «Откликнуться».

const DATES = [
  { id: "all", label: "Все даты" },
  { id: "today", label: "Сегодня" },
  { id: "tomorrow", label: "Завтра" },
  { id: "week", label: "На неделе" },
] as const;
type DateFilter = (typeof DATES)[number]["id"];

const DAY_MS = 86_400_000;

function matchDate(iso: string, f: DateFilter): boolean {
  if (f === "all") return true;
  const diff = Math.round((parseDay(iso).getTime() - today().getTime()) / DAY_MS);
  if (f === "today") return diff === 0;
  if (f === "tomorrow") return diff === 1;
  return diff >= 0 && diff < 7;
}

export function RequestsBoard() {
  const { user } = useAuth();
  const { data: catalog } = useCatalog();
  const [items, setItems] = useState<MentorRequestOut[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState<DateFilter>("all");
  const [place, setPlace] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [taken, setTaken] = useState<Record<string, string>>({}); // id → результат отклика

  const takenRef = useRef(taken);
  useEffect(() => {
    takenRef.current = taken;
  });

  // Список открытых заявок обновляется сам: новые появляются, взятые другими менторами исчезают.
  // Карточки, на которые откликнулся я, оставляем до перезагрузки — чтобы было видно результат.
  const load = useCallback(() => {
    api.mentorRequests("pending").then(
      (fresh) =>
        setItems((prev) => {
          const mine = (prev ?? []).filter((r) => takenRef.current[r.id] && !fresh.some((f) => f.id === r.id));
          return [...fresh, ...mine];
        }),
      (e) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, []);
  useEffect(load, [load]);
  usePoll(load, 20_000);

  async function accept(id: string) {
    setBusy(id);
    try {
      await api.acceptMentorRequest(id);
      setTaken((t) => ({ ...t, [id]: "Вы откликнулись! Автор подтвердит встречу — смотрите «Мои заявки»." }));
    } catch (e) {
      const msg = e instanceof ApiError && e.status === 409 ? "Заявку уже взял другой ментор." : String(e);
      setTaken((t) => ({ ...t, [id]: msg }));
    } finally {
      setBusy(null);
    }
  }

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!items) return <Loading text="Загружаем заявки…" />;

  const topics = catalog ? topicsById(catalog) : null;
  const titleOf = (id: string) => topics?.get(id)?.title ?? id;
  const q = query.trim().toLowerCase();
  const found = items.filter(
    (r) =>
      matchDate(r.date, date) &&
      (!place || r.place === place) &&
      (!q || `${titleOf(r.topic)} ${r.description}`.toLowerCase().includes(q)),
  );

  return (
    <div className="flex flex-col gap-5">
      <section className="panel flex flex-col gap-4 p-5">
        <label className="relative">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-mute" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по темам и вопросам: например, «ионные уравнения»"
            className="field rounded-full pl-12"
          />
        </label>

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
            найдено {found.length} из {items.length}
          </span>
        </p>
      </section>

      <h2 className="heading-pill self-start text-xl">Открытые заявки</h2>

      {items.length === 0 ? (
        <p className="text-ink-2">Открытых заявок пока нет. Загляните позже — или оставьте свою.</p>
      ) : (
        found.length === 0 && <p className="text-ink-2">Ничего не нашлось — попробуйте другие фильтры.</p>
      )}

      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {found.map((r) => {
          const t = topics?.get(r.topic);
          const own = r.user_id === user?.id;
          return (
            <li key={r.id} className="panel flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag">{t?.title ?? r.topic}</span>
                {t && <span className="tag tag-violet">{t.grade} класс</span>}
              </div>
              <p className="text-sm whitespace-pre-line text-ink-2">{r.description}</p>
              <p className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2">
                <span className="flex items-center gap-1.5">
                  <Icon name="calendar" className="size-4 text-lime" /> {dayLabel(r.date)} · {timeLabel(r.time_from, r.time_to)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Icon name="pin" className="size-4 text-lime" /> {r.place}
                </span>
              </p>
              <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-3">
                <Avatar size="size-8" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold">{shortName(r.author)}</p>
                  <p className="text-xs text-mute">{own ? "это ваша заявка" : "студент ГУАП"}</p>
                </div>
                {!own && !taken[r.id] && (
                  <button onClick={() => accept(r.id)} disabled={busy === r.id} className="btn btn-ghost">
                    <Icon name="hand" className="size-4 text-neon" />
                    {busy === r.id ? "…" : "Откликнуться"}
                  </button>
                )}
              </div>
              {taken[r.id] && <p className="text-xs text-lime">{taken[r.id]}</p>}
            </li>
          );
        })}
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
