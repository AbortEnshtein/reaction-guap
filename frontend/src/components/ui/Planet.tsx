// «Планета» из макета: светящийся шар, наклонное жёлтое кольцо и иконка в центре.
// size — диаметр области (в макете 110px): число в px или CSS-длина, например "6cqw".
// Всё внутри масштабируется пропорционально через calc().
// Картинки — фоном (background-image): они декоративные, alt и оптимизатор Next им не нужны.

export type PlanetIcon =
  | "play"
  | "antenna"
  | "folder"
  | "book"
  | "ticket"
  | "tickets"
  | "calendar"
  | "atom"
  | "bird"
  | "user"
  | "notice";

const layer = "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-contain bg-center bg-no-repeat";

export function Planet({
  icon,
  glyph,
  size = 110,
  className = "",
}: {
  icon?: PlanetIcon;
  glyph?: React.ReactNode; // своя иконка вместо svg из макета (например, <Icon name="hand" />)
  size?: number | string;
  className?: string;
}) {
  const s = typeof size === "number" ? `${size}px` : size;
  const k = (f: number) => `calc(${s} * ${f})`;
  return (
    <span aria-hidden="true" className={`relative inline-block shrink-0 ${className}`} style={{ width: s, height: s }}>
      {/* Кольцо: эллипс 136×36 при шаре 110, повёрнут на 18° */}
      <span
        className={`${layer} rotate-[18deg] bg-[url(/design/ring.svg)] [background-size:100%_100%]`}
        style={{ width: k(1.236), height: k(0.327) }}
      />
      {/* Шар со свечением: svg шире шара на 26% с каждой стороны */}
      <span className={`${layer} bg-[url(/design/sphere.svg)]`} style={{ width: k(1.164), height: k(1.164) }} />
      {icon && (
        <span
          className={layer}
          style={{ width: k(0.32), height: k(0.32), backgroundImage: `url(/design/icons/${icon}.svg)` }}
        />
      )}
      {glyph && (
        <span className={`${layer} flex items-center justify-center text-[#0f202b]`} style={{ width: k(0.4), height: k(0.4) }}>
          {glyph}
        </span>
      )}
    </span>
  );
}
