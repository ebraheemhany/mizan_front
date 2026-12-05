// component/landing/CountUp.tsx
// A number that counts up from 0 the first time it is seen (or when `start` turns true).
// Rendered at its final value until then if it is already on screen, without the script, and
// with "reduce motion". Western digits (0-9) in both languages. The counting writes the text
// node directly, so it costs no React render per frame.
'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormatter, useLocale } from 'next-intl';

export default function CountUp({
  to,
  start,
  duration = 1400,
  className = '',
}: {
  to: number;
  /** Left out: counts when it scrolls into view. */
  start?: boolean;
  duration?: number;
  className?: string;
}) {
  const format = useFormatter();
  const locale = useLocale();
  const ref = useRef<HTMLSpanElement>(null);
  /** Set once it waits at 0 for its turn to count. */
  const armed = useRef(false);
  const [seen, setSeen] = useState(false);
  const driven = start !== undefined;
  const go = driven ? start : seen;

  // Arm: motion allowed and not yet seen, so it shows 0 until it counts.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const write = (n: number) => {
      const node = el.firstChild;
      const text = new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).format(n);
      if (node) node.nodeValue = text;
    };
    if (driven) {
      write(0);
      armed.current = true;
      return;
    }
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    write(0);
    armed.current = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [driven, locale]);

  useEffect(() => {
    const el = ref.current;
    if (!go || !el || !armed.current) return;
    const node = el.firstChild;
    if (!node) return;
    const nf = new Intl.NumberFormat(locale, { numberingSystem: 'latn' });
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      node.nodeValue = nf.format(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else armed.current = false;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, to, duration, locale]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format.number(to, { numberingSystem: 'latn' })}
    </span>
  );
}
