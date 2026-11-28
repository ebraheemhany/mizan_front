// component/dashbord/products/ItemSheet.tsx
'use client';

import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Package, PackagePlus, X } from 'lucide-react';
import { toast } from 'sonner';

import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogDescription,
  dialogHeading,
  dialogIconTile,
  dialogScrollBody,
  dialogTitle,
  sheetFooterBar,
  sheetHeaderBar,
  sheetPopup,
} from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ApiError } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import type { CatalogItem } from '@/lib/mock/products';
import { useNextProductCode } from '@/lib/products/hooks';
import { newDocumentVatRate, useSettings } from '@/lib/settings/hooks';
import { cn } from '@/lib/utils';
import { itemSchema, type ItemFormValues } from '@/lib/validations/products';
import { CATEGORIES } from './ProductsToolbar';
import { ETA_UNITS } from '@/lib/eta/codes';

const label = 'text-ink-2 mb-1.5 block text-xs font-bold';
const input =
  'rounded-btn border-line-strong bg-surface text-ink hover:border-brand/50 focus-visible:border-brand focus-visible:ring-brand/15 h-11 text-xs transition-colors focus-visible:ring-2';
const selectTrigger = `${input} w-full font-semibold shadow-sm`;
const selectContent = 'border-line bg-surface text-ink rounded-xl shadow-lg';
const selectItem =
  'rounded-btn min-h-10 px-3 py-2 text-xs font-semibold focus:bg-brand-soft focus:text-brand-deep data-highlighted:bg-brand-soft data-highlighted:text-brand-deep';

/** taxRate: a new product starts at the company's VAT rate. */
function toDefaults(item: CatalogItem | null, taxRate: string): ItemFormValues {
  if (!item) {
    return {
      name: '',
      type: 'service',
      // Filled in from the server's suggestion (next-code) once it arrives.
      code: '',
      price: '',
      taxRate,
      category: 'software',
      stock: '',
      lowStockAt: '',
      cost: '',
      etaCodeType: '',
      etaCode: '',
      etaUnit: '',
    };
  }
  return {
    name: item.name,
    type: item.type,
    code: item.code,
    price: String(item.price),
    taxRate: String(item.taxRate),
    category: item.category,
    // Not edited here (it's shown read-only); a valid value so the form can be saved.
    stock: item.stock !== undefined ? String(Math.max(0, item.stock)) : '',
    lowStockAt: item.lowStockAt !== undefined ? String(item.lowStockAt) : '',
    cost: item.cost !== undefined ? String(item.cost) : '',
    etaCodeType: item.etaCodeType ?? '',
    etaCode: item.etaCode ?? '',
    etaUnit: item.etaUnit ?? '',
  };
}

