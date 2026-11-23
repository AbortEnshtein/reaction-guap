// Контракт с бэкендом (FastAPI). Фронт ходит на /api/*, Next проксирует в FastAPI.
// Все эндпоинты требуют cookie "session" (иначе 401).
//
// ── Загрузка частями ─────────────────────────────────────────────────────────
// POST /uploads                      JSON {filename, size, content_type}
//   -> 201 UploadInfo                 413 — файл слишком большой
// GET  /uploads/{upload_id}
//   -> 200 UploadInfo                 404 — нет такой загрузки / чужая
// PUT  /uploads/{upload_id}/chunks/{index}   тело = сырые байты куска
//   -> 204                            409 — размер куска не тот
// POST /uploads/{upload_id}/complete JSON {title}
//   -> 201 {video_id}                 409 — пришли не все куски
//
// ── Видео ───────────────────────────────────────────────────────────────────
// GET  /videos/{video_id}  -> 200 VideoOut   (автор видит только своё)

// ── Пользователи (уже есть в main.py) ───────────────────────────────────────
// POST /register, POST /login   form: name, password -> UserOut + cookie "session"
// POST /logout                  -> удаляет cookie
// GET  /me                      -> UserOut, 401 если не вошёл

export type UserRole = "user" | "moderator" | "admin";
export type UserOut = { id: string; name: string; role: UserRole };

export type UploadInfo = {
  upload_id: string;
  chunk_size: number; // байт; все куски такого размера, кроме последнего
  total_chunks: number;
  received: number[]; // индексы уже принятых кусков (с 0)
};

export type VideoStatus =
  | "uploaded" // файл собран, ждёт очереди
  | "processing" // идёт ИИ-проверка
  | "needs_review" // ждёт модератора
  | "approved"
  | "rejected"
  | "failed"; // упала обработка

export type VideoOut = {
  id: string;
  title: string;
  status: VideoStatus;
  step: string | null; // человекочитаемый шаг: "Расшифровка речи"
  progress: number | null; // 0..100 внутри текущего шага
  duration_sec: number | null;
  reject_reason: string | null; // только для rejected
  created_at: string;
};

export const FINAL_STATUSES: VideoStatus[] = ["approved", "rejected", "failed"];

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function errorText(status: number, body: string): string {
  try {
    const detail = JSON.parse(body)?.detail;
    if (typeof detail === "string") return detail;
  } catch {}
  if (status === 401) return "Нужно войти в аккаунт";
  if (status === 413) return "Файл слишком большой";
  return `Ошибка сервера (HTTP ${status})`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { credentials: "include", cache: "no-store", ...init });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError(0, "Сервер недоступен");
  }
  if (!res.ok) throw new ApiError(res.status, errorText(res.status, await res.text()));
  return res.status === 204 ? (undefined as T) : res.json();
}

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// Логин/регистрация в FastAPI принимают поля формы (Form()), а не JSON.
const form = (fields: Record<string, string>): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams(fields),
});

export const api = {
  me: () => request<UserOut>("/me"),
  login: (name: string, password: string) => request<UserOut>("/login", form({ name, password })),
  register: (name: string, password: string) => request<UserOut>("/register", form({ name, password })),
  logout: () => request<unknown>("/logout", { method: "POST" }),

  createUpload: (file: File) =>
    request<UploadInfo>("/uploads", json({ filename: file.name, size: file.size, content_type: file.type })),

  getUpload: (uploadId: string) => request<UploadInfo>(`/uploads/${uploadId}`),

  completeUpload: (uploadId: string, title: string) =>
    request<{ video_id: string }>(`/uploads/${uploadId}/complete`, json({ title })),

  getVideo: (videoId: string, signal?: AbortSignal) => request<VideoOut>(`/videos/${videoId}`, { signal }),
};

// Кусок отправляем через XMLHttpRequest: fetch() не умеет показывать прогресс отправки.
export function putChunk(
  uploadId: string,
  index: number,
  blob: Blob,
  onProgress: (loaded: number) => void,
  signal: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/uploads/${uploadId}/chunks/${index}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new ApiError(xhr.status, errorText(xhr.status, xhr.responseText)));
    xhr.onerror = () => reject(new ApiError(0, "Сервер недоступен"));
    xhr.onabort = () => reject(new DOMException("Отменено", "AbortError"));
    signal.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(blob);
  });
}
