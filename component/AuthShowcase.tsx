// component/AuthShowcase.tsx
// Sign-in side panel: the shutter with a plate bolted on, and the morning's news hanging
// from it on small enamel plates.
import { Bell, Check, Kanban } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import AuthShutter from './landing/AuthShutter';

export default function AuthShowcase() {
  const t = useTranslations('Auth.showcase');
  const format = useFormatter();

  const notes = [
    {
      key: 'paid',
      icon: <Check className="size-5" />,
      tone: 'bg-success-soft text-success',
      amount: `${format.number(12400, { numberingSystem: 'latn' })} ${t('currency')}`,
    },
    { key: 'deal', icon: <Kanban className="size-5" />, tone: 'bg-brand-soft text-brand' },
    { key: 'reminder', icon: <Bell className="size-5" />, tone: 'bg-amber-100 text-amber-800' },
  ];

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

      <ul className="mt-auto space-y-4 pt-10">
        {notes.map((note, i) => (
          <li
            key={note.key}
            className="sway relative"
            style={{ animationDelay: `${-i * 2.3}s`, animationDuration: `${6 + i}s` }}
          >
            <div className="enamel enamel--white enamel--tight text-ink flex items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${note.tone}`}>
                  {note.icon}
                </span>
                <div>
                  <p className="text-sm font-bold">{t(`${note.key}.title`)}</p>
                  <p className="text-muted text-xs">{t(`${note.key}.subtitle`)}</p>
                </div>
              </div>
              {note.amount && (
                <p className="text-success text-sm font-extrabold tabular-nums">{note.amount}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </AuthShutter>
  );
}
