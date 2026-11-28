// component/dashbord/suppliers/SuppliersView.tsx
// Suppliers: who the company buys from, what it bought from each, and what it still owes.
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2, Plus, Search } from 'lucide-react';

import PageHeader from '@/component/PageHeader';
import StatCard from '@/component/StatCard';
import { thClass } from '@/component/table-styles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link, useRouter } from '@/i18n/navigation';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { can } from '@/lib/auth/permissions';
import { useSession } from '@/lib/auth/session';
import { useDate } from '@/lib/data';
import { useMoney } from '@/lib/money';
import { useSuppliers } from '@/lib/suppliers/hooks';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { cn } from '@/lib/utils';
import { primaryBtn } from '../employees/shared';
import SupplierDialog from './SupplierDialog';

export default function SuppliersView() {
  const user = useSession();
  const tErrors = useTranslations('ApiErrors');
  if (!can(user.role, 'expenses')) return <p className="text-muted text-sm">{tErrors('FORBIDDEN')}</p>;
  return <Suppliers />;
}

function Suppliers() {
  const t = useTranslations('Suppliers');
  const money = useMoney({ cents: true });
  const date = useDate();
  const router = useRouter();
  const errorMessage = useApiErrorMessage();
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const list = useSuppliers(q);
  const [adding, setAdding] = useState(false);
  const data = list.data;
  const owed = Number(data?.totals.due ?? 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button type="button" onClick={() => setAdding(true)} className={primaryBtn}>
            <Plus className="size-4" />
            {t('add')}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t('stats.count')} value={data ? data.totals.count : '—'} hint={t('stats.countHint')} />
        <StatCard
          label={t('stats.due')}
          value={data ? money(owed) : '—'}
          hint={data ? t('stats.dueHint', { count: data.totals.owedTo }) : ''}
          tone={owed > 0 ? 'warning' : 'default'}
        />
        <StatCard label={t('stats.how')} value={<span className="text-base">{t('stats.howValue')}</span>} hint={t('stats.howHint')} />
      </div>

      <div className="rounded-card border-line bg-surface overflow-hidden border shadow-sm">
        <div className="p-4">
          <div className="relative">
            <Search className="text-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search')}
              aria-label={t('search')}
              className="rounded-btn border-line-strong bg-surface h-10 ps-9 text-sm"
            />
          </div>
        </div>

        {list.isPending ? (
          <div className="border-line text-muted flex justify-center border-t py-14">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : list.isError ? (
          <p className="border-line text-danger border-t px-4 py-14 text-center text-sm font-semibold">{errorMessage(list.error)}</p>
        ) : data!.items.length === 0 ? (
          <div className="border-line border-t px-4 py-14 text-center">
            <p className="text-muted text-sm">{q ? t('noMatch') : t('empty')}</p>
            {!q && (
              <Button type="button" onClick={() => setAdding(true)} className={cn(primaryBtn, 'mt-4')}>
                <Plus className="size-4" />
                {t('addFirst')}
              </Button>
            )}
          </div>
        ) : (
          <div className={cn('overflow-x-auto', list.isPlaceholderData && 'opacity-60 transition-opacity')}>
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-canvas/60 border-line border-y">
                <tr>
                  <th className={thClass}>{t('columns.supplier')}</th>
                  <th className={cn(thClass, 'text-end')}>{t('columns.expenses')}</th>
                  <th className={cn(thClass, 'text-end')}>{t('columns.billed')}</th>
                  <th className={cn(thClass, 'text-end')}>{t('columns.due')}</th>
                  <th className={thClass}>{t('columns.last')}</th>
                </tr>
              </thead>
              <tbody className="divide-line divide-y">
                {data!.items.map((s) => {
                  const due = Number(s.due);
                  return (
                    <tr
                      key={s.id}
                      onClick={() => router.push(`/suppliers/${s.id}`)}
                      className="hover:bg-canvas/60 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Link href={`/suppliers/${s.id}`} onClick={(e) => e.stopPropagation()} className="text-ink font-bold hover:underline">
                          {s.name}
                        </Link>
                        {s.phone && (
                          <p className="text-muted mt-0.5 text-xs" dir="ltr">
                            {s.phone}
                          </p>
                        )}
                      </td>
                      <td className="text-ink-2 px-4 py-3 text-end tabular-nums">{s.expensesCount}</td>
                      <td className="text-ink px-4 py-3 text-end font-bold tabular-nums whitespace-nowrap">{money(Number(s.billed))}</td>
                      <td className={cn('px-4 py-3 text-end tabular-nums whitespace-nowrap', due > 0 ? 'font-bold text-amber-700' : 'text-muted')}>
                        {due > 0 ? money(due) : '—'}
                      </td>
                      <td className="text-ink-2 px-4 py-3 whitespace-nowrap">{s.lastExpenseDate ? date(s.lastExpenseDate) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SupplierDialog open={adding} onClose={() => setAdding(false)} onSaved={(s) => router.push(`/suppliers/${s.id}`)} />
    </div>
  );
}
