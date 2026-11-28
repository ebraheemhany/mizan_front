// lib/products/hooks.ts
// Products & services catalog (backend /api/products) as TanStack Query hooks,
// plus conversion between the API shape and the shape the products UI uses.
'use client';

import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { CatalogItem, ItemCategory, ItemType } from '@/lib/mock/products';
import { queryKeys } from '@/lib/query/keys';
import type { ItemFormValues } from '@/lib/validations/products';

export type ApiProduct = {
  id: string;
  name: string;
  type: ItemType;
  code: string;
  /** Money as a 2-decimal string, e.g. "1850.00". */
  price: string;
  /** Percent as a 2-decimal string, e.g. "14.00". */
  taxRate: string;
  category: ItemCategory;
  stock: number | null;
  lowStockAt: number | null;
  etaCodeType: 'GS1' | 'EGS' | null;
  etaCode: string | null;
  etaUnit: string | null;
  /** Unit cost, up to 4 decimals ("115.5"); null: not known. */
  cost: string | null;
  usageCount: number;
  createdAt: string;
};

export type ProductListParams = {
  q?: string;
  type: 'all' | ItemType;
  category: 'all' | ItemCategory;
  /** low: products at or under their alert level (out of stock included). */
  stock?: 'all' | 'low';
  page: number;
  pageSize: number;
};

type ProductListResponse = {
  items: ApiProduct[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<'all' | ItemType | 'low', number>;
};

/** What the backend accepts. Money stays a string so nothing is rounded on the way. */
export type ProductInput = {
  name: string;
  type: ItemType;
  code: string;
  price: string;
  taxRate: string;
  category: ItemCategory;
  stock?: string;
  lowStockAt?: string;
  /** Unit cost; '' clears. */
  cost?: string;
  // E-invoicing (ETA); '' clears.
  etaCodeType?: string;
  etaCode?: string;
  etaUnit?: string;
};

/** API product -> the shape the existing table and sheet use. */
export function toUiItem(p: ApiProduct): CatalogItem {
  return {
    id: p.id,
    name: p.name,
    type: p.type,
    code: p.code,
    // For display only; money calculations happen on the backend.
    price: Number(p.price),
    taxRate: Number(p.taxRate),
    category: p.category,
    stock: p.stock ?? undefined,
    lowStockAt: p.lowStockAt ?? undefined,
    cost: p.cost === null ? undefined : Number(p.cost),
    etaCodeType: p.etaCodeType ?? undefined,
    etaCode: p.etaCode ?? undefined,
    etaUnit: p.etaUnit ?? undefined,
    usageCount: p.usageCount,
  };
}

/**
 * The add/edit form -> the API body (stock only for products). The stock is sent when a
 * product is added (its opening quantity); after that it moves only through the stock sheet,
 * so an edit made on a stale screen can't overwrite sales made meanwhile.
 */
export function formToInput(values: ItemFormValues, { withStock = true }: { withStock?: boolean } = {}): ProductInput {
  const input: ProductInput = {
    name: values.name.trim(),
    type: values.type,
    code: values.code.trim(),
    price: values.price.trim(),
    taxRate: values.taxRate.trim(),
    category: values.category,
    cost: values.cost.trim(),
    etaCodeType: values.etaCodeType,
    etaCode: values.etaCode.trim(),
    etaUnit: values.etaUnit,
  };
  if (values.type === 'product') {
    if (withStock) input.stock = values.stock.trim() || '0';
    input.lowStockAt = values.lowStockAt.trim() || '0';
  }
  return input;
}

function toQueryString(params: Partial<ProductListParams>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '' || value === 'all') continue;
    search.set(key, String(value));
  }
  const s = search.toString();
  return s ? `?${s}` : '';
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export function useProducts(params: ProductListParams) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => api<ProductListResponse>(`/api/products${toQueryString(params)}`),
    placeholderData: keepPreviousData,
  });
}

