"""
Penyaring subset cuaca cerah untuk dataset PDD2026.

Rumus dan ambang mencerminkan pemeriksaan cahaya di peramban (`src/lib/image.ts`):
- Citra diperkecil ke lebar 96 px (menjaga rasio aspek)
- Nilai terang V = max(R, G, B) / 255
- Lolos bila: luminans >= 0.55, rasio kilau (V >= 0.95) <= 0.08, rasio bayangan (V <= 0.20) <= 0.15
"""

from __future__ import annotations

import argparse
import csv
from pathlib import Path
from typing import Iterator

import numpy as np
from PIL import Image

EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def iter_images(root: Path) -> Iterator[Path]:
    for p in sorted(root.rglob("*")):
        if p.is_file() and p.suffix.lower() in EXTS:
            yield p


def analyse_light(
    img_path: Path,
    lum_min: float = 0.55,
    hi_max: float = 0.08,
    sh_max: float = 0.15,
) -> dict[str, float | str]:
    with Image.open(img_path) as im:
        rgb = im.convert("RGB")
        w, h = rgb.size
        nh = max(1, round(96 * h / max(1, w)))
        small = rgb.resize((96, nh), Image.Resampling.BILINEAR)
        arr = np.asarray(small, dtype=np.float32) / 255.0

    v = arr.max(axis=2)
    luminance = float(v.mean())
    highlight = float((v >= 0.95).mean())
    shadow = float((v <= 0.20).mean())
    verdict = "pass" if (luminance >= lum_min and highlight <= hi_max and shadow <= sh_max) else "warn"

    return {
        "luminance": round(luminance, 4),
        "highlight": round(highlight, 4),
        "shadow": round(shadow, 4),
        "verdict": verdict,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Saring foto cuaca cerah sesuai protokol RoadLens.")
    ap.add_argument("--input", required=True, type=Path, help="Folder citra PDD2026 (train/val/test)")
    ap.add_argument("--out", required=True, type=Path, help="Berkas CSV manifest keluaran")
    ap.add_argument("--lum-min", type=float, default=0.55)
    ap.add_argument("--hi-max", type=float, default=0.08)
    ap.add_argument("--sh-max", type=float, default=0.15)
    args = ap.parse_args()

    args.out.parent.mkdir(parents=True, exist_ok=True)
    total = 0
    passed = 0

    with args.out.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["file", "luminance", "highlight", "shadow", "verdict"])
        writer.writeheader()
        for img_path in iter_images(args.input):
            total += 1
            try:
                stats = analyse_light(img_path, args.lum_min, args.hi_max, args.sh_max)
            except Exception as exc:  # pragma: no cover - berkas rusak dilewati
                print(f"[LEWAT] {img_path}: {exc}")
                continue
            if stats["verdict"] == "pass":
                passed += 1
            writer.writerow({"file": str(img_path), **stats})

    pct = (passed / total * 100.0) if total else 0.0
    print(f"Selesai: {passed}/{total} citra lolos cuaca cerah ({pct:.1f}%). Manifest: {args.out}")


if __name__ == "__main__":
    main()
