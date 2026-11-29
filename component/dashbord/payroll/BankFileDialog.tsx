// component/dashbord/payroll/BankFileDialog.tsx
// The month's salary transfer file for the bank: an Excel sheet of the employees paid by bank
// (name, national ID, bank, account / IBAN, net), to upload to the company's online banking
// so the bank pays everyone at once. Mizan records the payment when "Pay" is pressed after.
'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, FileSpreadsheet, Info, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogDescription,
  dialogFooterBar,
  dialogHeaderBar,
  dialogHeading,
  dialogIconTile,
  dialogPopupPinned,
  dialogScrollBody,
  dialogTitle,
} from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useSession } from '@/lib/auth/session';
import { saveFile } from '@/lib/files';
import { num, type EmployeeRow, type PayrollItem, type PayrollRun } from '@/lib/payroll/hooks';
import { queryKeys } from '@/lib/query/keys';
import { cn } from '@/lib/utils';
import { buildXlsx } from '@/lib/xlsx';
import { useMonthLabel, usePayMoney } from '../employees/shared';

/** Who goes in the file: paid by bank, something to pay, and an account to pay into. */
export function bankFileRows(run: PayrollRun) {
  const byBank = run.items.filter((item) => item.payAccount === 'bank' && num(item.net) > 0);
  const ready = byBank.filter((item) => item.employee.bankAccount?.trim());
  const missing = byBank.filter((item) => !item.employee.bankAccount?.trim());
  const others = run.items.filter((item) => item.payAccount !== 'bank' && num(item.net) > 0);
  return { ready, missing, others };
}

export default function BankFileDialog({ open, onClose, run }: { open: boolean; onClose: () => void; run: PayrollRun }) {
  const t = useTranslations('Payroll.bankFile');
  const user = useSession();
  const money = usePayMoney();
  const monthLabel = useMonthLabel();
  const errorMessage = useApiErrorMessage();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  const { ready, missing, others } = useMemo(() => bankFileRows(run), [run]);
  const total = ready.reduce((sum, item) => sum + num(item.net), 0);
  const label = monthLabel(run.month);

  async function download() {
    setSaving(true);
    try {
      // National IDs live on the employees (the month's lines don't carry them).
      const params = { status: 'all' as const };
      const employees = await queryClient.fetchQuery({
        queryKey: queryKeys.employees.list(params),
        queryFn: () => api<{ items: EmployeeRow[] }>('/api/employees?status=all'),
        staleTime: 60_000,
      });
      const nationalId = new Map(employees.items.map((e) => [e.id, e.nationalId]));

      const row = (item: PayrollItem, index: number) => [
        index + 1,
        item.employee.ref,
        item.name,
        { value: nationalId.get(item.employee.id) ?? '', as: 'text' as const },
        item.employee.bankName ?? '',
        { value: item.employee.bankAccount?.replace(/\s+/g, '') ?? '', as: 'text' as const },
        { value: num(item.net), as: 'money' as const },
        user.company.currency,
        t('reference', { month: label }),
      ];
      const blob = buildXlsx({
        name: t('sheet', { month: label }),
        rightToLeft: true,
        widths: [6, 12, 28, 18, 22, 32, 14, 8, 24],
        rows: [
          [
            t('columns.serial'),
            t('columns.number'),
            t('columns.name'),
            t('columns.nationalId'),
            t('columns.bank'),
            t('columns.account'),
            t('columns.amount'),
            t('columns.currency'),
            t('columns.reference'),
          ],
          ...ready.map(row),
          [null, null, { value: t('total'), bold: true }, null, null, null, { value: total, as: 'money', bold: true }, null, null],
        ],
      });
      const saved = await saveFile(blob, `mizan-salaries-${run.month}.xlsx`);
      if (saved !== false) toast.success(t('downloaded'));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent showCloseButton={false} className={cn(dialogPopupPinned, 'sm:max-w-lg')}>
        <div className={dialogHeaderBar()}>
          <span className={dialogIconTile()}>
            <FileSpreadsheet className="size-5" />
          </span>
          <DialogHeader className={dialogHeading}>
            <DialogTitle className={dialogTitle}>{t('title', { month: label })}</DialogTitle>
            <DialogDescription className={dialogDescription}>{t('description')}</DialogDescription>
          </DialogHeader>
          <button type="button" onClick={onClose} aria-label={t('close')} className={dialogClose}>
            <X className="size-4" />
          </button>
        </div>

        <div className={cn(dialogScrollBody, 'space-y-4 px-6 py-5')}>
          {ready.length > 0 ? (
            <div className="border-line bg-canvas/70 flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
              <span className="text-ink-2 text-sm font-semibold">{t('summary', { count: ready.length })}</span>
              <span className="text-brand-deep text-base font-extrabold tabular-nums">{money(total)}</span>
            </div>
          ) : (
            <p className="text-muted bg-canvas/70 rounded-xl px-4 py-4 text-center text-sm">{t('none')}</p>
          )}

          {missing.length > 0 && (
            <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <AlertTriangle className="size-4 shrink-0" />
                {t('missingTitle', { count: missing.length })}
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {missing.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/employees/${item.employee.id}`}
                      className="inline-flex rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs leading-5 text-amber-900/80">{t('missingHint')}</p>
            </div>
          )}

          {others.length > 0 && <p className="text-muted text-xs leading-5">{t('others', { count: others.length })}</p>}

          <p className="text-ink-2 bg-brand-soft/50 flex items-start gap-2 rounded-xl px-4 py-3 text-xs leading-5">
            <Info className="text-brand mt-0.5 size-4 shrink-0" />
            {run.status === 'paid' ? t('afterPaid') : t('after')}
          </p>
        </div>

        <DialogFooter className={dialogFooterBar}>
          <Button type="button" variant="outline" onClick={onClose} className={dialogCancelButton}>
            {t('close')}
          </Button>
          <Button
            type="button"
            onClick={download}
            disabled={saving || ready.length === 0}
            className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <FileSpreadsheet className="size-4" />}
            {t('download')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
