// lib/validations/customer.ts
import { z } from 'zod';
import type { Customer } from '@/lib/mock/customers';
type CustomerMessages = {
  nameRequired: string;
  nameMax: string;
  phoneInvalid: string;
  emailInvalid: string;
  notesMax: string;
  nationalIdInvalid: string;
  countryInvalid: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s-]{8,15}$/;

export const createCustomerSchema = (m: CustomerMessages) =>
  z.object({
    name: z.string().trim().min(1, m.nameRequired).max(80, m.nameMax),
    contact: z.string().trim().max(80),
    phone: z.string().trim().refine((v) => v === '' || PHONE.test(v), m.phoneInvalid),
    email: z.string().trim().refine((v) => v === '' || EMAIL.test(v), m.emailInvalid),
    city: z.string().trim().max(60),
    ownerId: z.string().min(1),
    taxNumber: z.string().trim().max(30),
    notes: z.string().max(500, m.notesMax),
    // E-invoicing (ETA): '' = decided by the tax number (B with one, else P).
    etaType: z.enum(['', 'B', 'P', 'F']),
    nationalId: z.string().trim().refine((v) => v === '' || /^\d{14}$/.test(v), m.nationalIdInvalid),
    country: z.string().trim().refine((v) => v === '' || /^[A-Za-z]{2}$/.test(v), m.countryInvalid),
    governorate: z.string().trim().max(100),
    street: z.string().trim().max(200),
    buildingNumber: z.string().trim().max(100),
  });

export type CustomerFormValues = z.infer<ReturnType<typeof createCustomerSchema>>;



// بيحوّل العميل لقيم النموذج (الحقول الفاضية بتبقى نص فاضي)
export function customerToFormValues(c: Customer): CustomerFormValues {
  return {
    name: c.name,
    contact: c.contact,
    phone: c.phone,
    email: c.email,
    city: c.city,
    ownerId: c.ownerId,
    taxNumber: c.taxNumber ?? '',
    notes: c.notes ?? '',
    etaType: c.etaType ?? '',
    nationalId: c.nationalId ?? '',
    country: c.country ?? '',
    governorate: c.governorate ?? '',
    street: c.street ?? '',
    buildingNumber: c.buildingNumber ?? '',
  };
}
