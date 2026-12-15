"use client";

import Link from "next/link";
import { useState } from "react";
import { DEMO_DAYS, DEMO_MONTH, DEMO_TODAY, NEAREST, SLOTS } from "@/lib/mentorshipMock";
import { Calendar, CalendarLegend, SlotPicker } from "../mentorship/Calendar";
import { DemoBadge } from "../ui/DemoBadge";

// Блок «Менторство · выбери день и время» на главной. ЗАГЛУШКА: данные из mentorshipMock.
export function MentorshipTeaser() {
  const [day, setDay] = useState<number | null>(12);
  const [slot, setSlot] = useState<string | null>(SLOTS[0]);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="heading-pill self-start text-lg">Менторство · выбери день и время</h2>
      <ol className="flex flex-wrap items-center gap-x-5 gap-y-2 self-start rounded-2xl bg-black/50 px-4 py-2.5 text-xs text-ink-2">
        <li className="font-semibold text-neon">Как пользоваться «Менторством»:</li>
        {["Выбери день в календаре — светятся свободные", "Выбери удобное время", "Нажми «Записаться»"].map((t, i) => (
          <li key={t} className="flex items-center gap-2">
            <Step n={i + 1} /> {t}
          </li>
        ))}
      </ol>
      <DemoBadge />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_auto_minmax(0,1fr)]">
        <div className="relative">
          <Step n={1} className="absolute -top-2 -left-2 z-10" />
          <Calendar
            year={DEMO_MONTH.year}
            month={DEMO_MONTH.month}
            today={DEMO_TODAY}
            states={DEMO_DAYS}
            selected={day}
            onSelect={setDay}
          />
        </div>

        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-xs text-ink-2">
            <Step n={2} /> Время на {day ?? "—"} сентября
          </p>
          <SlotPicker slots={SLOTS} value={slot} onChange={setSlot} vertical />
          <CalendarLegend />
        </div>

        <div className="panel flex flex-col gap-2 self-start p-6">
          <p className="text-sm text-ink-2">Ближайшее менторство</p>
          <p className="font-digits text-4xl text-neon [text-shadow:0_0_14px_rgb(92_203_239/0.8)] lg:text-5xl">
            {NEAREST.countdown}
          </p>
          <p className="font-display font-bold">
            {NEAREST.date} · {NEAREST.time}
          </p>
          <p className="text-sm text-ink-2">{NEAREST.place}</p>
          <div className="relative mt-2 self-start">
            <Step n={3} className="absolute -top-2 -left-2 z-10" />
            <Link href="/mentorship/new" className="btn btn-neon">
              ✦ Записаться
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
