import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { hints, useCurrentHint } from "../lib/hints";
import { cx } from "../lib/css";
import { CloseIcon } from "./Icons";
import styles from "./Hint.module.css";

interface Props {
  id: string;
  /** Lower shows first */
  priority: number;
  text: string;
  action?: { label: string; run: () => void };
  /** Where the bubble opens, from the cursor tip */
  placement?: "below" | "above";
  /** Horizontal alignment of the bubble with the cursor */
  align?: "start" | "center" | "end";
  /** Position of the cursor tip inside the parent (which must be positioned) */
  at?: { x: string; y: string };
  /** When set, the tip waits until this section is on screen instead of its own spot */
  whenSection?: string;
  /** Extra wait before asking for a turn (ms) */
  delay?: number;
}

/** The bubble stays 4 s on screen; it opens 850 ms after the cursor starts moving. */
const SHOW_MS = 850 + 4000;

/**
 * Guide cursor, as on a shared design canvas: a named cursor glides to a small control and opens
 * a short help bubble, with a button that does the thing. Shown once, one at a time.
 */
export function Hint({ id, priority, text, action, placement = "below", align = "start", at = { x: "50%", y: "60%" }, whenSection, delay = 0 }: Props) {
  const { t } = usePrefs();
  const ref = useRef<HTMLSpanElement>(null);
  const current = useCurrentHint();
  const active = current === id;
  const [hold, setHold] = useState(false);
  const bubbleRef = useRef<HTMLSpanElement>(null);

  /* keep the bubble inside the screen: shift it sideways if it would overflow (a one-off translate, not animated) */
  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!active || !el) return;
    /* measured from the anchor and the bubble's layout offset, so the cursor's glide (a transform)
       does not distort the result */
    const fit = () => {
      el.style.translate = "0px 0px";
      const anchor = ref.current?.getBoundingClientRect();
      if (!anchor) return;
      const left = anchor.left + el.offsetLeft;
      const right = left + el.offsetWidth;
      const pad = 12;
      const dx = left < pad ? pad - left : right > window.innerWidth - pad ? window.innerWidth - pad - right : 0;
      el.style.translate = `${Math.round(dx)}px 0px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [active, text]);

  /* ask for a turn when the spot (or the given section) is on screen */
  useEffect(() => {
    const target = whenSection ? document.getElementById(whenSection) : ref.current;
    if (!target || !("IntersectionObserver" in window)) return;
    let wait = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        window.clearTimeout(wait);
        if (e.isIntersecting) wait = window.setTimeout(() => hints.request(id, priority), delay);
        else hints.withdraw(id);
      },
      { threshold: whenSection ? 0.2 : 0.9 }
    );
    io.observe(target);
    return () => {
      window.clearTimeout(wait);
      io.disconnect();
    };
  }, [id, priority, whenSection, delay]);

  /* close by itself after a while (not while the pointer or focus is on it) */
  useEffect(() => {
    if (!active || hold) return;
    const timer = window.setTimeout(() => hints.done(id), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [active, hold, id]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hints.done(id);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, id]);

  const style = { left: at.x, top: at.y } as CSSProperties;
  return (
    <span ref={ref} className={styles.anchor} style={style}>
      {active && (
        <span className={styles.guide} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
          <svg className={styles.cursor} viewBox="0 0 20 28" aria-hidden="true">
            <path d="M2 2 L2 22 L7 17.5 L10.5 25.5 L14 24 L10.5 16 L17 16 Z" />
          </svg>
          <span className={styles.name} aria-hidden="true">
            {t.hints.name}
          </span>
          <span ref={bubbleRef} className={cx(styles.bubble, styles[placement], styles[align])} role="status">
            <span className={styles.text}>{text}</span>
            {action && (
              <button
                type="button"
                className={styles.action}
                onClick={() => {
                  hints.done(id);
                  action.run();
                }}
              >
                {action.label}
              </button>
            )}
            <button type="button" className={styles.close} onClick={() => hints.done(id)} aria-label={t.hints.close}>
              <CloseIcon />
            </button>
          </span>
        </span>
      )}
    </span>
  );
}

/** Clicks a control of the page, as the visitor would. */
export const clickOn = (selector: string) => () => document.querySelector<HTMLElement>(selector)?.click();
