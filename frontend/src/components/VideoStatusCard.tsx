"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, FINAL_STATUSES, api, formatTime, type VideoOut, type VideoStatus } from "@/lib/api";
import { PIPELINE, pipelineIndex } from "@/lib/pipeline";
import { TopicChips } from "./catalog/TopicChips";
import { ProgressBar } from "./ProgressBar";
import { Icon } from "./ui/Icon";
import { Loading, Notice } from "./ui/Loading";

const POLL_MS = 2000;

export const STATUS: Record<VideoStatus, { text: string; cls: string; note?: string }> = {
  uploaded: { text: "В очереди", cls: "tag tag-sky" },
  processing: { text: "Проверяется", cls: "tag tag-sky" },
  needs_review: {
    text: "У модератора",
    cls: "tag",
    note: "Автоматическая проверка не уверена — видео посмотрит человек. Обычно это недолго.",
  },
  approved: { text: "Опубликовано", cls: "tag" },
  rejected: { text: "Отклонено", cls: "tag tag-rose" },
  failed: {
    text: "Ошибка обработки",
    cls: "tag tag-rose",
    note: "Что-то пошло не так на нашей стороне. Попробуйте загрузить видео ещё раз.",
  },
  canceled: {
    text: "Отменено",
    cls: "tag tag-violet",
    note: "Вы отменили проверку, файл удалён. Это же видео можно загрузить заново.",
  },
};

type RowState = "done" | "current" | "todo" | "skipped";

// Состояние каждой строки списка шагов по статусу видео и текущему шагу.
function rowStates(v: VideoOut): RowState[] {
  const cur = pipelineIndex(v.step);
  return PIPELINE.map((_, i) => {
    if (v.status === "uploaded") return "todo";
    if (v.status === "canceled") return "skipped"; // при отмене бэкенд стирает step — где остановились, не знаем
    if (v.status === "processing") return cur < 0 ? "todo" : i < cur ? "done" : i === cur ? "current" : "todo";
    // Финальный статус: шаги до последнего записанного пройдены. Ранний отказ (например, по кадрам)
    // пропускает речь — такие шаги помечаем «пропущен», а не «готово».
    if (cur < 0) return "done";
    return i <= cur ? "done" : "skipped";
  });
}

