"""
Ekspor hasil eksperimen nyata (`runs/experiments_summary.json`) ke `public/data/metrics.json`.
Menjaga skema tetap persis sama dengan `MetricsFile` di `src/lib/types.ts`.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, type=Path, help="Path ke experiments_summary.json")
    ap.add_argument("--output", default=Path("../public/data/metrics.json"), type=Path)
    ap.add_argument("--images", type=int, default=None, help="Jumlah citra akhir dataset hasil kurasi")
    ap.add_argument("--note-id", default="Hasil evaluasi nyata dari pelatihan YOLO26n-seg.", type=str)
    ap.add_argument("--note-en", default="Real evaluation results from YOLO26n-seg training.", type=str)
    args = ap.parse_args()

    rows = json.loads(args.input.read_text(encoding="utf-8"))
    if not isinstance(rows, list) or not rows:
        raise SystemExit("Berkas input harus berupa array eksperimen yang tidak kosong.")

    valid_map = [r for r in rows if isinstance(r.get("map50"), (int, float))]
    best_row = max(valid_map, key=lambda r: r["map50"]) if valid_map else rows[-1]

    for r in rows:
        r["highlight"] = r.get("id") == best_row.get("id")
        r["best"] = "map50" if r.get("id") == best_row.get("id") else None

    payload = {
        "status": "final",
        "updated": dt.date.today().isoformat(),
        "note": {"id": args.note_id, "en": args.note_en},
        "headline": {
            "map50": best_row.get("map50"),
            "miou": best_row.get("miou"),
            "latency": best_row.get("latency"),
            "images": args.images,
        },
        "experiments": rows,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"metrics.json diperbarui -> {args.output} (best: {best_row.get('id')}, mAP50={best_row.get('map50')})")


if __name__ == "__main__":
    main()
