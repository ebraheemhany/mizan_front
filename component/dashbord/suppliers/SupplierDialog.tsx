// component/dashbord/suppliers/SupplierDialog.tsx
// Adding a supplier, or editing one: name, phone, email, tax number, notes.
'use client';

import { useState } from 'react';
import { Loader2, Truck, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogFooterBar,
  dialogHeaderBar,
  dialogHeading,
  dialogIconTile,
  dialogPopup,
  dialogTitle,
} from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useSaveSupplier, type Supplier, type SupplierInput } from '@/lib/suppliers/hooks';
import { cn } from '@/lib/utils';
import { fieldClass, labelClass } from '../employees/shared';

type Values = { name: string; phone: string; email: string; taxNumber: string; notes: string };
const empty: Values = { name: '', phone: '', email: '', taxNumber: '', notes: '' };
const FIELDS = ['phone', 'email', 'taxNumber'] as const;

export default function SupplierDialog({
  open,
  supplier,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** Editing this one; none = a new supplier. */
  supplier?: Supplier | null;
  onClose: () => void;
  onSaved?: (supplier: Supplier) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      {/* Keyed so it starts from the supplier's values (or empty) each time it opens. */}
      {open && <SupplierForm key={supplier?.id ?? 'new'} supplier={supplier ?? null} onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  );
}

function SupplierForm({
  supplier,
  onClose,
  onSaved,
}: {
  supplier: Supplier | null;
  onClose: () => void;
  onSaved?: ((supplier: Supplier) => void) | undefined;
}) {
  const t = useTranslations('Suppliers.dialog');
  const errorMessage = useApiErrorMessage();
  const save = useSaveSupplier();
  const [values, setValues] = useState<Values>(() =>
    supplier
      ? {
          name: supplier.name,
          phone: supplier.phone ?? '',
          email: supplier.email ?? '',
          taxNumber: supplier.taxNumber ?? '',
          notes: supplier.notes ?? '',
        }
      : empty,
  );
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const set = (key: keyof Values) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!values.name.trim()) return setErrors({ name: t('errors.nameRequired') });
    const input: SupplierInput = {
      name: values.name.trim(),
      phone: values.phone.trim() || null,
      email: values.email.trim() || null,
      taxNumber: values.taxNumber.trim() || null,
      notes: values.notes.trim() || null,
    };
    try {
      const saved = await save.mutateAsync({ ...(supplier ? { id: supplier.id } : {}), input });
      toast.success(t(supplier ? 'updated' : 'added', { name: saved.name }));
      onSaved?.(saved);
      onClose();
    } catch (error) {
      // A field the server refused: shown on it; anything else as a toast.
      const field = error instanceof ApiError ? (error.code === 'SUPPLIER_EXISTS' ? 'name' : Object.keys(error.details?.fieldErrors ?? {})[0]) : undefined;
      if (field && field in values) setErrors({ [field]: errorMessage(error) });
      else toast.error(errorMessage(error));
    }
  }

  const error = (key: keyof Values) =>
    errors[key] ? <p className="text-danger mt-1 text-[11px] font-semibold">{errors[key]}</p> : null;

  return (
    <DialogContent showCloseButton={false} className={cn(dialogPopup, 'sm:max-w-lg')}>
      <div className={dialogHeaderBar()}>
        <span className={dialogIconTile()}>
          <Truck className="size-5" />
        </span>
        <DialogHeader className={dialogHeading}>
          <DialogTitle className={dialogTitle}>{t(supplier ? 'editTitle' : 'addTitle')}</DialogTitle>
          <DialogDescription className="text-muted text-xs leading-5">{t('description')}</DialogDescription>
        </DialogHeader>
        <button type="button" onClick={onClose} aria-label={t('close')} className={dialogClose}>
          <X className="size-4" />
        </button>
      </div>

      <form onSubmit={(e) => void submit(e)} noValidate>
        <div className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="sup-name" className={labelClass}>
              {t('fields.name')}
            </label>
            <Input
              id="sup-name"
              value={values.name}
              onChange={(e) => set('name')(e.target.value)}
              maxLength={120}
              aria-invalid={!!errors.name}
              placeholder={t('placeholders.name')}
              className={fieldClass}
            />
            {error('name')}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((key) => (
              <div key={key} className={key === 'email' ? 'sm:col-span-2' : undefined}>
                <label htmlFor={`sup-${key}`} className={labelClass}>
                  {t(`fields.${key}`)}
                </label>
                <Input
                  id={`sup-${key}`}
                  dir="ltr"
                  inputMode={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'numeric'}
                  value={values[key]}
                  onChange={(e) => set(key)(e.target.value)}
                  aria-invalid={!!errors[key]}
                  placeholder={t(`placeholders.${key}`)}
                  className={cn(fieldClass, 'text-start')}
                />
                {error(key)}
              </div>
            ))}
          </div>
          <div>
            <label htmlFor="sup-notes" className={labelClass}>
              {t('fields.notes')}
            </label>
            <Textarea
              id="sup-notes"
              value={values.notes}
              onChange={(e) => set('notes')(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder={t('placeholders.notes')}
              className="rounded-btn border-line-strong bg-surface text-sm"
            />
          </div>
        </div>

        <DialogFooter className={dialogFooterBar}>
          <Button type="button" variant="outline" onClick={onClose} className={dialogCancelButton}>
            {t('cancel')}
          </Button>
          <Button type="submit" disabled={save.isPending} className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}>
            {save.isPending && <Loader2 className="size-4 animate-spin" />}
            {t(supplier ? 'save' : 'add')}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
