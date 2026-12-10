import type { SeriesPoint } from "../data/types";
import type { PeriodId } from "../content";
import { monthsBefore } from "./format";

export interface Window {
  points: SeriesPoint[];
  /** True when the history is shorter than the requested period. */
  truncated: boolean;
}

/**
 * Points of a period, rebased to 100 on its first day. The first day is the last trading day on or
 * before the period start, so that "1 month" covers a full month of change.
 */
export function periodWindow(series: SeriesPoint[], period: PeriodId): Window {
  const last = series[series.length - 1];
  const first = series[0];
  if (!last || !first) return { points: [], truncated: false };
  let startIdx = 0;
  let truncated = false;
  if (period !== "all") {
    const cutoff = monthsBefore(last.date, period === "1m" ? 1 : 3);
    if (first.date > cutoff) truncated = true;
    else series.forEach((p, i) => p.date <= cutoff && (startIdx = i));
  }
  const slice = series.slice(startIdx);
  const base = slice[0]!;
  return {
    points: slice.map((p) => ({ date: p.date, portfolio: (100 * p.portfolio) / base.portfolio, benchmark: (100 * p.benchmark) / base.benchmark, sp500: (100 * p.sp500) / base.sp500 })),
    truncated
  };
}

/** About `count` round tick values covering [min, max]. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

export const linePath = (xs: number[], ys: number[]): string =>
  xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${(ys[i] ?? 0).toFixed(1)}`).join("");
