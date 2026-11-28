// component/dashbord/LowStockCard.tsx
// Products at or under their alert level (the emptiest first); nothing when none are.
'use client';

import { PackageX } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useDashboard } from '@/lib/payments/hooks';
import { cn } from '@/lib/utils';

export default function LowStockCard() {
  const t = useTranslations('Dashboard.lowStock');
  const format = useFormatter();
  const { data } = useDashboard();
  const low = data?.lowStock;
  if (!low || low.count === 0) return null;
  const num = (v: number) => format.number(v, { maximumFractionDigits: 3, numberingSystem: 'latn' });

  return (
    <section className="rounded-card border-line bg-surface border p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>
        <Link href="/products?stock=low" className="text-brand-deep shrink-0 text-xs font-bold hover:underline">
          {t('all', { count: low.count })}
        </Link>
      </div>
      <ul className="mt-3 space-y-1">
        {low.items.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl p-2">
            <span
              className={cn(
                'flex size-[38px] shrink-0 items-center justify-center rounded-lg',
                p.stock <= 0 ? 'bg-danger-soft text-danger' : 'bg-amber-100 text-amber-800',
              )}
            >
              <PackageX className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-ink block truncate text-sm font-bold">{p.name}</span>
              <span className="text-muted block text-xs">
                <span dir="ltr">{p.code}</span> · {t('alertAt', { count: num(p.lowStockAt) })}
              </span>
            </span>
            <span className={cn('shrink-0 text-xs font-bold tabular-nums', p.stock <= 0 ? 'text-danger' : 'text-amber-700')}>
              {p.stock <= 0 ? t('out', { count: num(p.stock) }) : t('left', { count: num(p.stock) })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
