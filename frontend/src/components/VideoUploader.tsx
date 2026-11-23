"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { uploadFile } from "@/lib/chunkedUpload";
import { ProgressBar } from "./ProgressBar";

// Должны совпадать с лимитами на бэкенде: фронт проверяет для удобства, бэк — для безопасности.
const MAX_SIZE_GB = 16;
const MAX_DURATION_H = 2;

type Phase =
  | { kind: "idle" }
  | { kind: "uploading"; progress: number; resumedFrom?: number }
  | { kind: "error"; message: string };

function validate(file: File): string | null {
  // У .mkv/.avi браузер иногда не знает MIME-тип — тогда проверяет сервер через ffprobe.
  if (file.type && !file.type.startsWith("video/")) return "Это не видеофайл";
  if (file.size > MAX_SIZE_GB * 1024 ** 3) return `Файл больше ${MAX_SIZE_GB} ГБ`;
  return null;
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} ГБ`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} МБ`;
  return `${Math.ceil(bytes / 1024)} КБ`;
}

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h ? `${h} ч ${m} мин` : `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoUploader() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Уходим со страницы посреди загрузки — отменяем запросы.
  useEffect(() => () => abortRef.current?.abort(), []);

  const busy = phase.kind === "uploading";

  function pick(f: File | undefined) {
    if (!f || busy) return;
    setFileError(validate(f));
    setFile(f);
    setDuration(null);
    setPreviewFailed(false);
    setTitle((t) => t || f.name.replace(/\.[^.]+$/, ""));
    setPhase({ kind: "idle" });
  }

  function onMetadata(e: React.SyntheticEvent<HTMLVideoElement>) {
    const sec = e.currentTarget.duration;
    if (!Number.isFinite(sec)) return;
    setDuration(sec);
    if (sec > MAX_DURATION_H * 3600) setFileError(`Видео длиннее ${MAX_DURATION_H} ч`);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || fileError || busy) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setPhase({ kind: "uploading", progress: 0 });
    try {
      const videoId = await uploadFile(
        file,
        title.trim(),
        {
          onProgress: (progress) => setPhase((p) => ({ ...p, kind: "uploading", progress })),
          onResumed: (resumedFrom) => setPhase((p) => ({ ...p, kind: "uploading", progress: resumedFrom, resumedFrom })),
        },
        ctrl.signal,
      );
      router.push(`/videos/${videoId}`);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return setPhase({ kind: "idle" });
      setPhase({ kind: "error", message: err instanceof Error ? err.message : "Неизвестная ошибка" });
    } finally {
      abortRef.current = null;
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pick(e.dataTransfer.files[0]);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
            : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700"
        } ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          type="file"
          accept="video/*,.mkv,.avi,.mov"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = ""; // чтобы можно было выбрать тот же файл повторно
          }}
        />
        <span className="font-medium">{file ? "Выбрать другой файл" : "Перетащите видео сюда"}</span>
        <span className="text-sm text-zinc-500">
          или нажмите, чтобы выбрать · до {MAX_SIZE_GB} ГБ и {MAX_DURATION_H} ч
        </span>
      </label>

      {file && previewUrl && (
        <>
          {previewFailed ? (
            <p className="rounded-lg bg-zinc-100 p-4 text-sm text-zinc-500 dark:bg-zinc-900">
              Браузер не умеет показывать этот формат — ничего страшного, сервер его перекодирует.
            </p>
          ) : (
            <video
              key={previewUrl}
              src={previewUrl}
              controls
              preload="metadata"
              onLoadedMetadata={onMetadata}
              onError={() => setPreviewFailed(true)}
              className="max-h-80 w-full rounded-lg bg-black"
            />
          )}
          <p className="text-sm text-zinc-500">
            {file.name} · {formatSize(file.size)}
            {duration != null && ` · ${formatDuration(duration)}`}
          </p>
          {fileError && <p className="text-sm text-red-600">{fileError}</p>}

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Название"
            maxLength={200}
            required
            disabled={busy}
            className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
          />

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={busy || !!fileError || !title.trim()}
              className="rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Загрузить
            </button>
            {busy && (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="rounded-lg border border-zinc-300 px-5 py-2 dark:border-zinc-700"
              >
                Пауза
              </button>
            )}
          </div>
        </>
      )}

      {phase.kind === "uploading" && (
        <ProgressBar
          label={phase.resumedFrom ? `Докачка (уже было ${Math.round(phase.resumedFrom * 100)}%)` : "Загрузка"}
          value={phase.progress}
        />
      )}

      {phase.kind === "error" && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {phase.message}. Нажмите «Загрузить» ещё раз — загрузка продолжится с места обрыва.
        </p>
      )}
    </form>
  );
}
