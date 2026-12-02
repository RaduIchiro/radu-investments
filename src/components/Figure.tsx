import type { Lang } from "../content";
import { useCountUp } from "../hooks/useCountUp";
import { signedPct } from "../lib/format";
import { cx } from "../lib/css";

interface Props {
  value: number;
  lang: Lang;
  start: boolean;
  className?: string;
  /** Colour the figure green or red according to its sign. */
  tone?: boolean;
}

/** A signed percentage that rolls up to its value. Screen readers get the final value at once. */
export function Figure({ value, lang, start, className, tone = true }: Props) {
  const shown = useCountUp(value, start);
  const final = signedPct(value, lang);
  return (
    <span className={cx("num", tone && (value > 0 ? "up" : value < 0 ? "down" : undefined), className)}>
      <span aria-hidden="true">{signedPct(shown, lang)}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
