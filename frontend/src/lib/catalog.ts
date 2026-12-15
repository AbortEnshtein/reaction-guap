import { useEffect, useState } from "react";
import { api, type CatalogOut, type TopicOut } from "./api";

// Каталог почти не меняется (меняются только счётчики роликов), поэтому один запрос
// делим между всеми компонентами страницы и держим минуту.
const TTL_MS = 60_000;
let cached: { at: number; promise: Promise<CatalogOut> } | null = null;

export function loadCatalog(): Promise<CatalogOut> {
  if (!cached || Date.now() - cached.at > TTL_MS) {
    const promise = api.getCatalog().catch((e) => {
      cached = null; // ошибку не кэшируем — следующий вызов попробует снова
      throw e;
    });
    cached = { at: Date.now(), promise };
  }
  return cached.promise;
}

export function useCatalog(): { data: CatalogOut | null; error: string | null } {
  const [data, setData] = useState<CatalogOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    loadCatalog().then(
      (c) => alive && setData(c),
      (e) => alive && setError(e instanceof Error ? e.message : "Не удалось загрузить каталог"),
    );
    return () => {
      alive = false;
    };
  }, []);
  return { data, error };
}

const byIdCache = new WeakMap<CatalogOut, Map<string, TopicOut>>();

export function topicsById(c: CatalogOut): Map<string, TopicOut> {
  let m = byIdCache.get(c);
  if (!m) {
    m = new Map(c.topics.map((t) => [t.id, t]));
    byIdCache.set(c, m);
  }
  return m;
}

// ── Разделы окна «Темы по разделам химии» ───────────────────────────────────
export type Tab = "course" | "exams" | "grades";

export const TABS: { id: Tab; label: string; heading: string }[] = [
  { id: "course", label: "Общий курс", heading: "Темы по разделам химии" },
  { id: "exams", label: "Экзамены", heading: "Подготовка к ОГЭ и ЕГЭ" },
  { id: "grades", label: "По классам", heading: "Темы по классам (ФОП)" },
];

export type Section = {
  id: string;
  glyph: string;
  title: string;
  topics: TopicOut[];
  videos: number; // разных роликов в разделе
  groups: { label: string; topics: TopicOut[] }[]; // в разделах — по классам, в классах — по блокам
};

function byGrade(topics: TopicOut[]) {
  const grades = [...new Set(topics.map((t) => t.grade))].sort((a, b) => a - b);
  return grades.map((g) => ({ label: `${g} класс`, topics: topics.filter((t) => t.grade === g) }));
}

export function sectionsOf(c: CatalogOut, tab: Tab): Section[] {
  if (tab === "grades") {
    return c.grades.map((g) => {
      const topics = c.topics.filter((t) => t.grade === g.grade);
      return {
        id: String(g.grade),
        glyph: String(g.grade),
        title: `${g.grade} класс · ${g.title}`,
        topics,
        videos: g.videos ?? videosIn(topics),
        groups: g.blocks.map((b) => ({ label: b, topics: topics.filter((t) => t.block === b) })),
      };
    });
  }
  const list = tab === "course" ? c.course : c.exams;
  return list.map((s) => {
    const topics = c.topics.filter((t) => (tab === "course" ? t.course : t.exams).includes(s.id));
    return { ...s, topics, videos: s.videos ?? videosIn(topics), groups: byGrade(topics) };
  });
}

// Запасной подсчёт для старого бэкенда: сумма по темам, ролик с двумя темами считается дважды
export const videosIn = (topics: TopicOut[]) => topics.reduce((n, t) => n + t.videos, 0);

/** «21 тема», «3 темы», «5 тем» */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return `${n} ${one}`;
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}
