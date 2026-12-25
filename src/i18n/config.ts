export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "id";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === "id" ? "en" : "id";
}

export const localeLabel: Record<Locale, string> = {
  id: "ID",
  en: "EN",
};

export const localeName: Record<Locale, string> = {
  id: "Indonesia",
  en: "English",
};
