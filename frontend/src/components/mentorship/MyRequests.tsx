"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError, type MentorRequestOut, api } from "@/lib/api";
import { topicsById, useCatalog } from "@/lib/catalog";
import { STATUS, dayLabel, parseDay, shortName, today } from "@/lib/mentorship";
import { useAuth } from "../AuthProvider";
import { Icon } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";

/** Мои заявки (я — ученик) и заявки, на которые я откликнулся (я — ментор), с действиями по статусу. */
export function MyRequests() {
  const { user } = useAuth();
  const { data: catalog } = useCatalog();
  const [items, setItems] = useState<MentorRequestOut[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    api.myMentorRequests().then(setItems, (e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);
  useEffect(load, [load]);

  async function act(id: string, action: () => Promise<void>) {
    setBusy(id);
    setError(null);
    try {
      await action();
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Не удалось выполнить действие");
    } finally {
      setBusy(null);
    }
  }

  function reject(id: string) {
    const reason = window.prompt("Почему отменяете встречу? Причину увидит второй участник.");
    if (reason?.trim()) act(id, () => api.rejectMentorRequest(id, reason.trim()));
  }

  if (!items) return error ? <Notice tone="error">{error}</Notice> : <Loading text="Загружаем ваши заявки…" />;

  const mine = items.filter((r) => r.user_id === user?.id);
  const mentoring = items.filter((r) => r.who_accepted === user?.id);
  const titleOf = (id: string) => (catalog ? topicsById(catalog).get(id)?.title : undefined) ?? id;

  return (
    <div className="flex flex-col gap-6">
      {error && <Notice tone="error">{error}</Notice>}

      <Group title="Мне нужна помощь" empty="Вы ещё не оставляли заявок.">
        {mine.map((r) => (
          <Row
            key={r.id}
            r={r}
            topic={titleOf(r.topic)}
            who={r.mentor ? `ментор ${shortName(r.mentor)}` : null}
            contact={r.mentor ?? undefined}
          >
            {r.status === "accepted" && (
              <button className="btn btn-lime" disabled={busy === r.id} onClick={() => act(r.id, () => api.confirmMentorRequest(r.id))}>
                ✓ Подтвердить встречу
              </button>
            )}
            {(r.status === "pending" || r.status === "accepted") && (
              <button className="btn btn-ghost" disabled={busy === r.id} onClick={() => reject(r.id)}>
                Отменить
              </button>
            )}
            {(r.status === "pending" || r.status === "rejected") && (
              <button
                className="btn btn-ghost"
                disabled={busy === r.id}
                onClick={() => act(r.id, () => api.deleteMentorRequest(r.id))}
              >
                Удалить
              </button>
            )}
          </Row>
        ))}
      </Group>

      <Group title="Я помогаю" empty="Вы ещё не откликались на заявки.">
        {mentoring.map((r) => (
          <Row key={r.id} r={r} topic={titleOf(r.topic)} who={`ученик ${shortName(r.author)}`} contact={r.author}>
            {r.status === "accepted" && (
              <button className="btn btn-ghost" disabled={busy === r.id} onClick={() => reject(r.id)}>
                Отказаться
              </button>
            )}
          </Row>
        ))}
      </Group>

      <Link href="/mentorship/new" className="btn btn-neon self-start">
        ✦ Новая заявка
      </Link>
    </div>
  );
}

function Group({ title, empty, children }: { title: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading-pill self-start text-xl">{title}</h2>
      {children.length ? <ul className="grid gap-3 lg:grid-cols-2">{children}</ul> : <p className="text-ink-2">{empty}</p>}
    </section>
  );
}

function Row({
  r,
  topic,
  who,
  contact,
  children,
}: {
  r: MentorRequestOut;
  topic: string;
  who: string | null;
  contact?: string;
  children?: React.ReactNode;
}) {
  const past = parseDay(r.date) < today();
  const s = STATUS[r.status];
  return (
    <li className={`panel flex flex-col gap-2 p-4 ${past ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${s.tone}`}>{s.label}</span>
        <span className="tag">{topic}</span>
        {past && <span className="text-xs text-mute">прошла</span>}
      </div>
      <p className="text-sm whitespace-pre-line text-ink-2">{r.description}</p>
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2">
        <span className="flex items-center gap-1.5">
          <Icon name="calendar" className="size-4 text-lime" /> {dayLabel(r.date)} · {r.slot}
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="pin" className="size-4 text-lime" /> {r.place}
        </span>
        {who && (
          <span className="flex items-center gap-1.5">
            <Icon name="user" className="size-4 text-neon" /> {who}
          </span>
        )}
      </p>
      {contact && r.status === "confirmed" && (
        <p className="text-xs text-lime">
          Связаться: <a href={`mailto:${contact}`} className="underline">{contact}</a>
        </p>
      )}
      {r.reject_reason && <p className="text-xs text-rose">Причина отмены: {r.reject_reason}</p>}
      {children && <div className="mt-1 flex flex-wrap gap-2">{children}</div>}
    </li>
  );
}
