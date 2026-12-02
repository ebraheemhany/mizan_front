// component/landing/ShutterHero.tsx
// The landing hero: a shop shutter with the headline plate bolted to it. Scrolling winds the
// shutter up (real 3D when WebGL is there, a flat CSS shutter otherwise) and opens the shop:
// the dashboard inside. With "reduce motion", or before the script runs, nothing moves: the
// shutter is a band at the top and the inside of the shop simply follows it.
'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ChevronsDown } from 'lucide-react';
import DashboardPreview from '@/component/DashboardPreview';
import Padlock from './Padlock';
import TiltSign from './TiltSign';
import type { Shutter } from './shutter-gl';

/** Matches RAIL_HEIGHT in shutter-gl (kept here so the 3D code loads only when needed). */
const RAIL = 30;
/** Share of the hero's scroll that opens the shutter; the rest lets the shop be seen. */
const OPEN_END = 0.68;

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
  plate: ReactNode;
  interiorTitle: string;
  interiorText: string;
  openSign: string;
};

export default function ShutterHero({
  word,
  line,
  rtl,
  hint,
  plate,
  interiorTitle,
  interiorText,
  openSign,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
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
    const plateEl = plateRef.current;
    const interior = interiorRef.current;
    const fallback = fallbackRef.current;
    if (!section || !stage || !canvas || !layer || !plateEl || !interior || !fallback) return;

    // Same breakpoint as the two-column .hero-plate / .hero-paint rules in globals.css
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

    const progress = () => {
      const stickTop = parseFloat(getComputedStyle(stage).top) || 0;
      const scrollable = section.offsetHeight - stage.offsetHeight;
      if (scrollable <= 0) return 0;
      const raw = clamp((stickTop - section.getBoundingClientRect().top) / scrollable, 0, 1);
      return clamp(raw / OPEN_END, 0, 1);
    };

    const apply = (p: number, now: number) => {
      const stageH = stage.offsetHeight;
      const layout = shutter?.layout() ?? { travel: stageH + RAIL, coilBottom: 0 };
      const offset = p * layout.travel;

      layer.style.transform = `translate3d(0, ${-offset}px, 0)`;
      if (!shutter) fallback.style.transform = `translate3d(0, ${-offset}px, 0)`;

      // The plate leans back and fades as it reaches the coil.
      // Wide screens centre the plate with translateY(-50%) (see .hero-plate), so its top is half its height above offsetTop.
      const plateTop = plateEl.offsetTop - (split.matches ? plateEl.offsetHeight / 2 : 0) - offset;
      const fade = clamp((plateTop - layout.coilBottom + 40) / 110, 0, 1);
      plateEl.style.opacity = String(fade);
      plateEl.style.setProperty('--plate-tilt', `${((1 - fade) * 32).toFixed(2)}deg`);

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
        if (disposed) return;
        const made = await createShutter(canvas, {
          word,
          line,
          rtl,
          paintBottom: () => plateEl.offsetTop,
          split: () => split.matches,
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
      window.removeEventListener('scroll', kick);
      window.removeEventListener('pointermove', onPointer);
      shutter?.dispose();
    };
  }, [live, word, line, rtl]);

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
        {/* The shutter */}
        <div className="hero-shutter">
          <div ref={fallbackRef} aria-hidden="true" className="hero-fallback shutter-css">
            <div className="hero-paint paint-worn">
              <span className="hero-paint-word font-display">{word}</span>
              <svg className="hero-paint-swash" viewBox="0 0 400 34" preserveAspectRatio="none">
                <path
                  d="M4 22C120 6 260 18 396 8l-6 14C270 30 130 26 10 32z"
                  fill="#f2b826"
                />
              </svg>
              <span className="hero-paint-line">{line}</span>
            </div>
            <div className="shutter-rail absolute inset-x-0 bottom-0" style={{ height: RAIL }} />
          </div>

          {live && <canvas ref={canvasRef} aria-hidden="true" className="hero-canvas" />}

          <div ref={layerRef} className="hero-layer">
            <div ref={plateRef} className="hero-plate">
              {plate}
            </div>
            <div className="absolute inset-x-0 bottom-0" style={{ height: RAIL }}>
              <Padlock
                open={unlocked}
                className="absolute bottom-[-6px] left-1/2 w-8 -translate-x-1/2 drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]"
              />
              {live && (
                <p
                  className={`text-zinc absolute start-[calc(50%+30px)] top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-opacity duration-500 ${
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
        <div ref={interiorRef} className="hero-interior">
          <div aria-hidden="true" className="hero-interior-light" />
          <div className="relative mx-auto flex h-full max-w-6xl flex-col px-4 sm:px-6">
            <OpenSign label={openSign} swing={opened} />
            <div className="hero-interior-copy">
              <h2 className="font-display text-[clamp(26px,3vw,38px)] leading-[1.4] text-white">
                {interiorTitle}
              </h2>
              <p className="text-brand-mint mt-2 text-sm leading-7 sm:text-base">{interiorText}</p>
            </div>
            <div className="hero-preview">
              <DashboardPreview play={live ? opened : undefined} />
            </div>
          </div>
          <div aria-hidden="true" className="hero-counter" />
        </div>
      </div>
    </section>
  );
}

/**
 * The yellow "open" plate hanging inside the door: swings once when the shop opens, and
 * tilts in 3D under the pointer.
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
