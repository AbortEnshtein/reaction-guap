"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, FINAL_STATUSES, api, type VideoOut, type VideoStatus } from "@/lib/api";
import { ProgressBar } from "./ProgressBar";

const POLL_MS = 2000;

const STATUS: Record<VideoStatus, { text: string; cls: string; note?: string }> = {
  uploaded: { text: "В очереди", cls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  processing: { text: "Проверяется", cls: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300" },
  needs_review: {
    text: "У модератора",
    cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    note: "Автоматическая проверка не уверена — видео посмотрит человек. Обычно это недолго.",
  },
  approved: {
    text: "Опубликовано",
    cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  },
  rejected: { text: "Отклонено", cls: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300" },
  failed: {
    text: "Ошибка обработки",
    cls: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    note: "Что-то пошло не так на нашей стороне. Попробуйте загрузить видео ещё раз.",
  },
};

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

  if (!video) {
    return error ? <p className="text-red-600">{error}</p> : <p className="text-zinc-500">Загрузка…</p>;
  }

  const s = STATUS[video.status] ?? { text: video.status, cls: "bg-zinc-100" };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{video.title}</h1>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${s.cls}`}>{s.text}</span>
      </div>

      {video.status === "processing" && (
        <ProgressBar
          label={video.step ?? "Обработка"}
          value={video.progress == null ? null : video.progress / 100}
        />
      )}
      {video.status === "uploaded" && <ProgressBar label="Ждёт свободного обработчика" value={null} />}

      {s.note && <p className="text-sm text-zinc-500">{s.note}</p>}
      {video.status === "rejected" && video.reject_reason && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          Причина: {video.reject_reason}
        </p>
      )}
      {error && <p className="text-sm text-amber-600">Связь с сервером прерывается: {error}</p>}

      <Link href="/upload" className="text-sm text-blue-600 hover:underline">
        ← Загрузить ещё
      </Link>
    </div>
  );
}
