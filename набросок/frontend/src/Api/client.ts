/**
 * Базовый HTTP-клиент для общения с бэкендом.
 *
 * Базовый URL берётся из NEXT_PUBLIC_API_URL (см. docker-compose.yml),
 * по умолчанию — локальный бэкенд FastAPI.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const API_PREFIX = "/api/v1";

/** API-ключ доступа к бэкенду (NEXT_PUBLIC_API_KEY). Пустой — если не задан. */
export const API_KEY = process.env.NEXT_PUBLIC_API_KEY ?? "";

/** Ошибка API: статус + человекочитаемое сообщение от сервера. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Достаёт текст ошибки из тела ответа FastAPI (поле detail). */
async function parseError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((item: { msg?: string }) => item.msg ?? "")
        .filter(Boolean)
        .join("; ");
    }
  } catch {
    // тело не JSON — вернём статус
  }
  return `Ошибка сервера (${response.status})`;
}

/** Универсальный запрос к API: добавляет prefix, разбирает ошибки и JSON. */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  // Все запросы к API несут ключ доступа (если он задан в NEXT_PUBLIC_API_KEY).
  const headers = new Headers(init?.headers);
  if (API_KEY) headers.set("X-API-Key", API_KEY);

  const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await parseError(response));
  }

  // 204 No Content — ответ без тела
  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}