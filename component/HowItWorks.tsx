// component/HowItWorks.tsx
// Three steps, numbered with the oval enamel plates Egyptian buildings carry by the door.
import { useLocale, useTranslations } from 'next-intl';

const STEPS = [1, 2, 3] as const;

export default function HowItWorks() {
  const t = useTranslations('HowItWorks');
  const locale = useLocale();
  const digits = (n: number) => n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US');

  return (
    <section id="how-it-works" className="scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div data-reveal="wipe" className="max-w-2xl">
          <h2 className="font-display text-ink text-[clamp(30px,3.4vw,44px)] leading-[1.4] text-balance">
            {t('title')}
          </h2>
        </div>

        <ol className="relative mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
          {STEPS.map((n) => (
            <li key={n} data-reveal="rise" className="relative">
              {/* The plate screwed straight to the wall */}
              <span className="enamel enamel--tight relative flex h-[84px] w-[116px] items-center justify-center rounded-[50%] before:rounded-[50%] md:mx-auto">
                <span aria-hidden="true" className="rivet top-1.5 left-1/2 -translate-x-1/2" />
                <span aria-hidden="true" className="rivet bottom-1.5 left-1/2 -translate-x-1/2" />
                <span className="font-display text-[40px] leading-none">{digits(n)}</span>
              </span>
              <h3 className="font-display text-ink mt-6 text-2xl leading-snug md:text-center">
                {t(`step${n}Title`)}
              </h3>
              <p className="text-body mt-2 max-w-[34ch] text-[15px] leading-8 md:mx-auto md:text-center">
                {t(`step${n}Desc`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
