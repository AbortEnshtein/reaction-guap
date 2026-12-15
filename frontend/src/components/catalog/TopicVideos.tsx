"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, type PublicVideo, api, formatTime } from "@/lib/api";
import { plural, topicsById, useCatalog } from "@/lib/catalog";
import { Icon } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";
import { TopicChips } from "./TopicChips";
import { GradeBadge, TopicLabels } from "./TopicsCatalog";

const PAGE = 24;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

/** /topics/[id] — одобренные ролики одной темы, порциями по 24 («Показать ещё») */
export function TopicVideos() {
  const { id } = useParams<{ id: string }>();
  const { data: catalog } = useCatalog();
  const topic = catalog ? topicsById(catalog).get(id) : undefined;

  const [items, setItems] = useState<PublicVideo[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    api.topicVideos(id, 0, PAGE, ctrl.signal).then(
      (r) => {
        setItems(r.items);
        setTotal(r.total);
      },
      (e) => {
        if (ctrl.signal.aborted) return;
        setError(e instanceof ApiError && e.status === 404 ? "Такой темы нет в каталоге" : String(e.message ?? e));
      },
    );
    return () => ctrl.abort();
  }, [id]);

  async function loadMore() {
    setMore(true);
    try {
      const r = await api.topicVideos(id, items.length, PAGE);
      // Пока листали, могли одобрить новый ролик — он сдвинет страницы; повторы отбрасываем по id
      setItems((prev) => [...prev, ...r.items.filter((v) => !prev.some((p) => p.id === v.id))]);
      setTotal(r.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить");
    } finally {
      setMore(false);
    }
  }

  return (
    <section className="panel flex flex-col gap-5 p-4 md:p-7">
      <header className="flex flex-wrap items-center gap-3 md:gap-4">
        <Link href={topic ? `/topics?tab=grades&s=${topic.grade}` : "/topics"} className="btn btn-ghost">
          ← Каталог
        </Link>
        {topic && <GradeBadge grade={topic.grade} />}
        <span className="flex min-w-0 flex-col gap-1">
          <h2 className="font-display text-xl font-bold md:text-2xl">{topic?.title ?? "Тема"}</h2>
          {topic && (
            <span className="flex flex-wrap items-center gap-1 text-xs text-mute">
              {topic.grade} класс · {topic.block}
              <span className="ml-1 flex gap-1">
                <TopicLabels topic={topic} />
              </span>
            </span>
          )}
        </span>
      </header>

      {error ? (
        <Notice tone="error">{error}</Notice>
      ) : total === null ? (
        <Loading text="Загружаем ролики…" />
      ) : total === 0 ? (
        <Notice>По этой теме роликов пока нет — они появятся, когда лекции пройдут проверку.</Notice>
      ) : (
        <>
          <p className="text-sm text-ink-2">
            {plural(total, "ролик", "ролика", "роликов")}
            {items.length < total && ` · показано ${items.length}`}
          </p>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {items.map((v) => (
              <li key={v.id}>
                <VideoCard video={v} current={id} />
              </li>
            ))}
          </ul>
          {items.length < total && (
            <button type="button" className="btn btn-ghost self-center" onClick={loadMore} disabled={more}>
              {more ? "Загружаем…" : "Показать ещё"}
            </button>
          )}
        </>
      )}
    </section>
  );
}

function VideoCard({ video: v, current }: { video: PublicVideo; current: string }) {
  const others = v.topics.filter((t) => t !== current);
  return (
    <Link
      href={`/watch/${v.id}`}
      className="flex h-full items-start gap-3 rounded-2xl border border-white/10 bg-space-900/80 p-3 transition hover:border-neon/60 hover:bg-space-700"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-lime/60 text-lime">
        <Icon name="play" className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="font-display text-sm leading-snug font-bold break-words">{v.title}</span>
        <span className="text-xs text-mute">
          {v.duration_sec != null && `${formatTime(v.duration_sec)} · `}
          {formatDate(v.created_at)}
        </span>
        {/* Внутри ссылки на ролик чипы — не ссылки: <a> в <a> нельзя */}
        <span className="flex flex-wrap gap-1.5 text-xs empty:hidden">
          <TopicChips ids={others} linked={false} prefix={<span className="text-mute">ещё:</span>} />
        </span>
      </span>
    </Link>
  );
}
