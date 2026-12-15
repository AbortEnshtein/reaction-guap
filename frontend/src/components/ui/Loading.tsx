/** Состояния «загрузка» и «ошибка» в стиле макета */
export function Loading({ text = "Загрузка…" }: { text?: string }) {
  return (
    <p className="flex items-center gap-3 text-ink-2">
      <span className="size-4 animate-spin rounded-full border-2 border-neon border-t-transparent" />
      {text}
    </p>
  );
}

export function Notice({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "error" | "warn" }) {
  const cls =
    tone === "error"
      ? "border-rose/50 bg-rose/10 text-rose"
      : tone === "warn"
        ? "border-amber/50 bg-amber/10 text-amber"
        : "border-white/10 bg-black/40 text-ink-2";
  return <div className={`rounded-2xl border p-4 text-sm ${cls}`}>{children}</div>;
}
