// component/dashbord/assistant/AssistantPanel.tsx
// The assistant's panel: a chat docked at the side of the app (full screen on phones).
// The assistant reads freely, but every change it proposes shows as a card the user
// confirms or cancels; nothing changes before that.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import {
  ArrowUp,
  Check,
  Clock,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { thinScrollbar } from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { usePathname } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import {
  decide,
  fetchConversation,
  sendMessage,
  useConversations,
  useDeleteConversation,
  type ActionCard,
  type AssistantEvent,
  type AssistantItem,
  type AssistantStatus,
} from '@/lib/assistant/hooks';
import { formatDaysAgo } from '@/lib/relative-time';
import { queryKeys } from '@/lib/query/keys';
import { cn } from '@/lib/utils';
import AssistantMarkdown from './AssistantMarkdown';

/** What a read is about, from its path (/api/invoices/1044 → invoices). */
const LOOKUP_TOPICS = [
  'dashboard', 'customers', 'products', 'invoices', 'payments', 'payment-claims', 'payment-setup', 'quotes',
  'recurring', 'expenses', 'suppliers', 'reports', 'tasks', 'deals', 'employees', 'payroll', 'ledger',
  'settings', 'users', 'invitations', 'roles', 'audit', 'billing', 'team-members',
] as const;

const SUGGESTIONS = ['overdue', 'month', 'invoice', 'expense', 'tasks', 'vat'] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  status: AssistantStatus | undefined;
};