export default function ItemSheet({
  open,
  item,
  onOpenChange,
  onSubmit,
  onOpenStock,
}: {
  open: boolean;
  item: CatalogItem | null; // null = صنف جديد
  onOpenChange: (open: boolean) => void;
  /** An existing product's stock is changed in its stock sheet, not in this form. */
  onOpenStock: (item: CatalogItem) => void;
  /** Saves on the server; throws on failure (the sheet shows the error). */
  onSubmit: (values: ItemFormValues) => Promise<void>;
}) {
  const t = useTranslations('Products.form');
  const tp = useTranslations('Products');
  const locale = useLocale();
  const errorMessage = useApiErrorMessage();
  const settings = useSettings();
  const taxRate = String(newDocumentVatRate(settings.data?.taxes));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, dirtyFields, isSubmitting },
  } = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: toDefaults(item, taxRate),
  });

  // كل مرة الدرج يتفتح نبدأ من بيانات الصنف (أو فاضي)
  useEffect(() => {
    if (open) reset(toDefaults(item, taxRate));
  }, [open, item, reset, taxRate]);

  const type = useWatch({ control, name: 'type' });
  // The server suggests the next free code for the chosen type.
  const suggestedCode = useNextProductCode(type, open && !item);

  // في الصنف الجديد الكود المقترح يتغير مع النوع طالما ما اتعدّلش
  useEffect(() => {
    if (open && !item && !dirtyFields.code && suggestedCode.data) {
      setValue('code', suggestedCode.data);
    }
  }, [open, item, dirtyFields.code, suggestedCode.data, setValue]);

  const error = (key?: string) =>
    key ? (
      <p className="text-danger mt-1 text-[11px] font-semibold">
        {t(`errors.${key}`)}
      </p>
    ) : null;

  async function submit(values: ItemFormValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      // The server checks codes across the whole catalog, not just this page.
      if (error instanceof ApiError && error.code === 'CODE_TAKEN') {
        setError('code', { message: 'codeTaken' });
      } else {
        toast.error(errorMessage(error));
      }
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={locale === 'ar' ? 'left' : 'right'}
        showCloseButton={false}
        className={cn(sheetPopup, 'sm:max-w-md')}
      >
        <SheetHeader className={sheetHeaderBar()}>
          <span className={dialogIconTile()}>
            {item ? <Package className="size-5" /> : <PackagePlus className="size-5" />}
          </span>
          <div className={dialogHeading}>
            <SheetTitle className={dialogTitle}>{item ? t('editTitle') : t('newTitle')}</SheetTitle>
            <SheetDescription className={dialogDescription}>{t('description')}</SheetDescription>
          </div>
          <button type="button" onClick={() => onOpenChange(false)} aria-label={t('close')} className={dialogClose}>
            <X className="size-4" />
          </button>
        </SheetHeader>

        <form onSubmit={handleSubmit(submit)} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className={cn(dialogScrollBody, 'space-y-4 px-6 py-5')}>
            <div>
              <label htmlFor="item-name" className={label}>
                {t('fields.name')}
              </label>
              <Input
                id="item-name"
                placeholder={t('placeholders.name')}
                className={input}
                {...register('name')}
              />
              {error(errors.name?.message)}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label id="item-type-label" className={label}>
                  {t('fields.type')}
                </label>
                <Controller
                  name="type"
                  control={control}
                  render={({ field: typeField }) => (
                    <Select
                      value={typeField.value}
                      onValueChange={(value) => {
                        if (value) typeField.onChange(value);
                      }}
                    >
                      <SelectTrigger
                        id="item-type"
                        aria-labelledby="item-type-label"
                        ref={typeField.ref}
                        onBlur={typeField.onBlur}
                        className={selectTrigger}
                      >
                        <SelectValue>{tp(`types.${typeField.value}`)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent className={selectContent}>
                        <SelectItem value="service" className={selectItem}>
                          {tp('types.service')}
                        </SelectItem>
                        <SelectItem value="product" className={selectItem}>
                          {tp('types.product')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div>
                <label id="item-category-label" className={label}>
                  {t('fields.category')}
                </label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field: categoryField }) => (
                    <Select
                      value={categoryField.value}
                      onValueChange={(value) => {
                        if (value) categoryField.onChange(value);
                      }}
                    >
                      <SelectTrigger
                        id="item-category"
                        aria-labelledby="item-category-label"
                        ref={categoryField.ref}
                        onBlur={categoryField.onBlur}
                        className={selectTrigger}
                      >
                        <SelectValue>
                          {tp(`categories.${categoryField.value}`)}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className={selectContent}>
                        {CATEGORIES.map((category) => (
                          <SelectItem
                            key={category}
                            value={category}
                            className={selectItem}
                          >
                            {tp(`categories.${category}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <div>
              <label htmlFor="item-code" className={label}>
                {t('fields.code')}
              </label>
              <Input
                id="item-code"
                dir="ltr"
                className={input}
                {...register('code')}
              />
              {error(errors.code?.message)}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="item-price" className={label}>
                  {t('fields.price')}
                </label>
                <Input
                  id="item-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  className={input}
                  {...register('price')}
                />
                {error(errors.price?.message)}
              </div>
              <div>
                <label htmlFor="item-tax" className={label}>
                  {t('fields.tax')}
                </label>
                <Input
                  id="item-tax"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="any"
                  className={input}
                  {...register('taxRate')}
                />
                {error(errors.taxRate?.message)}
              </div>
            </div>

            <div>
              <label htmlFor="item-cost" className={label}>
                {t('fields.cost')}
              </label>
              <Input
                id="item-cost"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="0"
                className={input}
                {...register('cost')}
              />
              {errors.cost?.message ? error(errors.cost.message) : (
                <p className="text-muted mt-1 text-[11px] leading-5">{item && type === 'product' ? t('costHintEdit') : t('costHint')}</p>
              )}
            </div>

            {type === 'product' && (
              <div className="grid grid-cols-2 gap-3">
                {item && item.type === 'product' ? (
                  // On hand now: changed by receiving goods, a count or damage, so it stays logged.
                  <div>
                    <span className={label}>{t('fields.stock')}</span>
                    <div className="rounded-btn border-line bg-canvas/60 flex h-11 items-center justify-between gap-2 border px-3">
                      <span className="text-ink text-sm font-bold tabular-nums">{item.stock ?? 0}</span>
                      <button
                        type="button"
                        onClick={() => onOpenStock(item)}
                        className="text-brand-deep text-[11px] font-bold hover:underline"
                      >
                        {t('stockEdit')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="item-stock" className={label}>
                      {item ? t('fields.stock') : t('fields.openingStock')}
                    </label>
                    <Input
                      id="item-stock"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      className={input}
                      {...register('stock')}
                    />
                    {error(errors.stock?.message)}
                  </div>
                )}
                <div>
                  <label htmlFor="item-low" className={label}>
                    {t('fields.lowStockAt')}
                  </label>
                  <Input
                    id="item-low"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    className={input}
                    {...register('lowStockAt')}
                  />
                  {error(errors.lowStockAt?.message)}
                </div>
              </div>
            )}

            {/* كود الصنف في منظومة الفاتورة الإلكترونية */}
            <div className="border-line space-y-3 border-t pt-4">
              <div>
                <p className="text-ink text-xs font-extrabold">{t('eta.title')}</p>
                <p className="text-muted mt-0.5 text-[11px] leading-5">{t('eta.hint')}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label id="item-eta-type-label" className={label}>
                    {t('eta.codeType')}
                  </label>
                  <Controller
                    name="etaCodeType"
                    control={control}
                    render={({ field: f }) => (
                      <Select value={f.value || 'none'} onValueChange={(v) => f.onChange(v === 'none' || !v ? '' : v)}>
                        <SelectTrigger id="item-eta-type" aria-labelledby="item-eta-type-label" ref={f.ref} onBlur={f.onBlur} className={selectTrigger}>
                          <SelectValue>{t(`eta.codeTypes.${f.value || 'none'}`)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent className={selectContent}>
                          {(['none', 'EGS', 'GS1'] as const).map((v) => (
                            <SelectItem key={v} value={v} className={selectItem}>
                              {t(`eta.codeTypes.${v}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {error(errors.etaCodeType?.message)}
                </div>
                <div>
                  <label id="item-eta-unit-label" className={label}>
                    {t('eta.unit')}
                  </label>
                  <Controller
                    name="etaUnit"
                    control={control}
                    render={({ field: f }) => (
                      <Select value={f.value || 'none'} onValueChange={(v) => f.onChange(v === 'none' || !v ? '' : v)}>
                        <SelectTrigger id="item-eta-unit" aria-labelledby="item-eta-unit-label" ref={f.ref} onBlur={f.onBlur} className={selectTrigger}>
                          <SelectValue>{f.value ? `${t(`eta.units.${f.value}`)} (${f.value})` : t('eta.unitDefault')}</SelectValue>
                        </SelectTrigger>
                        <SelectContent className={selectContent}>
                          <SelectItem value="none" className={selectItem}>
                            {t('eta.unitDefault')}
                          </SelectItem>
                          {ETA_UNITS.map((u) => (
                            <SelectItem key={u} value={u} className={selectItem}>
                              {t(`eta.units.${u}`)} ({u})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="item-eta-code" className={label}>
                  {t('eta.code')}
                </label>
                <Input id="item-eta-code" dir="ltr" placeholder="EG-123456789-0001" className={input} {...register('etaCode')} />
                {error(errors.etaCode?.message)}
              </div>
            </div>
          </div>

          <div className={sheetFooterBar}>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className={dialogCancelButton}>
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {item ? t('saveEdit') : t('saveNew')}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
