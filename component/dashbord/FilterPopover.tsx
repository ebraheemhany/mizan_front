// components/app/FilterPopover.tsx
'use client';

import { useState } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export type Option = { value: string; label: string };

export default function FilterPopover({
  icon: Icon,
  label,
  value,
  options,
  onChange,
  allValue,
  searchPlaceholder,
  emptyText,
}: {
  icon: LucideIcon;
  label?: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  /** القيمة اللي معناها "من غير فلتر". لو ما اتحددتش الزرار مش بيتلوّن (زي الترتيب) */
  allValue?: string;
  /** لو اتحدد بيظهر حقل بحث جوه القائمة */
  searchPlaceholder?: string;
  emptyText?: string;
}) {
  const [open, setOpen] = useState(false);

  const current = options.find((o) => o.value === value);
  const active = allValue !== undefined && value !== allValue;

  const text =
    allValue === undefined
      ? label && current
        ? `${label}: ${current.label}`
        : current?.label
      : active
        ? `${label}: ${current?.label}`
        : label;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          'group/trigger rounded-btn focus-visible:ring-brand/10 data-popup-open:border-brand data-popup-open:ring-brand/10 inline-flex h-10 items-center gap-2 border px-3.5 text-sm font-semibold transition-[border-color,box-shadow,background-color] outline-none focus-visible:ring-4 data-popup-open:ring-4',
          active
            ? 'border-brand/30 bg-brand-soft text-brand-deep shadow-sm hover:bg-brand-soft/80'
            : 'border-line-strong bg-surface text-ink-2 shadow-sm hover:border-brand/40 hover:bg-canvas',
        )}
        aria-label={text}
        aria-haspopup="dialog"
      >
        <Icon
          className={cn(
            'size-4 shrink-0',
            active ? 'text-brand' : 'text-muted',
          )}
        />
        <span className="max-w-48 truncate">{text}</span>
        <ChevronDown className="text-muted group-data-popup-open/trigger:text-brand size-3.5 shrink-0 transition-transform duration-200 group-data-popup-open/trigger:rotate-180" />
      </PopoverTrigger>

      <PopoverContent align="start" className="w-64 gap-0 overflow-hidden p-0">
        <Command>
          {searchPlaceholder && <CommandInput placeholder={searchPlaceholder} />}
          <CommandList>
            {emptyText && <CommandEmpty>{emptyText}</CommandEmpty>}
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  checked={o.value === value}
                  onSelect={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                >
                  <span className="flex-1 truncate">{o.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}