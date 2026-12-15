// Возврат на исходную страницу после входа: /login?next=/mentorship/new?date=...
// Принимаем только пути внутри сайта — иначе ссылка «войти» могла бы увести на чужой сайт
// (open redirect: /login?next=https://evil.example или //evil.example).

export function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  if (/^\/(login|register)(\/|\?|$)/.test(raw)) return null; // не возвращаем на сам вход
  return raw;
}

export function withNext(base: "/login" | "/register", next: string | null): string {
  return next ? `${base}?next=${encodeURIComponent(next)}` : base;
}

/** Адрес текущей страницы вместе с параметрами — читаем в момент клика, только в браузере */
export const currentPath = () => window.location.pathname + window.location.search;

/** next из адреса страницы входа/регистрации */
export const nextFromLocation = () => safeNext(new URLSearchParams(window.location.search).get("next"));
