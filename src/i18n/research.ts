const id = {
  hub: {
    title: "Riset",
    lede: "Satu pertanyaan penelitian, dijawab lewat empat bagian yang bisa diperiksa ulang: data, metode, eksperimen, hasil.",
    questionLabel: "Pertanyaan penelitian",
    question:
      "Seberapa baik model segmentasi instan mendeteksi dan mengukur area kerusakan jalan pada citra cuaca cerah, dan apakah kurasi data serta augmentasi iluminasi meningkatkan hasilnya?",
    cards: [
      {
        href: "/riset/dataset",
        title: "Dataset & kurasi",
        blurb: "PDD2026 (Lampung, Indonesia), protokol penyaringan cuaca cerah, dan anotasi poligon.",
        meta: "6.332 citra · 1024×1024 · 5 kelas",
      },
      {
        href: "/riset/metode",
        title: "Metode",
        blurb: "Alur dari foto ke laporan, arsitektur model, dan konfigurasi latih.",
        meta: "YOLO26n-seg · 4 tahap",
      },
      {
        href: "/riset/eksperimen",
        title: "Eksperimen",
        blurb: "Empat varian berurutan, satu variabel berubah tiap tahap, plus mode kegagalan.",
        meta: "E0 sampai E3",
      },
      {
        href: "/riset/hasil",
        title: "Hasil & evaluasi",
        blurb: "Papan skor, rincian per kelas, dan cara metrik dihitung.",
        meta: "mAP · IoU · latensi",
      },
      {
        href: "/riset/batasan",
        title: "Batasan",
        blurb: "Di mana sistem berhenti, dan apa yang dikerjakan berikutnya.",
        meta: "Lingkup · keberlanjutan",
      },
    ],
    loopTitle: "Alur kerja riset",
    loop: [
      ["Kurasi", "Saring data cuaca cerah dengan ambang terukur."],
      ["Anotasi", "Gunakan poligon pixel-level bawaan PDD2026 (format YOLO-Seg) dan audit kualitas."],
      ["Latih", "Satu variabel berubah di tiap varian."],
      ["Uji", "Evaluasi pada set uji tersimpan dan set uji lapangan Indonesia."],
      ["Laporkan", "Angka masuk berkas evaluasi, situs membacanya."],
    ],
  },

  dataset: {
    title: "Dataset & kurasi",
    lede: "PDD2026 berisi 6.332 citra RGB (1024×1024) dari jalan beraspal di Lampung, Indonesia, seluruhnya beranotasi poligon pixel-level format YOLO-Seg untuk lima kelas deformasi permukaan.",
    facts: [
      { v: "6.332", l: "citra PDD2026" },
      { v: "1024²", l: "resolusi RGB" },
      { v: "5", l: "kelas deformasi" },
      { v: "4.450", l: "citra latih (70%)" },
    ],
    sourceTitle: "Sumber data",
    sourceBody:
      "Pavement Deformation Dataset 2026 (PDD2026, Mendeley Data DOI 10.17632/fgtjn9kjkd) dikumpulkan di Provinsi Lampung, Indonesia memakai beberapa kamera (Logitech C925e, Intel RealSense D455, GoPro HERO10, dan Samsung Galaxy A55). Lima kelasnya adalah: 0 Depression (Ambles), 1 Rutting (Alur), 2 Upheaval (Sungkur), 3 Pothole (Lubang), dan 4 Patching (Tambalan).",
    sourceNote: "Dataset sudah mencakup jalan Indonesia dan sudah menyediakan mask poligon pixel-level; fokus kurasi di sini adalah menyaring kondisi cahaya cerah.",
    annotationTitle: "Anotasi poligon bawaan",
    annotationBody:
      "Seluruh citra PDD2026 dianotasi manual menggunakan poligon di CVAT dan diekspor langsung ke format YOLO-Seg (.txt + data.yaml). Tidak diperlukan pembuatan pseudo-mask tambahan, sehingga audit kualitas difokuskan pada konsistensi batas poligon dan sebaran tiap kelas.",
    annotationNote: "Pembagian bawaan: 4.450 latih (70%), 1.282 validasi (20%), dan 600 uji (10%).",
    protocolTitle: "Protokol cuaca cerah",
    protocolBody:
      "Citra lolos hanya jika memenuhi tiga ambang berikut, lalu diperiksa ulang secara visual. Ambang ini yang membuat klaim cuaca cerah bisa dipertanggungjawabkan.",
    protocolHead: ["Kriteria", "Ambang", "Alasan"],
    protocolRows: [
      ["Luminans rata-rata (kanal V)", "≥ 0,55", "Menolak citra mendung dan senja"],
      ["Rasio area kilau (V ≥ 0,95)", "≤ 8%", "Membatasi silau matahari langsung"],
      ["Rasio area bayangan (V ≤ 0,20)", "≤ 15%", "Membatasi bayangan berat"],
    ],
    protocolNote: "Ambang adalah nilai awal; nilai akhir ditetapkan setelah memeriksa sebaran data.",
    splitTitle: "Pemisahan data",
    splitBody:
      "Data dibagi berdasarkan segmen jalan atau identitas video, bukan acak per citra. Dua bingkai berurutan dari jalan yang sama tidak boleh muncul di latih dan uji sekaligus.",
    splitPoints: [
      "Kelompok berdasarkan segmen jalan, bukan indeks citra.",
      "Set uji disimpan terpisah sejak awal dan tidak pernah ikut dilatih.",
      "Set uji lapangan Indonesia berdiri sendiri sebagai uji generalisasi.",
    ],
    localTitle: "Set uji lapangan",
    localBody:
      "Sebanyak 150–300 foto jalan di Indonesia dikumpulkan dari foto berlisensi terbuka yang sudah tersedia di internet, seperti Wikimedia Commons dan arsip sejenis. Dipilih foto siang cerah dari beberapa kota dengan sudut dan perangkat yang bervariasi, dan lisensi tiap foto dicatat. Set ini tidak dipakai melatih; ia hanya dipakai menguji apakah model terbaca di jalan yang berbeda dari data latih.",
    pendingNote: "Sebaran kelas dan hasil saring cuaca cerah akan diisi setelah audit dataset selesai.",
  },

  method: {
    title: "Metode",
    lede: "Satu foto melewati lima tahap sebelum menjadi laporan. Tidak ada pra-proses manual, dan setiap tahap bisa diperiksa keluarannya.",
    pipeTitle: "Alur dari foto ke laporan",
    pipe: [
      { stage: "Masuk", items: ["Foto jalan"], note: "JPG atau PNG" },
      { stage: "Pra-proses", items: ["Perbaikan orientasi EXIF", "Perkecil ke 1600 px", "Kompresi di peramban"], note: "Sisi klien" },
      { stage: "Model", items: ["YOLO26n-seg", "Mask per instance"], note: "Sisi GPU" },
      { stage: "Pasca-proses", items: ["Ambang keyakinan", "Poligon disederhanakan", "Skor keparahan"], note: "Sisi klien" },
      { stage: "Keluaran", items: ["Overlay", "Tabel instance", "Laporan"], note: "Siap diunduh" },
    ],
    archTitle: "Arsitektur",
    archBody:
      "Model dasar adalah YOLO26n-seg, keluarga segmentasi instance terbaru Ultralytics. Varian n dipilih karena tujuannya inferensi cepat, bukan akurasi tertinggi tanpa batas.",
    archFacts: [
      ["Keluaran", "Mask per instance + kotak + kelas"],
      ["Kepala", "End-to-end, tanpa NMS"],
      ["Perubahan", "Augmentasi iluminasi, modul perhatian, TTA"],
      ["Ukuran", "Varian n, sekitar 2,7 juta parameter pada baseline"],
    ],
    variantsTitle: "Varian yang diuji",
    variantsHead: ["Kode", "Nama", "Yang berubah"],
    variants: [
      ["E0", "Baseline", "Bobot COCO, augmentasi bawaan"],
      ["E1", "Augmentasi iluminasi", "Simulasi silau, bayangan, variasi HSV"],
      ["E2", "Modul perhatian", "CBAM pada leher jaringan"],
      ["E3", "TTA", "Pengujian multi-skala saat inferensi"],
    ],
    configTitle: "Konfigurasi latih",
    configNote: "Nilai awal yang dipakai; konfigurasi final dicatat di berkas eksperimen.",
    configCode: `model: yolo26n-seg.pt
imgsz: 640
epochs: 100
batch: 16
optimizer: AdamW
lr0: 0.001
patience: 20
seed: 42
task: segment`,
    reproTitle: "Reproduksibilitas",
    reproPoints: [
      "Benih acak tetap dan versi pustaka dicatat.",
      "Berkas pemisahan data disimpan bersama repositori.",
      "Bobot akhir dan hash berkas dicantumkan pada laporan.",
    ],
  },

  experiments: {
    title: "Eksperimen",
    lede: "Empat varian disusun berurutan supaya tiap perubahan bisa dinilai sendiri. Satu variabel berubah di setiap tahap.",
    designTitle: "Rancangan",
    designBody:
      "E0 adalah baseline. Setiap tahap menambah tepat satu hal di atas tahap sebelumnya, sehingga selisih skor bisa diatribusikan ke perubahan itu, bukan ke campuran beberapa hal.",
    whyTitle: "Mengapa tiap tahap",
    why: [
      ["E0", "Mengukur kemampuan awal tanpa campur tangan."],
      ["E1", "Menguji apakah simulasi cahaya membantu model tahan terhadap silau dan bayangan."],
      ["E2", "Menguji apakah perhatian spasial membantu menemukan retak tipis di latar bertekstur."],
      ["E3", "Menguji apakah pengujian multi-skala menambah akurasi sepadan tambahan waktunya."],
    ],
    tableTitle: "Papan eksperimen",
    tableHead: ["Kode", "Varian", "mAP50", "mAP50-95", "Presisi", "Recall", "IoU", "Latensi"],
    pendingNote: "Papan ini dibaca dari berkas evaluasi. Selama pelatihan belum selesai, sel diisi tanda hubung.",
    failureTitle: "Mode kegagalan yang diantisipasi",
    failureBody:
      "Daftar ini disusun sebelum pengujian, dari sifat data dan lingkup cuaca cerah. Setelah pengujian, tiap butir diberi contoh citra nyata.",
    failures: [
      ["Bayangan pohon atau bangunan", "Tepi retak tenggelam ke area gelap dan terlewat."],
      ["Silau di permukaan aspal", "Area terang menutupi tekstur retak di bawahnya."],
      ["Retak rambut sangat tipis", "Lebih sempit dari resolusi efektif setelah diperkecil."],
      ["Terhalang marka atau kendaraan", "Sebagian kerusakan tidak terlihat pada bingkai."],
      ["Aspal gelap seragam", "Kontras rendah antara retak dan permukaan."],
    ],
  },

  results: {
    title: "Hasil & evaluasi",
    lede: "Semua angka di halaman ini dibaca dari satu berkas evaluasi. Tidak ada yang diketik manual, dan sel kosong tetap kosong.",
    boardTitle: "Papan skor",
    boardHead: ["Metrik", "Nilai", "Arti"],
    boardRows: [
      ["mAP50", "Rata-rata presisi pada IoU 0,50"],
      ["mAP50-95", "Rata-rata presisi pada IoU 0,50 sampai 0,95"],
      ["mIoU", "Rata-rata IoU mask terhadap ground truth"],
      ["Presisi", "Proporsi deteksi yang benar"],
      ["Recall", "Proporsi kerusakan yang berhasil ditemukan"],
      ["Latensi", "Waktu inferensi per citra"],
    ],
    perClassTitle: "Per kelas",
    perClassBody:
      "Kelas dengan area besar seperti lubang cenderung lebih mudah; retak melintang yang tipis dan pendek biasanya paling sulit.",
    perClassHead: ["Kelas", "Nama", "Presisi", "Recall", "mAP50", "IoU"],
    latencyTitle: "Latensi",
    latencyBody:
      "Diukur pada citra 640 px, dirata-rata setelah pemanasan. Angka perangkat keras dicantumkan bersama hasilnya.",
    latencyHead: ["Lingkungan", "Waktu", "Catatan"],
    latencyRows: [
      ["GPU layanan", "—", "Inferensi utama"],
      ["CPU", "—", "Mode cadangan"],
      ["Peramban (ONNX)", "—", "Mode luring"],
    ],
    calTitle: "Cara metrik dihitung",
    cal: [
      ["Presisi", "Deteksi benar dibagi seluruh deteksi pada ambang tertentu."],
      ["Recall", "Deteksi benar dibagi seluruh kerusakan pada ground truth."],
      ["mAP50", "Luas di bawah kurva presisi-recall, cocok bila tumpang tindih ≥ 0,50."],
      ["mAP50-95", "Rata-rata mAP pada sepuluh ambang IoU, lebih ketat."],
      ["IoU mask", "Luas irisan dibagi luas gabungan antara mask prediksi dan ground truth."],
    ],
    statusNote: "Papan skor akan terisi otomatis setelah berkas evaluasi final dimasukkan.",
  },

  limits: {
    title: "Batasan",
    lede: "Sistem yang jujur menyebut di mana ia berhenti. Bagian ini mencatat batas lingkup, batas teknis, dan pekerjaan berikutnya.",
    scopeTitle: "Batas lingkup",
    scope: [
      "Hanya untuk foto pada kondisi cuaca cerah.",
      "Hanya menyegmentasi kerusakan permukaan jalan.",
      "Jenis kerusakan mengikuti empat kelas pada dataset.",
      "Keluaran adalah identifikasi awal, bukan penilaian struktural.",
    ],
    techTitle: "Batas teknis",
    tech: [
      "Silau dan bayangan ekstrem tetap bisa menurunkan akurasi meski cuaca cerah.",
      "Sudut dan jarak pengambilan foto memengaruhi ukuran area yang terbaca.",
      "Retak yang lebih tipis dari resolusi efektif tidak terdeteksi.",
      "Pembatasan cuaca tidak membuat model lebih ringan dengan sendirinya.",
    ],
    nextTitle: "Pekerjaan berikutnya",
    next: [
      "Menambah variasi kondisi cahaya setelah lingkup cerah terbukti stabil.",
      "Menguji generalisasi pada kota lain dan perangkat ponsel lain.",
      "Menambah lokasi dan penyimpanan laporan bila diperlukan.",
      "Membandingkan dengan arsitektur segmentasi lain pada protokol yang sama.",
    ],
    caveat:
      "Pembatasan cuaca saja belum cukup menjadi kebaruan. Kebaruan penelitian ini bertumpu pada protokol kurasi iluminasi PDD2026, augmentasi kondisi cahaya terarah, dan perbandingan varian yang terkendali.",
  },
};

