import type { Locale } from "@/i18n/config";
import type { PhotoKey } from "@/lib/photos";

export type GalleryName =
  | "hub"
  | "dataset"
  | "metode"
  | "eksperimen"
  | "hasil"
  | "batasan"
  | "tentang";

export type GalleryItem = {
  photo: PhotoKey;
  /** when set, the photograph is rendered with the stored example mask (labelled CONTOH) */
  sample?: "pothole" | "alligator" | "crack";
  title: string;
  body: string;
};

export type GalleryContent = {
  title: string;
  lead: string;
  items: GalleryItem[];
};

export type Galleries = Record<GalleryName, GalleryContent>;

const id: Galleries = {
  hub: {
    title: "Empat gejala yang dicari model",
    lead: "Kerusakan permukaan jalan muncul dalam berbagai rupa. Empat foto berlisensi terbuka ini mewakili gejala yang paling sering muncul di data latih dan di lapangan.",
    items: [
      {
        photo: "surabaya",
        title: "Retak memanjang",
        body: "Retakan mengikuti jalur roda di jalan kota; langit berawan.",
      },
      {
        photo: "berlubang",
        title: "Retak buaya dan lubang",
        body: "Kerusakan dalam di badan jalan, dengan sampah plastik di celahnya.",
      },
      {
        photo: "pothole3",
        title: "Lubang di bawah matahari",
        body: "Bidang aspal kering, kontras tinggi, dikelilingi retak buaya.",
      },
      {
        photo: "crack",
        title: "Retak bercabang",
        body: "Permukaan terang dan kering difoto hampir tegak lurus.",
      },
    ],
  },
  dataset: {
    title: "Contoh kondisi yang dituju",
    lead: "Empat foto dengan cahaya siang dan permukaan kering — bukan bagian dari RDD2022, melainkan ilustrasi kondisi yang ingin diwakili protokol kurasi.",
    items: [
      {
        photo: "pothole3",
        title: "Lubang dalam, cahaya langsung",
        body: "Permukaan kering, bayangan pendek, kerusakan terbaca jelas.",
      },
      {
        photo: "pothole",
        title: "Lubang dekat tepi jalan",
        body: "Sinar matahari langsung, tetapi satu bayangan tiang memotong bidang.",
      },
      {
        photo: "alligator",
        title: "Retak rapat pada aspal tua",
        body: "Aspal gelap, celah terisi daun dan rumput; kontras lebih rendah.",
      },
      {
        photo: "crack",
        title: "Retak bercabang, bidang datar",
        body: "Sudut hampir tegak lurus, permukaan terang dan kering.",
      },
    ],
  },
  metode: {
    title: "Dari foto ke topeng",
    lead: "Tiga contoh keluaran tersimpan memperlihatkan bagaimana poligon dan goresan digambar di atas foto. Semua berlabel CONTOH — bukan inferensi langsung.",
    items: [
      {
        photo: "pothole3",
        sample: "pothole",
        title: "Lubang di dalam retak buaya",
        body: "Dua instance: D40 (0,93) berada di dalam bidang D20 (0,71).",
      },
      {
        photo: "alligator",
        sample: "alligator",
        title: "Bidang luas dan goresan",
        body: "D20 (0,88) sebagai poligon, D00 (0,64) sebagai goresan tipis.",
      },
      {
        photo: "crack",
        sample: "crack",
        title: "Dua goresan tipis",
        body: "D10 (0,86) dan D00 (0,79), disimpan sebagai contoh varian dasar.",
      },
      {
        photo: "carisbrooke",
        title: "Di luar lingkup",
        body: "Penghalang dan bayangan menutupi kerusakan; bukan masukan yang sah.",
      },
    ],
  },
  eksperimen: {
    title: "Variasi yang harus diwakili set uji lapangan",
    lead: "Set uji lapangan (150–300 foto Indonesia yang dikumpulkan dari arsip berlisensi terbuka di internet) harus memuat kondisi-kondisi ini, bukan hanya aspal mulus di bawah matahari.",
    items: [
      {
        photo: "pothole",
        title: "Bayangan tiang",
        body: "Matahari langsung, tetapi bayangan memotong sebagian kerusakan.",
      },
      {
        photo: "berlubang",
        title: "Berawan dan benda asing",
        body: "Retak buaya dalam dan lubang; plastik di dalamnya mengubah tekstur.",
      },
      {
        photo: "surabaya",
        title: "Jalan kota, langit berawan",
        body: "Retak memanjang sepanjang jalur roda kendaraan.",
      },
      {
        photo: "carisbrooke",
        title: "Terhalang, miring, mendung",
        body: "Penghalang, bayangan pohon, dan latar bangunan dalam satu bidang.",
      },
    ],
  },
  hasil: {
    title: "Contoh tampilan keluaran",
    lead: "Tiga contoh keluaran tersimpan ditambah satu foto sulit. Semuanya berlabel CONTOH: angka evaluasi tetap menunggu berkas metrik.",
    items: [
      {
        photo: "pothole3",
        sample: "pothole",
        title: "Lubang di dalam retak buaya",
        body: "D40 (0,93) berada di dalam bidang D20 (0,71). Area kecil, keparahan tinggi.",
      },
      {
        photo: "alligator",
        sample: "alligator",
        title: "Bidang retak luas dan retak memanjang",
        body: "D20 (0,88) menutup sepertiga bidang; D00 (0,64) tipis di sisi kanan.",
      },
      {
        photo: "crack",
        sample: "crack",
        title: "Dua goresan tipis",
        body: "D10 (0,86) melintang dan D00 (0,79) memanjang pada aspal kering.",
      },
      {
        photo: "carisbrooke",
        title: "Foto sulit tanpa contoh",
        body: "Bayangan, penghalang, dan langit mendung: tidak ada keluaran contoh yang tersimpan untuk foto ini.",
      },
    ],
  },
  batasan: {
    title: "Foto di sekitar batas sistem",
    lead: "Tidak satu pun foto ini mewakili masukan yang sah untuk protokol cuaca cerah. Masing-masing menunjukkan satu alasan batasan ditulis terbuka.",
    items: [
      {
        photo: "carisbrooke",
        title: "Mendung, terhalang, miring",
        body: "Penghalang menutupi sebagian lubang; bayangan pohon mengubah kontras.",
      },
      {
        photo: "panoramio",
        title: "Jalan pedesaan saat berawan",
        body: "Kerusakan permukaan tidak terlihat pada jarak ini; foto hanya memberi konteks.",
      },
      {
        photo: "berlubang",
        title: "Benda asing di dalam lubang",
        body: "Sampah plastik dan kendaraan yang melintas mengubah rupa kerusakan.",
      },
      {
        photo: "surabaya",
        title: "Bayangan kendaraan",
        body: "Retak memanjang terlihat, tetapi langit berawan dan bayangan memotong bidang.",
      },
    ],
  },
  tentang: {
    title: "Foto contoh dan batasnya",
    lead: "Situs ini memakai delapan foto berlisensi terbuka dari Wikimedia Commons. Empat di antaranya menunjukkan spektrum dari dalam lingkup sampai di luar lingkup.",
    items: [
      {
        photo: "pothole3",
        title: "Dalam lingkup",
        body: "Permukaan kering, cahaya langsung, kerusakan jelas.",
      },
      {
        photo: "alligator",
        title: "Dalam lingkup, kontras rendah",
        body: "Aspal tua gelap dengan retak rapat; tetap terbaca sebagai tekstur.",
      },
      {
        photo: "carisbrooke",
        title: "Di luar lingkup",
        body: "Penghalang, bayangan pohon, sudut miring, langit mendung.",
      },
      {
        photo: "panoramio",
        title: "Konteks saja",
        body: "Jalan pedesaan berawan; tidak memperlihatkan kerusakan permukaan.",
      },
    ],
  },
};

