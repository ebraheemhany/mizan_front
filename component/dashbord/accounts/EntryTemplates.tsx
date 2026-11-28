// component/dashbord/accounts/EntryTemplates.tsx
// "Ready-made entry" at the top of a new manual entry: the movement, the amount and the
// money account; applying it fills the description and the two lines below.
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { LedgerAccount } from '@/lib/ledger/hooks';
import { cn } from '@/lib/utils';
import { toCents } from '@/lib/validations/journal-entry';
import { ENTRY_TEMPLATES, MONEY_KEYS, type EntryTemplate } from './entry-templates';
import { useAccountName, useNum } from './ledger-ui';

export type TemplateLines = {
  description: string;
  lines: { accountId: string; debit: string; credit: string }[];
};

const fieldClass =
  'border-line-strong hover:border-brand/50 focus-visible:border-brand focus-visible:ring-brand/15 h-11 w-full rounded-btn border bg-surface px-3 text-xs outline-none transition-colors focus-visible:outline-none focus-visible:ring-2';

export default function EntryTemplates({
  accounts,
  onApply,
}: {
  accounts: LedgerAccount[];
  onApply: (filled: TemplateLines) => void;
}) {
  const t = useTranslations('Accounts.manual.templates');
  const accountName = useAccountName();
  const num = useNum();
  const byKey = (key: string) => accounts.find((a) => a.key === key);
  const money = MONEY_KEYS.map(byKey).filter((a): a is LedgerAccount => a !== undefined);

  // Only the movements this company's chart has the accounts for.
  const available = ENTRY_TEMPLATES.filter((tpl) =>
    tpl.kind === 'transfer' ? money.length >= 2 : money.length > 0 && byKey(tpl.other) !== undefined,
  );

  const [chosen, setChosen] = useState<EntryTemplate | null>(null);
  const [applied, setApplied] = useState<EntryTemplate['id'] | null>(null);
  const [amount, setAmount] = useState('');
  const [moneyId, setMoneyId] = useState('');
  const [toId, setToId] = useState('');

  if (available.length === 0) return null;

  function choose(tpl: EntryTemplate) {
    setChosen(tpl);
    setAmount('');
    setMoneyId(money[0]?.id ?? '');
    // A transfer goes from the first money account to the second, unless changed.
    setToId(money[1]?.id ?? '');
  }

  const plain = amount.replace(/,/g, '').trim();
  const amountValid = /^\d{1,12}(\.\d{1,2})?$/.test(plain) && toCents(plain) > 0;

  // The two lines this template makes: debit first, credit second.
  let debitAccount: LedgerAccount | undefined;
  let creditAccount: LedgerAccount | undefined;
  if (chosen) {
    const moneyAccount = accounts.find((a) => a.id === moneyId);
    if (chosen.kind === 'transfer') {
      debitAccount = accounts.find((a) => a.id === toId);
      creditAccount = moneyAccount;
    } else if (chosen.kind === 'in') {
      debitAccount = moneyAccount;
      creditAccount = byKey(chosen.other);
    } else {
      debitAccount = byKey(chosen.other);
      creditAccount = moneyAccount;
    }
  }
  const sameAccount = !!debitAccount && debitAccount.id === creditAccount?.id;
  const ready = !!chosen && amountValid && !!debitAccount && !!creditAccount && !sameAccount;

  function apply() {
    if (!ready || !chosen || !debitAccount || !creditAccount) return;
    const description =
      chosen.kind === 'transfer'
        ? t('items.transfer.memo', { from: accountName(creditAccount), to: accountName(debitAccount) })
        : t(`items.${chosen.id}.memo`);
    onApply({
      description,
      lines: [
        { accountId: debitAccount.id, debit: plain, credit: '' },
        { accountId: creditAccount.id, debit: '', credit: plain },
      ],
    });
    setApplied(chosen.id);
    setChosen(null);
  }

  const moneyChoice = (value: string, onChange: (id: string) => void, label: string) => (
    <div>
      <span className="text-muted mb-1.5 block text-xs">{label}</span>
      <div className="flex flex-wrap gap-2">
        {money.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={value === a.id}
            onClick={() => onChange(a.id)}
            className={cn(
              'rounded-btn border px-3 py-2 text-xs font-bold transition-colors',
              value === a.id ? 'border-brand bg-brand-soft/60 text-brand-deep' : 'border-line-strong bg-surface text-ink-2 hover:bg-canvas',
            )}
          >
            {accountName(a)}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section className="rounded-card border-line bg-surface border p-4">
      <div className="flex items-start gap-2.5">
        <Sparkles className="text-brand mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-ink text-sm font-extrabold">{t('title')}</p>
          <p className="text-muted mt-0.5 text-[11px] leading-5">{t('hint')}</p>
        </div>
      </div>

      {applied && !chosen ? (
        <div className="bg-brand-soft/50 border-brand/15 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5">
          <p className="text-body text-xs leading-5">{t('applied', { name: t(`items.${applied}.label`) })}</p>
          <button type="button" onClick={() => setApplied(null)} className="text-brand text-xs font-bold hover:underline">
            {t('another')}
          </button>
        </div>
      ) : chosen ? (
        <div className="mt-3 space-y-3">
          <p className="text-ink text-xs font-extrabold">{t(`items.${chosen.id}.label`)}</p>
          <label className="block">
            <span className="text-muted mb-1.5 block text-xs">{t('amount')}</span>
            <input
              inputMode="decimal"
              dir="ltr"
              placeholder="0.00"
              autoComplete="off"
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={cn(fieldClass, 'text-start tabular-nums')}
            />
          </label>
          {chosen.kind === 'transfer' ? (
            <>
              {moneyChoice(moneyId, setMoneyId, t('from'))}
              {moneyChoice(toId, setToId, t('to'))}
            </>
          ) : (
            moneyChoice(moneyId, setMoneyId, chosen.kind === 'in' ? t('moneyIn') : t('moneyOut'))
          )}

          {sameAccount ? (
            <p className="text-danger text-xs font-semibold">{t('sameAccount')}</p>
          ) : (
            debitAccount &&
            creditAccount && (
              <p className="bg-canvas/70 text-body rounded-xl px-3 py-2 text-xs leading-6">
                {t('preview', {
                  debit: accountName(debitAccount),
                  credit: accountName(creditAccount),
                  amount: amountValid ? num(toCents(plain) / 100) : '…',
                })}
              </p>
            )
          )}

          <div className="flex gap-2">
            <Button type="button" disabled={!ready} onClick={apply} className="rounded-btn bg-brand hover:bg-brand-deep h-10 flex-1 gap-2 text-xs font-bold text-white">
              {t('apply')}
            </Button>
            <Button type="button" variant="outline" onClick={() => setChosen(null)} className="rounded-btn border-line-strong h-10 gap-2 px-4 text-xs font-bold">
              <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />
              {t('back')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {available.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => choose(tpl)}
              className="border-line-strong bg-surface hover:border-brand/40 hover:bg-brand-soft/40 rounded-xl border px-3 py-2.5 text-start transition-colors"
            >
              <span className="text-ink flex items-center gap-2 text-xs font-bold">
                <tpl.icon className="text-brand size-4 shrink-0" aria-hidden="true" />
                {t(`items.${tpl.id}.label`)}
              </span>
              <span className="text-muted mt-0.5 block text-[11px] leading-5">{t(`items.${tpl.id}.hint`)}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
