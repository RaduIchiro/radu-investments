import { cx } from "../lib/css";
import styles from "./PaperSky.module.css";

/**
 * The sky of the landscape, carried on down the page: cut-out clouds, birds and falling leaves for
 * the scenes between two sections. Each piece is its own small picture, so it moves without the
 * rest of the scene being drawn again. The scene's `.still` class stops them.
 */

export function Cloud({ left, top, size = 1, flip = false, slow = false }: { left: string; top: string; size?: number; flip?: boolean; slow?: boolean }) {
  return (
    <div className={cx(styles.cloud, slow && styles.slow)} style={{ left, top, width: `calc(clamp(130px, 19vw, 290px) * ${size})` }}>
      <svg viewBox="978 28 482 212" className={cx(styles.cloudArt, flip && styles.flip)}>
        <path
          className={styles.paper}
          d="M1010 182 C990 140 1030 104 1074 116 C1084 64 1150 44 1190 80 C1222 30 1306 36 1326 92 C1372 80 1420 112 1410 158 C1450 172 1444 214 1404 218 L1030 222 C992 222 986 194 1010 182 Z"
        />
        <path className={styles.shade} d="M1012 194 C1080 210 1180 186 1260 204 C1320 216 1380 196 1410 172 C1446 184 1442 214 1404 218 L1030 222 C1000 222 992 206 1012 194 Z" />
      </svg>
    </div>
  );
}

const BIRDS = [
  [14, 30, 1, 0],
  [36, 20, 0.85, 0.3],
  [58, 13, 1.05, 0.6],
  [80, 23, 0.8, 0.2],
  [101, 34, 0.95, 0.75]
] as const;

export function Birds({ left, top }: { left: string; top: string }) {
  return (
    <div className={styles.flock} style={{ left, top }}>
      <svg viewBox="0 0 116 46" width="116" height="46">
        {BIRDS.map(([x, y, s, d]) => (
          <path
            key={x}
            className={styles.bird}
            style={{ animationDelay: `${d}s` }}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M-9 0 C-6 -3.5 -3 -3.5 0 0.5 C3 -3.5 6 -3.5 9 0 C6 -1.6 3 -1 0 2.4 C-3 -1 -6 -1.6 -9 0 Z"
          />
        ))}
      </svg>
    </div>
  );
}

const LEAVES = [
  [12, 22, 0, 9, 0],
  [27, 34, 3.2, 11, 1],
  [44, 18, 6.1, 10, 2],
  [58, 30, 1.7, 12, 0],
  [73, 20, 4.8, 9.5, 1],
  [88, 32, 7.4, 11, 2]
] as const;

export function Leaves() {
  return (
    <>
      {LEAVES.map(([x, y, delay, time, tone]) => (
        <div key={x} className={styles.leaf} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-delay}s`, animationDuration: `${time}s` }}>
          <svg viewBox="-9 -13 18 26" width="13" height="19" className={[styles.tone0, styles.tone1, styles.tone2][tone]}>
            <path d="M0 -11 C8 -5 8 5 0 11 C-8 5 -8 -5 0 -11 Z" className={styles.leafPaper} />
            <path d="M0 -8 V9" className={styles.vein} />
          </svg>
        </div>
      ))}
    </>
  );
}
