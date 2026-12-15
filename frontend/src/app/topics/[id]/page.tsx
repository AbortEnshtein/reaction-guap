import { Suspense } from "react";
import { TopicVideos } from "@/components/catalog/TopicVideos";
import { Loading } from "@/components/ui/Loading";

export default function TopicPage() {
  return (
    <main className="mx-auto w-full max-w-[1500px] flex-1 px-3 py-6 md:px-6">
      {/* id из URL известен только во время запроса — нужен Suspense (требование cacheComponents) */}
      <Suspense fallback={<Loading text="Загружаем ролики…" />}>
        <TopicVideos />
      </Suspense>
    </main>
  );
}
