// component/admin/BackupsCard.tsx
// The nightly database backups: every night the server emails a locked copy of the whole
// database to Mizan's staff. This shows the last ones and takes one now.
'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { CheckCircle2, DatabaseBackup, Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useBackups, useRunBackup } from '@/lib/admin/hooks';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { cn } from '@/lib/utils';

export default function BackupsCard() {
  const t = useTranslations('Admin.backups');
  const format = useFormatter();
  const errorMessage = useApiErrorMessage();
  const backups = useBackups();
  const run = useRunBackup();

  // A server without the feature yet: nothing to show.
  if (backups.isError || !backups.data) return null;
  const { enabled, runs } = backups.data;
  const lastSent = runs.find((r) => r.status === 'sent');
  const size = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${format.number(Math.max(1, Math.round(bytes / 1024)), { numberingSystem: 'latn' })} KB`
      : `${format.number(bytes / 1024 / 1024, { maximumFractionDigits: 1, numberingSystem: 'latn' })} MB`;
  const when = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: 'medium', timeStyle: 'short', numberingSystem: 'latn' });

  return (
    <section className="rounded-card border-line bg-surface border p-6 shadow-sm">
      {/* On a phone the button goes under the text, so the text keeps the card's width. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="bg-brand-soft text-brand flex size-10 shrink-0 items-center justify-center rounded-xl">
            <DatabaseBackup className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>
            <p className="text-muted mt-0.5 text-xs leading-5">{enabled ? t('description') : t('off')}</p>
          </div>
        </div>
        {enabled && (
          <Button
            type="button"
            disabled={run.isPending}
            onClick={() =>
              run.mutate(undefined, {
                onSuccess: ({ run: r }) => toast.success(t('sent', { size: size(r.bytes), parts: r.parts })),
                onError: (err) => toast.error(errorMessage(err)),
              })
            }
            className="rounded-btn bg-brand hover:bg-brand/90 h-10 w-full shrink-0 gap-2 text-xs font-bold text-white sm:w-auto"
          >
            {run.isPending ? <Loader2 className="size-4 animate-spin" /> : <DatabaseBackup className="size-4" />}
            {t('now')}
          </Button>
        )}
      </div>

      {enabled && (
        <p className={cn('mt-4 text-sm font-bold', lastSent ? 'text-ink' : 'text-danger')}>
          {lastSent ? t('last', { when: when(lastSent.createdAt), size: size(lastSent.bytes) }) : t('none')}
        </p>
      )}

      {runs.length > 0 && (
        <ul className="divide-line mt-3 divide-y text-xs">
          {runs.slice(0, 7).map((r) => (
            <li key={r.id} className="flex items-center gap-2 py-2">
              {r.status === 'sent' ? (
                <CheckCircle2 className="text-brand size-4 shrink-0" />
              ) : (
                <XCircle className="text-danger size-4 shrink-0" />
              )}
              <span className="text-ink font-semibold tabular-nums">{when(r.createdAt)}</span>
              <span className="text-muted">{r.manual ? t('manual') : t('nightly')}</span>
              <span className="text-muted ms-auto truncate tabular-nums" title={r.error ?? undefined}>
                {r.status === 'sent' ? t('size', { size: size(r.bytes), parts: r.parts }) : t('failed')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
