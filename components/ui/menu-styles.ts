// components/ui/menu-styles.ts
// One look for everything that opens a list from a control: choice lists (Select), action
// menus (DropdownMenu) and searchable pickers (Popover + Command). The primitives use these;
// a call site adds layout only (width, height), never its own colours.

const scrollbar =
  '[scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-line-strong';

/** The floating panel: rounded, a soft green-tinted shadow, a short fade-and-zoom in and out. */
export const menuPanel =
  'border-line bg-surface text-ink z-50 origin-(--transform-origin) rounded-2xl border p-1.5 shadow-[0_18px_44px_-14px_rgba(4,60,42,0.30),0_3px_10px_-4px_rgba(4,60,42,0.10)] outline-none transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100 motion-reduce:transition-none';

/** A panel whose list scrolls (choice lists, long menus). */
export const menuPanelScroll = `${menuPanel} max-h-[min(var(--available-height),20rem)] overflow-x-hidden overflow-y-auto ${scrollbar}`;

/**
 * A row: the one under the pointer or the keys turns light green with its icon; data-selected
 * (the chosen one in a choice list) is green and bold.
 */
export const menuItem =
  "text-ink-2 relative flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-start text-xs font-semibold outline-none select-none transition-colors data-highlighted:bg-brand-soft/60 data-highlighted:text-brand-deep data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted data-highlighted:[&_svg:not([class*='text-'])]:text-brand";

/** The chosen row in a choice list. */
export const menuItemSelected = 'data-selected:bg-brand-soft data-selected:text-brand-deep data-selected:font-bold';

/** A row that deletes or ends something. */
export const menuItemDanger =
  'text-danger! data-highlighted:bg-danger-soft! data-highlighted:text-danger! [&_svg]:text-danger!';

/** The filled green circle with a check that marks the chosen row. */
export const checkBadge =
  'bg-brand ms-auto flex size-5 shrink-0 items-center justify-center rounded-full text-white shadow-sm shadow-brand/30 [&_svg]:size-3! [&_svg]:text-white!';

/** A small heading over a group of rows. */
export const menuLabel = 'text-muted px-3 pt-2 pb-1 text-[11px] font-bold';

export const menuSeparator = 'bg-line mx-1 my-1.5 h-px';

/**
 * The control that opens a choice list or a picker (a form field): green border and ring
 * while open. Give its chevron selectChevron.
 */
export const selectTrigger =
  'group/trigger border-line-strong bg-surface text-ink rounded-btn flex h-11 w-full min-w-0 items-center justify-between gap-2 border ps-3 pe-1.5 text-start text-xs font-semibold transition-[border-color,box-shadow] outline-none hover:border-brand/50 focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/10 data-popup-open:border-brand data-popup-open:ring-4 data-popup-open:ring-brand/10 aria-invalid:border-danger aria-invalid:ring-danger/10 disabled:cursor-not-allowed disabled:opacity-60 data-placeholder:text-muted data-placeholder:font-medium';

/** The chevron's tile at the end of a trigger: turns green and flips while the list is open. */
export const selectChevron =
  'bg-canvas text-muted pointer-events-none flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 group-hover/trigger:text-brand group-data-popup-open/trigger:bg-brand group-data-popup-open/trigger:text-white [&_svg]:size-4 [&_svg]:transition-transform [&_svg]:duration-200 group-data-popup-open/trigger:[&_svg]:rotate-180';