export default function AssistantPanel({ open, onClose, status }: Props) {
  const t = useTranslations('Assistant');
  const locale = useLocale();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [items, setItems] = useState<AssistantItem[]>([]);
  const [pending, setPending] = useState<ActionCard[] | null>(null);
  const [live, setLive] = useState('');
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [draft, setDraft] = useState('');
  // When the history was opened (how long ago each conversation was, from then).
  const [historyAt, setHistoryAt] = useState(0);

  const liveRef = useRef('');
  const stepStart = useRef(0);
  const needsBreak = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const conversations = useConversations(open && view === 'history');
  const deleteConversation = useDeleteConversation();

  // Escape closes the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && view === 'chat') inputRef.current?.focus();
  }, [open, view]);

  // Follow the answer as it comes.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [items, live, activity, pending, error]);

  const errorMessage = useCallback(
    (code: string) => (t.has(`errors.${code}`) ? t(`errors.${code}`) : t('errors.ASSISTANT_FAILED')),
    [t],
  );

  /** The streamed text so far becomes a finished bubble. */
  const flushLive = () => {
    const text = liveRef.current.trim();
    if (text) setItems((prev) => [...prev, { kind: 'assistant', text }]);
    liveRef.current = '';
    setLive('');
    needsBreak.current = false;
  };

  const run = async (events: AsyncGenerator<AssistantEvent>) => {
    setBusy(true);
    setError(null);
    liveRef.current = '';
    let changedData = false;
    try {
      for await (const event of events) {
        switch (event.type) {
          case 'conversation':
            setConversationId(event.id);
            break;
          case 'step':
            stepStart.current = liveRef.current.length;
            needsBreak.current = liveRef.current.trim().length > 0;
            break;
          case 'text':
            if (needsBreak.current) {
              liveRef.current += '\n\n';
              needsBreak.current = false;
            }
            liveRef.current += event.delta;
            setLive(liveRef.current);
            setActivity(null);
            break;
          case 'retry':
            liveRef.current = liveRef.current.slice(0, stepStart.current);
            setLive(liveRef.current);
            break;
          case 'lookup': {
            const topic = event.path.split('/')[2] ?? '';
            setActivity((LOOKUP_TOPICS as readonly string[]).includes(topic) ? t(`lookup.${topic}`) : t('lookup.other'));
            break;
          }
          case 'wait':
            setActivity(t('waiting', { seconds: event.seconds }));
            break;
          case 'confirm':
            flushLive();
            setItems((prev) => [...prev, ...event.actions.map((a) => ({ ...a, kind: 'action' as const, status: 'pending' as const }))]);
            setPending(event.actions);
            break;
          case 'action':
            if (event.outcome === 'done') changedData = true;
            setItems((prev) =>
              prev.map((item) =>
                item.kind === 'action' && item.id === event.id ? { ...item, status: event.outcome, message: event.message } : item,
              ),
            );
            break;
          case 'error':
            setError(errorMessage(event.code));
            break;
          case 'done':
            if (event.usage) {
              queryClient.setQueryData<AssistantStatus>(queryKeys.assistant.status, (old) =>
                old ? { ...old, usage: event.usage! } : old,
              );
            }
            break;
        }
      }
    } catch (err) {
      setError(errorMessage(err instanceof ApiError ? err.code : 'NETWORK_ERROR'));
    } finally {
      flushLive();
      setActivity(null);
      setBusy(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.assistant.conversations });
      // Something was changed: every page shows it.
      if (changedData) queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'assistant' });
    }
  };

  const send = (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    setDraft('');
    setItems((prev) => [
      // Writing instead of confirming cancels the waiting changes.
      ...prev.map((item) => (item.kind === 'action' && item.status === 'pending' ? { ...item, status: 'declined' as const } : item)),
      { kind: 'user', text: message },
    ]);
    setPending(null);
    void run(sendMessage(conversationId, message, pathname));
  };

  const answerCard = (approve: boolean) => {
    if (!conversationId || busy) return;
    setPending(null);
    void run(decide(conversationId, approve));
  };

  const newChat = () => {
    if (busy) return;
    setConversationId(null);
    setItems([]);
    setPending(null);
    setError(null);
    setView('chat');
  };

  const openConversation = async (id: string) => {
    if (busy) return;
    try {
      const conversation = await fetchConversation(id);
      setConversationId(conversation.id);
      setItems(conversation.items);
      setPending(conversation.pending);
      setError(null);
      setView('chat');
    } catch (err) {
      setError(errorMessage(err instanceof ApiError ? err.code : 'NETWORK_ERROR'));
      setView('chat');
    }
  };

  const remove = (id: string) => {
    deleteConversation.mutate(id);
    if (id === conversationId) newChat();
  };

  if (!open) return null;

  const usage = status?.usage;
  const monthUsedUp = usage ? usage.used >= usage.limit : false;
  const todayUsedUp = usage?.today ? usage.today.used >= usage.today.limit : false;
  const limitReached = monthUsedUp || todayUsedUp;
  const lastPendingId = pending?.at(-1)?.id;

  return (
    <aside
      role="dialog"
      aria-label={t('title')}
      className="border-line bg-surface text-ink shadow-float animate-in fade-in fixed inset-0 z-50 flex flex-col duration-200 sm:inset-y-0 sm:start-auto sm:end-0 sm:w-[440px] sm:border-s"
    >
      {/* Header */}
      <header className="border-line bg-brand-soft/60 flex shrink-0 items-center gap-3 border-b px-4 py-3.5">
        <div className="bg-surface text-brand ring-brand/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
          <Sparkles className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-ink truncate text-base font-extrabold">{t('title')}</h2>
          <p className="text-muted truncate text-[11px]">{t('subtitle')}</p>
        </div>
        <button type="button" onClick={() => {
            setHistoryAt(Date.now());
            setView(view === 'history' ? 'chat' : 'history');
          }} className={iconButton} title={t('history')} aria-label={t('history')}>
          <Clock className="size-4.5" />
        </button>
        <button type="button" onClick={newChat} className={iconButton} title={t('newChat')} aria-label={t('newChat')} disabled={busy}>
          <MessageSquarePlus className="size-4.5" />
        </button>
        <button type="button" onClick={onClose} className={iconButton} title={t('close')} aria-label={t('close')}>
          <X className="size-4.5" />
        </button>
      </header>

      {view === 'history' ? (
        <div className={cn('min-h-0 flex-1 overflow-y-auto p-3', thinScrollbar)}>
          {conversations.isLoading ? (
            <div className="text-muted flex justify-center py-10">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : !conversations.data?.length ? (
            <p className="text-muted py-10 text-center text-sm">{t('noHistory')}</p>
          ) : (
            <ul className="space-y-1">
              {conversations.data.map((c) => (
                <li key={c.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void openConversation(c.id)}
                    className={cn(
                      'hover:bg-canvas min-w-0 flex-1 rounded-lg px-3 py-2.5 text-start transition-colors',
                      c.id === conversationId && 'bg-brand-soft/60',
                    )}
                  >
                    <span className="text-ink block truncate text-sm font-bold">{c.title}</span>
                    <span className="text-muted text-[11px]">
                      {formatDaysAgo(locale, Math.max(0, Math.floor((historyAt - new Date(c.updatedAt).getTime()) / 86_400_000)))}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(c.id)}
                    className="text-muted hover:text-danger hover:bg-danger-soft rounded-lg p-2 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                    aria-label={t('delete')}
                    title={t('delete')}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div ref={scrollRef} className={cn('min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5', thinScrollbar)}>
          {items.length === 0 && !busy && (
            <div className="pt-4">
              <p className="text-ink text-lg font-extrabold">{t('hello')}</p>
              <p className="text-muted mt-1 text-sm leading-6">{t('intro')}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {SUGGESTIONS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => send(t(`suggestions.${key}`))}
                    disabled={limitReached}
                    className="border-line-strong text-ink-2 hover:border-brand hover:text-brand rounded-full border px-3 py-1.5 text-start text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {t(`suggestions.${key}`)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {items.map((item, index) =>
            item.kind === 'user' ? (
              <div key={index} className="flex justify-end">
                <div className="bg-brand max-w-[85%] rounded-2xl rounded-ee-md px-3.5 py-2.5 text-sm leading-6 whitespace-pre-wrap text-white">
                  {item.text}
                </div>
              </div>
            ) : item.kind === 'assistant' ? (
              <AssistantBubble key={index} text={item.text} onNavigate={closeOnPhones(onClose)} />
            ) : (
              <ActionCardView
                key={item.id}
                card={item}
                showButtons={item.id === lastPendingId && !busy}
                count={pending?.length ?? 0}
                onAnswer={answerCard}
              />
            ),
          )}

          {live && <AssistantBubble text={live} onNavigate={closeOnPhones(onClose)} />}

          {busy && !live && (
            <div className="text-muted flex items-center gap-2 text-xs">
              <Loader2 className="size-3.5 animate-spin" />
              {activity ?? t('thinking')}
            </div>
          )}

          {error && (
            <div className="bg-danger-soft text-danger flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs leading-5">
              <XCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {/* Composer */}
      {view === 'chat' && (
        <div className="border-line bg-canvas shrink-0 border-t px-3 pt-3 pb-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            className="border-line-strong bg-surface focus-within:border-brand focus-within:ring-brand/15 flex items-end gap-2 rounded-2xl border p-1.5 ps-3 transition focus-within:ring-2"
          >
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(draft);
                }
              }}
              rows={1}
              maxLength={4000}
              placeholder={todayUsedUp && !monthUsedUp ? t('limitReachedToday') : limitReached ? t('limitReached') : pending ? t('placeholderPending') : t('placeholder')}
              disabled={limitReached}
              className="text-ink placeholder:text-muted max-h-36 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm leading-5 outline-none [field-sizing:content] disabled:cursor-not-allowed"
            />
            <Button
              type="submit"
              size="icon"
              disabled={busy || !draft.trim() || limitReached}
              className="bg-brand hover:bg-brand/90 size-9 shrink-0 rounded-xl text-white"
              aria-label={t('send')}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
            </Button>
          </form>
          <div className="text-muted flex items-center justify-between gap-2 px-1 pt-1.5 text-[10.5px]">
            <span>{t('disclaimer')}</span>
            {usage && (
              <span className="shrink-0 tabular-nums">
                {usage.today
                  ? t('usageToday', { used: usage.today.used, limit: usage.today.limit })
                  : t('usage', { used: usage.used, limit: usage.limit })}
              </span>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

const iconButton =
  'text-muted hover:bg-surface hover:text-ink focus-visible:ring-brand/30 rounded-lg p-2 transition-colors outline-none focus-visible:ring-2 disabled:opacity-40';

/** On a phone the panel covers the page: following a link closes it. */
const closeOnPhones = (onClose: () => void) => () => {
  if (window.matchMedia('(max-width: 639px)').matches) onClose();
};

function AssistantBubble({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  return (
    <div className="flex gap-2.5">
      <div className="bg-brand-soft text-brand mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg">
        <Sparkles className="size-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <AssistantMarkdown text={text} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

function ActionCardView({
  card,
  showButtons,
  count,
  onAnswer,
}: {
  card: Extract<AssistantItem, { kind: 'action' }>;
  showButtons: boolean;
  count: number;
  onAnswer: (approve: boolean) => void;
}) {
  const t = useTranslations('Assistant');
  const danger = card.method === 'DELETE';
  const Icon = danger ? Trash2 : card.method === 'POST' ? Plus : Pencil;
  return (
    <div
      className={cn(
        'rounded-xl border p-3.5',
        card.status === 'pending' && (danger ? 'border-danger/40 bg-danger-soft/40' : 'border-brand/40 bg-brand-soft/40'),
        card.status !== 'pending' && 'border-line bg-surface',
      )}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={cn(
            'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg',
            danger ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand',
          )}
        >
          <Icon className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          {/* What the request really does (from its method and path, not the assistant's words). */}
          <p className={cn('text-[10.5px] font-bold', danger ? 'text-danger' : 'text-muted')}>
            {t(`method.${card.method}`)}
            {LOOKUP_TOPICS.includes(card.path.split('/')[2] as (typeof LOOKUP_TOPICS)[number]) &&
              ` · ${t(`resource.${card.path.split('/')[2]}`)}`}
          </p>
          <p className="text-ink text-sm leading-6 font-bold">{card.title}</p>
          {card.details.length > 0 && (
            <ul className="text-ink-2 mt-1 space-y-0.5 text-xs leading-5">
              {card.details.map((line, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="text-muted">•</span>
                  <span className="min-w-0">{line}</span>
                </li>
              ))}
            </ul>
          )}
          <StatusLine card={card} />
        </div>
      </div>

      {showButtons && (
        <div className="mt-3 flex gap-2">
          <Button
            type="button"
            onClick={() => onAnswer(true)}
            className={cn('h-9 flex-1 gap-1.5 rounded-lg text-xs font-bold text-white', danger ? 'bg-danger hover:bg-danger/90' : 'bg-brand hover:bg-brand/90')}
          >
            <Check className="size-4" />
            {count > 1 ? t('confirmAll', { count }) : t('confirm')}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onAnswer(false)}
            className="border-line-strong bg-surface text-ink h-9 flex-1 rounded-lg text-xs font-bold"
          >
            {t('cancel')}
          </Button>
        </div>
      )}
    </div>
  );
}

function StatusLine({ card }: { card: Extract<AssistantItem, { kind: 'action' }> }) {
  const t = useTranslations('Assistant');
  if (card.status === 'pending') return <p className="text-muted mt-2 text-[11px]">{t('status.pending')}</p>;
  if (card.status === 'done')
    return (
      <p className="text-brand mt-2 flex items-center gap-1 text-[11px] font-bold">
        <Check className="size-3.5" />
        {t('status.done')}
      </p>
    );
  if (card.status === 'declined') return <p className="text-muted mt-2 text-[11px] font-bold">{t('status.declined')}</p>;
  return (
    <p className="text-danger mt-2 text-[11px] leading-4 font-bold">
      {t('status.failed')}
      {card.message ? `: ${card.message}` : ''}
    </p>
  );
}
