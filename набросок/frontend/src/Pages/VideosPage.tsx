"use client";

import { useState } from "react";

import VideoList from "@/src/Components/VideoList";
import VideoUploader from "@/src/Components/VideoUploader";

export default function VideosPage() {
  // Ключ пересоздаёт VideoList после загрузки, чтобы список обновился
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Видеоконтент
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Прикрепите видео в обычных форматах — оно будет сжато, очищено от
          шума и проанализировано в очереди обработки.
        </p>
      </header>

      <VideoUploader onUploaded={() => setRefreshKey((key) => key + 1)} />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Загруженные видео
        </h2>
        <VideoList key={refreshKey} />
      </section>
    </main>
  );
}