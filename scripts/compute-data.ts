/**
 * Turns the read-only IBKR exports saved in .ibkr/ into src/data/portfolio.json.
 * Only percentages and base-100 index levels leave this script: amounts stay in .ibkr/ (git-ignored).
 *
 * Inputs (see UPDATE.md for how each one is obtained):
 *   .ibkr/performance.json  get_pa_performance_all_periods (IBKR time-weighted return, base currency)
 *   .ibkr/positions.json    get_account_positions
 *   .ibkr/allocation.json   get_pa_allocation (FINANCIAL_INSTRUMENT or ALL) — for the cash balance
 *   .ibkr/benchmark.json    get_price_history of IWDA (Euronext Amsterdam, EUR), daily bars
 *   .ibkr/fx.json           get_price_history of EUR.USD (IDEALPRO), daily bars
 *
 * Run: npm run compute-data
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { INSTRUMENTS, ORDER } from "./instruments.ts";
import type { Portfolio, Position, Region, Sector, SeriesPoint, Slice, Thesis, TypeBucket } from "../src/data/types.ts";
import { REGIONS, SECTORS, TYPE_BUCKETS } from "../src/data/types.ts";
import { validatePortfolio } from "../src/data/validate.ts";

const root = resolve(import.meta.dirname, "..");
const raw = (name: string): any => JSON.parse(readFileSync(resolve(root, ".ibkr", name), "utf8"));
const OUT = resolve(root, "src/data/portfolio.json");

const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const isoFromIbkr = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
const fail = (msg: string): never => {
  console.error(`✖ ${msg}`);
  process.exit(1);
};

const previous: Portfolio | null = existsSync(OUT) ? (JSON.parse(readFileSync(OUT, "utf8")) as Portfolio) : null;

/* ---------- 1. Portfolio line: IBKR time-weighted return (deposits are not counted as gains) ---------- */

const perf = raw("performance.json");
if (perf.portfolio_measure !== "TWR") fail(`IBKR reports ${perf.portfolio_measure}, expected TWR (time-weighted). Change the account setting or stop.`);
const periods = perf.accounts?.account?.periods ?? {};
/* the longest window available: it must reach back to the last date already published */
const period = ["1Y", "YTD", "1M"].map((k) => periods[k]).find((p) => p && Array.isArray(p.dates));
if (!period) fail("performance.json has no 1Y, YTD or 1M period");
const pDates: string[] = period.dates.map(isoFromIbkr);
const cps: number[] = period.cps;
const nav: number[] = period.nav;

/** Growth factor of the account at each date, from the period start (1 + cumulative return). */
const growth = new Map<string, number>(pDates.map((d, i) => [d, 1 + (cps[i] ?? 0)]));

/* ---------- 2. Benchmark: IWDA closes, matched to each portfolio date (last close on or before) ---------- */

const bm = raw("benchmark.json");
const bmCloses: [string, number][] = bm.time.map((t: string, i: number) => [t.slice(0, 10), bm.close[i]]);
const closeOn = (date: string): number => {
  let found: number | undefined;
  for (const [d, c] of bmCloses) if (d <= date) found = c;
  return found ?? fail(`no benchmark close on or before ${date}: fetch a longer IWDA history`);
};

let series: SeriesPoint[];
if (!previous) {
  /* first build: base 100 on the last day the account was still empty, just before money was invested */
  let firstFunded = -1;
  for (let i = nav.length - 1; i >= 0; i--) {
    if ((nav[i] ?? 0) > 0) firstFunded = i;
    else break;
  }
  if (firstFunded < 1) fail("could not find the inception date in the performance history");
  const startIdx = firstFunded - 1;
  const start = pDates[startIdx]!;
  const g0 = growth.get(start)!;
  const b0 = closeOn(start);
  series = pDates.slice(startIdx).map((d) => ({ date: d, portfolio: round((100 * growth.get(d)!) / g0), benchmark: round((100 * closeOn(d)) / b0) }));
} else {
  /* monthly update: keep what is published and chain the new days onto the last published day */
  const last = previous.series[previous.series.length - 1]!;
  const gLast = growth.get(last.date) ?? fail(`IBKR history no longer includes ${last.date}: use a longer period`);
  const bLast = closeOn(last.date);
  const added = pDates
    .filter((d) => d > last.date)
    .map((d) => ({ date: d, portfolio: round((last.portfolio * growth.get(d)!) / gLast), benchmark: round((last.benchmark * closeOn(d)) / bLast) }));
  series = [...previous.series, ...added];
}

