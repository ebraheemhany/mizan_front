"use client"

// Searchable lists: the pickers (customer, product, owner, filters) inside a Popover, and the
// global search inside a dialog. Rows look like the choice lists' (components/ui/menu-styles):
// light green under the keys or pointer; `checked` marks the chosen one with the green check.

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { CheckIcon, SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { checkBadge, menuSeparator } from "@/components/ui/menu-styles"

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("bg-surface text-ink flex w-full min-w-0 flex-col overflow-hidden rounded-2xl", className)}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          "top-[12%] w-[calc(100%-2rem)] max-w-none translate-y-0 overflow-hidden rounded-card border border-line bg-surface p-0 text-ink shadow-float ring-0 sm:max-w-2xl",
          className
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {/* The palette: a roomier search box and list than a picker's. */}
        <Command className="rounded-none [&_[data-slot=command-input-wrapper]]:p-4 [&_[data-slot=command-input-box]]:h-12 [&_[data-slot=command-input]]:text-sm [&_[data-slot=command-item]]:text-sm [&_[data-slot=command-list]]:p-2">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="border-line border-b p-2">
      <div
        data-slot="command-input-box"
        className="bg-canvas focus-within:border-brand/40 focus-within:bg-surface focus-within:ring-brand/10 flex h-10 items-center gap-2 rounded-xl border border-transparent px-3 transition-[border-color,background-color,box-shadow] focus-within:ring-4"
      >
        <SearchIcon aria-hidden className="text-muted size-4 shrink-0" />
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "placeholder:text-muted min-w-0 flex-1 bg-transparent text-xs font-medium outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
      </div>
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-[min(60vh,20rem)] scroll-py-1.5 overflow-x-hidden overflow-y-auto p-1.5 outline-none [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin]",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("text-muted py-6 text-center text-xs font-medium", className)}
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "text-ink overflow-hidden [&_[cmdk-group-items]]:flex [&_[cmdk-group-items]]:flex-col [&_[cmdk-group-items]]:gap-0.5",
        // The heading: the same small label as the menus' (menuLabel).
        "**:[[cmdk-group-heading]]:text-muted **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pt-2 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-[11px] **:[[cmdk-group-heading]]:font-bold",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn(menuSeparator, className)} {...props} />
}

function CommandItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item> & {
  /** The chosen row: green, bold, and the green check at its end. */
  checked?: boolean
}) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      data-checked={checked ? "true" : undefined}
      className={cn(
        "group/command-item text-ink-2 relative flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-semibold outline-hidden select-none transition-colors",
        "data-[selected=true]:bg-brand-soft/60 data-[selected=true]:text-brand-deep",
        "data-[checked=true]:bg-brand-soft data-[checked=true]:text-brand-deep data-[checked=true]:font-bold",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted data-[selected=true]:[&_svg:not([class*='text-'])]:text-brand",
        className
      )}
      {...props}
    >
      {children}
      {checked && (
        <span className={checkBadge}>
          <CheckIcon strokeWidth={3} />
        </span>
      )}
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "text-muted ms-auto text-xs tracking-widest group-data-[selected=true]/command-item:text-brand-deep",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
