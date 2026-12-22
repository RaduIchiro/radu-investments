/**
 * Checks portfolio.json. Used by `npm run check-data` (and therefore by every build) and by the
 * site itself, so the page never renders data that has not passed these rules.
 *
 * Only the fields listed here may exist: anything else is rejected. Error messages name the field
 * and the rule but never repeat the rejected content, so nothing private ends up in a log.
 */
import { ASSET_TYPES, REGIONS, SECTORS, TYPE_BUCKETS } from "./types.ts";
import type { Portfolio } from "./types.ts";

/** Weights must add up to 100 % within this margin. */
export const WEIGHT_TOLERANCE = 0.5;

/** The only text an unapproved thesis may contain: drafts never go into the public repository. */
export const DRAFT_PLACEHOLDER = { en: "To be written.", fr: "À rédiger." } as const;

/** Looks like an Interactive Brokers account number or an IBAN. */
const ACCOUNT_ID = /\bU\d{6,9}\b|\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b/;

/** Keys that would hold an amount, a price, a cost or a quantity. None may appear anywhere. */
const FORBIDDEN_KEY = /(amount|value|nav|price|cost|quantity|qty|shares|balance|cash_?flow|deposit|eur|usd|money|pnl|market_?val)/i;
/** Keys that are allowed even though they contain a forbidden fragment. */
const ALLOWED_KEYS = new Set(["moneyMarket"]);
/** A number written next to a currency (e.g. "500 €", "€500", "EUR 3,400", "12 USD", "$40"). */
const CURRENCY_AMOUNT = /(\d[\d\s.,]*\s*(€|eur\b|euros?\b|usd\b|us\$|\$|dollars?\b|yen\b|¥|jpy\b))|((€|\$|¥|\beur|\busd|\bjpy)\s*\d)/i;
/** Any euro sign or the word euro(s) next to a number, written the French way too ("3 400 €"). */
const EURO_WORD = /€/;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

type Errors = string[];

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isStr = (x: unknown): x is string => typeof x === "string";

/** A field name that is safe to print (anything unusual is masked). */
const safeName = (k: string) => (/^[A-Za-z_]{1,30}$/.test(k) ? k : "<hidden>");

function onlyKeys(x: Record<string, unknown>, allowed: readonly string[], where: string, errors: Errors): void {
  for (const k of Object.keys(x)) if (!allowed.includes(k)) errors.push(`${where}.${safeName(k)}: unknown field (not allowed)`);
}

function checkBilingual(x: unknown, where: string, errors: Errors): void {
  if (isObj(x)) onlyKeys(x, ["en", "fr"], where, errors);
  if (!isObj(x)) {
    errors.push(`${where}: expected { en, fr }`);
    return;
  }
  for (const lang of ["en", "fr"] as const) {
    const v = x[lang];
    if (!isStr(v) || v.trim() === "") errors.push(`${where}.${lang}: missing translation`);
  }
}

/** Walks every key and string of the file looking for anything that looks like money. */
function scanForMoney(x: unknown, path: string, errors: Errors): void {
  if (Array.isArray(x)) {
    x.forEach((v, i) => scanForMoney(v, `${path}[${i}]`, errors));
  } else if (isObj(x)) {
    for (const [k, v] of Object.entries(x)) {
      if (FORBIDDEN_KEY.test(k) && !ALLOWED_KEYS.has(k)) errors.push(`${path}.${safeName(k)}: field name suggests an amount (not allowed)`);
      scanForMoney(v, `${path}.${safeName(k)}`, errors);
    }
  } else if (isStr(x)) {
    if (CURRENCY_AMOUNT.test(x) || EURO_WORD.test(x)) errors.push(`${path}: text contains an amount or a currency sign`);
    if (ACCOUNT_ID.test(x)) errors.push(`${path}: text looks like an account number`);
  }
}

/** Dividends: a status, two dates and a percentage, nothing else. */
function checkDividends(x: unknown, where: string, errors: Errors): void {
  if (x === undefined) return;
  if (!Array.isArray(x)) {
    errors.push(`${where}: expected a list`);
    return;
  }
  x.forEach((d, i) => {
    const w = `${where}[${i}]`;
    if (!isObj(d)) {
      errors.push(`${w}: expected an object`);
      return;
    }
    onlyKeys(d, ["status", "exDate", "payDate", "net"], w, errors);
    if (d.status !== "paid" && d.status !== "due") errors.push(`${w}.status: expected paid or due`);
    for (const k of ["exDate", "payDate"] as const) if (!isStr(d[k]) || !ISO_DATE.test(d[k] as string)) errors.push(`${w}.${k}: expected an ISO date`);
    if (isStr(d.exDate) && isStr(d.payDate) && d.payDate < d.exDate) errors.push(`${w}: paid before the ex-date`);
    if (!isNum(d.net) || d.net < 0 || d.net > 50) errors.push(`${w}.net: expected a percentage between 0 and 50`);
  });
}