/** Suggested code for a new item of this type (SRV-015, PRD-078...). */
export function useNextProductCode(type: ItemType, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.products.nextCode(type),
    queryFn: async () => (await api<{ code: string }>(`/api/products/next-code?type=${type}`)).code,
    enabled,
    // Always ask again when the sheet opens: someone may have added items since.
    staleTime: 0,
  });
}

// ---------------------------------------------------------------------------
// Mutations: each one refreshes every products query (lists, counts, next code).
// ---------------------------------------------------------------------------

function useInvalidateProducts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
}

export function useCreateProduct() {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (input: ProductInput) => api<{ product: ApiProduct }>('/api/products', { method: 'POST', body: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateProduct() {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProductInput }) =>
      api<{ product: ApiProduct }>(`/api/products/${id}`, { method: 'PATCH', body: input }),
    onSuccess: invalidate,
  });
}

export function useDeleteProduct() {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (id: string) => api(`/api/products/${id}`, { method: 'DELETE' }),
    onSettled: invalidate,
  });
}

// ---------------------------------------------------------------------------
// Stock: the log, and goods received / a count / damage
// ---------------------------------------------------------------------------

export type StockMovementKind =
  | 'opening'
  | 'sale'
  | 'saleCancelled'
  | 'returned'
  | 'returnRemoved'
  | 'received'
  | 'counted'
  | 'damaged';

export type StockMovement = {
  id: string;
  kind: StockMovementKind;
  date: string;
  /** Signed, 3 decimals as a string: "-4.000". */
  quantity: string;
  balance: string;
  note: string | null;
  at: string;
  by: string | null;
  invoice: { number: number; displayNumber: string; customer: string } | null;
  creditNote: string | null;
  /** The cost per unit it moved at, and the value it moved in or out (signed); null: no cost. */
  unitCost: string | null;
  value: string | null;
  /** Goods received as a purchase: its supplier, and whether it's still owed. */
  purchase: { id: string; vendor: string | null; due: boolean } | null;
};

type MovementsPage = { items: StockMovement[]; total: number; page: number; pageSize: number };
const MOVEMENTS_PAGE = 15;

/** A product's stock log, newest first, a page at a time ("show older"). */
export function useStockMovements(id: string | null) {
  return useInfiniteQuery({
    queryKey: queryKeys.products.movements(id ?? ''),
    queryFn: ({ pageParam }) =>
      api<MovementsPage>(`/api/products/${id}/movements?page=${pageParam}&pageSize=${MOVEMENTS_PAGE}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    enabled: id !== null,
  });
}

export type StockAdjustment = {
  /** received: + quantity; damaged: - quantity; counted: quantity is what's on hand. */
  kind: 'received' | 'counted' | 'damaged';
  quantity: string;
  date?: string;
  note?: string;
  /** Goods received at a cost: a purchase (cost per unit before VAT, how it was paid, from whom, its VAT). */
  unitCost?: string;
  paidFrom?: 'cash' | 'bank' | 'card' | 'due';
  vendor?: string;
  dueDate?: string;
  vat?: string;
};

export function useAdjustStock() {
  const invalidate = useInvalidateProducts();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: StockAdjustment }) =>
      api<{ product: ApiProduct }>(`/api/products/${id}/stock`, { method: 'POST', body }),
    onSuccess: () => {
      void invalidate();
      // The dashboard's "running low" card; a purchase is an expense (and maybe owed to a supplier).
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
}

/** One item (a line's linked product: its code and what's on hand). */
export function useProduct(id: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.products.detail(id ?? ''),
    queryFn: async () => (await api<{ product: ApiProduct }>(`/api/products/${id}`)).product,
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

/** The catalog picker: items matching what's typed (name or code), a few at a time. */
export function useCatalogSearch(q: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.products.search(q),
    queryFn: async () =>
      (await api<ProductListResponse>(`/api/products?pageSize=8${q ? `&q=${encodeURIComponent(q)}` : ''}`)).items,
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useImportProducts() {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (products: ProductInput[]) =>
      api<{ created: number }>('/api/products/import', { method: 'POST', body: { products } }),
    onSuccess: invalidate,
  });
}
