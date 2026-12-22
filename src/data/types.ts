/**
 * Strict types for src/data/portfolio.json.
 * The file holds percentages and index levels only: never an amount, a price, a cost or a quantity.
 */

export type Lang = "en" | "fr";

/** The same text in both languages. Both must be filled in (checked by `npm run check-data`). */
export interface Bilingual {
  en: string;
  fr: string;
}

/** Instrument type, as shown in the positions table. */
export type AssetType = "etf" | "stock" | "moneyMarket" | "cash";
/** Type buckets of the allocation chart: money market and cash are shown together. */
export type TypeBucket = "etf" | "stock" | "cash";
/** Economic exposure (not the fund's legal domicile). */
export type Region = "global" | "northAmerica" | "europe" | "asia";
export type Sector =
  | "diversified"
  | "technology"
  | "healthcare"
  | "consumerStaples"
  | "communication"
  | "industrials"
  | "gold"
  | "governmentBonds"
  | "cash";

export const ASSET_TYPES: readonly AssetType[] = ["etf", "stock", "moneyMarket", "cash"];
export const TYPE_BUCKETS: readonly TypeBucket[] = ["etf", "stock", "cash"];
export const REGIONS: readonly Region[] = ["global", "northAmerica", "europe", "asia"];
export const SECTORS: readonly Sector[] = [
  "diversified",
  "technology",
  "healthcare",
  "consumerStaples",
  "communication",
  "industrials",
  "gold",
  "governmentBonds",
  "cash"
];

/** One trading day. Both values are index levels, base 100 on the inception date. */
export interface SeriesPoint {
  /** ISO date, YYYY-MM-DD */
  date: string;
  portfolio: number;
  benchmark: number;
  /** The S&P 500 in euros (SXR8), the second index the visitor can compare with. */
  sp500: number;
}

export interface Slice<K extends string> {
  key: K;
  /** Percent of the portfolio, 0–100 */
  weight: number;
}

/** What a statement is, so that facts, calculations and opinions are never mixed up. */
export type StatementKind = "fact" | "calculation" | "opinion" | "rule";
/** Which part of the thesis a statement belongs to. */
export type ThesisPart = "why" | "risk" | "sell";

export interface ThesisPoint {
  part: ThesisPart;
  kind: StatementKind;
  /** Where a fact comes from (required for facts). */
  source?: string;
  text: Bilingual;
}

export interface Thesis {
  /** The site only shows a thesis once Radu has approved it. */
  approved: boolean;
  points: ThesisPoint[];
}

export interface Position {
  ticker: string;
  name: Bilingual;
  type: AssetType;
  region: Region;
  sector: Sector;
  /** Percent of the portfolio, 0–100 */
  weight: number;
  /** Price change since purchase, in percent, in the line's trading currency. Null for cash. */
  performance: number | null;
  /** Null for cash. */
  thesis: Thesis | null;
  /**
   * ISO date of the first purchase of the current holding (null for cash). Kept from one update to
   * the next, so that a line sold years later still has its purchase date. A date, never an amount.
   */
  opened?: string | null;
  /** ISO date of the first partial sale of the current holding, if any (null otherwise and for cash). */
  partlySold?: string | null;
  /** Dividends of the current holding, paid or still to be received. */
  dividends?: Dividend[];
}

/**
 * One dividend, net of withholding tax, as a percentage of the average purchase price per share
 * (the same base as "since buy"). Dates and a percentage only: never an amount.
 */
export interface Dividend {
  /** paid: received in cash; due: the right is acquired (held on the ex-date) but not paid yet */
  status: "paid" | "due";
  /** ISO ex-dividend date */
  exDate: string;
  /** ISO payment date (done for "paid", expected for "due") */
  payDate: string;
  /** Net dividend per share / average purchase price per share, in percent, in the line's trading currency */
  net: number;
}

/** Why a finished line was bought and why it was sold. Shown only once Radu has approved them. */
export interface ClosedReasons {
  approved: boolean;
  buy: Bilingual;
  sell: Bilingual;
}

/**
 * A line that was bought, then entirely sold (no share left). A partial sale is not a closed line.
 * Only dates and a percentage: never an amount, a price or a quantity.
 */
export interface ClosedPosition {
  ticker: string;
  name: Bilingual;
  type: AssetType;
  /** ISO date of the first purchase */
  opened: string;
  /** ISO date of the last sale */
  closed: string;
  /** (sales net of fees − purchase cost including fees) / purchase cost, in percent, in the trading currency */
  result: number;
  /** Trading currency of the result, e.g. "USD" */
  currency: string;
  reasons: ClosedReasons;
  /** Dividends earned while the line was held, shown apart from the result (paid or still due). */
  dividends?: Dividend[];
}

export type IndexId = "msci" | "sp500";
export const INDEX_IDS: IndexId[] = ["msci", "sp500"];

export interface Benchmark {
  ticker: string;
  name: string;
  exchange: string;
}

export interface Portfolio {
  /** True while the figures are sample data, not the real account. Shown as "SAMPLE" on the site. */
  sample: boolean;
  /** ISO date of the last valuation (the last point of the series). */
  updated: string;
  /** ISO date of the first point (base 100). */
  inception: string;
  /** Return method of the portfolio line. */
  method: "TWR";
  source: string;
  benchmark: Benchmark;
  /** The second index (S&P 500, SXR8). */
  reference: Benchmark;
  /** Index selected when the page opens: each monthly update picks the one with the lower return since inception. */
  defaultIndex: IndexId;
  series: SeriesPoint[];
  allocation: {
    type: Slice<TypeBucket>[];
    region: Slice<Region>[];
    sector: Slice<Sector>[];
  };
  positions: Position[];
  /** Lines bought then entirely sold, most recent sale first. */
  closed?: ClosedPosition[];
}
