// витрина вариантов блоков для лендинга: выбрать подходящие, остальные удалить
import Link from "next/link";

export default function BlockExamples() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-24">
      {/* 1. стекло: полупрозрачная карточка с размытием фона */}
      <div className="grid gap-6 md:grid-cols-3">
        {[
          ["Загрузка", "Перетащите видео — обработка начнётся сразу после загрузки."],
          ["Обработка", "Сжатие и нарезка выполняются на сервере, статус виден в реальном времени."],
          ["Просмотр", "Готовые ролики доступны в общем списке и открываются в один клик."],
        ].map(([title, text]) => (
          <div
            key={title}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/20 backdrop-blur-md"
          >
            <h3 className="mb-2 text-lg font-semibold">{title}</h3>
            <p className="text-sm leading-relaxed text-zinc-300">{text}</p>
          </div>
        ))}
      </div>

      {/* 2. неоновая рамка: градиентный контур в цветах голубого свечения фона */}
      <div className="rounded-3xl bg-gradient-to-br from-cyan-300/60 via-sky-500/20 to-transparent p-px">
        <div className="flex flex-col gap-4 rounded-3xl bg-[#0f1424]/90 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-1 text-xs font-medium tracking-[0.2em] text-cyan-300 uppercase">
              Новое
            </p>
            <h3 className="text-2xl font-semibold">Автоматические превью для каждого видео</h3>
          </div>
          <span className="shrink-0 rounded-full bg-cyan-300/15 px-4 py-1.5 text-sm text-cyan-200 ring-1 ring-cyan-300/30">
            Уже доступно
          </span>
        </div>
      </div>

      {/* 3. цифры без подложки: крупная типографика прямо на фоне */}
      <div className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
        {[
          ["1 200+", "видео загружено"],
          ["4K", "максимальное разрешение"],
          ["~30 с", "средняя обработка"],
          ["24/7", "работа сервиса"],
        ].map(([value, label]) => (
          <div key={label} className="border-l border-white/15 pl-5">
            <div className="bg-gradient-to-b from-white to-cyan-200/70 bg-clip-text text-4xl font-bold text-transparent">
              {value}
            </div>
            <div className="mt-1 text-sm text-zinc-400">{label}</div>
          </div>
        ))}
      </div>

      {/* 4. список с разделителями: минимализм, акцент только на нумерации */}
      <ol className="divide-y divide-white/10 border-y border-white/10">
        {[
          ["Выберите файл", "MP4, MOV или MKV до 2 ГБ"],
          ["Дождитесь обработки", "прогресс обновляется без перезагрузки страницы"],
          ["Поделитесь ссылкой", "видео доступно всем участникам курса"],
        ].map(([title, text], i) => (
          <li key={title} className="flex items-baseline gap-6 py-5">
            <span className="font-mono text-sm text-cyan-300/80">0{i + 1}</span>
            <span className="text-lg font-medium">{title}</span>
            <span className="ml-auto hidden text-sm text-zinc-400 sm:block">{text}</span>
          </li>
        ))}
      </ol>

      {/* 5. призыв к действию: тёмная плашка с внутренним голубым свечением */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0f1c]/70 px-8 py-12 text-center">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-2/3 -translate-x-1/2 rounded-full bg-cyan-400/25 blur-3xl" />
        <h3 className="relative text-3xl font-semibold">Готовы загрузить первое видео?</h3>
        <p className="relative mx-auto mt-3 max-w-md text-zinc-400">
          Это займёт меньше минуты, а остальное сделает сервер.
        </p>
        <Link
          href="/upload"
          className="relative mt-8 inline-block rounded-full bg-cyan-300 px-6 py-3 text-sm font-semibold text-[#0b0f1c] transition-colors hover:bg-cyan-200"
        >
          Начать
        </Link>
      </div>
    </div>
  );
}
