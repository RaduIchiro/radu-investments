import { useEffect, useRef, useState, type RefObject } from "react";
import { COPY } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { linePath } from "../lib/chart";
import { pct } from "../lib/format";
import { cx } from "../lib/css";
import { AppIcon, Cursor } from "./Objects";
import styles from "./DeskDemo.module.css";

/**
 * A little scene played in a loop on the home desk, as if someone were using it: the mouse
 * double-clicks a folder (a small window opens, then closes), drags across the title to select
 * it again, copies the key figure, picks an item in the right-click menu (the menu closes, then a
 * right-click opens it again) and drags a folder away. A second mouse with a "Claude" name tag
 * works alongside, like a collaborator's cursor: it selects another folder, circles the key
 * figure (the other mouse then clicks inside the circle to copy it, and Claude hops), follows the
 * other mouse for a moment, and puts the dragged folder back in its place. Visitors can click
 * Claude's mouse: it waves and says hello. Every change
 * undoes itself. Whatever Claude touches lights up with a glowing, shimmering halo, and once a
 * loop Claude rewrites the line under the title in the other language, letter by letter, before
 * undoing it (⌘Z). Both texts are the site's own (content.ts), nothing is made up. Only transform and opacity move; it waits while the desk is off screen or paused, and it
 * does not run at all with "reduce motion".
 *
 * Targets are found by data attributes set in Hero.tsx: data-folder, data-demo="title|figure|
 * widget|menu", data-selection (Selection.tsx).
 */

type Kind = "performance" | "positions";
interface Pt {
  x: number;
  y: number;
}

const EASE = "cubic-bezier(0.45, 0, 0.25, 1)";
const CLICK = styles.click ?? "";
const RIPPLE = styles.ripple ?? "";
const HELD = styles.held ?? "";
const HOP = styles.hop ?? "";
const WAVE = styles.wave ?? "";
const CANCELLED = Symbol("cancelled");