function sumCheck(weights: number[], where: string, errors: Errors): void {
  const total = weights.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 100) > WEIGHT_TOLERANCE) errors.push(`${where}: weights add up to ${total.toFixed(2)} %, expected 100 % ± ${WEIGHT_TOLERANCE}`);
}

function checkSlices(x: unknown, allowed: readonly string[], where: string, errors: Errors): void {
  if (!Array.isArray(x) || x.length === 0) {
    errors.push(`${where}: expected a non-empty list`);
    return;
  }
  const seen = new Set<string>();
  x.forEach((s, i) => {
    if (isObj(s)) onlyKeys(s, ["key", "weight"], `${where}[${i}]`, errors);
    if (!isObj(s) || !isStr(s.key) || !allowed.includes(s.key)) errors.push(`${where}[${i}].key: unknown key`);
    else if (seen.has(s.key)) errors.push(`${where}[${i}].key: duplicate "${s.key}"`);
    else seen.add(s.key);
    if (!isObj(s) || !isNum(s.weight) || s.weight < 0 || s.weight > 100) errors.push(`${where}[${i}].weight: expected a percentage 0–100`);
  });
  sumCheck(
    x.map((s) => (isObj(s) && isNum(s.weight) ? s.weight : 0)),
    where,
    errors
  );
}

