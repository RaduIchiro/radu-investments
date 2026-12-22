import { useEffect, useMemo, useRef } from "react";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import styles from "./Landscape.module.css";

/**
 * The paper landscape of the hero, an original collage drawn in SVG: a spiral sun (the moon at dusk),
 * cut-out clouds, a flight of birds, a snowy peak, red rock summits, a pine forest and its lake, a
 * canyon ridge, a winding river and flowers. Every cut-out has the white rim of paper cut with
 * scissors. Tiny hikers climb the summits: the long climb of long-term investing.
 *
 * Six layers, each its own <svg> with the same view box, so they line up. While the page scrolls,
 * the far layers lag behind the near ones (parallax): transform only, one frame callback, at 60 fps.
 * Colours come from CSS variables, so the dusk theme recolours the same drawing.
 */

const VB = "0 0 1440 900";

/** a small deterministic random sequence, so the forest is the same on every visit */
function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pinePath(x: number, base: number, h: number, w: number): string {
  const tiers = 4;
  let d = `M${x} ${base - h}`;
  for (let i = 1; i <= tiers; i++) {
    const y = base - h + (h * 0.92 * i) / tiers;
    const half = (w / 2) * (0.35 + (0.65 * i) / tiers);
    const inner = half * 0.55;
    d += ` L${x + half} ${y} L${x + inner} ${y - 4}`;
  }
  d += ` L${x + w * 0.06} ${base - h * 0.08} L${x + w * 0.06} ${base} L${x - w * 0.06} ${base} L${x - w * 0.06} ${base - h * 0.08}`;
  for (let i = tiers; i >= 1; i--) {
    const y = base - h + (h * 0.92 * i) / tiers;
    const half = (w / 2) * (0.35 + (0.65 * i) / tiers);
    const inner = half * 0.55;
    d += ` L${x - inner} ${y - 4} L${x - half} ${y}`;
  }
  return d + " Z";
}

/** a hiker with a backpack, 18 units tall, standing on (x, y) */
function Hiker({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g className={styles.figure} transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <circle cx="0" cy="-15.5" r="2.4" />
      <path d="M-2.2 -12.5 L2.4 -12.5 L2.8 -5 L1.6 0 L0.2 0 L0.4 -4.5 L-0.6 -4.5 L-1.4 0 L-2.8 0 L-2.4 -5 Z" />
      <path d="M-5.4 -12 L-2.2 -12.2 L-2.2 -6 L-5 -6.4 Z" />
      <path d="M2.6 -11 L5.6 -4 L5 -3.6 L2.2 -9" />
    </g>
  );
}

const STARS = (() => {
  const r = rand(7);
  return Array.from({ length: 46 }, () => ({ x: r() * 1440, y: r() * 330, s: 0.6 + r() * 1.4, d: r() * 4 }));
})();

const BIRDS = (() => {
  const r = rand(11);
  return Array.from({ length: 14 }, (_, i) => ({ x: 90 + i * 19 + r() * 22, y: 92 + Math.abs(i - 6) * 6 + r() * 18, s: 0.7 + r() * 0.5, d: r() * 0.9 }));
})();

const FLOWERS = (() => {
  const r = rand(101);
  const pink = Array.from({ length: 80 }, (_, i) => {
    const x = 1010 + r() * 450;
    const y = 904 - r() * (x - 1000) * 0.2 - r() * 26;
    return { x, y, s: 4 + r() * 6, k: i % 5 === 0 ? 3 : i % 2 ? 1 : 2 };
  });
  const yellow = Array.from({ length: 30 }, () => ({ x: 10 + r() * 170, y: 872 + r() * 40, s: 3 + r() * 4 }));
  return { pink, yellow };
})();

