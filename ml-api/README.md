# RoadLens ML Pipeline & Server Inferensi (`ml-api/`)

Kerangka siap pakai untuk:
1. Menyaring subset **cuaca cerah** dari **RDD2022** (`filter_clear_weather.py`).
2. Mengubah kotak pembatas (bbox XML) menjadi **pseudo-mask YOLO-Seg** memakai SAM2 (`bbox_to_sam2_mask.py`).
3. Melatih **empat eksperimen berurutan** `E0`–`E3` (`train_experiments.py`) dengan YOLO26n-seg.
4. Mengekspor metrik nyata ke `../public/data/metrics.json` (`export_metrics.py`).
5. Menjalankan server **FastAPI `POST /segment`** (`server.py`) yang langsung cocok dengan proksi Next.js `src/app/api/segment/route.ts`.

## Prasyarat

- Python 3.10+
- GPU NVIDIA (disarankan — bisa memakai Google Colab / Kaggle / server kampus)

```bash
cd ml-api
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/Colab: source .venv/bin/activate
pip install -r requirements.txt
```

## Urutan kerja riset

### 1. Saring subset cuaca cerah (cermin protokol `src/lib/image.ts`)

```bash
python filter_clear_weather.py --input datasets/rdd2022_raw/images --out datasets/clear_manifest.csv
```

Ambang bawaan: `luminance >= 0.55`, `highlight <= 0.08`, `shadow <= 0.15` (dihitung dari kanal `V` HSV pada citra diperkecil ke lebar 96 px). Tinjau manual sampel hasil saring sebelum melatih.

### 2. Konversi bbox RDD2022 → mask YOLO-Seg (opsional dengan SAM2)

Lihat `bbox_to_sam2_mask.py`. Siapkan juga **set emas 150–300 citra** yang dikoreksi manual agar kualitas pseudo-mask dapat dilaporkan sebagai IoU.

### 3. Susun split & `dataset.yaml`

Bagi data berdasarkan **segmen jalan / video**, bukan acak per citra. Sesuaikan `path:` di `dataset.yaml`.

### 4. Latih eksperimen E0–E3

```bash
python train_experiments.py --data dataset.yaml --epochs 80 --imgsz 640
```

Varian yang dijalankan:
- `E0`: baseline YOLO26n-seg pada split standar
- `E1`: subset cuaca cerah hasil kurasi
- `E2`: E1 + augmentasi iluminasi (HSV/brightness/shadow)
- `E3`: E2 + penyetelan hyperparameter / resolusi

Hasil tiap eksperimen dicatat ke `runs/experiments_summary.json`.

### 5. Ekspor metrik ke situs

```bash
python export_metrics.py --input runs/experiments_summary.json --output ../public/data/metrics.json --images 12000
```

Jalankan `npm run build` ulang di root `D:\RoadLens` supaya halaman `/id/riset/hasil` dan `/id/riset/eksperimen` menampilkan angka final (tanpa angka fiktif).

### 6. Jalankan server FastAPI inferensi langsung

```bash
# Windows PowerShell
$env:BASELINE_WEIGHTS="runs/E0/weights/best.pt"
$env:IMPROVED_WEIGHTS="runs/E3/weights/best.pt"
uvicorn server:app --host 0.0.0.0 --port 8000
```

Uji cepat:
- `GET http://127.0.0.1:8000/health`
- Set `MODEL_ENDPOINT=http://127.0.0.1:8000/segment` (atau URL HTTPS publik) pada server Next.js.

## Catatan kejujuran data

- Skrip di folder ini **tidak mengarang angka**. `public/data/metrics.json` hanya berubah ke `"status": "final"` setelah Anda menjalankan pelatihan nyata dan mengekspornya lewat `export_metrics.py`.
- Jangan lupa mengganti `AUTHORITY_EMAIL` di `src/lib/site.ts` dengan surel resmi pengelola jalan / Dinas PUPR setempat sebelum pameran.
