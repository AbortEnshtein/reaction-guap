"use client";

import Link from "next/link";
import { useState } from "react";
import { checkTime, isoDay, newRequestHref, parseDay } from "@/lib/mentorship";
import { useTodayIso } from "@/lib/useTodayIso";
import { Calendar } from "../mentorship/Calendar";
import { NearestMeeting } from "../mentorship/NearestMeeting";
import { TimeRangePicker } from "../mentorship/TimeRangePicker";

const MONTHS_AHEAD = 2; // как в полной форме заявки

// Блок «Менторство» на главной: предвыбор дня и времени. «Оставить заявку» открывает полную форму,
// куда выбранное переносится через адрес (?date=&from=&to=) — вводить заново не нужно.
export function MentorshipTeaser() {
  const todayIso = useTodayIso();
  const now = todayIso ? parseDay(todayIso) : null;
  const [shift, setShift] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const view = now ? new Date(now.getFullYear(), now.getMonth() + shift, 1) : null;
  const selectedDay = view && date?.startsWith(isoDay(view).slice(0, 8)) ? Number(date.slice(8)) : null;
  // «17 декабря» — родительный падеж месяца даёт сам toLocaleDateString, когда есть число
  const dayText = date ? parseDay(date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) : null;
  const timeOk = from !== "" && to !== "" && !checkTime(from, to);
  const href = newRequestHref(date, timeOk ? from : "", timeOk ? to : "");

  return (
    <section className="flex flex-col gap-4">
      <h2 className="heading-pill self-start text-lg">Менторство · выбери день и время</h2>
      <ol className="flex flex-wrap items-center gap-x-5 gap-y-2 self-start rounded-2xl bg-black/50 px-4 py-2.5 text-xs text-ink-2">
        <li className="font-semibold text-neon">Как пользоваться «Менторством»:</li>
        {["Выбери день в календаре", "Выбери пару или своё время", "Оставь заявку — ментор откликнется"].map((t, i) => (
          <li key={t} className="flex items-center gap-2">
            <Step n={i + 1} /> {t}
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_auto_minmax(0,1fr)]">
        <div className="relative">
          <Step n={1} className="absolute -top-2 -left-2 z-10" />
          {now && view ? (
            <Calendar
              year={view.getFullYear()}
              month={view.getMonth()}
              today={shift === 0 ? now.getDate() : undefined}
              states={{}}
              selected={selectedDay}
              onSelect={(d) => setDate(isoDay(new Date(view.getFullYear(), view.getMonth(), d)))}
              onPrev={shift > 0 ? () => setShift(shift - 1) : undefined}
              onNext={shift < MONTHS_AHEAD ? () => setShift(shift + 1) : undefined}
            />
          ) : (
            <div className="aspect-[7/8] rounded-3xl border border-neon/50 bg-[#0f1d26]/90" />
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-xs text-ink-2">
            <Step n={2} /> Время{dayText ? ` на ${dayText}` : ""}
          </p>
          <TimeRangePicker
            from={from}
            to={to}
            onChange={(f, t) => {
              setFrom(f);
              setTo(t);
            }}
            vertical
          />
        </div>

        <div className="flex flex-col gap-3">
          <NearestMeeting />
          <div className="relative self-start">
            <Step n={3} className="absolute -top-2 -left-2 z-10" />
            <Link href={href} className="btn btn-neon">
              ✦ Оставить заявку
            </Link>
          </div>
          {(date || timeOk) && (
            <p className="text-xs text-mute">выбранные день и время перенесутся в заявку</p>
          )}
        </div>
      </div>
    </section>
  );
}

function Step({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span
      className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-neon font-display text-[10px] font-bold text-space-900 ${className}`}
    >
      {n}
    </span>
  );
}
