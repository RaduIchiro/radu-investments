/**
 * npm test — security tests of the publication boundary. Everything here is fictitious.
 * They run before every build: a change that weakens a check stops the deployment.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { DRAFT_PLACEHOLDER, validatePortfolio } from "../src/data/validate.ts";

const root = resolve(import.meta.dirname, "..");
const published = JSON.parse(readFileSync(join(root, "src/data/portfolio.json"), "utf8"));

/* ---------- the checker ---------- */

const errorsAfter = (change: (d: any) => void): string[] => {
  const copy = structuredClone(published);
  change(copy);
  const result = validatePortfolio(copy);
  return result.ok ? [] : result.errors;
};
const withThesis = (d: any) => d.positions.find((p: any) => p.thesis);
/** a fictitious finished line, sold on the valuation date */
const withClosed = (d: any) => {
  d.closed = [
    {
      ticker: "TEST",
      name: { en: "Test", fr: "Test" },
      type: "stock",
      opened: d.inception,
      closed: d.updated,
      result: -12.5,
      currency: "USD",
      reasons: { approved: true, buy: { en: "Why", fr: "Pourquoi" }, sell: { en: "Why not", fr: "Pourquoi pas" } }
    }
  ];
  return d;
};

test("the published file is accepted", () => assert.deepEqual(errorsAfter(() => {}), []));

test("unknown fields are rejected at every level", () => {
  const targets: ((d: any) => any)[] = [
    (d) => d,
    (d) => d.benchmark,
    (d) => d.reference,
    (d) => d.series[1],
    (d) => d.allocation,
    (d) => d.allocation.type[0],
    (d) => d.positions[0],
    (d) => d.positions[0].name,
    (d) => withThesis(d).thesis,
    (d) => withThesis(d).thesis.points[0],
    (d) => withThesis(d).thesis.points[0].text,
    (d) => withClosed(d).closed[0],
    (d) => withClosed(d).closed[0].reasons,
    (d) => withClosed(d).closed[0].reasons.sell
  ];
  targets.forEach((target, i) => assert.notDeepEqual(errorsAfter((d) => (target(d).extra = 1)), [], `level ${i}`));
});

test("amounts and account numbers are rejected", () => {
  for (const text of ["500 EUR", "$40", "account U1234567", "FR76 3000 6000 0112 3456 7890 189"])
    assert.notDeepEqual(errorsAfter((d) => (d.source = text)), [], text);
});

test("error messages never repeat the rejected content", () => {
  const messages = errorsAfter((d) => {
    d.source = "SECRETMARKER 999 EUR";
    d.positions[0].type = "SECRETMARKER";
    d.positions[0].ticker = "SECRETMARKER-ticker";
    d["SECRETMARKER 123456"] = 1;
    d.allocation.type[0].key = "SECRETMARKER";
  });
  assert.ok(messages.length >= 5);
  assert.ok(!messages.join("\n").includes("SECRETMARKER"), messages.join("\n"));
});

test("the default index must be the weaker one since inception", () => {
  assert.notDeepEqual(errorsAfter((d) => (d.defaultIndex = d.defaultIndex === "sp500" ? "msci" : "sp500")), []);
});

test("a draft thesis cannot be published; the placeholder can", () => {
  assert.notDeepEqual(errorsAfter((d) => (withThesis(d).thesis.approved = false)), []);
  assert.deepEqual(
    errorsAfter((d) => {
      const thesis = withThesis(d).thesis;
      thesis.approved = false;
      thesis.points = ["why", "risk", "sell"].map((part) => ({ part, kind: "opinion", text: { ...DRAFT_PLACEHOLDER } }));
    }),
    []
  );
});

test("finished lines: dates and a percentage only, reasons approved or placeholder", () => {
  assert.deepEqual(errorsAfter(withClosed), []);
  assert.notDeepEqual(errorsAfter((d) => (withClosed(d).closed[0].reasons.approved = false)), [], "a draft reason cannot be published");
  assert.deepEqual(
    errorsAfter((d) => {
      const r = withClosed(d).closed[0].reasons;
      r.approved = false;
      r.buy = { ...DRAFT_PLACEHOLDER };
      r.sell = { ...DRAFT_PLACEHOLDER };
    }),
    []
  );
  assert.notDeepEqual(errorsAfter((d) => (withClosed(d).closed[0].reasons.sell.en = "Sold for $400")), [], "an amount in a reason");
  assert.notDeepEqual(errorsAfter((d) => (withClosed(d).closed[0].closed = "2001-01-01")), [], "sold before it was bought");
  assert.notDeepEqual(errorsAfter((d) => (withClosed(d).closed[0].result = -100)), [], "a loss beyond 100 %");
});

/* ---------- the monthly calculation, run on a temporary copy of the project ---------- */

const sandboxes: string[] = [];
after(() => sandboxes.forEach((d) => rmSync(d, { recursive: true, force: true })));

