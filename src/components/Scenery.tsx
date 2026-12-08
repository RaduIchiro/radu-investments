import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import styles from "./Scenery.module.css";

/**
 * A travel journal between the sections: paper keepsakes glued on the page (a train ticket, stamps,
 * a postcard, a scrap of map, a luggage tag, instant photos, a postmark, a ginkgo leaf, and a sealed
 * envelope at the end). Each gap shows a different handful, so scrolling down reads like turning
 * the pages of the trip. The pieces drift a little against the scroll, each at its own depth,
 * only while on screen. Original drawings; the paper keeps its light colours in both themes.
 */

export type SceneKind = "departure" | "route" | "postcard" | "notes" | "arrival";

const P = "#fbf3e2";
const P2 = "#f1e2c2";
const INK = "#2a211c";
const MUTED = "#8a7a68";
const RED = "#c4513a";
const TEAL = "#4f7c8c";
const SKY = "#bfe0dc";
const SKY2 = "#e4f1ec";
const ROCK = "#d9714e";
const ROCK2 = "#b5532f";
const GREEN = "#6f8f4e";
const PINE = "#2f5d46";
const GOLD = "#e9a93b";
const SNOW = "#fffaf0";
const HAND = "Georgia, serif";

/** A rectangle with perforated (stamp) edges: semicircle bites every `step` units. */
function perf(w: number, h: number, step = 10, r = 3.2): string {
  let d = "M0 0";
  for (let x = 0; x < w; x += step) d += ` L${x + step / 2 - r} 0 A${r} ${r} 0 0 0 ${x + step / 2 + r} 0`;
  d += ` L${w} 0`;
  for (let y = 0; y < h; y += step) d += ` L${w} ${y + step / 2 - r} A${r} ${r} 0 0 0 ${w} ${y + step / 2 + r}`;
  d += ` L${w} ${h}`;
  for (let x = w; x > 0; x -= step) d += ` L${x - step / 2 + r} ${h} A${r} ${r} 0 0 0 ${x - step / 2 - r} ${h}`;
  d += ` L0 ${h}`;
  for (let y = h; y > 0; y -= step) d += ` L0 ${y - step / 2 + r} A${r} ${r} 0 0 0 0 ${y - step / 2 - r}`;
  return d + " Z";
}

const STAMP = perf(100, 120);

const BARS = (() => {
  const w = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2];
  let x = 212;
  return w.map((bw) => {
    const r = { x, w: bw };
    x += bw + 1.6;
    return r;
  });
})();

function Ticket({ fr }: { fr: boolean }) {
  return (
    <svg viewBox="0 0 260 110">
      <path d="M6 0 H254 Q260 0 260 6 V46 A9 9 0 0 0 260 64 V104 Q260 110 254 110 H6 Q0 110 0 104 V64 A9 9 0 0 0 0 46 V6 Q0 0 6 0 Z" fill={P} />
      <rect x="14" y="12" width="170" height="22" rx="3" fill={RED} />
      <text x="24" y="27.5" fill={SNOW} fontSize="11" fontWeight="700" letterSpacing="2">
        {fr ? "EXPRESS LONG TERME" : "LONG-TERM EXPRESS"}
      </text>
      <text x="16" y="62" fill={INK} fontSize="21" fontWeight="800" letterSpacing="-0.5">
        NAGOYA
      </text>
      <text x="16" y="82" fill={INK} fontSize="12.5" fontWeight="600">
        {fr ? "→ et bien plus loin" : "→ and much further"}
      </text>
      <text x="16" y="99" fill={MUTED} fontSize="8" letterSpacing="1.2">
        {fr ? "VOITURE 1 · PLACE 12A · ALLER SIMPLE" : "CAR 1 · SEAT 12A · ONE WAY"}
      </text>
      <line x1="198" y1="8" x2="198" y2="102" stroke={MUTED} strokeWidth="1.2" strokeDasharray="3 4" />
      {BARS.map((b) => (
        <rect key={b.x} x={b.x} y="18" width={b.w} height="62" fill={INK} />
      ))}
      <text x="228" y="96" fill={MUTED} fontSize="8" textAnchor="middle">
        No 0042
      </text>
    </svg>
  );
}

