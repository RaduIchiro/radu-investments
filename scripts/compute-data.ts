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
 *   trades.json       get_account_trades over DAYS_90 — purchases and sales, for the finished lines
 *
 * Run: npm run compute-data
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, relative, resolve } from "node:path";
import { INSTRUMENTS, ORDER } from "./instruments.ts";
import type { ClosedPosition, ClosedReasons, Portfolio, Position, Region, Sector, SeriesPoint, Slice, Thesis, TypeBucket } from "../src/data/types.ts";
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
/** Number of shares held now, per ticker: only used to follow the trades, never written out. */
const heldNow = new Map<string, number>();
/* IBKR keeps a line sold on the day with a size of zero: it is no longer held */
const rawPositions = list(raw("positions.json").positions, "positions").filter((p: any) => !(p?.position === 0 && p?.market_value === 0));
const lines: Line[] = list(rawPositions, "positions still held").map((p: any): Line => {
  const ticker = String(p?.contract_description).split(" ")[0]!;
  if (!INSTRUMENTS[ticker]) fail(`new holding ${/^[A-Z0-9.]{1,8}$/.test(ticker) ? ticker : "<unreadable>"}: add it to scripts/instruments.ts (see UPDATE.md)`);
  heldNow.set(ticker, positive(p.position, `${ticker} position size`));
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

/* ---------- 3b. Finished lines: bought, then entirely sold ---------- */

/* trades.json: get_account_trades over the last 90 days. Each line is followed trade by trade from
   the start of that window: when it gets back to zero shares, it is a finished line. Only the dates
   and the result in percent leave this script. A partial sale is not a finished line. */
const TRADES_DAYS = 90;
/** The window is counted from the day the export was made, which can be a few days after the valuation date. */
const SLACK_DAYS = 3;
const EPS = 1e-6;
const valuation = series[series.length - 1]!.date;
const daysBefore = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) - days * 86400000).toISOString().slice(0, 10);
/** First day the trades export is sure to cover. */
const coverStart = daysBefore(valuation, TRADES_DAYS - SLACK_DAYS);
if (previous && previous.updated < coverStart)
  fail(`trades.json only covers the last ${TRADES_DAYS} days, which no longer reach back to the last update (${previous.updated}): a sale could be missed. Tell Radu (see UPDATE.md)`);

interface Trade {
  id: string;
  ticker: string;
  buy: boolean;
  size: number;
  /** price × size, in the trading currency */
  gross: number;
  fee: number;
  /** IBKR's realized gain of a sale, net of fees */
  realized: number;
  date: string;
  time: string;
  currency: string;
}
const tradesExport = raw("trades.json");
if (!Array.isArray(tradesExport?.trades)) fail("trades.json has no list of trades (an empty list is fine, a missing one is not)");
const tradeById = new Map<string, Trade>();
for (const [i, t] of (tradesExport.trades as any[]).entries()) {
  if (t?.sec_type !== "STK") continue; /* currency conversions and other instruments */
  const ticker = String(t.symbol);
  if (!/^[A-Z0-9.]{1,8}$/.test(ticker)) fail(`trades.json: unreadable symbol on trade ${i}`);
  if (t.side !== "BUY" && t.side !== "SELL") fail(`trades.json: ${ticker} trade ${i} is neither a purchase nor a sale`);
  const time = typeof t.trade_time === "string" && /^\d{4}-\d{2}-\d{2}T/.test(t.trade_time) ? t.trade_time : fail(`trades.json: ${ticker} trade ${i} has no valid time`);
  if (typeof t.currency !== "string" || !/^[A-Z]{3}$/.test(t.currency)) fail(`trades.json: ${ticker} trade ${i} has no currency`);
  const id = typeof t.trade_id === "string" && t.trade_id ? t.trade_id : fail(`trades.json: ${ticker} trade ${i} has no id`);
  tradeById.set(id, {
    id,
    ticker,
    buy: t.side === "BUY",
    size: positive(t.size, `${ticker} trade ${i} size`),
    gross: positive(t.net_amount, `${ticker} trade ${i} amount`),
    fee: num(t.commission, `${ticker} trade ${i} fees`),
    realized: num(t.realized_pnl, `${ticker} trade ${i} realized gain`),
    date: time.slice(0, 10),
    time,
    currency: t.currency
  });
}
const trades = [...tradeById.values()].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : a.buy === b.buy ? 0 : a.buy ? -1 : 1));
const earliestTrade = trades[0]?.date;
if (earliestTrade && earliestTrade < daysBefore(valuation, TRADES_DAYS + SLACK_DAYS + 30)) fail("trades.json reaches further back than 90 days: use the period DAYS_90 (see UPDATE.md)");

