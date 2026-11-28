// component/dashbord/invoices/EtaCard.tsx
// The invoice (and its credit notes) at the tax authority's e-invoicing system (ETA): what's
// missing before it can go (with where to fix it), sending it, what ETA said (and why, when
// it refused), its link at ETA, and asking ETA to cancel it.
'use client';

import { useState } from 'react';
import { ExternalLink, FileCheck2, Loader2, RefreshCw, Send, X, XCircle } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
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
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useDateTime } from '@/lib/data';
import { useEtaAction, useInvoiceEta, type EtaReadiness, type EtaStatus, type EtaSubmission } from '@/lib/eta/hooks';
import { cn } from '@/lib/utils';

const STATUS_STYLE: Record<EtaStatus | 'none', string> = {
  none: 'bg-neutral-soft text-muted',
  submitted: 'bg-info-soft text-info',
  valid: 'bg-brand-soft text-brand-deep',
  invalid: 'bg-danger-soft text-danger',
  rejected: 'bg-danger-soft text-danger',
  cancelled: 'bg-neutral-soft text-ink-2',
};
const smallBtn = 'rounded-btn border-line-strong bg-surface text-ink hover:bg-canvas h-9 gap-1.5 text-xs font-bold';

export default function EtaCard({
  invoiceNumber,
  issued,
  canAct,
  isOwner,
}: {
  invoiceNumber: number;
  /** Sent, partly paid or paid (a draft or cancelled invoice doesn't go to ETA). */
  issued: boolean;
  /** May send / cancel (issueInvoices). */
  canAct: boolean;
  isOwner: boolean;
}) {
  const t = useTranslations('InvoiceDetail.eta');
  const query = useInvoiceEta(invoiceNumber);
  const action = useEtaAction(invoiceNumber);
  const errorMessage = useApiErrorMessage();
  const [cancelling, setCancelling] = useState<{ creditNoteId?: string } | null>(null);
  const [missing, setMissing] = useState<EtaReadiness[] | null>(null);

  const data = query.data;
  if (!data || !issued) return null;
  // Not linked: the owner is shown where to link it; others see nothing.
  if (!data.configured && !data.eta) {
    if (!isOwner) return null;
    return (
      <section className="rounded-card border-line bg-surface border p-5 shadow-sm">
        <Header />
        <p className="text-muted mt-2 text-xs leading-5">{t('notLinked')}</p>
        <Link href="/settings#settings-eta" className="text-brand-deep mt-2 inline-block text-xs font-bold hover:underline">
          {t('linkIt')}
        </Link>
      </section>
    );
  }

  async function run(a: Parameters<typeof action.mutateAsync>[0], done?: string) {
    try {
      const res = await action.mutateAsync(a);
      setMissing(null);
      if (done) toast.success(t(`toasts.${res.eta.status}`));
    } catch (error) {
      if (error instanceof ApiError && error.code === 'ETA_NOT_READY') {
        setMissing(((error.details as { problems?: EtaReadiness[] } | undefined)?.problems ?? []) as EtaReadiness[]);
      } else toast.error(errorMessage(error));
    }
  }

  const eta = data.eta;
  const problems = missing ?? (eta && eta.status !== 'rejected' && eta.status !== 'invalid' ? [] : data.problems);
  const canSend = canAct && (!eta || eta.status === 'rejected' || eta.status === 'invalid' || eta.status === 'cancelled');

  return (
    <section className="rounded-card border-line bg-surface border p-5 shadow-sm">
      <Header environment={data.environment} status={eta?.status ?? 'none'} />

      {eta ? <SubmissionInfo eta={eta} /> : <p className="text-muted mt-2 text-xs leading-5">{t('notSent')}</p>}

      {problems.length > 0 && canSend && <Problems problems={problems} />}

      {canAct && (
        <div className="mt-3 flex flex-wrap gap-2">
          {canSend && (
            <Button
              type="button"
              disabled={action.isPending || problems.length > 0}
              onClick={() => void run({ kind: 'submit' }, 'done')}
              className="rounded-btn bg-brand hover:bg-brand/90 h-9 gap-1.5 text-xs font-bold text-white"
            >
              {action.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {eta ? t('resend') : t('send')}
            </Button>
          )}
          {eta && (eta.status === 'submitted' || (eta.status === 'valid' && eta.cancelRequestedAt)) && (
            <Button type="button" variant="outline" disabled={action.isPending} onClick={() => void run({ kind: 'refresh' }, 'done')} className={smallBtn}>
              <RefreshCw className={cn('size-4', action.isPending && 'animate-spin')} />
              {t('refresh')}
            </Button>
          )}
          {eta?.status === 'valid' && !eta.cancelRequestedAt && (
            <Button type="button" variant="outline" disabled={action.isPending} onClick={() => setCancelling({})} className={cn(smallBtn, 'text-danger hover:text-danger')}>
              <XCircle className="size-4" />
              {t('cancel')}
            </Button>
          )}
        </div>
      )}

      {/* Credit notes go after the invoice is valid at ETA. */}
      {data.creditNotes.length > 0 && (
        <div className="border-line mt-4 space-y-3 border-t pt-3">
          <p className="text-ink text-xs font-extrabold">{t('creditNotes')}</p>
          {data.creditNotes.map((note) => {
            const s = note.eta?.status;
            const sendable = canAct && (!note.eta || s === 'rejected' || s === 'invalid' || s === 'cancelled');
            return (
              <div key={note.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="ltr" className="text-ink text-xs font-bold">
                    {note.number}
                  </span>
                  <StatusChip status={s ?? 'none'} />
                </div>
                {note.eta && <SubmissionInfo eta={note.eta} compact />}
                {sendable && note.problems.length > 0 && <Problems problems={note.problems} />}
                {canAct && (
                  <div className="flex flex-wrap gap-2">
                    {sendable && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={action.isPending || note.problems.length > 0}
                        onClick={() => void run({ kind: 'submit', creditNoteId: note.id }, 'done')}
                        className={smallBtn}
                      >
                        <Send className="size-3.5" />
                        {note.eta ? t('resend') : t('send')}
                      </Button>
                    )}
                    {s === 'submitted' && (
                      <Button type="button" variant="outline" disabled={action.isPending} onClick={() => void run({ kind: 'refresh', creditNoteId: note.id }, 'done')} className={smallBtn}>
                        <RefreshCw className="size-3.5" />
                        {t('refresh')}
                      </Button>
                    )}
                    {s === 'valid' && !note.eta?.cancelRequestedAt && (
                      <Button type="button" variant="outline" disabled={action.isPending} onClick={() => setCancelling({ creditNoteId: note.id })} className={cn(smallBtn, 'text-danger hover:text-danger')}>
                        <XCircle className="size-3.5" />
                        {t('cancel')}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <CancelDialog
        open={cancelling !== null}
        onClose={() => setCancelling(null)}
        pending={action.isPending}
        onConfirm={async (reason) => {
          const target = cancelling ?? {};
          setCancelling(null);
          await run({ kind: 'cancel', reason, ...target }, 'done');
        }}
      />
    </section>
  );
}

function Header({ environment, status }: { environment?: 'preprod' | 'production'; status?: EtaStatus | 'none' }) {
  const t = useTranslations('InvoiceDetail.eta');
  return (
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2">
        <FileCheck2 className="text-brand size-4 shrink-0" />
        <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>
        {environment === 'preprod' && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">{t('preprod')}</span>
        )}
      </div>
      {status && <StatusChip status={status} />}
    </div>
  );
}

function StatusChip({ status }: { status: EtaStatus | 'none' }) {
  const t = useTranslations('InvoiceDetail.eta.statuses');
  return <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold', STATUS_STYLE[status])}>{t(status)}</span>;
}

function SubmissionInfo({ eta, compact = false }: { eta: EtaSubmission; compact?: boolean }) {
  const t = useTranslations('InvoiceDetail.eta');
  const dateTime = useDateTime();
  const format = useFormatter();
  return (
    <div className={cn('space-y-1.5', !compact && 'mt-2')}>
      <p className="text-muted text-[11px]">{t('sentAt', { at: dateTime(eta.submittedAt) })}</p>
      {eta.cancelRequestedAt && eta.status === 'valid' && <p className="text-[11px] font-semibold text-amber-700">{t('cancelRequested')}</p>}
      {eta.status === 'valid' && eta.total && !compact && (
        <p className="text-muted text-[11px]">
          {t('total', { amount: format.number(Number(eta.total), { maximumFractionDigits: 5, numberingSystem: 'latn' }) })}
        </p>
      )}
      {eta.publicUrl && eta.status !== 'rejected' && (
        <a href={eta.publicUrl} target="_blank" rel="noreferrer" className="text-brand-deep inline-flex items-center gap-1 text-[11px] font-bold hover:underline">
          <ExternalLink className="size-3" />
          {t('open')}
        </a>
      )}
      {eta.errors.length > 0 && (eta.status === 'rejected' || eta.status === 'invalid') && (
        <ul className="bg-danger-soft/60 rounded-btn space-y-1 px-3 py-2">
          {eta.errors.slice(0, 6).map((e, i) => (
            <li key={i} className="text-danger text-[11px] leading-5 break-words">
              {e.message}
              {e.path && (
                <span dir="ltr" className="text-danger/70 ms-1 font-mono text-[10px]">
                  ({e.path})
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** What to fix before sending, each with where to fix it. */
function Problems({ problems }: { problems: EtaReadiness[] }) {
  const t = useTranslations('InvoiceDetail.eta.problems');
  const href = (p: EtaReadiness) => {
    if ('customerId' in p) return `/customers/${p.customerId}`;
    if (p.code === 'LINE_CODE') return p.productId ? '/products' : '/settings#settings-eta';
    if (p.code === 'TAX_NUMBER' || p.code === 'CURRENCY') return '/settings';
    if (p.code === 'INVOICE_NOT_AT_ETA' || p.code === 'CREDIT_LINE_ITEM') return null;
    return '/settings#settings-eta';
  };
  return (
    <div className="mt-2 rounded-btn border border-amber-200 bg-amber-50 px-3 py-2">
      <p className="text-[11px] font-bold text-amber-900">{t('title')}</p>
      <ul className="mt-1 space-y-1">
        {problems.map((p, i) => {
          const to = href(p);
          const text = t(p.code, {
            line: 'line' in p && p.line !== undefined ? p.line : 0,
            description: 'description' in p ? p.description : '',
          });
          return (
            <li key={i} className="text-[11px] leading-5 text-amber-900">
              {to ? (
                <Link href={to} className="underline-offset-2 hover:underline">
                  {text}
                </Link>
              ) : (
                text
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CancelDialog({
  open,
  onClose,
  onConfirm,
  pending,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: 'buyer' | 'details') => void;
  pending: boolean;
}) {
  const t = useTranslations('InvoiceDetail.eta.cancelDialog');
  const [reason, setReason] = useState<'buyer' | 'details'>('details');
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent showCloseButton={false} className={cn(dialogPopup, 'sm:max-w-md')}>
        <div className={dialogHeaderBar('danger')}>
          <span className={dialogIconTile('danger')}>
            <XCircle className="size-5" />
          </span>
          <DialogHeader className={dialogHeading}>
            <DialogTitle className={dialogTitle}>{t('title')}</DialogTitle>
            <DialogDescription className="text-muted text-xs leading-5">{t('description')}</DialogDescription>
          </DialogHeader>
          <button type="button" onClick={onClose} aria-label={t('close')} className={dialogClose}>
            <X className="size-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          <p id="eta-cancel-reason" className="text-ink mb-2 text-sm font-bold">
            {t('reason')}
          </p>
          <ChipGroup
            labelId="eta-cancel-reason"
            value={reason}
            onChange={setReason}
            className="grid-cols-1 sm:grid-cols-2"
            options={[
              { value: 'details', label: t('reasons.details') },
              { value: 'buyer', label: t('reasons.buyer') },
            ]}
          />
        </div>
        <DialogFooter className={dialogFooterBar}>
          <Button type="button" variant="outline" onClick={onClose} className={dialogCancelButton}>
            {t('keep')}
          </Button>
          <Button type="button" disabled={pending} onClick={() => onConfirm(reason)} className={cn(dialogConfirmButton, 'bg-danger hover:bg-danger/90')}>
            {t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