function Stamp({ art }: { art: "peak" | "pine" | "wave" }) {
  return (
    <svg viewBox="0 0 100 120">
      <path d={STAMP} fill={P} />
      <rect x="10" y="10" width="80" height="78" fill={art === "wave" ? SKY2 : SKY} />
      {art === "peak" && (
        <>
          <circle cx="68" cy="34" r="11" fill={GOLD} />
          <path d="M10 88 L44 40 L58 58 L66 50 L90 80 V88 Z" fill={ROCK} />
          <path d="M44 40 L52 51 L46 50 L40 46 Z" fill={SNOW} />
          <path d="M44 40 L58 58 L54 88 L36 88 Z" fill={ROCK2} opacity="0.55" />
        </>
      )}
      {art === "pine" && (
        <>
          <rect x="10" y="74" width="80" height="14" fill={GREEN} />
          <path d="M36 22 L50 46 H43 L54 64 H45 L56 78 H16 L27 64 H18 L29 46 H22 Z" fill={PINE} />
          <path d="M66 36 L76 54 H71 L80 70 H52 L61 54 H56 Z" fill="#3f7a5a" />
        </>
      )}
      {art === "wave" && (
        <>
          <circle cx="30" cy="30" r="10" fill={RED} />
          <path d="M10 66 C26 50 42 50 50 62 C40 58 34 64 40 70 C52 54 70 50 90 60 V88 H10 Z" fill={TEAL} />
          <path d="M10 76 C30 68 50 80 70 72 C78 69 84 70 90 72 V88 H10 Z" fill="#3b6271" />
        </>
      )}
      <rect x="10" y="10" width="80" height="78" fill="none" stroke={INK} strokeOpacity="0.15" />
      <text x="12" y="106" fill={INK} fontSize="13" fontWeight="800">
        2026
      </text>
      <text x="88" y="106" fill={RED} fontSize="8" fontWeight="700" textAnchor="end" letterSpacing="1">
        RN
      </text>
    </svg>
  );
}

function Postmark({ city, date }: { city: string; date: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 230 120">
      <g fill="none" stroke={RED} strokeOpacity="0.75" strokeWidth="2.4">
        <circle cx="58" cy="60" r="52" />
        <circle cx="58" cy="60" r="38" strokeWidth="1.4" />
        {[38, 52, 66, 80].map((y) => (
          <path key={y} d={`M116 ${y} c12 -8 24 8 36 0 s24 -8 36 0 s24 8 36 0`} />
        ))}
      </g>
      <defs>
        <path id={id} d="M14 60 A44 44 0 0 1 102 60" />
      </defs>
      <text fill={RED} fillOpacity="0.8" fontSize="12" fontWeight="800" letterSpacing="3">
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {city}
        </textPath>
      </text>
      <text x="58" y="66" fill={RED} fillOpacity="0.8" fontSize="13" fontWeight="700" textAnchor="middle">
        {date}
      </text>
      <text x="58" y="84" fill={RED} fillOpacity="0.8" fontSize="9" fontWeight="700" textAnchor="middle" letterSpacing="2">
        ★ ★ ★
      </text>
    </svg>
  );
}

const VEINS = [-60, -42, -24, -8, 8, 24, 42, 60].map((a) => {
  const r = (a * Math.PI) / 180;
  return { a, x: 55 + Math.sin(r) * 52, y: 74 - Math.cos(r) * 52 };
});

function Ginkgo() {
  return (
    <svg viewBox="0 0 110 130">
      <path d="M55 126 C54 108 54 92 55 74" fill="none" stroke="#a8782c" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M55 76 C26 74 6 50 6 24 C14 12 34 6 50 12 L55 30 L60 12 C76 6 96 12 104 24 C104 50 84 74 55 76 Z"
        fill={GOLD}
        stroke={SNOW}
        strokeWidth="2.5"
        paintOrder="stroke"
      />
      <g stroke="#c98a24" strokeWidth="1" opacity="0.7">
        {VEINS.map((v) => (
          <line key={v.a} x1="55" y1="74" x2={v.x.toFixed(1)} y2={v.y.toFixed(1)} />
        ))}
      </g>
    </svg>
  );
}

