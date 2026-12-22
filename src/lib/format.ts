import type { Lang } from "../content";

const LOCALE: Record<Lang, string> = { en: "en-GB", fr: "fr-FR" };

/** Signed percentage: "+2.11 %" / "+2,11 %". The minus is a true minus sign. */
export function signedPct(x: number, lang: Lang, digits = 2): string {
  const s = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: "exceptZero" }).format(x);
  return `${s.replace("-", "−")}${lang === "fr" ? " %" : "%"}`;
}

/** Plain percentage: "35.19%" / "35,19 %". */
export function pct(x: number, lang: Lang, digits = 2): string {
  const s = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x);
  return `${s}${lang === "fr" ? " %" : "%"}`;
}

export function num(x: number, lang: Lang, digits = 2): string {
  return new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x);
}

const fromIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
};

export function longDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(fromIso(iso));
}

export function shortDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short", timeZone: "UTC" }).format(fromIso(iso));
}

/** ISO date `months` months before `iso` (same day number, clamped). */
export function monthsBefore(iso: string, months: number): string {
  const d = fromIso(iso);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString().slice(0, 10);
}

/** "8 Dec", or "6 Jan 2027" when the year differs from `refIso` (the valuation date). */
export function dayMonth(iso: string, lang: Lang, refIso: string): string {
  return iso.slice(0, 4) === refIso.slice(0, 4) ? shortDate(iso, lang) : new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(fromIso(iso));
}
