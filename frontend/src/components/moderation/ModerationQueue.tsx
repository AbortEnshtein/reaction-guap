"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, api, formatTime, type QueueItem } from "@/lib/api";
import { useAuth } from "../AuthProvider";
import { TopicChips } from "../catalog/TopicChips";
import { Icon } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";

export function ModerationQueue() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState<QueueItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [version, setVersion] = useState(0); // +1 — перезагрузить очередь

  const allowed = user?.role === "moderator" || user?.role === "admin";
  useEffect(() => {
    if (!allowed) return;
    const ctrl = new AbortController();
    api
      .moderationQueue(ctrl.signal)
      .then((list) => {
        setItems(list);
        setError(null);
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) setError(e instanceof ApiError ? e.message : "Не удалось загрузить очередь");
      });
    return () => ctrl.abort();
  }, [allowed, version]);

  if (loading) return <Loading />;
  if (!allowed) return <Notice>Эта страница только для модераторов.</Notice>;
  if (error) return <Notice tone="error">{error}</Notice>;
  if (!items) return <Loading />;

  const oldest = items[0] ? ageText(items[0].created_at) : "—";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="heading-pill text-xl">Видео на проверке</h2>
        <button onClick={() => setVersion((v) => v + 1)} className="btn btn-ghost ml-auto">
          <Icon name="refresh" className="size-4" /> Обновить
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat value={String(items.length)} label="в очереди" tone="amber" icon="flag" />
        <Stat value={oldest} label="ждёт самое старое" tone="violet" icon="history" />
      </div>

      {items.length === 0 && <Notice>Очередь пуста — всё проверено.</Notice>}

      <ul className="flex flex-col gap-3">
        {items.map((v) => (
          <li key={v.id}>
            <Link
              href={`/moderation/${v.id}`}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-space-900/80 py-3 pr-4 pl-3 transition hover:border-neon/60 hover:bg-space-700"
            >
              <span className="h-12 w-1 shrink-0 rounded-full bg-amber" />
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-amber/60 text-amber">
                <Icon name="play" className="size-4" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate font-display text-sm font-bold">{v.title}</span>
                <span className="flex flex-wrap gap-1.5">
                  {v.reasons.map((r) => (
                    <span key={r} className="tag tag-rose">
                      {r}
                    </span>
                  ))}
                  <TopicChips ids={v.topics} linked={false} />
                </span>
              </span>
              <span className="hidden shrink-0 flex-col items-end text-right text-xs sm:flex">
                <span className="text-ink">{v.owner_name}</span>
                <span className="text-mute">
                  {v.duration_sec != null && `${formatTime(v.duration_sec)} · `}
                  {new Date(v.created_at).toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-amber px-3 py-1 font-display text-xs font-bold text-space-900">
                новое
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// «3 ч», «2 д» — сколько видео уже ждёт решения
function ageText(iso: string): string {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return `${min} мин`;
  if (min < 60 * 24) return `${Math.round(min / 60)} ч`;
  return `${Math.round(min / 60 / 24)} д`;
}

function Stat({
  value,
  label,
  tone,
  icon,
}: {
  value: string;
  label: string;
  tone: "amber" | "violet";
  icon: "flag" | "history";
}) {
  const c = tone === "amber" ? "border-amber/70 text-amber" : "border-violet/70 text-violet";
  return (
    <div className={`flex items-center gap-4 rounded-[22px] border-[1.5px] bg-space-900/80 px-5 py-4 ${c}`}>
      <Icon name={icon} className="size-7" />
      <div>
        <p className="font-display text-3xl font-bold">{value}</p>
        <p className="text-sm text-ink-2">{label}</p>
      </div>
    </div>
  );
}
