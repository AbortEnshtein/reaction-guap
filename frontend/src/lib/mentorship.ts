import type { MentorStatus } from "./api";

// Корпуса для встреч — тот же список проверяет бэкенд (schemas/mentors.py: Place).
// Время свободное (7:00–22:00, до 4 часов); пары ГУАП ниже — подсказки в выпадающем списке.
export const PAIRS: { n: number; from: string; to: string }[] = [
  { n: 1, from: "09:30", to: "11:00" },
  { n: 2, from: "11:10", to: "12:40" },
  { n: 3, from: "13:00", to: "14:30" },
  { n: 4, from: "15:10", to: "16:40" },
  { n: 5, from: "16:50", to: "18:20" }, // на фото расписания 5-й пары не было — по перерывам соседних
  { n: 6, from: "18:40", to: "20:10" },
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

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Те же правила, что на бэкенде (schemas/mentors.py): 7:00–22:00, конец позже начала, не дольше 4 часов */
export function checkTime(from: string, to: string): string | null {
  if (!from || !to) return "Укажи время начала и конца";
  if (minutes(from) < 7 * 60 || minutes(to) > 22 * 60) return "Встречи — с 7:00 до 22:00";
  if (minutes(to) <= minutes(from)) return "Конец должен быть позже начала";
  if (minutes(to) - minutes(from) > 4 * 60) return "Встреча не дольше 4 часов";
  return null;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const HH_MM = /^\d{2}:\d{2}$/;

/** Предвыбор с главной → адрес формы: /mentorship/new?date=2026-12-17&from=13:00&to=14:30 */
export function newRequestHref(date: string | null, from: string, to: string): string {
  const q = new URLSearchParams();
  if (date) q.set("date", date);
  if (from) q.set("from", from);
  if (to) q.set("to", to);
  const qs = q.toString();
  return qs ? `/mentorship/new?${qs}` : "/mentorship/new";
}

/** Разбор предвыбора из адреса; мусор молча отбрасываем */
export function readPrefill(get: (k: string) => string | null) {
  const date = get("date");
  const from = get("from");
  const to = get("to");
  return {
    date: date && ISO_DAY.test(date) ? date : null,
    from: from && HH_MM.test(from) ? from : "",
    to: to && HH_MM.test(to) ? to : "",
  };
}

/** Сколько месяцев между месяцем a и месяцем b (для листания календаря к выбранной дате) */
export const monthsBetween = (a: Date, b: Date) =>
  (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
