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
    (d) => withThesis(d).thesis.points[0].text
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

/* ---------- the monthly calculation, run on a temporary copy of the project ---------- */

const sandboxes: string[] = [];
after(() => sandboxes.forEach((d) => rmSync(d, { recursive: true, force: true })));

const fixtures = () => ({
  "performance.json": { portfolio_measure: "TWR", accounts: { account: { periods: { "1M": { dates: ["20260101", "20260102", "20260103"], cps: [0, 0, 0.01], nav: [0, 1000, 1010] } } } } },
  "benchmark.json": { time: ["2026-01-01", "2026-01-02", "2026-01-03"], close: [50, 51, 52] },
  "fx.json": { close: [1.1] },
  "sp500.json": { time: ["2026-01-01", "2026-01-02", "2026-01-03"], close: [70, 71, 70] },
  "positions.json": {
    positions: [
      { contract_description: "IUSQ", market_value: 600, currency: "EUR", market_price: 11, average_price: 10 },
      { contract_description: "ARGX", market_value: 330, currency: "USD", market_price: 5, average_price: 5 }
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
    ["S&P 500", (f) => f["sp500.json"].close.pop()]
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

test("exports inside the project are refused", () => assert.equal(compute(() => {}, true).status, 1));
