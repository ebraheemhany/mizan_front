// components/invoices/CustomerCombobox.tsx
'use client';

import { useState, type FormEvent } from 'react';
import { ChevronDown, UserRoundPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { selectChevron, selectTrigger } from '@/components/ui/menu-styles';
import { cn } from '@/lib/utils';

export type CustomerOption = { id: string; name: string; city: string };

export default function CustomerCombobox({
  id,
  value,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  addCustomerText,
  addCustomerDescription,
  customerNameLabel,
  customerNamePlaceholder,
  customerCityLabel,
  customerCityPlaceholder,
  customerNameRequired,
  createCustomerText,
  cancelText,
  invalid,
  onChange,
  onAddCustomer,
}: {
  id?: string;
  value: string;
  options: CustomerOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  addCustomerText: string;
  addCustomerDescription: string;
  customerNameLabel: string;
  customerNamePlaceholder: string;
  customerCityLabel: string;
  customerCityPlaceholder: string;
  customerNameRequired: string;
  createCustomerText: string;
  cancelText: string;
  invalid?: boolean;
  onChange: (id: string) => void;
  /**
   * Creates the customer and returns its id (or null if it failed, e.g. the
   * user may not add customers; the caller shows the error). May be async.
   */
  onAddCustomer: (customer: { name: string; city: string }) => string | null | Promise<string | null>;
}) {
  const [open, setOpen] = useState(false);
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [nameError, setNameError] = useState('');
  const current = options.find((o) => o.id === value);

  async function addCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // This form sits inside the invoice form in the React tree; keep the submit here.
    event.stopPropagation();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError(customerNameRequired);
      return;
    }

    const id = await onAddCustomer({ name: trimmedName, city: city.trim() });
    if (!id) return;
    onChange(id);
    setName('');
    setCity('');
    setNameError('');
    setAddingCustomer(false);
    setOpen(false);
  }

  function closePopover(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setAddingCustomer(false);
      setName('');
      setCity('');
      setNameError('');
    }
  }

  return (
    <Popover open={open} onOpenChange={closePopover}>
      <PopoverTrigger
        id={id}
        aria-invalid={invalid}
        className={cn(selectTrigger, 'text-sm')}
      >
        <span className={cn('min-w-0 flex-1 truncate', current ? 'text-ink font-semibold' : 'text-muted font-medium')}>
          {current ? current.name : placeholder}
        </span>
        <span className={selectChevron}>
          <ChevronDown />
        </span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0"
      >
        <Command>
          {addingCustomer ? (
            <form onSubmit={addCustomer} className="space-y-3 p-2">
              <div className="flex items-center gap-2 pb-1">
                <UserRoundPlus className="text-brand size-4" />
                <h3 className="text-ink text-sm font-bold">
                  {addCustomerText}
                </h3>
              </div>
              <label className="text-ink-2 block text-xs font-semibold">
                {customerNameLabel}
                <Input
                  autoFocus
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (event.target.value.trim()) setNameError('');
                  }}
                  placeholder={customerNamePlaceholder}
                  aria-invalid={!!nameError}
                  className="rounded-btn border-line-strong bg-surface focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 mt-1.5 h-10 text-sm"
                />
              </label>
              {nameError && (
                <p role="alert" className="text-danger text-xs font-semibold">
                  {nameError}
                </p>
              )}
              <label className="text-ink-2 block text-xs font-semibold">
                {customerCityLabel}
                <Input
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder={customerCityPlaceholder}
                  className="rounded-btn border-line-strong bg-surface focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 mt-1.5 h-10 text-sm"
                />
              </label>
              <p className="text-muted text-xs leading-5">
                {addCustomerDescription}
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAddingCustomer(false);
                    setName('');
                    setCity('');
                    setNameError('');
                  }}
                  className="rounded-btn border-line-strong h-9 px-3 text-xs"
                >
                  {cancelText}
                </Button>
                <Button
                  type="submit"
                  className="rounded-btn bg-brand hover:bg-brand/90 h-9 px-3 text-xs font-bold text-white"
                >
                  {createCustomerText}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <CommandInput placeholder={searchPlaceholder} />
              <CommandList>
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>
                  {options.map((o) => (
                    <CommandItem
                      key={o.id}
                      value={`${o.name} ${o.city}`}
                      checked={o.id === value}
                      onSelect={() => {
                        onChange(o.id);
                        setOpen(false);
                      }}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">
                          {o.name}
                        </span>
                        {o.city && (
                          <span className="text-muted block text-xs">
                            {o.city}
                          </span>
                        )}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
              <div className="border-line border-t p-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setAddingCustomer(true)}
                  className="text-brand hover:bg-brand-soft hover:text-brand-deep h-auto min-h-10 w-full justify-start gap-2.5 rounded-xl px-3 py-2 text-xs font-bold"
                >
                  <UserRoundPlus className="size-4" />
                  {addCustomerText}
                </Button>
              </div>
            </>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
