// app/[locale]/not-found.tsx
// "Page not found", in the shopfront's language: the shutter is down and locked, with the
// error number on an enamel plate. Links to the home page and to the dashboard (which asks
// for a login when there is no session).
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import LogoMark from '@/component/LogoMark';
import Padlock from '@/component/landing/Padlock';

export default async function NotFound() {
  const t = await getTranslations('NotFound');
  const brand = (await getTranslations('Footer'))('brandName');

  return (
    <main className="bg-canvas flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-10 flex items-center gap-3">
        <LogoMark className="size-10" />
        <span className="font-display text-ink text-3xl leading-none">{brand}</span>
      </Link>

      <div
        aria-hidden="true"
        className="shutter-css relative h-56 w-full max-w-xl overflow-hidden rounded-[14px] shadow-[0_30px_60px_-30px_rgb(14_24_48/0.55)] sm:h-64"
      >
        <div className="absolute inset-x-0 top-[38%] flex -translate-y-1/2 justify-center">
          <span className="enamel enamel--sign font-display px-9 py-2 text-[clamp(40px,8vw,60px)] leading-tight">
            {t('code')}
          </span>
        </div>
        <div className="shutter-rail absolute inset-x-0 bottom-0 h-[30px]" />
        <Padlock
          open={false}
          className="absolute bottom-[-6px] left-1/2 w-8 -translate-x-1/2 drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]"
        />
      </div>

      <h1 className="font-display text-ink mt-10 text-center text-[clamp(28px,4vw,40px)] leading-[1.4]">
        {t('title')}
      </h1>
      <p className="text-body mt-3 max-w-md text-center text-base leading-8">{t('text')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-sign px-6 py-3 text-base">
          {t('home')}
        </Link>
        <Link href="/dashboard" className="btn-enamel px-6 py-3 text-base">
          {t('dashboard')}
        </Link>
      </div>
    </main>
  );
}
