// component/landing/FeatureStreet.tsx
// "Mizan Street": the features as shops along a street. On wide screens the street is pinned
// and scrolling walks you along it sideways; each hanging sign swings with the walk and a
// shop's window plays its little scene the first time it comes into view. On phones, with
// "reduce motion", or before the script runs, the shops are simply listed.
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
  const trackRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!section || !stage || !track) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia('(min-width: 1024px)');
    const articles = Array.from(track.querySelectorAll<HTMLElement>('[data-shop]'));
    const signs = articles.map((a) => a.querySelector<HTMLElement>('[data-swing]'));
    const state = signs.map((_, i) => ({ angle: 0, speed: 0, stiffness: 0.05 + (i % 3) * 0.008 }));

    let raf = 0;
    let distance = 0;
    let lastMove = 0;
    let lastScroll = window.scrollY;
    let pinnedNow = false;

    const markActive = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      for (const a of articles) {
        if (a.dataset.active !== undefined) continue;
        const r = a.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        if (r.top < vh * 0.85 && r.bottom > vh * 0.1 && cx > vw * 0.08 && cx < vw * 0.92) {
          a.dataset.active = '';
        }
      }
    };

    const measure = () => {
      pinnedNow = wide.matches && !reduce.matches;
      setPinned(pinnedNow);
      if (pinnedNow) {
        distance = Math.max(0, track.scrollWidth - stage.clientWidth);
        section.style.height = `${stage.offsetHeight + distance + window.innerHeight * 0.15}px`;
      } else {
        distance = 0;
        section.style.height = '';
        track.style.transform = '';
      }
    };

    const frame = () => {
      raf = 0;
      let velocity: number;
      if (pinnedNow) {
        const stickTop = parseFloat(getComputedStyle(stage).top) || 0;
        const scrollable = section.offsetHeight - stage.offsetHeight;
        const p = scrollable > 0 ? clamp((stickTop - section.getBoundingClientRect().top) / scrollable, 0, 1) : 0;
        const move = p * distance;
        track.style.transform = `translate3d(${rtl ? move : -move}px, 0, 0)`;
        velocity = move - lastMove;
        lastMove = move;
      } else {
        velocity = (window.scrollY - lastScroll) * 0.6;
      }
      lastScroll = window.scrollY;
      markActive();

      if (reduce.matches) return;
      let moving = Math.abs(velocity) > 0.05;
      const push = clamp(velocity * (rtl ? 0.32 : -0.32), -11, 11);
      state.forEach((s, i) => {
        const target = push;
        s.speed += (target - s.angle) * s.stiffness - s.speed * 0.085;
        s.angle += s.speed;
        const el = signs[i];
        if (el) {
          el.style.transform = pinnedNow
            ? `rotate(${s.angle.toFixed(3)}deg)`
            : `perspective(600px) rotateX(${(-s.angle * 1.4).toFixed(3)}deg)`;
        }
        if (Math.abs(s.angle) > 0.02 || Math.abs(s.speed) > 0.02) moving = true;
      });
      if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      measure();
      kick();
    };

    measure();
    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', onResize);
    wide.addEventListener('change', onResize);
    reduce.addEventListener('change', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(track);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
      wide.removeEventListener('change', onResize);
      reduce.removeEventListener('change', onResize);
      ro.disconnect();
      section.style.height = '';
    };
  }, [rtl]);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="street relative scroll-mt-24"
      data-pinned={pinned ? '' : undefined}
    >
      <div ref={stageRef} className="street-stage">
        <div className="mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6 lg:pt-[clamp(28px,5svh,56px)]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div data-reveal="wipe">{heading}</div>
            <div className="text-body max-w-md text-sm leading-7 sm:text-base">{intro}</div>
          </div>
        </div>

        <div className="street-viewport">
          <div ref={trackRef} className="street-track">
            {/* The street's name plate, on the corner wall */}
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

                <div className="shop-front" aria-hidden="true">
                  <div className={i % 2 ? 'shop-awning' : 'shop-box'} />
                  <div className="shop-window">
                    <div className="shop-window-inner">{shop.scene}</div>
                    <div className="shop-glass" />
                  </div>
                  <div className="shop-sill" />
                </div>

                <h3 className="text-ink mt-6 text-lg leading-8 font-extrabold sm:text-xl">{shop.title}</h3>
                <p className="text-body mt-1.5 text-[15px] leading-7">{shop.desc}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="street-curb" aria-hidden="true" />
      </div>
    </section>
  );
}
