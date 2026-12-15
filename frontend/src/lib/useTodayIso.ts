"use client";

import { useSyncExternalStore } from "react";
import { isoDay, today } from "./mentorship";

const noSubscribe = () => () => {};

/**
 * Сегодняшняя дата для отрисовки («2026-12-17»), но только в браузере.
 * Next (cacheComponents) отрисовывает страницы заранее, при сборке: new Date() там «застыл» бы датой сборки,
 * поэтому на сервере хук отдаёт null, и компонент показывает заглушку до гидратации.
 * Отдельный файл с "use client": lib/mentorship.ts импортирует и серверная страница.
 */
export function useTodayIso(): string | null {
  return useSyncExternalStore(noSubscribe, () => isoDay(today()), () => null);
}
