// lib/eta/hooks.ts
// E-invoicing with the Egyptian Tax Authority (backend /api/eta): the company's link
// (owner, in Settings) and an invoice's (and its credit notes') state at ETA.
'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { queryKeys } from '@/lib/query/keys';

export type EtaEnvironment = 'preprod' | 'production';
export type EtaCodeType = 'GS1' | 'EGS';

export type EtaSetup = {
  companyName: string;
  taxNumber: string | null;
  currency: string;
  environment: EtaEnvironment;
  clientId: string | null;
  hasSecret: boolean;
  activityCode: string | null;
  branchId: string;
  governorate: string | null;
  regionCity: string | null;
  street: string | null;
  buildingNumber: string | null;
  postalCode: string | null;
  floor: string | null;
  room: string | null;
  landmark: string | null;
  additionalInfo: string | null;
  defaultCodeType: EtaCodeType | null;
  defaultCode: string | null;
  defaultUnit: string;
  verifiedAt: string | null;
  /** Signing with the company's eSeal: not available yet, so production can't be used. */
  signingAvailable: boolean;
};

/** What the form sends: text fields ('' clears); the secret only when typed. */
export type EtaSetupInput = Partial<
  Omit<EtaSetup, 'companyName' | 'taxNumber' | 'currency' | 'hasSecret' | 'verifiedAt' | 'signingAvailable' | 'defaultCodeType'>
> & { clientSecret?: string; defaultCodeType?: EtaCodeType | '' };

export type EtaProblem = { code: string; message: string; target?: string; path?: string };

export type EtaStatus = 'submitted' | 'valid' | 'invalid' | 'rejected' | 'cancelled';

export type EtaSubmission = {
  id: string;
  environment: EtaEnvironment;
  status: EtaStatus;
  uuid: string | null;
  internalId: string;
  errors: EtaProblem[];
  submittedAt: string;
  checkedAt: string | null;
  cancelRequestedAt: string | null;
  /** ETA's total (5 decimals). */
  total: string | null;
  publicUrl: string | null;
};

/** Something to fix before sending, and where. */
export type EtaReadiness =
  | { code: 'SETUP_CREDENTIALS' | 'TAX_NUMBER' | 'ACTIVITY_CODE' | 'ISSUER_ADDRESS' | 'CURRENCY' | 'SIGNING' }
  | { code: 'CUSTOMER_TAX_NUMBER' | 'CUSTOMER_NATIONAL_ID' | 'CUSTOMER_ADDRESS' | 'CUSTOMER_FOREIGN'; customerId: string }
  | { code: 'LINE_CODE'; line: number; description: string; productId: string | null }
  | { code: 'INVOICE_NOT_AT_ETA' | 'CREDIT_LINE_ITEM'; line?: number };

export type InvoiceEta = {
  configured: boolean;
  environment: EtaEnvironment;
  eta: EtaSubmission | null;
  problems: EtaReadiness[];
  creditNotes: { id: string; number: string; eta: EtaSubmission | null; problems: EtaReadiness[] }[];
};

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

export function useEtaSetup(enabled = true) {
  return useQuery({
    queryKey: queryKeys.eta.setup,
    queryFn: async () => (await api<{ setup: EtaSetup }>('/api/eta/setup')).setup,
    enabled,
  });
}

function useSetupMutation<TVars>(fn: (vars: TVars) => Promise<{ setup: EtaSetup }>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: ({ setup }) => {
      queryClient.setQueryData(queryKeys.eta.setup, setup);
      // What each invoice is missing depends on the setup.
      void queryClient.invalidateQueries({ queryKey: queryKeys.eta.all });
    },
  });
}

export const useSaveEtaSetup = () =>
  useSetupMutation((body: EtaSetupInput) => api<{ setup: EtaSetup }>('/api/eta/setup', { method: 'PUT', body }));
export const useVerifyEta = () =>
  useSetupMutation(() => api<{ setup: EtaSetup }>('/api/eta/setup/verify', { method: 'POST' }));
export const useClearEtaCredentials = () =>
  useSetupMutation(() => api<{ setup: EtaSetup }>('/api/eta/setup/credentials', { method: 'DELETE' }));

// ---------------------------------------------------------------------------
// An invoice at ETA
// ---------------------------------------------------------------------------

export function useInvoiceEta(ref: string | number) {
  return useQuery({
    queryKey: queryKeys.eta.invoice(ref),
    queryFn: () => api<InvoiceEta>(`/api/eta/invoices/${ref}`),
  });
}

export type EtaAction =
  | { kind: 'submit' | 'refresh'; creditNoteId?: string }
  | { kind: 'cancel'; reason: 'buyer' | 'details'; creditNoteId?: string };

/** Send / look again / cancel at ETA, for the invoice or one of its credit notes. */
export function useEtaAction(ref: string | number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: EtaAction) => {
      const base = `/api/eta/invoices/${ref}${action.creditNoteId ? `/credit-notes/${action.creditNoteId}` : ''}`;
      return api<{ eta: EtaSubmission }>(`${base}/${action.kind}`, {
        method: 'POST',
        ...(action.kind === 'cancel' ? { body: { reason: action.reason } } : {}),
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.eta.invoice(ref) });
      // Cancelling / deleting in Mizan depends on it; the activity log shows it.
      void queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
    },
  });
}
