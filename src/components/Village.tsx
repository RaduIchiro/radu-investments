import { useRef, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { usePaperDepth } from "../hooks/usePaperDepth";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { Birds, Cloud } from "./PaperSky";
import styles from "./Village.module.css";

/**
 * Where the trail ends: an imaginary village cut from coloured paper, houses of every shape around
 * a little square, bunting across the street, smoke from the chimneys. At dusk the windows and the
 * string lights come on. The trail (drawn by <Trail />) arrives at the square. The two hills behind
 * are separate sheets of paper that rise as the village comes on screen (see usePaperDepth).
 */

type Roof = "gable" | "round" | "flat" | "spire" | "step";
interface House {
  x: number;
  base: number;
  w: number;
  h: number;
  roof: Roof;
  wall: string;
  top: string;
  smoke?: boolean;
}

const W1 = "var(--hl-yellow)";
const W2 = "var(--hl-pink)";
const W3 = "var(--hl-blue)";
const W4 = "var(--hl-green)";
const W5 = "var(--hl-lilac)";
const SN = "var(--l-snow2)";
const R1 = "var(--l-roof)";
const R2 = "var(--l-pine)";
const R3 = "var(--l-canyon2)";
const R4 = "var(--l-river)";

const BACK: House[] = [
  { x: 250, base: 262, w: 64, h: 58, roof: "gable", wall: SN, top: R2 },
  { x: 330, base: 258, w: 52, h: 84, roof: "spire", wall: W3, top: R1 },
  { x: 400, base: 262, w: 76, h: 50, roof: "round", wall: W5, top: R3, smoke: true },
  { x: 492, base: 260, w: 60, h: 66, roof: "step", wall: W1, top: R2 },
  { x: 852, base: 260, w: 70, h: 54, roof: "gable", wall: W2, top: R3 },
  { x: 936, base: 258, w: 48, h: 120, roof: "spire", wall: SN, top: R1 },
  { x: 1000, base: 262, w: 74, h: 60, roof: "flat", wall: W4, top: R2, smoke: true },
  { x: 1090, base: 262, w: 62, h: 52, roof: "round", wall: W1, top: R4 }
];

const FAR: House[] = [
  { x: 230, base: 214, w: 44, h: 36, roof: "gable", wall: W2, top: R1 },
  { x: 286, base: 210, w: 38, h: 46, roof: "step", wall: SN, top: R2 },
  { x: 338, base: 206, w: 50, h: 34, roof: "round", wall: W1, top: R3, smoke: true },
  { x: 452, base: 200, w: 46, h: 76, roof: "spire", wall: SN, top: R1 },
  { x: 514, base: 204, w: 48, h: 40, roof: "gable", wall: W3, top: R3 },
  { x: 576, base: 206, w: 40, h: 36, roof: "flat", wall: W5, top: R2 },
  { x: 832, base: 206, w: 46, h: 40, roof: "gable", wall: W4, top: R1 },
  { x: 892, base: 204, w: 40, h: 52, roof: "step", wall: W2, top: R2, smoke: true },
  { x: 946, base: 206, w: 52, h: 36, roof: "round", wall: W3, top: R3 },
  { x: 1012, base: 208, w: 44, h: 42, roof: "gable", wall: W1, top: R2 },
  { x: 1070, base: 210, w: 40, h: 34, roof: "flat", wall: SN, top: R1 }
];

const FRONT: House[] = [
  { x: 150, base: 330, w: 90, h: 70, roof: "gable", wall: W1, top: R1, smoke: true },
  { x: 260, base: 334, w: 70, h: 96, roof: "step", wall: W4, top: R3 },
  { x: 350, base: 332, w: 96, h: 62, roof: "round", wall: W2, top: R2 },
  { x: 466, base: 330, w: 84, h: 80, roof: "gable", wall: W3, top: R3, smoke: true },
  { x: 566, base: 334, w: 64, h: 58, roof: "flat", wall: SN, top: R1 },
  { x: 810, base: 334, w: 70, h: 64, roof: "flat", wall: W5, top: R2 },
  { x: 900, base: 330, w: 92, h: 82, roof: "gable", wall: W1, top: R3, smoke: true },
  { x: 1012, base: 334, w: 74, h: 100, roof: "spire", wall: W2, top: R2 },
  { x: 1104, base: 332, w: 96, h: 64, roof: "round", wall: W4, top: R1 },
  { x: 1220, base: 330, w: 80, h: 74, roof: "step", wall: W3, top: R3, smoke: true }
];

function roofPath(h: House, top: number): string {
  const { x, w } = h;
  const r = x + w;
  switch (h.roof) {
    case "gable":
      return `M${x - 8} ${top} L${x + w / 2} ${top - w * 0.5} L${r + 8} ${top} Z`;
    case "round":
      return `M${x - 6} ${top} C${x - 4} ${top - w * 0.62} ${r + 4} ${top - w * 0.62} ${r + 6} ${top} Z`;
    case "flat":
      return `M${x - 6} ${top} L${x - 2} ${top - 12} L${r + 2} ${top - 12} L${r + 6} ${top} Z`;
    case "spire":
      return `M${x - 6} ${top} L${x + w / 2} ${top - w * 1.25} L${r + 6} ${top} Z`;
    case "step":
      return `M${x - 6} ${top} L${x + w * 0.2} ${top - w * 0.36} L${x + w * 0.5} ${top - w * 0.36} L${x + w * 0.5} ${top - w * 0.6} L${x + w * 0.8} ${top - w * 0.6} L${r + 6} ${top} Z`;
  }
}

function HouseArt({ h, i }: { h: House; i: number }) {
  const top = h.base - h.h;
  const cols = Math.max(1, Math.floor(h.w / 30));
  const rows = Math.max(1, Math.floor((h.h - 30) / 28));
  const gap = h.w / (cols + 1);
  const wins = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const lit = (i * 7 + r * 3 + c) % 4 !== 0;
      wins.push(
        <rect
          key={`${r}-${c}`}
          x={h.x + gap * (c + 1) - 6}
          y={top + 12 + r * 28}
          width="12"
          height="14"
          rx={h.roof === "round" ? 6 : 1.5}
          className={cx(styles.win, lit && styles.lit)}
        />
      );
    }
  const door = Math.min(18, h.w * 0.24);
  return (
    <g>
      {h.smoke && (
        <g className={styles.smoke}>
          <rect x={h.x + h.w * 0.72} y={top - h.w * 0.42} width="9" height={h.w * 0.3} className={styles.chimney} />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={h.x + h.w * 0.72 + 4.5} cy={top - h.w * 0.46} r={5 + k * 1.5} className={styles.puff} style={{ animationDelay: `${k * 1.3 + (i % 3) * 0.4}s` }} />
          ))}
        </g>
      )}
      <rect x={h.x} y={top} width={h.w} height={h.h} fill={h.wall} className={styles.cut} />
      <path d={roofPath(h, top)} fill={h.top} className={styles.cut} />
      {wins}
      <path d={`M${h.x + h.w / 2 - door / 2} ${h.base} V${h.base - door * 1.3} a${door / 2} ${door / 2} 0 0 1 ${door} 0 V${h.base} Z`} className={styles.door} />
    </g>
  );
}

