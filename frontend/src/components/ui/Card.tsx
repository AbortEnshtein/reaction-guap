import { Icon, type IconName } from "./Icon";

/** Панель с заголовком и иконкой — основной блок страниц макета («Видеофайл», «План урока»…). */
export function Card({
  title,
  icon,
  aside,
  tone,
  className = "",
  children,
}: {
  title?: React.ReactNode;
  icon?: IconName;
  aside?: React.ReactNode; // справа от заголовка
  tone?: "lime";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`panel ${tone === "lime" ? "panel-lime" : ""} flex flex-col gap-4 p-5 md:p-6 ${className}`}>
      {title && (
        <header className="flex flex-wrap items-center gap-3">
          {icon && <Icon name={icon} className="size-5 text-neon" />}
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {aside && <div className="ml-auto text-xs text-mute">{aside}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
