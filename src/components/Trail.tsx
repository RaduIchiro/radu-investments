import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import styles from "./Trail.module.css";

/**
 * A dirt trail cut from paper that leaves the mountains of the hero and winds down the whole page,
 * along the margins and behind the sheets, to the village at the bottom. A hiker walks it with the
 * scroll: the trail behind is trodden earth, the trail ahead only a line of pebbles. The path is
 * measured from the page itself (where each section starts and ends), so it follows any layout.
 */

type MarkKind = "sign" | "pines" | "rocks" | "fence" | "lamp";
interface Mark {
  kind: MarkKind;
  x: number;
  y: number;
  flip: boolean;
}
interface Geo {
  w: number;
  h: number;
  d: string;
  marks: Mark[];
  /** height ranges where the trail crosses the page: the hiker takes the whole range to cross */
  zones: [number, number][];
}

const MARKS: MarkKind[] = ["pines", "rocks", "fence", "pines", "lamp", "rocks"];

function measure(main: HTMLElement): Geo | null {
  const bands = Array.from(main.querySelectorAll<HTMLElement>(":scope > section.band"));
  const village = main.querySelector<HTMLElement>("[data-village]");
  const hero = main.firstElementChild as HTMLElement | null;
  if (!bands.length || !village || !hero) return null;
  const w = main.clientWidth;
  const h = main.offsetHeight;
  const wrap = bands[0]!.querySelector<HTMLElement>(".wrap");
  let margin = 16;
  if (wrap) {
    const cs = getComputedStyle(wrap);
    margin = wrap.offsetLeft + parseFloat(cs.paddingLeft);
  }
  const roomy = margin >= 110;
  const xs = [margin >= 64 ? margin / 2 : 14, w - (margin >= 64 ? margin / 2 : 14)];
  const amp = roomy ? Math.min(16, margin / 6) : 0;
  const g = Math.min(64, Math.max(34, parseFloat(getComputedStyle(bands[0]!).paddingTop) * 0.8));

  const mid = w / 2;
  const top = hero.offsetTop + hero.offsetHeight;
  let side = 0;
  let x = xs[side]!;
  let y = top + g;
  let d = `M${mid} ${top - 36} C${mid} ${top + 10} ${x} ${top - 10} ${x} ${y}`;
  const marks: Mark[] = [];
  if (roomy) marks.push({ kind: "sign", x: x + 44, y: top + 30, flip: false });

  /** a gentle meander down one margin, from y to y1 */
  const run = (y1: number, i: number) => {
    const len = y1 - y;
    if (len <= 0) return;
    const n = Math.max(1, Math.round(len / 300));
    const seg = len / n;
    let px = x;
    for (let k = 1; k <= n; k++) {
      const ny = y + seg * k;
      const nx = k === n ? x : x + (k % 2 ? amp : -amp);
      d += ` C${px.toFixed(1)} ${(ny - seg / 2).toFixed(1)} ${nx.toFixed(1)} ${(ny - seg / 2).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;
      px = nx;
    }
    if (roomy && len > 260) {
      marks.push({ kind: MARKS[i % MARKS.length]!, x: side ? x + 42 : x - 42, y: y + len * 0.5, flip: side === 1 });
    }
    y = y1;
  };

  // walk down the page: a run along the margin for each section, a crossing in each gap between
  // two sections, and a crossing along the floor of each stop (forest, tavern) on the way
  const mainTop = main.getBoundingClientRect().top;
  const anchor = (el: HTMLElement, frac: number) => {
    const a = el.querySelector("[data-path-anchor]");
    return a ? a.getBoundingClientRect().top - mainTop : el.offsetTop + el.offsetHeight * frac;
  };
  const zones: [number, number][] = [];
  const items = Array.from(main.children).filter((el) => el.matches("section.band, [data-stop]")) as HTMLElement[];
  let runIndex = 0;
  items.forEach((el, i) => {
    const next = items[i + 1];
    const bottom = el.offsetTop + el.offsetHeight;
    if (el.matches("[data-stop]")) {
      const yc = anchor(el, 0.64);
      const nx = xs[1 - side]!;
      const dir = Math.sign(nx - x);
      const span = Math.abs(nx - x);
      const yEnd = bottom + g;
      zones.push([y, yEnd]);
      d += ` C${x} ${yc} ${mid - dir * span * 0.25} ${yc} ${mid} ${yc}`;
      d += ` C${mid + dir * span * 0.25} ${yc} ${nx} ${yc} ${nx} ${yEnd}`;
      side = 1 - side;
      x = nx;
      y = yEnd;
      return;
    }
    run(bottom - g, runIndex++);
    if (next && !next.matches("[data-stop]")) {
      const nx = xs[1 - side]!;
      zones.push([y, bottom + g]);
      d += ` C${x} ${bottom + g * 0.1} ${nx} ${bottom - g * 0.1} ${nx} ${bottom + g}`;
      side = 1 - side;
      x = nx;
      y = bottom + g;
    }
  });

  const vTop = village.offsetTop;
  const end = anchor(village, 0.8);
  zones.push([y, end]);
  d += ` C${x} ${vTop + 40} ${mid} ${vTop - 30} ${mid} ${vTop + 50} L${mid} ${end}`;
  return { w, h, d, marks, zones };
}

function Hiker() {
  return (
    <g className={styles.hikerBody}>
      <circle cx="0" cy="-15.5" r="2.4" />
      <path d="M-2.2 -12.5 L2.4 -12.5 L2.8 -5 L1.6 0 L0.2 0 L0.4 -4.5 L-0.6 -4.5 L-1.4 0 L-2.8 0 L-2.4 -5 Z" />
      <path className={styles.pack} d="M-5.6 -12.4 L-2.2 -12.6 L-2.2 -5.6 L-5.2 -6 Z" />
      <path d="M2.4 -11 L6 -3.4 L5.2 -3 L2 -9" />
      <path d="M6 -16 L6.4 2" stroke="currentColor" strokeWidth="0.7" />
    </g>
  );
}

function MarkArt({ m, fr }: { m: Mark; fr: boolean }) {
  const t = `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${m.flip ? -1 : 1} 1)`;
  switch (m.kind) {
    case "sign":
      return (
        <g transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`}>
          <rect x="-2" y="-34" width="4" height="40" className={styles.wood} />
          <path className={cx(styles.board, styles.cut)} d="M-26 -40 H22 L32 -31 L22 -22 H-26 Z" />
          <text x="0" y="-27" className={styles.signText} textAnchor="middle">
            {fr ? "Village" : "Village"}
          </text>
        </g>
      );
    case "pines":
      return (
        <g transform={t}>
          <path className={cx(styles.pine, styles.cut)} d="M0 -52 L12 -30 H6 L16 -12 H8 L18 4 H-18 L-8 -12 H-16 L-6 -30 H-12 Z" />
          <path className={cx(styles.pine2, styles.cut)} d="M-22 -30 L-14 -16 H-18 L-11 -4 H-15 L-8 6 H-36 L-29 -4 H-33 L-26 -16 H-30 Z" />
        </g>
      );
    case "rocks":
      return (
        <g transform={t}>
          <path className={cx(styles.rock, styles.cut)} d="M-24 6 C-26 -6 -16 -14 -6 -10 C0 -18 14 -14 14 -4 C20 -2 20 6 14 6 Z" />
          <circle cx="-30" cy="0" r="4" className={styles.flower} />
          <circle cx="20" cy="-10" r="3.5" className={styles.flower2} />
          <circle cx="-14" cy="-18" r="3" className={styles.flower2} />
        </g>
      );
    case "fence":
      return (
        <g transform={t} className={styles.wood}>
          {[-26, -10, 6].map((px) => (
            <rect key={px} x={px} y="-22" width="5" height="28" rx="1.5" />
          ))}
          <rect x="-30" y="-16" width="44" height="4" />
          <rect x="-30" y="-6" width="44" height="4" />
        </g>
      );
    case "lamp":
      return (
        <g transform={t}>
          <rect x="-1.5" y="-40" width="3" height="46" className={styles.wood} />
          <path d="M-1.5 -40 H10 V-36" fill="none" className={styles.wire} />
          <rect x="5" y="-36" width="10" height="12" rx="2" className={cx(styles.lantern, styles.cut)} />
        </g>
      );
  }
}

