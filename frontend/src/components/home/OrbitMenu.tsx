import Link from "next/link";
import { Planet, type PlanetIcon } from "../ui/Planet";

// Координаты из макета «Главное меню» (холст 1920 px): центр планеты в % от блока орбит.
// Блок орбит в макете — 1800×500, центр колбы ровно посередине.
const PLANETS: { icon: PlanetIcon; label: string; href: string; x: number; y: number }[] = [
  { icon: "folder", label: "Видео/Загрузка", href: "/upload", x: 24, y: 15 },
  { icon: "play", label: "Видео/Хаб", href: "/soon/hub", x: 9.1, y: 40.6 },
  { icon: "antenna", label: "Видео/Хост", href: "/soon/catalog", x: 13.4, y: 75.4 },
  { icon: "calendar", label: "Менторство", href: "/mentorship", x: 33.1, y: 73.2 },
  { icon: "book", label: "Материалы", href: "/soon/materials", x: 76, y: 15 },
  { icon: "ticket", label: "Заявки/новая", href: "/mentorship/new", x: 90.9, y: 40.6 },
  { icon: "tickets", label: "Заявки/все", href: "/mentorship/requests", x: 86.6, y: 75.4 },
  { icon: "atom", label: "Темы", href: "/topics", x: 66.9, y: 73.2 },
];

const center = "absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2";

export function OrbitMenu() {
  return (
    <>
      {/* Широкий экран: планеты на орбитах вокруг колбы. cqw — проценты от ширины блока,
          так планеты и подписи уменьшаются вместе с ним и не наезжают друг на друга. */}
      <div className="relative hidden aspect-[18/5] w-full [container-type:inline-size] md:block">
        <span className={`${center} h-[94%] w-[84.4%] bg-[url(/design/orbit_outer.png)] [background-size:100%_100%]`} />
        <span className={`${center} h-[60%] w-[47.8%] bg-[url(/design/orbit_inner.svg)] [background-size:100%_100%]`} />
        <span className={`${center} aspect-square w-[25.6%] bg-[url(/design/glow.svg)] bg-contain bg-no-repeat`} />
        <span
          className={`${center} aspect-[342/348] w-[19%] motion-safe:animate-[float_6s_ease-in-out_infinite] bg-[url(/design/galaxy_flask.svg)] bg-contain bg-no-repeat`}
        />
        <span className="absolute top-[85%] left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-[0.75cqw] text-ink-2">
          выбери раздел
        </span>

        {PLANETS.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <Planet icon={p.icon} size="6.1cqw" className="transition duration-300 group-hover:scale-110" />
            <span className="planet-label absolute top-[calc(100%-0.6cqw)] text-[1.75cqw] transition group-hover:text-lime">
              {p.label}
            </span>
          </Link>
        ))}
      </div>

      {/* Узкий экран: те же разделы сеткой */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 md:hidden">
        {PLANETS.map((p) => (
          <Link key={p.href} href={p.href} className="flex flex-col items-center gap-2">
            <Planet icon={p.icon} size={72} />
            <span className="planet-label text-xs tracking-wider">{p.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
