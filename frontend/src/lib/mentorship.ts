import type { MentorStatus } from "./api";

// Корпуса для встреч — тот же список проверяет бэкенд (schemas/mentors.py: Place).
// Время свободное (7:00–22:00, до 4 часов); пары ниже — только быстрые подсказки.
export const TIME_PRESETS: [string, string][] = [
  ["12:10", "13:40"],
  ["13:50", "15:20"],
  ["15:30", "17:00"],
];
export const PLACES = ["Б. Морская 67", "Гастелло 15", "Ленсовета 14"];

export const STATUS: Record<MentorStatus, { label: string; tone: string }> = {
  pending: { label: "ждёт ментора", tone: "border-amber/60 bg-amber/10 text-amber" },
  accepted: { label: "ментор откликнулся", tone: "border-neon/60 bg-neon/10 text-neon" },
  confirmed: { label: "встреча назначена", tone: "border-lime/60 bg-lime/10 text-lime" },
  rejected: { label: "отменена", tone: "border-rose/60 bg-rose/10 text-rose" },
};

/** «2026-12-17» → объект Date в местном времени (без сдвига на часовой пояс, как у new Date(iso)) */
export function parseDay(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Date → «2026-12-17» в местном времени (toISOString дал бы UTC и мог сдвинуть день) */
export function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const dayLabel = (iso: string) =>
  parseDay(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "short" });

/** Полночь сегодняшнего дня — для фильтров «сегодня / завтра / на неделе» */
export function today(): Date {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

/** Имя для показа: почта без домена («ivanov@st.guap.ru» → «ivanov») */
export const shortName = (name: string) => name.split("@")[0];

/** «12:10:00» → «12:10» */
export const hhmm = (t: string) => t.slice(0, 5);
export const timeLabel = (from: string, to: string) => `${hhmm(from)}–${hhmm(to)}`;
