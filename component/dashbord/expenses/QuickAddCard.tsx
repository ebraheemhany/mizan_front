// component/dashbord/expenses/QuickAddCard.tsx
'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Loader2, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { receiptProblem, scanReceipt, shrinkPhoto, useScanQuota } from '@/lib/expenses/hooks';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useCurrency } from '@/lib/money';
import { compactPhoto } from '@/lib/photos';
import { useSettings } from '@/lib/settings/hooks';
import { useSuppliers } from '@/lib/suppliers/hooks';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SuggestInput } from '@/components/ui/suggest-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import DateField from '@/component/DateField';
import { toIso } from '@/lib/iso-date';
import type { ExpenseCategory, ExpenseSource } from '@/lib/mock/expenses';
import {
  quickExpenseSchema,
  type QuickExpenseValues,
} from '@/lib/validations/expenses';

const CATEGORIES: ExpenseCategory[] = [
  'salaries',
  'rent',
  'purchases',
  'marketing',
  'utilities',
  'software',
];

const inputClass =
  'rounded-btn border-line-strong bg-surface text-ink hover:border-brand/50 focus-visible:border-brand focus-visible:ring-brand/15 h-11 text-xs transition-colors focus-visible:ring-2';
const label = 'text-ink-2 mb-1.5 block text-xs font-bold';

const SOURCES: ExpenseSource[] = ['cash', 'bank', 'card'];
/** "due": bought now, paid later (owed to the supplier until then). */
type PaidFrom = ExpenseSource | 'due';
const PAID_FROM: PaidFrom[] = [...SOURCES, 'due'];

/** The VAT inside an amount that includes it, at `rate` percent, to the piastre. */
const vatIn = (amount: number, rate: number) => Math.round((amount * rate * 100) / (100 + rate)) / 100;

