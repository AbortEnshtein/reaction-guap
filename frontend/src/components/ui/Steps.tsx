// Полоса шагов из макета: ✓ — пройден (лимонный), номер в голубом — текущий, тусклый — впереди.
export type StepState = "done" | "current" | "todo";

export function Steps({ steps }: { steps: { label: string; state: StepState }[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 self-start rounded-3xl bg-black/55 px-3 py-2 backdrop-blur-sm">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-3">
          {i > 0 && <span className={`hidden h-px w-10 sm:block ${s.state === "todo" ? "bg-white/15" : "bg-neon/50"}`} />}
          <span
            className={`flex size-7 items-center justify-center rounded-lg font-display text-xs font-bold ${
              s.state === "done"
                ? "bg-lime text-space-900 shadow-[0_0_10px_rgb(216_228_58/0.5)]"
                : s.state === "current"
                  ? "bg-neon text-space-900 shadow-[0_0_10px_rgb(92_203_239/0.6)]"
                  : "border border-white/30 text-ink-2/70"
            }`}
          >
            {s.state === "done" ? "✓" : i + 1}
          </span>
          <span className={`font-display text-sm font-bold ${s.state === "todo" ? "text-ink-2/70" : ""}`}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
