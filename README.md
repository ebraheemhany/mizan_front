# Mizan

CRM and accounting for Egyptian companies: customers, deals, quotes, invoices, payroll and the books, in Arabic and English.

This is the web app. The API is in [mizan_back](https://github.com/ebraheemhany/mizan_back).

[![Mizan home page](https://raw.githubusercontent.com/ebraheemhany/ebraheemhany/main/assets/mizan.webp)](https://mizanfront-production.up.railway.app/en)

**[Open the live site](https://mizanfront-production.up.railway.app/en)**

## What it does

- **Sales:** customers with CSV import, a drag-and-drop deals pipeline, and quotes that clients accept from a public link and that become invoices in one click.
- **Invoicing:** recurring invoices, payment reminders, credit notes, and sharing on WhatsApp or by email.
- **Accounting:** each invoice, payment and expense writes its own journal entry. Includes a chart of accounts, month closing and exports to Excel.
- **Company:** payroll, suppliers, inventory, tasks, an audit log, and roles that control what each person sees.
- **Desktop app:** a Windows and macOS window on the same site, built with Tauri. See [`desktop/`](desktop/README.md).

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, TanStack Query and Table, React Hook Form, Zod, next-intl, Recharts, dnd kit.

## Run it locally

You need Node 24 and the [API](https://github.com/ebraheemhany/mizan_back) running on port 4000.

```bash
npm install
cp .env.example .env.local
npm run dev      # http://localhost:3000
```

| Variable | What it is |
| --- | --- |
| `BACKEND_URL` | API address, used by the Next.js server |
| `NEXT_PUBLIC_API_URL` | The same API, called from the browser |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in. Leave empty to hide the button |

## Where things live

| Path | Contents |
| --- | --- |
| `app/[locale]/(marketing)` | Public site |
| `app/[locale]/(pages)/(dashboard)` | The app itself |
| `component/dashbord` | Dashboard features |
| `lib` | API client, auth, money, exports, validation |
| `messages` | Arabic and English text |
