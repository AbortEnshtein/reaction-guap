import { Suspense } from "react";
import { TopicsCatalog } from "@/components/catalog/TopicsCatalog";
import { Loading } from "@/components/ui/Loading";

// useSearchParams известен только во время запроса — с cacheComponents компонент сидит в Suspense.
export default function TopicsPage() {
  return (
    <main className="mx-auto w-full max-w-[1500px] flex-1 px-3 py-6 md:px-6">
      <Suspense fallback={<Loading text="Загружаем каталог тем…" />}>
        <TopicsCatalog />
      </Suspense>
    </main>
  );
}
