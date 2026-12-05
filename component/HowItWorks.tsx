// component/HowItWorks.tsx
// Three steps, numbered with the oval enamel plates Egyptian buildings carry by the door,
// joined by a road that draws itself as you scroll (component/landing/StepsRoad.tsx).
import { useTranslations } from 'next-intl';
import StepsRoad from './landing/StepsRoad';

const STEPS = [1, 2, 3] as const;

export default function HowItWorks() {
  const t = useTranslations('HowItWorks');

  return (
    <section id="how-it-works" className="lp-section scroll-mt-20">
      <div className="mx-auto max-w-6xl">
        <div data-reveal="wipe" className="max-w-2xl">
          <h2 className="lp-h2">{t('title')}</h2>
        </div>

        <StepsRoad className="mt-10 md:mt-14">
          {STEPS.map((n) => (
            <li key={n} data-step className="step">
              {/* The plate screwed straight to the wall; it lights up when the road reaches it */}
              <span className="step-lamp">
                <span data-plate className="enamel enamel--tight step-plate">
                  <span aria-hidden="true" className="rivet top-1.5 left-1/2 -translate-x-1/2" />
                  <span aria-hidden="true" className="rivet bottom-1.5 left-1/2 -translate-x-1/2" />
                  <span className="step-num font-display">{n}</span>
                </span>
              </span>
              <div data-reveal="rise" className="step-body">
                <h3 className="text-ink text-lg leading-[1.6] font-bold sm:text-xl">{t(`step${n}Title`)}</h3>
                <p className="lp-text mt-1.5">{t(`step${n}Desc`)}</p>
              </div>
            </li>
          ))}
        </StepsRoad>
      </div>
    </section>
  );
}
