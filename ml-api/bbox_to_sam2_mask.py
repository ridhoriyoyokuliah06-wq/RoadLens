"""
Templat konversi anotasi kotak (XML Pascal VOC RDD2022) menjadi poligon YOLO-Seg memakai SAM2.

Catatan:
- Pasang SAM2 terpisah di lingkungan GPU Anda: `pip install segment-anything-2` (atau repo resmi facebookresearch/sam2).
- Gunakan set emas 150–300 citra hasil koreksi manual untuk mengukur IoU pseudo-mask sebelum melatih.
"""

from __future__ import annotations

import argparse
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2
import numpy as np

CLASS_TO_ID = {"D00": 0, "D10": 1, "D20": 2, "D40": 3}


def parse_voc_boxes(xml_path: Path) -> list[tuple[int, list[float]]]:
    tree = ET.parse(xml_path)
    root = tree.getroot()
    out: list[tuple[int, list[float]]] = []
    for obj in root.findall("object"):
        name = (obj.findtext("name") or "").strip()
        if name not in CLASS_TO_ID:
            continue
        bb = obj.find("bndbox")
        if bb is None:
            continue
        box = [
            float(bb.findtext("xmin") or 0),
            float(bb.findtext("ymin") or 0),
            float(bb.findtext("xmax") or 0),
            float(bb.findtext("ymax") or 0),
        ]
        out.append((CLASS_TO_ID[name], box))
    return out


def mask_to_polygon(mask: np.ndarray, width: int, height: int, eps_ratio: float = 0.004) -> list[tuple[float, float]] | None:
    u8 = (mask.astype(np.uint8) * 255)
    contours, _ = cv2.findContours(u8, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None
    largest = max(contours, key=cv2.contourArea)
    if cv2.contourArea(largest) < 20:
        return None
    peri = cv2.arcLength(largest, True)
    approx = cv2.approxPolyDP(largest, eps_ratio * peri, True)
    if len(approx) < 3:
        return None
    return [(float(p[0][0]) / width, float(p[0][1]) / height) for p in approx]


def box_fallback_polygon(box: list[float], width: int, height: int) -> list[tuple[float, float]]:
    x1, y1, x2, y2 = box
    return [
        (max(0.0, min(1.0, x1 / width)), max(0.0, min(1.0, y1 / height))),
        (max(0.0, min(1.0, x2 / width)), max(0.0, min(1.0, y1 / height))),
        (max(0.0, min(1.0, x2 / width)), max(0.0, min(1.0, y2 / height))),
        (max(0.0, min(1.0, x1 / width)), max(0.0, min(1.0, y2 / height))),
    ]


def write_yolo_seg_label(out_txt: Path, records: list[tuple[int, list[tuple[float, float]]]]) -> None:
    out_txt.parent.mkdir(parents=True, exist_ok=True)
    lines = []
    for cls_id, pts in records:
        coords = " ".join(f"{x:.6f} {y:.6f}" for x, y in pts)
        lines.append(f"{cls_id} {coords}")
    out_txt.write_text("\n".join(lines) + ("\n" if lines else ""), encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description="Konversi XML RDD2022 menjadi label poligon YOLO-Seg.")
    ap.add_argument("--images", required=True, type=Path)
    ap.add_argument("--annotations", required=True, type=Path)
    ap.add_argument("--out-labels", required=True, type=Path)
    ap.add_argument("--use-sam2", action="store_true", help="Aktifkan prediksi mask SAM2 (memerlukan GPU + checkpoint).")
    ap.add_argument("--sam2-cfg", type=str, default="sam2_hiera_s.yaml")
    ap.add_argument("--sam2-ckpt", type=str, default="sam2_hiera_small.pt")
    args = ap.parse_args()

    predictor = None
    if args.use_sam2:
        from sam2.build_sam import build_sam2  # type: ignore
        from sam2.sam2_image_predictor import SAM2ImagePredictor  # type: ignore

        predictor = SAM2ImagePredictor(build_sam2(args.sam2_cfg, args.sam2_ckpt))

    count = 0
    for xml_path in sorted(args.annotations.glob("*.xml")):
        img_path = args.images / f"{xml_path.stem}.jpg"
        if not img_path.exists():
            continue
        img = cv2.imread(str(img_path))
        if img is None:
            continue
        h, w = img.shape[:2]
        boxes = parse_voc_boxes(xml_path)
        records: list[tuple[int, list[tuple[float, float]]]] = []

        if predictor is not None and boxes:
            predictor.set_image(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))

        for cls_id, box in boxes:
            pts = None
            if predictor is not None:
                masks, scores, _ = predictor.predict(box=np.array(box), multimask_output=True)
                best = masks[int(np.argmax(scores))]
                pts = mask_to_polygon(best, w, h)
            if pts is None:
                pts = box_fallback_polygon(box, w, h)
            records.append((cls_id, pts))

        write_yolo_seg_label(args.out_labels / f"{xml_path.stem}.txt", records)
        count += 1

    print(f"Selesai menulis {count} berkas label YOLO-Seg ke {args.out_labels}")


if __name__ == "__main__":
    main()
