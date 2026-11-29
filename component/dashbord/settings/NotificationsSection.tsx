// component/dashbord/settings/NotificationsSection.tsx
'use client';

import { useTranslations } from 'next-intl';

import CalendarLinkField from './CalendarLinkField';
import SwitchField from './SwitchField';

const card = 'rounded-card border-line bg-surface border p-5 shadow-sm sm:p-6';

const NOTIFICATIONS = [
  'customerReminders',
  'overdueInvoice',
  'newPayment',
  'taskReminder',
  'weeklyDigest',
] as const;

// The payment gateway has its own section now (CollectSection: Paymob + transfer details).
// E-invoicing (ETA) has its own section now (EtaSection). The calendar is a real link now
// (CalendarLinkField), each user's own; WhatsApp needs no setup (below).

export default function NotificationsSection() {
  const t = useTranslations('Settings');

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section
        id="settings-notifications"
        className={`${card} scroll-mt-24`}
      >
        <h2 className="text-ink text-sm font-extrabold">
          {t('notifications.title')}
        </h2>
        <div className="mt-5 space-y-5">
          {NOTIFICATIONS.map((key) => (
            <SwitchField
              key={key}
              name={`notifications.${key}`}
              label={t(`notifications.items.${key}.label`)}
              hint={t(`notifications.items.${key}.hint`)}
            />
          ))}
        </div>
        <p className="text-muted mt-5 text-[11px] leading-5">{t('notifications.note')}</p>
      </section>

      {/* id للتاب: التكاملات */}
      <section id="settings-integrations" className={`${card} scroll-mt-24`}>
        <h2 className="text-ink text-sm font-extrabold">
          {t('integrations.title')}
        </h2>
        <div className="mt-5 space-y-5">
          {/* WhatsApp works with no setup: the company's own WhatsApp opens with the message ready. */}
          <div>
            <p className="text-ink text-xs font-bold">{t('integrations.items.whatsapp.label')}</p>
            <p className="text-muted mt-0.5 flex flex-wrap items-center gap-2 text-[11px] leading-5">
              <span className="bg-brand-soft text-brand-deep rounded-full px-2 py-0.5 text-[10px] font-bold">
                {t('integrations.ready')}
              </span>
              {t('integrations.items.whatsapp.hint')}
            </p>
          </div>
          <CalendarLinkField />
        </div>
      </section>
    </div>
  );
}
