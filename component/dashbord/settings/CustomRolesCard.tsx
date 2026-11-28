// component/dashbord/settings/CustomRolesCard.tsx
// The company's own roles (owner only): each with what it may do and who has it; new,
// change, delete (only when nobody has it).
'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import ConfirmDialog from '@/component/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useCustomRoles, useDeleteRoleMutation, type CustomRole } from '@/lib/team/hooks';
import RoleDialog from './RoleDialog';

const card = 'rounded-card border-line bg-surface border p-5 shadow-sm sm:p-6';

export default function CustomRolesCard() {
  const t = useTranslations('Settings.users.customRoles');
  const tPerms = useTranslations('Settings.users.matrix.perms');
  const format = useFormatter();
  const errorMessage = useApiErrorMessage();
  const roles = useCustomRoles();
  const remove = useDeleteRoleMutation();
  const n = (v: number) => format.number(v, { numberingSystem: 'latn' });

  const [editing, setEditing] = useState<{ role: CustomRole | null } | null>(null);
  const [deleting, setDeleting] = useState<CustomRole | null>(null);

  function confirmDelete() {
    if (!deleting) return;
    const role = deleting;
    setDeleting(null);
    remove.mutate(role.id, {
      onSuccess: () => toast.success(t('toasts.deleted', { name: role.name })),
      onError: (err) => {
        if (err instanceof ApiError && err.code === 'ROLE_IN_USE') {
          // Who still has it: they need another role first.
          const held = (err.details ?? {}) as { members?: number; invitations?: number };
          toast.error(t('inUse', { members: held.members ?? 0, invitations: held.invitations ?? 0 }));
        } else {
          toast.error(errorMessage(err));
        }
      },
    });
  }

  return (
    <section className={`${card} lg:col-span-2`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-ink text-sm font-extrabold">{t('title')}</h2>
          <p className="text-muted mt-0.5 text-[11px] leading-5">{t('description')}</p>
        </div>
        <Button
          type="button"
          onClick={() => setEditing({ role: null })}
          className="rounded-btn bg-brand hover:bg-brand/90 h-9 gap-1.5 text-xs font-bold text-white"
        >
          <Plus className="size-4" />
          {t('new')}
        </Button>
      </div>

      {roles.isPending ? (
        <p className="text-muted mt-4 flex items-center gap-2 text-xs">
          <Loader2 className="size-3.5 animate-spin" />
        </p>
      ) : roles.isError ? (
        <p className="text-danger mt-4 text-xs font-semibold">{errorMessage(roles.error)}</p>
      ) : roles.data.length === 0 ? (
        <p className="text-muted bg-canvas/60 mt-4 rounded-xl px-4 py-5 text-center text-xs leading-5">{t('empty')}</p>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {roles.data.map((role) => (
            <li key={role.id} className="border-line rounded-xl border p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-ink truncate text-sm font-extrabold">{role.name}</p>
                  <p className="text-muted mt-0.5 text-[11px]">
                    {t('summary', { perms: role.permissions.length, members: role.members, permsText: n(role.permissions.length), membersText: n(role.members) })}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing({ role })}
                    aria-label={t('edit', { name: role.name })}
                    className="text-muted hover:text-brand hover:bg-brand-soft rounded-btn flex size-8 items-center justify-center transition-colors"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(role)}
                    disabled={remove.isPending && remove.variables === role.id}
                    aria-label={t('delete', { name: role.name })}
                    className="text-muted hover:text-danger hover:bg-danger-soft rounded-btn flex size-8 items-center justify-center transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {role.permissions.map((p) => (
                  <li key={p} className="bg-brand-soft/70 text-brand-deep rounded-full px-2 py-0.5 text-[11px] font-semibold">
                    {tPerms(p)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <RoleDialog open={editing !== null} role={editing?.role ?? null} onOpenChange={(open) => !open && setEditing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteConfirm.title', { name: deleting?.name ?? '' })}
        description={t('deleteConfirm.description')}
        confirmLabel={t('deleteConfirm.confirm')}
        cancelLabel={t('deleteConfirm.cancel')}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
