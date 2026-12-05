// component/WhyMizan.tsx
// "Credit forbidden, no hard feelings": the sign every Egyptian shop hangs. When it scrolls
// in, "forbidden" is struck out with a red stroke and "allowed" written over it by hand;
// under it, the three places the credit notebook fails (on ruled notebook paper, in pen,
// lightly crossed out) and what Mizan does instead (on a clean card).
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import TiltSign from './landing/TiltSign';

const ROWS = ['r1', 'r2', 'r3'] as const;

export default function WhyMizan() {
  const t = useTranslations('WhyMizan');

  return (
    <section id="why" className="lp-section relative overflow-hidden">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          {/* The sign, hanging from its bar */}
          <figure
            role="img"
            aria-label={t('signLabel')}
            data-reveal="sign"
            className="credit-sign relative mx-auto w-full max-w-xl"
          >
            <div
              aria-hidden="true"
              className="bg-steel absolute inset-x-[8%] top-0 h-2.5 rounded-full shadow-[0_3px_6px_rgb(8_16_40/0.35)]"
            />
            <div aria-hidden="true" className="sway relative pt-16">
              {['start-[20%]', 'end-[20%]'].map((side) => (
                <span
                  key={side}
                  className={`absolute ${side} top-1 flex h-[68px] w-2.5 flex-col items-center`}
                >
                  <span className="border-ink-2 size-2.5 shrink-0 rounded-full border-2" />
                  <span className="bg-ink-2 w-0.5 flex-1" />
                  <span className="border-ink-2 size-2.5 shrink-0 rounded-full border-2" />
                </span>
              ))}
              <TiltSign>
                <div className="enamel enamel--white px-6 pt-14 pb-9 text-center sm:px-10">
                  <span className="rivet start-3.5 top-3.5" />
                  <span className="rivet end-3.5 top-3.5" />
                  <span className="rivet start-3.5 bottom-3.5" />
                  <span className="rivet end-3.5 bottom-3.5" />
                  <p className="font-display text-ink text-[clamp(34px,6vw,64px)] leading-[1.55]">
                    {t('signBefore')}{' '}
                    <span className="relative inline-block">
                      <span className="text-paint">{t('signStruck')}</span>
                      {/* The red stroke draws itself across the word */}
                      <svg
                        className="strike pointer-events-none absolute inset-x-[-10%] top-[36%] h-[40%] w-[120%] overflow-visible"
                        viewBox="0 0 200 40"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M6 30C52 20 104 26 196 8"
                          pathLength={1}
                          stroke="#9f1d14"
                          strokeWidth="8"
                          strokeLinecap="round"
                          fill="none"
                          strokeDasharray="1"
                        />
                      </svg>
                      <span className="painted font-paint text-brand-deep absolute start-1/2 bottom-[72%] block -translate-x-1/2 -rotate-6 text-[0.72em] leading-none font-bold whitespace-nowrap rtl:translate-x-1/2">
                        {t('signPainted')}
                      </span>
                    </span>
                    <br />
                    {t('signAfter')}
                  </p>
                </div>
              </TiltSign>
            </div>
          </figure>

          <div>
            <div data-reveal="wipe">
              <h2 className="lp-h2">{t('title')}</h2>
            </div>
            <p data-reveal="rise" className="lp-text mt-5 max-w-[56ch] md:text-lg">
              {t('description')}
            </p>
          </div>
        </div>

        {/* Notebook vs Mizan. From 768px: a ruled notebook page and a clean card side by side,
            each spanning all rows (drawn behind them); on phones each row is its own card. */}
        <div className="ledger mt-14 sm:mt-20">
          <div aria-hidden="true" className="ledger-paper-bg notebook" />
          <div aria-hidden="true" className="ledger-card-bg" />
          <p className="ledger-head ledger-head--before">{t('beforeLabel')}</p>
          <p className="ledger-head ledger-head--after">{t('afterLabel')}</p>
          <ul className="ledger-list">
            {ROWS.map((key) => (
              <li key={key} data-reveal="rise" className="ledger-row">
                <h3 className="ledger-name">{t(`rows.${key}.name`)}</h3>
                <div className="ledger-before notebook">
                  <span className="ledger-mobile-label">{t('beforeLabel')}</span>
                  <p className="ledger-pen">
                    {t(`rows.${key}.before`)}
                    {/* a light pen stroke crossing out the old way */}
                    <svg
                      aria-hidden="true"
                      className="ledger-strike"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                    >
                      <path d="M2 74C34 62 66 48 98 30" pathLength={1} strokeDasharray="1" />
                    </svg>
                  </p>
                </div>
                <div className="ledger-after">
                  <span className="ledger-mobile-label text-brand">{t('afterLabel')}</span>
                  <p className="text-ink flex gap-3 text-[15px] leading-[1.8] font-semibold md:text-base">
                    <span className="bg-brand mt-1 flex size-5 shrink-0 items-center justify-center rounded-full text-white">
                      <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                    </span>
                    <span>{t(`rows.${key}.after`)}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
