// component/landing/ClosingShutter.tsx
// The closing section's shopfront: the same real 3D shutter as the opening, plain zinc at
// night, coming down as the section scrolls in until it is a little more than half closed.
// The warm shop inside (`children`) shows under it. With "reduce motion" or without WebGL, a
// flat CSS shutter hangs at the same height.
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Shutter } from './shutter-gl';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** How far down it ends: 0 = fully open, 1 = fully closed. */
const CLOSED_TO = 0.55;

export default function ClosingShutter({ rtl, children }: { rtl: boolean; children: ReactNode }) {
  const frontRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const front = frontRef.current;
    const canvas = canvasRef.current;
    if (!front || !canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
      // Comes down while the shopfront travels from the bottom of the screen to its middle
      const t = smooth(clamp((vh - r.top) / (vh * 0.75), 0, 1));
      const p = 1 - CLOSED_TO * t;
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
          word: '',
          line: '',
          rtl,
          paintBottom: () => 0,
          split: () => false,
          plain: true,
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
    };
  }, [rtl]);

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
