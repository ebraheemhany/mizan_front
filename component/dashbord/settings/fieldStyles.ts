import { selectTrigger } from '@/components/ui/menu-styles';

export const settingsControl =
  'border-line-strong rounded-btn bg-surface text-ink placeholder:text-muted h-11 w-full border px-3 text-xs transition-colors outline-none hover:border-brand/50 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-60';

export const settingsInput = `${settingsControl} min-w-0 text-start`;

/** A settings field that opens a list: the shared trigger (components/ui/menu-styles). */
export const settingsSelectTrigger = selectTrigger;

export const settingsTextarea =
  'border-line-strong rounded-btn bg-surface text-ink placeholder:text-muted min-h-24 w-full resize-y border px-3 py-2.5 text-start text-xs transition-colors outline-none hover:border-brand/50 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 aria-invalid:border-danger';

export const settingsLabel = 'text-ink-2 mb-1.5 block text-xs font-bold';
