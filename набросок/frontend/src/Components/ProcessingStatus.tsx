"use client";

import {
  PROCESSING_STEPS,
  STEP_LABELS,
  formatEstimate,
  type Video,
} from "@/src/Api/videos";

/** Плашка ожидания: показывается, пока видео обрабатывается воркером. */
export default function ProcessingStatus({ video }: { video: Video }) {
  if (video.status === "failed") {
    return <FailedBanner video={video} />;
  }

  if (video.status === "canceled") {
    return <CanceledBanner video={video} />;
  }

  if (video.status !== "pending" && video.status !== "processing") {
    return null;
  }

  return <WaitingBadge video={video} />;
}

/** Красный баннер с текстом ошибки обработки. */
function FailedBanner({ video }: { video: Video }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 dark:border-red-900 dark:bg-red-950/40">
      <p className="flex items-center gap-2 text-sm font-medium text-red-700 dark:text-red-300">
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
          />
        </svg>
        Обработка не удалась
      </p>
      {video.error_message && (
        <p className="text-xs leading-relaxed text-red-600 dark:text-red-400">
          {video.error_message}
        </p>
      )}
    </div>
  );
}

/** Серая плашка «обработка отменена» (файл сохранён, видео можно удалить). */
function CanceledBanner({ video }: { video: Video }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-900">
      <p className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18 18 6M6 6l12 12"
          />
        </svg>
        Обработка отменена
      </p>
      {video.error_message && (
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {video.error_message}
        </p>
      )}
    </div>
  );
}

/** Жёлтая плашка «в очереди / обрабатывается» с прогрессом и оценкой времени. */
function WaitingBadge({ video }: { video: Video }) {
  const isProcessing = video.status === "processing";
  const stepIndex = PROCESSING_STEPS.indexOf(
    (video.step ?? "") as (typeof PROCESSING_STEPS)[number],
  );
  const currentStep = stepIndex >= 0 ? PROCESSING_STEPS[stepIndex] : undefined;

  // Прогресс: каждый этап добавляет ~25%. У «processing» текущий этап наполовину.
  const progress =
    stepIndex >= 0
      ? Math.min(((stepIndex + (isProcessing ? 0.5 : 0)) / PROCESSING_STEPS.length) * 100, 99)
      : 5;

  const position =
    video.queue_position > 0
      ? `В очереди: ${video.queue_position} видео перед вами`
      : isProcessing
        ? null
        : "Вы — следующие в очереди";

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 dark:border-amber-900 dark:bg-amber-950/40">
      <div className="flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-amber-800 dark:text-amber-200">
          <Spinner />
          {isProcessing
            ? currentStep
              ? `Обработка: ${STEP_LABELS[currentStep] ?? currentStep}…`
              : "Обработка…"
            : "В очереди на обработку"}
        </p>
        <span className="shrink-0 text-xs font-semibold text-amber-700 dark:text-amber-300">
          {formatEstimate(video.estimated_seconds) || "Ожидайте…"}
        </span>
      </div>

      {/* Прогресс по этапам */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-amber-200/70 dark:bg-amber-900/50">
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-amber-700 dark:text-amber-300">
        {position && <span>{position}</span>}
        {currentStep && (
          <span>
            Этап {stepIndex + 1} из {PROCESSING_STEPS.length}
          </span>
        )}
        {video.duration_seconds ? (
          <span>Видео: {formatLength(video.duration_seconds)}</span>
        ) : null}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-4 w-4 shrink-0 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

function formatLength(seconds: number): string {
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s} сек`;
}
