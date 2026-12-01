# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Egyptian companies, from growing businesses to large ones with many departments and users (confirmed by the user on 2026-12-01: "it is for companies, not shops"). Buyers are owners, general managers and finance managers; daily users are accountants, sales, purchasing and HR staff, each with their own role and permissions in one company account. They work in Arabic first, in Egyptian pounds.

## Product Purpose

Mizan (ميزان) runs the financial side of a company: customers, quotes, invoices, payments and cheques, expenses, suppliers, inventory, payroll, deals and tasks, with books and reports kept automatically in the background. Success: management sees the company's real numbers at any moment, every department works in one system with clear permissions and an audit trail, and the books are always a real accountant's books.

## Positioning

Built for Egypt, not translated: Arabic-first UI, EGP, Egyptian VAT, cheques that can bounce, payroll by Egyptian rules, salary transfer files for Egyptian banks, customers paying an invoice by card (the company's own Paymob) or transfer receipt, invoices sent on WhatsApp, Egyptian Tax Authority e-invoicing being prepared. The ledger is written for the owner automatically, so the numbers are always a real accountant's numbers.

## Operating Context

Daily: issue an invoice or quote, send it on WhatsApp or email, record a payment or cheque, snap a receipt photo for an expense. Monthly: see who is late, run payroll, close the month, hand reports to the accountant. Web app plus a desktop app (Windows and Mac) and a free AI assistant that answers and acts inside the account.

## Capabilities and Constraints

- Plans: Free (0 EGP, up to 3 users, 100 invoices a month), Professional (299 EGP/month, up to 10 users, unlimited invoices, all reports, recurring invoices and payroll), Business (799 EGP/month, up to 50 users, roles and audit log, priority support).
- Locales: Arabic (RTL, default) and English. Every marketing string lives in `messages/{ar,en}.json`.
- ETA e-invoicing is built but not in production yet: copy must say it is coming, never that it is live.
- Next.js 16 + Tailwind 4 + next-intl; pages must stay statically rendered.

## Brand Commitments

- Name: ميزان / Mizan. The logo idea is a balance scale (may be redrawn, idea kept).
- Colors and type may change (confirmed by the user on 2026-11-30); the old green is not binding.
- Voice: clear, simple Modern Standard Arabic with concrete situations from real work, not generic slogans (confirmed 2026-11-30).
- The site must not read as AI-made: no generic SaaS phrasing, no template look.

## Evidence on Hand

No testimonials, customer logos, usage numbers or press exist. Never invent any. Demo numbers in product previews must be labeled as illustrative. Photos: `public/image/using_image.jfif`, `public/image/cat_image.jfif` (stock-like, optional).

## Product Principles

1. The owner's question comes first: who owes me, what came in, what went out.
2. Accounting happens in the background; the owner sees plain language.
3. Egyptian reality is the default, not a setting.
4. Nothing claimed that the product does not do today.
