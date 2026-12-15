"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { uploadFile } from "@/lib/chunkedUpload";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./Header";
import { ProgressBar } from "./ProgressBar";
import { Card } from "./ui/Card";
import { Icon } from "./ui/Icon";
import { Steps } from "./ui/Steps";
import { PIPELINE } from "@/lib/pipeline";
import { Video } from "./ui/Video";

// Должны совпадать с лимитами на бэкенде: фронт проверяет для удобства, бэк — для безопасности.
const MAX_SIZE_GB = 16;
const MAX_DURATION_H = 2;

type Phase =
  | { kind: "idle" }
  | { kind: "uploading"; progress: number; saved: number; resumedFrom?: number }
  | { kind: "paused"; saved: number }
  | { kind: "error"; message: string; canResume: boolean };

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
  const { user } = useAuth();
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

  function reset() {
    setFile(null);
    setTitle("");
    setFileError(null);
    setDuration(null);
    setPreviewFailed(false);
    setPhase({ kind: "idle" });
  }

  function pick(f: File | undefined) {
    if (!f || busy) return;
    setFileError(validate(f));
    setFile(f);
    setDuration(null);
    setPreviewFailed(false);
    // Название из имени файла. Если пользователь его не правил (оно совпадает с именем
    // прежнего файла) — подставляем имя нового, иначе оставляем то, что он ввёл.
    const autoName = (x: File) => x.name.replace(/\.[^.]+$/, "");
    setTitle((t) => (!t || (file && t === autoName(file)) ? autoName(f) : t));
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
    setPhase({ kind: "uploading", progress: 0, saved: 0 });
    try {
      const videoId = await uploadFile(
        file,
        title.trim(),
        {
          onProgress: (progress, saved) => setPhase((p) => ({ ...p, kind: "uploading", progress, saved })),
          onResumed: (resumedFrom) =>
            setPhase((p) => ({ ...p, kind: "uploading", progress: resumedFrom, saved: resumedFrom, resumedFrom })),
        },
        ctrl.signal,
      );
      // Сбрасываем форму до перехода: Next хранит страницу в кэше роутера, и по «Назад»
      // вернулась бы старая форма в фазе «загрузка» — выбрать новый файл было бы нельзя.
      reset();
      router.push(`/videos/${videoId}`);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // Куски «в пути» оборваны и потеряны — на сервере осталось только saved.
        return setPhase((p) => ({ kind: "paused", saved: p.kind === "uploading" ? p.saved : 0 }));
      }
      // 413/422 — сервер отверг сам файл (слишком большой, не видео, слишком длинное):
      // докачка тут не поможет. Остальное (сеть, 409 «не все куски», 5xx) — можно продолжить.
      const rejected = err instanceof ApiError && [413, 422].includes(err.status);
      setPhase({
        kind: "error",
        message: err instanceof Error ? err.message : "Неизвестная ошибка",
        canResume: !rejected,
      });
    } finally {
      abortRef.current = null;
    }
  }

  const fileOk = !!file && !fileError;
  const titleOk = title.trim().length > 0;

  // Выбор файла: и перетаскиванием на карточку, и кнопкой. <label> открывает скрытый <input type=file>.
  const fileInput = (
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
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <Steps
        steps={[
          { label: "Файл", state: fileOk ? "done" : "current" },
          { label: "Название", state: fileOk && titleOk ? "done" : fileOk ? "current" : "todo" },
          { label: "Загрузка", state: busy || phase.kind === "paused" ? "current" : "todo" },
          { label: "Модерация", state: "todo" },
        ]}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <Card title="Видеофайл" icon="upload" aside={`до ${MAX_SIZE_GB} ГБ и ${MAX_DURATION_H} ч`}>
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
              className={`flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] p-4 transition ${
                dragOver
                  ? "border-neon bg-neon/10"
                  : file
                    ? "border-lime/70 bg-black/30"
                    : "border-dashed border-neon/50 bg-black/30 hover:border-neon"
              } ${busy ? "pointer-events-none" : ""} ${file ? "" : "flex-col py-10 text-center"}`}
            >
              {fileInput}
              {file ? (
                <>
                  <span className="flex h-16 w-28 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#1d2b4a,#3b2a5a)]">
                    <Icon name="play" className="size-5 text-white" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate font-display font-bold">{file.name}</span>
                    <span className="text-xs text-ink-2">
                      {formatSize(file.size)}
                      {duration != null && ` · ${formatDuration(duration)}`} · с устройства
                    </span>
                  </span>
                  {!busy && <span className="btn btn-ghost hidden sm:inline-flex">Заменить файл</span>}
                </>
              ) : (
                <>
                  <Icon name="upload" className="size-10 text-neon" />
                  <span className="font-display font-bold">Перетащите видео сюда</span>
                  <span className="text-sm text-ink-2">или нажмите, чтобы выбрать файл</span>
                </>
              )}
            </label>
            {fileError && <p className="text-sm text-rose">{fileError}</p>}
          </Card>

          {file && (
            <Card title="Название" icon="pencil" aside={`${title.length} / 200`}>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например: Электролиз на пальцах"
                maxLength={200}
                required
                disabled={busy}
                className="field"
              />
            </Card>
          )}

          {file && (
            <Card title="Загрузка" icon="refresh" tone={busy ? "lime" : undefined}>
              {phase.kind === "uploading" && (
                <ProgressBar
                  label={phase.resumedFrom ? `Докачка (уже было ${Math.round(phase.resumedFrom * 100)}%)` : "Загрузка"}
                  value={phase.progress}
                  saved={phase.saved}
                  hint={`${Math.round(phase.progress * 100)}% · сохранено ${Math.round(phase.saved * 100)}%`}
                />
              )}

              {phase.kind === "paused" && (
                <div className="flex flex-col gap-2">
                  <ProgressBar label="Пауза" value={phase.saved} saved={phase.saved} />
                  <p className="text-sm text-ink-2">
                    {phase.saved > 0
                      ? `На сервере сохранено ${Math.round(phase.saved * 100)}%. Нажмите «Загрузить» — продолжим с этого места.`
                      : "Ни один кусок ещё не успел дойти целиком — загрузка начнётся сначала."}{" "}
                    Файл идёт кусками по 8 МБ: недокачанные куски при паузе теряются и отправляются заново.
                  </p>
                </div>
              )}

              {phase.kind === "error" && (
                <p role="alert" className="rounded-2xl border border-rose/50 bg-rose/10 p-3 text-sm text-rose">
                  {phase.message}
                  {phase.canResume && ". Нажмите «Загрузить» ещё раз — загрузка продолжится с места обрыва."}
                </p>
              )}

              {phase.kind === "idle" && (
                <p className="text-sm text-ink-2">
                  После загрузки ролик сразу уйдёт на ИИ-проверку — откроется страница, где видно, как она идёт.
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={busy || !!fileError || !titleOk} className="btn btn-neon">
                  ✦ {phase.kind === "paused" || (phase.kind === "error" && phase.canResume) ? "Продолжить" : "Загрузить"}
                </button>
                {busy && (
                  <button type="button" onClick={() => abortRef.current?.abort()} className="btn btn-ghost min-h-13">
                    <Icon name="pause" className="size-4" /> Пауза
                  </button>
                )}
              </div>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {/* Превью «как в каталоге»: настоящий плеер на локальном файле, ещё до загрузки */}
          <section className="panel flex flex-col gap-3 p-4">
            <p className="text-center text-xs text-mute">Так ролик будет выглядеть в каталоге</p>
            <div className="overflow-hidden rounded-2xl border border-neon/40 bg-space-900">
              {file && previewUrl && !previewFailed ? (
                <Video
                  key={previewUrl}
                  src={previewUrl}
                  controls
                  preload="metadata"
                  onLoadedMetadata={onMetadata}
                  onError={() => setPreviewFailed(true)}
                  className="aspect-video w-full bg-black"
                />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-[linear-gradient(135deg,#1d2b4a,#2b2550_60%,#0f2430)] p-4 text-center text-xs text-ink-2">
                  {previewFailed
                    ? "Браузер не умеет показывать этот формат — ничего страшного, сервер его разберёт."
                    : "Здесь появится превью"}
                </div>
              )}
              <div className="flex gap-3 p-3">
                <Avatar />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold">{title.trim() || "Название ролика"}</p>
                  <p className="text-xs text-ink-2">{user?.name}</p>
                  <p className="text-xs text-mute">
                    черновик · ещё не опубликовано{duration != null && ` · ${formatDuration(duration)}`}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="panel flex flex-col gap-3 p-5">
            <header className="flex items-center gap-3">
              <Icon name="shield" className="size-6 text-neon" />
              <div>
                <h2 className="font-display text-lg font-bold">ИИ-модерация</h2>
                <p className="text-xs text-lime">проверка начнётся сразу после загрузки</p>
              </div>
            </header>
            <ul className="flex flex-col gap-1.5">
              {PIPELINE.map((p) => (
                <li key={p.step} className="flex items-center gap-3 rounded-xl bg-black/30 px-3 py-2 text-sm text-ink-2">
                  <span className="size-4 shrink-0 rounded-full border border-dashed border-mute" />
                  <span className="flex-1">{p.label}</span>
                  <span className="text-xs text-mute">ожидает</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-mute">
              Всё считается локально на нашем сервере. Если ИИ не уверен — ролик посмотрит модератор.
            </p>
          </section>

          <section className="panel-dashed flex flex-col gap-1 p-4 text-sm">
            <p className="flex items-center gap-2 font-display font-bold text-lime">
              <Icon name="sparkle" className="size-4" /> Можно на паузу
            </p>
            <p className="text-ink-2">
              Большие файлы идут кусками. Обрыв сети или пауза не страшны: загрузка продолжится с места остановки, даже
              после перезагрузки страницы.
            </p>
          </section>
        </div>
      </div>
    </form>
  );
}
