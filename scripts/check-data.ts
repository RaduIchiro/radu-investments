/**
 * npm run check-data — fails (exit code 1) if src/data/portfolio.json breaks a rule:
 * weights not adding up to 100 % (± 0.5), a missing translation, or anything that looks like an amount.
 * It runs before every build, so Vercel refuses to publish a bad file.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validatePortfolio } from "../src/data/validate.ts";

const file = resolve(import.meta.dirname, "../src/data/portfolio.json");
let data: unknown;
try {
  data = JSON.parse(readFileSync(file, "utf8"));
} catch {
  /* the parser's own message quotes the file: never print it */
  console.error("✖ cannot read portfolio.json (missing file or invalid JSON)");
  process.exit(1);
}

const result = validatePortfolio(data);
if (!result.ok) {
  console.error(`✖ portfolio.json: ${result.errors.length} problem(s)`);
  for (const e of result.errors) console.error(`  - ${e}`);
  process.exit(1);
}

const p = result.data;
const pending = p.positions.filter((x) => x.thesis && !x.thesis.approved).map((x) => x.ticker);
console.log(`✔ portfolio.json is valid — ${p.positions.length} lines, data as of ${p.updated}${p.sample ? " (SAMPLE DATA)" : ""}`);
if (pending.length) console.log(`  Theses not yet approved (shown as "coming soon"): ${pending.join(", ")}`);
