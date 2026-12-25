# Prompt lanjutan — RoadLens (untuk Antigravity)

Kamu adalah senior full-stack engineer sekaligus desainer produk. Kamu bekerja di proyek **RoadLens** di `D:\RoadLens` (Windows, PowerShell). Tujuanmu: **menyempurnakan situs ini sampai 100% siap dipakai dan dipamerkan di EXPO (Januari 2027)** tanpa merusak apa yang sudah lolos verifikasi.

Jawab dan tulis kode dalam Bahasa Indonesia untuk komentar/commit; teks situs wajib dwibahasa (ID + EN).

---

## 1. Konteks proyek (sudah selesai — jangan diulang dari nol)

- **Produk**: situs dwibahasa (Indonesia/English) untuk tugas akhir Pengolahan Citra Digital: deteksi & segmentasi kerusakan jalan dari foto cuaca cerah (YOLO-Seg). Rute: `/{id|en}`, `/{locale}/demo`, `/{locale}/riset` (+ `dataset`, `metode`, `eksperimen`, `hasil`, `batasan`), `/{locale}/tentang`, `POST /api/segment`. Pengalihan rute pendek ada di `next.config.ts`.
- **Stack**: Next.js 16.5.3 (App Router), React 19.2, TypeScript 5.9. **Tanpa Tailwind, tanpa next-intl, tanpa pustaka animasi, tanpa Recharts.** Dependensi runtime hanya `next`, `react`, `react-dom`. Font via `next/font/google`: Libre Franklin (display) + Source Serif 4 (teks).
- **CSS**: `src/app/globals.css`, `landing.css`, `demo.css`, `research.css`. Animasi reveal memakai `IntersectionObserver` + `MutationObserver` (`src/components/reveal-observer.tsx`) dan atribut `data-reveal`.
- **i18n buatan sendiri**: rute `src/app/[locale]/...`, kamus di `src/i18n/dict.ts` (chrome/landing/demo/tentang), `src/i18n/research.ts` (riset), `src/i18n/galleries.ts` (galeri). Setiap kunci ada di `id` dan `en`.
- **Halaman**: seluruhnya server component; yang interaktif hanya `workspace.tsx`, `showcase-panel.tsx`, `closing-cta.tsx`, `lang-switch.tsx`, `reveal-observer.tsx`, `mask-layer.tsx` (jika perlu).
- **Demo (`src/components/workspace.tsx`)**: terisi otomatis dengan sampel pertama teranalisis. Fitur: pilih 3 sampel / unggah foto (kompresi klien 1600 px + analisis cahaya), slider ambang & opasitas, toggle model Dasar/Modifikasi, toggle kotak & label, filter 4 kelas, ringkasan (luas terdampak %, jumlah instance, status penanganan, latensi), tabel hasil, tabel "Model dasar vs model modifikasi", simpan ke riwayat (`localStorage` kunci `roadlens:history`, maks 6), unduh PNG/JSON, cetak laporan, `@media print` dasar.
- **Kejujuran data (WAJIB DIPERTAHANKAN)**: belum ada model terlatih. Hasil 3 sampel berasal dari `src/lib/samples.ts` (`SAMPLE_RESULTS`) dan **selalu berlabel `CONTOH`**; `public/data/metrics.json` berstatus `pending` dengan nilai `null` yang ditampilkan sebagai `—`; tanpa `MODEL_ENDPOINT`, unggahan menampilkan "Model belum terhubung" dan `/api/segment` menjawab `503 { error: "not_configured" }`.
- **Desain**: palet stone + blueprint (variabel di `globals.css`: `--bg #dfdedb`, `--bg-deep #d3d2ce`, `--paper #e9e8e4`, `--ink #26251e`, `--ink-soft #3c3a32`, `--muted #5f5d55`, `--accent #2456d6`, `--accent-text #1b46b8`, `--stage #1f1e19`; warna kelas D00 `#2456d6`, D10 `#0f7360`, D20 `#a9660f`, D40 `#a02c2c`; radius 0; tanpa shadow/glass/gradient; teks kecil di atas `--bg-deep` memakai `#494740`). Ikon pakai SVG inline atau karakter teks, **tanpa emoji**.
- **Status verifikasi saat ini**: `npm run build` dan `npm run typecheck` lolos; semua 20 rute ID/EN lolos inspektur desain dengan **0 FAIL, 1 WARN `[no-footage]`** (situs memang tanpa video — itu boleh). Inspektur: `C:\Users\Hype\.agents\skills\design-taste-frontend\scripts\inspect.mjs <url> --out .taste-skill/inspect-<nama>` (jalankan server dulu; output berisi ringkasan FAIL/WARN dan screenshot di folder `--out`).
- **Foto**: `public/img/` (8 foto Wikimedia Commons) + `public/img/credits.json`. Kredit tampil di `src/components/site-footer.tsx`. `jalan-rusak-berlubang-img20260420173247.jpg` berlisensi CC BY-SA 4.0 (jangan diubah/di-crop permanen tanpa mencatat perubahan & lisensi turunan).
- **Server**: `npm run start` (setelah `npm run build`) atau `npm run dev`, port 3000. Hentikan: `Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`. Git belum diinisialisasi.

