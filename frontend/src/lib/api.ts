// Контракт с бэкендом (FastAPI). Фронт ходит на /api/*, Next проксирует в FastAPI.
// Все эндпоинты, кроме каталога тем, требуют cookie "session" (иначе 401).
//
// ── Каталог тем (публичный) ──────────────────────────────────────────────────
// GET  /catalog  -> 200 CatalogOut   разделы, классы и 85 тем; videos — число одобренных роликов
// GET  /catalog/topics/{id}/videos?limit=24&offset=0 -> 200 TopicVideosOut, 404 — нет темы, 422 — limit вне 1..100
// GET  /watch/{video_id}       -> 200 PublicVideo, 404 — нет видео или оно не одобрено
// GET  /watch/{video_id}/file  -> видео, с поддержкой Range (перемотка); 404 так же
//
// ── Менторство (только почта вуза или admin, иначе 403) ─────────────────────────
// POST   /mentors/requests                JSON MentorRequestIn -> 201 MentorRequestOut   (422 — тема/дата/время 7–22 ч до 4 ч/место)
// GET    /mentors/requests?status=pending -> MentorRequestOut[]  (по дате занятия)
// GET    /mentors/requests/mine           -> мои заявки и те, где я ментор
// POST   /mentors/requests/{id}/accept    -> 204; 409 — уже взяли / своя заявка
// POST   /mentors/requests/{id}/confirm   -> 204 (только автор, после отклика)
// POST   /mentors/requests/{id}/reject    JSON {reason} -> 204 (автор или откликнувшийся ментор)
// DELETE /mentors/requests/{id}           -> 204 (автор или admin)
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
// POST /videos/{video_id}/cancel  -> 204     отменить проверку (только автор, только uploaded/processing)
//      404 — нет видео / чужое   409 — проверка уже завершена
//
// ── Модерация (moderator или admin, иначе 403) ───────────────────────────────
// GET  /moderation/queue                          -> 200 QueueItem[]  (needs_review, старые первыми)
// GET  /moderation/videos/{id}                    -> 200 ReviewOut    404 — нет видео
// GET  /moderation/videos/{id}/evidence/{name}    -> image/jpeg       (name вида "123.jpg")
// GET  /moderation/videos/{id}/original           -> видео, с поддержкой Range (перемотка)
// POST /moderation/videos/{id}/decision  JSON {approve, reason}
//   -> 204   409 — решение уже принято (другим модератором)   422 — отклонение без причины
//
// ── Служебное (только admin, только при ALLOW_WIPE=true) ────────────────────
// DELETE /admin/videos     -> 200 WipeResult   403 — не админ или очистка выключена

// ── Пользователи (уже есть в main.py) ───────────────────────────────────────
// POST /register, POST /login   form: name, password -> UserOut + cookie "session"
// POST /logout                  -> удаляет cookie
// GET  /me                      -> UserOut, 401 если не вошёл

export type UserRole = "user" | "moderator" | "admin";
export type UserOut = { id: string; name: string; role: UserRole; is_university: boolean };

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
  | "failed" // упала обработка
  | "canceled"; // автор отменил проверку

export type VideoOut = {
  id: string;
  title: string;
  status: VideoStatus;
  step: string | null; // человекочитаемый шаг: "Расшифровка речи"
  progress: number | null; // 0..100 внутри текущего шага
  duration_sec: number | null;
  reject_reason: string | null; // только для rejected
  fail_reason?: string | null; // только для failed: понятная причина сбоя («Обработка прервалась…»)
  topics?: string[]; // id тем из каталога (GET /catalog); до анализа пусто
  created_at: string;
};

// Каталог тем: одна тема = один тег. Разделы и классы — разные «срезы» одного списка тем.
// videos — разных одобренных роликов в разделе/классе: ролик с двумя темами раздела считается один раз
export type SectionOut = { id: string; glyph: string; title: string; videos?: number }; // glyph — короткий знак: «Ох»
export type GradeOut = { grade: number; title: string; blocks: string[]; videos?: number };
export type TopicOut = {
  id: string;
  title: string;
  grade: number; // 8–11
  block: string; // блок внутри класса: «Углеводороды»
  course: string[]; // id разделов «Общего курса»
  exams: string[]; // id разделов «Экзаменов»
  deep: boolean; // только углублённый уровень
  oge: string[]; // коды кодификатора ОГЭ; пусто — темы нет в ОГЭ
  ege: string[];
  videos: number; // одобренных роликов с этой темой
};
export type CatalogOut = { course: SectionOut[]; exams: SectionOut[]; grades: GradeOut[]; topics: TopicOut[] };

// Публичная карточка одобренного ролика: только то, что можно показать кому угодно
export type PublicVideo = {
  id: string;
  title: string;
  duration_sec: number | null;
  created_at: string;
  topics: string[];
};
export type TopicVideosOut = { total: number; items: PublicVideo[] };

