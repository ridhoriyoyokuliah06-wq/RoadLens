# Panduan Deploy Server AI RoadLens (`ml-api/`) & Sambungkan ke Vercel

Situs Next.js sudah live di **https://road-lens-six.vercel.app**. Server AI (`server.py`) dijalankan terpisah karena `ultralytics` + `torch` terlalu besar untuk fungsi serverless Vercel.

## Opsi A — Hugging Face Spaces (Gratis, 16 GB RAM CPU, Paling Mudah)

1. Daftar/login di **https://huggingface.co/new-space**.
2. Isi:
   - **Space name**: `roadlens-api`
   - **SDK**: **Docker** → pilih **Blank**
   - **Visibility**: **Public** (atau Private + pakai `ROADLENS_API_KEY`)
3. Unggah 3 file ini dari folder `ml-api/`:
   - `Dockerfile`
   - `requirements.txt`
   - `server.py`
4. Setelah model selesai dilatih (`.pt`), buat folder `weights/` di Space lalu unggah:
   - `weights/E0_best.pt`
   - `weights/E3_best.pt`
   *(Jangan lupa aktifkan baris `# COPY weights/ /app/weights/` di `Dockerfile`.)*
5. Tunggu build selesai (±3–5 menit). Alamat publik Space Anda berbentuk:
   `https://<username>-roadlens-api.hf.space`
6. Cek di browser: `https://<username>-roadlens-api.hf.space/health` → pastikan `"ok": true` dan `"improved_ready": true`.

## Opsi B — Railway / Render / RunPod

1. Sambungkan repo GitHub **`ridhoriyoyokuliah06-wq/RoadLens`**.
2. Set **Root Directory** = `ml-api` (otomatis mendeteksi `Dockerfile`).
3. Tambahkan environment variables opsional:
   - `BASELINE_WEIGHTS=/app/weights/E0_best.pt`
   - `IMPROVED_WEIGHTS=/app/weights/E3_best.pt`
   - `ROADLENS_API_KEY=<kunci-acak-rahasia>` *(disarankan agar endpoint tidak disalahgunakan)*

## Menyambungkan ke Vercel (`https://road-lens-six.vercel.app`)

1. Buka **Vercel Dashboard → Project `RoadLens` → Settings → Environment Variables**.
2. Tambahkan variabel:
   - `MODEL_ENDPOINT` = `https://<url-server-ai>/segment`
   - `MODEL_API_KEY` = *(isi nilai yang sama dengan `ROADLENS_API_KEY`, hanya jika dipasang di server AI)*
3. Klik **Deployments → Redeploy** agar `/id/demo` membaca env terbaru.
4. Uji: buka **https://road-lens-six.vercel.app/id/demo**, unggah foto jalan → chip otomatis berubah dari **`CONTOH`** menjadi **`LIVE`**!

## Pengamanan penting

- Jangan pernah commit file `.env*` atau menulis `ROADLENS_API_KEY` di kode klien.
- `MODEL_API_KEY` hanya dikirim dari proksi server Next.js (`src/app/api/segment/route.ts`) lewat header `X-API-Key`.
- Selama bobot `E0_best.pt` / `E3_best.pt` belum terpasang di server AI, `/segment` jujur mengembalikan `503 weights_not_found`.
