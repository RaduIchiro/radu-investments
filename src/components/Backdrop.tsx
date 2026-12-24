import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { Birds, Cloud } from "./PaperSky";
import styles from "./Backdrop.module.css";

/**
 * The ground of the page: from the foot of the landscape to the village, sheets of coloured paper cut
 * into hills and laid one over the other, each section in its own part of the country (canyon, lake,
 * meadow, sunset, mountains, orchard). Trees, peaks and the sun stand behind the hills and come up as
 * the page scrolls. The sheets are placed from the sections as they are on the page, for any layout.
 */

const COUNTRY = ["canyon", "lake", "meadow", "sunset", "peaks", "orchard"] as const;
type Country = (typeof COUNTRY)[number];

interface Ridge {
  country: Country;
  /** which of the three papers of this country */
  tone: number;
  /** place in the country, from the top */
  n: number;
  y: number;
  h: number;
  /** hidden behind the floor of a scene, or under the landscape: no cut edge to show */
  flat: boolean;
}
interface Geo {
  ridges: Ridge[];
  edge: number;
}

function measure(main: HTMLElement): Geo | null {
  const bands = [...main.querySelectorAll<HTMLElement>(":scope > section.band")];
  const village = main.querySelector<HTMLElement>("[data-village]");
  if (bands.length !== COUNTRY.length || !village) return null;
  const wide = main.clientWidth >= 860;
  const edge = wide ? 90 : 46;
  const step = wide ? 330 : 900;
  /* a scene between two sections: the paper changes behind its floor */
  const floor = (el: Element) => {
    const s = el as HTMLElement;
    return s.offsetTop + s.offsetHeight * 0.82;
  };
  const starts = bands.map((b, i) => {
    const before = b.previousElementSibling;
    if (before?.matches("[data-stop]")) return { y: floor(before), flat: true };
    return i === 0 ? { y: b.offsetTop - 4, flat: true } : { y: b.offsetTop + edge * 0.45, flat: false };
  });
  const end = village.offsetTop + village.offsetHeight * 0.8;
  const ridges: Ridge[] = [];
  starts.forEach((s, i) => {
    const stop = starts[i + 1]?.y ?? end;
    /* counted from the top of the section: when a line of the receipt opens, the hills above stay put */
    for (let n = 0; n === 0 || stop - s.y - n * step > step * 0.5; n++) ridges.push({ country: COUNTRY[i]!, tone: n % 3, n, y: Math.round(s.y + n * step), h: 0, flat: n === 0 && s.flat });
  });
  /* each sheet runs on under the next one, so none shows its lower end when they move */
  ridges.forEach((r, i) => {
    const next = ridges[i + 1];
    r.h = Math.round(Math.min(next ? next.y + (next.flat ? 0 : 110) : end, end) - r.y);
  });
  /* past the village, the shore: the footer goes on in the same paper */
  ridges.push({ country: "lake", tone: 2, n: 0, y: Math.round(end), h: Math.ceil(main.offsetHeight - end), flat: true });
  return { ridges, edge };
}

/* hills cut with scissors: the line of the top edge, on a sheet 1440 wide and 100 high */
const EDGES = [
  "M0 34 C120 8 250 20 380 52 C520 86 660 88 800 70 C960 50 1090 12 1230 18 C1320 22 1390 36 1440 46",
  "M0 60 L70 34 L130 44 L200 14 L268 40 L330 58 L440 70 L560 84 L700 78 L820 86 L960 74 L1060 62 L1130 32 L1190 42 L1262 10 L1330 36 L1390 24 L1440 40",
  "M0 22 C90 14 160 40 260 56 C420 82 560 66 720 78 C880 90 1000 76 1120 48 C1220 24 1330 10 1440 26",
  "M0 48 C70 20 150 10 230 26 C340 48 420 84 600 82 C760 80 860 90 1010 72 C1150 54 1240 40 1300 26 C1350 14 1400 18 1440 30"
];

function Art({ w, h, children, className }: { w: number; h: number; children: ReactNode; className?: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cx(styles.art, className)}>
      {children}
    </svg>
  );
}

const PINE = "M0 -100 L12 -64 H7 L17 -32 H10 L20 -6 H3 V6 H-3 V-6 H-20 L-10 -32 H-17 L-7 -64 H-12 Z";

function Pines() {
  return (
    <Art w={210} h={170}>
      <path d={PINE} transform="translate(62 162) scale(1.55)" className={cx(styles.pine2, styles.cut)} />
      <path d={PINE} transform="translate(150 162) scale(1.3)" className={cx(styles.pine3, styles.cut)} />
      <path d={PINE} transform="translate(106 164) scale(1.05)" className={cx(styles.pine, styles.cut)} />
      <path d={PINE} transform="translate(26 164) scale(0.85)" className={cx(styles.pine3, styles.cut)} />
      <path d={PINE} transform="translate(188 164) scale(0.8)" className={cx(styles.pine, styles.cut)} />
    </Art>
  );
}

