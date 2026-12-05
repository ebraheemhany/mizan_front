// component/PricingCard.tsx
// The three plans on clean light cards. The price is a plain, large number; the recommended
// plan is raised, framed in sign yellow and carries the "most chosen" tag. The shutter's
// ribs survive only as a faint texture at the top of each card.
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CONTACT, WHATSAPP_URL } from '@/lib/site';
import ForVisitor from './ForVisitor';

type Plan = {
  key: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  button: string;
  /** Where a visitor goes: sign up, or talk to us (the business plan). */
  action: 'register' | 'contact';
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
      action: 'register',
    },
    {
      key: 'professional',
      name: t('professional'),
      price: t('professionalPrice'),
      period: t('professionalPeriod'),
      description: t('professionalDescription'),
      features: list('proFeature'),
      button: t('professionalButton'),
      action: 'register',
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
      action: 'contact',
    },
  ];

  const contactHref = WHATSAPP_URL || (CONTACT.email ? `mailto:${CONTACT.email}` : '/register');

  /** Signed in, every plan's button leads to the subscription in the settings instead. */
  const planButton = (plan: Plan) => {
    const className = `${plan.featured ? 'btn-sign' : 'btn-enamel'} w-full px-5 py-3.5 text-base`;
    const guest =
      plan.action === 'contact' ? (
        <a
          href={contactHref}
          className={className}
          {...(contactHref.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {plan.button}
        </a>
      ) : (
        <Link href="/register" className={className}>
          {plan.button}
        </Link>
      );
    return (
      <ForVisitor
        guest={guest}
        member={
          <Link href="/settings#subscription" className={className}>
            {t('memberButton')}
          </Link>
        }
      />
    );
  };

  return (
    <section id="pricing" className="lp-section scroll-mt-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div data-reveal="wipe">
            <h2 className="lp-h2">{t('heading')}</h2>
          </div>
          <p className="lp-text max-w-sm">{t('subheading')}</p>
        </div>

        <div className="mx-auto mt-12 grid max-w-xl items-stretch gap-6 lg:mt-16 lg:max-w-none lg:grid-cols-3 lg:gap-7">
          {plans.map((plan) => (
            <article
              key={plan.key}
              data-reveal="rise"
              className={`price-card ${plan.featured ? 'price-card--featured' : ''}`}
            >
              <div className="price-head">
                <h3 className="text-ink text-xl leading-tight font-extrabold">{plan.name}</h3>
                {plan.featured && (
                  <span className="price-badge enamel enamel--sign enamel--tight">{t('popular')}</span>
                )}
              </div>
              <div className="flex flex-1 flex-col px-6 pt-5 pb-6 sm:px-7">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="price-num">{plan.price}</span>
                  <span className="text-muted text-sm font-semibold">{plan.period}</span>
                </p>
                <p className="lp-text mt-2 lg:min-h-[3.6em]">{plan.description}</p>
                <ul className="border-line mt-5 space-y-3 border-t pt-5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="text-ink-2 flex gap-2.5 text-[15px] leading-[1.7]">
                      <span className="bg-brand-soft text-brand mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                        <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-7">{planButton(plan)}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