function MapScrap({ fr }: { fr: boolean }) {
  return (
    <svg viewBox="0 0 230 170">
      <path d="M6 10 L40 4 L70 9 L104 2 L140 8 L172 3 L206 9 L226 6 L222 40 L228 80 L220 118 L226 160 L190 166 L150 160 L110 167 L70 161 L34 168 L4 162 L9 120 L2 80 L8 44 Z" fill="#ece2c4" />
      <g fill="none" stroke="#b9a77c" strokeWidth="1.3">
        <path d="M120 40 C160 30 196 52 186 82 C176 110 130 112 112 92 C96 74 98 46 120 40 Z" />
        <path d="M134 56 C156 52 172 66 166 82 C160 96 138 98 128 86 C120 74 122 60 134 56 Z" />
        <path d="M146 68 C154 66 160 72 156 78 C152 84 144 82 142 76 C141 72 142 69 146 68 Z" />
        <path d="M30 120 C50 100 80 104 84 124 C88 144 54 152 38 142 C26 136 24 128 30 120 Z" />
      </g>
      <path d="M4 60 C40 70 60 50 90 66 C120 82 110 130 150 140 C180 148 200 130 226 138" fill="none" stroke="#8cbfd0" strokeWidth="5" strokeLinecap="round" />
      <path d="M30 150 C50 120 70 108 92 100 C116 92 120 74 150 72" fill="none" stroke={RED} strokeWidth="2.6" strokeDasharray="1 7" strokeLinecap="round" />
      <circle cx="30" cy="150" r="4" fill={RED} />
      <path d="M144 66 l12 12 m0 -12 l-12 12" stroke={RED} strokeWidth="3.4" strokeLinecap="round" />
      <g transform="translate(200 30)">
        <path d="M0 -14 L5 4 L0 0 L-5 4 Z" fill={INK} />
        <text y="18" fill={INK} fontSize="10" fontWeight="800" textAnchor="middle">
          N
        </text>
      </g>
      <text x="16" y="28" fill={MUTED} fontSize="10" fontStyle="italic" fontFamily={HAND}>
        {fr ? "le chemin, pas la ligne droite" : "the path, not a straight line"}
      </text>
    </svg>
  );
}

function Polaroid({ art, caption }: { art: "lake" | "city"; caption: string }) {
  return (
    <svg viewBox="0 0 150 180">
      <rect width="150" height="180" rx="2" fill="#fffdf7" />
      <svg x="12" y="12" width="126" height="126" viewBox="0 0 126 126">
        {art === "lake" ? (
          <>
            <rect width="126" height="126" fill={SKY} />
            <circle cx="92" cy="30" r="12" fill={GOLD} />
            <path d="M0 74 L30 40 L52 62 L74 36 L126 80 V126 H0 Z" fill="#9db4c8" />
            <path d="M30 40 L38 50 L30 48 L24 47 Z M74 36 L84 46 L76 45 L68 43 Z" fill={SNOW} />
            <rect y="80" width="126" height="46" fill="#7fb2c2" />
            <path d="M8 88 h30 M50 96 h40 M20 106 h26 M70 112 h34" stroke={SNOW} strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
            {[6, 22, 102, 116].map((x, i) => (
              <path key={x} d={`M${x} ${48 + (i % 2) * 8} l9 34 h-18 Z`} fill={PINE} />
            ))}
          </>
        ) : (
          <>
            <rect width="126" height="126" fill="#f6c58f" />
            <rect y="40" width="126" height="40" fill="#ef9f6c" />
            <circle cx="40" cy="74" r="20" fill="#fbe3a6" />
            <path d="M0 126 V86 H14 V70 H26 V92 H38 V60 H46 L48 50 L50 60 H56 V96 H70 V78 H84 V64 H92 V88 H104 V74 H116 V90 H126 V126 Z" fill="#5a4058" />
            <path d="M88 64 L88 40 L90 32 L92 40 L92 64 Z" fill="#5a4058" />
            <g fill="#fbe3a6">
              <rect x="40" y="68" width="3" height="4" />
              <rect x="49" y="76" width="3" height="4" />
              <rect x="74" y="86" width="3" height="4" />
              <rect x="96" y="96" width="3" height="4" />
              <rect x="18" y="98" width="3" height="4" />
            </g>
          </>
        )}
      </svg>
      <text x="75" y="164" fill={INK} fontSize="14" fontStyle="italic" fontFamily={HAND} textAnchor="middle">
        {caption}
      </text>
    </svg>
  );
}

