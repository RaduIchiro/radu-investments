import { PORTFOLIO } from "../data/portfolio";
import type { Benchmark, IndexId, SeriesPoint } from "../data/types";

/** Level of the chosen index on a day of the series (base 100 at inception). */
export const indexLevel = (p: SeriesPoint, id: IndexId): number => (id === "sp500" ? p.sp500 : p.benchmark);

/** The ETF behind each index. */
export const indexFund = (id: IndexId): Benchmark => (id === "sp500" ? PORTFOLIO.reference : PORTFOLIO.benchmark);
