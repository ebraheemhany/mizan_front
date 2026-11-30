// component/Hero.tsx
// The landing hero: the shop's shutter with the enamel plate (headline + button) bolted to
// it; scrolling rolls the shutter up into the shop (component/landing/ShutterHero.tsx).
import { ArrowLeft } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { rtlLocales } from '@/i18n/routing';
import ForVisitor from './ForVisitor';
import PlateWear from './landing/PlateWear';
import ShutterHero from './landing/ShutterHero';

function HeroCta({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="btn-sign group px-5 py-3 text-[15px]">
      {label}
      <ArrowLeft
        aria-hidden
        className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none ltr:rotate-180 ltr:group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export default function Hero() {
  const t = useTranslations('Hero');
  const th = useTranslations('Header');
  const locale = useLocale();

  const plate = (
    <div className="enamel enamel--aged px-6 pt-6 pb-5 text-center sm:px-8 sm:pt-7 sm:pb-6">
      <PlateWear />
      <span aria-hidden="true" className="rivet start-3 top-3" />
      <span aria-hidden="true" className="rivet end-3 top-3" />
      <span aria-hidden="true" className="rivet start-3 bottom-3" />
      <span aria-hidden="true" className="rivet end-3 bottom-3" />

      <h1
        id="hero-title"
        className="font-display text-[clamp(22px,2.05vw,29px)] leading-[1.45] text-balance text-white"
      >
        {t('title')}
      </h1>
      <p className="text-brand-mint mx-auto mt-2.5 max-w-[46ch] text-sm leading-7 text-pretty">
        {t('description')}
      </p>
      <div className="mt-4 flex flex-col items-center gap-2">
        {/* Signed in: straight to the dashboard instead of signing up. */}
        <ForVisitor
          guest={<HeroCta href="/register" label={t('primaryCta')} />}
          member={<HeroCta href="/dashboard" label={t('memberCta')} />}
        />
        <p className="text-brand-mint text-xs leading-6">{t('note')}</p>
      </div>
    </div>
  );

  return (
    <ShutterHero
      word={th('logo')}
      line={t('paintedLine')}
      rtl={rtlLocales.includes(locale)}
      hint={t('scrollHint')}
      plate={plate}
      interiorTitle={t('interiorTitle')}
      interiorText={t('interiorText')}
      openSign={t('openSign')}
    />
  );
}