const placeholderReasons = (): ClosedReasons => ({ approved: false, buy: { ...DRAFT_PLACEHOLDER }, sell: { ...DRAFT_PLACEHOLDER } });
const oldReasons = new Map((previous?.closed ?? []).map((c) => [`${c.ticker}:${c.opened}`, c.reasons]));
const prevHolding = new Map((previous?.positions ?? []).filter((p) => p.type !== "cash").map((p) => [p.ticker, p]));
/** Purchase date (and first partial sale) of each line still held. */
const openInfo = new Map<string, { opened: string; partlySold: string | null }>();
const closedNow: ClosedPosition[] = [];

interface Cycle {
  opened: string;
  partlySold: string | null;
  /** true when the first purchase is in the export: the result is computed from every trade */
  complete: boolean;
  buys: Trade[];
  sells: Trade[];
}

function finish(ticker: string, c: Cycle, closed: string) {
  const ins = INSTRUMENTS[ticker] ?? fail(`finished line ${ticker} is not in scripts/instruments.ts: add it (see UPDATE.md)`);
  const all = [...c.buys, ...c.sells];
  const currency = all[0]!.currency;
  if (all.some((t) => t.currency !== currency)) fail(`${ticker}: trades in more than one currency`);
  const realized = c.sells.reduce((a, t) => a + t.realized, 0);
  let result: number;
  if (c.complete) {
    /* Radu's rule: (sales net of fees − purchase cost including fees) / purchase cost */
    const cost = positive(c.buys.reduce((a, t) => a + t.gross + t.fee, 0), `${ticker} purchase cost`);
    const proceeds = c.sells.reduce((a, t) => a - t.fee + t.gross, 0);
    /* cross-check with the gain IBKR itself reports on the sales */
    if (Math.abs(proceeds - cost - realized) > 0.005 * cost) fail(`${ticker}: the trades and IBKR's realized gain disagree; check the export before publishing`);
    result = ((proceeds - cost) / cost) * 100;
  } else {
    /* first purchase older than the export: IBKR's realized gain on the sales, against the cost of what was sold */
    if (c.partlySold && c.partlySold < coverStart) fail(`${ticker}: was partly sold before the period of trades.json, so the earlier sales are missing; tell Radu (see UPDATE.md)`);
    const costSold = positive(c.sells.reduce((a, t) => a + t.gross - t.fee - t.realized, 0), `${ticker} cost of the shares sold`);
    result = (realized / costSold) * 100;
  }
  closedNow.push({
    ticker,
    name: ins.name,
    type: ins.type,
    opened: c.opened,
    closed,
    result: round(result),
    currency,
    reasons: oldReasons.get(`${ticker}:${c.opened}`) ?? placeholderReasons()
  });
}

