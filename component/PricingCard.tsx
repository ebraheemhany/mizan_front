// component/PricingCard.tsx
// The plans on the black felt price boards every juice shop and koshary place hangs: white
// plastic letters pressed into the grooves by hand, prices rolling in like a counter.
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import ForVisitor from './ForVisitor';
import RollNumber from './landing/RollNumber';

/** Hand-placed letters never sit perfectly straight. */
const TILT = [-0.6, 0.35, -0.25, 0.5, -0.4, 0.2];
const tilt = (i: number) => ({ transform: `rotate(${TILT[i % TILT.length]}deg)` });

type Plan = {
  key: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  button: string;
  featured?: boolean;
};

export default function PricingCard() {
  const t = useTranslations('PricingPlan');
  /** Every `<prefix>1`, `<prefix>2`… key the messages have, in order. */
  const list = (prefix: string) => {
    const items: string[] = [];
    for (let i = 1; t.has(`${prefix}${i}`); i++) items.push(t(`${prefix}${i}`));
    return items;
  };

  const plans: Plan[] = [
    {
      key: 'free',
      name: t('free'),
      price: t('freePrice'),
      period: t('freePeriod'),
      description: t('freeDescription'),
      features: list('freeFeature'),
      button: t('freeButton'),
    },
    {
      key: 'professional',
      name: t('professional'),
      price: t('professionalPrice'),
      period: t('professionalPeriod'),
      description: t('professionalDescription'),
      features: list('proFeature'),
      button: t('professionalButton'),
      featured: true,
    },
    {
      key: 'business',
      name: t('title'),
      price: t('price'),
      period: t('period'),
      description: t('description'),
      features: list('feature'),
      button: t('buttonText'),
    },
  ];

  /** Signed in, a plan's button leads to the subscription in the settings instead of signing up. */
  const planButton = (className: string, label: string) => (
    <ForVisitor
      guest={
        <Link href="/register" className={className}>
          {label}
        </Link>
      }
      member={
        <Link href="/settings#subscription" className={className}>
          {t('memberButton')}
        </Link>
      }
    />
  );

  return (
    <section id="pricing" className="scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div data-reveal="wipe">
            <h2 className="font-display text-ink text-[clamp(30px,3.4vw,44px)] leading-[1.4] text-balance">
              {t('heading')}
            </h2>
          </div>
          <p className="text-body max-w-sm text-base leading-8">{t('subheading')}</p>
        </div>

        <div className="mt-14 grid items-start gap-12 lg:mt-20 lg:grid-cols-3 lg:gap-8">
          {plans.map((plan) => (
            <article key={plan.key} data-reveal="rise" className={`flex flex-col ${plan.featured ? 'lg:-mt-6' : ''}`}>
              <div className="relative">
                {/* The hook and wire it hangs from */}
                <svg aria-hidden="true" className="mx-auto block h-8 w-32" viewBox="0 0 128 32">
                  <circle cx="64" cy="4" r="3.5" fill="#5f6983" />
                  <path d="M64 4L14 32M64 4l50 28" stroke="#5f6983" strokeWidth="1.3" fill="none" />
                </svg>
                <div className={`letterboard relative px-6 pt-6 pb-7 sm:px-7 ${plan.featured ? 'lg:pb-10' : ''}`}>
                  {plan.featured && (
                    <span className="enamel enamel--sign enamel--tight absolute -top-4 end-5 rotate-3 px-3.5 py-1.5 text-xs font-extrabold">
                      {t('popular')}
                    </span>
                  )}
                  <p className="lb-letter text-lg font-bold" style={tilt(0)}>
                    {plan.name}
                  </p>
                  <p className="lb-letter mt-3 flex items-end gap-2" style={tilt(1)}>
                    <RollNumber value={plan.price} className="text-[56px] font-black" />
                    <span className="pb-1.5 text-sm font-semibold">{plan.period}</span>
                  </p>
                  <p className="lb-letter mt-3 min-h-14 text-sm leading-7 opacity-85" style={tilt(2)}>
                    {plan.description}
                  </p>
                  <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-5">
                    {plan.features.map((feature, i) => (
                      <li key={feature} className="lb-letter flex gap-2.5 text-[15px] leading-7" style={tilt(i + 3)}>
                        <span aria-hidden="true" className="text-sign font-black">+</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-6">
                {planButton(
                  `${plan.featured ? 'btn-sign' : 'btn-enamel'} w-full px-5 py-3.5 text-base`,
                  plan.button,
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