export type ResearchDict = typeof id;

const en: ResearchDict = {
  hub: {
    title: "Research",
    lede: "One research question, answered through four parts you can check again: data, method, experiments, results.",
    questionLabel: "Research question",
    question:
      "How well does an instant segmentation model detect and measure road damage in clear-weather images, and do data curation and illumination augmentation improve the result?",
    cards: [
      {
        href: "/riset/dataset",
        title: "Dataset & curation",
        blurb: "PDD2026 (Lampung, Indonesia), the clear-weather filter protocol, and polygon annotations.",
        meta: "6,332 images · 1024×1024 · 5 classes",
      },
      {
        href: "/riset/metode",
        title: "Method",
        blurb: "The path from photo to report, the model architecture, and the training setup.",
        meta: "YOLO26n-seg · 4 stages",
      },
      {
        href: "/riset/eksperimen",
        title: "Experiments",
        blurb: "Four variants in sequence, one variable per stage, plus failure modes.",
        meta: "E0 through E3",
      },
      {
        href: "/riset/hasil",
        title: "Results & evaluation",
        blurb: "The scoreboard, the per-class breakdown, and how each metric is computed.",
        meta: "mAP · IoU · latency",
      },
      {
        href: "/riset/batasan",
        title: "Limitations",
        blurb: "Where the system stops, and what gets done next.",
        meta: "Scope · future work",
      },
    ],
    loopTitle: "Research workflow",
    loop: [
      ["Curate", "Filter clear-weather data with measured thresholds."],
      ["Annotate", "Use PDD2026's built-in pixel-level polygons (YOLO-Seg) and audit quality."],
      ["Train", "One variable changes per variant."],
      ["Test", "Evaluate on the held-out test set and the Indonesian field set."],
      ["Report", "Numbers go into the evaluation file, the site reads it."],
    ],
  },

  dataset: {
    title: "Dataset & curation",
    lede: "PDD2026 holds 6,332 RGB images (1024×1024) from asphalt roads in Lampung, Indonesia, fully annotated with pixel-level YOLO-Seg polygons across five pavement deformation classes.",
    facts: [
      { v: "6,332", l: "PDD2026 images" },
      { v: "1024²", l: "RGB resolution" },
      { v: "5", l: "deformation classes" },
      { v: "4,450", l: "train images (70%)" },
    ],
    sourceTitle: "Data source",
    sourceBody:
      "The Pavement Deformation Dataset 2026 (PDD2026, Mendeley Data DOI 10.17632/fgtjn9kjkd) was collected in Lampung Province, Indonesia using multiple devices (Logitech C925e, Intel RealSense D455, GoPro HERO10, and Samsung Galaxy A55). Its five classes are: 0 Depression, 1 Rutting, 2 Upheaval, 3 Pothole, and 4 Patching.",
    sourceNote: "The dataset already covers Indonesian roads with pixel-level polygon masks; curation focuses on auditing and filtering clear-weather lighting.",
    annotationTitle: "Built-in polygon annotations",
    annotationBody:
      "Every PDD2026 image was manually polygon-annotated in CVAT and exported directly in YOLO-Seg format (.txt + data.yaml). No extra pseudo-mask generation is needed, so quality checks focus on boundary consistency and class balance.",
    annotationNote: "Standard split: 4,450 train (70%), 1,282 validation (20%), and 600 test (10%).",
    protocolTitle: "Clear-weather protocol",
    protocolBody:
      "An image passes only if it meets all three thresholds below, then a visual check. These thresholds are what make the clear-weather claim defensible.",
    protocolHead: ["Criterion", "Threshold", "Why"],
    protocolRows: [
      ["Mean luminance (V channel)", "≥ 0.55", "Rejects overcast and dusk images"],
      ["Highlight area ratio (V ≥ 0.95)", "≤ 8%", "Limits direct sun glare"],
      ["Shadow area ratio (V ≤ 0.20)", "≤ 15%", "Limits heavy shadow"],
    ],
    protocolNote: "Thresholds are starting values; final values are set after inspecting the data distribution.",
    splitTitle: "Data split",
    splitBody:
      "Data is split by road segment or video identity, not randomly per image. Two consecutive frames of the same road must not appear in both training and test.",
    splitPoints: [
      "Grouped by road segment, not by image index.",
      "The test set is held out from the start and never trained on.",
      "The Indonesian field test set stands alone as a generalisation test.",
    ],
    localTitle: "Field test set",
    localBody:
      "150–300 photos of Indonesian roads are compiled from openly licensed photos already available online, such as Wikimedia Commons and similar archives. Clear-daylight photos from several cities with varied angles and devices are selected, and each photo's licence is recorded. This set is never trained on; it only tests whether the model reads a road unlike its training data.",
    pendingNote: "Class balance and clear-weather filter counts will be filled once dataset auditing completes.",
  },

  method: {
    title: "Method",
    lede: "One photo passes five stages before it becomes a report. There is no manual pre-processing, and every stage's output can be checked.",
    pipeTitle: "The path from photo to report",
    pipe: [
      { stage: "Input", items: ["Road photo"], note: "JPG or PNG" },
      { stage: "Pre-process", items: ["EXIF orientation fix", "Resize to 1600 px", "Compress in browser"], note: "Client side" },
      { stage: "Model", items: ["YOLO26n-seg", "Mask per instance"], note: "GPU side" },
      { stage: "Post-process", items: ["Confidence threshold", "Simplified polygons", "Severity score"], note: "Client side" },
      { stage: "Output", items: ["Overlay", "Instance table", "Report"], note: "Ready to export" },
    ],
    archTitle: "Architecture",
    archBody:
      "The base model is YOLO26n-seg, the latest instance segmentation family from Ultralytics. The n variant is chosen because the goal is fast inference, not the highest accuracy at any cost.",
    archFacts: [
      ["Output", "Mask per instance + box + class"],
      ["Head", "End-to-end, no NMS"],
      ["Changes", "Illumination augmentation, attention module, TTA"],
      ["Size", "n variant, around 2.7 million parameters at baseline"],
    ],
    variantsTitle: "Variants tested",
    variantsHead: ["Code", "Name", "What changes"],
    variants: [
      ["E0", "Baseline", "COCO weights, default augmentation"],
      ["E1", "Illumination augmentation", "Simulated glare, shadow, HSV variation"],
      ["E2", "Attention module", "CBAM on the network neck"],
      ["E3", "TTA", "Multi-scale testing at inference"],
    ],
    configTitle: "Training configuration",
    configNote: "Starting values; the final configuration is recorded in the experiment file.",
    configCode: `model: yolo26n-seg.pt
imgsz: 640
epochs: 100
batch: 16
optimizer: AdamW
lr0: 0.001
patience: 20
seed: 42
task: segment`,
    reproTitle: "Reproducibility",
    reproPoints: [
      "Fixed random seed and recorded library versions.",
      "Data split files are stored with the repository.",
      "Final weights and file hashes are listed in the report.",
    ],
  },

  experiments: {
    title: "Experiments",
    lede: "Four variants are run in sequence so each change can be judged on its own. One variable changes per stage.",
    designTitle: "Design",
    designBody:
      "E0 is the baseline. Each stage adds exactly one thing on top of the previous one, so a score difference can be attributed to that change rather than to several mixed together.",
    whyTitle: "Why each stage",
    why: [
      ["E0", "Measures the starting ability with no intervention."],
      ["E1", "Tests whether simulated lighting helps the model resist glare and shadow."],
      ["E2", "Tests whether spatial attention helps find thin cracks on textured ground."],
      ["E3", "Tests whether multi-scale testing adds accuracy worth the extra time."],
    ],
    tableTitle: "Experiment board",
    tableHead: ["Code", "Variant", "mAP50", "mAP50-95", "Precision", "Recall", "IoU", "Latency"],
    pendingNote: "This board is read from the evaluation file. While training is unfinished, cells show a dash.",
    failureTitle: "Anticipated failure modes",
    failureBody:
      "This list was written before testing, from the nature of the data and the clear-weather scope. After testing, each item gets a real image example.",
    failures: [
      ["Tree or building shadow", "Crack edges sink into the dark area and get missed."],
      ["Glare on asphalt", "A bright patch hides the crack texture beneath it."],
      ["Very thin hairline crack", "Narrower than the effective resolution after resizing."],
      ["Blocked by marking or vehicle", "Part of the damage is not visible in the frame."],
      ["Uniform dark asphalt", "Low contrast between crack and surface."],
    ],
  },

  results: {
    title: "Results & evaluation",
    lede: "Every number on this page is read from one evaluation file. Nothing is typed by hand, and an empty cell stays empty.",
    boardTitle: "Scoreboard",
    boardHead: ["Metric", "Value", "Meaning"],
    boardRows: [
      ["mAP50", "Mean average precision at IoU 0.50"],
      ["mAP50-95", "Mean average precision across IoU 0.50 to 0.95"],
      ["mIoU", "Mean mask IoU against ground truth"],
      ["Precision", "Share of detections that are correct"],
      ["Recall", "Share of damage successfully found"],
      ["Latency", "Inference time per image"],
    ],
    perClassTitle: "Per class",
    perClassBody:
      "Large-area classes like potholes tend to be easier; thin, short transverse cracks are usually the hardest.",
    perClassHead: ["Class", "Name", "Precision", "Recall", "mAP50", "IoU"],
    latencyTitle: "Latency",
    latencyBody:
      "Measured on 640 px images, averaged after warm-up. Hardware is listed alongside the result.",
    latencyHead: ["Environment", "Time", "Note"],
    latencyRows: [
      ["Hosted GPU", "—", "Primary inference"],
      ["CPU", "—", "Fallback mode"],
      ["Browser (ONNX)", "—", "Offline mode"],
    ],
    calTitle: "How metrics are computed",
    cal: [
      ["Precision", "Correct detections divided by all detections at a threshold."],
      ["Recall", "Correct detections divided by all damage in the ground truth."],
      ["mAP50", "Area under the precision-recall curve, overlap ≥ 0.50."],
      ["mAP50-95", "Average mAP across ten IoU thresholds, stricter."],
      ["Mask IoU", "Intersection over union between predicted mask and ground truth."],
    ],
    statusNote: "The scoreboard fills automatically once the final evaluation file is dropped in.",
  },

  limits: {
    title: "Limitations",
    lede: "An honest system says where it stops. This section records scope limits, technical limits, and what comes next.",
    scopeTitle: "Scope limits",
    scope: [
      "Only photos taken in clear weather.",
      "Only road surface damage is segmented.",
      "Damage types follow the four dataset classes.",
      "Output is an early identification, not a structural assessment.",
    ],
    techTitle: "Technical limits",
    tech: [
      "Extreme glare and shadow can still lower accuracy even in clear weather.",
      "Photo angle and distance affect how much damaged area is readable.",
      "Cracks thinner than the effective resolution go undetected.",
      "Restricting the weather does not by itself make the model lighter.",
    ],
    nextTitle: "Future work",
    next: [
      "Add more lighting conditions once the clear scope proves stable.",
      "Test generalisation to other cities and other phones.",
      "Add location and report storage if needed.",
      "Compare against other segmentation architectures on the same protocol.",
    ],
    caveat:
      "A weather restriction alone is not a contribution. The novelty here rests on the PDD2026 lighting curation protocol, targeted illumination augmentation, and controlled variant comparison.",
  },
};

export const research = { id, en };
