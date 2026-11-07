"use client";

import { useEffect, useRef } from "react";

// доля css-пикселей, на которых будет точка
const DENSITY = 0.06;

// финализатор murmur3: полное перемешивание бит, без решётки и повторов
function mix(h: number): number {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return h ^ (h >>> 16);
}

// детерминированный хеш координат: точки не "прыгают" при ресайзе
function hash(x: number, y: number, salt: number): number {
  const h = mix(mix(mix(salt + 0x9e3779b9) ^ x) ^ y);
  return (h >>> 0) / 4294967296;
}

export default function StarNoise({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      // рисуем в физических пикселях, иначе на HiDPI каждая точка растягивается в квадрат
      const dpr = window.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * dpr);
      const height = Math.round(canvas.clientHeight * dpr);
      if (!width || !height) return;
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const image = ctx.createImageData(width, height);
      const data = image.data;
      const density = DENSITY / (dpr * dpr);

      const plot = (x: number, y: number, r: number, g: number, b: number, a: number) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return;
        const i = (y * width + x) * 4;
        // при наложении берём более яркую точку
        if (data[i + 3] >= a) return;
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = a;
      };

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (hash(x, y, 1) >= density) continue;
          // лёгкий разброс оттенка: белые, розоватые и голубоватые точки
          const tint = hash(x, y, 2);
          const r = tint < 0.33 ? 255 : 170 + tint * 85;
          const g = 190 + hash(x, y, 3) * 65;
          const b = tint > 0.66 ? 255 : 200 + tint * 55;
          // степень смещает распределение к тусклым: яркие звёзды редкие
          const a = 40 + Math.pow(hash(x, y, 4), 2.5) * 215;

          // размер: большинство мелкие, изредка крупнее с мягким краем
          const sizeRoll = hash(x, y, 5);
          const radius = sizeRoll > 0.97 ? dpr * 1.2 : sizeRoll > 0.8 ? dpr * 0.6 : 0;
          const reach = Math.ceil(radius);
          for (let dy = -reach; dy <= reach; dy++) {
            for (let dx = -reach; dx <= reach; dx++) {
              const dist = Math.hypot(dx, dy);
              if (dist > radius + 0.5) continue;
              const falloff = radius ? Math.max(0, 1 - dist / (radius + 0.5)) : 1;
              plot(x + dx, y + dy, r, g, b, a * falloff);
            }
          }
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
