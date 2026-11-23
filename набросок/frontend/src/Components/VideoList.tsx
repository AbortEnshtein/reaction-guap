"use client";

import { useCallback, useEffect, useState } from "react";

import {
  cancelProcessing,
  deleteVideo,
  fetchVideos,
  formatDuration,
  formatFileSize,
  isVideoInQueue,
  videoFileUrl,
  type Video,
  type VideoStatus,
} from "@/src/Api/videos";
import ProcessingStatus from "@/src/Components/ProcessingStatus";

/** Как часто обновляем список, пока есть видео в очереди. */
const POLL_INTERVAL_MS = 4000;

export default function VideoList() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchVideos();
      setVideos(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось загрузить список видео",
      );
    }
  }, []);

  // Первичная загрузка
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchVideos();
        if (!cancelled) setVideos(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Не удалось загрузить список видео",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Автообновление, пока хотя бы одно видео ещё обрабатывается
  const hasActive = videos.some(isVideoInQueue);
  useEffect(() => {
    if (!hasActive) return;
    const timer = setInterval(load, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasActive, load]);

  const handleCancel = async (id: number) => {
    if (!window.confirm("Отменить обработку этого видео?")) return;
    try {
      await cancelProcessing(id);
      await load(); // видео остаётся на месте со статусом "canceled"
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось отменить обработку",
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Удалить это видео?")) return;
    try {
      await deleteVideo(id);
      setVideos((prev) => prev.filter((video) => video.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить видео");
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Загрузка списка видео…
      </p>
    );
  }

  if (error) {
    return (
      <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
        {error}
      </p>
    );
  }

  if (videos.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Пока нет загруженных видео.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {videos.map((video) => (
        <li
          key={video.id}
          className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-zinc-900 dark:text-zinc-50">
                {video.title}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {video.filename} · {formatFileSize(video.size)}
                {video.duration_seconds
                  ? ` · ${formatDuration(video.duration_seconds)}`
                  : ""}
                {" · "}
                {new Date(video.created_at).toLocaleString("ru-RU")}
              </p>
            </div>
            {isVideoInQueue(video) ? (
              <button
                type="button"
                onClick={() => handleCancel(video.id)}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-600 transition-colors hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50"
                aria-label={`Отменить обработку видео «${video.title}»`}
              >
                Отменить
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleDelete(video.id)}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                aria-label={`Удалить видео «${video.title}»`}
              >
                Удалить
              </button>
            )}
          </div>

          {/* Плашка ожидания / ошибка обработки */}
          <ProcessingStatus video={video} />

          {video.description && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {video.description}
            </p>
          )}

          {/* Метаданные обработки, когда видео готово */}
          {video.status === "done" && <ProcessedMeta video={video} />}

          {/* Плеер показываем только для полностью обработанных видео:
              до этого файл ещё не сжат, и «сырой» оригинал лучше не отдавать. */}
          {video.status === "done" && (
            <video
              controls
              preload="metadata"
              src={videoFileUrl(video.id)}
              className="aspect-video w-full rounded-xl bg-black"
            >
              Ваш браузер не поддерживает воспроизведение видео.
            </video>
          )}
        </li>
      ))}
    </ul>
  );
}

const STATUS_BADGES: Record<VideoStatus, { label: string; className: string }> = {
  pending: {
    label: "В очереди",
    className:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  },
  processing: {
    label: "Обработка",
    className:
      "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
  },
  done: {
    label: "Готово",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  },
  failed: {
    label: "Ошибка",
    className: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200",
  },
  canceled: {
    label: "Отменено",
    className:
      "bg-zinc-100 text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300",
  },
};

/** Карточка с предметной областью, тегами и транскрипцией. */
function ProcessedMeta({ video }: { video: Video }) {
  const badge = STATUS_BADGES[video.status];
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/40">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
        >
          {badge.label}
        </span>

        {video.subject_area && (
          <span className="text-sm text-zinc-700 dark:text-zinc-300">
            Предметная область:{" "}
            <strong className="capitalize">{video.subject_area}</strong>
          </span>
        )}

        {video.transcription_confidence !== null &&
          video.transcription_confidence !== undefined && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Уверенность распознавания:{" "}
              {Math.round(video.transcription_confidence * 100)}%
            </span>
          )}
      </div>

      {video.tags && video.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {video.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {video.transcription && (
        <details className="group">
          <summary className="cursor-pointer select-none text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100">
            Расшифровка речи{" "}
            <span className="ml-1 text-zinc-400 group-open:hidden">
              (показать)
            </span>
            <span className="ml-1 hidden text-zinc-400 group-open:inline">
              (скрыть)
            </span>
          </summary>
          <p className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {video.transcription}
          </p>
        </details>
      )}
    </div>
  );
}
