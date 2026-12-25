# RoadLens

Situs web dwibahasa (Indonesia / English) untuk tugas akhir Pengolahan Citra Digital: **deteksi dan segmentasi kerusakan jalan dari foto kondisi cuaca cerah** dengan YOLO-Seg. Situs ini dipamerkan di EXPO dan terdiri dari tiga bagian:

- **Halaman utama** (`/{id|en}`) — penjelasan singkat konsep, contoh interaktif, empat langkah kerja, ringkasan angka, dan ajakan mencoba.
- **Ruang kerja detektor** (`/{id|en}/demo`) — unggah/ambil foto kamera, baca lokasi GPS (EXIF/browser), lihat mask, kelas, kotak, kekuatan model, perbandingan model dasar vs modifikasi, simpan laporan ke riwayat (`localStorage`), kirim tiket laporan ke `/{id|en}/laporan`, unduh PNG/JSON, cetak laporan 1 halaman A4.
- **Daftar laporan** (`/{id|en}/laporan`) — tiket laporan tersimpan lokal di `data/reports.json` (`GET/POST /api/reports`, `GET/PATCH/DELETE /api/reports/[id]`), filter & ubah status (`Baru → Diverifikasi → Dikerjakan → Selesai`), tautan peta OpenStreetMap/Google Maps, dan draf siap kirim (`mailto:` / WhatsApp / salin).
- **Pipeline ML & FastAPI** (`ml-api/`) — skrip kurasi cuaca cerah, templat SAM2, pelatihan eksperimen E0–E3, ekspor `metrics.json`, dan server FastAPI `POST /segment`.
- **Riset** (`/{id|en}/riset` + `dataset`, `metode`, `eksperimen`, `hasil`, `batasan`) dan **Tentang** (`/{id|en}/tentang`) — rencana dan dokumentasi penelitian.

## Status data (penting)

Situs ini **tidak pernah menampilkan angka palsu**:

| Bagian | Sumber | Kondisi sekarang |
| --- | --- | --- |
| Hasil 3 foto contoh di demo & galeri | `src/lib/samples.ts` | Selalu diberi label **CONTOH** |
| Papan skor & metrik di halaman Hasil, Eksperimen, ringkasan | `public/data/metrics.json` | `status: "pending"`, nilai `null` ditampilkan sebagai `—` |
| Inferensi foto unggahan | `MODEL_ENDPOINT` (lihat di bawah) | Belum diisi → analisis cahaya tetap jalan di peramban, lalu muncul pemberitahuan "Model belum terhubung" |

Begitu endpoint model diisi, seluruh situs otomatis beralih ke inferensi langsung (`LIVE`). Begitu `metrics.json` diisi dan `status` diubah ke `"final"`, halaman riset langsung menampilkan angkanya.

## Menjalankan

