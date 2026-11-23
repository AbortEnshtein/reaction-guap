# University Site API — обработка видео

FastAPI-бэкенд: загрузка видео, асинхронная очередь обработки,
сжатие и очистка звука через ffmpeg, распознавание речи (Vosk /
Faster-Whisper), анализ через GigaChat (предметная область + теги).

## Авторизация API (статический ключ)

Весь `/api/v1/*` доступен только по ключу, если задан `API_KEY` в `.env`
(сгенерировать: `openssl rand -hex 32`). Способы передачи ключа:

- заголовок `X-API-Key: <ключ>` (или `Authorization: Bearer <ключ>`);
- query-параметр `?api_key=<ключ>` — для GET, нужно тегу `<video>` в браузере.

Пока `API_KEY` пуст — доступ открыт (удобно для разработки). Фронтенду
передаётся тот же ключ через `NEXT_PUBLIC_API_KEY` (иначе браузер получит 401).
Health-check (`/health`) и OpenAPI-документация не защищаются ключом.

## Как устроена обработка

После загрузки видео сразу возвращается ответ (`status: pending`), а фоновая
нить (воркер) обрабатывает его по шагам:

1. **compressing** — сжатие в MP4 (H.264 + AAC) через ffmpeg;
2. **extracting_audio** — отделение звука (`-vn`), моно 16 кГц,
   фильтры `afftdn` + `highpass` + `lowpass` (шумоподавление);
3. **transcribing** — расшифровка речи выбранным STT-движком;
4. **analyzing** — GigaChat: предметная область и 3–5 простых тегов.

Очередь хранится в таблице `processing_jobs` (статусы `pending`/`processing`/
`done`/`failed`), воркер забирает задания через `FOR UPDATE SKIP LOCKED`.
Статус и шаг дублируются в `videos`, чтобы фронтенд показывал прогресс.

Запуск воркера — в `app/main.py` (lifespan): отдельный контейнер не нужен.

## Настройка

Приложение запускается только в контейнерах: `docker compose up --build`.
Дефолты — в `app/config.py`, переопределения — в корневом `.env` (шаблон `.env.example`).

### 1. Миграции

```bash
docker compose exec backend alembic upgrade head
```

Миграция `d9f3a2b7c1e5` добавит поля в `videos` и таблицу `processing_jobs`.

### 2. Распознавание речи (STT)

Оба движка — локальные, модель `vosk-model-small-ru` (~45 МБ) скачивается
автоматически при первом использовании; модель Whisper качается с Hugging Face.

Оба движка уже установлены в образе (`backend/Dockerfile`), пересборка не нужна.

Для сравнения движков поставьте `STT_COMPARE_BOTH=true` — тогда воркер прогоняет
расшифровку обоими движками и кладёт результат в `videos.stt_results`
(возвращается в API как `stt_results`). Выбор активного движка — `STT_ENGINE`.

### 3. GigaChat

Авторизация — по одному API-ключу (Bearer), без client_id/client_secret.
Вставьте ключ в `.env` (личный кабинет https://developers.sber.ru/gigachat):

```
GIGACHAT_API_KEY=<ваш API-ключ GigaChat>
```

Промт (область + простые повторяемые теги) — `ANALYZE_SYSTEM_PROMPT`
в `app/services/gigachat.py`. Если область не определяется — модель вернёт
специальное значение `неопределено`.

## Основные файлы

| Файл                          | Что делает                                     |
|-------------------------------|------------------------------------------------|
| `app/services/queue.py`       | воркер очереди (фоновая нить)                  |
| `app/services/processor.py`   | этапы обработки видео                          |
| `app/services/ffmpeg.py`      | сжатие, извлечение звука, ffprobe              |
| `app/services/transcribers/`  | Vosk, Faster-Whisper, фабрика                  |
| `app/services/gigachat.py`    | OAuth + промт для определения области и тегов  |
| `app/services/estimator.py`   | формула примерного времени ожидания            |
