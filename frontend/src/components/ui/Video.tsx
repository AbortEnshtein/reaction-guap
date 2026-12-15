"use client";

import { type ComponentProps, useEffect, useImperativeHandle, useRef } from "react";

/**
 * <video>, который замолкает, когда страницу уводят со сцены.
 * Next 16 с cacheComponents не удаляет ушедшую страницу, а прячет её в <Activity>, чтобы «Назад»
 * открывал её мгновенно. DOM при этом жив, и спрятанный плеер продолжал бы играть (звуки накладывались).
 * При скрытии React снимает эффекты страницы — в очистке эффекта и ставим паузу.
 */
export function Video({ ref, ...props }: ComponentProps<"video">) {
  const own = useRef<HTMLVideoElement>(null);
  useImperativeHandle(ref, () => own.current as HTMLVideoElement, []);
  useEffect(() => {
    const el = own.current;
    return () => el?.pause();
  }, []);
  return <video ref={own} {...props} />;
}