export function Landscape({ className }: { className?: string }) {
  const { paused } = usePrefs();
  const rootRef = useRef<HTMLDivElement>(null);
  /* stars, clouds, birds and the river only move while the landscape is on screen */
  const live = useInView(rootRef);

  const forest = useMemo(() => {
    const r = rand(3);
    const back: string[] = [];
    const front: string[] = [];
    for (let x = -10; x < 1460; x += 17 + r() * 14) back.push(pinePath(x, 690, 70 + r() * 60, 34 + r() * 16));
    /* tall pines framing the sides, as in a photo cut out and pasted on */
    for (let x = -20; x < 1460; x += 26 + r() * 30) {
      const edge = Math.min(x, 1440 - x);
      const h = edge < 330 ? 170 + r() * 150 : 90 + r() * 70;
      front.push(pinePath(x, 712, h, h * 0.34));
    }
    return { back, front };
  }, []);

  /* parallax: the far layers lag behind while the hero scrolls away */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = [...root.querySelectorAll<SVGSVGElement>("[data-depth]")].map((el) => ({ el, k: Number(el.dataset.depth) }));
    let raf = 0;
    let lastY = -1;
    /* on narrow screens the landscape is short: a gentler parallax keeps the peaks in view */
    const soft = () => (window.innerWidth < 860 ? 0.35 : 1);
    const frame = () => {
      raf = 0;
      const y = window.scrollY;
      if (y === lastY) return;
      lastY = y;
      const h = root.offsetHeight + root.offsetTop;
      if (y > h) return;
      for (const { el, k } of layers) el.style.transform = k ? `translate3d(0, ${(y * k * soft()).toFixed(1)}px, 0)` : "";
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
  }, []);

  return (
    <div ref={rootRef} className={cx(styles.land, (paused || !live) && styles.still, className)} aria-hidden="true">
      {/* 1. sky things: stars, sun or moon, clouds, birds */}
      <svg data-depth="0.42" className={styles.layer} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <g className={styles.stars}>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} className={styles.star} style={{ animationDelay: `${s.d}s` }} />
          ))}
        </g>
        <g className={styles.sun}>
          <g className={styles.rays}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * 360;
              const long = i % 2 === 0;
              return (
                <path
                  key={i}
                  transform={`rotate(${a} 720 470)`}
                  d={long ? "M708 396 C700 360 726 340 716 300 C744 336 736 366 732 396 Z" : "M711 400 C706 376 724 366 718 340 C736 364 732 380 729 400 Z"}
                  className={long ? styles.ray : styles.ray2}
                />
              );
            })}
          </g>
          <circle cx="720" cy="470" r="80" className={styles.disc} />
          <path
            className={styles.spiral}
            d="M720 470 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 0 1 12 -12 a18 18 0 0 1 18 18 a26 26 0 0 1 -26 26 a34 34 0 0 1 -34 -34 a42 42 0 0 1 42 -42 a50 50 0 0 1 50 50 a58 58 0 0 1 -58 58"
          />
        </g>
        <g className={styles.moon}>
          <circle cx="760" cy="300" r="46" className={styles.moonDisc} />
          <circle cx="746" cy="290" r="8" className={styles.crater} />
          <circle cx="774" cy="312" r="5" className={styles.crater} />
          <circle cx="768" cy="284" r="3.5" className={styles.crater} />
        </g>
        <g className={styles.cloudL}>
          <path
            className={styles.cloud}
            d="M-40 330 C-60 280 -10 250 30 262 C30 214 92 190 128 222 C150 172 222 168 246 214 C292 200 330 240 314 282 C352 296 346 340 304 346 L-40 352 Z"
          />
          <path className={styles.cloudShade} d="M-40 330 C10 344 120 318 196 334 C250 344 296 322 314 300 C348 312 344 344 304 346 L-40 352 Z" />
        </g>
        <g className={styles.cloudR}>
          <path
            className={styles.cloud}
            d="M1010 182 C990 140 1030 104 1074 116 C1084 64 1150 44 1190 80 C1222 30 1306 36 1326 92 C1372 80 1420 112 1410 158 C1450 172 1444 214 1404 218 L1030 222 C992 222 986 194 1010 182 Z"
          />
          <path className={styles.cloudShade} d="M1012 194 C1080 210 1180 186 1260 204 C1320 216 1380 196 1410 172 C1446 184 1442 214 1404 218 L1030 222 C1000 222 992 206 1012 194 Z" />
        </g>
        <g className={styles.flock}>
          {BIRDS.map((b, i) => (
            <path
              key={i}
              className={styles.bird}
              style={{ animationDelay: `${b.d}s` }}
              transform={`translate(${b.x} ${b.y}) scale(${b.s})`}
              d="M-9 0 C-6 -3.5 -3 -3.5 0 0.5 C3 -3.5 6 -3.5 9 0 C6 -1.6 3 -1 0 2.4 C-3 -1 -6 -1.6 -9 0 Z"
            />
          ))}
        </g>
      </svg>

      {/* 2. far: an autumn hillside on the left, a snowy peak on the right */}
      <svg data-depth="0.3" className={styles.layer} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <path className={cx(styles.cut, styles.autumn)} d="M-20 330 L60 352 L120 344 L190 380 L250 396 L330 440 L410 470 L480 520 L540 560 L560 640 L-20 640 Z" />
        <path className={styles.autumn2} d="M-20 420 L80 430 L160 470 L250 480 L330 520 L420 540 L500 590 L540 640 L-20 640 Z" />
        <path className={cx(styles.cut, styles.snow2)} d="M820 600 L930 470 L1010 420 L1080 380 L1150 336 L1176 318 L1196 330 L1250 372 L1320 410 L1400 452 L1470 480 L1470 620 L820 620 Z" />
        <path className={styles.snow} d="M1176 318 L1196 330 L1250 372 L1320 410 L1400 452 L1470 480 L1470 560 L1340 520 L1260 470 L1220 430 L1190 380 Z" />
        <path className={styles.snow3} d="M1176 318 L1150 336 L1120 380 L1132 384 L1104 430 L1122 430 L1090 480 L1060 470 L1080 420 L1060 418 L1100 360 Z" />
        <Hiker x={1180} y={319} flip />
      </svg>

      {/* 3. the red rock summits, the sun setting behind them */}
      <svg data-depth="0.2" className={styles.layer} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <path
          className={cx(styles.cut, styles.rock)}
          d="M300 620 L360 540 L400 520 L430 486 L470 500 L520 470 L560 488 L600 450 L640 430 L668 446 L700 418 L724 432 L760 470 L800 456 L840 486 L880 470 L930 500 L980 488 L1040 520 L1100 540 L1160 600 L1160 660 L300 660 Z"
        />
        <path className={styles.rock2} d="M640 430 L668 446 L650 500 L700 540 L680 600 L620 560 L600 500 Z M700 418 L724 432 L720 480 L760 520 L740 580 L700 540 L712 470 Z M430 486 L470 500 L450 560 L400 580 L380 560 L420 520 Z M880 470 L930 500 L920 560 L880 600 L860 540 Z" />
        <path className={styles.rock3} d="M600 450 L640 430 L610 500 L580 520 Z M760 470 L800 456 L790 500 L770 530 Z M520 470 L560 488 L540 520 L500 540 Z M980 488 L1040 520 L1010 540 Z" />
        <Hiker x={640} y={431} />
        <Hiker x={652} y={436} flip />
        <Hiker x={470} y={501} />
      </svg>

      {/* 4. the forest and the lake */}
      <svg data-depth="0.1" className={styles.layer} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <rect x="-20" y="676" width="1480" height="70" className={styles.grass} />
        <rect x="-20" y="702" width="1480" height="60" className={styles.lake} />
        <path className={styles.lakeShine} d="M380 722 L560 722 M640 734 L880 734 M940 720 L1080 720 M200 742 L330 742" />
        {forest.back.map((d, i) => (
          <path key={`b${i}`} d={d} className={i % 3 ? styles.pine : styles.pine2} />
        ))}
        {forest.front.map((d, i) => (
          <path key={`f${i}`} d={d} className={i % 2 ? styles.pine2 : styles.pine3} />
        ))}
        <Hiker x={760} y={712} />
      </svg>

      {/* 5. near: the canyon ridge, the river, the flowers */}
      <svg data-depth="0" className={styles.layer} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <path
          className={cx(styles.cut, styles.canyon)}
          d="M-20 790 L40 770 L90 778 L140 752 L210 756 L260 772 L330 760 L380 740 L430 744 L470 726 L560 730 L600 746 L660 760 L740 752 L800 770 L880 758 L940 776 L1020 770 L1080 790 L1160 784 L1240 800 L1320 790 L1460 806 L1460 920 L-20 920 Z"
        />
        <path className={styles.canyon2} d="M380 740 L430 744 L470 726 L560 730 L540 790 L470 800 L420 830 Z M140 752 L210 756 L200 800 L150 820 Z M880 758 L940 776 L930 820 L870 830 Z" />
        <path className={styles.canyon3} d="M470 726 L560 730 L520 750 L480 756 Z M660 760 L740 752 L720 772 Z" />
        <path
          className={cx(styles.cut, styles.river)}
          d="M120 920 C130 880 200 870 260 868 C330 866 360 846 330 830 C300 816 230 822 230 806 C232 792 300 790 360 788 L372 798 C320 800 262 802 262 808 C262 818 340 812 366 832 C400 858 340 886 270 890 C210 892 170 900 170 920 Z"
        />
        <path className={styles.riverShine} d="M150 908 C170 892 220 884 268 880 M262 808 C300 806 330 800 352 796" />
        <g className={styles.flowers}>
          <path className={styles.leaf} d="M1000 920 C1010 860 1080 830 1160 826 C1250 820 1330 800 1460 790 L1460 920 Z" />
          {FLOWERS.pink.map((f, i) => (
            <circle key={i} cx={f.x} cy={f.y} r={f.s} className={f.k === 3 ? styles.flower3 : f.k === 1 ? styles.flower : styles.flower2} />
          ))}
          {FLOWERS.yellow.map((f, i) => (
            <circle key={`y${i}`} cx={f.x} cy={f.y} r={f.s} className={styles.flower3} />
          ))}
        </g>
        <Hiker x={330} y={762} />
      </svg>
    </div>
  );
}