---

## 2. Aturan keras (jangan dilanggar)

1. **Jangan mengarang data.** Jangan pernah mengisi `metrics.json` dengan angka fiktif, jangan hapus label `CONTOH`, jangan tampilkan hasil seolah inferensi nyata sebelum `MODEL_ENDPOINT` terhubung.
2. **Jangan mengganti stack** atau menambah dependensi runtime. Pustaka dev minimal boleh (mis. `sharp` untuk konversi gambar) hanya bila benar-benar perlu dan dijelaskan. Jangan pakai Tailwind, next-intl, framer-motion, lucide, dsb.
3. **Jangan mengubah rute/slug/struktur URL** yang sudah ada. Jangan menghapus fitur yang sudah berfungsi.
4. **Setiap teks situs baru wajib di dua bahasa** dan diletakkan di `src/i18n/` (bukan hardcode di komponen, kecuali label teknis yang sudah berpola).
5. **Jangan merusak hasil inspektur desain.** Setelah perubahan UI apa pun, jalankan ulang inspektur di rute yang terdampak (minimal ID + versi EN-nya) dan pastikan tetap **0 FAIL**. Hindari hal-hal yang memicu temuan: label kecil di atas heading (eyebrow), 3+ kartu kotak sejajar yang identik, baris kartu, teks body < 16px, kontras teks rendah, baris teks > 88ch, menambah family font baru, garis 1px dekoratif lebar, pill-nav.
6. **Jangan mengarang identitas pemilik.** Nama penulis, pembimbing, institusi, email, dan URL final diisi pemilik proyek. Jika perlu merapikan, pusatkan di `src/lib/site.ts` dan beri nilai placeholder yang jelas + catat di README.
7. **Jangan menyentuh rahasia** (`.env`, kredensial). Jangan commit file `.env*`.
8. Kerjakan berurutan sesuai prioritas di bawah, verifikasi tiap langkah dengan build/typecheck, dan laporkan apa yang selesai + apa yang belum.

---

## 3. Daftar tugas (hasil audit — inilah yang masih kurang)

### P0 — wajib dikerjakan lebih dulu

**P0.1 — Perbaiki bug mode LIVE (kritis).**
`src/lib/model.ts` dihitung di klien (`workspace.tsx` mengimpor `IS_LIVE`), padahal `process.env.MODEL_ENDPOINT` tanpa awalan `NEXT_PUBLIC_` tidak tersedia di bundel klien. Akibatnya bila hanya `MODEL_ENDPOINT` yang diisi di Vercel, demo tetap menganggap `IS_LIVE = false`: chip tetap `CONTOH` dan unggahan tidak pernah memanggil `/api/segment`.
Perbaikan: di `src/app/[locale]/demo/page.tsx` (server) impor `IS_LIVE` dari `@/lib/model` dan kirim sebagai prop `live={IS_LIVE}` ke `<Workspace>`; di `workspace.tsx` pakai prop itu (bukan impor klien). Pastikan `src/lib/model.ts` tetap benar di server. Uji dengan server tiruan (lihat P0.6): chip harus berubah menjadi `LIVE` dan upload menampilkan hasil dari endpoint.