function Postcard({ fr }: { fr: boolean }) {
  const lines = fr ? ["Patience,", "un mois après", "l'autre. — R."] : ["Patience,", "one month at", "a time. — R."];
  return (
    <svg viewBox="0 0 250 165">
      <rect width="250" height="165" rx="2" fill={P} />
      <rect x="8" y="8" width="128" height="149" fill={SKY} />
      <circle cx="96" cy="44" r="16" fill={GOLD} />
      <path d="M8 100 L40 60 L60 84 L86 52 L136 104 V157 H8 Z" fill={ROCK} />
      <path d="M86 52 L136 104 L110 104 Z" fill={ROCK2} opacity="0.5" />
      <path d="M8 124 C40 116 80 130 136 120 V157 H8 Z" fill={GREEN} />
      <text x="16" y="28" fill={INK} fontSize="10" fontWeight="800" letterSpacing="1.5">
        {fr ? "BONS BAISERS" : "GREETINGS"}
      </text>
      <line x1="146" y1="16" x2="146" y2="150" stroke={MUTED} strokeOpacity="0.5" />
      <g transform="translate(206 12) scale(0.32)">
        <path d={STAMP} fill={P2} />
        <rect x="10" y="10" width="80" height="78" fill={TEAL} />
        <circle cx="50" cy="48" r="20" fill={GOLD} />
      </g>
      {lines.map((l, i) => (
        <text key={i} x="154" y={62 + i * 16} fill={INK} fontSize="12" fontStyle="italic" fontFamily={HAND}>
          {l}
        </text>
      ))}
      {[116, 132, 148].map((y) => (
        <line key={y} x1="154" y1={y} x2="238" y2={y} stroke={MUTED} strokeOpacity="0.45" />
      ))}
    </svg>
  );
}

function Tag({ fr }: { fr: boolean }) {
  return (
    <svg viewBox="0 -24 110 254">
      <path d="M55 26 C44 4 26 -10 8 -22" fill="none" stroke="#a8865a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 0 H80 L110 30 V220 Q110 230 100 230 H10 Q0 230 0 220 V30 Z" fill="#e7c98f" />
      <circle cx="55" cy="28" r="11" fill={GOLD} />
      <circle cx="55" cy="28" r="6" fill="#8a6a3c" />
      <text x="55" y="68" fill={INK} fontSize="11" fontWeight="800" textAnchor="middle" letterSpacing="2">
        {fr ? "BAGAGE" : "BAGGAGE"}
      </text>
      <text x="55" y="112" fill={RED} fontSize="34" fontWeight="800" textAnchor="middle">
        NGO
      </text>
      <text x="55" y="138" fill={INK} fontSize="18" fontWeight="700" textAnchor="middle">
        ↓
      </text>
      <text x="55" y="172" fill={RED} fontSize="40" fontWeight="800" textAnchor="middle">
        ∞
      </text>
      {[192, 208].map((y) => (
        <line key={y} x1="14" y1={y} x2="96" y2={y} stroke={INK} strokeOpacity="0.3" />
      ))}
    </svg>
  );
}

function Envelope({ fr }: { fr: boolean }) {
  return (
    <svg viewBox="0 0 260 170">
      <rect width="260" height="170" rx="3" fill={P2} />
      <path d="M0 170 L104 88 M260 170 L156 88" stroke="#d9c49a" strokeWidth="2" />
      <path d="M0 0 H260 L130 100 Z" fill="#ead7ae" stroke="#d9c49a" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="130" cy="98" r="20" fill={RED} />
      <circle cx="130" cy="98" r="14" fill="none" stroke="#9e3a26" strokeWidth="2" />
      <text x="130" y="104" fill={SNOW} fontSize="16" fontWeight="800" textAnchor="middle" fontFamily={HAND}>
        R
      </text>
      <text x="130" y="150" fill={INK} fontSize="15" fontStyle="italic" fontFamily={HAND} textAnchor="middle">
        {fr ? "Merci d'être venu jusqu'ici" : "Thanks for coming this far"}
      </text>
    </svg>
  );
}

type Tape = "yellow" | "pink" | "green" | "blue";

interface Piece {
  /** position in the strip, % of its width and height */
  x: number;
  y: number;
  /** width: min px, preferred vw, max px */
  w: [number, number, number];
  rot: number;
  /** how much the piece drifts against the scroll */
  depth: number;
  /** left out on phones, where the strip is narrow */
  wide?: boolean;
  /** a strip of washi tape holds it */
  tape?: Tape;
  sway?: boolean;
  node: ReactNode;
}

