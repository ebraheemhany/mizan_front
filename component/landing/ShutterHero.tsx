// component/landing/ShutterHero.tsx
// The landing hero: a dark shop shutter with the headline painted on it and the shop's name
// painted beside it. Scrolling winds the shutter up (real 3D when WebGL is there, a flat CSS
// shutter otherwise) and opens the shop: the dashboard inside. In 3D the headline and its text
// are painted into the slats (measured from the page's own lines), so they roll up over the
// coil letter by letter like the name; the page's text stays in place, invisible, for readers
// and search. With "reduce motion", or before the script runs, nothing moves: the shutter is a
// band at the top and the inside of the shop simply follows it.
'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ChevronsDown } from 'lucide-react';
import DashboardPreview from '@/component/DashboardPreview';
import LogoMark from '@/component/LogoMark';
import Padlock from './Padlock';
import TiltCard from './TiltCard';
import TiltSign from './TiltSign';
import type { CopyLine, CopyPaint, Shutter } from './shutter-gl';

/** Matches RAIL_HEIGHT in shutter-gl (kept here so the 3D code loads only when needed). */
const RAIL = 30;
/** The CSS shutter's slat (.shutter-css--dark --slat), starting at its top edge. */
const CSS_SLAT = 46;

/**
 * Lines the painted copy's ribs (.hero-painted mask) up with the shutter's slats, so the paint
 * fades in the same joints and grooves. `top`: the copy block's top on the shutter (px).
 */
function syncRibs(copyEl: HTMLElement, top: number, slat: number, slatTop: number) {
  const painted = copyEl.querySelector<HTMLElement>('.hero-painted');
  if (!painted || slat <= 0) return;
  const at = top + painted.offsetTop;
  const phase = (((slatTop - at) % slat) + slat) % slat;
  painted.style.setProperty('--rib-h', `${slat.toFixed(3)}px`);
  painted.style.setProperty('--rib-y', `${phase.toFixed(2)}px`);
}

/** The copy elements painted into the 3D shutter: big lettering, and the smaller text. */
const PAINTED = [
  ['.hero-title', true],
  ['.hero-lead', false],
] as const;

/**
 * Where the page lays out each line of the headline and its text (and the swash), in CSS px
 * from the shutter's top-left, with the font each uses, for the 3D shutter to paint the same
 * lines in the same spots. Measured with the copy upright (its scroll tilt taken off).
 */
function measureCopy(layer: HTMLElement, copyEl: HTMLElement, rtl: boolean): CopyPaint {
  const tilt = copyEl.style.getPropertyValue('--plate-tilt');
  copyEl.style.setProperty('--plate-tilt', '0deg');
  const base = layer.getBoundingClientRect();
  const ctx = document.createElement('canvas').getContext('2d')!;
  const range = document.createRange();
  const lines: CopyLine[] = [];

  for (const [selector, bold] of PAINTED) {
    const el = copyEl.querySelector<HTMLElement>(selector);
    if (!el) continue;
    const cs = getComputedStyle(el);
    const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.font = font;
    // A word's box is the font's ascent + descent: its baseline is one ascent below its top.
    const ascent = ctx.measureText('Hا').fontBoundingBoxAscent;

    // Every word with its box, then words on the same row and in the same colour make one run
    // (in reading order): a row can hold the end of the white half and the start of the yellow.
    const rows: { top: number; start: number; end: number; color: string; words: string[] }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node as Text;
      // each half of the headline can have its own paint colour
      const color = text.parentElement ? getComputedStyle(text.parentElement).color : cs.color;
      for (const m of text.data.matchAll(/\S+/g)) {
        range.setStart(text, m.index);
        range.setEnd(text, m.index + m[0].length);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        const row = rows.find((w) => w.color === color && Math.abs(w.top - r.top) < r.height * 0.5);
        if (row) {
          row.words.push(m[0]);
          row.top = Math.min(row.top, r.top);
          row.start = rtl ? Math.max(row.start, r.right) : Math.min(row.start, r.left);
          row.end = rtl ? Math.min(row.end, r.left) : Math.max(row.end, r.right);
        } else {
          rows.push({
            top: r.top,
            start: rtl ? r.right : r.left,
            end: rtl ? r.left : r.right,
            color,
            words: [m[0]],
          });
        }
      }
    }
    for (const row of rows) {
      lines.push({
        text: row.words.join(' '),
        font,
        size: parseFloat(cs.fontSize),
        color: row.color,
        x: row.start - base.left,
        baseline: row.top - base.top + ascent,
        width: Math.abs(row.end - row.start),
        rtl,
        bold,
      });
    }
  }

  const swashes = Array.from(copyEl.querySelectorAll<SVGElement>('.hero-swash')).map((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - base.left,
      y: r.top - base.top,
      w: r.width,
      h: r.height,
      flip: rtl,
      color: getComputedStyle(el).color,
    };
  });

  if (tilt) copyEl.style.setProperty('--plate-tilt', tilt);
  else copyEl.style.removeProperty('--plate-tilt');
  return { lines, swashes };
}
/** Share of the hero's scroll that opens the shutter; the rest lets the shop be seen. */
const OPEN_END = 0.75;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const motionAllowed = () => !window.matchMedia(REDUCED_MOTION).matches;

