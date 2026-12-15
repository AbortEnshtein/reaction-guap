"use client";

/** Отметка дня: есть свободные места / мест нет. Пока не используется — все дни обычные. */
export type DayState = "free" | "full";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

type Cell = { day: number; inMonth: boolean };

// Сетка месяца с понедельника: хвост прошлого месяца + дни + начало следующего, ровно по неделям.
function monthCells(year: number, month: number): Cell[] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // getDay(): 0 — воскресенье; нам нужен понедельник = 0
  const days = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const cells: Cell[] = [];
  for (let i = lead; i > 0; i--) cells.push({ day: prevDays - i + 1, inMonth: false });
  for (let d = 1; d <= days; d++) cells.push({ day: d, inMonth: true });
  for (let d = 1; cells.length % 7; d++) cells.push({ day: d, inMonth: false });
  return cells;
}

export function Calendar({
  year,
  month,
  today,
  states,
  selected,
  onSelect,
  onPrev,
  onNext,
}: {
  year: number;
  month: number;
  today?: number; // число месяца; дни раньше него нельзя выбрать
  states: Record<number, DayState>;
  selected: number | null;
  onSelect: (day: number) => void;
  onPrev?: () => void; // без обработчика стрелка выключена
  onNext?: () => void;
}) {
  const title = new Date(year, month, 1).toLocaleString("ru-RU", { month: "long", year: "numeric" });

  return (
    <div className="rounded-3xl border border-neon/50 bg-[#0f1d26]/90 p-4 shadow-[0_0_18px_rgb(92_203_239/0.2)]">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          disabled={!onPrev}
          onClick={onPrev}
          aria-label="Предыдущий месяц"
          className="flex size-8 items-center justify-center rounded-full border border-neon/60 text-neon transition enabled:hover:bg-neon/15 disabled:opacity-30"
        >
          ‹
        </button>
        <p className="font-display font-bold capitalize">{title.replace(" г.", "")}</p>
        <button
          type="button"
          disabled={!onNext}
          onClick={onNext}
          aria-label="Следующий месяц"
          className="flex size-8 items-center justify-center rounded-full border border-neon/60 text-neon transition enabled:hover:bg-neon/15 disabled:opacity-30"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((w, i) => (
          <span key={w} className={`pb-1 text-xs ${i >= 5 ? "text-lime" : "text-mute"}`}>
            {w}
          </span>
        ))}
        {monthCells(year, month).map((c, i) => {
          if (!c.inMonth)
            return (
              <span key={i} className="flex aspect-square items-center justify-center rounded-xl bg-white/[0.03] font-display text-sm text-white/20">
                {c.day}
              </span>
            );
          const state = states[c.day];
          const isSel = selected === c.day;
          const isToday = today === c.day;
          const past = today != null && c.day < today;
          return (
            <button
              key={i}
              type="button"
              disabled={past || state === "full"}
              onClick={() => onSelect(c.day)}
              aria-pressed={isSel}
              title={state === "full" ? "Мест нет" : state === "free" ? "Есть свободные места" : undefined}
              className={`relative flex aspect-square items-center justify-center rounded-xl font-display text-sm font-bold transition ${
                isSel
                  ? "border-2 border-neon bg-neon/15 shadow-[0_0_12px_rgb(92_203_239/0.5)]"
                  : state === "free"
                    ? "border border-dashed border-lime/80 bg-white/5 hover:bg-white/10"
                    : isToday
                      ? "border border-white/80 bg-white/5"
                      : "border border-transparent bg-white/5 hover:bg-white/10"
              } ${past ? "text-white/25" : ""}`}
            >
              {c.day}
              {(isSel || state) && (
                <span
                  className={`absolute bottom-1.5 size-1.5 rounded-full ${
                    isSel ? "bg-neon" : state === "free" ? "bg-lime" : "bg-violet"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CalendarLegend() {
  return (
    <ul className="flex flex-col gap-2 rounded-2xl bg-black/40 p-3 text-xs text-ink-2">
      <li className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-neon" /> выбранный день
      </li>
      <li className="flex items-center gap-2">
        <span className="size-2 rounded-full border border-dashed border-lime" /> есть свободные места
      </li>
      <li className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-violet" /> мест нет
      </li>
      <li className="flex items-center gap-2">
        <span className="size-2 rounded-full border border-white" /> сегодня
      </li>
    </ul>
  );
}

/** Кнопки-слоты времени («12:10 – 13:40») */
export function SlotPicker({
  slots,
  value,
  onChange,
  vertical = false,
}: {
  slots: string[];
  value: string | null;
  onChange: (s: string) => void;
  vertical?: boolean;
}) {
  return (
    <div className={`flex gap-2 ${vertical ? "flex-col items-start" : "flex-wrap"}`}>
      {slots.map((s) => {
        const on = value === s;
        return (
          <button
            key={s}
            onClick={() => onChange(s)}
            aria-pressed={on}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 font-display text-sm font-bold transition ${
              on
                ? "border-neon bg-neon/15 text-white shadow-[0_0_12px_rgb(92_203_239/0.45)]"
                : "border-white/15 bg-black/50 text-ink-2 hover:bg-white/10"
            }`}
          >
            {on && <span className="size-1.5 rounded-full bg-lime" />}
            {s}
          </button>
        );
      })}
    </div>
  );
}