export function validatePortfolio(x: unknown): { ok: true; data: Portfolio } | { ok: false; errors: string[] } {
  const errors: Errors = [];
  if (!isObj(x)) return { ok: false, errors: ["portfolio.json must contain an object"] };

  scanForMoney(x, "portfolio", errors);
  onlyKeys(x, ["sample", "updated", "inception", "method", "source", "benchmark", "reference", "defaultIndex", "series", "allocation", "positions", "closed"], "portfolio", errors);
  if (isObj(x.benchmark)) onlyKeys(x.benchmark, ["ticker", "name", "exchange"], "benchmark", errors);
  if (isObj(x.reference)) onlyKeys(x.reference, ["ticker", "name", "exchange"], "reference", errors);

  if (typeof x.sample !== "boolean") errors.push("sample: expected true or false");
  for (const k of ["updated", "inception"] as const) {
    if (!isStr(x[k]) || !ISO_DATE.test(x[k] as string)) errors.push(`${k}: expected an ISO date YYYY-MM-DD`);
  }
  if (x.method !== "TWR") errors.push('method: expected "TWR"');
  if (!isStr(x.source) || !x.source) errors.push("source: missing");
  if (!isObj(x.benchmark) || !isStr(x.benchmark.ticker) || !isStr(x.benchmark.name) || !isStr(x.benchmark.exchange)) errors.push("benchmark: expected { ticker, name, exchange }");
  if (!isObj(x.reference) || !isStr(x.reference.ticker) || !isStr(x.reference.name) || !isStr(x.reference.exchange)) errors.push("reference: expected { ticker, name, exchange }");

  /* performance series */
  if (!Array.isArray(x.series) || x.series.length < 2) {
    errors.push("series: expected at least two points");
  } else {
    let prev = "";
    x.series.forEach((p, i) => {
      if (isObj(p)) onlyKeys(p, ["date", "portfolio", "benchmark", "sp500"], `series[${i}]`, errors);
      if (!isObj(p) || !isStr(p.date) || !ISO_DATE.test(p.date)) {
        errors.push(`series[${i}].date: expected an ISO date`);
        return;
      }
      if (p.date <= prev) errors.push(`series[${i}].date: dates must be strictly increasing (${p.date})`);
      prev = p.date;
      for (const k of ["portfolio", "benchmark", "sp500"] as const) if (!isNum(p[k]) || (p[k] as number) <= 0) errors.push(`series[${i}].${k}: expected a positive index level`);
    });
    const first = x.series[0];
    const last = x.series[x.series.length - 1];
    if (isObj(first) && (first.portfolio !== 100 || first.benchmark !== 100 || first.sp500 !== 100)) errors.push("series[0]: every line must start at 100");
    if (isObj(first) && first.date !== x.inception) errors.push("inception: must equal the first date of the series");
    if (isObj(last) && last.date !== x.updated) errors.push("updated: must equal the last date of the series");
    /* the index shown by default is the weaker of the two since inception (see UPDATE.md) */
    if (isObj(last) && isNum(last.benchmark) && isNum(last.sp500)) {
      const weaker = last.sp500 < last.benchmark ? "sp500" : "msci";
      if (x.defaultIndex !== weaker) errors.push(`defaultIndex: expected "${weaker}", the index with the lower return since inception`);
    }
  }

  /* allocation */
  if (!isObj(x.allocation)) errors.push("allocation: missing");
  else {
    onlyKeys(x.allocation, ["type", "region", "sector"], "allocation", errors);
    checkSlices(x.allocation.type, TYPE_BUCKETS, "allocation.type", errors);
    checkSlices(x.allocation.region, REGIONS, "allocation.region", errors);
    checkSlices(x.allocation.sector, SECTORS, "allocation.sector", errors);
  }

  /* positions */
  if (!Array.isArray(x.positions) || x.positions.length === 0) errors.push("positions: expected a non-empty list");
  else {
    const tickers = new Set<string>();
    x.positions.forEach((p, i) => {
      const w = `positions[${i}]`;
      if (!isObj(p)) {
        errors.push(`${w}: expected an object`);
        return;
      }
      onlyKeys(p, ["ticker", "name", "type", "region", "sector", "weight", "performance", "thesis", "opened", "partlySold", "dividends"], w, errors);
      const name = isStr(p.ticker) && /^[A-Z0-9.]{1,8}$/.test(p.ticker) ? `${w} (${p.ticker})` : w;
      if (!isStr(p.ticker) || !/^[A-Z0-9.]{1,8}$/.test(p.ticker)) errors.push(`${w}.ticker: expected an upper-case ticker`);
      else if (tickers.has(p.ticker)) errors.push(`${name}: duplicate ticker`);
      else tickers.add(p.ticker);
      checkBilingual(p.name, `${name}.name`, errors);
      if (!ASSET_TYPES.includes(p.type as never)) errors.push(`${name}.type: unknown type`);
      if (!REGIONS.includes(p.region as never)) errors.push(`${name}.region: unknown region`);
      if (!SECTORS.includes(p.sector as never)) errors.push(`${name}.sector: unknown sector`);
      if (!isNum(p.weight) || p.weight < 0 || p.weight > 100) errors.push(`${name}.weight: expected a percentage 0–100`);
      if (p.performance !== null && !isNum(p.performance)) errors.push(`${name}.performance: expected a percentage or null`);

      const isCash = p.type === "cash";
      /* purchase and partial-sale dates: dates only, and none for cash */
      for (const k of ["opened", "partlySold"] as const) {
        const v = p[k];
        if (v === undefined) continue;
        if (isCash ? v !== null : v !== null && (!isStr(v) || !ISO_DATE.test(v))) errors.push(`${name}.${k}: expected an ISO date or null${isCash ? " (null for cash)" : ""}`);
      }
      if (isStr(p.opened) && isStr(p.partlySold) && p.partlySold < p.opened) errors.push(`${name}.partlySold: before the purchase date`);
      checkDividends(p.dividends, `${name}.dividends`, errors);
      if (isCash && p.dividends !== undefined && !(Array.isArray(p.dividends) && p.dividends.length === 0)) errors.push(`${name}.dividends: cash has no dividends`);
      if (isCash) {
        if (p.thesis !== null) errors.push(`${name}.thesis: cash has no thesis (use null)`);
      } else if (!isObj(p.thesis)) {
        errors.push(`${name}.thesis: missing (every holding needs a thesis, even a draft)`);
      } else {
        onlyKeys(p.thesis, ["approved", "points"], `${name}.thesis`, errors);
        const approved = p.thesis.approved;
        if (typeof approved !== "boolean") errors.push(`${name}.thesis.approved: expected true or false`);
        const points = p.thesis.points;
        if (!Array.isArray(points) || points.length === 0) errors.push(`${name}.thesis.points: expected at least one statement`);
        else {
          points.forEach((pt, j) => {
            const pw = `${name}.thesis.points[${j}]`;
            if (!isObj(pt)) {
              errors.push(`${pw}: expected an object`);
              return;
            }
            onlyKeys(pt, ["part", "kind", "source", "text"], pw, errors);
            if (pt.source !== undefined && !isStr(pt.source)) errors.push(`${pw}.source: expected text`);
            if (approved === false && (pt.source !== undefined || !isObj(pt.text) || pt.text.en !== DRAFT_PLACEHOLDER.en || pt.text.fr !== DRAFT_PLACEHOLDER.fr))
              errors.push(`${pw}: an unapproved thesis may only contain the placeholder (keep drafts out of the repository)`);
            if (!["why", "risk", "sell"].includes(pt.part as string)) errors.push(`${pw}.part: expected why, risk or sell`);
            if (!["fact", "calculation", "opinion", "rule"].includes(pt.kind as string)) errors.push(`${pw}.kind: expected fact, calculation, opinion or rule`);
            if (pt.kind === "fact" && (!isStr(pt.source) || !pt.source.trim())) errors.push(`${pw}.source: a fact needs a source`);
            checkBilingual(pt.text, `${pw}.text`, errors);
          });
          for (const part of ["why", "risk", "sell"]) {
            if (!points.some((pt) => isObj(pt) && pt.part === part)) errors.push(`${name}.thesis: no "${part}" statement`);
          }
        }
      }
    });
    sumCheck(
      x.positions.map((p) => (isObj(p) && isNum(p.weight) ? p.weight : 0)),
      "positions",
      errors
    );
  }

  /* finished lines: bought, then entirely sold */
  if (x.closed !== undefined) {
    if (!Array.isArray(x.closed)) errors.push("closed: expected a list");
    else {
      let prevClosed = "";
      const keys = new Set<string>();
      x.closed.forEach((c, i) => {
        const w = `closed[${i}]`;
        if (!isObj(c)) {
          errors.push(`${w}: expected an object`);
          return;
        }
        onlyKeys(c, ["ticker", "name", "type", "opened", "closed", "result", "currency", "reasons", "dividends"], w, errors);
        const ok = isStr(c.ticker) && /^[A-Z0-9.]{1,8}$/.test(c.ticker);
        const name = ok ? `${w} (${c.ticker})` : w;
        if (!ok) errors.push(`${w}.ticker: expected an upper-case ticker`);
        checkBilingual(c.name, `${name}.name`, errors);
        if (!ASSET_TYPES.includes(c.type as never) || c.type === "cash") errors.push(`${name}.type: unknown type`);
        for (const k of ["opened", "closed"] as const) if (!isStr(c[k]) || !ISO_DATE.test(c[k] as string)) errors.push(`${name}.${k}: expected an ISO date`);
        if (isStr(c.opened) && isStr(c.closed)) {
          if (c.closed < c.opened) errors.push(`${name}: sold before it was bought`);
          if (isStr(x.updated) && c.closed > x.updated) errors.push(`${name}.closed: after the valuation date`);
          if (prevClosed && c.closed > prevClosed) errors.push(`${name}: the most recent sale must come first`);
          prevClosed = c.closed;
          const key = `${c.ticker}:${c.opened}`;
          if (keys.has(key)) errors.push(`${name}: listed twice`);
          keys.add(key);
        }
        if (!isNum(c.result) || c.result <= -100 || c.result > 10000) errors.push(`${name}.result: expected a percentage above −100`);
        checkDividends(c.dividends, `${name}.dividends`, errors);
        /* only dividends earned while the line was held */
        if (Array.isArray(c.dividends) && isStr(c.opened) && isStr(c.closed))
          for (const d of c.dividends) if (isObj(d) && isStr(d.exDate) && (d.exDate <= c.opened || d.exDate > c.closed)) errors.push(`${name}.dividends: ex-date outside the holding period`);
        if (!isStr(c.currency) || !/^[A-Z]{3}$/.test(c.currency)) errors.push(`${name}.currency: expected a currency code`);
        if (!isObj(c.reasons)) errors.push(`${name}.reasons: missing`);
        else {
          onlyKeys(c.reasons, ["approved", "buy", "sell"], `${name}.reasons`, errors);
          if (typeof c.reasons.approved !== "boolean") errors.push(`${name}.reasons.approved: expected true or false`);
          for (const k of ["buy", "sell"] as const) {
            const t = c.reasons[k];
            checkBilingual(t, `${name}.reasons.${k}`, errors);
            if (c.reasons.approved === false && (!isObj(t) || t.en !== DRAFT_PLACEHOLDER.en || t.fr !== DRAFT_PLACEHOLDER.fr))
              errors.push(`${name}.reasons.${k}: unapproved reasons may only contain the placeholder (keep drafts out of the repository)`);
          }
        }
      });
    }
  }

  return errors.length ? { ok: false, errors } : { ok: true, data: x as unknown as Portfolio };
}
