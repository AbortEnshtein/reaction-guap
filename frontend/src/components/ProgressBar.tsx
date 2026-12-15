type Props = {
  label: string;
  value?: number | null; // 0..1, null — неизвестно (бегущая полоса)
  saved?: number; // 0..1, «надёжная» часть — рисуется плотнее поверх value
  hint?: string;
};

const pct = (v: number) => Math.min(100, Math.round(v * 100));

// Полоса из макета: голубой → лимонный градиент на тёмной дорожке.
export function ProgressBar({ label, value, saved, hint }: Props) {
  const unknown = value == null;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span className="text-ink-2">{label}</span>
        <span className="text-lime tabular-nums">{hint ?? (unknown ? "" : `${pct(value)}%`)}</span>
      </div>
      <div className="relative h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-[width] ${
            saved == null ? "bg-[linear-gradient(90deg,#5ccbef,#d8e43a)]" : "bg-neon/35"
          } ${unknown ? "w-1/3 animate-pulse" : ""}`}
          style={unknown ? undefined : { width: `${pct(value)}%` }}
        />
        {saved != null && (
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,#5ccbef,#d8e43a)] transition-[width]"
            style={{ width: `${pct(saved)}%` }}
          />
        )}
      </div>
    </div>
  );
}
