import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Libre_Franklin, Source_Serif_4 } from "next/font/google";
import "../globals.css";
import { isLocale, locales } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { RevealObserver } from "@/components/reveal-observer";
import { MotionFx } from "@/components/motion-fx";

const display = Libre_Franklin({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const text = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-text",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#dfdedb" },
    { media: "(prefers-color-scheme: dark)", color: "#1f1e19" },
  ],
  width: "device-width",
  initialScale: 1,
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: d.meta.title,
    description: d.meta.description,
    applicationName: SITE_NAME,
    robots: { index: true, follow: true },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        id: "/id",
        en: "/en",
        "x-default": "/id",
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "id" ? "id_ID" : "en_US",
      title: d.meta.title,
      description: d.meta.description,
      url: `${SITE_URL}/${locale}`,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: d.meta.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: d.meta.title,
      description: d.meta.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale === "id" ? "id-ID" : "en-US",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    description: d.pageMeta.home.description,
  };

  return (
    <html lang={locale} className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a href="#konten" className="skip-link">
          {d.nav.skip}
        </a>
        {children}
        <RevealObserver />
        <MotionFx />
      </body>
    </html>
  );
}
