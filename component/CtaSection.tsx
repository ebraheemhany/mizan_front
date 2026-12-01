// component/CtaSection.tsx
// The close: evening on the street. The shop's light box flickers on and the same 3D shutter
// that opened the page comes down for the night; under it the shop is still lit, the
// screen on the counter showing the day's numbers in Mizan.
import { ArrowLeft } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { rtlLocales } from '@/i18n/routing';
import ForVisitor from './ForVisitor';
import LogoMark from './LogoMark';
import ClosingShutter from './landing/ClosingShutter';

function CtaLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="btn-sign group px-7 py-4 text-base">
      {label}
      <ArrowLeft
        aria-hidden
        className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none ltr:rotate-180 ltr:group-hover:translate-x-0.5"
      />
    </Link>
  );
}

/** Revenue bars on the counter screen (illustrative). */
const BARS = [46, 58, 52, 70, 64, 86];

export default function CtaSection() {
  const t = useTranslations('CTA');
  const th = useTranslations('Header');
  const td = useTranslations('DashboardPreview');
  const format = useFormatter();
  const locale = useLocale();

  return (
    <section className="on-dark bg-night relative overflow-hidden px-4 pt-24 sm:px-6 sm:pt-32">
      <div aria-hidden="true" className="cta-dusk absolute inset-0" />

      <div className="relative mx-auto max-w-3xl text-center">
        {/* The light box over the door */}
        <div data-reveal="lamp" className="cta-lamp mx-auto w-fit">
          <div className="lightbox flex items-center gap-3 px-7 py-3.5">
            <LogoMark className="size-9" />
            <span className="font-display text-brand text-4xl leading-none">{th('logo')}</span>
          </div>
        </div>

        <h2 className="font-display mt-12 text-[clamp(30px,3.6vw,46px)] leading-[1.4] text-balance text-white">
          {t('title')}
        </h2>
        <p className="text-brand-mint mx-auto mt-4 max-w-xl text-base leading-8 sm:text-lg">{t('subtitle')}</p>
        <div className="mt-9 flex justify-center">
          <ForVisitor
            guest={<CtaLink href="/register" label={t('buttonText')} />}
            member={<CtaLink href="/dashboard" label={t('memberButton')} />}
          />
        </div>
      </div>

      {/* The shopfront at night: the shutter comes down, the shop is still lit inside */}
      <div className="relative mx-auto mt-20 max-w-5xl">
        <ClosingShutter rtl={rtlLocales.includes(locale)}>
          <div className="cta-wall" />
          <div className="cta-shelf cta-shelf--1" />
          <div className="cta-shelf cta-shelf--2" />
          <div className="cta-counter" />
          <div className="cta-monitor">
            <div className="cta-screen">
              <p className="text-[10px] font-semibold text-[#8fb0ff]">{td('stats.revenue')}</p>
              <p className="mt-0.5 text-[15px] font-extrabold text-white tabular-nums">
                {format.number(184500, { numberingSystem: 'latn' })}{' '}
                <span className="text-[10px] font-semibold text-[#8fb0ff]">{td('currency')}</span>
              </p>
              <div className="mt-2 flex h-9 items-end gap-1.5">
                {BARS.map((h, i) => (
                  <span key={i} className="w-2.5 rounded-t-[2px] bg-[#4f80ff]" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div className="cta-stand" />
          </div>
        </ClosingShutter>
        {/* Shop light spilling onto the pavement under the shutter */}
        <div aria-hidden="true" className="cta-spill" />
      </div>
      <div aria-hidden="true" className="street-curb relative -mx-4 sm:-mx-6" />
    </section>
  );
}
