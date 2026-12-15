"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useCatalog } from "@/lib/catalog";
import { PLACES, TIME_PRESETS, dayLabel, isoDay, parseDay, timeLabel } from "@/lib/mentorship";
import { useTodayIso } from "@/lib/useTodayIso";
import { Card } from "../ui/Card";
import { Icon, type IconName } from "../ui/Icon";
import { Loading, Notice } from "../ui/Loading";
import { Planet } from "../ui/Planet";
import { Steps } from "../ui/Steps";
import { Calendar } from "./Calendar";

const MONTHS_AHEAD = 2; // заявку можно оставить на текущий и два следующих месяца

// Новая заявка на менторство: тема из каталога химии, день, время и место → POST /mentors/requests
export function NewRequestForm() {
  const { data: catalog } = useCatalog();
  const todayIso = useTodayIso();

  const [section, setSection] = useState("general");
  const [topic, setTopic] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [shift, setShift] = useState(0); // на сколько месяцев вперёд листаем календарь
  const [date, setDate] = useState<string | null>(null);
  const [timeFrom, setTimeFrom] = useState("");
  const [timeTo, setTimeTo] = useState("");
  const [place, setPlace] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const topics = useMemo(
    () => catalog?.topics.filter((t) => t.course.includes(section)) ?? [],
    [catalog, section],
  );
  const topicId = topic ?? topics[0]?.id ?? null;
  const topicInfo = catalog?.topics.find((t) => t.id === topicId);

  if (!todayIso) return <Loading />;
  const now = parseDay(todayIso);
  const view = new Date(now.getFullYear(), now.getMonth() + shift, 1);
  const selectedDay = date && date.startsWith(isoDay(view).slice(0, 8)) ? Number(date.slice(8)) : null;

  const s1 = question.trim().length > 0 && topicId != null;
  const s2 = date != null;
  const timeError = checkTime(timeFrom, timeTo);
  const s3 = timeFrom !== "" && timeTo !== "" && !timeError && place != null;
  const ready = s1 && s2 && s3;

  function reset() {
    setQuestion("");
    setDate(null);
    setTimeFrom("");
    setTimeTo("");
    setPlace(null);
    setSent(false);
    setError(null);
  }

  async function submit() {
    if (!ready || !topicId || !date || !place) return;
    setSending(true);
    setError(null);
    try {
      await api.createMentorRequest({ topic: topicId, description: question.trim(), date, time_from: timeFrom, time_to: timeTo, place });
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Не удалось отправить заявку");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Steps
        steps={[
          { label: "Тема и вопрос", state: s1 ? "done" : "current" },
          { label: "День", state: s2 ? "done" : s1 ? "current" : "todo" },
          { label: "Время и место", state: s3 ? "done" : s1 && s2 ? "current" : "todo" },
          { label: "Отправка", state: sent ? "done" : ready ? "current" : "todo" },
        ]}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <Card title="1 · Тема и вопрос" icon="atom">
            <div className="flex flex-wrap gap-2">
              <Select
                label="Раздел"
                value={section}
                options={(catalog?.course ?? []).map((s) => ({ value: s.id, label: s.title }))}
                onChange={(v) => {
                  setSection(v);
                  setTopic(null);
                }}
              />
              <Select
                label="Тема"
                value={topicId ?? ""}
                options={topics.map((t) => ({ value: t.id, label: `${t.title} · ${t.grade} кл.` }))}
                onChange={setTopic}
              />
            </div>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Не понимаю, как составлять сокращённые ионные уравнения, когда выпадает осадок…"
              className="field resize-y"
            />
          </Card>

          <Card title="2 · День" icon="calendar">
            <div className="w-full max-w-md">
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
            </div>
          </Card>

          <Card title="3 · Время и место" icon="clock">
            <div className="flex flex-wrap items-center gap-3">
              <TimeInput label="с" value={timeFrom} onChange={setTimeFrom} />
              <TimeInput label="до" value={timeTo} onChange={setTimeTo} />
              <span className="text-xs text-mute">или пара:</span>
              {TIME_PRESETS.map(([from, to]) => {
                const on = timeFrom === from && timeTo === to;
                return (
                  <button
                    key={from}
                    type="button"
                    className="chip"
                    aria-pressed={on}
                    onClick={() => {
                      setTimeFrom(from);
                      setTimeTo(to);
                    }}
                  >
                    {timeLabel(from, to)}
                  </button>
                );
              })}
            </div>
            {timeError && timeFrom && timeTo && <p className="text-xs text-rose">{timeError}</p>}
            <div className="flex flex-wrap gap-2">
              {PLACES.map((p) => (
                <button key={p} type="button" className="chip" aria-pressed={place === p} onClick={() => setPlace(p)}>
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
            <SummaryRow icon="atom" label="Тема" value={topicInfo ? `${topicInfo.title} · ${topicInfo.grade} кл.` : "—"} />
            <SummaryRow icon="calendar" label="День" value={date ? dayLabel(date) : "—"} />
            <SummaryRow icon="clock" label="Время" value={timeFrom && timeTo && !timeError ? timeLabel(timeFrom, timeTo) : "—"} />
            <SummaryRow icon="pin" label="Место" value={place ?? "—"} />
            {error && <Notice tone="error">{error}</Notice>}
            {sent ? (
              <div className="flex flex-col gap-2 rounded-2xl border border-lime/50 bg-lime/10 p-3 text-sm text-lime">
                Заявка отправлена! Её увидят менторы. Когда кто-то откликнется, подтверди встречу в «Моих заявках».
                <Link href="/mentorship/mine" className="btn btn-lime self-start">
                  Мои заявки →
                </Link>
              </div>
            ) : (
              <button type="button" disabled={!ready || sending} onClick={submit} className="btn btn-neon self-start">
                {sending ? "Отправляем…" : "✦ Отправить заявку"}
              </button>
            )}
            <button type="button" onClick={reset} className="btn btn-ghost self-start">
              {sent ? "Новая заявка" : "Очистить"}
            </button>
          </section>

          <section className="panel relative flex min-h-64 flex-col gap-3 overflow-hidden p-5">
            <h2 className="flex items-center gap-2 font-display font-bold">
              <Icon name="atom" className="size-5 text-neon" /> Как получить отклик быстрее
            </h2>
            <ol className="flex flex-col gap-2 text-sm text-ink-2">
              {[
                "Опиши, что уже пробовал и где застрял",
                "Выбери тему из каталога — менторы ищут заявки по темам",
                "Выбирай день хотя бы на пару дней вперёд",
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

// Те же правила, что на бэкенде (schemas/mentors.py): 7:00–22:00, конец позже начала, не дольше 4 часов
function checkTime(from: string, to: string): string | null {
  if (!from || !to) return "Укажи время начала и конца";
  const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  if (min(from) < 7 * 60 || min(to) > 22 * 60) return "Встречи — с 7:00 до 22:00";
  if (min(to) <= min(from)) return "Конец должен быть позже начала";
  if (min(to) - min(from) > 4 * 60) return "Встреча не дольше 4 часов";
  return null;
}

function TimeInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/50 px-3 py-2 font-display font-bold">
      <span className="text-sm text-ink-2">{label}</span>
      <input
        type="time"
        min="07:00"
        max="22:00"
        step={300}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-ink outline-none [color-scheme:dark]"
      />
    </label>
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
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex max-w-full items-center gap-2 rounded-xl border border-lime/60 bg-black/40 py-1.5 pr-2 pl-3 text-sm">
      <span className="text-ink-2">{label}:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 cursor-pointer truncate bg-transparent font-display font-bold outline-none [&>option]:bg-space-800"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function SummaryRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-black/40 px-3 py-2.5 text-sm">
      <Icon name={icon} className="size-4 shrink-0 text-neon" />
      <span className="text-ink-2">{label}</span>
      <span className="ml-auto text-right font-display font-bold">{value}</span>
    </div>
  );
}
