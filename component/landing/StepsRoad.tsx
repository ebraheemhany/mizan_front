// component/landing/StepsRoad.tsx
// The list of steps with a road joining their number plates: a dashed track, and a blue line
// that draws itself along it as the page scrolls. Each plate lights up when the line reaches
// it. Side by side from 768px (a gentle wave), stacked below that (a straight line down the
// start side). Without the script or with "reduce motion": the road is whole and every plate lit.
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function StepsRoad({ children, className = '' }: { children: ReactNode; className?: string }) {
  const olRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const kickRef = useRef<() => void>(() => {});
  const [road, setRoad] = useState<{ d: string; w: number; h: number } | null>(null);

  useEffect(() => {
    const ol = olRef.current;
    if (!ol) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const steps = Array.from(ol.querySelectorAll<HTMLElement>('[data-step]'));
    const plates = steps.map((s) => s.querySelector<HTMLElement>('[data-plate]'));
    let stops: number[] = [];
    let raf = 0;

    const build = () => {
      const o = ol.getBoundingClientRect();
      const pts = plates.map((p) => {
        const r = p!.getBoundingClientRect();
        return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top] as const;
      });
      if (pts.length < 2) return;
      const first = pts[0];
      const last = pts[pts.length - 1];
      const across = Math.abs(first[1] - last[1]) < 4;
      let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        if (across) {
          const wave = i % 2 ? -28 : 28;
          d += ` C${(x0 + (x1 - x0) * 0.35).toFixed(1)} ${(y0 + wave).toFixed(1)} ${(x0 + (x1 - x0) * 0.65).toFixed(1)} ${(y1 + wave).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
        } else {
          d += ` L${x1.toFixed(1)} ${y1.toFixed(1)}`;
        }
      }
      // Share of the road at each plate (by straight distance, close enough for lighting up).
      const total = across ? Math.abs(last[0] - first[0]) : Math.abs(last[1] - first[1]);
      stops = pts.map(([x, y]) => (total ? (across ? Math.abs(x - first[0]) : Math.abs(y - first[1])) / total : 0));
      setRoad({ d, w: o.width, h: o.height });
    };

    const update = () => {
      raf = 0;
      const r = ol.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = reduce.matches ? 1 : clamp((vh * 0.85 - r.top) / (r.height * 0.6 + vh * 0.35), 0, 1);
      if (lineRef.current) lineRef.current.style.strokeDashoffset = String(1 - p);
      steps.forEach((s, i) => s.toggleAttribute('data-lit', p >= (stops[i] ?? 0) - 0.002));
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    kickRef.current = kick;

    const ro = new ResizeObserver(() => {
      build();
      kick();
    });
    ro.observe(ol);
    ol.dataset.road = '';
    window.addEventListener('scroll', kick, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', kick);
      delete ol.dataset.road;
    };
  }, []);

  // A new road was just rendered: draw the line to where the page is.
  useEffect(() => {
    kickRef.current();
  }, [road]);

  return (
    <ol ref={olRef} className={`steps ${className}`}>
      {road && (
        <svg
          aria-hidden="true"
          className="steps-road"
          width={road.w}
          height={road.h}
          viewBox={`0 0 ${road.w} ${road.h}`}
        >
          <path className="steps-track" d={road.d} />
          <path ref={lineRef} className="steps-line" d={road.d} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
        </svg>
      )}
      {children}
    </ol>
  );
}
