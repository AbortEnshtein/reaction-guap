import { Suspense } from "react";
import { VideoStatusCard } from "@/components/VideoStatusCard";

export default function VideoPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-12">
      {/* id из URL известен только во время запроса — нужен Suspense (требование cacheComponents) */}
      <Suspense fallback={<p className="text-zinc-500">Загрузка…</p>}>
        <VideoStatusCard />
      </Suspense>
    </main>
  );
}
