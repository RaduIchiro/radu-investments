import { useRef, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { usePaperDepth } from "../hooks/usePaperDepth";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { Birds, Cloud, Leaves } from "./PaperSky";
import styles from "./Stop.module.css";

/**
 * Places the trail goes through between two sections: a small forest, then a little tavern by the
 * road. Paper cut-outs on the page; <Trail /> crosses each one along its floor, at the height marked
 * by the `data-path-anchor` point, so the hiker walks in front of the trees and past the tavern door.
 * Each scene is a stack of paper layers that move at their own pace (see usePaperDepth); the floor
 * and the anchor stay still.
 */

export type StopKind = "forest" | "tavern";

const YC = 206;

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pine(x: number, base: number, h: number): string {
  const w = h * 0.4;
  return `M${x} ${base - h} L${x + w * 0.3} ${base - h * 0.64} L${x + w * 0.18} ${base - h * 0.64} L${x + w * 0.42} ${base - h * 0.32} L${x + w * 0.26} ${base - h * 0.32} L${x + w * 0.5} ${base - h * 0.06} L${x + w * 0.07} ${base - h * 0.06} L${x + w * 0.07} ${base} L${x - w * 0.07} ${base} L${x - w * 0.07} ${base - h * 0.06} L${x - w * 0.5} ${base - h * 0.06} L${x - w * 0.26} ${base - h * 0.32} L${x - w * 0.42} ${base - h * 0.32} L${x - w * 0.18} ${base - h * 0.64} L${x - w * 0.3} ${base - h * 0.64} Z`;
}

/** the forest: tall trees first, so the short ones stand in front */
const TREES = (() => {
  const r = rand(11);
  const out: { x: number; h: number; base: number; round: boolean; tone: number }[] = [];
  for (let x = -20; x < 1470; x += 26 + r() * 30) {
    out.push({ x, h: 90 + r() * 110, base: YC + 4 - r() * 14, round: r() < 0.3, tone: Math.floor(r() * 4) });
  }
  return out.sort((a, b) => b.h - a.h);
})();

const FIREFLIES = (() => {
  const r = rand(29);
  return Array.from({ length: 22 }, () => ({ x: 80 + r() * 1280, y: 90 + r() * 170, d: r() * 3 }));
})();

const TONES = [styles.pine, styles.pine2, styles.pine3, styles.leaf];

function Floor() {
  return (
    <path
      className={cx(styles.floor, styles.cut)}
      d={`M-20 ${YC - 8} C300 ${YC - 16} 600 ${YC} 900 ${YC - 10} C1100 ${YC - 16} 1300 ${YC - 4} 1460 ${YC - 12} V292 C1200 304 900 294 720 300 C480 306 240 294 -20 302 Z`}
    />
  );
}

function Mushroom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-12" width="6" height="12" rx="2" className={styles.stem} />
      <path d="M-13 -11 C-12 -24 12 -24 13 -11 Z" className={cx(styles.cap, styles.cut)} />
      <circle cx="-5" cy="-16" r="1.8" className={styles.dot} />
      <circle cx="4" cy="-18" r="1.5" className={styles.dot} />
    </g>
  );
}

function Fern({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} className={styles.fern}>
      <path d="M0 0 C-4 -16 -2 -30 8 -40 C2 -30 0 -16 4 0 Z" />
      <path d="M2 0 C-10 -10 -22 -14 -30 -12 C-20 -8 -10 -4 0 2 Z" />
      <path d="M4 0 C14 -12 26 -18 34 -16 C24 -10 14 -4 6 2 Z" />
    </g>
  );
}

/** one sheet of paper in the stack */
function Layer({ rise, children }: { rise?: number; children: ReactNode }) {
  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" className={styles.svg} data-rise={rise}>
      {children}
    </svg>
  );
}

