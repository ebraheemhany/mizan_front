// component/landing/FeatureStreet.tsx
// "Mizan Street": the features as shops along a street.
// From 1024px with motion the street is pinned and scrolling the page walks you along it
// sideways (data-pinned); on short screens the shops are scaled down to fit the height.
// Below that, or with "reduce motion", it is a sideways carousel you swipe (scroll-snap).
// Both have a progress bar and ends that fade out where more shops wait. Each hanging sign
// swings as the street moves and drifts a little faster than its shop as the page scrolls
// (parallax); a shop's window plays its little scene the first time it is seen.
// Without the script it is a plain scrollable row.
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type StreetShop = {
  key: string;
  sign: string;
  icon: ReactNode;
  title: string;
  desc: string;
  scene: ReactNode;
};

const SIGN_STYLES = ['enamel', 'enamel enamel--sign', 'enamel enamel--white'];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Never shrink the shops below this to fit a short screen. */
const MIN_SCALE = 0.6;

type Geometry = {
  pinned: boolean;
  /** Pixels the street travels sideways while pinned. */
  distance: number;
  /** Page scroll that drives that travel. */
  scrollable: number;
  scale: number;
};

export default function FeatureStreet({
  rtl,
  heading,
  intro,
  streetSign,
  streetSignOther,
  shops,
}: {
  rtl: boolean;
  heading: ReactNode;
  intro: ReactNode;
  streetSign: string;
  streetSignOther: string;
  shops: StreetShop[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const geo = useRef<Geometry>({ pinned: false, distance: 0, scrollable: 0, scale: 1 });
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !stage || !viewport || !track) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia('(min-width: 1024px)');
    const articles = Array.from(track.querySelectorAll<HTMLElement>('[data-shop]'));
    const signs = articles.map((a) => a.querySelector<HTMLElement>('[data-swing]'));
    const state = signs.map((_, i) => ({ angle: 0, speed: 0, stiffness: 0.05 + (i % 3) * 0.008 }));
    const g = geo.current;

    let raf = 0;
    let lastPos = 0;
    let velocity = 0;
    let wasStart = true;
    let wasEnd = false;

    /** Ends reached, and how much of the street has been seen (the progress bar). */
    const ends = (pos: number, max: number, seen: number) => {
      const start = pos < 4;
      const end = pos > max - 4;
      if (start !== wasStart) setAtStart((wasStart = start));
      if (end !== wasEnd) setAtEnd((wasEnd = end));
      section.style.setProperty('--street-p', clamp(seen, 0, 1).toFixed(4));
    };

    // Pinned or swiped; when pinned, how far the street travels and how much to shrink it.
    const measure = () => {
      g.pinned = wide.matches && !reduce.matches;
      if (g.pinned) {
        section.dataset.pinned = '';
        track.tabIndex = -1;
        track.style.transform = '';
        const natural = track.offsetHeight;
        g.scale = natural > 0 ? clamp(viewport.clientHeight / natural, MIN_SCALE, 1) : 1;
        g.distance = Math.max(0, track.offsetWidth * g.scale - viewport.clientWidth);
        section.style.height = `${stage.offsetHeight + g.distance + window.innerHeight * 0.15}px`;
        g.scrollable = section.offsetHeight - stage.offsetHeight;
      } else {
        delete section.dataset.pinned;
        track.tabIndex = 0;
        track.style.transform = '';
        section.style.height = '';
        g.scale = 1;
        g.distance = 0;
        g.scrollable = 0;
      }
      // the next frame starts from where the street is, without a jolt
      lastPos = NaN;
    };

    // Page scroll: signs drift a little faster than their shops.
    const parallax = () => {
      if (reduce.matches) {
        section.style.removeProperty('--par');
        return;
      }
      const r = (g.pinned ? stage : section).getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
      section.style.setProperty('--par', p.toFixed(4));
    };

    const frame = () => {
      raf = 0;
      if (g.pinned) {
        // The share of the section's scroll that has passed walks the street sideways.
        const stickTop = parseFloat(getComputedStyle(stage).top) || 0;
        const p = g.scrollable > 0 ? clamp((stickTop - section.getBoundingClientRect().top) / g.scrollable, 0, 1) : 0;
        const move = p * g.distance;
        track.style.transform = `translate3d(${(rtl ? move : -move).toFixed(2)}px, 0, 0) scale(${g.scale.toFixed(4)})`;
        velocity = Number.isNaN(lastPos) ? 0 : move - lastPos;
        lastPos = move;
        const width = track.offsetWidth * g.scale;
        ends(move, g.distance, width > 0 ? (move + viewport.clientWidth) / width : 1);
      }
      parallax();
      if (reduce.matches) return;
      let moving = Math.abs(velocity) > 0.05;
      // The signs trail behind as the street moves, like walking past them.
      const push = clamp(velocity * (rtl ? 0.22 : -0.22), -10, 10);
      if (!g.pinned) velocity *= 0.8;
      state.forEach((s, i) => {
        s.speed += (push - s.angle) * s.stiffness - s.speed * 0.085;
        s.angle += s.speed;
        const el = signs[i];
        if (el) el.style.transform = `rotate(${s.angle.toFixed(3)}deg)`;
        if (Math.abs(s.angle) > 0.02 || Math.abs(s.speed) > 0.02) moving = true;
      });
      if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // Swiped (not pinned): the row's own scroll.
    const onTrackScroll = () => {
      if (g.pinned) return;
      const pos = Math.abs(track.scrollLeft);
      const max = track.scrollWidth - track.clientWidth;
      ends(pos, max, track.scrollWidth > 0 ? (pos + track.clientWidth) / track.scrollWidth : 1);
      velocity = Number.isNaN(lastPos) ? 0 : pos - lastPos;
      lastPos = pos;
      kick();
    };

    const relayout = () => {
      measure();
      onTrackScroll();
      kick();
    };

    // A shop's scene plays once, the first time most of it is in view.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.active = '';
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.55 },
    );
    articles.forEach((a) => io.observe(a));

    const ro = new ResizeObserver(relayout);
    ro.observe(track);
    ro.observe(stage);

    track.addEventListener('scroll', onTrackScroll, { passive: true });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', relayout);
    wide.addEventListener('change', relayout);
    reduce.addEventListener('change', relayout);
    raf = requestAnimationFrame(() => {
      raf = 0;
      relayout();
    });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      track.removeEventListener('scroll', onTrackScroll);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', relayout);
      wide.removeEventListener('change', relayout);
      reduce.removeEventListener('change', relayout);
      delete section.dataset.pinned;
      section.style.height = '';
      track.style.transform = '';
    };
  }, [rtl]);

  return (
    <section id="features" ref={sectionRef} className="street relative scroll-mt-20">
      <div ref={stageRef} className="street-stage">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div data-reveal="wipe">{heading}</div>
          <div className="lp-text mt-1 max-w-xl">{intro}</div>
        </div>

        <div
          ref={viewportRef}
          className="street-viewport"
          data-at-start={atStart ? '' : undefined}
          data-at-end={atEnd ? '' : undefined}
        >
          <div
            ref={trackRef}
            id="feature-street"
            className="street-track"
            role="region"
            aria-label={streetSign}
            tabIndex={0}
          >
            {/* The street's name plate on the corner wall, where the shops begin */}
            <div className="street-corner" aria-hidden="true">
              <div className="enamel enamel--tight px-7 py-4 text-center">
                <span className="rivet start-2 top-1/2 -translate-y-1/2" />
                <span className="rivet end-2 top-1/2 -translate-y-1/2" />
                <span className="font-display block text-3xl leading-tight">{streetSign}</span>
                <span dir="auto" className="mt-1 block text-[11px] font-bold tracking-[0.18em] opacity-90">
                  {streetSignOther}
                </span>
              </div>
            </div>
            {shops.map((shop, i) => (
              <article key={shop.key} data-shop className="shop">
                <div className="shop-hang" aria-hidden="true">
                  <div className="shop-bracket" />
                  <div data-swing className="shop-swing">
                    <div className="shop-sign">
                      <div className="mx-auto flex h-5 w-40 justify-between px-6">
                        {[0, 1].map((n) => (
                          <span key={n} className="flex flex-col items-center">
                            <span className="border-ink-2 size-2 rounded-full border-2" />
                            <span className="bg-ink-2 w-0.5 flex-1" />
                          </span>
                        ))}
                      </div>
                      <div className={`${SIGN_STYLES[i % 3]} enamel--tight mx-auto flex w-fit items-center gap-3 px-6 py-3`}>
                        <span className="[&_svg]:size-6">{shop.icon}</span>
                        <span className="font-display text-[28px] leading-none">{shop.sign}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="shop-front" aria-hidden="true">
                  <div className={i % 2 ? 'shop-awning' : 'shop-box'} />
                  <div className="shop-window">
                    <div className="shop-window-inner">{shop.scene}</div>
                    <div className="shop-glass" />
                  </div>
                  <div className="shop-sill" />
                </div>

                <h3 className="text-ink mt-6 text-lg leading-[1.6] font-extrabold sm:text-xl">{shop.title}</h3>
                <p className="lp-text mt-1.5">{shop.desc}</p>
              </article>
            ))}
          </div>
        </div>

        {/* How far along the street */}
        <div className="street-progress-row mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div aria-hidden="true" className="street-progress mx-auto max-w-xs">
            <span />
          </div>
        </div>
        <div className="street-curb" aria-hidden="true" />
      </div>
    </section>
  );
}
