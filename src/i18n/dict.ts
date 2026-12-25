const id = {
  meta: {
    title: "RoadLens — Segmentasi kerusakan jalan pada cuaca cerah",
    description:
      "Deteksi dan segmentasi kerusakan jalan dari satu foto pada kondisi cuaca cerah. Model YOLO26-Seg, dataset RDD2022, tugas akhir Pengolahan Citra Digital.",
  },

  /* metadata SEO unik per halaman */
  pageMeta: {
    home: {
      title: "RoadLens — Segmentasi kerusakan jalan pada cuaca cerah",
      description:
        "Deteksi dan segmentasi kerusakan jalan dari satu foto pada kondisi cuaca cerah. Model YOLO26n-seg, dataset RDD2022, tugas akhir Pengolahan Citra Digital.",
    },
    demo: {
      title: "Detektor interaktif — RoadLens",
      description:
        "Uji ruang kerja segmentasi kerusakan jalan: pilih sampel atau unggah foto, periksa kondisi cahaya, atur ambang, bandingkan model, dan unduh laporan PNG/JSON.",
    },
    riset: {
      title: "Riset — RoadLens",
      description:
        "Dokumentasi penelitian deteksi dan segmentasi kerusakan jalan cuaca cerah: dataset RDD2022, metode YOLO26n-seg, rencana eksperimen, evaluasi, dan batasan.",
    },
    dataset: {
      title: "Dataset & kurasi — RoadLens",
      description:
        "Rancangan kurasi subset cuaca cerah dari RDD2022 (47.420 citra, 6 negara, 4 kelas kerusakan), protokol iluminasi, dan rencana set uji Indonesia.",
    },
    metode: {
      title: "Metode & arsitektur — RoadLens",
      description:
        "Alur dari foto ke laporan kerusakan jalan: pemeriksaan cahaya, segmentasi YOLO26n-seg, empat varian pelatihan, dan konfigurasi yang dapat direproduksi.",
    },
    eksperimen: {
      title: "Eksperimen — RoadLens",
      description:
        "Empat eksperimen berurutan E0 sampai E3 dengan satu variabel berubah per tahap, tabel perbandingan metrik, serta analisis mode kegagalan.",
    },
    hasil: {
      title: "Hasil & evaluasi — RoadLens",
      description:
        "Papan skor evaluasi segmentasi kerusakan jalan: mAP50, mIoU, latensi per citra, metrik per kelas D00/D10/D20/D40, dan cara membacanya secara jujur.",
    },
    batasan: {
      title: "Batasan & rencana lanjutan — RoadLens",
      description:
        "Lingkup sistem, keterbatasan teknis, catatan kebaruan, dan langkah pengembangan lanjutan setelah tugas akhir selesai.",
    },
    tentang: {
      title: "Tentang RoadLens",
      description:
        "Ruang lingkup, perangkat, tahapan pengerjaan, sitasi, dan informasi kontak proyek tugas akhir RoadLens.",
    },
  },

  nav: {
    demo: "Detektor",
    research: "Riset",
    dataset: "Dataset",
    results: "Hasil",
    about: "Tentang",
    cta: "Coba detektor",
    mainLabel: "Navigasi utama",
    skip: "Langsung ke isi",
    menu: "Menu",
    menuOpen: "Buka menu navigasi",
    menuClose: "Tutup menu navigasi",
    home: "Beranda",
  },

  common: {
    live: "LIVE",
    sample: "CONTOH",
    pending: "Menunggu pelatihan",
    notReady: "Belum diisi",
    backToResearch: "Kembali ke riset",
    nextPage: "Lanjut",
    allPages: "Semua halaman riset",
    source: "Sumber",
    updated: "Diperbarui",
    read: "Baca",
  },

  hero: {
    titleA: "Kerusakan jalan",
    titleB: "dari satu foto.",
    sub: "Segmentasi instan untuk retak dan lubang jalan pada kondisi cuaca cerah. Satu foto masuk, area kerusakan keluar.",
    primary: "Coba detektor",
    secondary: "Baca metodenya",
    frag: {
      detected: "kerusakan",
      instances: "instance",
      threshold: "Ambang keyakinan",
      classes: "Kelas aktif",
      show: "Tampilkan",
      mask: "Mask",
      box: "Kotak",
      time: "Waktu inferensi",
      sample: "Contoh keluaran",
      hint: "Geser ambang untuk menyaring deteksi.",
    },
  },

  showcase: {
    title: "Ruang kerja",
    body: "Semua kontrol di panel ini bekerja. Turunkan ambang keyakinan, matikan satu kelas, lalu lihat hasilnya berubah saat itu juga.",
    panelTag: "Contoh keluaran",
    model: "Model",
    modelBase: "Dasar",
    modelImproved: "Modifikasi",
    threshold: "Ambang keyakinan",
    opacity: "Opasitas mask",
    box: "Kotak pembatas",
    labels: "Label kelas",
    classes: "Kelas",
    latency: "Latensi",
    open: "Buka ruang kerja lengkap",
    under: "Klik mana pun di panel untuk mengubahnya. Tidak ada tangkapan layar di halaman ini — semua dirender dari data hasil.",
  },

  steps: {
    title: "Empat langkah",
    clauses: [
      "Pertama, fotonya masuk.",
      "Lalu cahayanya diperiksa.",
      "Model menyegmentasi tiap kerusakan.",
      "Keluar sebagai laporan.",
    ],
    cards: {
      inFile: "newport-01.jpg",
      inMeta: "1920 × 1440 · 2,4 MB",
      inState: "Baru masuk",
      lightLum: "Luminans",
      lightShadow: "Bayangan",
      lightVerdict: "Cerah · lolos",
      segCount: "3 instance",
      segClasses: "D20 · D40",
      segConf: "Keyakinan tertinggi 0,93",
      repSeverity: "Keparahan",
      repWorst: "Berat",
      repArea: "Luas rusak 2,1%",
      repAction: "Kirim ke perbaikan",
    },
    notes: [
      "Satu berkas, tanpa pra-proses manual.",
      "Ambang luminans dan rasio bayangan menentukan kelayakan foto.",
      "Setiap kerusakan menjadi instance dengan kelas dan keyakinan sendiri.",
      "Ringkasan per kelas, skor keparahan, dan berkas yang bisa diunduh.",
    ],
  },

  board: {
    title: "Bukti, bukan klaim.",
    body: "Setiap angka di halaman ini punya sumber. Skor model dibaca langsung dari berkas evaluasi, bukan diketik manual.",
    tiles: {
      images: "citra RDD2022 dari enam negara",
      countries: "negara asal data, satu protokol kurasi",
      classes: "kelas kerusakan: D00, D10, D20, D40",
      experiments: "varian eksperimen berurutan",
      models: "varian model dibandingkan",
      perPhoto: "foto per deteksi, tanpa pra-proses manual",
      scoreboard: "skor model menunggu pelatihan selesai",
      scoreboardLabel: "Papan skor",
    },
    footnote: "Papan skor diperbarui dari berkas evaluasi.",
    link: "Lihat papan hasil",
  },

  letter: {
    p1: "RoadLens lahir dari satu pengamatan sederhana: kerusakan jalan paling mudah dilihat justru saat matahari sedang terang. Bayangan panjang dan aspal basah mengubah rupa retak, sementara siang yang cerah membuat tepi lubang terbaca jelas.",
    p2: "Karena itu ruang lingkupnya saya persempit ke kondisi cuaca cerah. Bukan karena kondisi lain tidak penting, tetapi karena penelitian yang jujur harus menyebut di mana ia bekerja dan di mana ia berhenti.",
    p3: "Angka di situs ini tidak saya karang. Selama model belum selesai dilatih, papan skor menampilkan tanda hubung, bukan tebakan.",
    p4: "Pertanyaan yang paling sering muncul: apakah ini menggantikan inspeksi manual? Tidak. Keluaran sistem adalah identifikasi awal — penanda lokasi yang perlu diperiksa manusia, bukan keputusan akhir.",
    p5: "Kalau Anda menemukan foto jalan yang menarik, coba di halaman detektor. Kegagalannya sama informatifnya dengan keberhasilannya.",
    sign: "RoadLens",
    role: "Tugas akhir Pengolahan Citra Digital",
  },

  closing: {
    before: "Coba",
    blank: "foto jalan",
    after: "Anda",
    button: "sekarang.",
    note: "Foto diperkecil di peramban sebelum diproses. Berkas asli tidak dikirim apa adanya.",
    error: "Berkas harus berupa gambar JPG, PNG, atau WebP.",
  },

  footer: {
    about:
      "Deteksi dan segmentasi kerusakan jalan pada kondisi cuaca cerah. Dibangun sebagai tugas akhir Pengolahan Citra Digital dan dipamerkan di expo.",
    navTitle: "Halaman",
    contactTitle: "Kontak",
    contact:
      "Untuk pertanyaan metodologi, dataset, atau kerja sama pengujian lapangan.",
    creditTitle: "Kredit gambar",
    credit:
      "Foto contoh berasal dari Wikimedia Commons dengan lisensi CC BY. Setiap gambar dicantumkan pembuatnya pada kredit di bawah.",
    disclaimer:
      "Hasil deteksi adalah identifikasi awal dan tidak menggantikan inspeksi teknis lapangan.",
    rights: "Hak cipta dilindungi.",
  },

  demo: {
    title: "Ruang kerja detektor",
    lede: "Unggah satu foto jalan. Sistem memeriksa kondisi cahaya, menyegmentasi setiap kerusakan, lalu menyusun ringkasan per instance.",
    panelPhoto: "Foto jalan",
    panelPhotoMeta: "JPG, PNG, atau WebP · maksimal 10 MB",
    uploadTitle: "Pilih atau lepas foto",
    uploadHint: "Foto siang hari, sudut agak ke bawah, tanpa bayangan berat.",
    dropActive: "Lepaskan untuk memuat",
    samples: "Foto contoh",
    samplesNote: "Tiga foto uji dengan keluaran tersimpan.",
    model: "Model",
    modelBase: "Dasar",
    modelImproved: "Modifikasi",
    threshold: "Ambang keyakinan",
    opacity: "Opasitas mask",
    showBox: "Kotak pembatas",
    showLabels: "Label kelas",
    classes: "Kelas",
    run: "Jalankan deteksi",
    rerun: "Jalankan ulang",
    running: "Memproses",
    stagePre: "Pra-proses di peramban",
    stageLight: "Pemeriksaan kondisi cahaya",
    stageInfer: "Inferensi model",
    stagePost: "Pasca-proses mask",
    stageRender: "Merender hasil",
    emptyTitle: "Belum ada foto",
    emptyBody: "Pilih salah satu foto contoh di panel kiri, atau unggah foto Anda sendiri.",
    resultTitle: "Hasil deteksi",
    summaryInstances: "Instance",
    summaryClasses: "Kelas",
    summarySeverity: "Terparah",
    summaryTime: "Inferensi",
    tableClass: "Kelas",
    tableConf: "Keyakinan",
    tableArea: "Luas area",
    tableBox: "Kotak",
    tableSeverity: "Keparahan",
    sevLow: "Ringan",
    sevMid: "Sedang",
    sevHigh: "Berat",
    exportPng: "Unduh PNG",
    exportJson: "Unduh JSON",
    print: "Cetak laporan",
    clear: "Kosongkan",
    lightTitle: "Kondisi cahaya",
    lightLum: "Luminans rata-rata",
    lightHigh: "Area kilau",
    lightShadow: "Area bayangan",
    lightPass: "Cerah, sesuai lingkup sistem",
    lightWarn: "Cahaya tidak merata, hasil bisa kurang akurat",
    none: "Tidak ada kerusakan di atas ambang keyakinan. Turunkan ambang atau pakai foto lain.",
    noteSample: "Keluaran contoh tersimpan. Model belum terhubung.",
    noteLive: "Inferensi langsung dari model.",
    readTitle: "Cara membaca hasil",
    readBody:
      "Keyakinan adalah skor model untuk satu instance, bukan probabilitas bahwa jalan benar-benar rusak. Keparahan dihitung dari luas area kerusakan relatif terhadap bingkai, dikali bobot kelas. Skor itu perkiraan awal, bukan penilaian struktural.",
    sourceNote: "Foto contoh",
    modelNote: "Model belum terhubung",
    readyHint: "Siap dijalankan",
    errorFile: "Berkas harus berupa gambar JPG, PNG, atau WebP, maksimal 10 MB.",
  },

  /* teks tambahan ruang kerja (sebelumnya tertulis langsung di demo/page.tsx) */
  workspace: {
    compressed: "Diperkecil di peramban",
    noModelTitle: "Model belum terhubung",
    noModelBody:
      "Pemeriksaan cahaya sudah berjalan di peramban Anda. Inferensi langsung aktif begitu endpoint model diisi pada berkas lingkungan.",
    networkError: "Layanan inferensi tidak menjawab. Coba lagi sebentar.",
    rateLimited: "Terlalu banyak permintaan dalam satu menit. Tunggu sebentar, lalu jalankan ulang.",
    reportTitle: "Laporan deteksi",
    photoLabel: "Foto jalan yang dianalisis",
    summaryArea: "Luas permukaan terdampak",
    summaryStatus: "Status penanganan",
    compareTitle: "Model dasar vs model modifikasi",
    compareLead:
      "Jumlah temuan per kelas pada foto yang sedang tampil. Model modifikasi adalah varian dengan augmentasi iluminasi dan kepala perhatian; angkanya di sini masih contoh tersimpan.",
    compareBase: "Model dasar",
    compareImproved: "Modifikasi",
    compareDelta: "Selisih",
    compareMissed: "temuan yang terlewat oleh model dasar pada foto ini.",
    historyTitle: "Riwayat analisis",
    historyLead: "Laporan yang Anda simpan tersimpan di peramban ini saja dan bisa diunduh ulang kapan pun.",
    historyEmpty: "Belum ada laporan tersimpan. Tekan “Simpan ke riwayat” pada hasil analisis untuk mencatatnya di sini.",
    historySave: "Simpan ke riwayat",
    historySaved: "Tersimpan",
    historyClear: "Kosongkan riwayat",
    stageAria: "Panggung hasil: {count} temuan kerusakan, kelas {classes}.",
    stageAriaNone: "Panggung hasil: tidak ada temuan di atas ambang keyakinan.",
    printTitle: "RoadLens — laporan deteksi",
    printDate: "Dicetak",
    printSource: "Sumber hasil",
    printSourceSample: "CONTOH — keluaran tersimpan, bukan inferensi model",
    printSourceLive: "LIVE — inferensi langsung dari endpoint model",
  },

  about: {
    title: "Tentang RoadLens",
    lede: "Satu pertanyaan, satu batasan, satu situs yang bisa diperiksa ulang.",
    scopeTitle: "Ruang lingkup",
    scopeBody:
      "Sistem ini membaca kerusakan permukaan jalan dari foto yang diambil pada kondisi cuaca cerah. Keluaran berupa area kerusakan beserta kelas dan tingkat keyakinan, bukan keputusan perbaikan.",
    limitsTitle: "Yang tidak dikerjakan sistem",
    limits: [
      "Tidak menilai kondisi struktural perkerasan di bawah permukaan.",
      "Tidak menangani foto malam, hujan, atau jalan basah.",
      "Tidak memberi estimasi biaya perbaikan.",
      "Tidak menggantikan inspeksi teknis oleh tenaga ahli.",
    ],
    stackTitle: "Perangkat",
    stack: [
      ["Model", "YOLO26n-seg, instance segmentation"],
      ["Data", "RDD2022, 47.420 citra, 6 negara"],
      ["Situs", "Next.js 16, TypeScript, CSS tanpa kerangka"],
      ["Inferensi", "FastAPI + Ultralytics di layanan GPU"],
    ],
    timelineTitle: "Tahapan",
    timeline: [
      ["Kurasi data", "Penyaringan cuaca cerah dan pemisahan data per segmen jalan."],
      ["Pseudo-mask", "Mask awal dari SAM2, dikoreksi manual pada set emas."],
      ["Pelatihan", "Empat varian berurutan, satu variabel berubah tiap tahap."],
      ["Evaluasi", "mAP50, mAP50-95, IoU mask, presisi, recall, latensi."],
      ["Situs", "Antarmuka, integrasi model, dan pelaporan hasil."],
    ],
    contactTitle: "Kontak",
    contactBody:
      "Untuk pertanyaan metodologi, permintaan dataset, atau kerja sama pengujian lapangan.",
    contactAction: "Kirim surel",
    citeTitle: "Sitasi",
    citeBody: "RoadLens: Segmentasi Kerusakan Jalan pada Kondisi Cuaca Cerah. Tugas akhir, 2026.",
  },
};