function Tree({ t }: { t: (typeof TREES)[number] }) {
  return t.round ? (
    <g>
      <rect x={t.x - 3} y={t.base - t.h * 0.45} width="6" height={t.h * 0.45} className={styles.trunk} />
      <ellipse cx={t.x} cy={t.base - t.h * 0.62} rx={t.h * 0.24} ry={t.h * 0.3} className={cx(t.tone === 3 ? styles.autumn : styles.leaf, styles.cut)} />
    </g>
  ) : (
    <path d={pine(t.x, t.base, t.h)} className={cx(TONES[t.tone], styles.cut)} />
  );
}

const TALL = TREES.filter((t) => t.h >= 145);
const SHORT = TREES.filter((t) => t.h < 145);

function Forest() {
  return (
    <>
      <Floor />
      <g className={styles.flies}>
        {FIREFLIES.map((f, i) => (
          <circle key={i} cx={f.x.toFixed(0)} cy={f.y.toFixed(0)} r="2.4" className={styles.fly} style={{ animationDelay: `${f.d.toFixed(2)}s` }} />
        ))}
      </g>
      <path d="M560 252 C600 244 660 246 690 254 C694 262 680 268 660 266 L570 266 C556 264 554 256 560 252 Z" className={cx(styles.log, styles.cut)} />
      <ellipse cx="686" cy="259" rx="7" ry="6" className={styles.logEnd} />
      <Mushroom x={330} y={262} />
      <Mushroom x={348} y={268} s={0.7} />
      <Mushroom x={980} y={258} s={0.9} />
      <Fern x={260} y={276} />
      <Fern x={470} y={270} flip />
      <Fern x={820} y={274} />
      <Fern x={1120} y={268} flip />
      <Mushroom x={1180} y={272} s={0.8} />
      {[400, 760, 900, 1050, 1250].map((x, i) => (
        <circle key={x} cx={x} cy={262 + (i % 3) * 8} r={4 + (i % 2)} className={i % 2 ? styles.flower : styles.flower2} />
      ))}
    </>
  );
}

function TavernHill() {
  return (
    <>
      <path className={cx(styles.hill, styles.cut)} d={`M-20 ${YC} C200 120 420 140 560 150 C700 160 780 150 900 140 C1100 120 1300 130 1460 160 V${YC + 20} H-20 Z`} />
      {[120, 170, 230, 1210, 1260, 1330].map((x, i) => (
        <path key={x} d={pine(x, YC - 4 - (i % 2) * 8, 110 + (i % 3) * 26)} className={cx(TONES[i % 3], styles.cut)} />
      ))}
    </>
  );
}

