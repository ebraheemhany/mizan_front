// component/dashbord/accounts/entry-templates.ts
// Ready-made manual entries for the usual movements that don't come from a document:
// pick one, give the amount and the money account, and the debit and credit lines are
// filled in the right places (the form below stays editable).
import {
  ArrowLeftRight,
  Banknote,
  HandCoins,
  Landmark,
  Package,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Undo2,
  type LucideIcon,
} from 'lucide-react';

/** Where money sits: the accounts a template takes money into or out of. */
export const MONEY_KEYS = ['cashbox', 'bank', 'wallet'] as const;
export type MoneyKey = (typeof MONEY_KEYS)[number];

export type EntryTemplate = {
  id: 'capital' | 'transfer' | 'drawings' | 'loanIn' | 'loanRepay' | 'insurance' | 'payrollTax' | 'asset' | 'otherIncome';
  icon: LucideIcon;
} & (
  /** Money comes in: Dr the money account / Cr `other`. */
  | { kind: 'in'; other: string }
  /** Money goes out: Dr `other` / Cr the money account. */
  | { kind: 'out'; other: string }
  /** Between two money accounts: Dr "to" / Cr "from". */
  | { kind: 'transfer' }
);

export const ENTRY_TEMPLATES: EntryTemplate[] = [
  { id: 'capital', icon: Landmark, kind: 'in', other: 'capital' },
  { id: 'transfer', icon: ArrowLeftRight, kind: 'transfer' },
  { id: 'drawings', icon: HandCoins, kind: 'out', other: 'drawings' },
  { id: 'loanIn', icon: Banknote, kind: 'in', other: 'loans' },
  { id: 'loanRepay', icon: Undo2, kind: 'out', other: 'loans' },
  { id: 'insurance', icon: ShieldCheck, kind: 'out', other: 'socialInsurance' },
  { id: 'payrollTax', icon: Receipt, kind: 'out', other: 'payrollTax' },
  { id: 'asset', icon: Package, kind: 'out', other: 'fixedAssets' },
  { id: 'otherIncome', icon: TrendingUp, kind: 'in', other: 'otherIncome' },
];