export function VideoStatusCard() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<VideoOut | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    const tick = async () => {
      try {
        const v = await api.getVideo(id, ctrl.signal);
        setVideo(v);
        setError(null);
        if (FINAL_STATUSES.includes(v.status)) return; // дальше опрашивать незачем
      } catch (e) {
        if (ctrl.signal.aborted) return;
        if (e instanceof ApiError && (e.status === 404 || e.status === 401)) {
          return setError(e.status === 404 ? "Видео не найдено" : e.message);
        }
        setError(e instanceof Error ? e.message : "Ошибка"); // сеть моргнула — пробуем дальше
      }
      timer = setTimeout(tick, POLL_MS);
    };
    tick();

    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [id]);

  if (!video) return error ? <Notice tone="error">{error}</Notice> : <Loading />;

  const s = STATUS[video.status] ?? { text: video.status, cls: "tag tag-sky" };
  const rows = rowStates(video);
  const done = rows.filter((r) => r === "done").length;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section className="panel flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`${s.cls} px-3 py-1 text-sm`}>{s.text}</span>
          {video.duration_sec != null && <span className="text-sm text-mute">{formatTime(video.duration_sec)}</span>}
        </div>
        <h2 className="font-display text-2xl font-bold break-words md:text-3xl">{video.title}</h2>

        <div className="flex flex-wrap items-center gap-2 text-sm empty:hidden">
          <TopicChips ids={video.topics} prefix={<span className="text-mute">Темы:</span>} />
        </div>

        {/* У сбоя с известной причиной показываем только её — общий текст был бы дублем */}
        {video.status === "failed" && video.fail_reason ? (
          <Notice tone="error">
            <b>Что случилось:</b> {video.fail_reason}
          </Notice>
        ) : (
          s.note && <Notice tone={video.status === "failed" ? "error" : "info"}>{s.note}</Notice>
        )}
        {video.status === "rejected" && video.reject_reason && (
          <Notice tone="error">
            <b>Причина:</b> {video.reject_reason}
          </Notice>
        )}
        {video.status === "approved" && (
          <Notice>
            <span className="text-lime">✓ Проверка пройдена.</span> Скоро ролик появится в каталоге «Видео/Хост».
          </Notice>
        )}
        {error && <Notice tone="warn">Связь с сервером прерывается: {error}</Notice>}

        <div className="flex flex-wrap gap-3">
          <Link href="/upload" className="btn btn-ghost">
            ← Загрузить ещё
          </Link>
          {(video.status === "uploaded" || video.status === "processing") && (
            <CancelButton videoId={video.id} onDone={setVideo} />
          )}
        </div>
      </section>

      <section className="panel flex flex-col gap-4 p-5">
        <header className="flex items-center gap-3">
          <Icon name="shield" className="size-6 text-neon" />
          <div>
            <h2 className="font-display text-lg font-bold">ИИ-модерация</h2>
            <p className="text-xs text-lime">
              {video.status === "uploaded"
                ? "ждём свободный обработчик"
                : video.status === "processing"
                  ? `шаг ${done + 1} из ${PIPELINE.length}`
                  : video.status === "canceled"
                    ? "проверка отменена"
                    : "проверка завершена"}
            </p>
          </div>
        </header>

        {video.status !== "canceled" && (
          <ProgressBar
            label="Общий прогресс"
            value={video.status === "uploaded" ? null : FINAL_STATUSES.includes(video.status) || video.status === "needs_review" ? 1 : done / PIPELINE.length}
          />
        )}

        <ul className="flex flex-col gap-1.5">
          {PIPELINE.map((p, i) => {
            const st = rows[i];
            return (
              <li
                key={p.step}
                className={`flex flex-col gap-2 rounded-xl px-3 py-2 text-sm ${
                  st === "current" ? "border border-neon/60 bg-neon/10" : "bg-black/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <StepDot state={st} />
                  <span className={`flex-1 ${st === "todo" || st === "skipped" ? "text-mute" : "text-ink"}`}>{p.label}</span>
                  <span
                    className={`text-xs ${st === "done" ? "text-lime" : st === "current" ? "text-neon" : "text-mute"}`}
                  >
                    {st === "done"
                      ? "готово"
                      : st === "current"
                        ? video.progress != null
                          ? `${video.progress}%`
                          : "идёт"
                        : st === "skipped"
                          ? video.status === "canceled"
                            ? "отменён"
                            : "пропущен"
                          : "ожидает"}
                  </span>
                </div>
                {st === "current" && video.progress != null && (
                  <div className="h-1 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-neon transition-[width]" style={{ width: `${video.progress}%` }} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-mute">Страница обновляется сама — можно не перезагружать.</p>
      </section>
    </div>
  );
}

// Отмена проверки автором. Подтверждение обязательно: файл удаляется, вернуть нельзя.
function CancelButton({ videoId, onDone }: { videoId: string; onDone: (v: VideoOut) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    if (!confirm("Отменить проверку? Загруженный файл удалится — чтобы продолжить, видео придётся загрузить заново.")) return;
    setBusy(true);
    setError(null);
    try {
      await api.cancelVideo(videoId);
    } catch (e) {
      // 409 — проверка успела закончиться раньше, чем дошёл запрос: просто покажем итог
      if (!(e instanceof ApiError && e.status === 409)) {
        setError(e instanceof ApiError ? e.message : "Не удалось отменить");
        setBusy(false);
        return;
      }
    }
    // Сразу показываем новый статус, не дожидаясь очередного опроса
    try {
      onDone(await api.getVideo(videoId));
    } catch {}
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-1">
      <button onClick={cancel} disabled={busy} className="btn btn-danger">
        <Icon name="x" className="size-4" strokeWidth={2.4} />
        {busy ? "Отменяем…" : "Отменить проверку"}
      </button>
      {error && <p className="text-xs text-rose">{error}</p>}
    </div>
  );
}

function StepDot({ state }: { state: RowState }) {
  if (state === "done")
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-lime text-lime">
        <Icon name="check" className="size-3" strokeWidth={3} />
      </span>
    );
  if (state === "current")
    return <span className="size-5 shrink-0 animate-pulse rounded-full bg-neon shadow-[0_0_10px_rgb(92_203_239/0.8)]" />;
  return <span className="size-5 shrink-0 rounded-full border border-dashed border-mute" />;
}
