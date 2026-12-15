"use client";

import { useState } from "react";
import { ApiError, api, type WipeResult } from "@/lib/api";
import { useAuth } from "./AuthProvider";
import { Loading, Notice } from "./ui/Loading";

// Кнопка для разработки: стирает все видео и незавершённые загрузки (база + файлы).
// Сервер разрешает это только админу и только при ALLOW_WIPE=true.
export function WipeVideos() {
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<WipeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <Loading />;
  if (user?.role !== "admin")
    return <Notice>Эта страница только для администратора.</Notice>;

  async function wipe() {
    if (!confirm("Удалить ВСЕ видео и незавершённые загрузки всех пользователей? Отменить нельзя.")) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await api.wipeVideos());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Не удалось очистить");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel flex flex-col gap-3 border-rose/60 p-6">
      <h2 className="font-display text-lg font-bold">Очистить хранилище</h2>
      <p className="text-sm text-ink-2">
        Удаляет все видео (с находками и расшифровками), все незавершённые загрузки и их файлы. Пользователи остаются.
      </p>
      <button
        onClick={wipe}
        disabled={busy}
        className="btn btn-danger self-start"
      >
        {busy ? "Удаляю…" : "Удалить все видео"}
      </button>
      {result && (
        <p className="text-sm text-lime">
          Удалено видео: {result.videos}, незавершённых загрузок: {result.uploads}.
        </p>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </section>
  );
}
