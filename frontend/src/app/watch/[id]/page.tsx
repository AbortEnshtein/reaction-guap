import { Suspense } from "react";
import { WatchVideo } from "@/components/watch/WatchVideo";
import { Loading } from "@/components/ui/Loading";

export default function WatchPage() {
  return (
    <main className="mx-auto w-full max-w-[1100px] flex-1 px-3 py-6 md:px-6">
      <Suspense fallback={<Loading text="Загружаем видео…" />}>
        <WatchVideo />
      </Suspense>
    </main>
  );
}
