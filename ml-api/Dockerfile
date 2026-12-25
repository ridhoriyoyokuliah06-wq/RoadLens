# Dockerfile server inferensi RoadLens (FastAPI + YOLO26n-seg)
# Cocok untuk Hugging Face Spaces (port 7860), Railway, Render, atau RunPod.
# Untuk hosting CPU gratis, torch CPU dipasang lebih dulu agar ukuran image jauh lebih kecil.

FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=7860 \
    BASELINE_WEIGHTS=/app/weights/E0_best.pt \
    IMPROVED_WEIGHTS=/app/weights/E3_best.pt \
    MODEL_NAME=yolo26n-seg

RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 libgl1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --upgrade pip \
    && pip install --extra-index-url https://download.pytorch.org/whl/cpu torch torchvision \
    && pip install -r requirements.txt

COPY server.py .
RUN mkdir -p /app/weights

# Opsional: salin bobot terlatih Anda ke ml-api/weights/ sebelum build image:
#   COPY weights/ /app/weights/

EXPOSE 7860
CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT:-7860}"]
