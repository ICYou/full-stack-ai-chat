# ---------- Single-stage: Python + (optional) frontend ----------
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    POETRY_VERSION=1.8.3 \
    STATIC_ROOT=/app/static \
    MEDIA_ROOT=/app/media \
    REACT_TEMPLATES_DIR=/app/react \
    REACT_STATIC_DIR=/app/react/static

# System deps (keep compilers since we’re single-stage)
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential \
      git \
      libpq-dev \
      postgresql-client \
      ca-certificates \
      curl \
    && rm -rf /var/lib/apt/lists/*

# (Optional) Node.js for building the frontend in the same image
# Remove this block if you build frontend elsewhere and COPY the dist instead.
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
 && apt-get update && apt-get install -y --no-install-recommends nodejs \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Poetry (no virtualenv inside container)
RUN pip install --no-cache-dir "poetry==$POETRY_VERSION"

# Only what’s needed to resolve/install deps first (better layer cache)
COPY pyproject.toml poetry.lock README.md ./

# App code
COPY manage.py ./
COPY python ./python

# Install deps system-wide
RUN poetry config virtualenvs.create false \
 && poetry config installer.parallel false \
 && poetry install --no-cache --only main --no-root \
 && poetry install --no-cache --only-root


# Frontend (optional). If frontend/package.json exists, build and place under /app/react
COPY frontend ./frontend
RUN if [ -f frontend/package.json ]; then \
      cd frontend && npm ci && npm run build && \
      mkdir -p /app/react && cp -r dist /app/react; \
    fi

# Non-root user
RUN useradd -m -u 1000 appuser \
 && mkdir -p /app/static /app/media \
 && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]