"use client";

import { PAIRS, checkTime, timeLabel } from "@/lib/mentorship";

/** Время встречи: пара ГУАП из списка или своё «с … до …». */
export function TimeRangePicker({
  from,
  to,
  onChange,
  vertical = false,
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  vertical?: boolean;
}) {
  const pair = PAIRS.find((p) => p.from === from && p.to === to);
  const error = from && to ? checkTime(from, to) : null;
  return (
    <div className="flex flex-col gap-2">
      <div className={`flex gap-2 ${vertical ? "flex-col items-start" : "flex-wrap items-center"}`}>
        <label className="flex items-center gap-2 rounded-2xl border border-lime/60 bg-black/50 py-2 pr-2 pl-3 text-sm">
          <span className="text-ink-2">Пара:</span>
          <select
            value={pair ? String(pair.n) : ""}
            onChange={(e) => {
              const p = PAIRS.find((x) => String(x.n) === e.target.value);
              if (p) onChange(p.from, p.to);
            }}
            className="cursor-pointer bg-transparent font-display font-bold outline-none [&>option]:bg-space-800"
          >
            <option value="">{pair ? "" : from || to ? "своё время" : "выбрать…"}</option>
            {PAIRS.map((p) => (
              <option key={p.n} value={p.n}>
                {p.n} пара · {timeLabel(p.from, p.to)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-2">
          <TimeInput label="с" value={from} onChange={(v) => onChange(v, to)} />
          <TimeInput label="до" value={to} onChange={(v) => onChange(from, v)} />
        </div>
      </div>
      {error && <p className="text-xs text-rose">{error}</p>}
    </div>
  );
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
