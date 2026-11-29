// component/dashbord/settings/CalendarLinkField.tsx
// The user's own calendar link: subscribed to from Google Calendar, Apple Calendar or
// Outlook, it shows the open tasks, when invoices fall due and (for whoever handles
// expenses) the bills to pay. It is a secret link: changing it stops the old one.
'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { CalendarPlus, Check, Copy, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';

const KEY = ['calendar-link'] as const;

export default function CalendarLinkField() {
  const t = useTranslations('Settings.calendarLink');
  const errorMessage = useApiErrorMessage();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);

  const link = useQuery({ queryKey: KEY, queryFn: () => api<{ url: string | null }>('/api/calendar'), retry: false });
  const create = useMutation({
    mutationFn: () => api<{ url: string }>('/api/calendar', { method: 'POST' }),
    onSuccess: (data) => queryClient.setQueryData(KEY, data),
    onError: (err) => toast.error(errorMessage(err)),
  });
  const stop = useMutation({
    mutationFn: () => api<void>('/api/calendar', { method: 'DELETE' }),
    onSuccess: () => queryClient.setQueryData(KEY, { url: null }),
    onError: (err) => toast.error(errorMessage(err)),
  });

  // An older server without calendar links: nothing to show.
  if (link.isError) return null;
  const url = link.data?.url ?? null;
  const busy = create.isPending || stop.isPending;

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('copyFailed'));
    }
  }

  return (
    <div>
      <p className="text-ink text-sm font-bold">{t('title')}</p>
      <p className="text-muted mt-1 text-xs leading-5">{t('hint')}</p>

      {link.isPending ? (
        <Loader2 className="text-muted mt-3 size-4 animate-spin" />
      ) : !url ? (
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => create.mutate()}
          className="rounded-btn border-line-strong text-ink mt-3 h-9 gap-2 text-xs font-bold"
        >
          {create.isPending ? <Loader2 className="size-4 animate-spin" /> : <CalendarPlus className="size-4" />}
          {t('create')}
        </Button>
      ) : (
        <div className="mt-3 space-y-2">
          <div className="flex gap-2">
            <input
              readOnly
              dir="ltr"
              value={url}
              onFocus={(e) => e.target.select()}
              className="border-line-strong bg-canvas text-ink-2 rounded-btn h-9 min-w-0 flex-1 border px-3 text-[11px]"
              aria-label={t('title')}
            />
            <Button
              type="button"
              onClick={() => void copy()}
              className="rounded-btn bg-brand hover:bg-brand/90 h-9 shrink-0 gap-1.5 px-3 text-xs font-bold text-white"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? t('copied') : t('copy')}
            </Button>
          </div>
          <p className="text-muted text-[11px] leading-5">{t('help')}</p>
          <p className="text-muted text-[11px] leading-5">{t('secret')}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm(t('rotateConfirm'))) create.mutate();
              }}
              className="rounded-btn border-line-strong text-ink h-8 gap-1.5 text-[11px] font-bold"
            >
              <RefreshCw className="size-3.5" />
              {t('rotate')}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => stop.mutate()}
              className="rounded-btn border-line-strong text-danger hover:bg-danger-soft h-8 text-[11px] font-bold"
            >
              {t('stop')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