**P0.2 — Menu navigasi mobile.**
Di `src/app/globals.css` (≤900px) `.nav__links { display: none; }` membuat tautan Detektor/Riset/Dataset/Hasil/Tentang hilang di ponsel & tablet. Buat komponen klien kecil (mis. `src/components/mobile-nav.tsx`) berisi tombol menu (`aria-expanded`, `aria-controls`, `aria-label` dwibahasa) yang membuka panel/disclosure berisi 5 tautan + `aria-current`, bisa ditutup dengan Esc / klik di luar / pindah rute, fokus keyboard terlihat jelas, dan tidak memicu temuan inspektur (jangan berbentuk pill-nav atau baris kartu; pakai latar `--paper`, garis 2px `--ink`, tanpa shadow). Tombol menu hanya tampil ≤900px; desktop tetap seperti sekarang. Uji di 390px, 768px, 1440px + keyboard.

**P0.3 — Identitas visual: favicon, ikon, OG image.**
- Tambah `src/app/icon.svg` (wordmark "R" / motif marka jalan dengan `--accent` #2456d6 di atas `--paper`), `src/app/favicon.ico` atau cukup `icon.svg` + `apple-icon.tsx` (180×180) — tidak boleh 404.
- Tambah `src/app/opengraph-image.tsx` (pakai `next/og` `ImageResponse`, 1200×630): latar `--bg`, wordmark RoadLens + tagline dwibahasa singkat + bidang aksen biru, font sistem/`next/font`. Jangan memakai foto berlisensi CC BY-SA untuk OG.
- Tambah `src/app/manifest.ts` (name, short_name, theme_color `#2456d6`/`#dfdedb`, background_color `#dfdedb`, icons) dan `export const viewport` (`themeColor`) di layout.

**P0.4 — SEO & metadata per halaman.**
Saat ini semua halaman berjudul sama. Tambahkan `generateMetadata` (atau `export const metadata`) untuk tiap halaman ID/EN: `demo`, `riset`, `dataset`, `metode`, `eksperimen`, `hasil`, `batasan`, `tentang`, dengan `title` dan `description` unik di `src/i18n/` (tambahkan `meta` per halaman di kamus). Di `src/app/[locale]/layout.tsx`: `metadataBase: new URL(SITE_URL)`, `alternates.canonical` per halaman, `alternates.languages` (`id: /id...`, `en: /en...`, `x-default`), `openGraph` (`type: website`, `siteName`, `locale` id_ID/en_US, `images`), `twitter: { card: "summary_large_image" }`, `robots` dasar. Tambah `src/app/robots.ts` dan `src/app/sitemap.ts` (semua rute ID/EN, kecualikan `/api`). Verifikasi `<title>`, `og:*`, canonical, dan `/robots.txt`, `/sitemap.xml` merespons 200.

**P0.5 — Halaman 404 & error boundary.**
- `src/app/not-found.tsx` (404 kustom dwibahasa ringkas: judul, pesan, tautan ke Beranda/Detektor/Riset; tanpa header penuh bila merepotkan, tapi rapi dan sesuai palet; jangan memakai komponen yang butuh `locale` params).
- `src/app/[locale]/not-found.tsx` bila perlu, `src/app/error.tsx` (`"use client"`, tombol "Coba lagi" / reset, teks dwibahasa) dan `src/app/global-error.tsx` minimal.
- Pastikan URL tak dikenal (mis. `/id/tidak-ada`) menampilkan 404 kustom dengan status 404, dan locale tak dikenal (`/ids`) tetap 404.

**P0.6 — Produksi-kan `/api/segment` dan uji alur LIVE dengan server tiruan.**
Di `src/app/api/segment/route.ts`: batasi `model` hanya `"baseline" | "improved"` (default `improved`), tolak tipe selain `image/jpeg|png|webp` (415), batasi ukuran (sudah 12 MB → 413), tambah rate limit sederhana per IP di memori (mis. 12 permintaan/menit → 429 `rate_limited`), validasi bentuk respons upstream (harus punya `instances` array dan `meta`) → 502 `bad_upstream` bila tidak sesuai, dan pastikan semua jalur error mengembalikan JSON `{ error: "..." }`.
Buat skrip dev `scripts/mock-inference.mjs` (Node murni, tanpa dependensi): server HTTP `POST /segment` yang menerima multipart, membalas `DetectionResult` contoh yang valid (bentuk sesuai `README.md`) — untuk menguji mode LIVE secara lokal. Tulis cara pakainya di README (`MODEL_ENDPOINT=http://localhost:8787/segment npm run dev`). Uji: unggah foto di `/id/demo` → chip `LIVE`, panggung menampilkan mask, tabel & ringkasan terisi, unduh PNG/JSON memuat hasil; matikan server tiruan → pesan error jaringan tampil, bukan crash.

**P0.7 — Header keamanan & konfigurasi Next.**
Di `next.config.ts`: `poweredByHeader: false`, `async headers()` untuk `/:path*`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. Jangan pasang CSP ketat yang memblokir skrip inline Next. Jangan merusak `redirects()` yang ada.

**P0.8 — Optimasi gambar (target halaman riset < ~900 KB).**
Saat ini 8 JPEG di `public/img/` berukuran 0,4–1,6 MB (total ±8,3 MB); satu halaman bisa menarik >1,3 MB gambar. Konversi ke **WebP** (kualitas ±78, sisi terpanjang maks 1600 px, pertahankan dimensi aspek) ke `public/img/` dengan nama jelas (mis. `*.webp`), perbarui `src/lib/samples.ts`, `src/lib/photos.ts`, dan referensi lain yang memakai path. Perbarui `public/img/credits.json` (field `file`, `bytes`, `width`, `height`) tetapi **pertahankan** judul, penulis, lisensi, dan URL sumber. Hapus JPEG lama hanya bila tidak dirujuk lagi. Khusus foto berlisensi CC BY-SA 4.0 (`jalan-rusak-berlubang-img20260420173247.jpg`): biarkan sebagai JPEG asli (jangan dikonversi/dipotong permanen) supaya tidak menjadi karya turunan; bila tetap dikonversi, catat di `credits.json` dan footer bahwa berkas WebP adalah turunan berlisensi CC BY-SA 4.0. Aturan `next.config.ts` → `images` tidak perlu bila tetap memakai `<img>`. Tambah `fetchPriority="high"` untuk gambar utama pada hero/showcase dan pertahankan `loading="lazy"` + `decoding="async"` untuk galeri. Pastikan `MaskLayer`/kanvas tetap berfungsi (gambar tetap same-origin). Verifikasi ulang bobot halaman `/id/riset/dataset` dan `/id/riset/metode` turun signifikan dan inspektur tetap 0 FAIL.

**P0.9 — Mode cetak laporan.**
Perluas `@media print` di `demo.css`: sembunyikan `.nav`, `.ws__side`, `.foot`, `.resact`, `.history`, `.wsnote`, `.pagehead` (halaman demo), `.cmp`; tampilkan panggung (latar putih, teks hitam, `-webkit-print-color-adjust: exact; print-color-adjust: exact` agar mask & warna kelas tercetak), ringkasan, dan tabel hasil; tambahkan `@page { margin: 14mm; }` dan heading cetak kecil ("RoadLens — laporan deteksi" + tanggal) yang hanya tampil saat print. Uji dengan mencetak ke PDF dari `/id/demo` (Chrome headless `printToPDF` atau manual) dan periksa hasilnya.

**P0.10 — Inisialisasi git, skrip smoke test, README EXPO.**
- `git init` + commit awal (pastikan `.gitignore` mengabaikan `node_modules`, `.next`, `.env*`, `*.tsbuildinfo`, `next-env.d.ts`, `.taste-skill/inspect*`). Jangan commit `.env.local`.
- Tambah `scripts/smoke.mjs` (Node murni): memeriksa semua rute ID/EN (200), redirect rute pendek (307/308 ke tujuan benar), `/robots.txt`, `/sitemap.xml`, `/api/segment` GET → 405 dan POST tanpa endpoint → 503 (hanya bila `MODEL_ENDPOINT` kosong), serta tidak ada `<img>` tanpa `alt` di HTML. Tambah skrip npm `"smoke": "node scripts/smoke.mjs"` di `package.json`. Jalankan terhadap `npm run start`.
- README: tambahkan bagian **Checklist EXPO** (mode luring: 3 sampel tetap jalan tanpa internet; siapkan hotspot cadangan; cara mengisi env; cara menjalankan mock; langkah deploy Vercel; daftar perintah verifikasi).

### P1 — sangat disarankan (kerjakan setelah P0)

**P1.1 — Aksesibilitas.**
- Skip link "Langsung ke isi" / "Skip to content" di `src/app/[locale]/layout.tsx` (tampil saat fokus) + pastikan setiap halaman punya `<main id="konten">` (sekarang `<main>` tanpa id — tambahkan id yang sama di semua halaman atau bungkus).
- Panggung hasil di `workspace.tsx`: beri deskripsi `aria-label` yang menyebut jumlah instance & kelas (dwibahasa) pada wadah panggung/canvas; `img` sudah punya alt.
- Baris tabel hasil yang menyorot di panggung memakai `onMouseEnter` — tambahkan `onFocus`/`tabIndex={0}` atau biarkan tetapi pastikan informasi tetap tersedia tanpa hover (sudah ada di tabel) dan tombol-tombol sampel bisa diakses keyboard (sudah `<button>`).
- Periksa kontras & urutan heading (satu `h1` per halaman) di semua rute. Jalankan axe-core lewat CDP atau Lighthouse a11y; target ≥ 95.

**P1.2 — Validasi & ketahanan klien.**
- Saat memuat `localStorage` riwayat: validasi bentuk tiap entri (`id`, `name`, `at`, `src`, `count`, `area`) dan buang entri rusak.
- `thumbDataUrl` dan `saveHistory`: tangani kegagalan `localStorage.setItem` (sudah try/catch) — pastikan UI tetap menampilkan entri di memori.
- Saat `preview.url` sampel diganti WebP, pastikan `SAMPLES` dan `FIRST_SAMPLE` tetap sinkron dengan `SAMPLE_RESULTS` (koordinat ternormalisasi, aman).

**P1.3 — Audit akhir.**
- Jalankan inspektur untuk **20 rute** ID+EN: target 0 FAIL dan hanya WARN `no-footage`.
- Lighthouse (mobile & desktop) untuk `/id`, `/id/demo`, `/id/riset/dataset`: catat skor Performance/Accessibility/Best Practices/SEO; perbaiki temuan yang masuk akal.
- Uji manual keyboard-only di `/id/demo` (Tab melalui menu, sampel, slider, toggle filter, tombol riwayat).
- Uji `prefers-reduced-motion`.
- Cek 404, error boundary, print PDF, dan semua tautan internal (tidak ada yang 404).

### P2 — opsional bila waktu tersisa

- JSON-LD `WebApplication` + `inLanguage` di layout; `manifest` lengkap.
- Tahun footer otomatis (`new Date().getFullYear()`).
- Animasi transisi panel menu mobile yang halus (tetap patuh `prefers-reduced-motion`).
- `not-found` dengan pencarian/tautan cepat ke 5 halaman utama.

---

## 4. Di luar lingkup repo ini (JANGAN dikerjakan kecuali diminta terpisah)

- Pelatihan model, anotasi, pseudo-mask SAM2, set uji Indonesia, dan pengisian angka nyata ke `public/data/metrics.json`.
- Server GPU FastAPI + Ultralytics (kontraknya sudah ada di `README.md`; boleh disiapkan di folder terpisah nanti).
- Mengganti identitas asli pemilik (nama, kampus, email, domain) — cukup pusatkan di `src/lib/site.ts`/kamus dan catat di README.

---

## 5. Definisi selesai (Definition of Done)

1. `npm run typecheck` dan `npm run build` lolos tanpa error (exit 0).
2. `npm run start` + `npm run smoke` lolos.
3. Inspektur desain untuk 20 rute ID/EN: **0 FAIL**, hanya WARN `no-footage`.
4. Tidak ada favicon 404; `/robots.txt` dan `/sitemap.xml` 200; setiap halaman punya `<title>`, `description`, canonical, dan OG tag unik; ada OG image.
5. Menu mobile berfungsi di 390/768 px dan bisa dioperasikan dengan keyboard; skip link ada; 404 kustom & error boundary berfungsi.
6. Mode LIVE terbukti bekerja lewat server tiruan (chip `LIVE`, hasil tampil, error tertangani) dan tanpa endpoint tetap jujur (`CONTOH`, "Model belum terhubung", 503).
7. Gambar telah dioptimasi (WebP) dan bobot halaman turun signifikan.
8. Cetak laporan dari `/id/demo` menghasilkan halaman bersih berisi panggung + ringkasan + tabel.
9. Git terinisialisasi dengan commit rapi; README diperbarui (mock, smoke, checklist EXPO).
10. Laporan akhir: daftar file yang diubah, perintah yang dijalankan, hasil inspektur/smoke/Lighthouse, dan sisa pekerjaan (bila ada).