const en: Galleries = {
  hub: {
    title: "Four symptoms the model looks for",
    lead: "Road-surface damage appears in many guises. These four openly licensed photographs stand for the symptoms that recur most in training data and in the field.",
    items: [
      {
        photo: "surabaya",
        title: "Longitudinal cracking",
        body: "Cracks follow the wheel path on a town road under an overcast sky.",
      },
      {
        photo: "berlubang",
        title: "Alligator cracking and a pothole",
        body: "Deep damage in the roadway, with plastic litter caught inside.",
      },
      {
        photo: "pothole3",
        title: "A pothole in direct sun",
        body: "Dry asphalt, high contrast, ringed by alligator cracking.",
      },
      {
        photo: "crack",
        title: "Branching cracks",
        body: "A bright, dry surface photographed almost straight down.",
      },
    ],
  },
  dataset: {
    title: "Examples of the target condition",
    lead: "Four daylight, dry-surface photographs — not part of RDD2022, but illustrations of the condition the curation protocol aims to capture.",
    items: [
      {
        photo: "pothole3",
        title: "Deep pothole, direct light",
        body: "Dry surface, short shadows, damage reads clearly.",
      },
      {
        photo: "pothole",
        title: "Pothole near the kerb",
        body: "Direct sunlight, but a single pole shadow cuts across the frame.",
      },
      {
        photo: "alligator",
        title: "Tight cracks in old asphalt",
        body: "Dark asphalt, gaps filled with leaves and weeds; contrast is lower.",
      },
      {
        photo: "crack",
        title: "Branching cracks, flat field",
        body: "A nearly top-down angle on a bright, dry surface.",
      },
    ],
  },
  metode: {
    title: "From photo to mask",
    lead: "Three stored example outputs show how polygons and strokes sit on top of a photograph. All are labelled CONTOH (example) — not live inference.",
    items: [
      {
        photo: "pothole3",
        sample: "pothole",
        title: "Pothole inside alligator cracking",
        body: "Two instances: D40 (0.93) sits inside the D20 field (0.71).",
      },
      {
        photo: "alligator",
        sample: "alligator",
        title: "Broad field and a stroke",
        body: "D20 (0.88) as a polygon, D00 (0.64) as a thin stroke.",
      },
      {
        photo: "crack",
        sample: "crack",
        title: "Two thin strokes",
        body: "D10 (0.86) and D00 (0.79), stored as a baseline-variant example.",
      },
      {
        photo: "carisbrooke",
        title: "Out of scope",
        body: "Barriers and shadow cover the damage; not a valid input.",
      },
    ],
  },
  eksperimen: {
    title: "Variation the field test set must cover",
    lead: "The field test set (150–300 Indonesian photographs gathered from openly licensed online archives) has to contain these conditions, not only smooth asphalt in full sun.",
    items: [
      {
        photo: "pothole",
        title: "Pole shadow",
        body: "Direct sun, but a shadow crosses part of the damage.",
      },
      {
        photo: "berlubang",
        title: "Overcast and litter",
        body: "Deep alligator cracks and a pothole; plastic inside changes the texture.",
      },
      {
        photo: "surabaya",
        title: "Town road, overcast sky",
        body: "Longitudinal cracks along the wheel path.",
      },
      {
        photo: "carisbrooke",
        title: "Obstructed, oblique, overcast",
        body: "Barriers, tree shadow, and a built background in one frame.",
      },
    ],
  },
  hasil: {
    title: "Example output screens",
    lead: "Three stored example outputs plus one hard photograph. All are labelled CONTOH (example): evaluation numbers still wait for the metrics file.",
    items: [
      {
        photo: "pothole3",
        sample: "pothole",
        title: "Pothole inside alligator cracking",
        body: "D40 (0.93) sits inside the D20 field (0.71). Small area, high severity.",
      },
      {
        photo: "alligator",
        sample: "alligator",
        title: "Broad cracked field and a longitudinal crack",
        body: "D20 (0.88) covers a third of the frame; a thin D00 (0.64) runs down the right.",
      },
      {
        photo: "crack",
        sample: "crack",
        title: "Two thin strokes",
        body: "D10 (0.86) transverse and D00 (0.79) longitudinal on dry asphalt.",
      },
      {
        photo: "carisbrooke",
        title: "A hard photo with no example",
        body: "Shadow, barriers, and an overcast sky: no stored example output exists for this photograph.",
      },
    ],
  },
  batasan: {
    title: "Photographs around the system's limits",
    lead: "None of these photographs is a valid input for the clear-weather protocol. Each shows one reason the limitations are stated plainly.",
    items: [
      {
        photo: "carisbrooke",
        title: "Overcast, obstructed, oblique",
        body: "Barriers cover part of the pothole; tree shadow changes contrast.",
      },
      {
        photo: "panoramio",
        title: "Rural road under cloud",
        body: "Surface damage is not visible at this distance; the photo only gives context.",
      },
      {
        photo: "berlubang",
        title: "Litter inside the pothole",
        body: "Plastic litter and passing traffic change how the damage looks.",
      },
      {
        photo: "surabaya",
        title: "Vehicle shadows",
        body: "Longitudinal cracks show, but the sky is overcast and shadows cut across the frame.",
      },
    ],
  },
  tentang: {
    title: "Example photographs and their limits",
    lead: "This site uses eight openly licensed photographs from Wikimedia Commons. Four of them span the range from in scope to out of scope.",
    items: [
      {
        photo: "pothole3",
        title: "In scope",
        body: "Dry surface, direct light, clear damage.",
      },
      {
        photo: "alligator",
        title: "In scope, low contrast",
        body: "Dark old asphalt with tight cracks; still legible as texture.",
      },
      {
        photo: "carisbrooke",
        title: "Out of scope",
        body: "Barriers, tree shadow, an oblique angle, an overcast sky.",
      },
      {
        photo: "panoramio",
        title: "Context only",
        body: "A rural road under cloud; no surface damage is visible.",
      },
    ],
  },
};

export const GALLERIES: Record<Locale, Galleries> = { id, en };