function Grove() {
  return (
    <Art w={210} h={170}>
      {(
        [
          [60, 78, 36, 46, styles.leaf],
          [146, 66, 40, 50, styles.autumn],
          [104, 100, 28, 34, styles.sunny],
          [186, 112, 22, 28, styles.leaf],
          [22, 114, 20, 26, styles.autumn]
        ] as const
      ).map(([x, y, rx, ry, c]) => (
        <g key={x}>
          <rect x={x - 3} y={y} width="6" height={166 - y} className={styles.trunk} />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} className={cx(c, styles.cut)} />
        </g>
      ))}
    </Art>
  );
}

function RedPeaks() {
  return (
    <Art w={330} h={210}>
      <path className={cx(styles.rock, styles.cut)} d="M4 210 L40 120 L74 96 L104 104 L150 40 L176 22 L206 62 L236 54 L276 118 L300 132 L326 210 Z" />
      <path className={styles.rock2} d="M176 22 L206 62 L196 110 L226 160 L190 210 L150 210 L166 140 L150 96 Z M74 96 L104 104 L84 160 L50 170 Z" />
      <path className={styles.rock3} d="M150 40 L176 22 L156 74 L128 92 Z M236 54 L276 118 L250 126 Z" />
    </Art>
  );
}

function SnowPeaks() {
  return (
    <Art w={340} h={230}>
      <path className={cx(styles.snow2, styles.cut)} d="M4 230 L60 140 L96 116 L150 40 L172 20 L204 58 L250 120 L280 134 L336 230 Z" />
      <path className={styles.snow} d="M172 20 L204 58 L250 120 L280 134 L300 168 L250 150 L222 160 L196 110 L186 70 Z" />
      <path className={styles.snow3} d="M172 20 L150 40 L128 78 L140 84 L116 122 L136 124 L108 176 L88 160 L104 124 L96 116 Z" />
    </Art>
  );
}

