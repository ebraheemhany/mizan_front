// component/dashbord/settings/RoleDialog.tsx
// Making or changing one of the company's own roles: a name and what it may do. It can
// start from a built-in role's permissions, then be adjusted.
'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Loader2, ShieldPlus, X } from 'lucide-react';
import { toast } from 'sonner';

import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogFooterBar,
  dialogHeaderBar,
  dialogHeading,
  dialogIconTile,
  dialogPopupPinned,
  dialogScrollBody,
  dialogTitle,
} from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { INVITE_ROLES, PERMISSIONS, can, type Permission } from '@/lib/auth/permissions';
import { useSaveRoleMutation, type CustomRole } from '@/lib/team/hooks';
import { cn } from '@/lib/utils';

/** Permissions that open sensitive things: marked so the owner gives them knowingly. */
const SENSITIVE = new Set<Permission>(['settings', 'deleteData', 'auditLog', 'reopenPeriods', 'payroll']);

export default function RoleDialog({
  open,
  onOpenChange,
  role,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The role to change; none for a new one. */
  role: CustomRole | null;
}) {
  const t = useTranslations('Settings.users.customRoles');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className={cn(dialogPopupPinned, 'sm:max-w-lg')}>
        <div className={dialogHeaderBar()}>
          <span className={dialogIconTile()}>
            <ShieldPlus className="size-5" />
          </span>
          <DialogHeader className={dialogHeading}>
            <DialogTitle className={dialogTitle}>{role ? t('dialog.titleEdit', { name: role.name }) : t('dialog.titleNew')}</DialogTitle>
            <DialogDescription className="text-muted text-xs leading-5">{t('dialog.description')}</DialogDescription>
          </DialogHeader>
          <button type="button" onClick={() => onOpenChange(false)} aria-label={t('dialog.cancel')} className={dialogClose}>
            <X className="size-4" />
          </button>
        </div>
        {/* Mounted only while open, so each opening starts from the role as it is. */}
        {open && <RoleForm role={role} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function RoleForm({ role, onDone }: { role: CustomRole | null; onDone: () => void }) {
  const t = useTranslations('Settings.users.customRoles');
  const tRoles = useTranslations('Settings.users.roles');
  const tPerms = useTranslations('Settings.users.matrix.perms');
  const errorMessage = useApiErrorMessage();
  const save = useSaveRoleMutation();

  const [name, setName] = useState(role?.name ?? '');
  const [picked, setPicked] = useState<Set<Permission>>(new Set(role?.permissions ?? ['viewCustomers']));
  const [problems, setProblems] = useState<{ name?: string; permissions?: string }>({});

  const toggle = (key: Permission) =>
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  /** A built-in role's permissions, to start from. */
  const startFrom = (builtIn: (typeof INVITE_ROLES)[number]) =>
    setPicked(new Set(PERMISSIONS.filter((p) => can(builtIn, p.key)).map((p) => p.key)));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    const found = {
      ...(trimmed ? {} : { name: t('dialog.errors.nameRequired') }),
      ...(picked.size > 0 ? {} : { permissions: t('dialog.errors.permissionsRequired') }),
    };
    setProblems(found);
    if (found.name || found.permissions) return;
    try {
      const permissions = PERMISSIONS.map((p) => p.key).filter((key) => picked.has(key));
      await save.mutateAsync({ id: role?.id, name: trimmed, permissions });
      toast.success(role ? t('toasts.updated', { name: trimmed }) : t('toasts.created', { name: trimmed }));
      onDone();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'ROLE_NAME_TAKEN') setProblems({ name: errorMessage(err) });
      else toast.error(errorMessage(err));
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className={cn(dialogScrollBody, 'space-y-5 px-6 py-5')}>
        <div>
          <label htmlFor="role-name" className="text-ink mb-2 block text-sm font-bold">
            {t('dialog.name')}
          </label>
          <Input
            id="role-name"
            value={name}
            maxLength={40}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            placeholder={t('dialog.namePlaceholder')}
            aria-invalid={!!problems.name}
            className="rounded-btn border-line-strong h-11"
          />
          {problems.name && <p className="text-danger mt-1.5 text-xs font-semibold">{problems.name}</p>}
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-ink text-sm font-bold">{t('dialog.permissions')}</span>
            <span className="text-muted flex flex-wrap items-center gap-1.5 text-[11px]">
              {t('dialog.startFrom')}
              {INVITE_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => startFrom(r)}
                  className="border-line-strong text-ink-2 hover:border-brand/40 hover:text-brand rounded-full border px-2 py-0.5 font-bold transition-colors"
                >
                  {tRoles(r)}
                </button>
              ))}
            </span>
          </div>
          <ul className="border-line divide-line divide-y rounded-xl border">
            {PERMISSIONS.map((p) => {
              const on = picked.has(p.key);
              return (
                <li key={p.key}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(p.key)}
                    className="hover:bg-canvas/70 flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors"
                  >
                    <span
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                        on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface',
                      )}
                    >
                      {on && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="text-ink min-w-0 flex-1 text-xs font-semibold">{tPerms(p.key)}</span>
                    {SENSITIVE.has(p.key) && (
                      <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">{t('dialog.sensitive')}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {problems.permissions && <p className="text-danger mt-1.5 text-xs font-semibold">{problems.permissions}</p>}
          <p className="text-muted mt-2 text-[11px] leading-5">{t('dialog.ownerOnly')}</p>
        </div>
      </div>

      <DialogFooter className={dialogFooterBar}>
        <Button type="button" variant="outline" onClick={onDone} className={dialogCancelButton}>
          {t('dialog.cancel')}
        </Button>
        <Button type="submit" disabled={save.isPending} className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}>
          {save.isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          {t('dialog.save')}
        </Button>
      </DialogFooter>
    </form>
  );
}
