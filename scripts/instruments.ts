/**
 * How each holding is shown and classified. IBKR gives tickers and amounts; names, types,
 * regions and sectors come from here. A ticker missing from this list stops `npm run compute-data`
 * so that a new holding is never published without being classified (see UPDATE.md).
 *
 * Region = economic exposure, not where the fund is legally based (most ETFs are Irish funds).
 */
import type { AssetType, Bilingual, Region, Sector } from "../src/data/types.ts";

export interface Instrument {
  name: Bilingual;
  type: AssetType;
  region: Region;
  sector: Sector;
}

export const INSTRUMENTS: Record<string, Instrument> = {
  IUSQ: {
    name: { en: "iShares MSCI ACWI UCITS ETF", fr: "iShares MSCI ACWI UCITS ETF" },
    type: "etf",
    region: "global",
    sector: "diversified"
  },
  ARGX: { name: { en: "argenx (ADR)", fr: "argenx (ADR)" }, type: "stock", region: "europe", sector: "healthcare" },
  NVDA: { name: { en: "Nvidia", fr: "Nvidia" }, type: "stock", region: "northAmerica", sector: "technology" },
  AVGO: { name: { en: "Broadcom", fr: "Broadcom" }, type: "stock", region: "northAmerica", sector: "technology" },
  PEP: { name: { en: "PepsiCo", fr: "PepsiCo" }, type: "stock", region: "northAmerica", sector: "consumerStaples" },
  KDDIY: { name: { en: "KDDI (ADR)", fr: "KDDI (ADR)" }, type: "stock", region: "asia", sector: "communication" },
  JNJ: { name: { en: "Johnson & Johnson", fr: "Johnson & Johnson" }, type: "stock", region: "northAmerica", sector: "healthcare" },
  PL: { name: { en: "Planet Labs", fr: "Planet Labs" }, type: "stock", region: "northAmerica", sector: "industrials" },
  KRMN: { name: { en: "Karman Holdings", fr: "Karman Holdings" }, type: "stock", region: "northAmerica", sector: "industrials" },
  VKTX: { name: { en: "Viking Therapeutics", fr: "Viking Therapeutics" }, type: "stock", region: "northAmerica", sector: "healthcare" },
  XEON: {
    name: { en: "Xtrackers EUR Overnight Rate Swap (money market)", fr: "Xtrackers EUR Overnight Rate Swap (monétaire)" },
    type: "moneyMarket",
    region: "europe",
    sector: "cash"
  },
  EGLN: { name: { en: "iShares Physical Gold ETC", fr: "iShares Physical Gold ETC" }, type: "etf", region: "global", sector: "gold" },
  IS04: {
    name: { en: "iShares USD Treasury Bond 20+yr UCITS ETF", fr: "iShares USD Treasury Bond 20+yr UCITS ETF" },
    type: "etf",
    region: "northAmerica",
    sector: "governmentBonds"
  },
  CASH: { name: { en: "Cash", fr: "Liquidités" }, type: "cash", region: "europe", sector: "cash" }
};

/** Display order of the positions table: core first, then growth, dividends, small caps, reserve. */
export const ORDER = ["IUSQ", "ARGX", "NVDA", "AVGO", "PEP", "KDDIY", "JNJ", "PL", "KRMN", "VKTX", "XEON", "EGLN", "IS04", "CASH"];
