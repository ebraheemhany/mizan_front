// component/admin/StorageCard.tsx
// How full the database is. On Railway's free plan its disk is small, and uploaded files
// live in it: when it's full, everything stops. The server also emails at 70% and 90%.
'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { HardDrive } from 'lucide-react';
import { useStorage } from '@/lib/admin/hooks';
import { cn } from '@/lib/utils';

export default function StorageCard() {
  const t = useTranslations('Admin.storage');
  const format = useFormatter();
  const storage = useStorage();
  if (storage.isError || !storage.data) return null;
  const { usedBytes, limitBytes, percent, tables } = storage.data;
  const mb = (bytes: number) => `${format.number(bytes / 1024 / 1024, { maximumFractionDigits: 1, numberingSystem: 'latn' })} MB`;
  const tone = percent >= 90 ? 'bg-danger' : percent >= 70 ? 'bg-amber-500' : 'bg-brand';

  return (
    <section className="rounded-card border-line bg-surface border p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="bg-brand-soft text-brand flex size-10 shrink-0 items-center justify-center rounded-xl">
          <HardDrive className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>
          <p className="text-muted mt-0.5 text-xs leading-5">{t('description')}</p>
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between text-sm font-bold">
        <span className="text-ink tabular-nums">{t('used', { used: mb(usedBytes), limit: mb(limitBytes) })}</span>
        <span className={cn('tabular-nums', percent >= 90 ? 'text-danger' : percent >= 70 ? 'text-amber-700' : 'text-muted')}>{percent}%</span>
      </div>
      <div className="bg-canvas mt-2 h-2 overflow-hidden rounded-full" role="presentation">
        <div className={cn('h-full rounded-full', tone)} style={{ width: `${Math.min(100, Math.max(1, percent))}%` }} />
      </div>
      {tables.length > 0 && (
        <ul className="text-muted mt-3 space-y-1 text-[11px]">
          {tables.map((table) => (
            <li key={table.name} className="flex justify-between gap-2">
              <span dir="ltr">{table.name}</span>
              <span className="tabular-nums">{mb(table.bytes)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
