# RoadLens ML Pipeline & Server Inferensi (`ml-api/`) — PDD2026

Kerangka siap pakai untuk dataset **PDD2026** (*Pavement Deformation Dataset 2026*, Mendeley Data DOI `10.17632/fgtjn9kjkd`):
- **6.332 citra RGB `1024×1024`** dari Provinsi Lampung, Indonesia (split bawaan: **4.450 train / 1.282 val / 600 test**)
- **Sudah beranotasi poligon pixel-level YOLO-Seg** — **tidak perlu SAM2**
- **5 kelas resmi**: `0: Depression (DEP)`, `1: Rutting (RUT)`, `2: Upheaval (UPH)`, `3: Pothole (POT)`, `4: Patching (PAT)`

## Cara tercepat: Google Colab (GPU T4)

Laptop tanpa GPU NVIDIA tidak disarankan melatih 6.332 citra `1024×1024`. Gunakan notebook siap jalan:

1. Unggah `PDD Dataset.zip` (atau arsip luar `PDD2026 A Pixel-Level Annotated Dataset for Road P.zip`) ke **Google Drive** (mis. `MyDrive/RoadLens/`).
2. Buka Google Colab → **File → Upload notebook** → pilih [`train_pdd2026_colab.ipynb`](./train_pdd2026_colab.ipynb).
3. Aktifkan GPU: **Runtime → Change runtime type → T4 GPU**.
4. Klik **Run all** — notebook otomatis:
   - Mengekstrak dataset (mendukung zip bersarang maupun langsung)
   - Memeriksa `data.yaml`, jumlah file, dan kondisi pencahayaan (protokol cuaca cerah)
   - Melatih eksperimen `E0`–`E3` memakai `yolo26n-seg.pt`
   - Mengevaluasi di set `test` dan mengekspor `metrics.json` asli
   - Mengemas `E0_best.pt`, `E3_best.pt`, `metrics.json`, dan `clear_manifest.csv` untuk diunduh

## Pemakaian lokal / server GPU

```bash
cd ml-api
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux: source .venv/bin/activate
pip install -r requirements.txt
```

1. **Audit kondisi cahaya** (opsional):
   ```bash
   python filter_clear_weather.py --input datasets/pdd2026/images --out datasets/clear_manifest.csv
   ```
2. **Latih eksperimen E0–E3**:
   ```bash
   python train_experiments.py --data dataset.yaml --epochs 80 --imgsz 640
   ```
3. **Ekspor metrik nyata ke situs**:
   ```bash
   python export_metrics.py --input runs/experiments_summary.json --output ../public/data/metrics.json --images 6332
   ```
   Lalu di root proyek jalankan `npm run build` ulang agar `/id/riset/hasil` dan `/id/riset/eksperimen` menampilkan angka asli.
4. **Jalankan server inferensi FastAPI**:
   ```powershell
   $env:BASELINE_WEIGHTS="runs/E0/weights/best.pt"
   $env:IMPROVED_WEIGHTS="runs/E3/weights/best.pt"
   uvicorn server:app --host 0.0.0.0 --port 8000
   ```
   Lalu set `MODEL_ENDPOINT=http://127.0.0.1:8000/segment` (atau URL HTTPS publik) pada server Next.js.

## Catatan berkas lama
`bbox_to_sam2_mask.py` hanya disimpan sebagai arsip opsional bila suatu saat Anda ingin mengonversi dataset eksternal berformat kotak (XML Pascal VOC). Untuk **PDD2026**, berkas tersebut **tidak digunakan** karena PDD2026 sudah beranotasi poligon pixel-level.
