// lib/auth/role-label.ts
'use client';

import { useTranslations } from 'next-intl';
import type { Role } from '@/lib/api/client';

/** A role as people read it: a built-in role's word, or the name the owner gave a custom one. */
export function useRoleLabel(namespace: 'Settings.users.roles' | 'TopBar.roles' = 'Settings.users.roles') {
  const t = useTranslations(namespace);
  return (role: Role, customRole?: { name: string } | null) => (role === 'custom' ? (customRole?.name ?? t('custom')) : t(role));
}