const trade = (trade_id: string, symbol: string, side: string, size: number, net_amount: number, commission: number, realized_pnl: number, trade_time: string, currency = "USD") => ({
  trade_id,
  symbol,
  sec_type: "STK",
  side,
  size,
  net_amount,
  commission,
  realized_pnl,
  trade_time,
  currency
});

const fixtures = () => ({
  "performance.json": { portfolio_measure: "TWR", accounts: { account: { periods: { "1M": { dates: ["20260101", "20260102", "20260103"], cps: [0, 0, 0.01], nav: [0, 1000, 1010] } } } } },
  "benchmark.json": { time: ["2026-01-01", "2026-01-02", "2026-01-03"], close: [50, 51, 52] },
  "fx.json": { close: [1.1] },
  "sp500.json": { time: ["2026-01-01", "2026-01-02", "2026-01-03"], close: [70, 71, 70] },
  "positions.json": {
    positions: [
      { contract_description: "IUSQ", position: 60, market_value: 600, currency: "EUR", market_price: 11, average_price: 10 },
      { contract_description: "ARGX", position: 66, market_value: 330, currency: "USD", market_price: 5, average_price: 5 }
    ]
  },
  /* AVGO: bought for 200 + 1 of fees, sold for 240 − 1 of fees: (239 − 201) / 201 = +18.91 % */
  "trades.json": {
    trades: [
      trade("t1", "IUSQ", "BUY", 60, 540, 1, 0, "2026-01-02T09:00:00Z", "EUR"),
      trade("t2", "ARGX", "BUY", 66, 330, 1, 0, "2026-01-02T15:00:00Z"),
      trade("t3", "AVGO", "BUY", 2, 200, 1, 0, "2026-01-01T15:00:00Z"),
      trade("t4", "AVGO", "SELL", 2, 240, 1, 38, "2026-01-03T15:00:00Z"),
      { trade_id: "fx1", symbol: "EUR.USD", sec_type: "CASH", side: "SELL", size: 100, net_amount: 110, commission: 0, realized_pnl: 0, trade_time: "2026-01-02T15:00:00Z", currency: "USD" }
    ]
  },
  "allocation.json": { allocations: { FINANCIAL_INSTRUMENT: { long_positions: { items: [{ id: "CASH_BALANCE", nav: 100 }] } } } }
});

function compute(change: (f: any) => void = () => {}, inside = false, published?: unknown) {
  const dir = mkdtempSync(join(tmpdir(), "radu-test-"));
  sandboxes.push(dir);
  const project = join(dir, "project");
  for (const file of ["scripts/compute-data.ts", "scripts/instruments.ts", "src/data/types.ts", "src/data/validate.ts"]) cpSync(join(root, file), join(project, file));
  writeFileSync(join(project, "package.json"), '{"type":"module"}');
  if (published) writeFileSync(join(project, "src/data/portfolio.json"), JSON.stringify(published));
  const exports = inside ? join(project, "exports") : join(dir, "exports");
  mkdirSync(exports, { recursive: true });
  const files: any = fixtures();
  change(files);
  for (const [name, content] of Object.entries(files)) writeFileSync(join(exports, name), typeof content === "string" ? content : JSON.stringify(content));
  const run = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", join(project, "scripts/compute-data.ts")], { env: { ...process.env, IBKR_DIR: exports }, encoding: "utf8" });
  return { status: run.status, output: run.stdout + run.stderr, project };
}

test("complete exports give a valid file without any amount", () => {
  const { status, output, project } = compute();
  assert.equal(status, 0, output);
  const out = JSON.parse(readFileSync(join(project, "src/data/portfolio.json"), "utf8"));
  assert.equal(validatePortfolio(out).ok, true);
  assert.deepEqual(out.positions.map((p: any) => p.weight), [60, 30, 10]);
});

test("a missing value stops the calculation instead of becoming zero", () => {
  const broken: [string, (f: any) => void][] = [
    ["return", (f) => (f["performance.json"].accounts.account.periods["1M"].cps = [0, 0])],
    ["null return", (f) => (f["performance.json"].accounts.account.periods["1M"].cps[2] = null)],
    ["cash line", (f) => (f["allocation.json"].allocations.FINANCIAL_INSTRUMENT.long_positions.items = [])],
    ["cash value", (f) => delete f["allocation.json"].allocations.FINANCIAL_INSTRUMENT.long_positions.items[0].nav],
    ["market value", (f) => delete f["positions.json"].positions[0].market_value],
    ["average price", (f) => (f["positions.json"].positions[0].average_price = 0)],
    ["benchmark", (f) => f["benchmark.json"].close.pop()],
    ["exchange rate", (f) => (f["fx.json"].close = [])],
    ["S&P 500", (f) => f["sp500.json"].close.pop()],
    ["trades", (f) => delete f["trades.json"].trades],
    ["trade fees", (f) => delete f["trades.json"].trades[3].commission],
    ["realized gain", (f) => delete f["trades.json"].trades[3].realized_pnl],
    ["position size", (f) => delete f["positions.json"].positions[0].position]
  ];
  for (const [name, change] of broken) assert.equal(compute(change).status, 1, name);
});

