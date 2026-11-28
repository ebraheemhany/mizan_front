// component/dashbord/invoices/CreditNoteDialog.tsx
// A credit note on an issued invoice: items returned (quantities from its lines) or an amount
// taken off (a discount after the fact, a correction). It lowers what the customer owes; what
// they had already paid beyond that is refunded, from the account picked here.
'use client';

import { useState } from 'react';
import { Loader2, Undo2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import DateField from '@/component/DateField';
import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogFooterBar,
  dialogHeaderBar,
  dialogHeading,
  dialogIconTile,
  dialogPopupPinned,
  dialogScrollBody,
  dialogTitle,
} from '@/component/dialog-chrome';
import { ChipGroup } from '@/component/form-parts';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useCreateCreditNote, type NewCreditNote } from '@/lib/invoices/hooks';
import { toIso } from '@/lib/iso-date';
import type { CreditNoteReason, InvoiceDetail } from '@/lib/mock/invoice-details';
import { useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { calcTotals } from '@/lib/validations/invoice';

const REASONS: CreditNoteReason[] = ['return', 'discount', 'correction', 'other'];
type RefundAccount = NonNullable<NewCreditNote['refundAccount']>;
const ACCOUNTS: RefundAccount[] = ['cashbox', 'bank', 'wallet'];
const field = 'rounded-btn border-line-strong bg-surface h-10 text-sm';
const label = 'text-ink mb-2 block text-sm font-bold';

/**
 * Per invoice line, how much can still be returned: a catalog product's earlier returns (on
 * any line of it) come off its lines in order; a free-text line can come back in full.
 */
function returnableOf(invoice: InvoiceDetail) {
  const returned = new Map<string, number>();
  for (const note of invoice.creditNotes) {
    if (note.reason !== 'return') continue;
    for (const l of note.lines) if (l.productId) returned.set(l.productId, (returned.get(l.productId) ?? 0) + l.quantity);
  }
  return invoice.lines.map((line) => {
    if (!line.productId) return line.quantity;
    const back = returned.get(line.productId) ?? 0;
    const taken = Math.min(back, line.quantity);
    returned.set(line.productId, back - taken);
    return Math.round((line.quantity - taken) * 1000) / 1000;
  });
}

/** "1,250" → 1250; anything else → 0. */
const num = (v: string) => {
  const n = Number(v.replace(/,/g, '').trim());
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export default function CreditNoteDialog({
  open,
  onOpenChange,
  invoice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: InvoiceDetail;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && <CreditNoteForm invoice={invoice} onClose={() => onOpenChange(false)} />}
    </Dialog>
  );
}

function CreditNoteForm({ invoice, onClose }: { invoice: InvoiceDetail; onClose: () => void }) {
  const t = useTranslations('InvoiceDetail.creditNote');
  const money = useMoney({ cents: true });
  const errorMessage = useApiErrorMessage();
  const create = useCreateCreditNote();

  const [reason, setReason] = useState<CreditNoteReason>('return');
  const [date, setDate] = useState(() => toIso(new Date()));
  // Returned quantity per invoice line (by index); a discount is one amount before VAT.
  const [quantities, setQuantities] = useState<string[]>(() => invoice.lines.map(() => ''));
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [account, setAccount] = useState<RefundAccount>('cashbox');
  const [error, setError] = useState<string | null>(null);

  const returning = reason === 'return';
  // What can still come back of each line: for a catalog product, what the invoice sold of it
  // less what earlier returns took back (spread over its lines in order).
  const returnable = returnableOf(invoice);
  const lines = returning
    ? invoice.lines
        .map((line, i) => ({
          description: line.title,
          quantity: Math.min(num(quantities[i] ?? ''), returnable[i] ?? line.quantity),
          unitPrice: line.unitPrice,
          productId: line.productId,
        }))
        .filter((l) => l.quantity > 0)
        .map((l) => ({
          description: l.description,
          quantity: String(l.quantity),
          unitPrice: l.unitPrice.toFixed(2),
          ...(l.productId ? { productId: l.productId } : {}),
        }))
    : num(amount) > 0
      ? [{ description: note.trim() || t(`reasons.${reason}`), quantity: '1', unitPrice: num(amount).toFixed(2) }]
      : [];
  const totals = calcTotals(lines, invoice.vatRate);
  // What's left to take back, and what the customer still owes (past that they paid it: refunded).
  const creditable = Math.round((invoice.total - invoice.credited) * 100) / 100;
  const refund = Math.max(0, Math.round((totals.total - invoice.remaining) * 100) / 100);
  const tooMuch = totals.total > creditable;
  // More back than was sold on a line.
  const overSold = returning && invoice.lines.some((line, i) => num(quantities[i] ?? '') > (returnable[i] ?? line.quantity));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (overSold) return setError(t('errors.overSold'));
    if (lines.length === 0) return setError(t(returning ? 'errors.pickQuantity' : 'errors.amount'));
    if (tooMuch) return setError(t('errors.tooMuch', { amount: money(creditable) }));
    try {
      const res = await create.mutateAsync({
        ref: invoice.id,
        body: {
          date,
          reason,
          ...(note.trim() ? { note: note.trim() } : {}),
          lines,
          ...(refund > 0 ? { refundAccount: account } : {}),
        },
      });
      const number = res.invoice.creditNotes?.[0]?.number ?? '';
      toast.success(t('done', { number }));
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <DialogContent showCloseButton={false} className={cn(dialogPopupPinned, 'sm:max-w-2xl')}>
      <div className={dialogHeaderBar()}>
        <span className={dialogIconTile()}>
          <Undo2 className="size-5" />
        </span>
        <DialogHeader className={dialogHeading}>
          <DialogTitle className={dialogTitle}>{t('title', { number: invoice.displayNumber ?? '' })}</DialogTitle>
          <DialogDescription className="text-muted text-xs leading-5">{t('description')}</DialogDescription>
        </DialogHeader>
        <button type="button" onClick={onClose} aria-label={t('close')} className={dialogClose}>
          <X className="size-4" />
        </button>
      </div>

      <form onSubmit={(e) => void submit(e)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className={cn(dialogScrollBody, 'space-y-5 px-6 py-5')}>
          <div>
            <p id="cn-reason" className={label}>
              {t('reason')}
            </p>
            <ChipGroup
              labelId="cn-reason"
              value={reason}
              onChange={(v) => {
                setReason(v);
                setError(null);
              }}
              className="grid-cols-2 sm:grid-cols-4"
              options={REASONS.map((r) => ({ value: r, label: t(`reasons.${r}`) }))}
            />
          </div>

          {returning ? (
            <div>
              <p className={label}>{t('lines')}</p>
              <div className="border-line rounded-btn overflow-hidden border">
                <table className="w-full text-sm">
                  <thead className="bg-canvas/60 text-muted text-xs">
                    <tr>
                      <th className="px-3 py-2 text-start font-bold">{t('columns.item')}</th>
                      <th className="px-3 py-2 text-end font-bold">{t('columns.sold')}</th>
                      <th className="hidden px-3 py-2 text-end font-bold sm:table-cell">{t('columns.price')}</th>
                      <th className="px-3 py-2 text-start font-bold">{t('columns.returned')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-line divide-y">
                    {invoice.lines.map((line, i) => (
                      <tr key={line.id}>
                        <td className="text-ink px-3 py-2 font-semibold break-words">{line.title}</td>
                        <td className="text-ink-2 px-3 py-2 text-end tabular-nums">
                          {line.quantity}
                          {(returnable[i] ?? line.quantity) < line.quantity && (
                            <span className="text-muted block text-[10px] font-semibold">
                              {t('columns.alreadyReturned', { count: line.quantity - (returnable[i] ?? line.quantity) })}
                            </span>
                          )}
                        </td>
                        <td className="text-ink-2 hidden px-3 py-2 text-end tabular-nums whitespace-nowrap sm:table-cell">
                          {money(line.unitPrice)}
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            inputMode="decimal"
                            aria-label={t('columns.returnedOf', { item: line.title })}
                            value={quantities[i] ?? ''}
                            placeholder="0"
                            onChange={(e) => {
                              const next = [...quantities];
                              next[i] = e.target.value;
                              setQuantities(next);
                              setError(null);
                            }}
                            aria-invalid={num(quantities[i] ?? '') > (returnable[i] ?? line.quantity) || undefined}
                            className={cn(field, 'w-20 tabular-nums sm:w-24')}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="cn-amount" className={label}>
                {t('amount')}
              </label>
              <Input
                id="cn-amount"
                inputMode="decimal"
                value={amount}
                placeholder="0.00"
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                className={cn(field, 'sm:w-60 tabular-nums')}
              />
              <p className="text-muted mt-1.5 text-[11px] leading-5">{t('amountHint', { rate: invoice.vatRate })}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cn-date" className={label}>
                {t('date')}
              </label>
              <DateField id="cn-date" value={date} onChange={setDate} placeholder={t('date')} />
            </div>
            <div>
              <label htmlFor="cn-note" className={label}>
                {t('note')}
              </label>
              <Textarea
                id="cn-note"
                value={note}
                maxLength={300}
                rows={2}
                placeholder={t('notePlaceholder')}
                onChange={(e) => setNote(e.target.value)}
                className="rounded-btn border-line-strong bg-surface text-sm"
              />
            </div>
          </div>

          <dl className="bg-canvas/60 rounded-btn space-y-1.5 px-4 py-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{t('subtotal')}</dt>
              <dd className="text-ink font-semibold tabular-nums">{money(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{t('vat', { rate: invoice.vatRate })}</dt>
              <dd className="text-ink font-semibold tabular-nums">{money(totals.vat)}</dd>
            </div>
            <div className="border-line flex justify-between gap-4 border-t pt-1.5">
              <dt className="text-ink font-extrabold">{t('total')}</dt>
              <dd className={cn('font-extrabold tabular-nums', tooMuch ? 'text-danger' : 'text-ink')}>{money(totals.total)}</dd>
            </div>
            <p className="text-muted pt-1 text-[11px]">{t('creditable', { amount: money(creditable) })}</p>
          </dl>

          {refund > 0 && !tooMuch && (
            <div className="rounded-btn border border-amber-200 bg-amber-50 px-4 py-3">
              <p id="cn-refund" className="text-sm font-bold text-amber-900">
                {t('refund', { amount: money(refund) })}
              </p>
              <p className="mt-0.5 text-[11px] leading-5 text-amber-800">{t('refundHint')}</p>
              <div className="mt-3">
                <ChipGroup
                  labelId="cn-refund"
                  value={account}
                  onChange={setAccount}
                  className="grid-cols-3"
                  options={ACCOUNTS.map((a) => ({ value: a, label: t(`accounts.${a}`) }))}
                />
              </div>
            </div>
          )}

          {error && <p className="text-danger text-sm font-semibold">{error}</p>}
        </div>

        <DialogFooter className={dialogFooterBar}>
          <Button type="button" variant="outline" onClick={onClose} className={dialogCancelButton}>
            {t('cancel')}
          </Button>
          <Button type="submit" disabled={create.isPending} className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}>
            {create.isPending && <Loader2 className="size-4 animate-spin" />}
            {t('submit')}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
