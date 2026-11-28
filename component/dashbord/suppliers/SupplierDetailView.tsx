// component/dashbord/suppliers/SupplierDetailView.tsx
// One supplier: details, what was bought and what is still owed, and the statement (their
// expenses, newest first), with paying a due one right there.
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Loader2, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import ConfirmDialog from '@/component/ConfirmDialog';
import PageHeader from '@/component/PageHeader';
import StatCard from '@/component/StatCard';
import { thClass } from '@/component/table-styles';
import { Button, buttonVariants } from '@/components/ui/button';
import { Link, useRouter } from '@/i18n/navigation';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { can } from '@/lib/auth/permissions';
import { useSession } from '@/lib/auth/session';
import { useDate } from '@/lib/data';
import type { Expense } from '@/lib/mock/expenses';
import { useMoney } from '@/lib/money';
import { useDeleteSupplier, useSupplier, type SupplierDetail, type SupplierExpense } from '@/lib/suppliers/hooks';
import { cn } from '@/lib/utils';
import PayExpenseDialog from '../expenses/PayExpenseDialog';
import { cardClass, Fact, outlineBtn } from '../employees/shared';
import SupplierDialog from './SupplierDialog';

export default function SupplierDetailView({ id }: { id: string }) {
  const user = useSession();
  const t = useTranslations('Suppliers');
  const tErrors = useTranslations('ApiErrors');
  const errorMessage = useApiErrorMessage();
  const query = useSupplier(id);
  if (!can(user.role, 'expenses')) return <p className="text-muted text-sm">{tErrors('FORBIDDEN')}</p>;
  if (query.isPending) {
    return (
      <div className="text-muted flex justify-center py-20">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }
  if (query.isError) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-danger text-sm font-semibold">{errorMessage(query.error)}</p>
        <Link href="/suppliers" className={cn(buttonVariants({ variant: 'outline' }), outlineBtn)}>
          {t('backToList')}
        </Link>
      </div>
    );
  }
  return <Supplier supplier={query.data} canDelete={can(user.role, 'deleteData')} />;
}

/** A statement line as the pay dialog needs it. */
const asExpense = (e: SupplierExpense, supplier: string): Expense => ({
  id: e.id,
  date: e.date,
  title: e.title,
  category: e.category,
  amount: Number(e.amount),
  status: e.status,
  vendor: supplier,
});