/* ---------- 3. Positions: weights from market values converted to EUR ---------- */

const fx = raw("fx.json");
const eurusd: number = fx.close[fx.close.length - 1] ?? fail("fx.json has no close");
const toEur = (v: number, ccy: string) => (ccy === "EUR" ? v : ccy === "USD" ? v / eurusd : fail(`unsupported currency ${ccy}`));

interface Line {
  ticker: string;
  eur: number;
  performance: number | null;
}
const lines: Line[] = raw("positions.json").positions.map((p: any): Line => {
  const ticker = String(p.contract_description).split(" ")[0]!;
  if (!INSTRUMENTS[ticker]) fail(`new holding ${ticker}: add it to scripts/instruments.ts (name, type, region, sector) and write a draft thesis`);
  return { ticker, eur: toEur(p.market_value, p.currency), performance: round((p.market_price / p.average_price - 1) * 100) };
});
const alloc = raw("allocation.json");
const cashItem = alloc.allocations?.FINANCIAL_INSTRUMENT?.long_positions?.items?.find((i: any) => i.id === "CASH_BALANCE");
lines.push({ ticker: "CASH", eur: Math.max(0, cashItem?.nav ?? 0), performance: null });

const total = lines.reduce((a, l) => a + l.eur, 0);
const draft = (): Thesis => ({
  approved: false,
  points: (["why", "risk", "sell"] as const).map((part) => ({ part, kind: "opinion" as const, text: { en: "To be written.", fr: "À rédiger." } }))
});
const oldThesis = new Map(previous?.positions.map((p) => [p.ticker, p.thesis]) ?? []);

const positions: Position[] = lines
  .sort((a, b) => ORDER.indexOf(a.ticker) - ORDER.indexOf(b.ticker))
  .map((l) => {
    const ins = INSTRUMENTS[l.ticker]!;
    return {
      ticker: l.ticker,
      name: ins.name,
      type: ins.type,
      region: ins.region,
      sector: ins.sector,
      weight: round((100 * l.eur) / total),
      performance: l.performance,
      thesis: ins.type === "cash" ? null : (oldThesis.get(l.ticker) ?? draft())
    };
  });

/* rounding can leave the total at 99.99 or 100.01: put the difference on the largest line */
const drift = round(100 - positions.reduce((a, p) => a + p.weight, 0));
if (drift !== 0) {
  const biggest = positions.reduce((a, b) => (b.weight > a.weight ? b : a));
  biggest.weight = round(biggest.weight + drift);
}

/* ---------- 4. Allocation ---------- */

const bucket = (t: Position["type"]): TypeBucket => (t === "etf" ? "etf" : t === "stock" ? "stock" : "cash");
function slices<K extends string>(keys: readonly K[], keyOf: (p: Position) => K): Slice<K>[] {
  return keys
    .map((key) => ({ key, weight: round(positions.filter((p) => keyOf(p) === key).reduce((a, p) => a + p.weight, 0)) }))
    .filter((s) => s.weight > 0)
    .sort((a, b) => b.weight - a.weight);
}

const first = series[0]!;
const lastPoint = series[series.length - 1]!;
const out: Portfolio = {
  sample: false,
  updated: lastPoint.date,
  inception: first.date,
  method: "TWR",
  source: "Interactive Brokers — PortfolioAnalyst",
  benchmark: { ticker: "IWDA", name: "iShares Core MSCI World UCITS ETF", exchange: "Euronext Amsterdam" },
  series,
  allocation: {
    type: slices(TYPE_BUCKETS, (p) => bucket(p.type)),
    region: slices<Region>(REGIONS, (p) => p.region),
    sector: slices<Sector>(SECTORS, (p) => p.sector)
  },
  positions
};

const result = validatePortfolio(out);
if (!result.ok) fail(`the computed file does not pass the checks:\n  - ${result.errors.join("\n  - ")}`);
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");

const pct = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(2)} %`;
console.log(`✔ portfolio.json written — valuation date ${out.updated}, ${series.length} points since ${out.inception}`);
console.log(`  Portfolio since inception (TWR): ${pct(lastPoint.portfolio - 100)}   MSCI World (IWDA): ${pct(lastPoint.benchmark - 100)}`);
console.log(`  ${positions.length} lines; theses still to approve: ${positions.filter((p) => p.thesis && !p.thesis.approved).map((p) => p.ticker).join(", ") || "none"}`);
