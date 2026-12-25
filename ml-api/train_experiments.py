"""
Pelatihan eksperimen berurutan RoadLens (E0–E3) memakai Ultralytics YOLO26n-seg.

Setiap eksperimen menyimpan ringkasan metrik asli ke `runs/experiments_summary.json`
yang dapat langsung diekspor ke `../public/data/metrics.json` lewat `export_metrics.py`.
"""

from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

from ultralytics import YOLO  # type: ignore

EXPERIMENTS = [
    {
        "id": "E0",
        "name": {"id": "Baseline YOLO26n-seg", "en": "Baseline YOLO26n-seg"},
        "detail": {"id": "Augmentasi bawaan, tanpa kurasi iluminasi", "en": "Default augmentation, no lighting curation"},
        "kwargs": {"hsv_h": 0.015, "hsv_s": 0.7, "hsv_v": 0.4, "degrees": 0.0, "mosaic": 1.0},
    },
    {
        "id": "E1",
        "name": {"id": "Kurasi cuaca cerah", "en": "Clear-weather curation"},
        "detail": {"id": "Dataset tersaring luminans/kilau/bayangan", "en": "Filtered by luminance, highlight and shadow"},
        "kwargs": {"hsv_h": 0.015, "hsv_s": 0.5, "hsv_v": 0.3, "degrees": 0.0, "mosaic": 1.0},
    },
    {
        "id": "E2",
        "name": {"id": "Augmentasi iluminasi", "en": "Illumination augmentation"},
        "detail": {"id": "E1 + variasi terang/kontras terarah", "en": "E1 + targeted brightness and contrast shifts"},
        "kwargs": {"hsv_h": 0.01, "hsv_s": 0.65, "hsv_v": 0.6, "degrees": 5.0, "mosaic": 1.0, "mixup": 0.1},
    },
    {
        "id": "E3",
        "name": {"id": "Modifikasi & fine-tune", "en": "Modified & fine-tuned"},
        "detail": {"id": "E2 + cosine LR & close_mosaic lebih awal", "en": "E2 + cosine LR and earlier mosaic close"},
        "kwargs": {
            "hsv_h": 0.01,
            "hsv_s": 0.65,
            "hsv_v": 0.6,
            "degrees": 5.0,
            "mosaic": 1.0,
            "mixup": 0.1,
            "cos_lr": True,
            "close_mosaic": 15,
        },
    },
]


def measure_params(model: YOLO) -> float:
    return round(sum(p.numel() for p in model.model.parameters()) / 1e6, 2)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True, type=str, help="Path ke dataset.yaml")
    ap.add_argument("--weights", default="yolo26n-seg.pt", type=str)
    ap.add_argument("--epochs", type=int, default=80)
    ap.add_argument("--imgsz", type=int, default=640)
    ap.add_argument("--batch", type=int, default=16)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--project", default="runs", type=str)
    ap.add_argument("--only", nargs="*", default=None, help="Contoh: --only E0 E2")
    args = ap.parse_args()

    out_rows = []
    selected = set(args.only) if args.only else None

    for exp in EXPERIMENTS:
        if selected and exp["id"] not in selected:
            continue
        print(f"\n=== Melatih {exp['id']}: {exp['name']['id']} ===")
        model = YOLO(args.weights)
        model.train(
            data=args.data,
            epochs=args.epochs,
            imgsz=args.imgsz,
            batch=args.batch,
            seed=args.seed,
            project=args.project,
            name=exp["id"],
            exist_ok=True,
            **exp["kwargs"],
        )

        t0 = time.perf_counter()
        metrics = model.val(data=args.data, imgsz=args.imgsz, split="test")
        val_ms = (time.perf_counter() - t0) * 1000.0
        speed = getattr(metrics, "speed", {}) or {}
        latency_ms = float(speed.get("preprocess", 0) + speed.get("inference", 0) + speed.get("postprocess", 0))
        seg = getattr(metrics, "seg", None)

        row = {
            "id": exp["id"],
            "name": exp["name"],
            "detail": exp["detail"],
            "map50": round(float(seg.map50), 4) if seg is not None else None,
            "map5095": round(float(seg.map), 4) if seg is not None else None,
            "precision": round(float(seg.mp), 4) if seg is not None else None,
            "recall": round(float(seg.mr), 4) if seg is not None else None,
            "miou": None,  # isi dari skrip evaluasi IoU mask biner/set emas bila dihitung terpisah
            "latency": round(latency_ms, 1) if latency_ms > 0 else round(val_ms, 1),
            "params": measure_params(model),
            "highlight": exp["id"] == "E3",
        }
        out_rows.append(row)

    summary_path = Path(args.project) / "experiments_summary.json"
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    summary_path.write_text(json.dumps(out_rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nRingkasan eksperimen tersimpan di {summary_path}")


if __name__ == "__main__":
    main()
