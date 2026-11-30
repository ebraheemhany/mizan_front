// component/RegisterShowcase.tsx
// Sign-up side panel: the shutter, a plate with the promise, and the three steps numbered on
// the oval enamel plates buildings carry by the door.
import { useLocale, useTranslations } from 'next-intl';
import AuthShutter from './landing/AuthShutter';

const STEPS = ['s1', 's2', 's3'] as const;

export default function RegisterShowcase() {
  const t = useTranslations('Auth.registerShowcase');
  const locale = useLocale();
  const digits = (n: number) => n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US');

  return (
    <AuthShutter>
      <div className="enamel max-w-lg px-8 py-8">
        <span aria-hidden="true" className="rivet start-3 top-3" />
        <span aria-hidden="true" className="rivet end-3 top-3" />
        <span aria-hidden="true" className="rivet start-3 bottom-3" />
        <span aria-hidden="true" className="rivet end-3 bottom-3" />
        <h2 className="font-display text-[clamp(26px,2.4vw,34px)] leading-[1.45] text-balance text-white">
          {t('title')}
        </h2>
        <p className="text-brand-mint mt-3 text-[15px] leading-8">{t('subtitle')}</p>
      </div>

      <ol className="mt-auto space-y-4 pt-10">
        {STEPS.map((key, i) => (
          <li key={key} className="enamel enamel--white enamel--tight text-ink flex items-center gap-4 px-5 py-4">
            <span className="enamel enamel--tight flex h-12 w-16 shrink-0 items-center justify-center rounded-[50%] before:rounded-[50%]">
              <span className="font-display text-2xl leading-none">{digits(i + 1)}</span>
            </span>
            <div className="min-w-0">
              <p className="text-base leading-6 font-bold">{t(`steps.${key}.title`)}</p>
              <p className="text-muted mt-0.5 text-sm leading-6">{t(`steps.${key}.description`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </AuthShutter>
  );
}
