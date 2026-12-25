import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { CONTACT_EMAIL, OWNER } from "@/lib/site";

/** Every photograph used on the site, with the author and licence recorded in public/img/credits.json. */
const PHOTOS = [
  {
    title: "Newport Whitepit Lane pot hole 3",
    author: "Editor5807",
    license: "CC BY 3.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=11776582",
  },
  {
    title: "Newport Whitepit Lane pot hole",
    author: "Editor5807",
    license: "CC BY 3.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=11776596",
  },
  {
    title: "Asphalt Cracks (42291397720)",
    author: "Tony Webster",
    license: "CC BY 2.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=71716913",
  },
  {
    title: "002 Damaged road surface background",
    author: "Marek Ślusarczyk",
    license: "CC BY 3.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=156854517",
  },
  {
    title: "Newport Carisbrooke Road pothole",
    author: "Editor5807",
    license: "CC BY 3.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=12437129",
  },
  {
    title: "Asphalt road — panoramio",
    author: "Вячеслав Ребров",
    license: "CC BY 3.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=54715879",
  },
  {
    title: "Foto Jalan Rusak di Suatu Daerah Kota Surabaya",
    author: "MR Bang Jago",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/w/index.php?curid=150318129",
  },
  {
    title: "Jalan rusak berlubang (IMG20260420173247)",
    author: "YT Arty",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/Special:Redirect/page/189838214",
  },
];

export function SiteFooter({ locale }: { locale: Locale }) {
  const d = getDict(locale).footer;
  const n = getDict(locale).nav;
  const base = `/${locale}`;

  return (
    <footer className="foot">
      <div className="shell">
        <p className="foot__name" aria-hidden="true" data-ui>
          RoadLens
        </p>

        <div className="foot__cols">
          <div>
            <h4>RoadLens</h4>
            <p>{d.about}</p>
            <p style={{ marginTop: 12, color: "#9c9a91" }}>{d.disclaimer}</p>
          </div>

          <div>
            <h4>{d.navTitle}</h4>
            <ul>
              <li>
                <Link href={`${base}/demo`}>{n.demo}</Link>
              </li>
              <li>
                <Link href={`${base}/laporan`}>{n.reports}</Link>
              </li>
              <li>
                <Link href={`${base}/riset`}>{n.research}</Link>
              </li>
              <li>
                <Link href={`${base}/riset/dataset`}>{n.dataset}</Link>
              </li>
              <li>
                <Link href={`${base}/riset/eksperimen`}>{locale === "id" ? "Eksperimen" : "Experiments"}</Link>
              </li>
              <li>
                <Link href={`${base}/riset/hasil`}>{n.results}</Link>
              </li>
              <li>
                <Link href={`${base}/riset/batasan`}>{locale === "id" ? "Batasan" : "Limitations"}</Link>
              </li>
              <li>
                <Link href={`${base}/tentang`}>{n.about}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>{d.contactTitle}</h4>
            <p>{d.contact}</p>
            <p style={{ marginTop: 10, color: "#e6e4dd" }}>
              {OWNER.author} · {OWNER.institution}
              <br />
              <a href={`mailto:${CONTACT_EMAIL}`} style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>

        <div className="foot__base">
          <span>
            © {new Date().getFullYear()} RoadLens · {d.rights}
          </span>
          <span>Next.js 16 · YOLO26n-seg · PDD2026</span>
        </div>

        <p className="foot__credits">
          <strong style={{ color: "#b9b7ae" }}>{d.creditTitle}.</strong> {d.credit}{" "}
          {PHOTOS.map((p, i) => (
            <span key={p.title}>
              {i > 0 ? " · " : ""}
              <a href={p.href} target="_blank" rel="noreferrer noopener" style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>
                {p.title}
              </a>{" "}
              — {p.author}, {p.license}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