function Supplier({ supplier: s, canDelete }: { supplier: SupplierDetail; canDelete: boolean }) {
  const t = useTranslations('Suppliers');
  const tExpenses = useTranslations('Expenses');
  const money = useMoney({ cents: true });
  const date = useDate();
  const router = useRouter();
  const errorMessage = useApiErrorMessage();
  const remove = useDeleteSupplier();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [paying, setPaying] = useState<Expense | null>(null);
  const due = Number(s.due);

  function confirmDelete() {
    setDeleting(false);
    remove.mutate(s.id, {
      onSuccess: () => {
        toast.success(t('deleted', { name: s.name }));
        router.replace('/suppliers');
      },
      onError: (error) => toast.error(errorMessage(error)),
    });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={s.name}
        description={t('detail.subtitle', { count: s.expensesCount })}
        actions={
          <>
            <Link href="/suppliers" className={cn(buttonVariants({ variant: 'outline' }), outlineBtn)}>
              <ArrowLeft className="size-4 rtl:rotate-180" />
              {t('back')}
            </Link>
            <Button type="button" variant="outline" onClick={() => setEditing(true)} className={outlineBtn}>
              <Pencil className="size-4" />
              {t('edit')}
            </Button>
            {canDelete && s.expensesCount === 0 && (
              <Button type="button" variant="outline" onClick={() => setDeleting(true)} className={cn(outlineBtn, 'text-danger')}>
                <Trash2 className="size-4" />
                {t('delete')}
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('detail.billed')} value={money(Number(s.billed))} hint={t('detail.billedHint')} />
        <StatCard label={t('detail.paid')} value={money(Number(s.paid))} hint={t('detail.paidHint')} tone="brand" />
        <StatCard
          label={t('detail.due')}
          value={due > 0 ? money(due) : money(0)}
          hint={due > 0 ? t('detail.dueHint') : t('detail.nothingDue')}
          tone={due > 0 ? 'warning' : 'default'}
        />
        <StatCard label={t('detail.vat')} value={money(Number(s.vat))} hint={t('detail.vatHint')} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* min-w-0: a grid item otherwise grows to its widest content (the table) on a phone. */}
        <section className={cn(cardClass, 'min-w-0 lg:col-span-1')}>
          <h2 className="text-ink text-base font-extrabold">{t('detail.details')}</h2>
          <dl className="divide-line mt-3 divide-y">
            <Fact label={t('dialog.fields.phone')} value={s.phone} dir="ltr" />
            <Fact label={t('dialog.fields.email')} value={s.email} dir="ltr" />
            <Fact label={t('dialog.fields.taxNumber')} value={s.taxNumber} dir="ltr" />
          </dl>
          {s.notes && <p className="text-body bg-canvas/60 rounded-btn mt-3 px-3 py-2 text-xs leading-6 whitespace-pre-line">{s.notes}</p>}
        </section>

        <section className={cn(cardClass, 'min-w-0 p-0 sm:p-0 lg:col-span-2')}>
          <div className="p-5 sm:p-6">
            <h2 className="text-ink text-base font-extrabold">{t('detail.statement')}</h2>
            <p className="text-muted mt-0.5 text-xs">{t('detail.statementHint')}</p>
          </div>
          {s.expenses.length === 0 ? (
            <p className="border-line text-muted border-t px-6 py-10 text-center text-sm">{t('detail.noExpenses')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="bg-canvas/60 border-line border-y">
                  <tr>
                    <th className={thClass}>{t('columns.date')}</th>
                    <th className={thClass}>{t('columns.expense')}</th>
                    <th className={cn(thClass, 'text-end')}>{t('columns.amount')}</th>
                    <th className={thClass}>{t('columns.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-line divide-y">
                  {s.expenses.map((e) => (
                    <tr key={e.id}>
                      <td className="text-ink-2 px-4 py-3 whitespace-nowrap">{date(e.date)}</td>
                      <td className="px-4 py-3">
                        <p className="text-ink font-bold">{e.title}</p>
                        <p className="text-muted mt-0.5 text-[11px]">{tExpenses(`categories.${e.category}`)}</p>
                      </td>
                      <td className="text-ink px-4 py-3 text-end font-bold tabular-nums whitespace-nowrap">
                        {money(Number(e.amount))}
                        {Number(e.vat) > 0 && (
                          <p className="text-muted mt-0.5 text-[11px] font-semibold">{tExpenses('table.vatIncluded', { vat: money(Number(e.vat)) })}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {e.status === 'paid' ? (
                          <span className="bg-brand-soft text-brand-deep rounded-full px-2.5 py-1 text-[11px] font-bold">
                            {e.paidOn ? t('detail.paidOn', { date: date(e.paidOn) }) : tExpenses('status.paid')}
                          </span>
                        ) : (
                          <>
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                              {e.dueDate ? tExpenses('status.due', { date: date(e.dueDate) }) : tExpenses('status.unpaid')}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPaying(asExpense(e, s.name))}
                              className="text-brand hover:bg-brand-soft ms-1.5 rounded-md px-2 py-1 text-[11px] font-bold"
                            >
                              {tExpenses('table.pay')}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <SupplierDialog open={editing} supplier={s} onClose={() => setEditing(false)} />
      <PayExpenseDialog expense={paying} onClose={() => setPaying(null)} />
      <ConfirmDialog
        open={deleting}
        title={t('deleteDialog.title')}
        description={t('deleteDialog.description', { name: s.name })}
        cancelLabel={t('deleteDialog.cancel')}
        confirmLabel={t('deleteDialog.confirm')}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}