Kebutuhan: Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev        # http://localhost:3000 → dialihkan ke /id
npm run build      # build produksi
npm run start      # menjalankan hasil build
npm run typecheck  # TypeScript tanpa emit
npm run smoke      # uji asap rute, redirect, SEO, 404, header, dan /api/segment (saat server aktif)
npm run mock       # server inferensi tiruan lokal di http://127.0.0.1:8787/segment
```

Rute pendek yang dialihkan oleh `next.config.ts`: `/` → `/id`, `/demo` → `/id/demo`, `/riset` dan `/riset/*` → `/id/riset` dan `/id/riset/*`, `/tentang` → `/id/tentang`.

## Teknologi

- Next.js 16.5 (App Router) + React 19 + TypeScript 5.9.
- CSS murni di `src/app/` (`globals.css`, `landing.css`, `demo.css`, `research.css`) — tanpa Tailwind, tanpa pustaka animasi. Animasi masuk memakai `IntersectionObserver` + `MutationObserver` di `src/components/reveal-observer.tsx`.
- i18n buatan sendiri: rute `src/app/[locale]/...` + kamus di `src/i18n/`.
- Font `next/font/google`: Libre Franklin (display) dan Source Serif 4 (teks).
- Dependensi runtime hanya `next`, `react`, `react-dom`.

## Struktur folder

```
public/
  data/metrics.json        angka evaluasi (diisi setelah pelatihan)
  img/                     foto Wikimedia Commons + credits.json
src/
  app/
    [locale]/
      page.tsx             halaman utama
      demo/page.tsx        ruang kerja
      riset/               hub + dataset, metode, eksperimen, hasil, batasan
      tentang/page.tsx
    api/segment/route.ts   proksi inferensi
    globals.css, landing.css, demo.css, research.css
  components/
    workspace.tsx          seluruh logika ruang kerja detektor
    closing-cta.tsx        ajakan di akhir halaman utama (file dioper ke demo lewat sessionStorage)
    photo-gallery.tsx, mask-layer.tsx, showcase-panel.tsx, ...
  i18n/
    dict.ts                teks umum: navigasi, halaman utama, demo, tentang
    research.ts            teks halaman riset
    galleries.ts           judul & keterangan galeri foto
  lib/
    types.ts               tipe bersama (DetectionResult, MetricsFile, ...)
    samples.ts             foto contoh + hasil CONTOH tersimpan
    image.ts               kompresi di peramban + analisis cahaya klien
    metrics.ts             pembaca metrics.json (format angka, tanda —)
    model.ts               MODEL_ENDPOINT / IS_LIVE
    ui.ts                  filter instance, varian model, label keparahan, ringkasan
    site.ts, photos.ts
```

## Mengisi hasil evaluasi (`public/data/metrics.json`)

1. Isi `status` menjadi `"final"` dan `updated` dengan tanggal (mis. `"2026-08-14"`).
2. Isi `headline`: `map50`, `miou`, `latency` (ms per citra), `images` (jumlah citra).
3. Isi tiap baris `experiments` (`E0`–`E3` atau tambah sesuai kebutuhan): `map50`, `map5095`, `precision`, `recall`, `miou`, `latency`, `params`. Nilai yang belum ada biarkan `null` → tampil `—`.
4. Opsional: tandai baris terbaik dengan `"highlight": true`.

Skrip `src/lib/metrics.ts` membaca berkas ini saat build, jadi jalankan `npm run build` ulang setelah mengubahnya. Pemeriksaan tipe lengkap ada di `src/lib/types.ts` (`MetricsFile`, `ExperimentRow`).

## Menghubungkan model (inferensi langsung)

Isi salah satu variabel lingkungan:

- `MODEL_ENDPOINT` — dibaca di server oleh `POST /api/segment` (disarankan; tidak perlu membongkar URL ke peramban).
- `NEXT_PUBLIC_MODEL_ENDPOINT` — dibaca di klien **saat build** (disisipkan ke bundel; perlu `npm run build` ulang bila berubah).

Contoh `.env.local`:

```env
MODEL_ENDPOINT=https://gpu-roadlens.example.com/segment
```

### Alur

```
peramban → POST /api/segment (multipart: image, model) → MODEL_ENDPOINT → JSON DetectionResult
```

- Peramban sudah memperkecil foto (sisi terpanjang 1600 px, JPEG) dan menjalankan analisis cahaya sebelum dikirim.
- `POST /api/segment` meneruskan `image` (sebagai `image.jpg`) dan `model` (`"baseline"` atau `"improved"`). Batas ukuran 12 MB di proksi; Vercel membatasi badan permintaan ±4,5 MB dan durasi fungsi 60 detik (`maxDuration = 60`), jadi server GPU harus menjawab di bawah ±55 detik.
- Tanpa `MODEL_ENDPOINT`, `/api/segment` menjawab `503 { "error": "not_configured" }` dan demo menampilkan pemberitahuan "Model belum terhubung" (jujur, tanpa hasil karangan).

### Menguji mode LIVE tanpa server GPU (`scripts/mock-inference.mjs`)

Untuk membuktikan alur unggah → `/api/segment` → hasil `LIVE` bekerja secara lokal:

```powershell
# Terminal 1: server inferensi tiruan
npm run mock

# Terminal 2: jalankan situs dengan MODEL_ENDPOINT mengarah ke mock
$env:MODEL_ENDPOINT="http://127.0.0.1:8787/segment"
npm run build
npm run start
```

Buka `http://localhost:3000/id/demo`: chip pada panel kanan berubah menjadi **`LIVE`**, unggahan foto memanggil `/api/segment`, mask & tabel terisi, dan unduh PNG/JSON memuat hasil dari endpoint tiruan. Matikan terminal 1 lalu unggah ulang untuk memastikan pesan error jaringan tampil bersih tanpa crash.

### Kontrak jawaban server GPU

Server harus mengembalikan JSON dengan bentuk `DetectionResult` (`src/lib/types.ts`):

```json
{
  "image": "upload.jpg",
  "width": 1600,
  "height": 1200,
  "instances": [
    {
      "id": "d1",
      "cls": "D40",
      "conf": 0.93,
      "areaRatio": 0.021,
      "bbox": [0.29, 0.38, 0.29, 0.19],
      "shape": { "kind": "polygon", "points": [[0.42, 0.44], [0.51, 0.45], [0.48, 0.55]] },
      "severity": "high"
    },
    {
      "id": "d2",
      "cls": "D10",
      "conf": 0.79,
      "areaRatio": 0.004,
      "bbox": [0.1, 0.2, 0.05, 0.4],
      "shape": { "kind": "stroke", "points": [[0.12, 0.22], [0.13, 0.4], [0.14, 0.58]], "width": 0.012 },
      "severity": "low"
    }
  ],
  "meta": {
    "model": "YOLO26n-seg",
    "variant": "improved",
    "ms": 41,
    "source": "live",
    "light": { "luminance": 0.74, "highlight": 0.061, "shadow": 0.184, "verdict": "pass" }
  }
}
```

Catatan bentuk:

- `cls`: `D00` (retak memanjang), `D10` (retak melintang), `D20` (retak buaya), `D40` (lubang).
- `bbox`: `[x, y, w, h]` ternormalisasi 0–1 terhadap lebar/tinggi gambar.
- `shape.kind`: `"polygon"` (poligon tertutup, minimal 3 titik) atau `"stroke"` (garis retak: `points` + `width` dalam fraksi lebar gambar).
- `areaRatio`: porsi luas gambar yang tertutup mask (0–1).
- `severity`: `"low" | "mid" | "high"` — boleh dihitung di server atau dibiarkan sesuai contoh.

Contoh kerangka server (FastAPI) di mesin GPU:

```python
from fastapi import FastAPI, File, Form, UploadFile

app = FastAPI()

@app.post("/segment")
async def segment(image: UploadFile = File(...), model: str = Form("improved")):
    # ... jalankan YOLO-Seg (ultralytics), ubah hasil ke format DetectionResult ...
    return {"image": image.filename, "width": w, "height": h, "instances": instances, "meta": meta}
```

Vercel tanpa GPU tidak bisa menjalankan `ultralytics`/`torch` secara andal (batas ukuran dan waktu), jadi inferensi harus berada di server GPU terpisah (mis. RunPod, Vast.ai, atau server kampus) yang dapat diakses lewat HTTPS publik.

## Mengganti konten placeholder

- **Identitas & URL** — `src/lib/site.ts` (`SITE_NAME`, `CONTACT_EMAIL`, `SITE_URL`, `OWNER_PLACEHOLDER`).
- **Identitas penulis di halaman** — `src/i18n/dict.ts` pada `landing.letter.sign` dan `landing.letter.role` (kedua bahasa), inisial avatar `RL` di `src/app/[locale]/page.tsx`, serta teks aside "Identitas" di `src/app/[locale]/tentang/page.tsx`.
- **Teks lain** — semua teks dwibahasa ada di `src/i18n/dict.ts`, `src/i18n/research.ts`, `src/i18n/galleries.ts`. Kunci `id` dan `en` harus sama-sama diubah.
- **Tanggal/deadline EXPO, nama kampus, atau catatan pembimbing** — belum tertulis di situs; tambahkan di kamus bila perlu.

## Checklist EXPO (Januari 2027)

1. **Mode luring (tanpa internet)**: 3 sampel di `/{id|en}/demo` beserta seluruh halaman riset tetap bekerja offline setelah di-build & dijalankan lokal (`npm run build && npm run start`). Font Google sudah diunduh saat `next build`.
2. **Cadangan jaringan**: siapkan hotspot ponsel cadangan bila memakai deploy Vercel atau server GPU eksternal.
3. **Isi environment**:
   - Mode pameran jujur tanpa model: biarkan `MODEL_ENDPOINT` kosong (chip `CONTOH`, `/api/segment` → `503`).
   - Mode inferensi langsung: set `MODEL_ENDPOINT=https://<gpu-host>/segment` di Vercel atau `.env.local` (jangan commit `.env*`).
4. **Uji cepat sebelum pameran**:
   - `npm run typecheck` → exit 0
   - `npm run build` → exit 0
   - `npm run start` lalu di terminal lain `npm run smoke` → semua lolos
   - Uji mode LIVE lokal dengan `npm run mock` (lihat bagian di atas)
   - Uji cetak laporan dari `/id/demo` → tombol **Cetak laporan** menghasilkan PDF bersih (panggung + ringkasan + tabel hasil)
   - Uji di ponsel 390 px: buka & tutup tombol **Menu** (ketuk / `Esc` / klik di luar)
5. **Deploy ke Vercel**: dorong ke GitHub → impor di Vercel → isi `MODEL_ENDPOINT` bila model sudah siap → jalankan ulang `$env:BASE_URL="https://<domain>"; npm run smoke`.

## Deploy ke Vercel

1. Dorong repositori ke GitHub, lalu impor ke Vercel (framework terdeteksi otomatis: Next.js).
2. Tambahkan variabel lingkungan di Project Settings → Environment Variables: `MODEL_ENDPOINT` (dan opsional `NEXT_PUBLIC_MODEL_ENDPOINT`).
3. Deploy. Pastikan server GPU dapat dijangkau publik lewat HTTPS; bila memakai kunci, letakkan di header yang ditambahkan oleh proksi (jangan pernah di klien).
4. Uji: buka `/{locale}/demo`, unggah foto, pastikan chip berubah dari `CONTOH` menjadi `LIVE` dan hasil muncul.

## Dataset, foto, dan lisensi

- Rencana dataset: **RDD2022** (47.420 citra, 6 negara — Jepang, India, Ceko, Norwegia, Amerika Serikat, Tiongkok; hanya kotak pembatas; tidak ada citra Indonesia). Rincian kurasi dan protokol ada di halaman `/{locale}/riset/dataset`. Set uji lapangan Indonesia (150–300 citra) direncanakan **dikumpulkan dari foto berlisensi terbuka yang sudah tersedia di internet** (mis. Wikimedia Commons dan arsip sejenis), bukan diambil sendiri; lisensi tiap foto dicatat dan set ini tidak pernah dipakai melatih.
- Semua foto di situs berasal dari Wikimedia Commons dengan lisensi terbuka; daftar lengkap ada di `public/img/credits.json` dan ditampilkan di footer.
- **Catatan lisensi**: `public/img/jalan-rusak-berlubang-img20260420173247.jpg` berlisensi **CC BY-SA 4.0** (oleh YT Arty). Saat ini dipakai tanpa modifikasi (hanya pemotongan tampilan lewat CSS). Bila nanti diubah (mis. di-crop permanen, diberi overlay, atau diturunkan), hasil turunannya wajib dibagikan dengan lisensi yang sama dan tetap mencantumkan kredit.

## Catatan teknis

- Di build produksi, `globals.css` tampak dimuat setelah CSS halaman. Bila menimpa gaya tombol (`btn`, dll.) di `demo.css`/`research.css`, naikkan spesifisitas (mis. `.btn.btn--outline`) atau gunakan selektor yang lebih kuat.
- Komponen klien yang memakai `data-reveal` aman di-mount belakangan: `RevealObserver` memindai elemen baru lewat `MutationObserver`.
- Riwayat analisis disimpan di `localStorage` kunci `roadlens:history` (maksimal 6 entri, hanya di peramban pengunjung); foto unggahan disimpan sebagai thumbnail JPEG kecil, bukan berkas asli.
- `next.config.ts` juga berisi pengalihan rute pendek; tambahkan pengalihan serupa bila membuat rute baru.
