import { ApiError, api, putChunk, type UploadInfo } from "./api";

const PARALLEL = 3; // сколько кусков отправляем одновременно
const MAX_ATTEMPTS = 5; // попыток на один кусок

// Чтобы после перезагрузки страницы докачать тот же файл, помним upload_id.
// Ключ — "отпечаток" файла: имя + размер + дата изменения.
const fingerprint = (f: File) => `upload:${f.name}:${f.size}:${f.lastModified}`;

function remember(file: File, uploadId: string | null) {
  try {
    if (uploadId) localStorage.setItem(fingerprint(file), uploadId);
    else localStorage.removeItem(fingerprint(file));
  } catch {}
}

function recall(file: File): string | null {
  try {
    return localStorage.getItem(fingerprint(file));
  } catch {
    return null;
  }
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Отменено", "AbortError"));
    });
  });

// 4xx (кроме 408/429) — повторять бессмысленно: сервер сказал «нет».
const retryable = (e: unknown) =>
  e instanceof ApiError && (e.status === 0 || e.status >= 500 || e.status === 408 || e.status === 429);

// Вкладка, которая грузит файл, держит замок браузера с ключом-отпечатком (Web Locks API).
// Вторая вкладка с тем же файлом замок не получит и начнёт СВОЮ загрузку, не трогая чужую:
// иначе обе докачивали бы один upload_id, и «завершить» у второй падало бы с ошибкой.
// Без Web Locks (не https и не localhost) — прежнее поведение.
async function withFileLock<T>(file: File, fn: (owner: boolean) => Promise<T>): Promise<T> {
  if (typeof navigator === "undefined" || !navigator.locks) return fn(true);
  return navigator.locks.request(fingerprint(file), { ifAvailable: true }, (lock) => fn(lock !== null));
}

async function startOrResume(file: File, owner: boolean): Promise<UploadInfo> {
  if (!owner) return api.createUpload(file); // файл уже грузится в другой вкладке: отдельная загрузка без докачки
  const saved = recall(file);
  if (saved) {
    try {
      return await api.getUpload(saved);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 404)) throw e;
      remember(file, null); // сервер уже забыл эту загрузку — начинаем заново
    }
  }
  const info = await api.createUpload(file);
  remember(file, info.upload_id);
  return info;
}

export type UploadEvents = {
  // sent  — сколько ушло по сети, включая куски «в пути»;
  // saved — сколько сервер подтвердил (только целые куски). При паузе/обрыве
  //         куски в пути теряются, и докачка начнётся именно с saved.
  onProgress: (sent: number, saved: number) => void;
  onResumed?: (alreadyUploaded: number) => void; // доля, которая уже была на сервере
};

/** Загружает файл частями, возвращает video_id. */
export async function uploadFile(
  file: File,
  title: string,
  { onProgress, onResumed }: UploadEvents,
  outerSignal: AbortSignal,
): Promise<string> {
  return withFileLock(file, (owner) => upload(file, title, { onProgress, onResumed }, outerSignal, owner));
}

async function upload(
  file: File,
  title: string,
  { onProgress, onResumed }: UploadEvents,
  outerSignal: AbortSignal,
  owner: boolean,
): Promise<string> {
  const stopAll = new AbortController();
  outerSignal.addEventListener("abort", () => stopAll.abort(), { once: true });
  const signal = stopAll.signal;

  const info = await startOrResume(file, owner);
  const { upload_id, chunk_size, total_chunks } = info;

  const chunkBytes = (i: number) => Math.min(chunk_size, file.size - i * chunk_size);
  const done = new Set(info.received);
  let doneBytes = [...done].reduce((sum, i) => sum + chunkBytes(i), 0);
  const inFlight = new Map<number, number>(); // index -> отправлено байт

  if (done.size > 0) onResumed?.(doneBytes / file.size);
  const report = () => {
    let sent = doneBytes;
    for (const b of inFlight.values()) sent += b;
    onProgress(file.size ? sent / file.size : 1, file.size ? doneBytes / file.size : 1);
  };
  report();

  const queue = Array.from({ length: total_chunks }, (_, i) => i).filter((i) => !done.has(i));

  async function sendOne(i: number) {
    const blob = file.slice(i * chunk_size, i * chunk_size + chunkBytes(i));
    for (let attempt = 1; ; attempt++) {
      try {
        await putChunk(upload_id, i, blob, (b) => (inFlight.set(i, b), report()), signal);
        inFlight.delete(i);
        doneBytes += blob.size;
        report();
        return;
      } catch (e) {
        inFlight.delete(i);
        if (!retryable(e) || attempt >= MAX_ATTEMPTS) throw e;
        await sleep(1000 * 2 ** (attempt - 1), signal); // 1, 2, 4, 8 с
      }
    }
  }

  // PARALLEL "рабочих" по очереди забирают куски из общего списка.
  // Если один упал окончательно — останавливаем остальных.
  const workers = Array.from({ length: Math.min(PARALLEL, queue.length) }, async () => {
    for (let i = queue.shift(); i !== undefined; i = queue.shift()) await sendOne(i);
  });
  try {
    await Promise.all(workers);
  } catch (e) {
    stopAll.abort();
    throw e;
  }

  const { video_id } = await api.completeUpload(upload_id, title);
  if (owner) remember(file, null);
  return video_id;
}