export type MentorStatus = "pending" | "accepted" | "confirmed" | "rejected";
export type MentorRequestIn = {
  topic: string;
  description: string;
  date: string; // «2026-12-17»
  time_from: string; // «12:10»; в ответе бэкенд отдаёт «12:10:00»
  time_to: string;
  place: string;
};
export type MentorRequestOut = MentorRequestIn & {
  id: string;
  user_id: string;
  author: string;
  status: MentorStatus;
  who_accepted: string | null;
  mentor: string | null;
  reject_reason: string | null;
  created_at: string;
};

export type WipeResult = { videos: number; uploads: number };

export type FindingKind = "nsfw" | "profanity";
export type FindingOut = {
  id: number;
  kind: FindingKind;
  time_sec: number; // nsfw — секунда кадра; profanity — начало сегмента речи
  label: string; // nsfw — класс nudenet; profanity — найденное слово (нижний регистр, ё→е)
  score: number;
  evidence: string | null; // nsfw — "evidence/123.jpg"; profanity — текст сегмента
};

// Снимок автоматического решения (videos.moderation)
export type Moderation = {
  decision: "approve" | "review" | "reject";
  reasons: string[];
  rules: Record<string, number>;
  models: Record<string, string>;
};

export type QueueItem = {
  id: string;
  title: string;
  duration_sec: number | null;
  created_at: string;
  owner_name: string;
  reasons: string[];
  topics: string[];
};

export type ReviewOut = {
  video: VideoOut;
  owner_name: string;
  moderation: Moderation | null;
  findings: FindingOut[];
  has_original: boolean; // false — файл удалён (например, видео отклонено)
  reviewed_by: string | null; // имя модератора, принявшего решение
  reviewed_at: string | null;
};

export const FINAL_STATUSES: VideoStatus[] = ["approved", "rejected", "failed", "canceled"];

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

// Сессия кончилась (401 на обычный запрос) → AuthProvider сбросит пользователя и откроет вход.
// /me, /login, /register, /logout сами отвечают за «не вошёл» — на них не реагируем.
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}
const AUTH_PATHS = new Set(["/me", "/login", "/register", "/logout"]);

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { credentials: "include", cache: "no-store", ...init });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError(0, "Сервер недоступен");
  }
  if (res.status === 401 && !AUTH_PATHS.has(path)) onUnauthorized?.();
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

  getCatalog: (signal?: AbortSignal) => request<CatalogOut>("/catalog", { signal }),

  topicVideos: (topicId: string, offset = 0, limit = 24, signal?: AbortSignal) =>
    request<TopicVideosOut>(
      `/catalog/topics/${encodeURIComponent(topicId)}/videos?limit=${limit}&offset=${offset}`,
      { signal },
    ),

  watch: (videoId: string, signal?: AbortSignal) => request<PublicVideo>(`/watch/${videoId}`, { signal }),

  mentorRequests: (status?: MentorStatus) =>
    request<MentorRequestOut[]>(`/mentors/requests${status ? `?status=${status}` : ""}`),
  myMentorRequests: () => request<MentorRequestOut[]>("/mentors/requests/mine"),
  createMentorRequest: (body: MentorRequestIn) => request<MentorRequestOut>("/mentors/requests", json(body)),
  acceptMentorRequest: (id: string) => request<void>(`/mentors/requests/${id}/accept`, { method: "POST" }),
  confirmMentorRequest: (id: string) => request<void>(`/mentors/requests/${id}/confirm`, { method: "POST" }),
  rejectMentorRequest: (id: string, reason: string) =>
    request<void>(`/mentors/requests/${id}/reject`, json({ reason })),
  deleteMentorRequest: (id: string) => request<void>(`/mentors/requests/${id}`, { method: "DELETE" }),

  getVideo: (videoId: string, signal?: AbortSignal) => request<VideoOut>(`/videos/${videoId}`, { signal }),
  cancelVideo: (videoId: string) => request<void>(`/videos/${videoId}/cancel`, { method: "POST" }),

  wipeVideos: () => request<WipeResult>("/admin/videos", { method: "DELETE" }),

  moderationQueue: (signal?: AbortSignal) => request<QueueItem[]>("/moderation/queue", { signal }),
  getReview: (videoId: string, signal?: AbortSignal) =>
    request<ReviewOut>(`/moderation/videos/${videoId}`, { signal }),
  decideVideo: (videoId: string, approve: boolean, reason: string | null) =>
    request<void>(`/moderation/videos/${videoId}/decision`, json({ approve, reason })),
};

// Файлы для модератора отдаются по прямым ссылкам: их открывает сам браузер (<img>, <video>),
// cookie "session" уходит автоматически, а Range-запросы для перемотки <video> делает сам.
export const evidenceUrl = (videoId: string, evidence: string) =>
  `/api/moderation/videos/${videoId}/evidence/${evidence.split("/").pop()}`;
export const watchFileUrl = (videoId: string) => `/api/watch/${videoId}/file`;
export const originalUrl = (videoId: string) => `/api/moderation/videos/${videoId}/original`;

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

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