function Sun() {
  return (
    <Art w={260} h={260}>
      <g className={styles.day}>
        <g className={styles.rays}>
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 22.5} 130 130)`}
              d={i % 2 ? "M122 66 C117 44 134 34 128 12 C146 34 142 50 139 66 Z" : "M118 62 C110 30 136 20 126 -8 C154 24 146 40 142 62 Z"}
              className={i % 2 ? styles.ray2 : styles.ray}
            />
          ))}
        </g>
        <circle cx="130" cy="130" r="66" className={styles.disc} />
        <circle cx="130" cy="130" r="40" className={styles.ring} />
      </g>
      <g className={styles.night}>
        <circle cx="130" cy="120" r="62" className={styles.moon} />
        <circle cx="110" cy="104" r="11" className={styles.crater} />
        <circle cx="150" cy="138" r="7" className={styles.crater} />
        <circle cx="142" cy="96" r="5" className={styles.crater} />
      </g>
    </Art>
  );
}

/* on the round of the hill, thicker towards the top, which is the part that shows */
const BLOOMS = Array.from({ length: 46 }, (_, i) => {
  const x = 14 + ((i * 47) % 213);
  return { x, y: 118 - (0.45 + ((i * 29) % 56) / 100) * 80 * Math.sin((x / 240) * Math.PI), r: 5 + ((i * 7) % 6), c: i % 3 };
});

function Flowers() {
  return (
    <Art w={240} h={120}>
      <path className={styles.leaf} d="M0 120 C20 60 80 40 120 38 C170 38 220 64 240 120 Z" />
      {BLOOMS.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y.toFixed(1)} r={b.r} className={[styles.bloom, styles.bloom2, styles.bloom3][b.c]} />
      ))}
    </Art>
  );
}

/** one thing standing behind a hill; it comes up when the hill is on screen */
function Stand({ side, at, size, lift = 0, children }: { side: "left" | "right"; at: string; size: number; lift?: number; children: ReactNode }) {
  return (
    <div className={styles.stand} style={{ [side]: at, width: `calc(${size}px * var(--k))`, bottom: `calc(${lift}px * var(--k))` }}>
      <div data-up>{children}</div>
    </div>
  );
}

/* what stands behind the hills of each country, hill after hill */
const SCENERY: Record<Country, ReactNode[]> = {
  canyon: [
    null,
    <>
      <Cloud left="87%" top="-190px" size={0.7} flip />
      <Stand side="left" at="-3%" size={300}><RedPeaks /></Stand>
      <Stand side="right" at="-2%" size={270} lift={46}><Flowers /></Stand>
    </>
  ],
  lake: [
    <>
      <Birds left="8%" top="-150px" />
      <Stand side="left" at="1%" size={190}><Pines /></Stand>
      <Stand side="right" at="-3%" size={330}><SnowPeaks /></Stand>
    </>,
    <>
      <Cloud left="-3%" top="-170px" size={0.8} />
      <Stand side="right" at="1%" size={190}><Grove /></Stand>
    </>,
    <>
      <Cloud left="84%" top="-190px" size={0.7} flip slow />
      <Stand side="left" at="-3%" size={300}><RedPeaks /></Stand>
    </>
  ],
  meadow: [
    null,
    <>
      <Stand side="left" at="0%" size={200}><Grove /></Stand>
      <Stand side="right" at="-2%" size={260} lift={50}><Flowers /></Stand>
    </>,
    <>
      <Cloud left="82%" top="-170px" size={0.75} />
      <Stand side="left" at="-2%" size={260} lift={46}><Flowers /></Stand>
      <Stand side="right" at="0%" size={190}><Pines /></Stand>
    </>
  ],
  sunset: [
    <>
      <Stand side="right" at="-1%" size={250}><Sun /></Stand>
      <Stand side="left" at="-3%" size={310}><RedPeaks /></Stand>
    </>,
    <>
      <Birds left="86%" top="-130px" />
      <Stand side="left" at="0%" size={190}><Pines /></Stand>
    </>,
    <>
      <Cloud left="-2%" top="-180px" size={0.75} slow />
      <Stand side="right" at="-3%" size={300}><RedPeaks /></Stand>
    </>,
    <>
      <Stand side="left" at="0%" size={200}><Grove /></Stand>
      <Stand side="right" at="-2%" size={260} lift={46}><Flowers /></Stand>
    </>,
    <>
      <Cloud left="84%" top="-170px" size={0.75} flip />
      <Stand side="left" at="-3%" size={300}><RedPeaks /></Stand>
    </>
  ],
  peaks: [
    <>
      <Cloud left="83%" top="-150px" size={0.7} />
      <Stand side="left" at="-3%" size={340}><SnowPeaks /></Stand>
      <Stand side="right" at="1%" size={180}><Pines /></Stand>
    </>,
    <>
      <Birds left="4%" top="-120px" />
      <Stand side="right" at="-3%" size={330}><SnowPeaks /></Stand>
    </>
  ],
  orchard: [
    null,
    <>
      <Stand side="left" at="0%" size={200}><Grove /></Stand>
      <Stand side="right" at="-1%" size={250} lift={46}><Flowers /></Stand>
    </>
  ]
};

export function Backdrop() {
  const { paused } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  useLayoutEffect(() => {
    const main = ref.current?.parentElement;
    if (!main) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const next = measure(main);
      setGeo((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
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

  /* only the hills on screen move; nothing is measured while scrolling */
  useEffect(() => {
    const root = ref.current;
    if (!root || !geo) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const items = [...root.children].map((el, i) => ({ el: el as HTMLElement, r: geo.ridges[i]!, ups: [...el.querySelectorAll<HTMLElement>("[data-up]")], live: el.classList.contains(styles.live!) }));
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y0 = top - window.scrollY;
      items.forEach((it) => {
        const y = y0 + it.r.y;
        const live = y < vh + 80 && y + it.r.h > -80;
        if (live !== it.live) {
          it.live = live;
          it.el.classList.toggle(styles.live!, live);
        }
        if (!live || still) return;
        /* neighbours travel at different speeds, like layers at different distances */
        if (!it.r.flat) it.el.style.transform = `translate3d(0, ${(((y - vh / 2) / vh) * (it.r.n % 2 ? 44 : 16)).toFixed(1)}px, 0)`;
        const t = Math.max(0, Math.min(1, (vh * 1.02 - y) / (vh * 0.42)));
        const up = 1 - (1 - t) * (1 - t);
        it.ups.forEach((u, k) => {
          u.style.transform = `translate3d(0, ${(105 * (1 - Math.min(1, up * (1.15 - k * 0.15)))).toFixed(1)}%, 0)`;
        });
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [geo]);

  return (
    <div ref={ref} className={cx(styles.back, paused && styles.still)} data-backdrop aria-hidden="true">
      {geo?.ridges.map((r, i) => {
        const cut = EDGES[(COUNTRY.indexOf(r.country) * 2 + r.n) % EDGES.length];
        return (
        <div key={i === geo.ridges.length - 1 ? "shore" : `${r.country}-${r.n}`} className={cx(styles.ridge, styles[r.country], [styles.a, styles.b, styles.c][r.tone])} style={{ top: r.y - (r.flat ? 0 : geo.edge), height: r.h + (r.flat ? 0 : geo.edge) }}>
          {!r.flat && (
            <>
              <div className={styles.things} style={{ height: geo.edge }}>
                {SCENERY[r.country][r.n % SCENERY[r.country].length]}
              </div>
              <svg className={styles.edge} style={{ height: geo.edge }} viewBox="0 0 1440 100" preserveAspectRatio="none">
                <path d={`${cut} V100 H0 Z`} className={styles.shadow2} />
                <path d={`${cut} V100 H0 Z`} className={styles.shadow} />
                <path d={`${cut} V101 H0 Z`} className={styles.paper} />
                <path d={cut} className={styles.rim} />
              </svg>
            </>
          )}
          <div className={styles.fill} style={{ top: r.flat ? 0 : geo.edge - 1 }} />
        </div>
        );
      })}
    </div>
  );
}
