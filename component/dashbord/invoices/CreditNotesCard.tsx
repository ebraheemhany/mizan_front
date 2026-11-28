// component/dashbord/invoices/CreditNotesCard.tsx
// The invoice's credit notes (returns, discounts after the fact): what each took off, and what
// was refunded and from where. The owner can take one back.
'use client';

import { useState } from 'react';
import { Trash2, Undo2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import ConfirmDialog from '@/component/ConfirmDialog';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useDate } from '@/lib/data';
import { useDeleteCreditNote } from '@/lib/invoices/hooks';
import type { CreditNote } from '@/lib/mock/invoice-details';
import { useMoney } from '@/lib/money';

export default function CreditNotesCard({
  invoiceId,
  notes,
  canDelete,
}: {
  invoiceId: string;
  notes: CreditNote[];
  canDelete: boolean;
}) {
  const t = useTranslations('InvoiceDetail.creditNotes');
  const tReason = useTranslations('InvoiceDetail.creditNote.reasons');
  const tAccount = useTranslations('InvoiceDetail.creditNote.accounts');
  const money = useMoney({ cents: true });
  const date = useDate();
  const errorMessage = useApiErrorMessage();
  const remove = useDeleteCreditNote();
  const [deleting, setDeleting] = useState<CreditNote | null>(null);

  async function confirmDelete() {
    const note = deleting;
    setDeleting(null);
    if (!note) return;
    try {
      await remove.mutateAsync({ ref: invoiceId, id: note.id });
      toast.success(t('deleted', { number: note.number }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <section className="rounded-card border-line bg-surface border p-5 shadow-sm">
      <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>
      <ul className="divide-line mt-3 divide-y">
        {notes.map((n) => (
          <li key={n.id} className="py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-danger text-sm font-extrabold tabular-nums">−{money(n.total)}</p>
              <div className="flex items-center gap-1.5">
                <span dir="ltr" className="text-muted text-[11px] tabular-nums">
                  {n.number}
                </span>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setDeleting(n)}
                    disabled={remove.isPending}
                    aria-label={t('delete', { number: n.number })}
                    className="text-muted hover:text-danger hover:bg-danger-soft rounded-md p-1 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-muted mt-0.5 text-xs">
              {date(n.date)} · {tReason(n.reason)}
            </p>
            {n.note && <p className="text-ink-2 mt-1 text-xs break-words">{n.note}</p>}
            {n.refund > 0 && (
              <p className="mt-1.5 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                {t('refunded', {
                  amount: money(n.refund),
                  account: n.refundAccount ? tAccount(n.refundAccount) : tAccount('cashbox'),
                })}
              </p>
            )}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={deleting !== null}
        title={t('confirmTitle', { number: deleting?.number ?? '' })}
        description={deleting && deleting.refund > 0 ? t('confirmRefund', { amount: money(deleting.refund) }) : t('confirmBody')}
        cancelLabel={t('cancel')}
        confirmLabel={t('confirm')}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
        icon={Undo2}
        tone="danger"
      />
    </section>
  );
}
