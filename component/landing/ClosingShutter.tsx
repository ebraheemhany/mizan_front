// component/landing/ClosingShutter.tsx
// The closing section's shopfront: the same real 3D shutter as the opening, at night, with
// the shop's name painted on it (seen whole once it is down). It stays up while the lit shop (`children`: the counter and its screen) comes into
// view, then comes all the way down as you reach the end of the page: the shop closes for the
// night. The light spilling onto the pavement fades with it (--open on the wrapper). With
// "reduce motion" or without WebGL, a flat CSS shutter hangs half down so the shop still shows.
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Shutter } from './shutter-gl';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Where the shopfront's top is (share of the screen height) when it starts and ends closing. */
const START = 0.58;
const END = 0.2;

export default function ClosingShutter({
  rtl,
  word,
  line,
  children,
}: {
  rtl: boolean;
  word: string;
  line: string;
  children: ReactNode;
}) {
  const frontRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const front = frontRef.current;
    const canvas = canvasRef.current;
    if (!front || !canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // The shop's little motions wait until it is seen; its sign flips when the shutter moves
    const inside = front.querySelector<HTMLElement>('.cta-inside');
    if (inside) inside.dataset.armed = '';

    let shutter: Shutter | null = null;
    let disposed = false;
    let raf = 0;
    let visible = false;
    let px = 0;
    let tx = 0;
    let lastP = -1;

    const frame = () => {
      raf = 0;
      px += (tx - px) * 0.06;
      const r = front.getBoundingClientRect();
      const vh = window.innerHeight;
      // Up while the shop comes into view, then all the way down by the end of the page
      const t = smooth(clamp((START * vh - r.top) / ((START - END) * vh), 0, 1));
      const p = 1 - t;
      front.parentElement?.style.setProperty('--open', p.toFixed(3));
      if (inside) {
        if (r.top < vh * 0.8) inside.dataset.active = '';
        if (p < 0.97) inside.dataset.closing = '';
        else delete inside.dataset.closing;
      }
      shutter?.render(p, px, 0, 10_000);
      const moving = Math.abs(p - lastP) > 0.0002 || Math.abs(tx - px) > 0.002;
      lastP = p;
      if (visible && moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      kick();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(front);
    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      shutter?.resize(Math.round(r.width), Math.round(r.height));
      lastP = -1;
      kick();
    });
    ro.observe(front);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });

    (async () => {
      try {
        const { createShutter } = await import('./shutter-gl');
        if (disposed) return;
        const made = await createShutter(canvas, {
          word,
          line,
          rtl,
          // the whole shutter is free: the name sits in its middle
          paintBottom: () => canvas.clientHeight,
          split: () => false,
          night: true,
        });
        if (disposed) {
          made.dispose();
          return;
        }
        shutter = made;
        setReady(true);
        lastP = -1;
        kick();
      } catch {
        // No WebGL: the flat CSS shutter stays.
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
      if (inside) {
        delete inside.dataset.armed;
        delete inside.dataset.closing;
      }
    };
  }, [rtl, word, line]);

  return (
    <div ref={frontRef} aria-hidden="true" className="cta-front">
      <div className="cta-inside">{children}</div>
      <div className={`cta-shutter shutter-css transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`}>
        <div className="shutter-rail absolute inset-x-0 bottom-0 h-[30px]" />
      </div>
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 size-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
