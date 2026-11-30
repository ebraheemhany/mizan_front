// component/landing/HeroTitle.tsx
// The hero headline. It breaks only at its comma (each half stays together), and when it
// does wrap the two lines are centred so the second one sits in the middle; on one line it
// reads from the start edge like the paragraph under it.
'use client';

import { useEffect, useRef, useState } from 'react';

/** "first half, second half" → the halves, the comma kept on the first. */
function splitAtComma(text: string): [string, string] | null {
  const i = text.search(/[،,]/);
  if (i < 0 || i === text.length - 1) return null;
  return [text.slice(0, i + 1).trim(), text.slice(i + 1).trim()];
}

export default function HeroTitle({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const secondRef = useRef<HTMLSpanElement>(null);
  const [wrapped, setWrapped] = useState(false);
  const halves = splitAtComma(text);

  useEffect(() => {
    const h1 = ref.current;
    const second = secondRef.current;
    if (!h1 || !second) return;
    // Wrapped when the second half starts lower than the first.
    const ro = new ResizeObserver(() => {
      const first = h1.firstElementChild as HTMLElement | null;
      setWrapped(!!first && second.offsetTop > first.offsetTop + 2);
    });
    ro.observe(h1);
    return () => ro.disconnect();
  }, []);

  return (
    <h1 ref={ref} id="hero-title" className={`${className} ${wrapped ? 'text-center' : ''}`}>
      {halves ? (
        <>
          <span className="inline-block max-w-full">{halves[0]}</span>{' '}
          <span ref={secondRef} className="inline-block max-w-full">
            {halves[1]}
          </span>
        </>
      ) : (
        text
      )}
    </h1>
  );
}
