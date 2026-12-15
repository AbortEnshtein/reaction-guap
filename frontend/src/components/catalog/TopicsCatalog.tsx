"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { TopicOut } from "@/lib/api";
import { type Section, TABS, type Tab, plural, sectionsOf, useCatalog } from "@/lib/catalog";
import { Icon } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";

// Окно «Темы по разделам химии» из макета. Вкладка и открытый раздел живут в адресе
// (/topics?tab=exams&s=organic): ссылкой можно поделиться, «Назад» в браузере работает.
export function TopicsCatalog() {
  const params = useSearchParams();
  const router = useRouter();
  const { data, error } = useCatalog();

  const raw = params.get("tab");
  const tab: Tab = TABS.some((t) => t.id === raw) ? (raw as Tab) : "course";
  const sid = params.get("s");
  const go = (t: Tab, s?: string) =>
    router.push(`/topics?tab=${t}${s ? `&s=${encodeURIComponent(s)}` : ""}`, { scroll: false });

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!data) return <Loading text="Загружаем каталог тем…" />;

  const sections = sectionsOf(data, tab);
  const open = sid ? sections.find((s) => s.id === sid) : undefined;
  const info = TABS.find((t) => t.id === tab)!;

  return (
    <section className="panel flex flex-col gap-5 p-4 md:p-7">
      {open ? (
        <SectionView section={open} tabLabel={info.label} onBack={() => go(tab)} />
      ) : (
        <>
          <header className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl border border-neon/60 text-neon">
              <Icon name="list" className="size-5" />
            </span>
            <h2 className="font-display text-xl font-bold md:text-2xl">{info.heading}</h2>
          </header>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Срез каталога">
            {TABS.map((t) => (
              <button key={t.id} type="button" className="chip" aria-pressed={t.id === tab} onClick={() => go(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          <p className="text-sm text-ink-2">
            Выбери раздел — откроется список тем. Метки: класс · углублённый уровень · экзамен · число роликов.
          </p>

          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {sections.map((s) => (
              <li key={s.id}>
                <SectionCard section={s} onOpen={() => go(tab, s.id)} />
              </li>
            ))}
          </ul>
        </>
      )}
      <Legend />
    </section>
  );
}

function Glyph({ text, big = false }: { text: string; big?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl border border-ink-2/50 bg-[linear-gradient(160deg,#13212c,#1b3340)] font-display font-black text-white ${
        big ? "size-12 text-xl" : "size-11 text-lg"
      }`}
    >
      {text}
    </span>
  );
}

function Meta({ section }: { section: Section }) {
  const { topics, videos } = section;
  return (
    <span className="text-xs">
      <span className="text-ink-2">{plural(topics.length, "тема", "темы", "тем")}</span>
      <span className="text-mute"> · </span>
      {videos > 0 ? (
        <span className="text-lime">{plural(videos, "ролик", "ролика", "роликов")}</span>
      ) : (
        <span className="text-mute">роликов пока нет</span>
      )}
    </span>
  );
}

const PREVIEW = 3;

function SectionCard({ section, onOpen }: { section: Section; onOpen: () => void }) {
  const rest = section.topics.length - PREVIEW;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-full w-full flex-col gap-3 rounded-2xl border border-neon/40 bg-space-900/80 p-4 text-left transition hover:border-neon hover:bg-space-700 hover:shadow-[0_0_18px_rgb(92_203_239/0.25)]"
    >
      <span className="flex items-center gap-3">
        <Glyph text={section.glyph} />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-display text-sm leading-tight font-bold md:text-base">{section.title}</span>
          <Meta section={section} />
        </span>
      </span>
      <ul className="flex flex-col gap-1 text-xs text-ink-2">
        {section.topics.slice(0, PREVIEW).map((t) => (
          <li key={t.id} className="truncate">
            · {t.title}
          </li>
        ))}
      </ul>
      {rest > 0 && <span className="mt-auto text-xs font-semibold text-neon">и ещё {rest} →</span>}
    </button>
  );
}

function SectionView({ section, tabLabel, onBack }: { section: Section; tabLabel: string; onBack: () => void }) {
  return (
    <>
      <header className="flex flex-wrap items-center gap-3 md:gap-4">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← Все разделы
        </button>
        <Glyph text={section.glyph} big />
        <span className="flex flex-col gap-0.5">
          <h2 className="font-display text-xl font-bold md:text-2xl">{section.title}</h2>
          <span className="text-xs text-mute">
            {tabLabel} · <Meta section={section} />
          </span>
        </span>
      </header>

      {/* Колонки как в макете: группа может перетекать в соседнюю колонку,
          но заголовок группы не отрывается от первой темы. */}
      <div className="gap-4 md:columns-2 xl:columns-3">
        {section.groups
          .filter((g) => g.topics.length > 0)
          .map((g) => (
            <div key={g.label} className="mb-3">
              <div className="break-inside-avoid">
                <h3 className="mb-2 font-display text-sm font-bold text-neon">{g.label}</h3>
                <TopicRow topic={g.topics[0]} />
              </div>
              {g.topics.slice(1).map((t) => (
                <TopicRow key={t.id} topic={t} />
              ))}
            </div>
          ))}
      </div>
    </>
  );
}

const TONE = {
  rose: "border-rose/60 bg-rose/10 text-rose",
  neon: "border-neon/60 bg-neon/10 text-neon",
  amber: "border-amber/60 bg-amber/10 text-amber",
  lime: "border-lime/60 bg-lime/10 text-lime",
  soon: "border-dashed border-ink-2/50 text-ink-2",
} as const;

function Label({ tone, title, children }: { tone: keyof typeof TONE; title?: string; children: React.ReactNode }) {
  return (
    <span title={title} className={`rounded-md border px-1.5 py-px text-[11px] leading-4 font-semibold ${TONE[tone]}`}>
      {children}
    </span>
  );
}

export function GradeBadge({ grade }: { grade: number }) {
  return (
    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-full font-display text-[11px] font-bold text-space-950 ${
        grade <= 9 ? "bg-lime" : "bg-violet"
      }`}
    >
      {grade}
    </span>
  );
}

/** Метки темы: углублённый уровень, ОГЭ/ЕГЭ (коды во всплывающей подсказке), число роликов */
export function TopicLabels({ topic: t }: { topic: TopicOut }) {
  return (
    <>
      {t.deep && <Label tone="rose">углубл.</Label>}
      {t.oge.length > 0 && (
        <Label tone="neon" title={`Кодификатор ОГЭ: ${t.oge.join(", ")}`}>
          ОГЭ
        </Label>
      )}
      {t.ege.length > 0 && (
        <Label tone="amber" title={`Кодификатор ЕГЭ: ${t.ege.join(", ")}`}>
          ЕГЭ
        </Label>
      )}
      {t.videos > 0 ? <Label tone="lime">▶ {t.videos}</Label> : <Label tone="soon">скоро</Label>}
    </>
  );
}

// Тема с роликами — ссылка на их список; без роликов — просто строка
function TopicRow({ topic: t }: { topic: TopicOut }) {
  const cls =
    "mb-2 flex break-inside-avoid flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl border border-white/8 bg-space-900/80 px-3 py-2";
  const body = (
    <>
      <GradeBadge grade={t.grade} />
      <span className="min-w-0 flex-1 text-sm">{t.title}</span>
      {/* На узком экране метки уходят под название (с отступом под кружок класса), на широком — справа */}
      <span className="flex w-full shrink-0 gap-1 pl-[34px] sm:ml-auto sm:w-auto sm:pl-0">
        <TopicLabels topic={t} />
      </span>
    </>
  );
  return t.videos > 0 ? (
    <Link href={`/topics/${t.id}`} className={`${cls} transition hover:border-lime/60 hover:bg-space-700`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Legend() {
  return (
    <footer className="flex flex-wrap items-center gap-2 border-t border-white/8 pt-4 text-xs text-mute">
      <span>Метки:</span>
      <span className="rounded-md bg-lime px-1.5 py-px text-[11px] font-semibold text-space-950">8–9 кл.</span>
      <span className="rounded-md bg-violet px-1.5 py-px text-[11px] font-semibold text-space-950">10–11 кл.</span>
      <Label tone="rose">углубл.</Label>
      <Label tone="neon">ОГЭ</Label>
      <Label tone="amber">ЕГЭ</Label>
      <Label tone="soon">скоро — роликов пока нет</Label>
      <span className="ml-1">· наведи на ОГЭ/ЕГЭ — увидишь коды кодификатора</span>
    </footer>
  );
}
