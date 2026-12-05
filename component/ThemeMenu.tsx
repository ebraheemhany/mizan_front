// component/ThemeMenu.tsx
// The light/dark switch: an icon button (sun, moon, or screen for "match the device") that
// opens a short menu of the three choices. In the dashboard's top bar, the phone header
// and the account pages; the marketing pages stay light and have no switch.
'use client';

import { Menu } from '@base-ui/react/menu';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { checkBadge, menuItem } from '@/components/ui/menu-styles';
import type { ThemeChoice } from '@/lib/theme';
import { setThemeChoice, useThemeChoice } from '@/lib/use-theme';
import { cn } from '@/lib/utils';

const CHOICES = [
  { value: 'light', Icon: Sun },
  { value: 'dark', Icon: Moon },
  { value: 'system', Icon: Monitor },
] as const satisfies readonly { value: ThemeChoice; Icon: typeof Sun }[];

const TRIGGERS = {
  /** Bordered square, like the notifications bell in the top bar. */
  outline:
    'border-line-strong bg-surface text-ink-2 hover:bg-canvas data-popup-open:bg-canvas focus-visible:ring-brand/30 rounded-btn flex size-10 shrink-0 items-center justify-center border transition-colors outline-none focus-visible:ring-2',
  /** Borderless, like the menu button in the phone header. */
  ghost:
    'text-ink-2 hover:bg-canvas data-popup-open:bg-canvas focus-visible:ring-brand inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors outline-none focus-visible:ring-2',
};

export default function ThemeMenu({
  variant = 'outline',
  className,
}: {
  variant?: keyof typeof TRIGGERS;
  className?: string;
}) {
  const t = useTranslations('Theme');
  const choice = useThemeChoice();
  const Current = CHOICES.find((c) => c.value === choice)?.Icon ?? Monitor;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t('label', { current: t(choice) })}
        className={cn(TRIGGERS[variant], className)}
      >
        <Current className="size-4" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuLabel>{t('title')}</DropdownMenuLabel>
        <Menu.RadioGroup
          value={choice}
          onValueChange={(value: ThemeChoice) => setThemeChoice(value)}
          className="flex flex-col gap-0.5"
        >
          {CHOICES.map(({ value, Icon }) => (
            <Menu.RadioItem
              key={value}
              value={value}
              closeOnClick
              className={cn(
                menuItem,
                'data-checked:bg-brand-soft data-checked:text-brand-deep data-checked:font-bold data-checked:[&_svg:not([class*=text-])]:text-brand',
              )}
            >
              <Icon />
              {t(value)}
              <Menu.RadioItemIndicator className={checkBadge}>
                <Check />
              </Menu.RadioItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
