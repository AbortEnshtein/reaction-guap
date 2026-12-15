"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, type PublicVideo, api, formatTime, watchFileUrl } from "@/lib/api";
import { TopicChips } from "../catalog/TopicChips";
import { formatDate } from "../catalog/TopicVideos";
import { Loading, Notice } from "../ui/Loading";
import { Video } from "../ui/Video";

/** /watch/[id] — публичный просмотр одобренного ролика */
export function WatchVideo() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<PublicVideo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playError, setPlayError] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    api.watch(id, ctrl.signal).then(setVideo, (e) => {
      if (ctrl.signal.aborted) return;
      setError(
        e instanceof ApiError && e.status === 404
          ? "Видео не найдено или ещё не прошло проверку."
          : e instanceof Error
            ? e.message
            : "Не удалось загрузить видео",
      );
    });
    return () => ctrl.abort();
  }, [id]);

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!video) return <Loading text="Загружаем видео…" />;

  return (
    <article className="panel flex flex-col gap-4 overflow-hidden p-0">
      {playError ? (
        <p className="flex aspect-video items-center justify-center bg-black p-6 text-center text-sm text-ink-2">
          Браузер не смог воспроизвести этот файл: скорее всего, он в формате, который браузеры не поддерживают.
          Позже ролики будут перекодироваться автоматически.
        </p>
      ) : (
        <Video
          src={watchFileUrl(video.id)}
          controls
          preload="metadata"
          onError={() => setPlayError(true)}
          className="aspect-video w-full bg-black"
        />
      )}
      <div className="flex flex-col gap-3 px-4 pb-5 md:px-7 md:pb-7">
        <h2 className="font-display text-xl font-bold break-words md:text-2xl">{video.title}</h2>
        <p className="text-sm text-mute">
          {video.duration_sec != null && `${formatTime(video.duration_sec)} · `}
          {formatDate(video.created_at)}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-sm empty:hidden">
          <TopicChips ids={video.topics} prefix={<span className="text-mute">Темы:</span>} />
        </div>
      </div>
    </article>
  );
}
