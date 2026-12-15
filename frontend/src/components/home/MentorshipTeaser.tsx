"use client";

import Link from "next/link";
import { useState } from "react";
import { TIME_PRESETS, parseDay, timeLabel } from "@/lib/mentorship";
import { useTodayIso } from "@/lib/useTodayIso";
import { Calendar, SlotPicker } from "../mentorship/Calendar";
import { NearestMeeting } from "../mentorship/NearestMeeting";

// Блок «Менторство» на главной: календарь текущего месяца, время и ближайшая встреча.
// Выбор здесь — подсказка; сама заявка оформляется на /mentorship/new.
export function MentorshipTeaser() {
  const todayIso = useTodayIso();
  const now = todayIso ? parseDay(todayIso) : null;
  const [day, setDay] = useState<number | null>(null);
  const presets = TIME_PRESETS.map(([from, to]) => timeLabel(from, to));
  const [slot, setSlot] = useState<string | null>(presets[0]);
  // «17 декабря» — родительный падеж месяца даёт сам toLocaleDateString, когда есть число
  const dayText = day && now
    ? new Date(now.getFullYear(), now.getMonth(), day).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })
    : null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="heading-pill self-start text-lg">Менторство · выбери день и время</h2>
      <ol className="flex flex-wrap items-center gap-x-5 gap-y-2 self-start rounded-2xl bg-black/50 px-4 py-2.5 text-xs text-ink-2">
        <li className="font-semibold text-neon">Как пользоваться «Менторством»:</li>
        {["Выбери день в календаре", "Выбери удобное время", "Оставь заявку — ментор откликнется"].map((t, i) => (
          <li key={t} className="flex items-center gap-2">
            <Step n={i + 1} /> {t}
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_auto_minmax(0,1fr)]">
        <div className="relative">
          <Step n={1} className="absolute -top-2 -left-2 z-10" />
          {now ? (
            <Calendar
              year={now.getFullYear()}
              month={now.getMonth()}
              today={now.getDate()}
              states={{}}
              selected={day}
              onSelect={setDay}
            />
          ) : (
            <div className="aspect-[7/8] rounded-3xl border border-neon/50 bg-[#0f1d26]/90" />
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-xs text-ink-2">
            <Step n={2} /> Время{dayText ? ` на ${dayText}` : ""}
          </p>
          <SlotPicker slots={presets} value={slot} onChange={setSlot} vertical />
          <p className="text-xs text-mute">в заявке время можно указать любое</p>
        </div>

        <div className="flex flex-col gap-3">
          <NearestMeeting />
          <div className="relative self-start">
            <Step n={3} className="absolute -top-2 -left-2 z-10" />
            <Link href="/mentorship/new" className="btn btn-neon">
              ✦ Оставить заявку
            </Link>
          </div>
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
