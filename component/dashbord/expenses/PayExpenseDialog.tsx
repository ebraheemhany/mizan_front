// component/dashbord/expenses/PayExpenseDialog.tsx
// Paying an expense that was saved as due (owed to its supplier): where the money came from.
'use client';

import { useState } from 'react';
import { HandCoins, Loader2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogFooterBar,
  dialogHeaderBar,
  dialogHeading,
  dialogIconTile,
  dialogPopup,
  dialogTitle,
} from '@/component/dialog-chrome';
import { ChipGroup } from '@/component/form-parts';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { usePayExpense } from '@/lib/expenses/hooks';
import type { Expense, ExpenseSource } from '@/lib/mock/expenses';
import { useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

const SOURCES: ExpenseSource[] = ['cash', 'bank', 'card'];

export default function PayExpenseDialog({ expense, onClose }: { expense: Expense | null; onClose: () => void }) {
  const t = useTranslations('Expenses.pay');
  const tSources = useTranslations('Expenses.sources');
  const money = useMoney();
  const errorMessage = useApiErrorMessage();
  const pay = usePayExpense();
  const [source, setSource] = useState<ExpenseSource>('cash');

  async function confirm() {
    if (!expense) return;
    try {
      await pay.mutateAsync({ id: expense.id, paidFrom: source });
      toast.success(t('done', { title: expense.title }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <Dialog open={expense !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className={cn(dialogPopup, 'sm:max-w-md')}>
        <div className={dialogHeaderBar()}>
          <span className={dialogIconTile()}>
            <HandCoins className="size-5" />
          </span>
          <DialogHeader className={dialogHeading}>
            <DialogTitle className={dialogTitle}>{t('title')}</DialogTitle>
            <DialogDescription className="text-muted text-xs leading-5">
              {expense ? t('description', { title: expense.title, amount: money(expense.amount), supplier: expense.vendor ?? '—' }) : ''}
            </DialogDescription>
          </DialogHeader>
          <button type="button" onClick={onClose} aria-label={t('close')} className={dialogClose}>
            <X className="size-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <p id="pay-expense-source" className="text-ink mb-2 text-sm font-bold">
            {t('from')}
          </p>
          <ChipGroup
            labelId="pay-expense-source"
            value={source}
            onChange={setSource}
            className="grid-cols-3"
            options={SOURCES.map((s) => ({ value: s, label: tSources(s) }))}
          />
          <p className="text-muted mt-3 text-[11px] leading-5">{t('hint')}</p>
        </div>

        <DialogFooter className={dialogFooterBar}>
          <Button type="button" variant="outline" onClick={onClose} className={dialogCancelButton}>
            {t('cancel')}
          </Button>
          <Button
            type="button"
            onClick={() => void confirm()}
            disabled={pay.isPending}
            className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}
          >
            {pay.isPending && <Loader2 className="size-4 animate-spin" />}
            {t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
