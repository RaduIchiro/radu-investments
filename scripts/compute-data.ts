/**
 * Turns the read-only IBKR exports into src/data/portfolio.json.
 * Only percentages and base-100 index levels leave this script: amounts stay in the export folder,
 * which is outside the project (~/.radu-ibkr, or IBKR_DIR). Any missing or odd value stops the
 * script: nothing is ever replaced by a zero.
 *
 * Inputs (see UPDATE.md for how each one is obtained):
 *   performance.json  get_pa_performance_all_periods (IBKR time-weighted return, base currency)
 *   positions.json    get_account_positions
 *   allocation.json   get_pa_allocation (FINANCIAL_INSTRUMENT or ALL) — for the cash balance
 *   benchmark.json    get_price_history of IWDA (Euronext Amsterdam, EUR), daily bars
 *   fx.json           get_price_history of EUR.USD (IDEALPRO), daily bars
 *   sp500.json        get_price_history of SXR8 (iShares Core S&P 500, Xetra, EUR), daily bars
 *
 * Run: npm run compute-data
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, relative, resolve } from "node:path";
import { INSTRUMENTS, ORDER } from "./instruments.ts";
import type { Portfolio, Position, Region, Sector, SeriesPoint, Slice, Thesis, TypeBucket } from "../src/data/types.ts";
import { REGIONS, SECTORS, TYPE_BUCKETS } from "../src/data/types.ts";
import { DRAFT_PLACEHOLDER, validatePortfolio } from "../src/data/validate.ts";

const root = resolve(import.meta.dirname, "..");
const IBKR_DIR = resolve(process.env.IBKR_DIR || resolve(homedir(), ".radu-ibkr"));
const OUT = resolve(root, "src/data/portfolio.json");

const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const isoFromIbkr = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
const fail = (msg: string): never => {
  console.error(`✖ ${msg}`);
  process.exit(1);
};

/* compare real paths: on macOS /var is a link to /private/var, so a plain comparison can be fooled */
const real = (p: string) => {
  try {
    return realpathSync(p);
  } catch {
    return fail("the IBKR export folder does not exist (see UPDATE.md, step 1)");
  }
};
const fromRoot = relative(real(root), real(IBKR_DIR));
if (!fromRoot.startsWith("..") && !isAbsolute(fromRoot)) fail("the IBKR export folder must be outside the project");
if (existsSync(resolve(root, ".ibkr"))) fail("old .ibkr/ folder found inside the project: move it out (or delete it) first");

const raw = (name: string): any => {
  try {
    return JSON.parse(readFileSync(resolve(IBKR_DIR, name), "utf8"));
  } catch {
    /* the parser's own message quotes the file, which holds amounts: never print it */
    return fail(`cannot read ${name} in the IBKR export folder (missing file or invalid JSON)`);
  }
};
const num = (x: unknown, what: string): number => (typeof x === "number" && Number.isFinite(x) ? x : fail(`missing or invalid number: ${what}`));
const positive = (x: unknown, what: string): number => (num(x, what) > 0 ? (x as number) : fail(`expected a positive number: ${what}`));
const list = (x: unknown, what: string): any[] => (Array.isArray(x) && x.length > 0 ? x : fail(`missing or empty list: ${what}`));
const dated = (x: unknown, length: number, what: string): number[] => {
  const values = list(x, what);
  if (values.length !== length) fail(`${what}: one value per date expected`);
  return values.map((v, i) => num(v, `${what}[${i}]`));
};

let previous: Portfolio | null = null;
if (existsSync(OUT)) {
  let published: unknown;
  try {
    published = JSON.parse(readFileSync(OUT, "utf8"));
  } catch {
    fail("the published portfolio.json is not valid JSON");
  }
  const checked = validatePortfolio(published);
  previous = checked.ok ? checked.data : fail(`the published portfolio.json does not pass the checks:\n  - ${checked.errors.join("\n  - ")}`);
}

/* ---------- 1. Portfolio line: IBKR time-weighted return (deposits are not counted as gains) ---------- */

const perf = raw("performance.json");
if (perf.portfolio_measure !== "TWR") fail(`IBKR reports ${perf.portfolio_measure}, expected TWR (time-weighted). Change the account setting or stop.`);
const periods = perf.accounts?.account?.periods ?? {};
/* the longest window available: it must reach back to the last date already published */
const period = ["1Y", "YTD", "1M"].map((k) => periods[k]).find((p) => p && Array.isArray(p.dates));
if (!period) fail("performance.json has no 1Y, YTD or 1M period");
const pDates: string[] = list(period.dates, "performance dates").map((d: unknown) =>
  typeof d === "string" && /^\d{8}$/.test(d) ? isoFromIbkr(d) : fail("performance dates: expected YYYYMMDD")
);
const cps = dated(period.cps, pDates.length, "performance returns (cps)");
const nav = dated(period.nav, pDates.length, "performance values (nav)");

/** Growth factor of the account at each date, from the period start (1 + cumulative return). */
const growth = new Map<string, number>(pDates.map((d, i) => [d, positive(1 + cps[i]!, `growth on ${d}`)]));

/* ---------- 2. Benchmark: IWDA closes, matched to each portfolio date (last close on or before) ---------- */

