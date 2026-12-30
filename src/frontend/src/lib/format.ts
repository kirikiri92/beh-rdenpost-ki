import type { Locale } from "@/i18n";

/** Convert a Motoko nanosecond timestamp into a JS Date, or null when invalid. */
export function timestampToDate(timestamp: bigint): Date | null {
  const date = new Date(Number(timestamp / 1_000_000n));
  return Number.isNaN(date.getTime()) ? null : date;
}

const LOCALE_TAGS: Record<Locale, string> = {
  de: "de-DE",
  ru: "ru-RU",
  uk: "uk-UA",
};

export function formatDateTime(timestamp: bigint, lang: Locale): string {
  const date = timestampToDate(timestamp);
  if (!date) return "—";
  return new Intl.DateTimeFormat(LOCALE_TAGS[lang], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
