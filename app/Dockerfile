FROM ghcr.io/astral-sh/uv:python3.14-bookworm-slim

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH" \
    UV_HTTP_TIMEOUT=300 \
    UV_HTTP_RETRIES=10 \
    UV_CONCURRENT_DOWNLOADS=4

RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg \
 && rm -rf /var/lib/apt/lists/* 

WORKDIR /app

ARG UV_SYNC_ARGS=""
ENV LD_LIBRARY_PATH=/opt/venv/lib/python3.14/site-packages/nvidia/cublas/lib:/opt/venv/lib/python3.14/site-packages/nvidia/cudnn/lib

# Ставим зависимости отдельным слоем, чтобы кешировались
COPY pyproject.toml uv.lock .python-version ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev --no-install-project $UV_SYNC_ARGS

COPY . .
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --no-dev --locked $UV_SYNC_ARGS

EXPOSE 8000

CMD ["fastapi", "dev", "src/fastapi_trainer/main.py", "--host", "0.0.0.0", "--port", "8000"]
