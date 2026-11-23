import { RequireAuth } from "@/components/RequireAuth";
import { VideoUploader } from "@/components/VideoUploader";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-12">
      <header>
        <h1 className="text-2xl font-semibold">Загрузка видео</h1>
        <p className="text-zinc-500">После загрузки видео автоматически проходит ИИ-модерацию.</p>
      </header>
      <RequireAuth>
        <VideoUploader />
      </RequireAuth>
    </main>
  );
}
