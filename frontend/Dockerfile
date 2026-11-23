# Многоэтапная сборка: в итоговый образ попадает только собранное приложение,
# без исходников, devDependencies и кеша npm.

# ── 1. Зависимости ───────────────────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app
# Только манифесты — слой с node_modules кешируется, пока они не меняются
COPY package.json package-lock.json ./
RUN npm ci

# ── 2. Сборка ────────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# rewrites() из next.config.ts вычисляются при `next build` и зашиваются в сборку,
# поэтому адрес бэкенда нужен именно здесь, а не при запуске.
# Внутри docker-сети FastAPI доступен по имени сервиса: app:8000.
ARG BACKEND_URL=http://app:8000
ENV BACKEND_URL=$BACKEND_URL \
    NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ── 3. Запуск ────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# output: "standalone" кладёт в .next/standalone минимальный server.js
# и только нужные ему node_modules. Статику и public копируем отдельно.
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

# Не запускаем под root
USER node

EXPOSE 3000
CMD ["node", "server.js"]