function pieces(kind: SceneKind, fr: boolean): Piece[] {
  switch (kind) {
    case "departure":
      return [
        { x: 5, y: 22, w: [170, 19, 270], rot: -5, depth: 0.05, tape: "yellow", node: <Ticket fr={fr} /> },
        { x: 33, y: 40, w: [64, 7, 104], rot: 8, depth: 0.1, wide: true, node: <Stamp art="peak" /> },
        { x: 52, y: 6, w: [50, 6, 90], rot: -18, depth: 0.14, wide: true, sway: true, node: <Ginkgo /> },
        { x: 68, y: 34, w: [120, 15, 230], rot: -4, depth: 0.08, node: <Postmark city="NAGOYA" date="12 · 2025" /> }
      ];
    case "route":
      return [
        { x: 7, y: 6, w: [150, 17, 240], rot: 3, depth: 0.06, tape: "green", node: <MapScrap fr={fr} /> },
        { x: 39, y: 22, w: [90, 10, 150], rot: -7, depth: 0.11, wide: true, tape: "pink", node: <Polaroid art="lake" caption={fr ? "au calme" : "steady"} /> },
        { x: 64, y: 38, w: [60, 7, 100], rot: -6, depth: 0.08, node: <Stamp art="pine" /> },
        { x: 84, y: 0, w: [50, 6, 92], rot: 9, depth: 0.13, wide: true, sway: true, node: <Tag fr={fr} /> }
      ];
    case "postcard":
      return [
        { x: 7, y: 14, w: [160, 18, 260], rot: -4, depth: 0.06, tape: "blue", node: <Postcard fr={fr} /> },
        { x: 41, y: 44, w: [60, 7, 100], rot: 6, depth: 0.1, wide: true, node: <Stamp art="wave" /> },
        { x: 60, y: 8, w: [90, 10, 150], rot: 6, depth: 0.12, tape: "yellow", node: <Polaroid art="city" caption="Nagoya" /> },
        { x: 84, y: 34, w: [48, 5, 84], rot: 28, depth: 0.15, wide: true, sway: true, node: <Ginkgo /> }
      ];
    case "notes":
      return [
        { x: 6, y: 2, w: [50, 6, 92], rot: -11, depth: 0.12, sway: true, node: <Tag fr={fr} /> },
        { x: 21, y: 36, w: [120, 15, 230], rot: 5, depth: 0.07, wide: true, node: <Postmark city="KYOTO" date="03 · 2026" /> },
        { x: 48, y: 18, w: [170, 19, 270], rot: 4, depth: 0.06, tape: "pink", node: <Ticket fr={fr} /> },
        { x: 84, y: 40, w: [60, 7, 100], rot: -8, depth: 0.1, wide: true, node: <Stamp art="peak" /> }
      ];
    case "arrival":
      return [
        { x: 7, y: 42, w: [48, 5, 84], rot: -24, depth: 0.15, wide: true, sway: true, node: <Ginkgo /> },
        { x: 19, y: 10, w: [60, 7, 100], rot: -9, depth: 0.1, wide: true, node: <Stamp art="pine" /> },
        { x: 37, y: 16, w: [170, 19, 270], rot: -3, depth: 0.05, tape: "green", node: <Envelope fr={fr} /> },
        { x: 62, y: 46, w: [120, 15, 230], rot: -5, depth: 0.09, wide: true, node: <Postmark city="NAGOYA" date="12 · 2026" /> },
        { x: 80, y: 6, w: [90, 10, 150], rot: 8, depth: 0.12, tape: "blue", node: <Polaroid art="lake" caption={fr ? "à suivre" : "to be continued"} /> }
      ];
  }
}

export function Scenery({ kind }: { kind: SceneKind }) {
  const { paused, lang } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(el.children) as HTMLElement[];
    let raf = 0;
    let on = false;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2 - window.innerHeight / 2;
      for (const it of items) it.style.transform = `translate3d(0, ${(mid * -Number(it.dataset.depth)).toFixed(1)}px, 0)`;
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
  }, [kind]);

  return (
    <div ref={ref} className={cx(styles.strip, kind === "arrival" && styles.last, paused && styles.still)} aria-hidden="true">
      {pieces(kind, lang === "fr").map((p, i) => (
        <div
          key={i}
          data-depth={p.depth}
          className={cx(styles.piece, p.wide && styles.wide)}
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `clamp(${p.w[0]}px, ${p.w[1]}vw, ${p.w[2]}px)` } as CSSProperties}
        >
          <div className={cx(styles.paper, p.sway && styles.sway)} style={{ rotate: `${p.rot}deg` }}>
            {p.node}
            {p.tape && <span className={cx("tape", styles.tape, styles[`tape-${p.tape}`])} />}
          </div>
        </div>
      ))}
    </div>
  );
}