/** Daily closes of an export, and the last close on or before a date. */
const closesFrom = (file: string, label: string) => {
  const x = raw(file);
  const times = list(x.time, `${label} dates`);
  const values = dated(x.close, times.length, `${label} closes`);
  const closes: [string, number][] = times.map((t: unknown, i: number) => [String(t).slice(0, 10), positive(values[i], `${label} close`)]);
  return (date: string): number => {
    let found: number | undefined;
    for (const [d, c] of closes) if (d <= date) found = c;
    return found ?? fail(`no ${label} close on or before ${date}: fetch a longer history`);
  };
};
const closeOn = closesFrom("benchmark.json", "benchmark");
/* secondary reference, for information: S&P 500 in euros (SXR8) */
const spOn = closesFrom("sp500.json", "S&P 500");

let series: SeriesPoint[];
if (!previous) {
  /* first build: base 100 on the last day the account was still empty, just before money was invested */
  let firstFunded = -1;
  for (let i = nav.length - 1; i >= 0; i--) {
    if (nav[i]! > 0) firstFunded = i;
    else break;
  }
  if (firstFunded < 1) fail("could not find the inception date in the performance history");
  const startIdx = firstFunded - 1;
  const start = pDates[startIdx]!;
  const g0 = growth.get(start)!;
  const b0 = closeOn(start);
  const s0 = spOn(start);
  series = pDates
    .slice(startIdx)
    .map((d) => ({ date: d, portfolio: round((100 * growth.get(d)!) / g0), benchmark: round((100 * closeOn(d)) / b0), sp500: round((100 * spOn(d)) / s0) }));
} else {
  /* monthly update. IBKR revises recent days after the fact, so every published day that IBKR still
     reports is recomputed from IBKR, anchored on the earliest such day (the inception date while the
     history reaches back that far); only older days are kept as published. */
  const known = new Map(previous.series.map((p) => [p.date, p]));
  const anchorDate = pDates.find((d) => known.has(d)) ?? fail("IBKR history no longer overlaps the published series: use a longer period");
  const a = known.get(anchorDate)!;
  const g0 = growth.get(anchorDate)!;
  const b0 = closeOn(anchorDate);
  const s0 = spOn(anchorDate);
  const kept = previous.series.filter((p) => p.date < anchorDate);
  const redone = pDates
    .filter((d) => d >= anchorDate)
    .map((d) => ({
      date: d,
      portfolio: round((a.portfolio * growth.get(d)!) / g0),
      benchmark: round((a.benchmark * closeOn(d)) / b0),
      sp500: round((a.sp500 * spOn(d)) / s0)
    }));
  series = [...kept, ...redone];
}

/* ---------- 3. Positions: weights from market values converted to EUR ---------- */

const fx = raw("fx.json");
const fxCloses = list(fx.close, "fx closes");
const eurusd = positive(fxCloses[fxCloses.length - 1], "last EUR.USD close");
const toEur = (v: number, ccy: string) => (ccy === "EUR" ? v : ccy === "USD" ? v / eurusd : fail(`unsupported currency ${ccy}`));

interface Line {
  ticker: string;
  eur: number;
  performance: number | null;
}
const lines: Line[] = list(raw("positions.json").positions, "positions").map((p: any): Line => {
  const ticker = String(p?.contract_description).split(" ")[0]!;
  if (!INSTRUMENTS[ticker]) fail(`new holding ${/^[A-Z0-9.]{1,8}$/.test(ticker) ? ticker : "<unreadable>"}: add it to scripts/instruments.ts (see UPDATE.md)`);
  const performance = round((positive(p.market_price, `${ticker} market price`) / positive(p.average_price, `${ticker} average price`) - 1) * 100);
  return { ticker, eur: toEur(num(p.market_value, `${ticker} market value`), p.currency), performance };
});
const alloc = raw("allocation.json");
const instruments = alloc.allocations?.FINANCIAL_INSTRUMENT;
const cashItem = [instruments?.long_positions, instruments?.short_positions]
  .flatMap((side: any) => side?.items ?? [])
  .find((i: any) => i?.id === "CASH_BALANCE");
if (!cashItem) fail("allocation.json has no cash balance line: check the export (a missing balance is never read as zero)");
/* a negative balance is shown as zero, as before */
lines.push({ ticker: "CASH", eur: Math.max(0, num(cashItem.nav, "cash balance")), performance: null });

const total = positive(lines.reduce((a, l) => a + l.eur, 0), "total of all lines");
const draft = (): Thesis => ({
  approved: false,
  points: (["why", "risk", "sell"] as const).map((part) => ({ part, kind: "opinion" as const, text: { ...DRAFT_PLACEHOLDER } }))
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
  reference: { ticker: "SXR8", name: "iShares Core S&P 500 UCITS ETF", exchange: "Xetra" },
  /* the page opens on the weaker of the two indices since inception */
  defaultIndex: lastPoint.sp500 < lastPoint.benchmark ? "sp500" : "msci",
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
console.log(`  Portfolio since inception (TWR): ${pct(lastPoint.portfolio - 100)}   MSCI World (IWDA): ${pct(lastPoint.benchmark - 100)}   S&P 500 (SXR8): ${pct(lastPoint.sp500 - 100)}`);
console.log(`  Index shown by default (the weaker one): ${out.defaultIndex === "sp500" ? "S&P 500" : "MSCI World"}`);
console.log(`  ${positions.length} lines; theses still to approve: ${positions.filter((p) => p.thesis && !p.thesis.approved).map((p) => p.ticker).join(", ") || "none"}`);