type Props = {
  word: string;
  line: string;
  rtl: boolean;
  hint: string;
  /** Headline, text, buttons and note: on the shutter, moving up with it. */
  copy: ReactNode;
  interiorTitle: string;
  interiorText: string;
  openSign: string;
};

export default function ShutterHero({
  word,
  line,
  rtl,
  hint,
  copy,
  interiorTitle,
  interiorText,
  openSign,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const interiorRef = useRef<HTMLDivElement>(null);

  // Motion only in the browser, and only when the visitor hasn't asked for less of it.
  const live = useSyncExternalStore(subscribeMotion, motionAllowed, () => false);
  const [glReady, setGlReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!live) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const layer = layerRef.current;
    const copyEl = copyRef.current;
    const interior = interiorRef.current;
    const fallback = fallbackRef.current;
    if (!section || !stage || !canvas || !layer || !copyEl || !interior || !fallback) return;

    // Same breakpoint as the two-column .hero-copy / .hero-paint rules in globals.css
    const split = window.matchMedia('(min-width: 1024px)');
    let shutter: Shutter | null = null;
    let disposed = false;
    let raf = 0;
    let t0 = performance.now();
    let visible = true;
    let lastP = -1;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let wasUnlocked = false;
    let wasOpened = false;

    const scrollable = () => section.offsetHeight - stage.offsetHeight;
    const progress = () => {
      const stickTop = parseFloat(getComputedStyle(stage).top) || 0;
      const range = scrollable();
      if (range <= 0) return 0;
      const raw = clamp((stickTop - section.getBoundingClientRect().top) / range, 0, 1);
      return clamp(raw / OPEN_END, 0, 1);
    };

    const apply = (p: number, now: number) => {
      // The shutter's own box (the stage also holds the header's band above it)
      const shutterH = layer.parentElement?.offsetHeight ?? stage.offsetHeight;
      const layout = shutter?.layout() ?? { travel: shutterH + RAIL, coilBottom: 0, slat: CSS_SLAT, slatTop: 0 };
      const offset = p * layout.travel;

      layer.style.transform = `translate3d(0, ${-offset}px, 0)`;
      if (!shutter) fallback.style.transform = `translate3d(0, ${-offset}px, 0)`;

      // Wide screens centre the copy with translateY(-50%) (see .hero-copy), so its top is half its height above offsetTop.
      const top0 = copyEl.offsetTop - (split.matches ? copyEl.offsetHeight / 2 : 0);
      syncRibs(copyEl, top0, layout.slat, layout.slatTop);
      const actions = copyEl.querySelector<HTMLElement>('.hero-actions');
      if (shutter && actions) {
        // In 3D the words are painted on the slats and roll over the coil by themselves: only
        // the buttons and the note (which can't be painted) lean back and fade as they reach it.
        copyEl.style.opacity = '';
        copyEl.style.setProperty('--plate-tilt', '0deg');
        const actionsTop = top0 + actions.offsetTop - offset;
        const fade = clamp((actionsTop - layout.coilBottom + 30) / 90, 0, 1);
        actions.style.opacity = String(fade);
        actions.style.transform = `perspective(900px) rotateX(${((1 - fade) * 32).toFixed(2)}deg)`;
      } else {
        // The flat shutter can't bend the words: the whole copy leans back and fades at the coil.
        const copyTop = top0 - offset;
        // A tall block on a short phone starts close to the coil: it still starts fully shown.
        const slack = Math.min(0, top0 - layout.coilBottom + 40 - 110);
        const fade = clamp((copyTop - layout.coilBottom + 40 - slack) / 110, 0, 1);
        copyEl.style.opacity = String(fade);
        copyEl.style.setProperty('--plate-tilt', `${((1 - fade) * 32).toFixed(2)}deg`);
      }

      const reveal = clamp((p - 0.16) / 0.72, 0, 1);
      interior.style.setProperty('--reveal', reveal.toFixed(4));

      const isUnlocked = p > 0.004;
      if (isUnlocked !== wasUnlocked) {
        wasUnlocked = isUnlocked;
        setUnlocked(isUnlocked);
      }
      if (!wasOpened && reveal > 0.04) {
        wasOpened = true;
        setOpened(true);
      }

      shutter?.render(p, px, py, now - t0);
    };

    const loop = (now: number) => {
      raf = 0;
      px += (tx - px) * 0.08;
      py += (ty - py) * 0.08;
      const p = progress();
      apply(p, now);
      const settling =
        Math.abs(tx - px) > 0.002 ||
        Math.abs(ty - py) > 0.002 ||
        Math.abs(p - lastP) > 0.0002 ||
        (shutter !== null && now - t0 < 2100);
      lastP = p;
      if (settling && visible) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = -((e.clientY / window.innerHeight) * 2 - 1);
      kick();
    };

    // "See the dashboard": scroll to where the shutter is all the way up.
    const onPeek = (e: MouseEvent) => {
      const link = (e.target as Element).closest('[data-peek]');
      if (!link) return;
      e.preventDefault();
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + scrollable() * (OPEN_END + 0.08), behavior: 'smooth' });
    };
    section.addEventListener('click', onPeek);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(section);

    const ro = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      shutter?.resize(Math.round(rect.width), Math.round(rect.height));
      lastP = -1;
      kick();
    });
    ro.observe(stage);

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    kick();

    (async () => {
      try {
        const { createShutter } = await import('./shutter-gl');
        // The copy is painted in the page's own fonts: wait until they are all in.
        await document.fonts?.ready;
        if (disposed) return;
        const made = await createShutter(canvas, {
          word,
          line,
          rtl,
          paintBottom: () => copyEl.offsetTop,
          split: () => split.matches,
          dark: true,
          copy: () => measureCopy(layer, copyEl, rtl),
        });
        if (disposed) {
          made.dispose();
          return;
        }
        shutter = made;
        t0 = performance.now();
        fallback.style.transform = '';
        setGlReady(true);
        lastP = -1;
        kick();
      } catch {
        // No WebGL: the CSS shutter stays and slides up instead of rolling.
      }
    })();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      section.removeEventListener('click', onPeek);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('pointermove', onPointer);
      shutter?.dispose();
    };
  }, [live, word, line, rtl]);

  // Without motion the flat CSS shutter stays: line the paint up with its slats.
  useEffect(() => {
    const copyEl = copyRef.current;
    if (live || !copyEl) return;
    const split = window.matchMedia('(min-width: 1024px)');
    const sync = () =>
      syncRibs(copyEl, copyEl.offsetTop - (split.matches ? copyEl.offsetHeight / 2 : 0), CSS_SLAT, 0);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(copyEl);
    return () => ro.disconnect();
  }, [live]);

  return (
    <section
      ref={sectionRef}
      className="shutter-hero"
      data-live={live ? '' : undefined}
      data-gl={glReady ? '' : undefined}
      aria-labelledby="hero-title"
    >
      {/* The shutter comes first: it holds the page's headline, and without motion (or before
          the script runs) it is what the page opens on, with the shop below it. When moving,
          both are stacked by z-index (globals.css), the shutter in front. */}
      <div ref={stageRef} className="hero-stage">
        {/* The shutter's box, behind the glass header */}
        <div aria-hidden="true" className="hero-hood lp-noise" />

        {/* The shutter */}
        <div className="hero-shutter">
          <div ref={fallbackRef} aria-hidden="true" className="hero-fallback shutter-css--dark">
            <div className="hero-paint paint-worn">
              <LogoMark className="hero-paint-mark" />
              <span className="hero-paint-word font-display">{word}</span>
              <svg className="hero-paint-swash" viewBox="0 0 400 34" preserveAspectRatio="none">
                <path
                  d="M4 22C120 6 260 18 396 8l-6 14C270 30 130 26 10 32z"
                  fill="#f5b70a"
                />
              </svg>
              <span className="hero-paint-line">{line}</span>
            </div>
            <div className="shutter-rail absolute inset-x-0 bottom-0" style={{ height: RAIL }} />
          </div>

          {live && <canvas ref={canvasRef} aria-hidden="true" className="hero-canvas" />}

          <div ref={layerRef} className="hero-layer">
            <div ref={copyRef} className="hero-copy">
              {copy}
            </div>
            <div className="absolute inset-x-0 bottom-0" style={{ height: RAIL }}>
              <div className="absolute bottom-[-6px] left-1/2 w-8 -translate-x-1/2">
                <div className={`hero-lock ${unlocked ? 'is-open' : ''}`}>
                  <Padlock
                    open={unlocked}
                    className="w-8 drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]"
                  />
                </div>
              </div>
              {live && (
                <p
                  className={`absolute start-[calc(50%+30px)] top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#c3ccd8] transition-opacity duration-500 ${
                    unlocked ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <ChevronsDown aria-hidden="true" className="hint-nudge size-3.5" />
                  {hint}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Inside the shop */}
        <div ref={interiorRef} id="dashboard" className="hero-interior lp-noise">
          <div aria-hidden="true" className="hero-interior-light" />
          <div className="hero-interior-inner mx-auto max-w-6xl px-4 sm:px-6">
            <OpenSign label={openSign} swing={opened} />
            <div className="hero-interior-copy">
              <h2 className="lp-h2 text-white">{interiorTitle}</h2>
              <p className="mx-auto mt-2 max-w-[56ch] text-[15px] leading-[1.8] md:text-base">
                {interiorText}
              </p>
            </div>
            <div className="hero-preview">
              <div className="preview-glow">
                <TiltCard max={4}>
                  <DashboardPreview play={live ? opened : undefined} />
                </TiltCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The yellow "open" plate hanging inside the door: swings when the shop opens, then keeps
 * swaying gently, and tilts in 3D under the pointer.
 */
function OpenSign({ label, swing }: { label: string; swing: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`hero-open-sign ${swing ? 'is-swinging' : ''}`}
    >
      <svg className="absolute inset-x-0 -top-14 mx-auto h-14 w-full" viewBox="0 0 120 56" preserveAspectRatio="none">
        <path d="M30 0L42 56M90 0L78 56" stroke="#9aa3ae" strokeWidth="1.5" fill="none" />
      </svg>
      <TiltSign>
        <span className="enamel enamel--sign enamel--tight font-display block px-5 py-2 text-lg leading-tight">
          {label}
        </span>
      </TiltSign>
    </div>
  );
}
