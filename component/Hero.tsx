// component/Hero.tsx
// The landing hero: the shop's dark shutter with the headline painted on it like the shop's
// own lettering (following the slats, a little wobbly and worn), the two buttons and the note
// under it, the shop's name painted beside them; scrolling rolls the shutter up into the shop
// (component/landing/ShutterHero.tsx).
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { rtlLocales } from '@/i18n/routing';
import ForVisitor from './ForVisitor';
import HeroTitle from './landing/HeroTitle';
import ShutterHero from './landing/ShutterHero';

function HeroCta({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="btn-sign group px-4 py-3 text-[15px] sm:px-6 sm:py-3.5 sm:text-base">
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

  // The headline and its text painted straight onto the shutter (real text: the paint look,
  // the ribs and the wobble are CSS, see .hero-painted), then the buttons and the note.
  const copy = (
    <>
      {/* The painter's brush: a slow wobble across the slats, and rough edges */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="paint-wobble" x="-3%" y="-10%" width="106%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.045" numOctaves="2" seed="7" result="wave" />
          <feDisplacementMap in="SourceGraphic" in2="wave" scale="6" xChannelSelector="R" yChannelSelector="G" result="waved" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="grain" />
          <feDisplacementMap in="waved" in2="grain" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="paint-wobble-fine" x="-2%" y="-10%" width="104%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.045" numOctaves="2" seed="7" result="wave" />
          <feDisplacementMap in="SourceGraphic" in2="wave" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div className="hero-painted">
        <HeroTitle text={t('title')} className="hero-title paint-worn" />
        <p className="hero-lead">{t('description')}</p>
      </div>
      {/* Not painted: the buttons and the note ride up with the shutter and fade at the coil. */}
      <div className="hero-actions">
        <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-7 sm:gap-3">
          {/* Signed in: straight to the dashboard instead of signing up. */}
          <ForVisitor
            guest={<HeroCta href="/register" label={t('primaryCta')} />}
            member={<HeroCta href="/dashboard" label={t('memberCta')} />}
          />
          {/* Scrolls to the dashboard inside the shop (ShutterHero opens the shutter on the way). */}
          <a
            href="#dashboard"
            data-peek=""
            className="btn-ghost px-4 py-3 text-[15px] sm:px-5 sm:py-3.5 sm:text-base"
          >
            {t('secondaryCta')}
            <ChevronDown aria-hidden="true" className="size-4" />
          </a>
        </div>
        <p className="hero-note">{t('note')}</p>
      </div>
    </>
  );

  return (
    <ShutterHero
      word={th('logo')}
      line={t('paintedLine')}
      rtl={rtlLocales.includes(locale)}
      hint={t('scrollHint')}
      copy={copy}
      interiorTitle={t('interiorTitle')}
      interiorText={t('interiorText')}
      openSign={t('openSign')}
    />
  );
}