const followed = new Set<string>([...heldNow.keys(), ...prevHolding.keys(), ...trades.map((t) => t.ticker)]);
for (const ticker of followed) {
  const own = trades.filter((t) => t.ticker === ticker);
  const now = heldNow.get(ticker) ?? 0;
  /* shares held at the start of the export */
  let qty = now - own.reduce((a, t) => a + (t.buy ? t.size : -t.size), 0);
  if (qty < -EPS) fail(`${ticker}: the trades do not match the position held (more shares sold than bought)`);
  if (Math.abs(qty) < EPS) qty = 0;
  let cycle: Cycle | null = null;
  if (qty > 0) {
    const prev = prevHolding.get(ticker);
    if (!prev?.opened) fail(`${ticker}: its first purchase is older than trades.json and its purchase date is not known yet; tell Radu (see UPDATE.md)`);
    cycle = { opened: prev!.opened!, partlySold: prev!.partlySold ?? null, complete: false, buys: [], sells: [] };
  }
  for (const t of own) {
    if (t.buy) {
      if (!cycle) cycle = { opened: t.date, partlySold: null, complete: true, buys: [], sells: [] };
      cycle.buys.push(t);
      qty += t.size;
    } else {
      if (!cycle) fail(`${ticker}: a sale while no share was held`);
      cycle!.sells.push(t);
      qty -= t.size;
      if (qty < -EPS) fail(`${ticker}: more shares sold than held`);
      if (Math.abs(qty) < EPS) {
        finish(ticker, cycle!, t.date);
        cycle = null;
        qty = 0;
      } else if (!cycle!.partlySold) cycle!.partlySold = t.date;
    }
  }
  if (now > 0) {
    if (!cycle || Math.abs(qty - now) > EPS) fail(`${ticker}: the trades do not match the position held`);
    openInfo.set(ticker, { opened: cycle!.opened, partlySold: cycle!.partlySold });
  } else if (prevHolding.has(ticker) && !closedNow.some((c) => c.ticker === ticker)) {
    /* a line that leaves the table must have been sold in the period of the export */
    fail(`${ticker} is no longer held but trades.json has no sale of it: check the export (or a corporate action) before publishing`);
  }
}

/* lines finished before this export stay as published; those seen again are recomputed */
const closedKeys = new Set(closedNow.map((c) => `${c.ticker}:${c.opened}`));
const closed: ClosedPosition[] = [...(previous?.closed ?? []).filter((c) => !closedKeys.has(`${c.ticker}:${c.opened}`)), ...closedNow].sort((a, b) =>
  a.closed !== b.closed ? (a.closed < b.closed ? 1 : -1) : a.opened < b.opened ? 1 : -1
);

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
      thesis: ins.type === "cash" ? null : (oldThesis.get(l.ticker) ?? draft()),
      opened: ins.type === "cash" ? null : openInfo.get(l.ticker)!.opened,
      partlySold: ins.type === "cash" ? null : openInfo.get(l.ticker)!.partlySold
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
  positions,
  closed
};

const result = validatePortfolio(out);
if (!result.ok) fail(`the computed file does not pass the checks:\n  - ${result.errors.join("\n  - ")}`);
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");

const pct = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(2)} %`;
console.log(`✔ portfolio.json written — valuation date ${out.updated}, ${series.length} points since ${out.inception}`);
console.log(`  Portfolio since inception (TWR): ${pct(lastPoint.portfolio - 100)}   MSCI World (IWDA): ${pct(lastPoint.benchmark - 100)}   S&P 500 (SXR8): ${pct(lastPoint.sp500 - 100)}`);
console.log(`  Index shown by default (the weaker one): ${out.defaultIndex === "sp500" ? "S&P 500" : "MSCI World"}`);
console.log(`  ${positions.length} lines; theses still to approve: ${positions.filter((p) => p.thesis && !p.thesis.approved).map((p) => p.ticker).join(", ") || "none"}`);
console.log(`  Finished lines: ${closed.length}${closed.map((c) => `\n    ${c.ticker}  bought ${c.opened}, sold ${c.closed}: ${pct(c.result)} (${c.currency})${c.reasons.approved ? "" : "  — reasons to write and approve"}`).join("")}`);
