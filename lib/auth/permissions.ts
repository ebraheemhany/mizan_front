// lib/auth/permissions.ts
// What each role can do. The single source for the frontend: the settings
// permission table shows it, and can() hides actions a user isn't allowed.
// The backend must enforce the same rules; hiding a button is only for UX.
import type { Role } from '@/lib/api/client';

export type { Role };

/** The built-in roles (a company's own roles come on top: role "custom"). */
export const ROLES: Role[] = ['owner', 'accountant', 'sales', 'viewer'];

/** Built-in roles you can invite someone as. A company has one owner: whoever registered it. */
export const INVITE_ROLES = ['accountant', 'sales', 'viewer'] as const satisfies readonly Role[];
export type InvitableRole = (typeof INVITE_ROLES)[number] | 'custom';

/**
 * A role as one select value: a built-in role's key, or "custom:<id>" for one of the
 * company's own roles (so both kinds can sit in the same list).
 */
export type RoleValue = string;
export const roleValue = (role: Role, customRoleId?: string | null): RoleValue =>
  role === 'custom' && customRoleId ? `custom:${customRoleId}` : role;
export function parseRoleValue(value: RoleValue): { role: InvitableRole; customRoleId?: string } {
  return value.startsWith('custom:') ? { role: 'custom', customRoleId: value.slice(7) } : { role: value as InvitableRole };
}

/**
 * The signed-in user's permissions, as the backend worked them out (SessionProvider sets
 * them). A custom role's permissions are only known this way; can() reads them for it.
 * Every can(role, ...) call in the app asks about the signed-in user.
 */
let sessionPermissions: readonly string[] = [];
export function setSessionPermissions(permissions: readonly string[] | undefined) {
  sessionPermissions = permissions ?? [];
}

export const PERMISSIONS = [
  { key: 'viewCustomers', roles: ['owner', 'accountant', 'sales', 'viewer'] },
  { key: 'editCustomers', roles: ['owner', 'sales'] },
  { key: 'editProducts', roles: ['owner', 'accountant'] },
  { key: 'issueInvoices', roles: ['owner', 'accountant'] },
  { key: 'recordPayments', roles: ['owner', 'accountant'] },
  { key: 'expenses', roles: ['owner', 'accountant'] },
  { key: 'reports', roles: ['owner', 'accountant'] },
  /** The books: chart of accounts, journal, trial balance, manual entries, closing months. */
  { key: 'ledger', roles: ['owner', 'accountant'] },
  /** Opening a closed month again. */
  { key: 'reopenPeriods', roles: ['owner'] },
  /** The audit log: everyone's actions, sign-ins and IPs. */
  { key: 'auditLog', roles: ['owner'] },
  /** Add, edit, complete and delete tasks (everyone can see them). */
  { key: 'tasks', roles: ['owner', 'accountant', 'sales'] },
  /**
   * Create, edit, send, accept/reject, duplicate and delete draft quotes (everyone can
   * see them). Converting one needs 'issueInvoices'; deleting a sent one, 'deleteData'.
   */
  { key: 'quotes', roles: ['owner', 'accountant', 'sales'] },
  /** Work on the sales pipeline (everyone can see it); deleting a won deal needs deleteData. */
  { key: 'deals', roles: ['owner', 'accountant', 'sales'] },
  /** Employees, their pay, advances, attendance and files, and the monthly payroll. */
  { key: 'payroll', roles: ['owner', 'accountant'] },
  { key: 'settings', roles: ['owner'] },
  { key: 'deleteData', roles: ['owner'] },
] as const satisfies readonly { key: string; roles: readonly Role[] }[];

export type Permission = (typeof PERMISSIONS)[number]['key'];

export function can(role: Role, permission: Permission) {
  // One of the owner's own roles: what was picked for it.
  if (role === 'custom') return sessionPermissions.includes(permission);
  const rule = PERMISSIONS.find((p) => p.key === permission);
  return (rule?.roles as readonly Role[] | undefined)?.includes(role) ?? false;
}
