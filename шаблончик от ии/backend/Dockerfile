# Этап 1: Сборка зависимостей
FROM ghcr.io/astral-sh/uv:python3.14-bookworm-slim AS builder

WORKDIR /app

# Включаем компиляцию байткода и копирование (важно для кэша)
ENV UV_COMPILE_BYTECODE=1
ENV UV_LINK_MODE=copy

# Сначала копируем только файлы зависимостей (README нужен, т.к. pyproject ссылается на него)
COPY pyproject.toml uv.lock README.md ./

# Устанавливаем зависимости (проект не собирается как пакет)
# --extra stt-*: оба движка распознавания речи (Vosk и Faster-Whisper),
# чтобы можно было сравнивать их результаты без пересборки образа.
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev --extra stt-vosk --extra stt-whisper

# Копируем код приложения
COPY app ./app

# Этап 2: Финальный образ
FROM python:3.14-slim-bookworm

WORKDIR /app

# ffmpeg нужен для сжатия загружаемых видео
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Копируем готовое виртуальное окружение из builder
COPY --from=builder /app/.venv /app/.venv

# Копируем манифест проекта, чтобы `uv run` работал в этом каталоге
COPY pyproject.toml ./

# Копируем код приложения
COPY app ./app

# Добавляем venv в PATH, чтобы uvicorn и другие пакеты были доступны
ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 8000

# Команда по умолчанию (переопределяется в docker-compose.yml)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]