export default function QuickAddCard({
  onAdd,
}: {
  /** Saves the expense (and attaches the receipt, if one was picked); true when it was saved. */
  onAdd: (values: QuickExpenseValues, receipt: File | null) => Promise<boolean>;
}) {
  const t = useTranslations('Expenses.quickAdd');
  const tSources = useTranslations('Expenses.sources');
  const tApi = useTranslations('ExpensesApi');
  const fileRef = useRef<HTMLInputElement>(null);
  // The receipt picked for the next expense (sent right after it is saved).
  const [receipt, setReceipt] = useState<File | null>(null);
  const receiptName = receipt?.name ?? null;

  // VAT on purchases only matters to a company that charges VAT; its rate fills the field.
  const settings = useSettings();
  const vatOn = settings.data?.taxes.vatEnabled ?? false;
  const vatRate = Number(settings.data?.taxes.vatRate ?? 14);
  // The supplier field suggests the ones in the list; a new name is added on save.
  const suppliers = useSuppliers();
  // Reading a receipt photo into the form (when the server has a model for it).
  const scanQuota = useScanQuota();
  const scanRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [scanNote, setScanNote] = useState<{ kind: 'done' | 'empty'; left: number; currency: string | null } | null>(null);
  const errorMessage = useApiErrorMessage();
  const currency = useCurrency();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuickExpenseValues>({
    resolver: zodResolver(quickExpenseSchema),
    defaultValues: {
      title: '',
      amount: '',
      category: 'purchases',
      // Today on the user's device.
      date: toIso(new Date()),
      paidFrom: 'cash',
      vendor: '',
      vat: '',
    },
  });
  const paidFrom = useWatch({ control, name: 'paidFrom' });
  const amount = useWatch({ control, name: 'amount' });

  function fillVat() {
    const value = Number(String(amount ?? '').replace(/,/g, ''));
    if (value > 0) setValue('vat', vatIn(value, vatRate).toFixed(2), { shouldValidate: true });
  }

  const error = (key?: string) =>
    key ? (
      <p className="text-danger mt-1 text-[11px] font-semibold">
        {t(`errors.${key}`)}
      </p>
    ) : null;

  /** Reads the photo and fills what it says; the photo becomes the expense's receipt. */
  async function readReceipt(file: File) {
    setScanning(true);
    setScanNote(null);
    try {
      const photo = await shrinkPhoto(file);
      const { suggestion, quota } = await scanReceipt(photo);
      let filled = 0;
      const fill = (key: 'title' | 'amount' | 'vat' | 'vendor' | 'date', value: string | null) => {
        if (!value) return;
        setValue(key, value, { shouldValidate: true, shouldDirty: true });
        filled += 1;
      };
      fill('title', suggestion.title);
      fill('amount', suggestion.amount);
      if (vatOn) fill('vat', suggestion.vat);
      fill('vendor', suggestion.vendor);
      fill('date', suggestion.date);
      if (suggestion.category) {
        setValue('category', suggestion.category, { shouldDirty: true });
        filled += 1;
      }
      // Kept with the expense: a smaller copy of the photo (the one just read, if that's still too large).
      const kept = await compactPhoto(file);
      setReceipt(receiptProblem(kept) ? new File([photo], 'receipt.jpg', { type: 'image/jpeg' }) : kept);
      setScanNote({
        kind: filled > 0 ? 'done' : 'empty',
        left: Math.max(0, quota.limit - quota.used),
        currency: suggestion.currency && suggestion.currency !== currency ? suggestion.currency : null,
      });
      void scanQuota.refetch();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setScanning(false);
      if (scanRef.current) scanRef.current.value = '';
    }
  }

  async function submit(values: QuickExpenseValues) {
    if (!(await onAdd(values, receipt))) return;
    reset({ ...values, title: '', amount: '', vat: '' });
    setReceipt(null);
    setScanNote(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(submit)(e)}
      noValidate
      className="rounded-card border-line bg-surface space-y-4 border p-5 shadow-sm"
    >
      <h2 className="text-ink text-sm font-extrabold">{t('title')}</h2>

      {/* A receipt photo fills the form (the person checks it before saving). */}
      {scanQuota.data?.available && (
        <div>
          <input
            ref={scanRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void readReceipt(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={scanning}
            onClick={() => scanRef.current?.click()}
            className="rounded-btn border-brand/40 bg-brand-soft/50 text-brand-deep hover:bg-brand-soft h-11 w-full gap-2 text-xs font-bold"
          >
            {scanning ? <Loader2 className="size-4 animate-spin" /> : <ScanLine className="size-4" />}
            {scanning ? t('scan.reading') : t('scan.button')}
          </Button>
          {scanNote ? (
            <p className={scanNote.kind === 'done' ? 'text-brand-deep mt-1.5 text-[11px] leading-5 font-semibold' : 'mt-1.5 text-[11px] leading-5 font-semibold text-amber-700'}>
              {t(scanNote.kind === 'done' ? 'scan.done' : 'scan.empty')}
              {scanNote.currency && <> {t('scan.currency', { currency: scanNote.currency })}</>}
              <span className="text-muted font-normal"> · {t('scan.left', { count: scanNote.left })}</span>
            </p>
          ) : (
            <p className="text-muted mt-1.5 text-[11px] leading-5">{t('scan.hint')}</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="qa-title" className={label}>
          {t('fields.title')}
        </label>
        <Input
          id="qa-title"
          maxLength={120}
          placeholder={t('placeholders.title')}
          className={inputClass}
          {...register('title')}
        />
        {error(errors.title?.message)}
      </div>

      <div>
        <label htmlFor="qa-amount" className={label}>
          {t('fields.amount')}
        </label>
        <Input
          id="qa-amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          className={inputClass}
          {...register('amount')}
        />
        {error(errors.amount?.message)}
      </div>

      {vatOn && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="qa-vat" className="text-ink-2 block text-xs font-bold">
              {t('fields.vat')}
            </label>
            <button
              type="button"
              onClick={fillVat}
              className="text-brand hover:text-brand-deep rounded-sm text-[11px] font-bold hover:underline"
            >
              {t('vatFill', { rate: vatRate })}
            </button>
          </div>
          <Input
            id="qa-vat"
            inputMode="decimal"
            placeholder={t('placeholders.vat')}
            aria-invalid={!!errors.vat}
            className={inputClass}
            {...register('vat')}
          />
          {errors.vat?.message ? error(errors.vat.message) : <p className="text-muted mt-1 text-[11px] leading-5">{t('vatHint')}</p>}
        </div>
      )}

      <div>
        <label htmlFor="qa-vendor" className={label}>
          {t('fields.vendor')}
        </label>
        <Controller
          control={control}
          name="vendor"
          render={({ field }) => (
            <SuggestInput
              id="qa-vendor"
              name={field.name}
              ref={field.ref}
              value={field.value ?? ''}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              maxLength={120}
              placeholder={t('placeholders.vendor')}
              suggestions={suppliers.data?.items.map((s) => s.name) ?? []}
              className={inputClass}
            />
          )}
        />
        {error(errors.vendor?.message)}
      </div>

      <div>
        <label id="qa-category-label" className={label}>
          {t('fields.category')}
        </label>
        <Controller
          name="category"
          control={control}
          render={({ field: categoryField }) => (
            <Select
              value={categoryField.value}
              onValueChange={categoryField.onChange}
            >
              <SelectTrigger
                id="qa-category"
                aria-labelledby="qa-category-label"
                ref={categoryField.ref}
                onBlur={categoryField.onBlur}
              >
                <SelectValue>
                  {t(`categories.${categoryField.value}`)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem
                    key={c}
                    value={c}
                  >
                    {t(`categories.${c}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div>
        <label id="qa-paid-from-label" className={label}>
          {tApi('paidFrom')}
        </label>
        <Controller
          name="paidFrom"
          control={control}
          render={({ field: sourceField }) => (
            <Select value={sourceField.value} onValueChange={sourceField.onChange}>
              <SelectTrigger
                id="qa-paid-from"
                aria-labelledby="qa-paid-from-label"
                ref={sourceField.ref}
                onBlur={sourceField.onBlur}
              >
                <SelectValue>{sourceField.value === 'due' ? t('due') : tSources(sourceField.value)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PAID_FROM.map((source) => (
                  <SelectItem
                    key={source}
                    value={source}
                  >
                    {source === 'due' ? t('due') : tSources(source)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      {paidFrom === 'due' && (
        <div>
          <label htmlFor="qa-due-date" className={label}>
            {t('fields.dueDate')}
          </label>
          <Controller
            name="dueDate"
            control={control}
            render={({ field: dueField }) => (
              <DateField
                id="qa-due-date"
                value={dueField.value ?? ''}
                onChange={dueField.onChange}
                placeholder={t('placeholders.dueDate')}
                invalid={!!errors.dueDate}
              />
            )}
          />
          {errors.dueDate?.message ? error(errors.dueDate.message) : <p className="text-muted mt-1 text-[11px] leading-5">{t('dueHint')}</p>}
        </div>
      )}

      <div>
        <label htmlFor="qa-date" className={label}>
          {t('fields.date')}
        </label>
        <Controller
          name="date"
          control={control}
          render={({ field: dateField }) => (
            <DateField
              id="qa-date"
              value={dateField.value}
              onChange={dateField.onChange}
              placeholder={t('fields.date')}
              invalid={!!errors.date}
            />
          )}
        />
        {error(errors.date?.message)}
      </div>

      <div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          className="hidden"
          onChange={async (e) => {
            const input = e.target;
            const picked = input.files?.[0];
            const file = picked ? await compactPhoto(picked) : null;
            const problem = file ? receiptProblem(file) : null;
            if (file && problem) {
              toast.error(tApi(`receipts.${problem}`));
              input.value = '';
              return;
            }
            setReceipt(file);
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="border-line-strong text-muted hover:border-brand/50 hover:bg-canvas focus-visible:border-brand focus-visible:ring-brand/15 rounded-btn flex h-14 w-full items-center justify-center gap-2 border border-dashed px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2"
        >
          <ImagePlus className="size-4 shrink-0" />
          <span className="truncate">{receiptName ?? t('receipt')}</span>
        </button>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="rounded-btn bg-brand hover:bg-brand/90 h-10 w-full text-xs font-bold text-white"
      >
        {t('save')}
      </Button>
    </form>
  );
}
