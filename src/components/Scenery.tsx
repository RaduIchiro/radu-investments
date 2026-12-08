import { useEffect, useRef } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import styles from "./Scenery.module.css";

/**
 * Strips of the paper landscape between the sections, so the collage runs to the end of the page:
 * the sky (clouds, birds, a small sun), a range of peaks with pines, red canyon mesas and the river,
 * a meadow of flowers, and the sunset that closes the page. The sheets of the sections overlap their
 * edges, as if pasted on top. Each strip drifts a little against the scroll (transform only), only
 * while on screen. Original drawings; colours follow the theme.
 */

export type SceneKind = "sky" | "peaks" | "canyon" | "meadow" | "sunset";

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pine(x: number, base: number, h: number): string {
  const w = h * 0.36;
  return `M${x} ${base - h} L${x + w * 0.3} ${base - h * 0.62} L${x + w * 0.18} ${base - h * 0.62} L${x + w * 0.42} ${base - h * 0.3} L${x + w * 0.26} ${base - h * 0.3} L${x + w * 0.5} ${base - h * 0.06} L${x + w * 0.07} ${base - h * 0.06} L${x + w * 0.07} ${base} L${x - w * 0.07} ${base} L${x - w * 0.07} ${base - h * 0.06} L${x - w * 0.5} ${base - h * 0.06} L${x - w * 0.26} ${base - h * 0.3} L${x - w * 0.42} ${base - h * 0.3} L${x - w * 0.18} ${base - h * 0.62} L${x - w * 0.3} ${base - h * 0.62} Z`;
}

function Hiker({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g className={styles.figure} transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <circle cx="0" cy="-15.5" r="2.4" />
      <path d="M-2.2 -12.5 L2.4 -12.5 L2.8 -5 L1.6 0 L0.2 0 L0.4 -4.5 L-0.6 -4.5 L-1.4 0 L-2.8 0 L-2.4 -5 Z" />
      <path d="M-5.4 -12 L-2.2 -12.2 L-2.2 -6 L-5 -6.4 Z" />
    </g>
  );
}

function Birds({ x, y, n, seed }: { x: number; y: number; n: number; seed: number }) {
  const r = rand(seed);
  return (
    <g className={styles.flock}>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          className={styles.bird}
          style={{ animationDelay: `${(r() * 0.9).toFixed(2)}s` }}
          transform={`translate(${(x + i * 20 + r() * 18).toFixed(1)} ${(y + Math.abs(i - n / 2) * 5 + r() * 14).toFixed(1)}) scale(${(0.7 + r() * 0.4).toFixed(2)})`}
          d="M-9 0 C-6 -3.5 -3 -3.5 0 0.5 C3 -3.5 6 -3.5 9 0 C6 -1.6 3 -1 0 2.4 C-3 -1 -6 -1.6 -9 0 Z"
        />
      ))}
    </g>
  );
}

function Cloud({ x, y, s, flip = false, className }: { x: number; y: number; s: number; flip?: boolean; className?: string }) {
  return (
    <g className={cx(styles.cloudG, className)} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path className={styles.cloud} d="M0 60 C-18 30 10 6 40 16 C46 -18 100 -26 122 6 C146 -26 206 -16 214 26 C246 22 266 50 250 70 L10 74 C-6 74 -10 66 0 60 Z" />
      <path className={styles.cloudShade} d="M2 64 C60 72 140 58 200 66 C226 70 244 64 252 60 C256 70 250 74 240 74 L10 74 C0 74 -4 68 2 64 Z" />
    </g>
  );
}

function Flowers({ x0, x1, base, n, seed }: { x0: number; x1: number; base: number; n: number; seed: number }) {
  const r = rand(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + r() * (x1 - x0);
        const y = base - r() * 34;
        const c = i % 5 === 0 ? styles.flower3 : i % 2 ? styles.flower : styles.flower2;
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(3.5 + r() * 5.5).toFixed(1)} className={c} />;
      })}
    </g>
  );
}

const FOREST = (() => {
  const r = rand(21);
  const out: { x: number; h: number }[] = [];
  for (let x = -10; x < 1460; x += 22 + r() * 26) out.push({ x, h: 50 + r() * 70 });
  return out;
})();

