import { Icon } from "./Icon";

/** Плашка «это заглушка»: раздел нарисован по макету, но на бэкенде его ещё нет. */
export function DemoBadge({ children = "Демо: раздел ещё в разработке, данные ненастоящие." }: { children?: string }) {
  return (
    <p className="flex items-center gap-2 self-start rounded-full border border-dashed border-lime/70 bg-black/50 px-4 py-1.5 text-xs text-lime">
      <Icon name="wrench" className="size-3.5" />
      {children}
    </p>
  );
}
