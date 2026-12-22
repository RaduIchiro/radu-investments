import type { Lang } from "../content";
import { signedPct } from "../lib/format";
import { cx } from "../lib/css";

interface Props {
  value: number;
  lang: Lang;
  className?: string;
}

/** A signed percentage, green or red according to its sign. */
export function Figure({ value, lang, className }: Props) {
  return <span className={cx("num", value > 0 ? "up" : value < 0 ? "down" : undefined, className)}>{signedPct(value, lang)}</span>;
}
