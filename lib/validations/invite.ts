// lib/validations/invite.ts
import { z } from 'zod';

// الرسائل مفاتيح ترجمة، بتتترجم في الـ component
export const inviteSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired'),
  email: z.string().trim().email('emailInvalid'),
  // A built-in role's key, or "custom:<id>" for one of the company's own roles (roleValue).
  role: z.string().min(1, 'roleRequired'),
});

export type InviteValues = z.infer<typeof inviteSchema>;