test("an unreadable export is not quoted in the log", () => {
  const { status, output } = compute((f) => (f["positions.json"] = '{"positions": SECRETMARKER 987654'));
  assert.equal(status, 1);
  assert.ok(!output.includes("SECRETMARKER") && !output.includes("987654"), output);
});

test("days revised by IBKR after publication are recomputed, not kept", () => {
  const first = compute();
  const published = JSON.parse(readFileSync(join(first.project, "src/data/portfolio.json"), "utf8"));
  /* IBKR revises the last day from +1% to +2% */
  const { status, output, project } = compute((f) => (f["performance.json"].accounts.account.periods["1M"].cps[2] = 0.02), false, published);
  assert.equal(status, 0, output);
  const out = JSON.parse(readFileSync(join(project, "src/data/portfolio.json"), "utf8"));
  assert.equal(out.series[out.series.length - 1].portfolio, 102);
});

const output = (project: string) => JSON.parse(readFileSync(join(project, "src/data/portfolio.json"), "utf8"));

test("a line sold entirely becomes a finished line, with Radu's formula and no amount", () => {
  const { status, output: log, project } = compute();
  assert.equal(status, 0, log);
  const out = output(project);
  assert.deepEqual(out.closed, [
    {
      ticker: "AVGO",
      name: { en: "Broadcom", fr: "Broadcom" },
      type: "stock",
      opened: "2026-01-01",
      closed: "2026-01-03",
      result: 18.91,
      currency: "USD",
      reasons: { approved: false, buy: { ...DRAFT_PLACEHOLDER }, sell: { ...DRAFT_PLACEHOLDER } }
    }
  ]);
  assert.equal(out.positions[0].opened, "2026-01-02");
  const text = readFileSync(join(project, "src/data/portfolio.json"), "utf8");
  for (const secret of ["240", "201", "239", "540"]) assert.ok(!text.includes(secret), secret);
});

test("a line sold on the day, still listed by IBKR with zero shares, is a finished line", () => {
  const { status, output: log, project } = compute((f) =>
    f["positions.json"].positions.push({ contract_description: "AVGO", position: 0, market_value: 0, currency: "USD", market_price: 120, average_price: 0 })
  );
  assert.equal(status, 0, log);
  const out = output(project);
  assert.equal(out.closed.length, 1);
  assert.ok(!out.positions.some((p: any) => p.ticker === "AVGO"));
});

test("a partial sale is not a finished line", () => {
  const { status, output: log, project } = compute((f) => {
    f["trades.json"].trades[3] = trade("t4", "AVGO", "SELL", 1, 120, 1, 18, "2026-01-03T15:00:00Z");
    f["positions.json"].positions.push({ contract_description: "AVGO", position: 1, market_value: 0.0001, currency: "USD", market_price: 120, average_price: 100.5 });
  });
  assert.equal(status, 0, log);
  const out = output(project);
  assert.deepEqual(out.closed, []);
  const avgo = out.positions.find((p: any) => p.ticker === "AVGO");
  assert.equal(avgo.opened, "2026-01-01");
  assert.equal(avgo.partlySold, "2026-01-03");
});

test("trades that do not match the positions stop the calculation", () => {
  /* fewer shares bought than held, with no known purchase date */
  assert.equal(compute((f) => (f["trades.json"].trades[1].size = 50)).status, 1);
  /* a sale with no shares */
  assert.equal(compute((f) => f["trades.json"].trades.splice(2, 1)).status, 1);
  /* the trades and IBKR's realized gain disagree */
  assert.equal(compute((f) => (f["trades.json"].trades[3].realized_pnl = 80)).status, 1);
});

test("a line that disappears without a sale stops the calculation", () => {
  const first = compute();
  const published = output(first.project);
  /* next update: ARGX is gone from the positions, and no sale of it in the trades */
  const { status, output: log } = compute(
    (f) => {
      f["positions.json"].positions.splice(1, 1);
      f["trades.json"].trades.splice(1, 1);
    },
    false,
    published
  );
  assert.equal(status, 1);
  assert.match(log, /no longer held but trades\.json has no sale/);
});

test("finished lines and their approved reasons are kept at the next update", () => {
  const first = compute();
  const published = output(first.project);
  published.closed[0].reasons = { approved: true, buy: { en: "Why", fr: "Pourquoi" }, sell: { en: "Why not", fr: "Pourquoi pas" } };
  /* the same trades again: recomputed, reasons kept */
  const again = compute(() => {}, false, published);
  assert.equal(again.status, 0, again.output);
  assert.deepEqual(output(again.project).closed[0].reasons, published.closed[0].reasons);
  /* later: the AVGO trades have left the 90-day window, the line stays as published */
  const later = compute((f) => f["trades.json"].trades.splice(2, 2), false, published);
  assert.equal(later.status, 0, later.output);
  assert.deepEqual(output(later.project).closed, published.closed);
});

test("exports inside the project are refused", () => assert.equal(compute(() => {}, true).status, 1));
