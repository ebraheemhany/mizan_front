// component/WhyMizan.tsx
// "Credit forbidden, no hard feelings": the sign every Egyptian shop hangs. When it scrolls
// in, "forbidden" is struck out and "allowed" painted over it by hand; under it, the three
// places the credit notebook fails and what Mizan does instead.
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import TiltSign from './landing/TiltSign';

const ROWS = ['r1', 'r2', 'r3'] as const;

export default function WhyMizan() {
  const t = useTranslations('WhyMizan');

  return (
    <section
      id="why"
      className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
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
                      <svg
                        className="strike pointer-events-none absolute inset-x-[-8%] top-[38%] h-[36%] w-[116%] overflow-visible"
                        viewBox="0 0 200 40"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M6 30C52 20 104 26 196 8"
                          pathLength={1}
                          stroke="#17388a"
                          strokeWidth="7"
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
              <h2 className="font-display text-ink text-[clamp(30px,3.4vw,44px)] leading-[1.4] text-balance">
                {t('title')}
              </h2>
            </div>
            <p
              data-reveal="rise"
              className="text-body mt-6 max-w-[56ch] text-base leading-8 text-pretty sm:text-lg sm:leading-9"
            >
              {t('description')}
            </p>
          </div>
        </div>

        {/* Notebook vs Mizan, as a ruled ledger */}
        <div className="mt-20 sm:mt-28">
          <div className="text-muted hidden grid-cols-[0.7fr_1fr_1fr] gap-10 pb-3 text-sm font-bold md:grid">
            <span />
            <span>{t('beforeLabel')}</span>
            <span className="text-brand">{t('afterLabel')}</span>
          </div>
          <ul className="border-line-strong border-t">
            {ROWS.map((key) => (
              <li
                key={key}
                data-reveal="rise"
                className="border-line-strong grid gap-3 border-b py-7 md:grid-cols-[0.7fr_1fr_1fr] md:gap-10 md:py-9"
              >
                <h3 className="font-display text-ink text-2xl leading-snug sm:text-[26px]">
                  {t(`rows.${key}.name`)}
                </h3>
                <p className="text-body text-[15px] leading-8">
                  <span className="text-muted me-2 text-xs font-bold md:hidden">
                    {t('beforeLabel')}:
                  </span>
                  {t(`rows.${key}.before`)}
                </p>
                <p className="text-ink flex gap-3 text-[15px] leading-8 font-semibold">
                  <span className="bg-brand mt-1.5 flex size-5 shrink-0 items-center justify-center rounded-full text-white">
                    <Check
                      aria-hidden="true"
                      className="size-3"
                      strokeWidth={3}
                    />
                  </span>
                  <span>{t(`rows.${key}.after`)}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
