import { useRef } from "react";
import type { Ink } from "../content";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { Window } from "./Window";
import styles from "./Method.module.css";

const INKS: Ink[] = ["yellow", "green", "pink", "lilac"];
const TILT = ["-2.5deg", "1.8deg", "-1.2deg", "2.4deg"];

/** The four rules of the method, as post-it notes stuck on the window. */
export function Method() {
  const { t } = usePrefs();
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { threshold: 0.25, once: true });
  const live = useInView(ref);
  return (
    <Window id="method" file={t.method.file} title={t.method.title}>
      <ol ref={ref} className={cx(styles.notes, inView && styles.in, live && "live")}>
        {t.method.items.map((item, i) => (
          <li key={item.title} className={cx("loop", styles[INKS[i] ?? "yellow"])} style={{ "--r": TILT[i] ?? "0deg", "--i": i } as CSSVars}>
            <span className={cx("num", styles.n)}>{String(i + 1).padStart(2, "0")}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </Window>
  );
}
