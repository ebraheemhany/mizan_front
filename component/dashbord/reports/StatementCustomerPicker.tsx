// component/dashbord/reports/StatementCustomerPicker.tsx
'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useCustomers, type CustomerListParams } from '@/lib/customers/hooks';
import { useMoney } from '@/lib/money';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { selectChevron, selectTrigger } from '@/components/ui/menu-styles';
import { cn } from '@/lib/utils';

/** Customers for the statement, largest balance first (also how the default one is picked). */
export const STATEMENT_CUSTOMERS: CustomerListParams = {
  status: 'all',
  balance: 'all',
  sort: 'balance',
  page: 1,
  pageSize: 50,
};

/** Picks the customer; the list is searched on the server once the user pauses typing. */
export default function StatementCustomerPicker({
  value,
  label,
  onChange,
}: {
  value: string | null;
  /** The chosen customer's name, when known. */
  label: string | null;
  onChange: (customer: { id: string; name: string }) => void;
}) {
  const t = useTranslations('ReportsApi');
  const money = useMoney();
  const errorMessage = useApiErrorMessage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const typed = query.trim();
  const debounced = useDebouncedValue(typed, 250);
  const list = useCustomers(
    { ...STATEMENT_CUSTOMERS, q: debounced.slice(0, 100) || undefined }, // the API's limit
    { enabled: open },
  );
  const items = list.data?.items ?? [];
  const searching = typed !== debounced || list.isFetching;

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) setQuery('');
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <PopoverTrigger
        className={cn(selectTrigger, 'h-10 font-bold sm:w-64')}
      >
        <span className={cn('min-w-0 flex-1 truncate', !label && 'text-muted font-medium')}>{label ?? t('pickCustomer')}</span>
        <span className={selectChevron}>
          <ChevronDown />
        </span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[min(22rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0"
      >
        {/* Matching happens on the server (name, contact, phone, email). */}
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder={t('searchCustomers')}
           
          />
          <CommandList>
            <CommandEmpty>
              {searching || list.isPending
                ? t('searching')
                : list.isError
                  ? errorMessage(list.error)
                  : t('noMatches')}
            </CommandEmpty>
            <CommandGroup>
              {items.map((c) => (
                <CommandItem
                  key={c.id}
                  value={c.id}
                  onSelect={() => {
                    onChange({ id: c.id, name: c.name });
                    toggle(false);
                  }}
                  checked={c.id === value}
                >
                  <span className="min-w-0 flex-1 truncate font-semibold">{c.name}</span>
                  <span className="text-muted text-xs tabular-nums">{money(Number(c.balance))}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
