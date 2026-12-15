"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { nextFromLocation } from "@/lib/returnTo";
import { useAuth } from "../AuthProvider";
import { Icon, type IconName } from "../ui/Icon";
import { AuthLink } from "./AuthLink";

const noSubscribe = () => () => {};

// Форма входа/регистрации. Бэкенд принимает имя и пароль (POST /login, /register).
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const register = mode === "register";
  // ?expired=1 ставит AuthProvider, когда сессия кончилась. Читаем адрес только в браузере
  // (на сервере — false), чтобы не тянуть useSearchParams и Suspense в страницу входа.
  const expired = useSyncExternalStore(
    noSubscribe,
    () => new URLSearchParams(window.location.search).has("expired"),
    () => false,
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (register && password !== password2) return setError("Пароли не совпадают");
    setBusy(true);
    setError(null);
    try {
      const user = await (register ? api.register : api.login)(name.trim(), password);
      setUser(user);
      // вернуть туда, откуда пришли на вход; иначе — загрузка (для почты ГУАП) или главная (гость)
      const full = user.is_university || user.role !== "user";
      router.push(nextFromLocation() ?? (full ? "/upload" : "/"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel flex flex-col gap-4 p-6 md:p-10">
      <h2 className="font-display text-3xl font-bold [text-shadow:0_0_12px_rgb(92_203_239/0.5)]">
        {register ? "Новый аккаунт" : "Вход в аккаунт"}
      </h2>
      {expired && !register && (
        <p className="rounded-2xl border border-amber/50 bg-amber/10 px-4 py-2.5 text-sm text-amber">
          Сессия истекла — войдите снова, и мы вернём вас на ту же страницу.
        </p>
      )}
      {!register && <p className="text-ink-2">Войди, чтобы загружать лекции и следить за их проверкой</p>}

      <Field icon="user">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="почта, например ivanov@st.guap.ru"
          autoComplete="username"
          maxLength={50}
          required
          className="field pl-12"
        />
      </Field>
      <Field icon="lock">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="пароль"
          autoComplete={register ? "new-password" : "current-password"}
          required
          className="field pl-12"
        />
      </Field>
      {register && (
        <>
          <Field icon="lock">
            <input
              type="password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              placeholder="подтверждение пароля"
              autoComplete="new-password"
              required
              className="field pl-12"
            />
          </Field>
          <p className="text-xs text-mute">Пароли должны совпадать</p>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-2">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="size-5 cursor-pointer accent-lime"
            />
            Я принимаю пользовательское соглашение
          </label>
        </>
      )}

      {error && (
        <p role="alert" className="rounded-2xl border border-rose/50 bg-rose/10 px-4 py-2 text-sm text-rose">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy || (register && !agree)} className="btn btn-neon mt-1 self-start">
        ✦ {register ? "Зарегистрироваться" : "Войти"}
      </button>

      <p className="text-sm text-ink-2">
        {register ? "Уже есть аккаунт? " : "Нет аккаунта? "}
        <AuthLink to={register ? "/login" : "/register"} keepNext className="link">
          {register ? "Войти" : "Зарегистрироваться"}
        </AuthLink>
      </p>
    </form>
  );
}

function Field({ icon, children }: { icon: IconName; children: React.ReactNode }) {
  return (
    <div className="relative">
      <Icon name={icon} className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-mute" />
      {children}
    </div>
  );
}
