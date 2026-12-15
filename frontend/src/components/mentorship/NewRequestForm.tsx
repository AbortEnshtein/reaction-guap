"use client";

import { useState } from "react";
import { DEMO_DAYS, DEMO_MONTH, DEMO_TODAY, GRADES, PLACES, SECTIONS, SLOTS } from "@/lib/mentorshipMock";
import { Card } from "../ui/Card";
import { DemoBadge } from "../ui/DemoBadge";
import { Icon, type IconName } from "../ui/Icon";
import { Planet } from "../ui/Planet";
import { Steps } from "../ui/Steps";
import { Calendar, CalendarLegend } from "./Calendar";

// Новая заявка на менторство. ЗАГЛУШКА: форма живая, но «Отправить» ничего не сохраняет.
export function NewRequestForm() {
  const sectionNames = Object.keys(SECTIONS);
  const [section, setSection] = useState(sectionNames[1]);
  const [topic, setTopic] = useState(SECTIONS[sectionNames[1]][0]);
  const [grade, setGrade] = useState("9");
  const [question, setQuestion] = useState("");
  const [day, setDay] = useState<number | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const s1 = question.trim().length > 0;
  const s2 = day != null;
  const s3 = slot != null && place != null;
  const ready = s1 && s2 && s3;

  function reset() {
    setQuestion("");
    setDay(null);
    setSlot(null);
    setPlace(null);
    setSent(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Steps
          steps={[
            { label: "Тема и вопрос", state: s1 ? "done" : "current" },
            { label: "День", state: s2 ? "done" : s1 ? "current" : "todo" },
            { label: "Время и место", state: s3 ? "done" : s1 && s2 ? "current" : "todo" },
            { label: "Отправка", state: sent ? "done" : ready ? "current" : "todo" },
          ]}
        />
        <DemoBadge />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <Card title="1 · Тема и вопрос" icon="atom">
            <div className="flex flex-wrap gap-2">
              <Select
                label="Раздел"
                value={section}
                options={sectionNames}
                onChange={(v) => {
                  setSection(v);
                  setTopic(SECTIONS[v][0]);
                }}
              />
              <Select label="Тема" value={topic} options={SECTIONS[section]} onChange={setTopic} />
              <Select label="Класс" value={grade} options={GRADES} onChange={setGrade} />
            </div>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Не понимаю, как составлять сокращённые ионные уравнения, когда выпадает осадок…"
              className="field resize-y"
            />
          </Card>

          <Card title="2 · День" icon="calendar">
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              <div className="w-full max-w-md">
                <Calendar
                  year={DEMO_MONTH.year}
                  month={DEMO_MONTH.month}
                  today={DEMO_TODAY}
                  states={DEMO_DAYS}
                  selected={day}
                  onSelect={setDay}
                />
              </div>
              <CalendarLegend />
            </div>
          </Card>

          <Card title="3 · Время и место" icon="clock">
            <div className="flex flex-wrap gap-2">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSlot(s)}
                  aria-pressed={slot === s}
                  className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 font-display font-bold transition ${
                    slot === s
                      ? "border-neon bg-neon/15 shadow-[0_0_12px_rgb(92_203_239/0.45)]"
                      : "border-white/15 bg-black/50 text-ink-2 hover:bg-white/10"
                  }`}
                >
                  {slot === s && <span className="size-1.5 rounded-full bg-lime" />}
                  {s}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {PLACES.map((p) => (
                <button key={p} className="chip" aria-pressed={place === p} onClick={() => setPlace(p)}>
                  {p}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <section className="panel panel-lime flex flex-col gap-3 p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Icon name="hand" className="size-5 text-lime" /> Твоя заявка
            </h2>
            <SummaryRow icon="atom" label="Тема" value={`#${topic} · ${grade} класс`} />
            <SummaryRow icon="calendar" label="День" value={day ? `${day} сентября` : "—"} />
            <SummaryRow icon="clock" label="Время" value={slot ?? "—"} />
            <SummaryRow icon="pin" label="Место" value={place ?? "—"} />
            <p className="text-xs text-mute">
              Заявку увидят менторы по этой теме. Когда кто-то откликнется, придёт уведомление в профиль.
            </p>
            {sent ? (
              <p className="rounded-2xl border border-lime/50 bg-lime/10 p-3 text-sm text-lime">
                Это демо: заявка никуда не ушла. Сохранять заявки начнём, когда у менторства появится бэкенд.
              </p>
            ) : (
              <button disabled={!ready} onClick={() => setSent(true)} className="btn btn-neon self-start">
                ✦ Отправить заявку
              </button>
            )}
            <button onClick={reset} className="btn btn-ghost self-start">
              {sent ? "Новая заявка" : "Отмена"}
            </button>
          </section>

          <section className="panel relative flex min-h-64 flex-col gap-3 overflow-hidden p-5">
            <h2 className="flex items-center gap-2 font-display font-bold">
              <Icon name="atom" className="size-5 text-neon" /> Как получить отклик быстрее
            </h2>
            <ol className="flex flex-col gap-2 text-sm text-ink-2">
              {[
                "Опиши, что уже пробовал и где застрял",
                "Выбери тему из списка — заявку увидят профильные менторы",
                "Отметь пару удобных дней: так шанс встречи выше",
              ].map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="font-display font-bold text-neon">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
            <Planet icon="atom" size={90} className="absolute -right-2 -bottom-2" />
          </section>
        </div>
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-lime/60 bg-black/40 py-1.5 pr-2 pl-3 text-sm">
      <span className="text-ink-2">{label}:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer bg-transparent font-display font-bold outline-none [&>option]:bg-space-800"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function SummaryRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-black/40 px-3 py-2.5 text-sm">
      <Icon name={icon} className="size-4 text-neon" />
      <span className="text-ink-2">{label}</span>
      <span className="ml-auto font-display font-bold">{value}</span>
    </div>
  );
}
