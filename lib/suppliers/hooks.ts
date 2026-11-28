// lib/suppliers/hooks.ts
// Suppliers (backend /api/suppliers): who the company buys from, what it bought from each
// and what it still owes them (its expenses saved as due).
'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { ExpenseCategory, ExpenseSource } from '@/lib/mock/expenses';
import { queryKeys } from '@/lib/query/keys';

export type Supplier = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  taxNumber: string | null;
  notes: string | null;
  createdAt: string;
  /** Money as 2-decimal strings: everything bought (VAT included), paid, and still owed. */
  billed: string;
  paid: string;
  due: string;
  vat: string;
  expensesCount: number;
  lastExpenseDate: string | null;
};

export type SupplierExpense = {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: string;
  vat: string;
  date: string;
  status: 'paid' | 'due';
  dueDate: string | null;
  paidOn: string | null;
  paidFrom: ExpenseSource | null;
};

export type SupplierDetail = Supplier & { expenses: SupplierExpense[] };

export type SupplierInput = {
  name: string;
  phone?: string | null;
  email?: string | null;
  taxNumber?: string | null;
  notes?: string | null;
};

export function useSuppliers(q = '') {
  return useQuery({
    queryKey: queryKeys.suppliers.list(q),
    queryFn: () =>
      api<{ items: Supplier[]; totals: { count: number; due: string; owedTo: number } }>(
        `/api/suppliers${q ? `?q=${encodeURIComponent(q)}` : ''}`,
      ),
    placeholderData: keepPreviousData,
  });
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: queryKeys.suppliers.detail(id),
    queryFn: async () => (await api<{ supplier: SupplierDetail }>(`/api/suppliers/${id}`)).supplier,
  });
}

export function useSaveSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: SupplierInput }) =>
      (
        await api<{ supplier: Supplier }>(id ? `/api/suppliers/${id}` : '/api/suppliers', {
          method: id ? 'PATCH' : 'POST',
          body: input,
        })
      ).supplier,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
      // Expenses show the supplier's (new) name.
      void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
    },
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/suppliers/${id}`, { method: 'DELETE' }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all }),
  });
}
