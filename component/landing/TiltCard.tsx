// component/landing/TiltCard.tsx
// Tilts its content a little toward the mouse (at most `max` degrees) and lets it settle
// back when the mouse leaves. Only with a mouse, only while on screen, and never with
// "reduce motion". Transform only.
'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export default function TiltCard({ children, max = 4 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let rx = 0;
    let ry = 0;
    let tx = 0;
    let ty = 0;

    const frame = () => {
      raf = 0;
      rx += (tx - rx) * 0.1;
      ry += (ty - ry) * 0.1;
      el.style.transform = `perspective(1400px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
      if (Math.abs(tx - rx) > 0.01 || Math.abs(ty - ry) > 0.01) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        tx = 0;
        ty = 0;
      } else {
        // The side under the mouse dips away from the viewer.
        tx = -(y * 2 - 1) * max;
        ty = (x * 2 - 1) * max;
      }
      kick();
    };

    let watching = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !watching) {
        window.addEventListener('pointermove', onMove, { passive: true });
        watching = true;
      } else if (!entry.isIntersecting && watching) {
        window.removeEventListener('pointermove', onMove);
        watching = false;
      }
    });
    io.observe(el);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [max]);

  return (
    <div ref={ref} className="will-change-transform">
      {children}
    </div>
  );
}
