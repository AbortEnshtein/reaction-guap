"use client";

import { useState } from "react";
import { evidenceUrl, formatTime, type FindingOut } from "@/lib/api";

const NSFW_LABEL: Record<string, string> = {
  FEMALE_BREAST_EXPOSED: "женская грудь",
  FEMALE_GENITALIA_EXPOSED: "женские гениталии",
  MALE_GENITALIA_EXPOSED: "мужские гениталии",
  BUTTOCKS_EXPOSED: "ягодицы",
  ANUS_EXPOSED: "анус",
  FAKE_EXPOSED: "тестовая находка (fake)",
};

function TimeButton({ sec, onSeek }: { sec: number; onSeek?: (sec: number) => void }) {
  if (!onSeek) return <span className="font-mono text-sm text-mute">{formatTime(sec)}</span>;
  return (
    <button
      onClick={() => onSeek(sec)}
      className="shrink-0 rounded-lg border border-neon/50 bg-neon/10 px-2 py-0.5 font-mono text-sm text-neon hover:bg-neon/20"
      title="Перейти к этому месту"
    >
      ▶ {formatTime(sec)}
    </button>
  );
}

/** Один кадр с NSFW-находками. Картинка размыта, пока модератор сам не нажмёт «Показать». */
export function NsfwFrame({
  videoId,
  findings,
  onSeek,
}: {
  videoId: string;
  findings: FindingOut[]; // все находки одного кадра (одинаковый time_sec)
  onSeek?: (sec: number) => void;
}) {
  const [shown, setShown] = useState(false);
  const f = findings[0];
  const max = Math.max(...findings.map((x) => x.score));

  return (
    <div className="flex gap-4 rounded-2xl border border-white/10 bg-black/30 p-3">
      {f.evidence ? (
        <button
          onClick={() => setShown((v) => !v)}
          className="relative h-24 w-40 shrink-0 overflow-hidden rounded-xl bg-space-900"
          title={shown ? "Скрыть" : "Показать"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- файл отдаёт FastAPI по cookie, оптимизатор Next не нужен */}
          <img
            src={evidenceUrl(videoId, f.evidence)}
            alt="Кадр-улика"
            className={`h-full w-full object-cover transition ${shown ? "" : "scale-110 blur-xl"}`}
          />
          {!shown && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/40 font-display text-xs font-bold text-white">
              Показать
            </span>
          )}
        </button>
      ) : (
        <div className="flex h-24 w-40 shrink-0 items-center justify-center rounded-xl bg-space-900 text-xs text-mute">
          нет кадра
        </div>
      )}
      <div className="flex flex-col gap-1 text-sm">
        <div className="flex items-center gap-2">
          <TimeButton sec={f.time_sec} onSeek={onSeek} />
          <span className={max >= 0.85 ? "font-semibold text-rose" : "text-amber"}>
            уверенность {max.toFixed(2)}
          </span>
        </div>
        {findings.map((x) => (
          <span key={x.id} className="text-ink-2">
            {NSFW_LABEL[x.label] ?? x.label} — {x.score.toFixed(2)}
          </span>
        ))}
      </div>
    </div>
  );
}

// Слово в находке приведено к нижнему регистру и ё→е, а в тексте сегмента — как произнёс whisper.
// Ищем его как отдельное слово, допуская ё на месте е и любой регистр.
function wordPattern(word: string): RegExp {
  const body = [...word]
    .map((ch) => (ch === "е" ? "[её]" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("");
  return new RegExp(`(?<!\\p{L})${body}(?!\\p{L})`, "giu");
}

const mask = (w: string) => w[0] + "*".repeat(Math.max(1, w.length - 1));

/** Сегмент речи с матом: слова скрыты звёздочками, по нажатию — показать как есть. */
export function ProfanitySegment({
  findings,
  onSeek,
}: {
  findings: FindingOut[]; // находки одного сегмента (одинаковые time_sec и текст)
  onSeek?: (sec: number) => void;
}) {
  const [shown, setShown] = useState(false);
  const f = findings[0];
  const text = f.evidence ?? "";
  const masked = findings.reduce((t, x) => t.replace(wordPattern(x.label), mask), text);

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/30 p-3 text-sm">
      <TimeButton sec={f.time_sec} onSeek={onSeek} />
      <p className="flex-1">{shown ? text : masked}</p>
      <button onClick={() => setShown((v) => !v)} className="link shrink-0 text-xs">
        {shown ? "Скрыть" : "Показать"}
      </button>
    </div>
  );
}

/** Группирует находки по ключу, сохраняя порядок по времени. */
export function groupBy(findings: FindingOut[], key: (f: FindingOut) => string): FindingOut[][] {
  const groups = new Map<string, FindingOut[]>();
  for (const f of [...findings].sort((a, b) => a.time_sec - b.time_sec)) {
    const k = key(f);
    groups.set(k, [...(groups.get(k) ?? []), f]);
  }
  return [...groups.values()];
}
