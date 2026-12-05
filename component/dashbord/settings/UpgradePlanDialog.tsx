// component/dashbord/settings/UpgradePlanDialog.tsx
// The plans side by side: pay for a higher one (Paymob), or move to a lower one
// at the end of the period.
'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Check, Loader2, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';

import { thinScrollbar } from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { can } from '@/lib/auth/permissions';
import { useSession } from '@/lib/auth/session';
import {
  isHigherPlan,
  PLAN_CURRENCY,
  PLAN_FEATURES,
  useBilling,
  useCheckout,
  useSubscriptionChange,
  type Plan,
  type PlanId,
} from '@/lib/billing/hooks';
import { useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

type Props = { open: boolean; onClose: () => void };

export function UpgradePlanDialog({ open, onClose }: Props) {
  const t = useTranslations('Settings.subscription');
  const format = useFormatter();
  const money = useMoney();
  const errorMessage = useApiErrorMessage();
  const user = useSession();
  const billing = useBilling();
  const checkout = useCheckout();
  const change = useSubscriptionChange();
  // The plan whose button was pressed (its spinner).
  const [busy, setBusy] = useState<PlanId | null>(null);

  const isOwner = can(user.role, 'settings');
  const data = billing.data;
  const current = data?.plan ?? 'free';
  const sub = data?.subscription ?? null;
  const num = (n: number) => format.number(n, { numberingSystem: 'latn' });
  const day = (iso: string) =>
    format.dateTime(new Date(`${iso}T00:00:00Z`), { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn', timeZone: 'UTC' });
  const name = (id: PlanId) => t(`plans.${id}`);

  /** What choosing this plan does now, and the button's words. */
  function actionFor(plan: Plan): { label: string; run?: () => void; note?: string } {
    if (plan.id === current && sub?.status !== 'pastDue') return { label: t('upgradeDialog.currentPlan') };
    // A higher plan, or paying a renewal that wasn't charged: Paymob's page.
    if (plan.id !== 'free' && (isHigherPlan(plan.id, current) || sub?.status === 'pastDue')) {
      const paid = plan.id;
      return {
        label: sub?.status === 'pastDue' ? t('upgradeDialog.payFor', { plan: name(paid) }) : t('upgradeDialog.upgradeTo', { plan: name(paid) }),
        note: sub?.status === 'active' ? t('upgradeDialog.prorated') : undefined,
        run: () => {
          setBusy(paid);
          checkout.mutate(paid, {
            onError: (error) => {
              setBusy(null);
              toast.error(errorMessage(error));
            },
          });
        },
      };
    }
    if (!sub) return { label: t('upgradeDialog.lowerPlan') };
    // Lower: from the end of the period (free = cancel).
    if (plan.id === 'free') {
      if (sub.cancelAtPeriodEnd) return { label: t('upgradeDialog.scheduled', { date: day(sub.periodEnd) }) };
      return {
        label: t('upgradeDialog.backToFreeOn', { date: day(sub.periodEnd) }),
        run: () =>
          change.mutate(
            { kind: 'cancel' },
            {
              onSuccess: () => {
                toast.success(t('toasts.cancelled', { date: day(sub.periodEnd) }));
                onClose();
              },
              onError: (error) => toast.error(errorMessage(error)),
            },
          ),
      };
    }
    if (sub.nextPlan === plan.id) return { label: t('upgradeDialog.scheduled', { date: day(sub.periodEnd) }) };
    return {
      label: t('upgradeDialog.downgradeOn', { plan: name(plan.id), date: day(sub.periodEnd) }),
      run: () =>
        change.mutate(
          { kind: 'downgrade', plan: 'pro' },
          {
            onSuccess: () => {
              toast.success(t('toasts.downgraded', { plan: name(plan.id), date: day(sub.periodEnd) }));
              onClose();
            },
            onError: (error) => toast.error(errorMessage(error)),
          },
        ),
    };
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'border-line bg-canvas rounded-[28px] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-6 overflow-x-hidden overflow-y-auto border p-5 shadow-[0_24px_70px_rgba(14,24,48,0.2)] sm:max-w-5xl sm:p-8',
          thinScrollbar,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('upgradeDialog.close')}
          className="text-muted hover:bg-white/70 dark:hover:bg-surface hover:text-ink focus-visible:ring-brand/30 absolute end-4 top-4 rounded-full p-2 transition-colors outline-none focus-visible:ring-2"
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        <DialogHeader className="pe-10 text-start">
          <span className="bg-brand-soft text-brand flex size-11 items-center justify-center rounded-2xl">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle className="text-ink text-xl font-black">{t('upgradeDialog.title')}</DialogTitle>
          <DialogDescription className="text-muted text-sm leading-6">
            {isOwner ? t('upgradeDialog.description') : t('ownerOnly')}
          </DialogDescription>
        </DialogHeader>

        {!data ? (
          <div className="text-muted flex justify-center py-16">
            <Loader2 className="size-6 animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {data.plans.map((plan) => {
              const isCurrent = plan.id === current;
              const isFeatured = plan.id === 'pro';
              const action = actionFor(plan);
              const enabled = isOwner && Boolean(action.run) && !checkout.isPending && !change.isPending;

              return (
                <div
                  key={plan.id}
                  className={cn(
                    'flex flex-col rounded-[24px] border p-5 shadow-[0_12px_30px_rgba(14,24,48,0.06)] sm:p-6',
                    isFeatured
                      ? 'border-brand bg-brand text-white shadow-[0_20px_50px_rgba(30,70,160,0.2)]'
                      : 'border-line bg-surface text-ink',
                  )}
                >
                  <div className="mb-5 flex min-h-8 items-center justify-between gap-2">
                    <h3 className={cn('text-lg font-extrabold', isFeatured ? 'text-white' : 'text-ink')}>{name(plan.id)}</h3>
                    {(isCurrent || isFeatured) && (
                      <span
                        className={cn(
                          'rounded-full px-3 py-1 text-[10px] font-bold',
                          isFeatured ? 'border border-white/30 bg-white/10 text-white' : 'bg-brand-soft text-brand',
                        )}
                      >
                        {isCurrent ? t('upgradeDialog.currentBadge') : t('upgradeDialog.popular')}
                      </span>
                    )}
                  </div>

                  <p className={cn('text-3xl font-black', isFeatured ? 'text-white' : 'text-ink')}>
                    {plan.price === 0 ? t('upgradeDialog.free') : money(plan.price, PLAN_CURRENCY)}
                    {plan.price > 0 && (
                      <span className={cn('ms-1 text-xs font-semibold', isFeatured ? 'text-brand-mint' : 'text-muted')}>
                        {t('upgradeDialog.perMonth')}
                      </span>
                    )}
                  </p>

                  <ul className={cn('mt-5 flex-1 space-y-3 border-t pt-5', isFeatured ? 'border-white/20' : 'border-line')}>
                    {PLAN_FEATURES[plan.id].map((key) => (
                      <li key={key} className={cn('flex items-start gap-2 text-sm', isFeatured ? 'text-brand-soft dark:text-white/90' : 'text-gray-700 dark:text-ink-2')}>
                        <span
                          className={cn(
                            'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full',
                            isFeatured ? 'bg-white/15 text-white' : 'bg-brand-soft text-brand',
                          )}
                        >
                          <Check className="size-3.5" aria-hidden="true" />
                        </span>
                        <span>{t(`upgradeDialog.features.${key}`, {
                            count: plan.users,
                            n: num(plan.users),
                            invoices: num(plan.invoicesPerMonth ?? 0),
                            month: num(plan.assistantMessages),
                            day: num(plan.assistantMessagesPerDay),
                            receipts: num(plan.receiptScansPerDay),
                          })}</span>
                      </li>
                    ))}
                  </ul>

                  {action.note && (
                    <p className={cn('mt-4 text-[11px] leading-5', isFeatured ? 'text-brand-mint' : 'text-muted')}>{action.note}</p>
                  )}
                  <Button
                    type="button"
                    disabled={!enabled}
                    onClick={action.run}
                    variant={action.run ? 'default' : 'outline'}
                    className={cn(
                      'mt-4 h-11 rounded-xl text-xs font-bold',
                      isFeatured && 'border-white bg-white text-brand hover:bg-brand-soft dark:text-brand-dark dark:hover:bg-white/90',
                      !isFeatured && action.run && 'bg-brand text-white hover:bg-brand-deep',
                      !isFeatured && !action.run && 'border-line bg-canvas text-ink',
                    )}
                  >
                    {busy === plan.id && checkout.isPending && <Loader2 className="size-4 animate-spin" />}
                    {action.label}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