function Tavern({ fr }: { fr: boolean }) {
  const base = YC - 12;
  return (
    <>
      <Floor />
      {/* the tavern */}
      <g>
        <g className={styles.smoke}>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx="800" cy={base - 168} r={6 + k * 2} className={styles.puff} style={{ animationDelay: `${k * 1.3}s` }} />
          ))}
        </g>
        <rect x="788" y={base - 176} width="22" height="50" className={cx(styles.stone, styles.cut)} />
        <rect x="600" y={base - 70} width="240" height="70" className={cx(styles.stone, styles.cut)} />
        <rect x="608" y={base - 128} width="224" height="58" className={cx(styles.plaster, styles.cut)} />
        <g className={styles.beam}>
          <rect x="608" y={base - 74} width="224" height="5" />
          <rect x="608" y={base - 128} width="224" height="5" />
          {[608, 662, 716, 770, 826].map((x) => (
            <rect key={x} x={x} y={base - 128} width="5" height="58" />
          ))}
          <path d={`M613 ${base - 123} L662 ${base - 74} M662 ${base - 123} L613 ${base - 74} M776 ${base - 123} L826 ${base - 74} M826 ${base - 123} L776 ${base - 74}`} stroke="currentColor" strokeWidth="4" />
        </g>
        <path d={`M580 ${base - 124} L720 ${base - 200} L860 ${base - 124} Z`} className={cx(styles.roof, styles.cut)} />
        <rect x="690" y={base - 112} width="60" height="30" rx="3" className={cx(styles.win, styles.lit, styles.cut)} />
        <path d={`M700 ${base} V${base - 40} a20 20 0 0 1 40 0 V${base} Z`} className={styles.door} />
        <rect x="630" y={base - 54} width="34" height="28" rx="3" className={cx(styles.win, styles.lit, styles.cut)} />
        <rect x="776" y={base - 54} width="34" height="28" rx="3" className={cx(styles.win, styles.lit, styles.cut)} />
        {/* the hanging sign */}
        <g className={styles.beam}>
          <rect x="840" y={base - 110} width="54" height="5" />
        </g>
        <g className={styles.sign}>
          <path d={`M852 ${base - 105} V${base - 96} M884 ${base - 105} V${base - 96}`} className={styles.chain} />
          <rect x="838" y={base - 96} width="62" height="40" rx="4" className={cx(styles.board, styles.cut)} />
          <g transform={`translate(869 ${base - 84})`}>
            <rect x="-8" y="0" width="13" height="15" rx="2" className={styles.mug} />
            <path d="M5 3 h3 a3 3 0 0 1 0 8 h-3" fill="none" className={styles.mugHandle} />
            <ellipse cx="-1.5" cy="0" rx="8" ry="3.4" className={styles.foam} />
          </g>
        </g>
        <text x="720" y={base - 146} className={styles.name} textAnchor="middle">
          {fr ? "Taverne" : "Tavern"}
        </text>
        {/* outside: barrels, a bench, a lantern */}
        {[560, 586].map((x) => (
          <g key={x}>
            <rect x={x - 11} y={base - 30} width="22" height="30" rx="6" className={cx(styles.barrel, styles.cut)} />
            <path d={`M${x - 11} ${base - 22} h22 M${x - 11} ${base - 8} h22`} className={styles.hoop} />
          </g>
        ))}
        <g className={styles.beam}>
          <rect x="866" y={base - 20} width="56" height="6" rx="2" />
          <rect x="870" y={base - 14} width="5" height="14" />
          <rect x="912" y={base - 14} width="5" height="14" />
        </g>
        <rect x="904" y={base - 28} width="9" height="9" rx="2" className={styles.mug} />
        <rect x="674" y={base - 46} width="10" height="14" rx="2" className={cx(styles.lantern, styles.cut)} />
      </g>
      {[300, 420, 1000, 1100].map((x, i) => (
        <circle key={x} cx={x} cy={264 + (i % 2) * 10} r={4.5} className={i % 2 ? styles.flower : styles.flower2} />
      ))}
      <Fern x={480} y={272} />
      <Fern x={1020} y={276} flip />
    </>
  );
}

export function Stop({ kind }: { kind: StopKind }) {
  const { lang, paused } = usePrefs();
  /* leaves, clouds, fireflies, smoke and sign only move while this stop is on screen */
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref);
  usePaperDepth(ref);
  return (
    <div ref={ref} className={cx(styles.stop, (paused || !live) && styles.still)} data-stop={kind} aria-hidden="true">
      {kind === "forest" ? (
        <>
          <Layer rise={0.2}>
            {TALL.map((t, i) => (
              <Tree key={i} t={t} />
            ))}
          </Layer>
          <Layer rise={0.1}>
            {SHORT.map((t, i) => (
              <Tree key={i} t={t} />
            ))}
          </Layer>
        </>
      ) : (
        <>
          <div className={styles.sky} data-lag="0.22">
            <Cloud left="6%" top="-6%" />
            <Cloud left="76%" top="-18%" size={0.8} flip slow />
            <Birds left="30%" top="4%" />
          </div>
          <Layer rise={0.16}>
            <TavernHill />
          </Layer>
        </>
      )}
      <Layer>
        {kind === "forest" ? <Forest /> : <Tavern fr={lang === "fr"} />}
        <rect data-path-anchor x="720" y={YC} width="1" height="1" fill="none" />
      </Layer>
      {kind === "forest" && <Leaves />}
    </div>
  );
}
