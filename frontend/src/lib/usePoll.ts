"use client";

import { useEffect, useRef } from "react";

/**
 * Периодически перезапрашивает данные, пока вкладка на экране: так автор увидит отклик ментора
 * без перезагрузки страницы. Плюс сразу обновляет при возвращении на вкладку.
 * Спрятанная вкладка не опрашивает сервер; спрятанная Next-страница (<Activity>) снимает эффекты — тоже.
 * Позже это можно заменить push-уведомлениями (см. PWA в дорожной карте).
 */
export function usePoll(fn: () => void, ms: number) {
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => {
    const run = () => {
      if (document.visibilityState === "visible") latest.current();
    };
    const id = window.setInterval(run, ms);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("focus", run);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("focus", run);
    };
  }, [ms]);
}
