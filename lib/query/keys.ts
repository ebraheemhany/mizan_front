// lib/query/keys.ts
// Every query key in the app lives here, so invalidating ("refetch everything
// about customers") is one import away and keys never drift between files.
//
// Convention for the modules to come:
//   customers: {
//     all: ['customers'] as const,
//     list: (filters) => ['customers', 'list', filters] as const,
//     detail: (id) => ['customers', 'detail', id] as const,
//   }

export const queryKeys = {
  session: ['session'] as const,
  team: {
    all: ['team'] as const,
    members: ['team', 'members'] as const,
    invitations: ['team', 'invitations'] as const,
    /** The owner's own roles (name + permissions). */
    roles: ['team', 'roles'] as const,
  },
  /** Names of everyone in the company (any role), for "assigned to" pickers. */
  teamDirectory: ['team-directory'] as const,
  customers: {
    all: ['customers'] as const,
    list: (params: object) => ['customers', 'list', params] as const,
    detail: (id: string) => ['customers', 'detail', id] as const,
  },
  invoices: {
    all: ['invoices'] as const,
    list: (params: object) => ['invoices', 'list', params] as const,
    stats: ['invoices', 'stats'] as const,
    detail: (ref: string | number) => ['invoices', 'detail', String(ref)] as const,
    /** Files attached to an invoice. */
    attachments: (ref: string) => ['invoices', 'attachments', ref] as const,
  },
  payments: {
    all: ["payments"] as const,
    list: (params: object) => ["payments", "list", params] as const,
    stats: ["payments", "stats"] as const,
    openInvoices: ["payments", "open-invoices"] as const,
  },
  dashboard: ["dashboard"] as const,
  expenses: {
    all: ['expenses'] as const,
    list: (params: object) => ['expenses', 'list', params] as const,
    stats: ['expenses', 'stats'] as const,
    due: ['expenses', 'due'] as const,
  },
  /** Financial reports; `period` null = the current month (the server's default). */
  reports: {
    all: ['reports'] as const,
    summary: (period: string | null) => ['reports', 'summary', period] as const,
    aging: ['reports', 'aging'] as const,
    vat: (period: string | null) => ['reports', 'vat', period] as const,
    statement: (customerId: string, period: string | null) => ['reports', 'statement', customerId, period] as const,
    balanceSheet: (period: string | null) => ['reports', 'balance-sheet', period] as const,
    cashFlow: (period: string | null) => ['reports', 'cash-flow', period] as const,
  },
  /**
   * Tasks: one list for the whole company (open ones + the last 60 days' completed ones),
   * shared by the tasks page, the notifications bell, the search and the sidebar badge.
   */
  tasks: {
    all: ['tasks'] as const,
    list: ['tasks', 'list'] as const,
  },
  /** Recurring invoice templates. */
  recurring: {
    all: ['recurring'] as const,
    list: (params: object) => ['recurring', 'list', params] as const,
    detail: (id: string) => ['recurring', 'detail', id] as const,
  },
  quotes: {
    all: ['quotes'] as const,
    list: (params: object) => ['quotes', 'list', params] as const,
    stats: ['quotes', 'stats'] as const,
    /** By number (/quotes/212) or id; both are cached after a change. */
    detail: (ref: string | number) => ['quotes', 'detail', String(ref)] as const,
  },
  /**
   * The books. Their automatic entries come from invoices, payments and expenses,
   * so any change to those refreshes everything under ledger.all.
   */
  ledger: {
    all: ['ledger'] as const,
    accounts: ['ledger', 'accounts'] as const,
    entries: (params: object) => ['ledger', 'entries', params] as const,
    trial: (month: string) => ['ledger', 'trial', month] as const,
    periods: ['ledger', 'periods'] as const,
  },
  /** The sales pipeline: one list for the whole board (and the sidebar count). */
  deals: {
    all: ['deals'] as const,
    list: ['deals', 'list'] as const,
  },
  /** The audit log (owner only). */
  audit: {
    all: ['audit'] as const,
    list: (params: object) => ['audit', 'list', params] as const,
  },
  /** Public: an invoice opened from its shareable link (no login). */
  publicInvoice: (token: string) => ['public-invoice', token] as const,
  /** A card payment started on a public invoice link (checking how it ended). */
  onlinePayment: (token: string, id: string) => ['public-invoice', token, 'checkout', id] as const,
  collections: {
    all: ['collections'] as const,
    setup: ['collections', 'setup'] as const,
    claims: (status: string) => ['collections', 'claims', status] as const,
  },
  /** Public: a quote opened from its shareable link (no login). */
  publicQuote: (token: string) => ['public-quote', token] as const,
  /** Company settings (currency, numbering, details...). */
  settings: ['settings'] as const,
  /** The plan, its limits and the subscription's payments. */
  billing: {
    all: ['billing'] as const,
    summary: ['billing', 'summary'] as const,
    payments: ['billing', 'payments'] as const,
    payment: (id: string) => ['billing', 'payment', id] as const,
  },
  products: {
    all: ['products'] as const,
    list: (params: object) => ['products', 'list', params] as const,
    nextCode: (type: string) => ['products', 'next-code', type] as const,
    /** A product's stock log (refreshed with everything else under 'products'). */
    movements: (id: string) => ['products', 'movements', id] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
    /** The catalog picker on invoice, quote and recurring lines. */
    search: (q: string) => ['products', 'search', q] as const,
  },
  /** Employees (paid plans): the list, the cards, one employee (with a year's attendance). */
  /** Suppliers (who the company buys from) and what is owed to them. */
  /** E-invoicing (ETA): the company link, and an invoice (with its credit notes) at ETA. */
  eta: {
    all: ['eta'] as const,
    setup: ['eta', 'setup'] as const,
    invoice: (ref: string | number) => ['eta', 'invoice', String(ref)] as const,
  },
  suppliers: {
    all: ['suppliers'] as const,
    list: (q: string) => ['suppliers', 'list', q] as const,
    detail: (id: string) => ['suppliers', 'detail', id] as const,
  },
  employees: {
    all: ['employees'] as const,
    list: (params: object) => ['employees', 'list', params] as const,
    stats: ['employees', 'stats'] as const,
    detail: (id: string, year: number | null) => ['employees', 'detail', id, year] as const,
  },
  /** Payroll months. */
  payroll: {
    all: ['payroll'] as const,
    list: ['payroll', 'list'] as const,
    detail: (month: string) => ['payroll', 'detail', month] as const,
  },
  /** Public: what an invite link points to (no login). */
  invitationPreview: (token: string) => ['invitation-preview', token] as const,
  /** The assistant (Claude): on or off with the month's usage, and the user's conversations. */
  assistant: {
    status: ['assistant', 'status'] as const,
    conversations: ['assistant', 'conversations'] as const,
    conversation: (id: string) => ['assistant', 'conversation', id] as const,
  },
};