function Scene({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case "sky":
      return (
        <>
          <Cloud x={60} y={70} s={0.9} />
          <Cloud x={1120} y={30} s={1.1} flip className={styles.slow} />
          <Cloud x={620} y={150} s={0.55} className={styles.slow} />
          <g className={styles.miniSun} transform="translate(1290 180)">
            <g className={styles.miniRays}>
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} transform={`rotate(${i * 30})`} d="M-6 -36 C-8 -50 6 -56 2 -70 C14 -54 10 -46 6 -36 Z" className={i % 2 ? styles.ray2 : styles.ray} />
              ))}
            </g>
            <circle r="32" className={styles.disc} />
          </g>
          <g className={styles.moonG} transform="translate(1290 180)">
            <circle r="26" className={styles.moon} />
          </g>
          <Birds x={360} y={60} n={9} seed={5} />
          <Birds x={900} y={130} n={5} seed={8} />
        </>
      );
    case "peaks":
      return (
        <>
          <path className={cx(styles.cut, styles.snow2)} d="M-20 260 L120 150 L200 110 L260 80 L330 130 L420 170 L520 120 L600 70 L640 60 L700 100 L800 150 L900 110 L980 80 L1040 70 L1120 120 L1220 160 L1320 110 L1400 90 L1460 120 L1460 260 Z" />
          <path className={styles.snow} d="M260 80 L330 130 L420 170 L360 170 L300 120 Z M640 60 L700 100 L800 150 L740 150 L680 110 Z M1040 70 L1120 120 L1220 160 L1150 160 L1080 110 Z" />
          {FOREST.map((t, i) => (
            <path key={i} d={pine(t.x, 262, t.h)} className={i % 3 ? styles.pine : styles.pine3} />
          ))}
          <Hiker x={640} y={61} />
          <Hiker x={1040} y={71} flip />
        </>
      );
    case "canyon":
      return (
        <>
          <path className={cx(styles.cut, styles.rock)} d="M-20 260 L-20 120 L60 118 L80 90 L240 88 L260 120 L320 124 L340 160 L520 162 L540 130 L560 100 L720 96 L740 130 L780 140 L800 170 L960 172 L980 120 L1000 80 L1180 76 L1200 110 L1260 116 L1280 150 L1460 150 L1460 260 Z" />
          <path className={styles.rock2} d="M80 90 L240 88 L250 110 L90 112 Z M560 100 L720 96 L730 118 L570 122 Z M1000 80 L1180 76 L1190 100 L1010 104 Z" />
          <path className={styles.rock3} d="M-20 150 L1460 182 L1460 200 L-20 168 Z" opacity="0.35" />
          <path className={cx(styles.cut, styles.river)} d="M-20 236 C200 214 300 250 520 232 C720 214 860 250 1060 228 C1220 212 1340 236 1460 226 L1460 246 C1340 256 1220 232 1060 248 C860 270 720 234 520 252 C300 270 200 234 -20 256 Z" />
          <path className={styles.riverShine} d="M40 240 C200 226 300 254 520 240 C720 226 860 256 1060 238 C1220 224 1340 242 1420 236" />
          <Hiker x={160} y={89} />
          <Hiker x={1090} y={77} flip />
        </>
      );
    case "meadow":
      return (
        <>
          <path className={cx(styles.cut, styles.hill)} d="M-20 260 L-20 170 C200 120 420 150 640 140 C880 128 1080 100 1260 120 C1360 130 1420 140 1460 150 L1460 260 Z" />
          <path className={cx(styles.cut, styles.leaf)} d="M-20 260 L-20 210 C140 186 280 200 420 196 C640 190 800 214 1000 200 C1200 186 1340 196 1460 204 L1460 260 Z" />
          <Flowers x0={20} x1={1420} base={240} n={120} seed={31} />
          <Birds x={1000} y={40} n={7} seed={13} />
          <Hiker x={700} y={140} />
        </>
      );
    case "sunset":
      return (
        <>
          <g className={styles.bigSun} transform="translate(720 250)">
            <g className={styles.miniRays}>
              {Array.from({ length: 16 }, (_, i) => (
                <path key={i} transform={`rotate(${i * 22.5})`} d="M-10 -96 C-14 -124 10 -136 4 -166 C24 -136 18 -120 10 -96 Z" className={i % 2 ? styles.ray2 : styles.ray} />
              ))}
            </g>
            <circle r="88" className={styles.disc} />
          </g>
          <g className={styles.moonG} transform="translate(900 120)">
            <circle r="34" className={styles.moon} />
          </g>
          <path className={cx(styles.cut, styles.autumn)} d="M-20 300 L-20 150 L80 140 L180 170 L300 210 L420 250 L440 320 L-20 320 Z" />
          <path className={cx(styles.cut, styles.rock)} d="M360 320 L420 260 L480 230 L540 190 L600 200 L660 160 L700 172 L760 150 L820 190 L880 180 L940 220 L1020 240 L1100 280 L1120 320 Z" />
          <path className={styles.rock2} d="M660 160 L700 172 L680 230 L720 270 L660 290 L640 230 Z M760 150 L820 190 L800 240 L760 260 L750 200 Z" />
          <path className={cx(styles.cut, styles.snow2)} d="M980 320 L1080 220 L1160 180 L1220 150 L1300 190 L1380 230 L1460 250 L1460 320 Z" />
          <path className={styles.snow} d="M1220 150 L1300 190 L1380 230 L1460 250 L1460 290 L1340 250 L1260 200 Z" />
          {FOREST.map((t, i) => (
            <path key={i} d={pine(t.x, 340, t.h * 0.9)} className={i % 3 ? styles.pine2 : styles.pine} />
          ))}
          <path className={cx(styles.cut, styles.leaf)} d="M-20 360 L-20 320 C200 300 420 316 720 310 C1000 304 1240 318 1460 312 L1460 360 Z" />
          <Flowers x0={10} x1={1430} base={350} n={110} seed={47} />
          <Birds x={180} y={60} n={10} seed={17} />
          <Hiker x={660} y={161} />
          <Hiker x={672} y={166} flip />
        </>
      );
  }
}

export function Scenery({ kind }: { kind: SceneKind }) {
  const { paused } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const tall = kind === "sunset";

  useEffect(() => {
    const el = ref.current;
    const inner = el?.firstElementChild as SVGSVGElement | null;
    if (!el || !inner || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let on = false;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2 - window.innerHeight / 2;
      inner.style.transform = `translate3d(0, ${(mid * -0.08).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (on && !raf) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      on = !!e?.isIntersecting;
      if (on) frame();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={cx(styles.strip, tall && styles.tall, paused && styles.still)} aria-hidden="true">
      <svg viewBox={tall ? "0 0 1440 360" : "0 0 1440 260"} preserveAspectRatio="xMidYMax slice" className={styles.svg}>
        <Scene kind={kind} />
      </svg>
    </div>
  );
}
