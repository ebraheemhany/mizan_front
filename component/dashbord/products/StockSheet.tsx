// component/dashbord/products/StockSheet.tsx
// A product's stock: what's on hand, recording goods received / a count / damage (for those
// who may edit products), and every movement with the balance after it (sales and returns
// come from invoices and credit notes on their own).
'use client';

import { useState } from 'react';
import { Boxes, Loader2, X } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';

import DateField from '@/component/DateField';
import {
  dialogClose,
  dialogDescription,
  dialogHeading,
  dialogIconTile,
  dialogScrollBody,
  dialogTitle,
  sheetHeaderBar,
  sheetPopup,
} from '@/component/dialog-chrome';
import { ChipGroup } from '@/component/form-parts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Link } from '@/i18n/navigation';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useDate } from '@/lib/data';
import { toIso } from '@/lib/iso-date';
import type { CatalogItem } from '@/lib/mock/products';
import { useMoney } from '@/lib/money';
import { useAdjustStock, useStockMovements, type StockAdjustment } from '@/lib/products/hooks';
import { useSettings } from '@/lib/settings/hooks';
import { useSuppliers } from '@/lib/suppliers/hooks';
import { cn } from '@/lib/utils';
import { stockLevel } from './utils';

const KINDS: StockAdjustment['kind'][] = ['received', 'counted', 'damaged'];
const PAID_FROM = ['cash', 'bank', 'card', 'due'] as const;
const label = 'text-ink-2 mb-1.5 block text-xs font-bold';
const input =
  'rounded-btn border-line-strong bg-surface text-ink hover:border-brand/50 focus-visible:border-brand focus-visible:ring-brand/15 h-11 text-sm transition-colors focus-visible:ring-2';

/** "12.5" / "1,000" → 12.5; anything else → NaN. */
const parse = (v: string) => (v.trim() === '' ? NaN : Number(v.replace(/,/g, '').trim()));

export default function StockSheet({
  item,
  onOpenChange,
  canAdjust,
}: {
  /** The product whose stock is shown; null = closed. */
  item: CatalogItem | null;
  onOpenChange: (open: boolean) => void;
  canAdjust: boolean;
}) {
  const locale = useLocale();
  return (
    <Sheet open={item !== null} onOpenChange={onOpenChange}>
      <SheetContent side={locale === 'ar' ? 'left' : 'right'} showCloseButton={false} className={cn(sheetPopup, 'sm:max-w-md')}>
        {item && <StockBody key={item.id} item={item} canAdjust={canAdjust} onClose={() => onOpenChange(false)} />}
      </SheetContent>
    </Sheet>
  );
}

