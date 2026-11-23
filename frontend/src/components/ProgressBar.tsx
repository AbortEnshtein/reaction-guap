export function ProgressBar({ label, value, hint }: { label: string; value?: number | null; hint?: string }) {
  const pct = value == null ? null : Math.min(100, Math.round(value * 100));
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-zinc-500">{hint ?? (pct == null ? "" : `${pct}%`)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className={`h-full bg-blue-600 transition-[width] ${pct == null ? "w-1/3 animate-pulse" : ""}`}
          style={pct == null ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
