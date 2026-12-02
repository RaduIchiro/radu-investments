import raw from "./portfolio.json";
import { validatePortfolio } from "./validate";
import type { Portfolio } from "./types";

const result = validatePortfolio(raw);
if (!result.ok) throw new Error(`portfolio.json is invalid:\n${result.errors.join("\n")}`);

/** The checked portfolio data. Never contains amounts, only percentages and base-100 levels. */
export const PORTFOLIO: Portfolio = result.data;
