// component/landing/TiltSign.tsx
// A hanging sign that answers the pointer in 3D: the side under the pointer is pushed back
// (it hangs from its top edge), a glint of light follows the pointer across the enamel, and
// when the pointer leaves the sign swings back and settles like the real thing. Still with
// "reduce motion" and on touch screens.
'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Tilt at the edges, in degrees. */
const MAX_Y = 16;
const MAX_X = 10;

export default function TiltSign({ children }: { children: ReactNode }) {
  // The outer box never moves: it takes the pointer, so the tilting sign never slides out
  // from under it. The inner one tilts.
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let tx = 0; // pointer, −1..1 across the sign
    let ty = 0;
    let rx = 0; // current tilt
    let ry = 0;
    let vx = 0;
    let vy = 0;
    let glare = 0;
    let glareTarget = 0;
    let hovering = false;

    const frame = () => {
      raf = 0;
      // A spring: firm while the pointer leads it, loose when let go so it swings and settles
      const damping = hovering ? 0.32 : 0.11;
      vx += (-ty * MAX_X - rx) * 0.07 - vx * damping;
      vy += (tx * MAX_Y - ry) * 0.07 - vy * damping;
      rx += vx;
      ry += vy;
      glare += (glareTarget - glare) * 0.15;
      inner.style.transform = `perspective(900px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
      inner.style.setProperty('--glare', glare.toFixed(3));
      const moving =
        Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01 || Math.abs(rx + ty * MAX_X) > 0.02 || Math.abs(ry - tx * MAX_Y) > 0.02 || Math.abs(glareTarget - glare) > 0.01;
      if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    // The pointer is followed on the window and tested against the outer box: boundary events
    // misfire here, since the tilting sign moves away from under a still pointer.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        if (hovering) onLeave();
        return;
      }
      tx = x * 2 - 1;
      ty = y * 2 - 1;
      inner.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
      inner.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      glareTarget = 1;
      hovering = true;
      kick();
    };
    function onLeave() {
      tx = 0;
      ty = 0;
      glareTarget = 0;
      hovering = false;
      kick();
    }

    let watching = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !watching) {
        window.addEventListener('pointermove', onMove, { passive: true });
        watching = true;
      } else if (!entry.isIntersecting && watching) {
        window.removeEventListener('pointermove', onMove);
        watching = false;
        if (hovering) onLeave();
      }
    });
    io.observe(el);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={ref}>
      <div ref={innerRef} className="tilt-sign">
        {children}
        <span aria-hidden="true" className="tilt-glare" />
      </div>
    </div>
  );
}
