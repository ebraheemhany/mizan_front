'use client';

// A text field with suggestions (anything may still be typed): replaces <datalist>, whose list
// the browser draws in its own grey style. The suggestions that match open under the field in
// the shared look (components/ui/menu-styles); none matching, no list.

import * as React from 'react';
import { Autocomplete } from '@base-ui/react/autocomplete';

import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { menuItem, menuPanelScroll } from '@/components/ui/menu-styles';

type SuggestInputProps = Omit<React.ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange'> & {
  value: string;
  onValueChange: (value: string) => void;
  suggestions: readonly string[];
};

export function SuggestInput({ value, onValueChange, suggestions, className, ...input }: SuggestInputProps) {
  // Each once, and no blanks.
  const items = React.useMemo(() => [...new Set(suggestions.map((s) => s.trim()).filter(Boolean))], [suggestions]);

  return (
    <Autocomplete.Root items={items} value={value} onValueChange={(next) => onValueChange(next)} openOnInputClick>
      <Autocomplete.Input render={<Input />} className={className} {...input} />
      <Autocomplete.Portal>
        <Autocomplete.Positioner side="bottom" align="start" sideOffset={6} className="isolate z-50">
          <Autocomplete.Popup className={cn(menuPanelScroll, 'w-(--anchor-width) min-w-48 data-empty:hidden')}>
            <Autocomplete.List className="flex flex-col gap-0.5">
              {(item: string) => (
                <Autocomplete.Item key={item} value={item} className={menuItem}>
                  <span className="min-w-0 flex-1 truncate">{item}</span>
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
