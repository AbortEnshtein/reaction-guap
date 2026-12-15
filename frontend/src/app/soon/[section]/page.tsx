import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteTiles } from "@/components/layout/SideNav";
import { Planet } from "@/components/ui/Planet";
import { SOON_SECTIONS } from "@/lib/sections";

// Заглушка для разделов из макета, которых ещё нет. Все адреса известны заранее —
// generateStaticParams позволяет собрать страницы при сборке (так требует cacheComponents для params).
export function generateStaticParams() {
  return Object.keys(SOON_SECTIONS).map((section) => ({ section }));
}

export default async function SoonPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const info = SOON_SECTIONS[section];
  if (!info) notFound();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-3 py-10 md:px-6">
      <section className="panel flex flex-col items-center gap-5 p-10 text-center">
        <Planet icon="atom" size={110} />
        <h2 className="font-display text-3xl font-bold">{info.title}</h2>
        <p className="max-w-xl text-ink-2">{info.about}</p>
        <p className="rounded-full border border-dashed border-lime/70 px-4 py-1.5 text-sm text-lime">
          Раздел в разработке — скоро здесь будет жарко, как в реакции горения
        </p>
        <Link href="/" className="btn btn-ghost">
          ← Главное меню
        </Link>
      </section>
      <SiteTiles />
    </main>
  );
}
