// lib/expenses/hooks.ts
// Expenses API (backend /api/expenses) as TanStack Query hooks, plus conversion
// to the Expense shape the existing table, notifications and search use.
'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, apiBlob, apiUpload } from '@/lib/api/client';
import { can } from '@/lib/auth/permissions';
import { useSession } from '@/lib/auth/session';
import { showFile } from '@/lib/files';
import type { Expense, ExpenseCategory, ExpenseSource } from '@/lib/mock/expenses';
import { queryKeys } from '@/lib/query/keys';

export type ApiExpense = {
  id: string;
  title: string;
  category: ExpenseCategory;
  /** Money as a 2-decimal string. */
  amount: string;
  date: string;
  status: 'paid' | 'due';
  paidFrom: ExpenseSource | null;
  dueDate: string | null;
  vendor: string | null;
  /** The supplier as it is now; null when none (vendor keeps the name it had). */
  supplier?: { id: string; name: string } | null;
  /** The VAT included in amount, 2-decimal string ("0.00" when none). */
  vat?: string;
  createdAt: string;
  receipt?: { contentType: string; size: number; name: string | null } | null;
  /** Goods received into stock with this purchase. */
  stock?: { productId: string; product: string; quantity: string } | null;
};

export type ExpenseListParams = {
  q?: string;
  category: 'all' | ExpenseCategory;
  period: 'all' | 'thisMonth' | 'lastMonth' | 'thisYear';
  page: number;
  pageSize: number;
};

export type ExpenseStats = {
  /** The current business month, "YYYY-MM". */
  month: string;
  total: number;
  prevTotal: number;
  changePct: number | null;
  /** Also the month's cost of goods sold and stock lost (costOfGoods, stockLoss). */
  byCategory: { key: ExpenseCategory | 'costOfGoods' | 'stockLoss'; amount: number; share: number }[];
  due: number;
  dueCount: number;
  dueVendors: number;
  revenue: number;
  netProfit: number;
};

export type NewExpense = {
  title: string;
  amount: string;
  category: ExpenseCategory;
  date: string;
  /** Paid now (from paidFrom), or due: owed to the supplier until paid. */
  status: 'paid' | 'due';
  paidFrom?: ExpenseSource;
  dueDate?: string;
  /** A supplier's name: the one in the list, or a new one the server adds. */
  vendor?: string;
  /** The VAT included in amount. */
  vat?: string;
};

export function toUiExpense(e: ApiExpense): Expense {
  return {
    id: e.id,
    date: e.date,
    title: e.title,
    category: e.category,
    // For display only; totals are worked out by the backend.
    amount: Number(e.amount),
    status: e.status,
    paidFrom: e.paidFrom ?? undefined,
    dueDate: e.dueDate ?? undefined,
    vendor: e.supplier?.name ?? e.vendor ?? undefined,
    supplierId: e.supplier?.id,
    vat: Number(e.vat ?? 0),
    receipt: e.receipt ?? null,
    stock: e.stock ? { productId: e.stock.productId, product: e.stock.product, quantity: Number(e.stock.quantity) } : null,
  };
}

// ---------------------------------------------------------------------------
// Receipts (an image or a PDF per expense)
// ---------------------------------------------------------------------------

/** What a receipt may be (the server checks the file itself too). */
export const RECEIPT_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;

/** A file that can't be a receipt: the error key, or null when it's fine. */
/** What a receipt photo says, checked by the server (null: not read clearly; nothing guessed). */
export type ReceiptSuggestion = {
  title: string | null;
  vendor: string | null;
  amount: string | null;
  vat: string | null;
  date: string | null;
  category: ExpenseCategory | null;
  currency: string | null;
};
type ScanQuota = { available: boolean; used: number; limit: number };

/** Whether reading receipts is on, and today's share of it. */
export function useScanQuota() {
  return useQuery({
    queryKey: [...queryKeys.expenses.all, 'scan-quota'],
    queryFn: async () => (await api<{ quota: ScanQuota }>('/api/expenses/scan')).quota,
    staleTime: 60_000,
  });
}

/** Reads a receipt photo (already shrunk) into suggestions for the form; nothing is saved. */
export const scanReceipt = (photo: Blob) =>
  apiUpload<{ suggestion: ReceiptSuggestion; quota: { used: number; limit: number } }>('/api/expenses/scan', photo, 'receipt.jpg', 'POST');

/**
 * A photo made small enough to read quickly (the long side at most 1600px, JPEG): phone
 * photos are several MB. Turned upright from the camera's orientation. The original when it
 * can't be decoded here (it's then sent as it is).
 */
export async function shrinkPhoto(file: File, max = 1600): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return blob ?? file;
  } catch {
    return file;
  }
}

export const receiptProblem = (file: File) =>
  !RECEIPT_TYPES.includes(file.type) ? 'receiptType' : file.size > RECEIPT_MAX_BYTES ? 'receiptSize' : null;

