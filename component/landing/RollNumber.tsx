// component/landing/RollNumber.tsx
// A number whose digits roll into place like a shop counter the first time it scrolls into
// view. Rendered at its final value (no script, reduce motion, or already on screen).
'use client';

import { useEffect, useRef, useState } from 'react';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function RollNumber({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<'final' | 'armed' | 'rolling'>('final');

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setPhase('armed');
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(() => setPhase('rolling'));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} dir="ltr" className={`inline-flex tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      {value.split('').map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden="true" className="relative inline-block h-[1em] overflow-hidden leading-none">
            <span
              className="block"
              style={{
                transform: `translateY(${phase === 'armed' ? 0 : -Number(ch)}em)`,
                transition:
                  phase === 'rolling'
                    ? `transform 1.3s cubic-bezier(0.2, 0.9, 0.25, 1) ${i * 110}ms`
                    : 'none',
              }}
            >
              {DIGITS.map((digit) => (
                <span key={digit} className="block h-[1em] leading-none">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">
            {ch}
          </span>
        ),
      )}
    </span>
  );
}
