// lib/validations/expenses.ts
import { z } from 'zod';

// الرسائل مفاتيح ترجمة، بتتترجم في الـ component
// Same rules as the backend (POST /api/expenses), so a bad value is caught on its field
// instead of coming back as a generic validation error.
export const quickExpenseSchema = z
  .object({
  title: z.string().trim().min(1, 'titleRequired').max(120, 'titleTooLong'),
  amount: z
    .string()
    .trim()
    // "1,250" → "1250", ".5" → "0.5"
    .transform((v) => v.replace(/,/g, '').replace(/^\./, '0.'))
    .pipe(z.string().regex(/^\d{1,12}(\.\d{1,2})?$/, 'amountInvalid'))
    .refine((v) => Number(v) > 0, 'amountInvalid'),
  category: z.enum([
    'salaries',
    'rent',
    'purchases',
    'marketing',
    'utilities',
    'software',
  ]),
  date: z.string().min(1, 'dateRequired'),
    /** Where the money came from; "due": not paid yet (owed to the supplier). */
    paidFrom: z.enum(['bank', 'cash', 'card', 'due']),
    /** When a due one has to be paid (optional). */
    dueDate: z.string().optional(),
    /** The supplier's name: one from the list, or a new one (added when saved). */
    vendor: z.string().trim().max(120, 'vendorTooLong').optional(),
    /** The VAT included in the amount (input VAT); empty = none. */
    vat: z
      .string()
      .trim()
      .transform((v) => v.replace(/,/g, '').replace(/^\./, '0.'))
      .pipe(z.string().regex(/^(\d{1,12}(\.\d{1,2})?)?$/, 'vatInvalid'))
      .optional(),
  })
  .superRefine((v, ctx) => {
    if (v.vat && Number(v.vat) >= Number(v.amount)) ctx.addIssue({ code: 'custom', path: ['vat'], message: 'vatTooHigh' });
    if (v.paidFrom === 'due' && v.dueDate && v.dueDate < v.date) {
      ctx.addIssue({ code: 'custom', path: ['dueDate'], message: 'dueBeforeDate' });
    }
  });

export type QuickExpenseValues = z.infer<typeof quickExpenseSchema>;
