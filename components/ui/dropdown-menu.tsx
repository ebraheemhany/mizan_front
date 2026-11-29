'use client';

// An action menu in Mizan's look (components/ui/menu-styles.ts): the same panel as the choice
// lists; a row's icon turns green under the pointer, a destructive row turns soft red.

import type { ComponentProps } from 'react';
import { Menu as DropdownMenuPrimitive } from '@base-ui/react/menu';
import { cn } from '@/lib/utils';
import { menuItem, menuItemDanger, menuLabel, menuPanelScroll, menuSeparator } from '@/components/ui/menu-styles';

function DropdownMenu(props: DropdownMenuPrimitive.Root.Props) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuTrigger(props: DropdownMenuPrimitive.Trigger.Props) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

function DropdownMenuContent({
  className,
  align = 'end',
  side = 'bottom',
  sideOffset = 6,
  ...props
}: DropdownMenuPrimitive.Popup.Props & {
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
}) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Positioner align={align} side={side} sideOffset={sideOffset} className="isolate z-50">
        <DropdownMenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(menuPanelScroll, 'flex min-w-48 flex-col gap-0.5', className)}
          {...props}
        />
      </DropdownMenuPrimitive.Positioner>
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuItem({
  className,
  variant = 'default',
  ...props
}: DropdownMenuPrimitive.Item.Props & {
  /** destructive: deletes or ends something (red, soft red under the pointer). */
  variant?: 'default' | 'destructive';
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(menuItem, variant === 'destructive' && menuItemDanger, className)}
      {...props}
    />
  );
}

/** A small heading over the rows that follow (not focusable). */
function DropdownMenuLabel({ className, ...props }: ComponentProps<'div'>) {
  return <div role="presentation" data-slot="dropdown-menu-label" className={cn(menuLabel, className)} {...props} />;
}

function DropdownMenuSeparator({ className, ...props }: DropdownMenuPrimitive.Separator.Props) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(menuSeparator, className)}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
};
