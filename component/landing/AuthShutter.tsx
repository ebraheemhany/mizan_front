// component/landing/AuthShutter.tsx
// The side panel of the sign-in and sign-up pages: the shop's shutter (flat CSS here), the
// name painted across it, and whatever plates the page bolts on.
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

export default function AuthShutter({ children }: { children: ReactNode }) {
  const t = useTranslations('Header');

  return (
    // theme-light: the shutter and its enamel plates keep their painted colours in dark mode.
    <aside className="shutter-css theme-light relative isolate hidden flex-col overflow-hidden px-10 pt-7 pb-14 lg:flex xl:px-12">
      <div aria-hidden="true" className="paint-worn">
        <span className="font-display block text-[clamp(64px,min(7vw,11vh),120px)] leading-[1.15] text-[#1f47a3]">
          {t('logo')}
        </span>
        <svg className="-mt-3 h-5 w-64" viewBox="0 0 400 34" preserveAspectRatio="none">
          <path d="M4 22C120 6 260 18 396 8l-6 14C270 30 130 26 10 32z" fill="#f2b826" />
        </svg>
      </div>
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
      <div aria-hidden="true" className="shutter-rail absolute inset-x-0 bottom-0 h-[30px]" />
    </aside>
  );
}
