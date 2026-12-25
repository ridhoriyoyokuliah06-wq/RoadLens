"""
Server inferensi FastAPI untuk RoadLens (`POST /segment`).

Kontrak jawaban cocok dengan `src/app/api/segment/route.ts` dan `src/lib/validate.ts`:
  {
    "image": "upload.jpg",
    "width": 1600,
    "height": 1200,
    "instances": [{ "id", "cls", "conf", "areaRatio", "bbox", "shape", "severity" }],
    "meta": { "model", "variant", "ms", "source": "live", "light": { ... } }
  }

Jalankan:
  uvicorn server:app --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import hmac
import io
import os
import time
from typing import Literal

import numpy as np
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from PIL import Image
from ultralytics import YOLO  # type: ignore

# Skema 5 kelas resmi PDD2026 (urutan ID 0..4 wajib cocok dengan data.yaml)
CLASS_NAMES = {0: "DEP", 1: "RUT", 2: "UPH", 3: "POT", 4: "PAT"}
CLASS_WEIGHT = {"DEP": 1.2, "RUT": 1.0, "UPH": 1.3, "POT": 1.6, "PAT": 0.8}

BASELINE_WEIGHTS = os.getenv("BASELINE_WEIGHTS", "runs/E0/weights/best.pt")
IMPROVED_WEIGHTS = os.getenv("IMPROVED_WEIGHTS", "runs/E3/weights/best.pt")
MODEL_NAME = os.getenv("MODEL_NAME", "yolo26n-seg")
API_KEY = os.getenv("ROADLENS_API_KEY", "").strip()

app = FastAPI(title="RoadLens Inference API", version="0.1.0")
_MODELS: dict[str, YOLO] = {}


def check_api_key(x_api_key: str | None) -> None:
    if not API_KEY:
        return
    if not x_api_key or not hmac.compare_digest(x_api_key, API_KEY):
        raise HTTPException(status_code=401, detail="invalid_api_key")


def get_model(variant: Literal["baseline", "improved"]) -> YOLO:
    if variant not in _MODELS:
        weights = BASELINE_WEIGHTS if variant == "baseline" else IMPROVED_WEIGHTS
        if not os.path.exists(weights):
            raise HTTPException(status_code=503, detail=f"weights_not_found:{weights}")
        _MODELS[variant] = YOLO(weights)
    return _MODELS[variant]


def read_light(img: Image.Image) -> dict[str, float | str]:
    w, h = img.size
    nh = max(1, round(96 * h / max(1, w)))
    arr = np.asarray(img.resize((96, nh), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
    v = arr.max(axis=2)
    lum = float(v.mean())
    hi = float((v >= 0.95).mean())
    sh = float((v <= 0.20).mean())
    return {
        "luminance": round(lum, 4),
        "highlight": round(hi, 4),
        "shadow": round(sh, 4),
        "verdict": "pass" if (lum >= 0.55 and hi <= 0.08 and sh <= 0.15) else "warn",
    }


def compute_severity(cls: str, area_ratio: float) -> str:
    score = area_ratio * CLASS_WEIGHT.get(cls, 1.0)
    if score >= 0.04 or (cls == "POT" and area_ratio >= 0.015):
        return "high"
    if score >= 0.012:
        return "mid"
    return "low"


def polygon_area_norm(pts: list[list[float]]) -> float:
    if len(pts) < 3:
        return 0.0
    s = 0.0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return min(1.0, abs(s) * 0.5)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "service": "RoadLens Inference API",
        "health": "/health",
        "segment": "POST /segment",
    }


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "ok": True,
        "model": MODEL_NAME,
        "baseline_ready": os.path.exists(BASELINE_WEIGHTS),
        "improved_ready": os.path.exists(IMPROVED_WEIGHTS),
        "auth_required": bool(API_KEY),
    }


@app.post("/segment")
async def segment(
    image: UploadFile = File(...),
    model: str = Form("improved"),
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
) -> dict[str, object]:
    check_api_key(x_api_key)
    variant: Literal["baseline", "improved"] = "baseline" if model == "baseline" else "improved"
    raw = await image.read()
    try:
        pil_img = Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="invalid_image")

    w, h = pil_img.size
    light = read_light(pil_img)
    yolo = get_model(variant)

    t0 = time.perf_counter()
    results = yolo.predict(source=pil_img, verbose=False, conf=0.25)
    ms = round((time.perf_counter() - t0) * 1000.0)

    instances: list[dict[str, object]] = []
    if results:
        res = results[0]
        boxes = res.boxes
        masks = res.masks
        if boxes is not None:
            for i in range(len(boxes)):
                cls_id = int(boxes.cls[i].item())
                cls = CLASS_NAMES.get(cls_id)
                if not cls:
                    continue
                conf = float(boxes.conf[i].item())
                x1, y1, x2, y2 = [float(v) for v in boxes.xyxyn[i].tolist()]
                bbox = [
                    round(max(0.0, min(1.0, x1)), 4),
                    round(max(0.0, min(1.0, y1)), 4),
                    round(max(0.0, min(1.0, x2 - x1)), 4),
                    round(max(0.0, min(1.0, y2 - y1)), 4),
                ]

                pts: list[list[float]] = []
                if masks is not None and masks.xyn is not None and i < len(masks.xyn):
                    arr_pts = masks.xyn[i]
                    step = max(1, len(arr_pts) // 64)
                    pts = [[round(float(px), 4), round(float(py), 4)] for px, py in arr_pts[::step]]

                if len(pts) < 3:
                    bx, by, bw, bh = bbox
                    pts = [[bx, by], [round(bx + bw, 4), by], [round(bx + bw, 4), round(by + bh, 4)], [bx, round(by + bh, 4)]]

                area_ratio = round(polygon_area_norm(pts), 4)
                instances.append(
                    {
                        "id": f"d{i + 1}",
                        "cls": cls,
                        "conf": round(conf, 4),
                        "areaRatio": area_ratio,
                        "bbox": bbox,
                        "shape": {"kind": "polygon", "points": pts},
                        "severity": compute_severity(cls, area_ratio),
                    }
                )

    return {
        "image": image.filename or "upload.jpg",
        "width": w,
        "height": h,
        "instances": instances,
        "meta": {
            "model": MODEL_NAME,
            "variant": variant,
            "ms": ms,
            "source": "live",
            "light": light,
        },
    }