function StockBody({ item, canAdjust, onClose }: { item: CatalogItem; canAdjust: boolean; onClose: () => void }) {
  const t = useTranslations('Products.stockSheet');
  const tLevel = useTranslations('Products.stock');
  const format = useFormatter();
  const date = useDate();
  const errorMessage = useApiErrorMessage();
  const movements = useStockMovements(item.id);
  const adjust = useAdjustStock();

  const [kind, setKind] = useState<StockAdjustment['kind']>('received');
  const [quantity, setQuantity] = useState('');
  const [day, setDay] = useState(() => toIso(new Date()));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Goods received at a cost: a purchase.
  const [unitCost, setUnitCost] = useState('');
  const [paidFrom, setPaidFrom] = useState<(typeof PAID_FROM)[number]>('cash');
  const [vendor, setVendor] = useState('');
  const [vat, setVat] = useState('');
  const money = useMoney({ cents: true });
  const settings = useSettings();
  const vatRate = Number(settings.data?.taxes.vatRate ?? 14);
  const suppliers = useSuppliers();

  const num = (v: number, signed = false) =>
    format.number(v, { maximumFractionDigits: 3, numberingSystem: 'latn', ...(signed ? { signDisplay: 'exceptZero' } : {}) });
  // The latest balance: from the log once loaded (it follows every change), else the list's.
  const first = movements.data?.pages[0]?.items[0];
  const onHand = first ? Number(first.balance) : (item.stock ?? 0);
  const level = stockLevel({ ...item, stock: onHand });
  const amount = parse(quantity);
  const after =
    Number.isFinite(amount) && amount >= 0
      ? kind === 'received'
        ? onHand + amount
        : kind === 'damaged'
          ? onHand - amount
          : amount
      : null;

  // The purchase: what the goods cost (before VAT), and with the VAT.
  const cost = kind === 'received' ? parse(unitCost) : NaN;
  const costed = Number.isFinite(cost) && cost >= 0 && unitCost.trim() !== '';
  const goodsValue = costed && Number.isFinite(amount) ? Math.round(amount * cost * 100) / 100 : 0;
  const vatValue = Number.isFinite(parse(vat)) ? parse(vat) : 0;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!Number.isFinite(amount) || amount < 0 || (kind !== 'counted' && amount === 0)) {
      return setError(t('errors.quantity'));
    }
    if (kind === 'received' && unitCost.trim() !== '' && !costed) return setError(t('errors.cost'));
    try {
      await adjust.mutateAsync({
        id: item.id,
        body: {
          kind,
          quantity: String(amount),
          date: day,
          ...(note.trim() ? { note: note.trim() } : {}),
          ...(costed
            ? {
                unitCost: String(cost),
                paidFrom,
                ...(vendor.trim() ? { vendor: vendor.trim() } : {}),
                ...(vatValue > 0 ? { vat: vatValue.toFixed(2) } : {}),
              }
            : {}),
        },
      });
      toast.success(t(`done.${kind}`, { name: item.name }));
      setQuantity('');
      setNote('');
      setUnitCost('');
      setVat('');
      setError(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  const rows = movements.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <>
      <SheetHeader className={sheetHeaderBar()}>
        <span className={dialogIconTile()}>
          <Boxes className="size-5" />
        </span>
        <div className={dialogHeading}>
          <SheetTitle className={dialogTitle}>{item.name}</SheetTitle>
          <SheetDescription className={dialogDescription}>
            <span dir="ltr">{item.code}</span> · {t('description')}
          </SheetDescription>
        </div>
        <button type="button" onClick={onClose} aria-label={t('close')} className={dialogClose}>
          <X className="size-4" />
        </button>
      </SheetHeader>

      <div className={cn(dialogScrollBody, 'space-y-5 px-6 py-5')}>
        {/* On hand */}
        <div className="bg-canvas/60 rounded-btn flex items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-muted text-xs font-bold">{t('onHand')}</p>
            <p className={cn('text-2xl font-extrabold tabular-nums', onHand < 0 ? 'text-danger' : 'text-ink')}>{num(onHand)}</p>
          </div>
          <div className="text-end">
            {level && (
              <span
                className={cn(
                  'inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold',
                  level === 'ok' ? 'bg-brand-soft text-brand-deep' : level === 'low' ? 'bg-amber-50 text-amber-800' : 'bg-danger-soft text-danger',
                )}
              >
                {tLevel(level === 'out' && onHand < 0 ? 'below' : level, { count: num(onHand) })}
              </span>
            )}
            <p className="text-muted mt-1 text-[11px]">{t('alertAt', { count: num(item.lowStockAt ?? 0) })}</p>
          </div>
        </div>
        {/* What one costs (the average), and what's on hand is worth. */}
        <div className="text-muted -mt-2 flex flex-wrap justify-between gap-2 px-1 text-[11px]">
          <span>{item.cost !== undefined ? t('cost', { amount: money(item.cost) }) : t('noCost')}</span>
          {item.cost !== undefined && onHand > 0 && <span>{t('worth', { amount: money(onHand * item.cost) })}</span>}
        </div>

        {canAdjust && (
          <form onSubmit={(e) => void submit(e)} noValidate className="border-line rounded-btn space-y-3 border p-4">
            <p id="stock-kind" className="text-ink text-sm font-extrabold">
              {t('adjustTitle')}
            </p>
            <ChipGroup
              labelId="stock-kind"
              value={kind}
              onChange={(k) => {
                setKind(k);
                setError(null);
              }}
              className="grid-cols-3 sm:grid-cols-3"
              options={KINDS.map((k) => ({ value: k, label: t(`kinds.${k}`) }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="stock-qty" className={label}>
                  {t(`quantity.${kind}`)}
                </label>
                <Input
                  id="stock-qty"
                  inputMode="decimal"
                  autoComplete="off"
                  value={quantity}
                  placeholder="0"
                  aria-invalid={Boolean(error) || undefined}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    setError(null);
                  }}
                  className={cn(input, 'tabular-nums')}
                />
              </div>
              <div>
                <label htmlFor="stock-date" className={label}>
                  {t('date')}
                </label>
                <DateField id="stock-date" value={day} onChange={setDay} placeholder={t('date')} />
              </div>
            </div>
            {kind === 'received' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="stock-cost" className={label}>
                    {t('unitCost')}
                  </label>
                  <Input
                    id="stock-cost"
                    inputMode="decimal"
                    autoComplete="off"
                    value={unitCost}
                    placeholder={item.cost !== undefined ? String(item.cost) : '0'}
                    onChange={(e) => {
                      setUnitCost(e.target.value);
                      setError(null);
                    }}
                    className={cn(input, 'tabular-nums')}
                  />
                  <p className="text-muted mt-1 text-[11px] leading-5">{t('unitCostHint')}</p>
                </div>
                {costed && (
                  <>
                    <div>
                      <p id="stock-paid" className={label}>
                        {t('paidFrom')}
                      </p>
                      <ChipGroup
                        labelId="stock-paid"
                        value={paidFrom}
                        onChange={setPaidFrom}
                        className="grid-cols-2 sm:grid-cols-4"
                        options={PAID_FROM.map((p) => ({ value: p, label: t(`paid.${p}`) }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="stock-vendor" className={label}>
                          {t('vendor')}
                        </label>
                        <Input
                          id="stock-vendor"
                          list="stock-vendors"
                          autoComplete="off"
                          value={vendor}
                          onChange={(e) => setVendor(e.target.value)}
                          className={input}
                        />
                        <datalist id="stock-vendors">
                          {(suppliers.data?.items ?? []).map((s) => (
                            <option key={s.id} value={s.name} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label htmlFor="stock-vat" className={label}>
                          {t('vat')}
                        </label>
                        <Input
                          id="stock-vat"
                          inputMode="decimal"
                          autoComplete="off"
                          value={vat}
                          placeholder="0"
                          onChange={(e) => setVat(e.target.value)}
                          className={cn(input, 'tabular-nums')}
                        />
                        {goodsValue > 0 && (
                          <button
                            type="button"
                            onClick={() => setVat(((goodsValue * vatRate) / 100).toFixed(2))}
                            className="text-brand-deep mt-1 text-[11px] font-bold hover:underline"
                          >
                            {t('vatFill', { rate: vatRate })}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="bg-canvas/60 rounded-btn text-ink-2 px-3 py-2 text-xs">
                      {t(paidFrom === 'due' ? 'purchaseDue' : 'purchasePaid', { amount: money(goodsValue + vatValue) })}
                    </p>
                  </>
                )}
              </div>
            )}
            <div>
              <label htmlFor="stock-note" className={label}>
                {t('note')}
              </label>
              <Input
                id="stock-note"
                value={note}
                maxLength={300}
                placeholder={t(`notePlaceholder.${kind}`)}
                onChange={(e) => setNote(e.target.value)}
                className={input}
              />
            </div>
            {after !== null && quantity.trim() !== '' && (
              <p className={cn('text-xs font-semibold', after < 0 ? 'text-danger' : 'text-muted')}>
                {t('after', { count: num(after) })}
              </p>
            )}
            {error && <p className="text-danger text-xs font-semibold">{error}</p>}
            <Button type="submit" disabled={adjust.isPending} className="rounded-btn bg-brand hover:bg-brand/90 h-10 w-full gap-2 text-sm font-bold text-white">
              {adjust.isPending && <Loader2 className="size-4 animate-spin" />}
              {t(`submit.${kind}`)}
            </Button>
          </form>
        )}

        {/* The log */}
        <div>
          <h3 className="text-ink text-sm font-extrabold">{t('logTitle')}</h3>
          {movements.isPending ? (
            <div className="text-muted flex justify-center py-8">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : rows.length === 0 ? (
            <p className="text-muted py-6 text-center text-xs">{t('empty')}</p>
          ) : (
            <ul className="divide-line mt-2 divide-y">
              {rows.map((m) => {
                const qty = Number(m.quantity);
                return (
                  <li key={m.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-ink text-sm font-bold">{t(`movements.${m.kind}`)}</p>
                      <p className="text-muted mt-0.5 text-xs break-words">
                        {date(m.date)}
                        {m.invoice && (
                          <>
                            {' · '}
                            <Link href={`/invoices/${m.invoice.number}`} className="text-brand-deep font-semibold hover:underline" dir="ltr">
                              {m.creditNote ? `${m.creditNote} · ${m.invoice.displayNumber}` : m.invoice.displayNumber}
                            </Link>
                            {` · ${m.invoice.customer}`}
                          </>
                        )}
                        {m.by && ` · ${m.by}`}
                      </p>
                      {m.note && <p className="text-ink-2 mt-0.5 text-xs break-words">{m.note}</p>}
                      {m.purchase && (
                        <p className="text-muted mt-0.5 text-[11px]">
                          {m.purchase.vendor ? `${m.purchase.vendor} · ` : ''}
                          {m.purchase.due ? t('owed') : t('paidNow')}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-end">
                      <p className={cn('text-sm font-extrabold tabular-nums', qty > 0 ? 'text-brand-deep' : qty < 0 ? 'text-danger' : 'text-muted')} dir="ltr">
                        {num(qty, true)}
                      </p>
                      <p className="text-muted text-[11px] tabular-nums">{t('balance', { count: num(Number(m.balance)) })}</p>
                      {m.value !== null && Number(m.value) !== 0 && (
                        <p className="text-muted text-[11px] tabular-nums">{t('value', { amount: money(Math.abs(Number(m.value))) })}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {movements.hasNextPage && (
            <Button
              type="button"
              variant="outline"
              disabled={movements.isFetchingNextPage}
              onClick={() => void movements.fetchNextPage()}
              className="rounded-btn border-line-strong bg-surface text-ink hover:bg-canvas mt-2 h-9 w-full gap-2 text-xs font-bold"
            >
              {movements.isFetchingNextPage && <Loader2 className="size-3.5 animate-spin" />}
              {t('older')}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
