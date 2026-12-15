"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { topicsById, useCatalog } from "@/lib/catalog";

/**
 * Теги видео: id тем → названия из каталога.
 * id, которого нет в каталоге (тему удалили), молча пропускаем; если не осталось ни одной
 * темы — не рисуем ничего, включая prefix.
 */
export function TopicChips({
  ids,
  prefix,
  linked = true,
}: {
  ids: string[] | undefined;
  prefix?: ReactNode;
  linked?: boolean; // false — внутри другой ссылки (строка очереди): <a> в <a> нельзя
}) {
  const { data } = useCatalog();
  if (!ids?.length || !data) return null;
  const map = topicsById(data);
  const topics = ids.flatMap((id) => map.get(id) ?? []);
  if (!topics.length) return null;
  return (
    <>
      {prefix}
      {topics.map((t) =>
        linked ? (
          <Link
            key={t.id}
            href={`/topics/${t.id}`}
            className="tag hover:bg-lime/20"
            title={`${t.grade} класс · ${t.block}`}
          >
            {t.title}
          </Link>
        ) : (
          <span key={t.id} className="tag" title={`${t.grade} класс · ${t.block}`}>
            {t.title}
          </span>
        ),
      )}
    </>
  );
}