export function Trail() {
  const { lang, paused } = usePrefs();
  const svgRef = useRef<SVGSVGElement>(null);
  const walkRef = useRef<SVGGElement>(null);
  const hikerRef = useRef<SVGGElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  // measure the page, and again whenever it changes size
  useLayoutEffect(() => {
    const main = svgRef.current?.parentElement;
    if (!main) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const next = measure(main);
      setGeo((prev) => (prev && next && prev.d === next.d && prev.w === next.w && prev.h === next.h ? prev : next));
    };
    update();
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(update);
    });
    ro.observe(main);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // the hiker walks to the point of the trail level with the lower part of the screen
  useEffect(() => {
    const svg = svgRef.current;
    const walk = walkRef.current;
    const hiker = hikerRef.current;
    const path = walk?.querySelector("path");
    if (!svg || !walk || !hiker || !path || !geo) return;
    const total = path.getTotalLength();
    const step = 6;
    const n = Math.ceil(total / step);
    const xs = new Float32Array(n + 1);
    const ys = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) {
      const p = path.getPointAtLength(Math.min(total, i * step));
      xs[i] = p.x;
      ys[i] = p.y;
    }
    // where the trail runs across the page, its height barely changes; spread the crossing over the
    // whole scroll range of the zone, so the hiker walks across instead of jumping
    const keys = Float32Array.from(ys);
    for (const [a, b] of geo.zones) {
      let i0 = -1;
      let i1 = -1;
      for (let i = 0; i <= n; i++) {
        if (ys[i]! >= a && ys[i]! <= b) {
          if (i0 < 0) i0 = i;
          i1 = i;
        }
      }
      if (i0 >= 0 && i1 > i0) for (let i = i0; i <= i1; i++) keys[i] = a + ((i - i0) / (i1 - i0)) * (b - a);
    }
    const strokes = Array.from(walk.querySelectorAll<SVGPathElement>("path"));
    for (const s of strokes) s.style.strokeDasharray = `${total} ${total}`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let stop = 0;
    let facing = 1;
    const place = (i: number) => {
      for (const s of strokes) s.style.strokeDashoffset = String(total - i * step);
      const j = Math.min(n, i + 2);
      const dx = xs[j]! - xs[Math.max(0, i - 2)]!;
      if (Math.abs(dx) > 1) facing = dx > 0 ? 1 : -1;
      hiker.setAttribute("transform", `translate(${xs[i]!.toFixed(1)} ${ys[i]!.toFixed(1)}) scale(${1.7 * facing} 1.7)`);
    };
    const frame = () => {
      raf = 0;
      const top = svg.getBoundingClientRect().top;
      const target = window.innerHeight * 0.62 - top;
      // the keys only ever grow down the trail: binary search
      let lo = 0;
      let hi = n;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (keys[m]! < target) lo = m + 1;
        else hi = m;
      }
      place(lo);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      hiker.classList.add(styles.walking!);
      clearTimeout(stop);
      stop = window.setTimeout(() => hiker.classList.remove(styles.walking!), 180);
    };
    if (reduce) {
      place(n);
      return;
    }
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(stop);
    };
  }, [geo]);

  return (
    <svg
      ref={svgRef}
      className={cx(styles.trail, paused && styles.still)}
      width={geo?.w ?? 0}
      height={geo?.h ?? 0}
      viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : undefined}
      aria-hidden="true"
    >
      {geo && (
        <>
          <path d={geo.d} className={styles.ahead} />
          <g ref={walkRef}>
            <path d={geo.d} className={styles.rim} />
            <path d={geo.d} className={styles.dirt} />
          </g>
          {geo.marks.map((m, i) => (
            <MarkArt key={i} m={m} fr={lang === "fr"} />
          ))}
          <g ref={hikerRef} className={styles.hiker}>
            <Hiker />
          </g>
        </>
      )}
    </svg>
  );
}
