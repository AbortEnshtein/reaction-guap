"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, api, formatTime, originalUrl, type ReviewOut } from "@/lib/api";
import { useAuth } from "../AuthProvider";
import { TopicChips } from "../catalog/TopicChips";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";
import { NsfwFrame, ProfanitySegment, groupBy } from "./findings";
import { Video } from "../ui/Video";

const STATUS_TEXT: Record<string, string> = {
  uploaded: "В очереди",
  processing: "Проверяется",
  needs_review: "Ждёт решения",
  approved: "Одобрено",
  rejected: "Отклонено",
  failed: "Ошибка обработки",
  canceled: "Отменено автором",
};

const SEEK_BEFORE_SEC = 2; // начинаем чуть раньше находки, чтобы был виден контекст

export function ReviewVideo() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const [data, setData] = useState<ReviewOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoError, setVideoError] = useState(false);
  const player = useRef<HTMLVideoElement>(null);

  const allowed = user?.role === "moderator" || user?.role === "admin";

  const [version, setVersion] = useState(0); // +1 — перезагрузить данные (после решения)

  useEffect(() => {
    if (!allowed) return;
    const ctrl = new AbortController();
    api
      .getReview(id, ctrl.signal)
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) setError(e instanceof ApiError ? e.message : "Не удалось загрузить видео");
      });
    return () => ctrl.abort();
  }, [allowed, id, version]);

  const seek = useCallback((sec: number) => {
    const v = player.current;
    if (!v) return;
    v.currentTime = Math.max(0, sec - SEEK_BEFORE_SEC);
    v.play().catch(() => {}); // браузер может запретить автозапуск со звуком — тогда просто встанет на место
    v.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  if (loading) return <Loading />;
  if (!allowed) return <Notice>Эта страница только для модераторов.</Notice>;
  if (error) return <Notice tone="error">{error}</Notice>;
  if (!data) return <Loading />;

  const { video, moderation, findings } = data;
  const canPlay = data.has_original && !videoError;
  const onSeek = canPlay ? seek : undefined;
  const nsfw = groupBy(
    findings.filter((f) => f.kind === "nsfw"),
    (f) => String(f.time_sec),
  );
  const profanity = groupBy(
    findings.filter((f) => f.kind === "profanity"),
    (f) => `${f.time_sec}|${f.evidence}`,
  );

  return (
    <div className="flex flex-col gap-5">
      <Link href="/moderation" className="btn btn-ghost self-start">
        ← К очереди
      </Link>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-5">
          <div className="overflow-hidden rounded-[28px] border-[1.5px] border-neon/50 bg-black shadow-[0_0_22px_rgb(92_203_239/0.2)]">
            {canPlay ? (
              <Video
                ref={player}
                src={originalUrl(video.id)}
                controls
                preload="metadata"
                onError={() => setVideoError(true)}
                className="aspect-video w-full bg-black"
              />
            ) : (
              <p className="flex aspect-video items-center justify-center p-6 text-center text-sm text-ink-2">
                {data.has_original
                  ? "Браузер не может воспроизвести этот формат. Перемотка к находкам недоступна, но кадры и текст ниже есть."
                  : "Файл видео удалён (видео отклонено) — доступны только кадры-улики и текст."}
              </p>
            )}
          </div>

          <header className="flex flex-col gap-2">
            <h2 className="font-display text-2xl font-bold break-words">{video.title}</h2>
            <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
              <Icon name="user" className="size-4 text-neon" />
              {data.owner_name}
              {video.duration_sec != null && <span className="text-mute">· {formatTime(video.duration_sec)}</span>}
              <TopicChips ids={video.topics} />
            </p>
          </header>

          {nsfw.length > 0 && (
            <Card title={`Кадры · ${nsfw.length}`} icon="image" aside="размыты — нажмите, чтобы показать">
              {nsfw.map((g) => (
                <NsfwFrame key={g[0].id} videoId={video.id} findings={g} onSeek={onSeek} />
              ))}
            </Card>
          )}

          {profanity.length > 0 && (
            <Card title={`Речь · ${profanity.length}`} icon="chat">
              {profanity.map((g) => (
                <ProfanitySegment key={g[0].id} findings={g} onSeek={onSeek} />
              ))}
            </Card>
          )}
        </div>

        <aside className="panel panel-lime flex flex-col gap-4 p-5">
          <header className="flex items-center gap-3">
            <Icon name="flag" className="size-6 text-lime" />
            <div>
              <h2 className="font-display text-lg font-bold">Разбор ролика</h2>
              <p className="text-xs text-mute">
                {STATUS_TEXT[video.status] ?? video.status} · загружено{" "}
                {new Date(video.created_at).toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" })}
              </p>
            </div>
          </header>

          <div className="flex flex-col gap-2">
            <h3 className="font-display text-sm font-bold text-neon">Почему видео здесь</h3>
            {moderation?.reasons.length ? (
              <ul className="flex flex-col gap-1.5 text-sm">
                {moderation.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-lime" />
                    {r}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-mute">Автоматическая проверка причин не записала.</p>
            )}
            {moderation && (
              <details className="text-xs text-mute">
                <summary className="cursor-pointer hover:text-ink-2">Модели и пороги автоматической проверки</summary>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-black/50 p-3">
                  {JSON.stringify({ models: moderation.models, rules: moderation.rules }, null, 2)}
                </pre>
              </details>
            )}
          </div>

          <DecisionPanel data={data} onDone={() => setVersion((v) => v + 1)} />
        </aside>
      </div>
    </div>
  );
}

function DecisionPanel({ data, onDone }: { data: ReviewOut; onDone: () => void }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { video } = data;

  if (video.status !== "needs_review") {
    return (
      <section className="flex flex-col gap-1 rounded-2xl bg-black/40 p-4 text-sm">
        <h3 className="font-display text-sm font-bold text-neon">Решение</h3>
        <p>
          <b className={video.status === "approved" ? "text-lime" : "text-rose"}>
            {STATUS_TEXT[video.status] ?? video.status}
          </b>
          {data.reviewed_by ? (
            <>
              {" "}
              — {data.reviewed_by}
              {data.reviewed_at && `, ${new Date(data.reviewed_at).toLocaleString("ru-RU")}`}
            </>
          ) : (
            " — автоматически"
          )}
        </p>
        {video.reject_reason && <p className="text-ink-2">Причина: {video.reject_reason}</p>}
      </section>
    );
  }

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    try {
      await api.decideVideo(video.id, approve, approve ? null : reason.trim());
      onDone();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setError("Решение уже принял другой модератор — обновляем страницу.");
        onDone();
      } else {
        setError(e instanceof ApiError ? e.message : "Не удалось сохранить решение");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-display text-sm font-bold text-neon">Решение</h3>
      {!rejecting ? (
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} onClick={() => decide(true)} className="btn btn-lime">
            <Icon name="check" className="size-4" strokeWidth={2.6} /> Одобрить
          </button>
          <button disabled={busy} onClick={() => setRejecting(true)} className="btn btn-danger">
            Отклонить…
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="text-sm text-ink-2" htmlFor="reason">
            Причина отклонения — её увидит автор
          </label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Например: в ролике реклама стороннего курса"
            className="field resize-y text-sm"
          />
          <div className="flex flex-wrap gap-3">
            <button disabled={busy || !reason.trim()} onClick={() => decide(false)} className="btn btn-danger">
              Отклонить
            </button>
            <button disabled={busy} onClick={() => setRejecting(false)} className="btn btn-ghost">
              Отмена
            </button>
          </div>
        </div>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </section>
  );
}
