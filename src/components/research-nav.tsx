import Link from "next/link";
import type { Locale } from "@/i18n/config";

const LABELS: Record<Locale, Record<string, string>> = {
  id: {
    "": "Ringkasan",
    dataset: "Dataset",
    metode: "Metode",
    eksperimen: "Eksperimen",
    hasil: "Hasil",
    batasan: "Batasan",
  },
  en: {
    "": "Overview",
    dataset: "Dataset",
    metode: "Method",
    eksperimen: "Experiments",
    hasil: "Results",
    batasan: "Limitations",
  },
};

const ORDER = ["", "dataset", "metode", "eksperimen", "hasil", "batasan"];

export function ResearchNav({ locale, active = "" }: { locale: Locale; active?: string }) {
  const labels = LABELS[locale];
  return (
    <nav className="subnav" aria-label={locale === "id" ? "Bagian riset" : "Research sections"}>
      {ORDER.map((key) => {
        const href = key ? `/${locale}/riset/${key}` : `/${locale}/riset`;
        return (
          <Link key={key} href={href} aria-current={active === key ? "page" : undefined}>
            {labels[key]}
          </Link>
        );
      })}
    </nav>
  );
}
