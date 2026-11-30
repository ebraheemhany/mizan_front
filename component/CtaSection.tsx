// component/CtaSection.tsx
// The close: evening on the street. The shop's light box flickers on and the shutter comes
// halfway down (the same shutter that opened the page), with the sign-up button under the light.
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import ForVisitor from './ForVisitor';
import LogoMark from './LogoMark';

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

      {/* The shopfront, its shutter half down for the night */}
      <div aria-hidden="true" className="relative mx-auto mt-20 max-w-5xl">
        <div className="cta-front">
          <div className="cta-inside" />
          <div data-reveal="close" className="cta-shutter shutter-css">
            <div className="shutter-rail absolute inset-x-0 bottom-0 h-[22px]" />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="street-curb relative -mx-4 sm:-mx-6" />
    </section>
  );
}
