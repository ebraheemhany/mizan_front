// component/CtaSection.tsx
// The close: evening on the street. The shop's light box flickers on; inside, everything the
// day's business left (files, notes, receipts, the card machine, the screen with the
// revenue); then the same 3D shutter that opened the page comes all the way down over it.
import { ArrowLeft } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { rtlLocales } from '@/i18n/routing';
import ForVisitor from './ForVisitor';
import LogoMark from './LogoMark';
import ClosingShutter from './landing/ClosingShutter';
import ShopInterior from './landing/ShopInterior';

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

export default function CtaSection() {
  const t = useTranslations('CTA');
  const th = useTranslations('Header');
  const tc = useTranslations('ClosingShop');
  const locale = useLocale();

  return (
    <section className="on-dark bg-night relative overflow-hidden px-4 pt-24 sm:px-6 sm:pt-32">
      <div aria-hidden="true" className="cta-dusk absolute inset-0" />

      <div className="relative mx-auto max-w-3xl text-center">
        {/* The light box over the door */}
        <div data-reveal="lamp" className="cta-lamp mx-auto w-fit">
          <div className="lightbox flex items-center gap-3 px-7 py-3.5">
            <LogoMark className="size-9" />
            <span className="font-display text-brand text-4xl leading-none">
              {th('logo')}
            </span>
          </div>
        </div>

        <h2 className="font-display mt-12 text-[clamp(30px,3.6vw,46px)] leading-[1.4] text-balance text-white">
          {t('title')}
        </h2>
        <p className="text-brand-mint mx-auto mt-4 max-w-xl text-base leading-8 sm:text-lg">
          {t('subtitle')}
        </p>
        <div className="mt-9 flex justify-center">
          <ForVisitor
            guest={<CtaLink href="/register" label={t('buttonText')} />}
            member={<CtaLink href="/dashboard" label={t('memberButton')} />}
          />
        </div>
      </div>

      {/* The shopfront at night: the shutter comes down, the shop is still lit inside */}
      <div className="relative mx-auto mt-20 max-w-5xl">
        <ClosingShutter
          rtl={rtlLocales.includes(locale)}
          word={th('logo')}
          line={tc('shutterLine')}
        >
          <ShopInterior />
        </ClosingShutter>
        {/* Shop light spilling onto the pavement under the shutter */}
        <div aria-hidden="true" className="cta-spill" />
      </div>
      <div aria-hidden="true" className="street-curb relative -mx-4 sm:-mx-6" />
    </section>
  );
}