const FLAGS = Array.from({ length: 13 }, (_, i) => i);
const BUNT = ["var(--hl-yellow)", "var(--hl-pink)", "var(--hl-blue)", "var(--hl-green)", "var(--hl-lilac)"];

/** one sheet of paper in the stack */
function Layer({ rise, children }: { rise?: number; children: ReactNode }) {
  return (
    <svg viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" className={styles.svg} data-rise={rise}>
      {children}
    </svg>
  );
}

export function Village() {
  const { paused } = usePrefs();
  /* the smoke and bunting only move while the village is on screen */
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref);
  usePaperDepth(ref);
  return (
    <div ref={ref} className={cx(styles.village, (paused || !live) && styles.still)} data-village aria-hidden="true">
      <div className={styles.sky} data-lag="0.16">
        <Cloud left="3%" top="-5%" />
        <Cloud left="70%" top="-10%" size={1.1} flip slow />
        <Birds left="38%" top="2%" />
      </div>
      <Layer rise={0.14}>
        {/* the upper village, further up the hill: a church, a windmill, small houses */}
        <path className={cx(styles.far, styles.cut)} d="M-20 380 V170 C200 100 420 124 600 112 C700 106 760 106 840 112 C1040 124 1240 92 1460 134 V380 Z" />
        {[40, 90, 150, 1300, 1350, 1400].map((x, i) => (
          <path key={x} className={cx(i % 2 ? styles.pine2 : styles.pine, styles.cut)} d={`M${x} ${110 + (i % 3) * 12} l14 34 h-7 l12 26 h-38 l12 -26 h-7 Z`} />
        ))}
        {FAR.map((h, i) => (
          <HouseArt key={`u${i}`} h={h} i={i + 7} />
        ))}
        <g transform="translate(1186 214)">
          <path d="M-22 0 L-14 -92 H14 L22 0 Z" className={cx(styles.mill, styles.cut)} />
          <path d="M-7 0 V-22 a7 7 0 0 1 14 0 V0 Z" className={styles.millDoor} />
          <g transform="translate(0 -92)">
            <g className={styles.blades}>
              {[0, 90, 180, 270].map((a) => (
                <rect key={a} x="-5" y="-62" width="10" height="58" rx="2" transform={`rotate(${a})`} className={cx(styles.blade, styles.cut)} />
              ))}
            </g>
            <circle r="6" className={styles.hub} />
          </g>
        </g>
      </Layer>
      <Layer rise={0.06}>
        <g transform="translate(0 160)">
        <path className={cx(styles.hill, styles.cut)} d="M-20 340 V190 C160 140 360 170 560 156 C760 142 960 120 1160 140 C1300 152 1400 170 1460 176 V340 Z" />
        {[60, 96, 1300, 1340, 1384].map((x, i) => (
          <path key={x} className={cx(i % 2 ? styles.pine2 : styles.pine, styles.cut)} d={`M${x} ${150 + (i % 3) * 10} l16 40 h-8 l14 30 h-44 l14 -30 h-8 Z`} />
        ))}
        {BACK.map((h, i) => (
          <HouseArt key={`b${i}`} h={h} i={i} />
        ))}
        </g>
      </Layer>
      <Layer>
        <g transform="translate(0 160)">
        <path className={cx(styles.ground, styles.cut)} d="M-20 420 V300 C200 280 420 300 640 292 C700 290 740 290 800 292 C1020 300 1240 282 1460 296 V370 Z" />
        <ellipse cx="720" cy="300" rx="120" ry="26" className={cx(styles.square, styles.cut)} />
        <g transform="translate(634 298)">
          <rect x="-3" y="-60" width="6" height="56" className={styles.trunk} />
          <circle cx="0" cy="-70" r="26" className={cx(styles.crown, styles.cut)} />
          <circle cx="-14" cy="-58" r="16" className={cx(styles.crown2, styles.cut)} />
        </g>
        <path d="M566 270 Q720 318 880 268" className={styles.string} />
        {FLAGS.map((i) => {
          const t = (i + 0.5) / FLAGS.length;
          const x = (1 - t) * (1 - t) * 566 + 2 * (1 - t) * t * 720 + t * t * 880;
          const y = (1 - t) * (1 - t) * 270 + 2 * (1 - t) * t * 318 + t * t * 268;
          return (
            <g key={i}>
              <path d={`M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 13} Z`} fill={BUNT[i % BUNT.length]} className={styles.flag} style={{ animationDelay: `${(i % 4) * 0.3}s` }} />
              <circle cx={x} cy={y - 1} r="2.2" className={styles.bulb} />
            </g>
          );
        })}
        {FRONT.map((h, i) => (
          <HouseArt key={`f${i}`} h={h} i={i + 3} />
        ))}
        <path className={cx(styles.front, styles.cut)} d="M-20 420 V360 C240 344 480 362 720 356 C960 350 1200 364 1460 354 V384 C1200 396 960 386 720 392 C480 398 240 386 -20 394 Z" />
        {[110, 420, 650, 790, 1010, 1340].map((x, i) => (
          <circle key={x} cx={x} cy={368 + (i % 2) * 6} r={5 + (i % 3)} className={i % 2 ? styles.flower : styles.flower2} />
        ))}
        </g>
        <rect data-path-anchor x="720" y="460" width="1" height="1" fill="none" />
      </Layer>
    </div>
  );
}