/** Restart a CSS animation class on an element (so a second click plays again). */
function replay(el: Element | null, cls: string) {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

/** Ids of the SVG motion-blur filters drawn below, one per thing that moves */
const BLUR_IDS = ["mb-you", "mb-claude", "mb-folder"] as const;
type BlurId = (typeof BLUR_IDS)[number];
/** How much of a frame's travel becomes blur, and the most blur allowed (px) */
const BLUR_K = 0.32;
const BLUR_MAX = 7;

/**
 * Motion blur while an element moves: every frame (display-synced, requestAnimationFrame) the
 * element's live on-screen position is read, and its speed along x and y becomes a blur along
 * x and y, so it smears in the direction it travels, more when fast, none when still. Only the
 * filter's numbers change; the move itself stays a compositor transform.
 */
const blurLoops = new WeakMap<HTMLElement, number>();
function motionBlur(el: HTMLElement, id: BlurId, ms: number) {
  const fe = document.querySelector<SVGFEGaussianBlurElement>(`#${id} feGaussianBlur`);
  if (!fe) return;
  const live = () => {
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return { x: m.m41, y: m.m42 };
  };
  const prevLoop = blurLoops.get(el);
  if (prevLoop) cancelAnimationFrame(prevLoop);
  let last = live();
  let lastT = performance.now();
  const end = lastT + ms + 80;
  el.style.filter = `url(#${id})`;
  const frame = (now: number) => {
    const cur = live();
    const dt = Math.max(1, now - lastT) / (1000 / 60);
    const sx = Math.min(BLUR_MAX, (Math.abs(cur.x - last.x) / dt) * BLUR_K);
    const sy = Math.min(BLUR_MAX, (Math.abs(cur.y - last.y) / dt) * BLUR_K);
    fe.setAttribute("stdDeviation", `${sx.toFixed(2)} ${sy.toFixed(2)}`);
    last = cur;
    lastT = now;
    if (now < end) blurLoops.set(el, requestAnimationFrame(frame));
    else {
      fe.setAttribute("stdDeviation", "0 0");
      el.style.filter = "";
      blurLoops.delete(el);
    }
  };
  blurLoops.set(el, requestAnimationFrame(frame));
}

/** One animated mouse pointer: moves, clicks, double-clicks, holds the button. */
function pointer(el: HTMLElement, press: HTMLElement | null, ring: HTMLElement | null, wait: (ms: number) => Promise<void>, blurId: BlurId) {
  const moveTo = async (p: Pt, ms: number, ease = EASE) => {
    el.style.transition = `transform ${ms}ms ${ease}, opacity 0.4s`;
    el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    motionBlur(el, blurId, ms);
    await wait(ms);
  };
  const click = () => {
    replay(press, CLICK);
    replay(ring, RIPPLE);
  };
  const dblClick = async () => {
    click();
    await wait(170);
    click();
  };
  const hold = (on: boolean) => press?.classList.toggle(HELD, on);
  return { moveTo, click, dblClick, hold };
}

interface Props {
  deskRef: RefObject<HTMLElement>;
  /** The desk is on screen and animations are not paused */
  active: boolean;
}

export function DeskDemo({ deskRef, active }: Props) {
  const { t, lang } = usePrefs();
  const reduced = useReducedMotion();
  const activeRef = useRef(active);
  activeRef.current = active;
  const cursorRef = useRef<HTMLSpanElement>(null);
  const pressRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLSpanElement>(null);
  const aiRef = useRef<HTMLSpanElement>(null);
  const aiPressRef = useRef<HTMLSpanElement>(null);
  const aiRingRef = useRef<HTMLSpanElement>(null);
  const circleRef = useRef<SVGSVGElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<HTMLSpanElement>(null);
  const langRef = useRef(lang);
  langRef.current = lang;
  const aiBodyRef = useRef<HTMLSpanElement>(null);
  const [hello, setHello] = useState(false);
  const helloTimer = useRef(0);
  /* a visitor clicks Claude's mouse: it waves and says hello for a moment */
  const greet = () => {
    replay(aiBodyRef.current, WAVE);
    setHello(true);
    window.clearTimeout(helloTimer.current);
    helloTimer.current = window.setTimeout(() => setHello(false), 1800);
  };
  useEffect(() => () => window.clearTimeout(helloTimer.current), []);
  const [peek, setPeek] = useState<Kind>("performance");

  useEffect(() => {
    const desk = deskRef.current;
    const cursor = cursorRef.current;
    const aiEl = aiRef.current;
    if (reduced || !desk || !cursor || !aiEl) return;
    let cancelled = false;
    const touched = new Set<HTMLElement>();
    const $ = <T extends HTMLElement = HTMLElement>(sel: string) => desk.querySelector<T>(sel);
    const visible = (el: HTMLElement | null): el is HTMLElement => !!el && el.offsetParent !== null && el.getBoundingClientRect().width > 0;
    const mark = (el: HTMLElement) => (touched.add(el), el);

    /** Wait, counting only the time the desk is visible and not paused. */
    const wait = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        if (cancelled) throw CANCELLED;
        await new Promise((r) => setTimeout(r, 50));
        if (activeRef.current) left -= 50;
      }
      if (cancelled) throw CANCELLED;
    };
    /** Point inside an element, relative to the desk */
    const pt = (el: HTMLElement, fx = 0.5, fy = 0.5): Pt => {
      const d = desk.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left - d.left + r.width * fx), y: Math.round(r.top - d.top + r.height * fy) };
    };
    /* the visitor's mouse, and Claude's */
    const { moveTo, click, dblClick, hold } = pointer(cursor, pressRef.current, ringRef.current, wait, "mb-you");
    const ai = pointer(aiEl, aiPressRef.current, aiRingRef.current, wait, "mb-claude");
    const after = async (ms: number, scene: () => Promise<void>) => {
      await wait(ms);
      await scene();
    };

    /* ---------- the scenes ---------- */

    const openFolder = async (id: Kind) => {
      const folder = $(`[data-folder="${id}"]`);
      if (!visible(folder)) return;
      const p = pt(folder, 0.5, 0.35);
      await moveTo(p, 1000);
      await wait(250);
      await dblClick();
      mark(folder).dataset.selected = "";
      await wait(180);
      /* the little window opens from the folder, towards the middle of the desk */
      const peekEl = peekRef.current;
      if (peekEl) {
        setPeek(id);
        const W = peekEl.offsetWidth || 230;
        const H = peekEl.offsetHeight || 160;
        const right = p.x > desk.clientWidth / 2;
        const below = p.y + H + 20 < desk.clientHeight;
        peekEl.style.left = `${right ? p.x - W - 12 : p.x + 12}px`;
        peekEl.style.top = `${below ? p.y + 12 : p.y - H - 12}px`;
        peekEl.style.transformOrigin = `${right ? "100%" : "0"} ${below ? "0" : "100%"}`;
        peekEl.dataset.open = "";
      }
      await moveTo({ x: p.x + (p.x > desk.clientWidth / 2 ? -60 : 60), y: p.y + 70 }, 900);
      await wait(1100);
      delete peekEl?.dataset.open;
      delete folder.dataset.selected;
      await wait(500);
    };

    const dragTitle = async () => {
      const sel = $("[data-selection]");
      if (!visible(sel)) return;
      await moveTo(pt(sel, 0, 0.55), 1000);
      await wait(200);
      hold(true);
      mark(sel).dataset.demo = "clear";
      await wait(150);
      sel.style.setProperty("--drag", "900ms");
      sel.dataset.demo = "drag";
      await moveTo(pt(sel, 1, 0.6), 900, "linear");
      hold(false);
      await wait(400);
      delete sel.dataset.demo;
      await wait(300);
    };

    const copyFigure = async () => {
      const fig = $('[data-demo="figure"]');
      const toast = toastRef.current;
      if (!visible(fig)) return;
      const p = pt(fig, 0.55, 0.6);
      await moveTo(p, 900);
      await wait(200);
      click();
      mark(fig).dataset.selected = "";
      /* the click lands inside Claude's circle: the circle pulses and Claude's mouse hops */
      const circle = circleRef.current;
      if (circle?.dataset.show !== undefined) {
        circle.animate([{ transform: "scale(1)" }, { transform: "scale(1.07)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
        replay(aiBodyRef.current, HOP);
      }
      await wait(250);
      if (toast) {
        toast.style.left = `${p.x + 18}px`;
        toast.style.top = `${p.y - 44}px`;
        toast.dataset.show = "";
      }
      await wait(1300);
      delete toast?.dataset.show;
      delete fig.dataset.selected;
      await wait(300);
    };

    const useMenu = async () => {
      const menu = $('[data-demo="menu"]');
      const widget = $('[data-demo="widget"]');
      if (!visible(menu) || !widget) return;
      const items = [...menu.querySelectorAll<HTMLElement>("a")];
      mark(menu);
      for (const [i, item] of items.entries()) {
        await moveTo(pt(item, 0.55, 0.55), i === 0 ? 900 : 380);
        menu.dataset.hot = String(i);
        await wait(260);
      }
      const chosen = items[items.length - 1];
      click();
      if (chosen) mark(chosen).dataset.flash = "";
      await wait(480);
      if (chosen) delete chosen.dataset.flash;
      menu.style.transition = "opacity 0.2s, transform 0.2s";
      menu.dataset.closed = "";
      await wait(700);
      /* right-click on the widget: the menu opens again */
      await moveTo(pt(widget, 0.8, 0.6), 800);
      await wait(250);
      click();
      delete menu.dataset.hot;
      delete menu.dataset.closed;
      await wait(1100);
    };

    const dragFolder = async (id: string) => {
      const folder = $(`[data-folder="${id}"]`);
      if (!visible(folder)) return;
      const p = pt(folder, 0.5, 0.35);
      await moveTo(p, 1000);
      await wait(200);
      hold(true);
      mark(folder).dataset.selected = "";
      const dx = p.x - 160 > 30 ? -160 : 160;
      const dy = p.y - 110 > 30 ? -110 : 110;
      folder.style.transition = `transform 950ms ${EASE}`;
      folder.style.transform = `translate(${dx}px, ${dy}px) rotate(-4deg)`;
      motionBlur(folder, "mb-folder", 950);
      await moveTo({ x: p.x + dx, y: p.y + dy }, 950);
      hold(false);
      folder.style.transform = `translate(${dx}px, ${dy}px)`;
      await wait(300);
      /* the visitor's mouse lets go and steps aside; Claude's mouse puts the folder back */
      const away = { x: p.x + dx, y: p.y + dy };
      await Promise.all([moveTo({ x: away.x + dx / 3, y: away.y - dy / 3 }, 800), ai.moveTo(away, 1000)]);
      await wait(150);
      ai.hold(true);
      folder.style.transition = `transform 950ms ${EASE}`;
      folder.style.transform = "rotate(3deg)";
      motionBlur(folder, "mb-folder", 950);
      await ai.moveTo(p, 950);
      ai.hold(false);
      folder.style.transform = "";
      halo(folder, 6, 14);
      window.setTimeout(haloOff, 900);
      delete folder.dataset.selected;
      await wait(300);
      await ai.moveTo({ x: p.x - dx / 3, y: p.y + 70 }, 800);
    };

    /* ---------- Claude's own scenes ---------- */

    /** The glowing halo, laid around an element Claude is changing */
    const halo = (el: HTMLElement, pad: number, radius: number) => {
      const h = haloRef.current;
      if (!h) return;
      const d = desk.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const w = r.width + pad * 2;
      const ht = r.height + pad * 2;
      h.style.left = `${Math.round(r.left - d.left - pad)}px`;
      h.style.top = `${Math.round(r.top - d.top - pad)}px`;
      h.style.width = `${Math.round(w)}px`;
      h.style.height = `${Math.round(ht)}px`;
      h.style.borderRadius = `${radius}px`;
      h.style.setProperty("--d", `${Math.round(Math.hypot(w, ht) + 24)}px`);
      h.querySelectorAll("i").forEach((spin) => replay(spin, styles.spin ?? ""));
      h.dataset.on = "";
    };
    const haloOff = () => {
      if (haloRef.current) delete haloRef.current.dataset.on;
    };

    /*
     * Claude rewrites the line under the title in the other language, then undoes it. The page's
     * own paragraph is hidden meanwhile and a copy of it is edited, so React's text is never touched.
     */
    let ghost: HTMLElement | null = null;
    const aiRewrite = async () => {
      const lede = $('[data-demo="lede"]');
      if (!visible(lede)) return;
      const original = lede.textContent ?? "";
      const otherLang = langRef.current === "fr" ? "en" : "fr";
      const other = COPY[otherLang].hero.lede;
      const d = desk.getBoundingClientRect();
      const r = lede.getBoundingClientRect();
      const copy = lede.cloneNode(false) as HTMLElement;
      copy.removeAttribute("data-demo");
      copy.setAttribute("aria-hidden", "true");
      copy.classList.add(styles.ghost ?? "");
      const cs = getComputedStyle(lede);
      Object.assign(copy.style, {
        left: `${r.left - d.left}px`,
        top: `${r.top - d.top}px`,
        width: `${r.width}px`,
        textAlign: cs.textAlign,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
      });
      const text = document.createTextNode(original);
      const caret = document.createElement("span");
      caret.className = styles.caret ?? "";
      copy.append(text, caret);
      const show = (s: string) => (text.data = s);

      await ai.moveTo(pt(lede, 0.04, 0.3), 1000);
      await wait(150);
      /* the copy takes the paragraph's place; Claude drags across it to select it */
      desk.append(copy);
      ghost = copy;
      lede.style.opacity = "0";
      ai.hold(true);
      copy.dataset.sel = "";
      await ai.moveTo(pt(lede, 0.96, 0.8), 600, "linear");
      ai.hold(false);
      await wait(250);
      /* the old words dissolve, the new ones are written in, a few letters at a time */
      copy.dataset.fade = "";
      await wait(260);
      delete copy.dataset.sel;
      copy.lang = otherLang;
      show("");
      copy.dataset.typing = "";
      delete copy.dataset.fade;
      const STEP = Math.max(3, Math.ceil(other.length / 20));
      for (let n = STEP; n < other.length + STEP; n += STEP) {
        show(other.slice(0, n));
        await wait(50);
      }
      delete copy.dataset.typing;
      await ai.moveTo(pt(lede, 0.98, 1.25), 600);
      await wait(1500);
      /* ⌘Z: the original comes back at once */
      const keys = keysRef.current;
      const at = pt(lede, 0.98, 1.25);
      if (keys) {
        keys.style.left = `${at.x - 64}px`;
        keys.style.top = `${at.y - 6}px`;
        keys.dataset.show = "";
      }
      ai.click();
      copy.dataset.fade = "";
      await wait(220);
      copy.lang = langRef.current;
      show(original);
      delete copy.dataset.fade;
      await wait(500);
      lede.style.opacity = "";
      copy.remove();
      ghost = null;
      haloOff();
      await wait(500);
      delete keys?.dataset.show;
      await ai.moveTo({ x: at.x - 60, y: at.y + 90 }, 800);
    };

    /** Claude selects a folder for a moment */
    const aiSelect = async (id: string) => {
      const folder = $(`[data-folder="${id}"]`);
      if (!visible(folder)) return;
      const p = pt(folder, 0.5, 0.35);
      await ai.moveTo(p, 1100);
      await wait(200);
      ai.click();
      mark(folder).dataset.selected = "";
      halo(folder, 6, 14);
      await wait(1400);
      delete folder.dataset.selected;
      haloOff();
      await ai.moveTo({ x: p.x + (p.x > desk.clientWidth / 2 ? -50 : 50), y: p.y + 70 }, 800);
    };

    /** Claude circles the key figure by hand; the circle stays until the figure has been copied */
    const aiCircle = async () => {
      const fig = $('[data-demo="figure"]');
      const svg = circleRef.current;
      const path = svg?.querySelector("path");
      if (!visible(fig) || !svg || !path) return;
      const c = pt(fig, 0.5, 0.5);
      svg.style.transformOrigin = `${c.x}px ${c.y}px`;
      const rx = fig.offsetWidth / 2 + 18;
      const ry = fig.offsetHeight / 2 + 12;
      /* a loose loop that starts top left and overshoots its start, like a pen stroke */
      const pts: Pt[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = -2.3 + (i / 24) * Math.PI * 2.15;
        const wobble = 1 + 0.04 * Math.sin(i * 1.7);
        pts.push({ x: Math.round(c.x + Math.cos(a) * rx * wobble), y: Math.round(c.y + Math.sin(a) * ry * wobble) });
      }
      const first = pts[0]!;
      path.setAttribute("d", pts.map((q, i) => `${i ? "L" : "M"}${q.x} ${q.y}`).join(""));
      await ai.moveTo(first, 1000);
      await wait(150);
      ai.hold(true);
      svg.dataset.show = "";
      halo(fig, 14, 18);
      const DRAW = 1300;
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: DRAW, easing: "ease-in-out", fill: "forwards" });
      aiEl.animate(
        pts.map((q) => ({ transform: `translate(${q.x}px, ${q.y}px)` })),
        { duration: DRAW, easing: "ease-in-out", fill: "forwards" },
      );
      await wait(DRAW);
      const last = pts[pts.length - 1]!;
      aiEl.getAnimations().forEach((a) => a.cancel());
      aiEl.style.transition = "none";
      aiEl.style.transform = `translate(${last.x}px, ${last.y}px)`;
      ai.hold(false);
      await ai.moveTo({ x: last.x + 40, y: last.y + 60 }, 700);
    };
    const hideCircle = () => {
      const svg = circleRef.current;
      haloOff();
      if (!svg) return;
      delete svg.dataset.show;
      /* rub the stroke out only once the circle has faded */
      window.setTimeout(() => {
        if (svg.dataset.show === undefined)
          svg
            .querySelector("path")
            ?.getAnimations()
            .forEach((a) => a.cancel());
      }, 400);
    };

    /** Claude's mouse follows the other one for a while, a little behind it, then lets it go */
    const aiFollow = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        const m = new DOMMatrixReadOnly(getComputedStyle(cursor).transform);
        await ai.moveTo({ x: Math.round(m.m41 - 48), y: Math.round(m.m42 + 36) }, 280, "ease-out");
        left -= 280;
      }
    };

    /** Claude's mouse wanders to a quiet corner of the desk */
    const aiRest = async (fx: number, fy: number, ms = 1200) => ai.moveTo({ x: Math.round(desk.clientWidth * fx), y: Math.round(desk.clientHeight * fy) }, ms);

    /** Put back everything the scene may have changed */
    const restore = () => {
      touched.forEach((el) => {
        ["selected", "demo", "hot", "closed", "flash"].forEach((k) => delete el.dataset[k]);
        el.style.transform = "";
        el.style.transition = "";
        el.style.filter = "";
      });
      delete peekRef.current?.dataset.open;
      delete toastRef.current?.dataset.show;
      hideCircle();
      ghost?.remove();
      const lede = $('[data-demo="lede"]');
      if (lede) lede.style.opacity = "";
      delete keysRef.current?.dataset.show;
      hold(false);
      ai.hold(false);
    };

    const run = async () => {
      const d = desk.getBoundingClientRect();
      cursor.style.transform = `translate(${Math.round(d.width * 0.62)}px, ${Math.round(d.height * 0.55)}px)`;
      aiEl.style.transform = `translate(${Math.round(d.width * 0.3)}px, ${Math.round(d.height * 0.72)}px)`;
      await wait(1800);
      cursor.style.opacity = "1";
      await wait(700);
      aiEl.style.opacity = "1";
      for (;;) {
        await Promise.all([openFolder("performance"), after(400, () => aiSelect("allocation"))]);
        await Promise.all([dragTitle(), after(300, aiCircle)]);
        await copyFigure();
        hideCircle();
        await aiRewrite();
        await Promise.all([useMenu(), after(200, () => aiFollow(3400)).then(() => aiRest(0.22, 0.8))]);
        await dragFolder("method");
        await Promise.all([openFolder("positions"), aiRest(0.3, 0.72, 1400)]);
        await wait(400);
      }
    };
    run().catch((e) => {
      if (e !== CANCELLED) throw e;
    });
    return () => {
      cancelled = true;
      restore();
    };
  }, [deskRef, reduced]);

  if (reduced) return null;

  /* small previews built from the real data (percentages and base 100 only) */
  const series = PORTFOLIO.series;
  const ys = series.flatMap((s) => [s.portfolio, s.benchmark]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const xs = series.map((_, i) => 6 + (i / Math.max(1, series.length - 1)) * 188);
  const y = (v: number) => 70 - ((v - lo) / Math.max(0.01, hi - lo)) * 60;
  const top = PORTFOLIO.positions.slice(0, 4);

  return (
    <>
      {/* motion-blur filters: their blur along x and y is set every frame while something moves */}
      <svg className={styles.filters} aria-hidden="true" focusable="false">
        <defs>
          {BLUR_IDS.map((id) => (
            <filter key={id} id={id} filterUnits="userSpaceOnUse" x="-120" y="-120" width="480" height="480">
              <feGaussianBlur stdDeviation="0 0" />
            </filter>
          ))}
        </defs>
      </svg>
      <div ref={peekRef} className={styles.peek} aria-hidden="true">
        <div className={styles.peekBar}>
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <AppIcon id={peek} className={styles.peekIcon} />
          <span>{peek === "performance" ? t.performance.file : t.positions.file}</span>
        </div>
        {peek === "performance" ? (
          <svg className={styles.spark} viewBox="0 0 200 76">
            <path
              d={linePath(
                xs,
                series.map((s) => y(s.benchmark)),
              )}
              className={styles.sparkB}
            />
            <path
              d={linePath(
                xs,
                series.map((s) => y(s.portfolio)),
              )}
              className={styles.sparkP}
            />
          </svg>
        ) : (
          <ul className={styles.mini}>
            {top.map((p) => (
              <li key={p.ticker}>
                <span>{p.ticker}</span>
                <span>{pct(p.weight, lang, 1)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <span ref={toastRef} className={styles.toast} aria-hidden="true">
        ⌘C · {t.hero.demoCopied}
      </span>
      {/* the glowing halo around what Claude is changing: a sharp rim and a soft glow */}
      <div ref={haloRef} className={styles.halo} aria-hidden="true">
        <span className={styles.glow}>
          <span className={styles.rim}>
            <i />
          </span>
        </span>
        <span className={styles.rim}>
          <i />
        </span>
      </div>
      <span ref={keysRef} className={styles.keys} aria-hidden="true">
        ⌘Z
      </span>
      {/* Claude's circle around the key figure (an SVG pen stroke) */}
      <svg ref={circleRef} className={styles.circle} aria-hidden="true">
        <path pathLength={1} />
      </svg>
      {/* Claude's mouse, with its name tag, like a collaborator's cursor */}
      <span ref={aiRef} className={cx(styles.mover, styles.ai)} aria-hidden="true">
        <span ref={aiRingRef} className={styles.ring} />
        {/* the arrow and its tag can be clicked (mouse only, it is a small surprise, not a control) */}
        <span ref={aiBodyRef} className={styles.body} onClick={greet}>
          <span ref={aiPressRef} className={styles.press}>
            <Cursor className={styles.cursor} color="var(--claude)" />
          </span>
          <span className={styles.tag}>{hello ? t.hero.demoClaudeHello : t.hero.demoClaude}</span>
        </span>
      </span>
      <span ref={cursorRef} className={styles.mover} aria-hidden="true">
        <span ref={ringRef} className={styles.ring} />
        <span ref={pressRef} className={styles.press}>
          <Cursor className={cx(styles.cursor)} />
        </span>
      </span>
    </>
  );
}
