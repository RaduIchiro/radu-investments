import { useEffect, useId, useState, type RefObject } from "react";
import { cx } from "../lib/css";
import { Cursor } from "./Objects";
import styles from "./WanderingCursor.module.css";

interface Point {
  x: number;
  y: number;
  click: boolean;
}

/** Time to travel to a spot, and time spent on it (ms) */
const MOVE_MS = 1100;
const STAY_MS = 700;

/**
 * Reads the waypoints of the desk: elements marked data-waypoint="<order>", optionally with
 * data-wx / data-wy (where to point inside the element, 0–1) and data-click (a click there).
 * Hidden elements (the folders on a phone) are skipped.
 */
function readPoints(desk: HTMLElement): Point[] {
  const box = desk.getBoundingClientRect();
  return [...desk.querySelectorAll<HTMLElement>("[data-waypoint]")]
    .filter((el) => el.offsetParent !== null && el.getBoundingClientRect().width > 0)
    .sort((a, b) => Number(a.dataset.waypoint) - Number(b.dataset.waypoint))
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.left - box.left + r.width * Number(el.dataset.wx ?? 0.5)),
        y: Math.round(r.top - box.top + r.height * Number(el.dataset.wy ?? 0.55)),
        click: el.dataset.click !== undefined
      };
    });
}

/**
 * Builds the loop as plain CSS keyframes: the cursor glides from spot to spot (transform only),
 * presses on the spots marked as clicks, and a ring spreads from its tip at each click.
 */
function buildKeyframes(name: string, pts: Point[]): { css: string; duration: number } {
  const seg = MOVE_MS + STAY_MS;
  const duration = pts.length * seg;
  const pc = (ms: number) => Math.min(100, (ms / duration) * 100).toFixed(3);
  const move: string[] = [];
  const press: string[] = ["0% { transform: none; }"];
  const ring: string[] = ["0% { transform: scale(0); opacity: 0; }"];
  const ease = "animation-timing-function: cubic-bezier(0.45, 0, 0.25, 1);";
  const last = pts[pts.length - 1];
  /* the loop starts on the last spot and first travels to spot 1, so the end meets the start */
  if (last) move.push(`0% { transform: translate(${last.x}px, ${last.y}px); ${ease} }`);
  pts.forEach((p, i) => {
    const arrive = i * seg + MOVE_MS;
    const leave = (i + 1) * seg;
    const at = `transform: translate(${p.x}px, ${p.y}px);`;
    move.push(`${pc(arrive)}% { ${at} }`, `${pc(leave)}% { ${at} ${i < pts.length - 1 ? ease : ""} }`);
    if (p.click) {
      const down = arrive + 150;
      press.push(`${pc(down)}% { transform: none; }`, `${pc(down + 110)}% { transform: scale(0.82); }`, `${pc(down + 260)}% { transform: none; }`);
      ring.push(`${pc(down + 100)}% { transform: scale(0); opacity: 0.55; }`, `${pc(down + 600)}% { transform: scale(1); opacity: 0; }`);
    }
  });
  press.push("100% { transform: none; }");
  ring.push("100% { transform: scale(1); opacity: 0; }");
  const css =
    `@keyframes ${name}-move { ${move.join(" ")} }\n` +
    `@keyframes ${name}-press { ${press.join(" ")} }\n` +
    `@keyframes ${name}-ring { ${ring.join(" ")} }`;
  return { css, duration };
}

interface Props {
  deskRef: RefObject<HTMLElement>;
  /** Anything that changes the layout of the desk (the language changes the text widths) */
  layoutKey: string;
}

/** A mouse cursor that tours the desk in a loop: folders, title, key figure, right-click menu. */
export function WanderingCursor({ deskRef, layoutKey }: Props) {
  const name = `wander${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [anim, setAnim] = useState<{ css: string; duration: number } | null>(null);

  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const pts = readPoints(desk);
        setAnim(pts.length >= 2 ? buildKeyframes(name, pts) : null);
      });
    };
    /* the waypoints move with the layout: measure again on resize and once the fonts are in */
    const ro = new ResizeObserver(update);
    ro.observe(desk);
    void document.fonts?.ready.then(update);
    /* the widget and menu settle after their entrance animation */
    const late = window.setTimeout(update, 1600);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      ro.disconnect();
    };
  }, [deskRef, name, layoutKey]);

  if (!anim) return null;
  const run = (kind: string, delay = 0) => `${name}-${kind} ${anim.duration}ms linear ${delay}ms infinite`;
  return (
    <>
      <style>{anim.css}</style>
      <span className={cx("loop", styles.mover)} style={{ animation: run("move") }} aria-hidden="true">
        <span className={cx("loop", styles.ring)} style={{ animation: run("ring") }} />
        <span className={cx("loop", styles.press)} style={{ animation: run("press") }}>
          <Cursor className={styles.cursor} />
        </span>
      </span>
    </>
  );
}
