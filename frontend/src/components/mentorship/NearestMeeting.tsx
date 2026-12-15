"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { type MentorRequestOut, api } from "@/lib/api";
import { topicsById, useCatalog } from "@/lib/catalog";
import { dayLabel, parseDay, shortName, today, timeLabel } from "@/lib/mentorship";
import { usePoll } from "@/lib/usePoll";
import { useAuth } from "../AuthProvider";
import { Icon } from "../ui/Icon";

const DAY_MS = 86_400_000;

function untilText(iso: string): string {
  const days = Math.round((parseDay(iso).getTime() - today().getTime()) / DAY_MS);
  if (days === 0) return "сегодня";
  if (days === 1) return "завтра";
  return `через ${days} дн.`;
}

/** «Твоя ближайшая встреча» на странице выбора действия: ближайшая подтверждённая заявка, где я ученик или ментор. */
export function NearestMeeting() {
  const { user } = useAuth();
  const { data: catalog } = useCatalog();
  const allowed = !!user && (user.is_university || user.role !== "user");
  const [next, setNext] = useState<MentorRequestOut | null | undefined>(undefined);

  const load = useCallback(() => {
    if (!allowed) return;
    api.myMentorRequests().then(
      (items) => {
        const from = today();
        setNext(items.find((r) => r.status === "confirmed" && parseDay(r.date) >= from) ?? null);
      },
      () => setNext(null),
    );
  }, [allowed]);
  useEffect(load, [load]);
  usePoll(load, 30_000);

  return (
    <section className="panel flex flex-col gap-2 p-6">
      <h3 className="flex items-center gap-2 font-display font-bold">
        <Icon name="calendar" className="size-5 text-lime" /> Твоя ближайшая встреча
      </h3>
      {!allowed ? (
        <p className="text-sm text-ink-2">Войдите с почтой ГУАП (@st.guap.ru), чтобы оставлять заявки и видеть свои встречи.</p>
      ) : next === undefined ? (
        <p className="text-sm text-mute">Загружаем…</p>
      ) : next === null ? (
        <p className="text-sm text-ink-2">
          Подтверждённых встреч пока нет.{" "}
          <Link href="/mentorship/mine" className="text-neon underline">
            Мои заявки
          </Link>
        </p>
      ) : (
        <>
          <p className="font-display text-3xl font-black text-lime [text-shadow:0_0_14px_rgb(216_228_58/0.5)] md:text-4xl">
            {untilText(next.date)}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
            <span className="flex items-center gap-1.5">
              <Icon name="clock" className="size-4 text-neon" /> {dayLabel(next.date)} · {timeLabel(next.time_from, next.time_to)}
            </span>
            <span className="flex items-center gap-1.5">
              <Icon name="pin" className="size-4 text-neon" /> {next.place}
            </span>
          </p>
          <p className="text-xs text-mute">
            Тема: {(catalog && topicsById(catalog).get(next.topic)?.title) ?? next.topic} ·{" "}
            {next.user_id === user?.id
              ? `ментор ${shortName(next.mentor ?? "—")}`
              : `ученик ${shortName(next.author)}`}
          </p>
        </>
      )}
    </section>
  );
}
