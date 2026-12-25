import type { Locale } from "@/i18n/config";

export type PhotoKey =
  | "pothole3"
  | "pothole"
  | "alligator"
  | "crack"
  | "carisbrooke"
  | "panoramio"
  | "surabaya"
  | "berlubang";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
  credit: string;
  href: string;
};

/** Real, openly licensed road-surface photographs kept in /public/img (see credits.json). */
export const PHOTOS: Record<PhotoKey, Photo> = {
  pothole3: {
    src: "/img/newport-whitepit-lane-pot-hole-3.webp",
    width: 1024,
    height: 768,
    alt: {
      id: "Lubang dalam di jalan beraspal di bawah sinar matahari langsung, dikelilingi retak buaya.",
      en: "A deep pothole in an asphalt road under direct sunlight, ringed by alligator cracking.",
    },
    credit: "Editor5807, CC BY 3.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=11776582",
  },
  pothole: {
    src: "/img/newport-whitepit-lane-pot-hole.webp",
    width: 1024,
    height: 768,
    alt: {
      id: "Lubang dekat tepi jalan beraspal; bayangan tiang memotong sebagian bidang foto.",
      en: "A pothole near the kerb of an asphalt road; a pole's shadow cuts across part of the frame.",
    },
    credit: "Editor5807, CC BY 3.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=11776596",
  },
  alligator: {
    src: "/img/asphalt-cracks-42291397720.webp",
    width: 1024,
    height: 684,
    alt: {
      id: "Retak rapat pada aspal tua berwarna gelap; celahnya terisi daun dan rumput kecil.",
      en: "Tight cracks in dark old asphalt; the gaps hold leaves and small weeds.",
    },
    credit: "Tony Webster, CC BY 2.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=71716913",
  },
  crack: {
    src: "/img/002-damaged-road-surface-background-cracked-asphalt.webp",
    width: 1024,
    height: 683,
    alt: {
      id: "Retak bercabang pada permukaan aspal terang dan kering, difoto hampir tegak lurus.",
      en: "Branching cracks on a bright, dry asphalt surface, photographed almost straight down.",
    },
    credit: "Marek Ślusarczyk, CC BY 3.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=156854517",
  },
  carisbrooke: {
    src: "/img/newport-carisbrooke-road-pothole.webp",
    width: 1024,
    height: 768,
    alt: {
      id: "Lubang di jalan lingkungan yang dipagari penghalang hijau, langit mendung, latar rumah bata.",
      en: "A pothole on a residential road fenced off with green barriers, under an overcast sky with brick houses behind.",
    },
    credit: "Editor5807, CC BY 3.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=12437129",
  },
  panoramio: {
    src: "/img/asphalt-road-panoramio-jpg.webp",
    width: 1024,
    height: 682,
    alt: {
      id: "Jalan pedesaan beraspal membelah perbukitan hijau di bawah langit berawan.",
      en: "A rural asphalt road cutting through green hills under a cloudy sky.",
    },
    credit: "Вячеслав Ребров, CC BY 3.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=54715879",
  },
  surabaya: {
    src: "/img/foto-jalan-rusak-di-suatu-daerah-kota.webp",
    width: 1024,
    height: 576,
    alt: {
      id: "Retak memanjang mengikuti jejak roda di jalan aspal kota, dengan rumput tinggi di tepi kanan.",
      en: "Longitudinal cracks following the wheel path of a city asphalt road, with tall grass on the right verge.",
    },
    credit: "MR Bang Jago, CC BY 4.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/w/index.php?curid=150318129",
  },
  berlubang: {
    src: "/img/jalan-rusak-berlubang-img20260420173247.jpg",
    width: 1920,
    height: 1440,
    alt: {
      id: "Retak buaya dan lubang di jalan kota dengan potongan plastik hijau di dalamnya dan sepeda motor melintas.",
      en: "Alligator cracking and a pothole on a town road with a strip of green plastic inside and a motorbike passing.",
    },
    credit: "YT Arty, CC BY-SA 4.0, Wikimedia Commons",
    href: "https://commons.wikimedia.org/wiki/Special:Redirect/page/189838214",
  },
};
