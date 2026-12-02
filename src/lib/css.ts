import type { CSSProperties } from "react";

/** Style object that also accepts CSS custom properties (e.g. { "--i": 2 }). */
export type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

/** Joins class names, skipping falsy values. */
export const cx = (...names: (string | false | null | undefined)[]): string => names.filter(Boolean).join(" ");
