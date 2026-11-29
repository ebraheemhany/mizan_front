// lib/admin/hooks.ts
// The platform admin pages (backend /api/admin, Mizan's own staff only): every company,
// its plan and how much it uses Mizan. Counts and dates only, nothing from inside a company.
'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';

export type PlanId = 'free' | 'pro' | 'business';
export type SubscriptionStatus = 'active' | 'pastDue' | 'ended';

export type AdminOverview = {
  companies: { total: number; newThisMonth: number; newLast7Days: number; active7Days: number; active30Days: number };
  users: number;
  plans: Record<PlanId, number>;
  subscriptions: { paying: number; pastDue: number; cancelling: number };
  /** Mizan's own revenue (EGP). Amounts are decimal strings. */
  revenue: { currency: string; monthlyRecurring: string; thisMonth: string; total: string };
  desktopCompanies30Days: number;
};

export type AdminCompanyRow = {
  id: string;
  name: string;
  createdAt: string;
  currency: string;
  owner: { name: string | null; email: string } | null;
  plan: PlanId;
  subscription: { status: SubscriptionStatus; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean } | null;
  users: number;
  customers: number;
  invoices: number;
  invoicesThisMonth: number;
  lastActiveAt: string | null;
};

export type AdminSort = 'newest' | 'oldest' | 'active' | 'usage' | 'name';
export type AdminCompaniesParams = { q: string; plan: 'all' | PlanId; sort: AdminSort; page: number };

export type AdminCompanies = {
  companies: AdminCompanyRow[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<'all' | PlanId, number>;
};

export type AdminCompanyDetail = {
  company: {
    id: string;
    name: string;
    createdAt: string;
    currency: string;
    phone: string | null;
    address: string | null;
    taxNumber: string | null;
    commercialRegister: string | null;
  };
  plan: {
    id: PlanId;
    price: number;
    users: { used: number; limit: number };
    invoicesThisMonth: { used: number; limit: number | null };
    /** The assistant (Claude): messages against the plan, and the tokens Mizan pays for (older servers: missing). */
    assistantThisMonth?: {
      used: number;
      limit: number;
      tokens: { input: number; output: number; cacheRead: number; cacheWrite: number } | null;
    };
  };
  subscription: {
    plan: PlanId;
    status: SubscriptionStatus;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
    nextPlan: PlanId | null;
    card: { brand: string | null; masked: string } | null;
    renewalAttempts: number;
  } | null;
  members: {
    id: string;
    fullName: string;
    email: string;
    role: 'owner' | 'accountant' | 'sales' | 'viewer' | 'custom';
    createdAt: string;
    emailVerified: boolean;
    google: boolean;
    password: boolean;
    lastActiveAt: string | null;
    desktop: boolean;
  }[];
  usage: Record<
    'customers' | 'products' | 'invoices' | 'invoicesThisMonth' | 'quotes' | 'payments' | 'expenses' | 'recurring' | 'deals' | 'tasks' | 'employees',
    number
  >;
  activity: { days: { day: string; count: number }[] };
  billing: {
    number: string;
    kind: 'subscribe' | 'upgrade' | 'renewal';
    plan: PlanId;
    amount: string;
    currency: string;
    status: 'pending' | 'paid' | 'failed';
    automatic: boolean;
    /** Recorded by Mizan's staff for a payment outside Paymob, with their note. */
    manual: boolean;
    note: string | null;
    createdAt: string;
    paidAt: string | null;
    periodStart: string | null;
    periodEnd: string | null;
  }[];
};

const adminKeys = {
  all: ['admin'] as const,
  overview: ['admin', 'overview'] as const,
  companies: (params: AdminCompaniesParams) => ['admin', 'companies', params] as const,
  company: (id: string) => ['admin', 'company', id] as const,
};

export function useAdminOverview() {
  return useQuery({ queryKey: adminKeys.overview, queryFn: () => api<AdminOverview>('/api/admin/overview') });
}

export function useAdminCompanies(params: AdminCompaniesParams) {
  return useQuery({
    queryKey: adminKeys.companies(params),
    queryFn: () => {
      const search = new URLSearchParams({ plan: params.plan, sort: params.sort, page: String(params.page) });
      if (params.q.trim()) search.set('q', params.q.trim());
      return api<AdminCompanies>(`/api/admin/companies?${search}`);
    },
    // The table stays while the next page or search loads.
    placeholderData: keepPreviousData,
  });
}

export function useAdminCompany(id: string) {
  return useQuery({ queryKey: adminKeys.company(id), queryFn: () => api<AdminCompanyDetail>(`/api/admin/companies/${id}`) });
}

export type ActivateSubscriptionInput = {
  plan: Exclude<PlanId, 'free'>;
  months: number;
  /** What the company paid, in EGP. */
  amount: string;
  note?: string;
};

/**
 * Ends a company's plan: "now" (back to free at once) or "periodEnd" (runs to the end of
 * what is paid, then doesn't renew). A renewal that wasn't paid ends at once either way.
 */
export function useEndSubscription(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (when: 'now' | 'periodEnd') =>
      api<AdminCompanyDetail>(`/api/admin/companies/${companyId}/subscription/end`, { method: 'POST', body: { when } }),
    onSuccess: (company) => {
      queryClient.setQueryData(adminKeys.company(companyId), company);
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/**
 * A plan the company paid for outside Paymob (cash, a transfer): the same plan is
 * extended from the end of its paid period, another one starts today.
 */
export function useActivateSubscription(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ActivateSubscriptionInput) =>
      api<AdminCompanyDetail>(`/api/admin/companies/${companyId}/subscription`, { method: 'POST', body: input }),
    onSuccess: (company) => {
      queryClient.setQueryData(adminKeys.company(companyId), company);
      // The overview and the companies table count plans and revenue too.
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

// ---------------------------------------------------------------------------
// Database backups (emailed to Mizan's staff every night)
// ---------------------------------------------------------------------------

export type BackupRun = {
  id: string;
  /** The Cairo day it is for. */
  day: string;
  status: 'sent' | 'failed';
  /** The encrypted file's size and how many emails it took. */
  bytes: number;
  parts: number;
  rows: number;
  error: string | null;
  /** Taken from the admin page rather than by the nightly job. */
  manual: boolean;
  createdAt: string;
};

export function useBackups() {
  return useQuery({
    queryKey: ['admin', 'backups'] as const,
    queryFn: () => api<{ enabled: boolean; runs: BackupRun[] }>('/api/admin/backups'),
    // An older server without backups: the card just doesn't show.
    retry: false,
  });
}

/** Takes a backup now and emails it. */
export function useRunBackup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<{ run: BackupRun }>('/api/admin/backups', { method: 'POST' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'backups'] }),
  });
}

/** How full the database is (Railway's free plan has a small disk). */
export type StorageUsage = {
  usedBytes: number;
  limitBytes: number;
  percent: number;
  tables: { name: string; bytes: number }[];
};

export function useStorage() {
  return useQuery({
    queryKey: ['admin', 'storage'] as const,
    queryFn: () => api<StorageUsage>('/api/admin/storage'),
    retry: false,
  });
}