export type Dict = typeof id;

export const en: Dict = {
  meta: {
    title: "RoadLens — Road damage segmentation in clear weather",
    description:
      "Detect and segment road damage from a single photo taken in clear weather. YOLO26-Seg, RDD2022, digital image processing capstone project.",
  },

  pageMeta: {
    home: {
      title: "RoadLens — Road damage segmentation in clear weather",
      description:
        "Detect and segment road damage from a single photo taken in clear weather. YOLO26n-seg, RDD2022, digital image processing capstone project.",
    },
    demo: {
      title: "Interactive detector — RoadLens",
      description:
        "Try the road damage segmentation workspace: pick a sample or upload a photo, check lighting, tune thresholds, compare models, and export PNG/JSON reports.",
    },
    riset: {
      title: "Research — RoadLens",
      description:
        "Research documentation for clear-weather road damage segmentation: RDD2022 dataset, YOLO26n-seg method, experiment plan, evaluation, and limitations.",
    },
    dataset: {
      title: "Dataset & curation — RoadLens",
      description:
        "Clear-weather subset curation from RDD2022 (47,420 images, 6 countries, 4 damage classes), lighting protocol, and planned Indonesian test set.",
    },
    metode: {
      title: "Method & architecture — RoadLens",
      description:
        "Pipeline from photo to road damage report: lighting check, YOLO26n-seg segmentation, four training variants, and reproducible configuration.",
    },
    eksperimen: {
      title: "Experiments — RoadLens",
      description:
        "Four sequential experiments E0 through E3 changing one variable at a time, metric comparison table, and failure mode analysis.",
    },
    hasil: {
      title: "Results & evaluation — RoadLens",
      description:
        "Evaluation scoreboard for road damage segmentation: mAP50, mIoU, latency per image, per-class metrics D00/D10/D20/D40, and honest reading notes.",
    },
    batasan: {
      title: "Limitations & future work — RoadLens",
      description:
        "System scope, technical constraints, novelty note, and next steps after the capstone project.",
    },
    tentang: {
      title: "About RoadLens",
      description:
        "Scope, stack, project timeline, citation, and contact information for the RoadLens capstone project.",
    },
  },

  nav: {
    demo: "Detector",
    research: "Research",
    dataset: "Dataset",
    results: "Results",
    about: "About",
    cta: "Try the detector",
    mainLabel: "Main navigation",
    skip: "Skip to content",
    menu: "Menu",
    menuOpen: "Open the navigation menu",
    menuClose: "Close the navigation menu",
    home: "Home",
  },

  common: {
    live: "LIVE",
    sample: "SAMPLE",
    pending: "Awaiting training",
    notReady: "Not filled in",
    backToResearch: "Back to research",
    nextPage: "Next",
    allPages: "All research pages",
    source: "Source",
    updated: "Updated",
    read: "Read",
  },

  hero: {
    titleA: "Road damage",
    titleB: "from one photo.",
    sub: "Instant segmentation of cracks and potholes in clear weather. One photo in, damaged areas out.",
    primary: "Try the detector",
    secondary: "Read the method",
    frag: {
      detected: "defects",
      instances: "instances",
      threshold: "Confidence threshold",
      classes: "Active classes",
      show: "Show",
      mask: "Mask",
      box: "Box",
      time: "Inference time",
      sample: "Sample output",
      hint: "Drag the threshold to filter detections.",
    },
  },

  showcase: {
    title: "The workspace",
    body: "Every control in this panel works. Lower the confidence threshold, switch a class off, and watch the result change as you do it.",
    panelTag: "Sample output",
    model: "Model",
    modelBase: "Base",
    modelImproved: "Modified",
    threshold: "Confidence threshold",
    opacity: "Mask opacity",
    box: "Bounding box",
    labels: "Class labels",
    classes: "Classes",
    latency: "Latency",
    open: "Open the full workspace",
    under: "Every part of this panel is live. Nothing here is a screenshot — it is all rendered from the result data.",
  },

  steps: {
    title: "Four steps",
    clauses: [
      "First, the photo lands.",
      "Then the light is checked.",
      "The model segments each defect.",
      "It leaves as a report.",
    ],
    cards: {
      inFile: "newport-01.jpg",
      inMeta: "1920 × 1440 · 2.4 MB",
      inState: "Just arrived",
      lightLum: "Luminance",
      lightShadow: "Shadow",
      lightVerdict: "Clear · passes",
      segCount: "3 instances",
      segClasses: "D20 · D40",
      segConf: "Top confidence 0.93",
      repSeverity: "Severity",
      repWorst: "Severe",
      repArea: "Damaged area 2.1%",
      repAction: "Send to repair",
    },
    notes: [
      "One file, no manual pre-processing.",
      "A luminance threshold and a shadow ratio decide whether the photo is in scope.",
      "Each defect becomes an instance with its own class and confidence.",
      "A per-class summary, a severity score, and downloadable files.",
    ],
  },

  board: {
    title: "Proof, not claims.",
    body: "Every number on this page has a source. Model scores are read from the evaluation file, not typed in by hand.",
    tiles: {
      images: "RDD2022 images from six countries",
      countries: "countries, one curation protocol",
      classes: "damage classes: D00, D10, D20, D40",
      experiments: "experiments in sequence",
      models: "model variants compared",
      perPhoto: "photo per detection, no manual pre-processing",
      scoreboard: "model scores awaiting training",
      scoreboardLabel: "Scoreboard",
    },
    footnote: "The scoreboard updates from the evaluation file.",
    link: "See the results board",
  },

  letter: {
    p1: "RoadLens came out of one plain observation: road damage is easiest to see when the sun is bright. Long shadows and wet asphalt change the look of a crack, while a clear midday makes the edge of a pothole unmistakable.",
    p2: "So I narrowed the scope to clear weather. Not because other conditions do not matter, but because honest research has to say where it works and where it stops.",
    p3: "The numbers on this site are not made up. While the model is still being trained, the scoreboard shows a dash, not a guess.",
    p4: "The question I get most: does this replace manual inspection? No. The output is an early identification — a marker of where a person should look, not a final decision.",
    p5: "If you find an interesting road photo, try it on the detector page. Its failures are as informative as its successes.",
    sign: "RoadLens",
    role: "Digital image processing capstone project",
  },

  closing: {
    before: "Try",
    blank: "a road photo",
    after: "of yours",
    button: "now.",
    note: "The photo is resized in your browser before processing. The original file is not sent as-is.",
    error: "The file has to be a JPG, PNG, or WebP image.",
  },

  footer: {
    about:
      "Detection and segmentation of road damage in clear weather. Built as a digital image processing capstone project and shown at the expo.",
    navTitle: "Pages",
    contactTitle: "Contact",
    contact:
      "For questions about the method, the dataset, or field testing collaboration.",
    creditTitle: "Image credits",
    credit:
      "Sample photographs come from Wikimedia Commons under CC BY licences. Each image is credited to its author below.",
    disclaimer:
      "Detections are an early identification and do not replace a technical field inspection.",
    rights: "All rights reserved.",
  },

  demo: {
    title: "Detector workspace",
    lede: "Upload one road photo. The system checks the lighting, segments every defect, then builds a per-instance summary.",
    panelPhoto: "Road photo",
    panelPhotoMeta: "JPG, PNG or WebP · up to 10 MB",
    uploadTitle: "Choose or drop a photo",
    uploadHint: "Daylight, angled slightly down, without heavy shadow.",
    dropActive: "Drop to load",
    samples: "Sample photos",
    samplesNote: "Three test photos with stored outputs.",
    model: "Model",
    modelBase: "Base",
    modelImproved: "Modified",
    threshold: "Confidence threshold",
    opacity: "Mask opacity",
    showBox: "Bounding box",
    showLabels: "Class labels",
    classes: "Classes",
    run: "Run detection",
    rerun: "Run again",
    running: "Working",
    stagePre: "Pre-processing in the browser",
    stageLight: "Checking the lighting",
    stageInfer: "Model inference",
    stagePost: "Mask post-processing",
    stageRender: "Rendering the result",
    emptyTitle: "No photo yet",
    emptyBody: "Pick one of the sample photos on the left, or upload your own.",
    resultTitle: "Detection result",
    summaryInstances: "Instances",
    summaryClasses: "Classes",
    summarySeverity: "Worst",
    summaryTime: "Inference",
    tableClass: "Class",
    tableConf: "Confidence",
    tableArea: "Area",
    tableBox: "Box",
    tableSeverity: "Severity",
    sevLow: "Minor",
    sevMid: "Moderate",
    sevHigh: "Severe",
    exportPng: "Download PNG",
    exportJson: "Download JSON",
    print: "Print report",
    clear: "Clear",
    lightTitle: "Lighting",
    lightLum: "Mean luminance",
    lightHigh: "Highlight area",
    lightShadow: "Shadow area",
    lightPass: "Clear, within the system scope",
    lightWarn: "Uneven light, the result may be less accurate",
    none: "No damage above the confidence threshold. Lower the threshold or try another photo.",
    noteSample: "Stored sample output. The model is not connected yet.",
    noteLive: "Live inference from the model.",
    readTitle: "How to read this",
    readBody:
      "Confidence is the model's score for one instance, not the probability that the road is actually damaged. Severity is computed from the damaged area relative to the frame, weighted by class. It is an early estimate, not a structural assessment.",
    sourceNote: "Sample photo",
    modelNote: "Model not connected",
    readyHint: "Ready to run",
    errorFile: "The file must be a JPG, PNG, or WebP image, 10 MB or smaller.",
  },

  workspace: {
    compressed: "Resized in the browser",
    noModelTitle: "The model is not connected yet",
    noModelBody:
      "The lighting check already runs in your browser. Live inference switches on as soon as the model endpoint is set in the environment file.",
    networkError: "The inference service did not answer. Try again in a moment.",
    rateLimited: "Too many requests within a minute. Wait a moment, then run it again.",
    reportTitle: "Detection report",
    photoLabel: "The road photo being analysed",
    summaryArea: "Damaged surface share",
    summaryStatus: "Handling status",
    compareTitle: "Baseline vs modified model",
    compareLead:
      "Findings per class on the photo currently on screen. The modified model adds illumination augmentation and an attention head; the numbers here are still stored examples.",
    compareBase: "Baseline",
    compareImproved: "Modified",
    compareDelta: "Delta",
    compareMissed: "findings that the baseline model missed on this photo.",
    historyTitle: "Analysis history",
    historyLead: "Reports you save stay in this browser only and can be downloaded again at any time.",
    historyEmpty: "No saved report yet. Press “Save to history” on a result to list it here.",
    historySave: "Save to history",
    historySaved: "Saved",
    historyClear: "Clear history",
    stageAria: "Result stage: {count} damage findings, classes {classes}.",
    stageAriaNone: "Result stage: no findings above the confidence threshold.",
    printTitle: "RoadLens — detection report",
    printDate: "Printed",
    printSource: "Result source",
    printSourceSample: "CONTOH — stored example output, not model inference",
    printSourceLive: "LIVE — direct inference from the model endpoint",
  },

  about: {
    title: "About RoadLens",
    lede: "One question, one boundary, one site you can check again.",
    scopeTitle: "Scope",
    scopeBody:
      "The system reads road surface damage from photos taken in clear weather. The output is the damaged area with its class and confidence, not a repair decision.",
    limitsTitle: "What the system does not do",
    limits: [
      "It does not assess the structural condition below the surface.",
      "It does not handle night, rain, or wet roads.",
      "It does not estimate repair costs.",
      "It does not replace a technical inspection by a specialist.",
    ],
    stackTitle: "Stack",
    stack: [
      ["Model", "YOLO26n-seg, instance segmentation"],
      ["Data", "RDD2022, 47,420 images, 6 countries"],
      ["Site", "Next.js 16, TypeScript, plain CSS"],
      ["Inference", "FastAPI + Ultralytics on a GPU service"],
    ],
    timelineTitle: "Stages",
    timeline: [
      ["Data curation", "Clear-weather filtering and splitting by road segment."],
      ["Pseudo-masks", "Initial masks from SAM2, manually corrected on a gold set."],
      ["Training", "Four variants in sequence, one variable per stage."],
      ["Evaluation", "mAP50, mAP50-95, mask IoU, precision, recall, latency."],
      ["Site", "Interface, model integration, and reporting."],
    ],
    contactTitle: "Contact",
    contactBody:
      "For questions about the method, dataset requests, or field testing collaboration.",
    contactAction: "Send an email",
    citeTitle: "Cite this",
    citeBody: "RoadLens: Road Damage Segmentation in Clear Weather. Capstone project, 2026.",
  },
};

export const dict = { id, en };
export type { Locale } from "./config";

export function getDict(locale: "id" | "en"): Dict {
  return dict[locale];
}
