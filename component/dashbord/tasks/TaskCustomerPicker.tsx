// component/dashbord/tasks/TaskCustomerPicker.tsx
'use client';

import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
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
import { useCustomers } from '@/lib/customers/hooks';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { selectChevron, selectTrigger } from '@/components/ui/menu-styles';
import { cn } from '@/lib/utils';

export type PickedCustomer = { id: string; name: string };

/**
 * The (optional) customer a task is linked to. Customers are searched on the server once
 * the user pauses typing, and only while the list is open.
 */
export default function TaskCustomerPicker({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: PickedCustomer | null;
  onChange: (customer: PickedCustomer | null) => void;
}) {
  const t = useTranslations('TasksApi');
  const errorMessage = useApiErrorMessage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const typed = query.trim();
  const debounced = useDebouncedValue(typed, 250);
  const list = useCustomers(
    {
      q: debounced.slice(0, 100) || undefined, // the API's limit
      status: 'all',
      balance: 'all',
      sort: 'name',
      page: 1,
      pageSize: 50,
    },
    { enabled: open },
  );
  // While a new search is on its way the previous results are stale: show none, so Enter
  // can't pick a customer from the old list (cmdk highlights the first item).
  const stale = typed !== debounced || list.isPlaceholderData;
  const items = stale ? [] : (list.data?.items ?? []);
  const searching = stale || list.isFetching;

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) setQuery('');
  }

  function pick(customer: PickedCustomer | null) {
    onChange(customer);
    toggle(false);
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <PopoverTrigger
        id={id}
        className={selectTrigger}
      >
        <span className={cn('min-w-0 flex-1 truncate', value ? 'text-ink font-semibold' : 'text-muted font-medium')}>
          {value ? value.name : t('customerNone')}
        </span>
        <span className={selectChevron}>
          <ChevronDown />
        </span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0"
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
                  checked={c.id === value?.id}
                  onSelect={() => pick({ id: c.id, name: c.name })}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{c.name}</span>
                    {(c.phone || c.city) && (
                      <span className="text-muted block truncate text-xs">{c.phone || c.city}</span>
                    )}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          {value && (
            <div className="border-line border-t px-2 py-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => pick(null)}
                className="text-ink-2 hover:bg-canvas hover:text-ink h-auto w-full justify-start gap-2 rounded-lg px-2 py-2 text-xs font-bold"
              >
                <X className="size-4" />
                {t('customerClear')}
              </Button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
