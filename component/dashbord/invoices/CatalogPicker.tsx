// component/dashbord/invoices/CatalogPicker.tsx
// Picking a catalog item for an invoice, quote or recurring line: it fills the line's text and
// price and links the line to the item, so an issued invoice takes products out of stock.
// LinkedItem shows the link under the line (code, what's on hand) with a way to undo it.
'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link2Off, Package, PackageSearch } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMoney } from '@/lib/money';
import { useCatalogSearch, useProduct, type ApiProduct } from '@/lib/products/hooks';
import { queryKeys } from '@/lib/query/keys';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { cn } from '@/lib/utils';

export function CatalogPicker({ onPick, index }: { onPick: (item: ApiProduct) => void; index: number }) {
  const t = useTranslations('Catalog');
  const money = useMoney();
  const format = useFormatter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim(), 250);
  const results = useCatalogSearch(q, open);
  const items = results.data ?? [];

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch('');
      }}
    >
      <PopoverTrigger
        type="button"
        aria-label={t('pick', { index: index + 1 })}
        title={t('pickTitle')}
        className="rounded-btn border-line-strong bg-surface text-muted hover:border-brand/50 hover:bg-brand-soft hover:text-brand-deep focus-visible:border-brand focus-visible:ring-brand/15 flex size-11 shrink-0 items-center justify-center border transition-colors outline-none focus-visible:ring-2"
      >
        <PackageSearch className="size-4" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="border-line bg-surface w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden rounded-xl border p-0 shadow-lg"
      >
        {/* Searched on the server (name or code): no filtering here. */}
        <Command shouldFilter={false} className="bg-surface rounded-xl p-1.5">
          <CommandInput value={search} onValueChange={setSearch} placeholder={t('search')} className="text-ink placeholder:text-muted" />
          <CommandList className="max-h-72 py-1">
            <CommandEmpty className="text-muted py-5 text-center text-xs">{results.isFetching ? t('loading') : t('empty')}</CommandEmpty>
            <CommandGroup>
              {items.map((item) => (
                <CommandItem
                  key={item.id}
                  value={item.id}
                  className="data-selected:bg-brand-soft data-selected:text-brand-deep rounded-lg px-3 py-2.5"
                  onSelect={() => {
                    // The line will show this item: no need to fetch it again.
                    queryClient.setQueryData(queryKeys.products.detail(item.id), item);
                    onPick(item);
                    setOpen(false);
                    setSearch('');
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{item.name}</span>
                    <span className="text-muted block text-xs">
                      <span dir="ltr">{item.code}</span>
                      {item.type === 'product' && item.stock !== null && (
                        <span className={cn(item.stock <= 0 && 'text-danger font-semibold')}>
                          {' · '}
                          {t('onHand', { count: format.number(item.stock, { maximumFractionDigits: 3, numberingSystem: 'latn' }) })}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="text-ink shrink-0 text-xs font-bold tabular-nums">{money(Number(item.price))}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/** Under a linked line: the item's code and, for a product, what's on hand (red if this line needs more). */
export function LinkedItem({ productId, quantity, onUnlink }: { productId: string; quantity: string; onUnlink: () => void }) {
  const t = useTranslations('Catalog');
  const format = useFormatter();
  const { data: item } = useProduct(productId);
  if (!item) return null;
  const wanted = Number(String(quantity).replace(/,/g, '').trim());
  const stock = item.type === 'product' ? item.stock : null;
  const short = stock !== null && Number.isFinite(wanted) && wanted > stock;
  const num = (v: number) => format.number(v, { maximumFractionDigits: 3, numberingSystem: 'latn' });

  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
      <span className="bg-brand-soft text-brand-deep inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold">
        <Package className="size-3" />
        <span dir="ltr">{item.code}</span>
      </span>
      {stock !== null && (
        <span className={cn('font-semibold', short ? 'text-danger' : 'text-muted')}>
          {short ? t('short', { count: num(stock) }) : t('onHand', { count: num(stock) })}
        </span>
      )}
      <button type="button" onClick={onUnlink} className="text-muted hover:text-danger inline-flex items-center gap-1 font-semibold">
        <Link2Off className="size-3" />
        {t('unlink')}
      </button>
    </p>
  );
}
