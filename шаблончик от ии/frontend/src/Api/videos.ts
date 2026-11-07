/**
 * API-функции для работы с видео: загрузка, список, удаление, URL файла.
 */

import { API_BASE_URL, API_KEY, API_PREFIX, apiFetch } from "./client";

/** Статусы обработки видео (совпадают с backend/app/models/video.py). */
export type VideoStatus =
  | "pending"
  | "processing"
  | "done"
  | "failed"
  | "canceled";

/** Видео в ответах бэкенда (GET /videos, POST /videos/upload). */
export interface Video {
  id: number;
  title: string;
  description: string | null;
  filename: string;
  content_type: string;
  size: number;
  created_at: string;

  // --- Обработка ---
  status: VideoStatus;
  step: string | null;
  error_message: string | null;
  duration_seconds: number | null;
  processed_at: string | null;

  // --- Результаты обработки ---
  transcription: string | null;
  transcription_engine: string | null;
  transcription_confidence: number | null;
  stt_results: Record<string, unknown> | null;
  subject_area: string | null;
  tags: string[] | null;

  // --- Очередь ---
  queue_position: number;
  estimated_seconds: number;
}

export interface UploadVideoParams {
  file: File;
  title: string;
  description?: string;
}

/** Шаги обработки в порядке выполнения (для прогресс-бара). */
export const PROCESSING_STEPS = [
  "compressing",
  "extracting_audio",
  "transcribing",
  "analyzing",
] as const;

/** Человекочитаемые названия шагов. */
export const STEP_LABELS: Record<string, string> = {
  compressing: "Сжатие видео",
  extracting_audio: "Очистка звука",
  transcribing: "Расшифровка речи",
  analyzing: "Определение тегов",
};

const QUEUE_STATUSES: VideoStatus[] = ["pending", "processing"];

/** True, если видео ещё обрабатывается (стоит в очереди). */
export function isVideoInQueue(video: Pick<Video, "status">): boolean {
  return QUEUE_STATUSES.includes(video.status);
}

/** Загружает видеофайл на сервер (multipart/form-data). */
export async function uploadVideo({
  file,
  title,
  description,
}: UploadVideoParams): Promise<Video> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("title", title);
  if (description) formData.append("description", description);

  return apiFetch<Video>("/videos/upload", {
    method: "POST",
    body: formData,
  });
}

/** Возвращает список всех загруженных видео (новые сверху). */
export async function fetchVideos(): Promise<Video[]> {
  return apiFetch<Video[]>("/videos");
}

/** Удаляет видео по id (запись в БД + файл на диске). */
export async function deleteVideo(id: number): Promise<void> {
  return apiFetch<void>(`/videos/${id}`, { method: "DELETE" });
}

/** Отменяет фоновую обработку видео (остановка всех шагов воркера). */
export async function cancelProcessing(id: number): Promise<Video> {
  return apiFetch<Video>(`/videos/${id}/cancel`, { method: "POST" });
}

/** URL для просмотра/скачивания файла видео. */
export function videoFileUrl(id: number): string {
  const url = `${API_BASE_URL}${API_PREFIX}/videos/${id}/file`;
  // Тег <video> браузер запрашивает напрямую, без заголовков — передаём ключ query-параметром.
  return API_KEY ? `${url}?api_key=${encodeURIComponent(API_KEY)}` : url;
}

/** Форматирует размер файла в человекочитаемый вид (Б, КБ, МБ, ГБ). */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  const units = ["КБ", "МБ", "ГБ"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i++) {
    value /= 1024;
    unit = units[i];
  }
  return `${value.toFixed(1)} ${unit}`;
}

/** Форматирует длительность в человекочитаемый вид («3 мин 24 сек»). */
export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "";
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes === 0) return `${rest} сек`;
  if (rest === 0) return `${minutes} мин`;
  return `${minutes} мин ${rest} сек`;
}

/** Форматирует примерное время ожидания: «~2 мин 30 сек». */
export function formatEstimate(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "";
  const total = Math.max(Math.round(seconds), 10);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes === 0) return `~${rest} сек`;
  if (rest === 0) return `~${minutes} мин`;
  return `~${minutes} мин ${rest} сек`;
}
