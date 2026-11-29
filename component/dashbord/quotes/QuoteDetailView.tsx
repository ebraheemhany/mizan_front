// components/quotes/QuoteDetailView.tsx
'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Receipt,
  Send,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import ConfirmDialog from '@/component/ConfirmDialog';
import PageHeader from '@/component/PageHeader';
import { Button, buttonVariants } from '@/components/ui/button';
import { Link, useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { useDate } from '@/lib/data';
import { useMoney } from '@/lib/money';
import { toUiQuoteDetail, useEmailQuote, useQuote, useQuoteWhatsApp, type ApiQuoteDetail } from '@/lib/quotes/hooks';
import { cn } from '@/lib/utils';
import SendEmailDialog, { type SendEmailInput } from '../SendEmailDialog';
import SendWhatsAppDialog, { type SendWhatsAppInput } from '../SendWhatsAppDialog';
import QuoteDocument from './QuoteDocument';
import QuoteHistory from './QuoteHistory';
import QuoteStatusBadge from './QuoteStatusBadge';
import RecordAnswerDialog, { type AnswerTarget } from './RecordAnswerDialog';
import { quoteShareUrl, useQuoteActions, useQuoteErrorMessage } from './useQuoteActions';

const outlineBtn =
  'rounded-btn border-line-strong bg-surface text-ink hover:bg-canvas h-10 gap-2 text-xs font-bold';
const primaryBtn =
  'rounded-btn bg-brand hover:bg-brand/90 h-10 gap-2 text-xs font-bold text-white';

type Action = {
  key: string;
  label: string;
  icon: LucideIcon;
  run: () => void;
  primary?: boolean;
  danger?: boolean;
};

/** Loads the quote (by number) from the API, then shows it. */
export default function QuoteDetailView({ number }: { number: number }) {
  const t = useTranslations('QuotesApi');
  const errorMessage = useQuoteErrorMessage();
  // 0 = the URL wasn't a quote number: nothing to load.
  const query = useQuote(number, { enabled: number > 0 });
  const notFound = number <= 0 || (query.error instanceof ApiError && query.error.status === 404);

  if (!notFound && query.isPending) {
    return (
      <div className="text-muted flex justify-center py-20">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }
  if (notFound || query.isError) {
    return (
      <div className="rounded-card border-line bg-surface mx-auto max-w-md space-y-3 border p-8 text-center shadow-sm">
        <h1 className="text-ink text-lg font-extrabold">{notFound ? t('notFoundTitle') : t('loadError')}</h1>
        <p className="text-muted text-sm">{notFound ? t('notFoundBody') : errorMessage(query.error)}</p>
        <div className="flex justify-center gap-2 pt-2">
          {!notFound && (
            <Button variant="outline" className={outlineBtn} onClick={() => query.refetch()}>
              {t('retry')}
            </Button>
          )}
          <Link href="/quotes" className={cn(buttonVariants({ variant: 'outline' }), outlineBtn)}>
            {t('backToList')}
          </Link>
        </div>
      </div>
    );
  }
  return query.data ? <QuoteDetailContent data={query.data} /> : null;
}

function QuoteDetailContent({ data }: { data: ApiQuoteDetail }) {
  const t = useTranslations('QuoteDetail');
  const tq = useTranslations('Quotes');
  const tApi = useTranslations('QuotesApi');
  const router = useRouter();
  const date = useDate();
  const actions = useQuoteActions();
  const locale = useLocale();
  const errorMessage = useQuoteErrorMessage();
  const emailQuote = useEmailQuote();
  const quoteWhatsApp = useQuoteWhatsApp();
  const money = useMoney();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [answer, setAnswer] = useState<AnswerTarget<ReturnType<typeof toUiQuoteDetail>>>(null);

  const quote = toUiQuoteDetail(data);
  const { allowed } = actions;

  async function sendEmail(input: SendEmailInput) {
    try {
      await emailQuote.mutateAsync({
        ref: quote.id,
        body: { to: input.to, message: input.message || undefined, locale: locale === 'en' ? 'en' : 'ar' },
      });
      toast.success(tApi('emailed', { to: input.to }));
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  }

  // The message WhatsApp opens with: the quote, how long it holds, and its link (to answer it).
  const whatsAppMessage = quote.publicToken
    ? tApi('whatsappDialog.template', {
        customer: quote.customer,
        company: quote.issuer.name,
        number: quote.displayNumber,
        amount: money(quote.total),
        validUntil: date(quote.validUntil),
        link: quoteShareUrl(locale, quote.publicToken),
      })
    : '';

  async function recordWhatsApp(input: SendWhatsAppInput) {
    toast.success(tApi('whatsappOpened'));
    try {
      await quoteWhatsApp.mutateAsync({ ref: quote.id, ...(input.recipient ? { recipient: input.recipient } : {}) });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function remove() {
    setDeleteOpen(false);
    if (await actions.remove(quote)) router.push('/quotes');
  }

  // What can be done now (by status and role); the first primary one also goes in the header.
  // A sent quote's next step is getting it to the customer, who answers from its link;
  // recording an answer by hand has a box of its own below.
  const list: Action[] = [];
  if (allowed.edit(quote)) {
    list.push({ key: 'edit', label: tq('actions.edit'), icon: Pencil, run: () => actions.edit(quote) });
  }
  if (allowed.send(quote)) {
    list.push({ key: 'send', label: tq('actions.send'), icon: Send, run: () => void actions.send(quote), primary: true });
  }
  if (allowed.email(quote)) {
    list.push({ key: 'email', label: tq('actions.sendEmail'), icon: Mail, run: () => setEmailOpen(true), primary: true });
    if (quote.publicToken) {
      list.push({ key: 'whatsapp', label: tq('actions.sendWhatsApp'), icon: MessageCircle, run: () => setWhatsAppOpen(true) });
    }
  }
  if (allowed.convert(quote)) {
    list.push({ key: 'convert', label: tq('actions.convert'), icon: Receipt, run: () => actions.convert(quote), primary: true });
  }
  if (quote.invoice) {
    const invoiceNumber = quote.invoice.number;
    list.push({
      key: 'invoice',
      label: tApi('viewInvoice', { number: quote.invoice.displayNumber }),
      icon: FileText,
      run: () => router.push(`/invoices/${invoiceNumber}`),
      primary: true,
    });
  }
  if (allowed.share(quote) && quote.publicToken) {
    list.push({ key: 'link', label: tq('actions.copyCustomerLink'), icon: Link2, run: () => void actions.copyLink(quote) });
  }
  if (allowed.duplicate()) {
    list.push({
      key: 'duplicate',
      label: tq('actions.duplicate'),
      icon: Copy,
      run: () => void actions.duplicate(quote, { open: true }),
    });
  }
  if (allowed.delete(quote)) {
    list.push({ key: 'delete', label: tq('actions.delete'), icon: Trash2, run: () => setDeleteOpen(true), danger: true });
  }

  const primary = list.find((a) => a.primary);

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <>
            {t('title')}{' '}
            <span dir="ltr" className="inline-block">
              {quote.displayNumber}
            </span>
          </>
        }
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{t('subtitle', { customer: quote.customer, date: date(quote.issueDate) })}</span>
            <QuoteStatusBadge quote={quote} />
            {quote.invoice && (
              <Link
                href={`/invoices/${quote.invoice.number}`}
                className="text-brand-deep inline-flex items-center gap-1 font-bold hover:underline"
              >
                <FileText className="size-3.5" aria-hidden="true" />
                {tApi('convertedTo', { number: quote.invoice.displayNumber })}
              </Link>
            )}
          </span>
        }
        actions={
          <>
            <Link href="/quotes" className={cn(buttonVariants({ variant: 'outline' }), outlineBtn)}>
              <ArrowLeft className="size-4 rtl:rotate-180" />
              {t('back')}
            </Link>
            {primary && (
              <Button className={primaryBtn} disabled={actions.pending} onClick={primary.run}>
                {actions.pending ? <Loader2 className="size-4 animate-spin" /> : <primary.icon className="size-4" />}
                {primary.label}
              </Button>
            )}
          </>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <QuoteDocument quote={quote} />
        </div>

        <aside className="space-y-5">
          {list.length > 0 && (
            <section className="rounded-card border-line bg-surface border p-5 shadow-sm">
              <h2 className="text-ink text-base font-extrabold">{t('actionsTitle')}</h2>

              <div className="mt-4 space-y-2.5">
                {list.map((a) => (
                  <Button
                    key={a.key}
                    variant={a.primary ? 'default' : 'outline'}
                    disabled={actions.pending}
                    onClick={a.run}
                    className={cn(
                      'rounded-btn h-11 w-full gap-2 text-sm font-bold',
                      a.primary && 'bg-brand hover:bg-brand/90 text-white',
                      !a.primary && 'border-line-strong bg-surface text-ink hover:bg-canvas',
                      a.danger && 'text-danger hover:bg-danger-soft hover:text-danger',
                    )}
                  >
                    <a.icon className="size-4" />
                    {a.label}
                  </Button>
                ))}
              </div>
            </section>
          )}

          {allowed.decide(quote) && (
            <section className="rounded-card border-line bg-surface border p-5 shadow-sm">
              <h2 className="text-ink text-base font-extrabold">{tq('actions.statusActions')}</h2>
              <p className="text-muted mt-1.5 text-xs leading-5">{tq('answerOutside')}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  disabled={actions.pending}
                  onClick={() => setAnswer({ quote, kind: 'accept' })}
                  className="rounded-btn border-line-strong bg-surface text-brand-deep hover:bg-brand-soft h-11 gap-1.5 px-2 text-sm font-bold"
                >
                  <Check className="size-4" />
                  {tq('actions.accept')}
                </Button>
                <Button
                  variant="outline"
                  disabled={actions.pending}
                  onClick={() => setAnswer({ quote, kind: 'reject' })}
                  className="rounded-btn border-line-strong bg-surface text-danger hover:bg-danger-soft hover:text-danger h-11 gap-1.5 px-2 text-sm font-bold"
                >
                  <X className="size-4" />
                  {tq('actions.reject')}
                </Button>
              </div>
            </section>
          )}

          <QuoteHistory events={quote.history} customer={quote.customer} />
        </aside>
      </div>

      <SendEmailDialog
        open={emailOpen}
        onOpenChange={setEmailOpen}
        title={tApi('emailDialog.title')}
        description={tApi('emailDialog.description', { number: quote.displayNumber, customer: quote.customer })}
        defaultTo={quote.client.email ?? ''}
        hint={tApi('emailDialog.hint')}
        onSend={sendEmail}
      />

      <SendWhatsAppDialog
        open={whatsAppOpen}
        onOpenChange={setWhatsAppOpen}
        title={tApi('whatsappDialog.title')}
        description={tApi('emailDialog.description', { number: quote.displayNumber, customer: quote.customer })}
        defaultPhone={quote.client.phone ?? ''}
        defaultMessage={whatsAppMessage}
        onSend={recordWhatsApp}
      />

      <RecordAnswerDialog
        target={answer}
        onConfirm={(q, kind) => void (kind === 'accept' ? actions.accept(q) : actions.reject(q))}
        onClose={() => setAnswer(null)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title={tq('deleteDialog.title', { number: quote.displayNumber })}
        description={quote.status === 'draft' ? tq('deleteDialog.description') : tApi('deleteSentDescription')}
        cancelLabel={tq('deleteDialog.keep')}
        confirmLabel={tq('deleteDialog.confirm')}
        onConfirm={() => void remove()}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