export function useAttachReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      apiUpload(`/api/expenses/${id}/receipt`, file, file.name),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all }),
  });
}

export function useRemoveReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/expenses/${id}/receipt`, { method: 'DELETE' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all }),
  });
}

/** Shows an expense's receipt once it arrives (a new tab, or the computer's viewer in the desktop app). */
export function openReceipt(id: string) {
  return showFile(() => apiBlob(`/api/expenses/${id}/receipt`), 'receipt');
}

function toQueryString(params: Partial<ExpenseListParams>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    // 'all' means "no filter" only for the choice filters; a search for the text "all" is sent.
    if (value === 'all' && key !== 'q') continue;
    search.set(key, String(value));
  }
  const s = search.toString();
  return s ? `?${s}` : '';
}

type ListResponse = { items: ApiExpense[]; total: number; all: number; page: number; pageSize: number };

export function useExpenseList(params: ExpenseListParams) {
  return useQuery({
    queryKey: queryKeys.expenses.list(params),
    queryFn: () => api<ListResponse>(`/api/expenses${toQueryString(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useExpenseStats() {
  return useQuery({
    queryKey: queryKeys.expenses.stats,
    queryFn: async (): Promise<ExpenseStats> => {
      const { stats } = await api<{
        stats: Omit<ExpenseStats, 'total' | 'prevTotal' | 'due' | 'revenue' | 'netProfit' | 'byCategory'> & {
          total: string;
          prevTotal: string;
          due: string;
          revenue: string;
          netProfit: string;
          byCategory: { category: ExpenseCategory | 'costOfGoods' | 'stockLoss'; amount: string; share: number }[];
        };
      }>('/api/expenses/stats');
      return {
        ...stats,
        total: Number(stats.total),
        prevTotal: Number(stats.prevTotal),
        due: Number(stats.due),
        revenue: Number(stats.revenue),
        netProfit: Number(stats.netProfit),
        byCategory: stats.byCategory.map((c) => ({ key: c.category, amount: Number(c.amount), share: c.share })),
      };
    },
  });
}

export async function fetchExpensesForExport(params: Omit<ExpenseListParams, 'page' | 'pageSize'>) {
  const { items } = await api<{ items: ApiExpense[] }>(`/api/expenses/export${toQueryString(params)}`);
  return items.map(toUiExpense);
}

/**
 * Expenses for the top bar (notifications for due ones, command search by title).
 * Only fetched for roles that may see expenses; everyone else gets an empty list.
 */
export function useExpenses() {
  const user = useSession();
  const allowed = can(user.role, 'expenses');
  const recent = useQuery({
    queryKey: queryKeys.expenses.list({ topBar: true }),
    queryFn: () => api<ListResponse>('/api/expenses?pageSize=100'),
    enabled: allowed,
    staleTime: 60_000,
  });
  const due = useQuery({
    queryKey: queryKeys.expenses.due,
    queryFn: async () => (await api<{ items: ApiExpense[] }>('/api/expenses/due')).items,
    enabled: allowed,
    staleTime: 60_000,
  });
  // A disabled query still returns what is cached: never hand it to a role that may not read expenses.
  if (!allowed) return { expenses: [] };
  // Due ones first (they may be older than the 100 most recent), without duplicates.
  const byId = new Map<string, ApiExpense>();
  for (const e of [...(due.data ?? []), ...(recent.data?.items ?? [])]) byId.set(e.id, e);
  return { expenses: [...byId.values()].map(toUiExpense) };
}

// ---------------------------------------------------------------------------
// Mutations: expenses also change the dashboard's expenses and net profit.
// ---------------------------------------------------------------------------

function useAfterExpenseChange() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    // The profit and loss report sums expenses.
    void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    // A supplier's totals and statement come from its expenses.
    void queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
  };
}

export function useAddExpense() {
  const after = useAfterExpenseChange();
  return useMutation({
    mutationFn: async (input: NewExpense) =>
      (await api<{ expense: ApiExpense }>('/api/expenses', { method: 'POST', body: input })).expense,
    onSuccess: after,
  });
}

/** A due expense has been paid (from the cash box, the bank or a card). */
export function usePayExpense() {
  const after = useAfterExpenseChange();
  return useMutation({
    mutationFn: ({ id, paidFrom }: { id: string; paidFrom: ExpenseSource }) =>
      api<{ expense: ApiExpense }>(`/api/expenses/${id}/pay`, { method: 'POST', body: { paidFrom } }),
    onSuccess: after,
  });
}

export function useDeleteExpense() {
  const after = useAfterExpenseChange();
  return useMutation({
    mutationFn: (id: string) => api(`/api/expenses/${id}`, { method: 'DELETE' }),
    onSettled: after,
  });
}
