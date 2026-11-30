// component/landing/StreetScenes.tsx
// What each shop window on "Mizan Street" shows: a small scene from the real product, with
// made-up names and amounts (the section says they are illustrative). The steps play the
// first time the shop comes into view (`.v` classes in globals.css); with "reduce motion"
// each scene is shown at its last step.
import type { CSSProperties } from 'react';
import { Check, FileSpreadsheet, MessageCircle, ScanLine } from 'lucide-react';

export type Demo = Record<string, string>;
const at = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

function Money({ value, cur, className = '' }: { value: string; cur: string; className?: string }) {
  return (
    <span className={`tabular-nums ${className}`}>
      {value} <span className="text-[0.75em] font-semibold opacity-70">{cur}</span>
    </span>
  );
}

export function InvoiceScene({ d, cur }: { d: Demo; cur: string }) {
  return (
    <div className="relative flex h-full items-center justify-center p-5">
      <div className="v v-rise bg-surface relative w-[86%] -rotate-1 rounded-md p-4 text-[11px] shadow-[0_10px_24px_-10px_rgb(8_16_40/0.45)]" style={at(0.1)}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-ink text-[13px] font-extrabold">{d.invoiceNo}</p>
            <p className="text-muted">{d.customer}</p>
          </div>
          <span className="bg-brand h-5 w-5 rounded" />
        </div>
        <div className="border-line mt-3 space-y-1.5 border-t pt-2.5">
          <p className="flex justify-between"><span className="text-ink-2">{d.line1}</span><Money value="3,500.00" cur={cur} /></p>
          <p className="flex justify-between"><span className="text-ink-2">{d.line2}</span><Money value="1,200.00" cur={cur} /></p>
          <p className="text-muted flex justify-between"><span>{d.vat}</span><Money value="658.00" cur={cur} /></p>
        </div>
        <p className="border-line text-ink mt-2 flex justify-between border-t pt-2 text-[13px] font-extrabold">
          <span>{d.total}</span>
          <Money value="5,358.00" cur={cur} />
        </p>
        <span className="v v-press mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#1f9d55] px-3 py-1.5 text-[11px] font-bold text-white" style={at(0.9)}>
          <MessageCircle className="size-3.5" aria-hidden="true" />
          {d.send}
        </span>
        <span className="v v-stamp border-success text-success absolute end-5 bottom-5 rotate-[-8deg] rounded-md border-[3px] px-3 py-1 text-base font-black tracking-wide" style={at(1.55)}>
          {d.paid}
        </span>
      </div>
    </div>
  );
}

export function ChequeScene({ d, cur }: { d: Demo; cur: string }) {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-5">
      <div
        className="v v-rise relative rounded-md border border-[#bfcbe6] p-4 text-[11px]"
        style={{
          ...at(0.1),
          background:
            'repeating-linear-gradient(135deg, rgb(30 70 160 / 0.05) 0 1px, transparent 1px 7px), #eef3fc',
        }}
      >
        <div className="flex items-start justify-between">
          <p className="text-brand-deep text-[12px] font-extrabold">{d.cheque}</p>
          <span className="relative h-6 w-16">
            <span className="v v-flash absolute inset-0 flex items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-800 opacity-0" style={at(0.2)}>
              {d.pending}
            </span>
            <span className="v v-pop bg-danger-soft text-danger absolute inset-0 flex items-center justify-center rounded-full text-[10px] font-bold" style={at(1.3)}>
              {d.bounced}
            </span>
          </span>
        </div>
        <p className="text-ink-2 mt-3">{d.chequeFrom}</p>
        <div className="mt-2 flex items-end justify-between">
          <span className="text-muted">{d.chequeDue}</span>
          <Money value="12,000.00" cur={cur} className="text-ink text-[15px] font-extrabold" />
        </div>
        <svg className="text-ink-2 mt-2 h-4 w-24" viewBox="0 0 96 16" aria-hidden="true">
          <path d="M2 12c8-10 14 6 22-2s10-6 16 0 12-8 20-2 14 4 34-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </div>
      <p className="v v-rise text-ink flex items-center justify-between rounded-md bg-white px-3 py-2 text-[11px] font-bold shadow-sm" style={at(1.85)}>
        <span>{d.reversed}</span>
        <Money value="+12,000.00" cur={cur} className="text-danger" />
      </p>
    </div>
  );
}

export function ReceiptScene({ d, cur }: { d: Demo; cur: string }) {
  const fields = [
    [d.vendor, d.receiptShop],
    [d.date, d.dateValue],
    [d.amount, `1,140.00 ${cur}`],
    [d.tax, `140.00 ${cur}`],
  ];
  return (
    <div className="flex h-full items-center gap-4 p-5">
      <div
        className="v v-rise relative w-[38%] shrink-0 bg-white px-3 pt-3 pb-6 text-[9px] shadow-[0_8px_18px_-8px_rgb(8_16_40/0.4)]"
        style={{
          ...at(0.05),
          clipPath:
            'polygon(0 0,100% 0,100% 94%,92% 100%,84% 94%,76% 100%,68% 94%,60% 100%,52% 94%,44% 100%,36% 94%,28% 100%,20% 94%,12% 100%,4% 94%,0 100%)',
        }}
      >
        <p className="text-ink text-center text-[10px] font-extrabold">{d.receiptShop}</p>
        <div className="mt-2 space-y-1.5">
          {[70, 52, 84, 46, 64].map((w, i) => (
            <span key={i} className="bg-line-strong block h-1 rounded" style={{ width: `${w}%` }} />
          ))}
        </div>
        <p className="text-ink mt-3 flex justify-between font-bold tabular-nums">
          <span>{d.amount}</span>
          <span>1,140.00</span>
        </p>
        <span className="v v-scan bg-brand pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-0 shadow-[0_0_10px_2px_rgb(30_70_160/0.5)]" style={at(0.5)} />
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-brand flex items-center gap-1.5 text-[10px] font-bold">
          <ScanLine className="size-3.5" aria-hidden="true" />
          {d.reading}
        </p>
        {fields.map(([label, value], i) => (
          <div key={label} className="border-line rounded-md border bg-white px-2.5 py-1.5">
            <p className="text-muted text-[9px]">{label}</p>
            <p className="v v-type text-ink truncate text-[11px] font-bold tabular-nums" style={at(1.3 + i * 0.22)}>
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PayrollScene({ d, cur }: { d: Demo; cur: string }) {
  const rows = [
    { name: d.emp1, net: '9,000.00' },
    { name: d.emp2, net: '7,000.00', advance: '−500.00' },
    { name: d.emp3, net: '6,200.00' },
  ];
  return (
    <div className="flex h-full flex-col justify-center p-5 text-[11px]">
      <p className="text-ink mb-2.5 text-[13px] font-extrabold">{d.payrollMonth}</p>
      <ul className="divide-line border-line divide-y rounded-md border bg-white">
        {rows.map((r, i) => (
          <li key={r.name} className="v v-rise flex items-center justify-between gap-2 px-3 py-2" style={at(0.15 + i * 0.15)}>
            <span className="text-ink-2 font-semibold">{r.name}</span>
            <span className="flex items-center gap-2">
              {r.advance && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-800 tabular-nums">
                  {d.advance} {r.advance}
                </span>
              )}
              <Money value={r.net} cur={cur} className="text-ink font-bold" />
            </span>
          </li>
        ))}
      </ul>
      <span className="v v-drop bg-success-soft text-success-deep mt-3 inline-flex w-fit items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold" style={at(1.2)}>
        <FileSpreadsheet className="size-3.5" aria-hidden="true" />
        {d.bankFile}
      </span>
    </div>
  );
}

export function DealsScene({ d, cur }: { d: Demo; cur: string }) {
  const card = (moving = false) => (
    <div
      className={`rounded-md bg-white p-2 text-[10px] shadow-[0_4px_10px_-4px_rgb(8_16_40/0.35)] ${
        moving ? 'v v-deal ring-brand ring-2' : ''
      }`}
      style={moving ? at(0.5) : undefined}
    >
      <p className="text-ink font-bold">{moving ? d.dealName : ' '}</p>
      <p className="text-muted truncate">{moving ? d.dealWhat : ' '}</p>
      {moving && <Money value="48,000" cur={cur} className="text-brand mt-1 block font-extrabold" />}
    </div>
  );
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-4">
      <div className="grid grid-cols-3 gap-2">
        {[d.stage1, d.stage2, d.stage3].map((stage, i) => (
          <div key={stage} className="bg-canvas rounded-md p-1.5">
            <p className={`mb-1.5 px-1 text-[10px] font-bold ${i === 2 ? 'text-success' : 'text-muted'}`}>{stage}</p>
            <div className="space-y-1.5">
              {i === 0 && (
                <>
                  <div className="h-9 rounded-md bg-white/80" />
                  <div className="h-9 rounded-md bg-white/80" />
                </>
              )}
              {i === 1 && <div className="h-9 rounded-md bg-white/80" />}
              {i === 2 && card(true)}
            </div>
          </div>
        ))}
      </div>
      <span className="v v-pop bg-brand ms-auto inline-flex w-fit items-center rounded-md px-3 py-1.5 text-[11px] font-bold text-white" style={at(1.5)}>
        {d.makeInvoice}
      </span>
    </div>
  );
}

export function BooksScene({ d, cur }: { d: Demo; cur: string }) {
  const lines = [
    [d.revenue, '184,500'],
    [d.cogs, '(71,200)'],
    [d.expenses, '(62,300)'],
  ];
  return (
    <div className="flex h-full flex-col justify-center p-5 text-[11px]">
      <p className="text-ink mb-2.5 text-[13px] font-extrabold">{d.pl}</p>
      <div className="rounded-md bg-white px-3 py-2">
        {lines.map(([label, value], i) => (
          <p key={label} className="v v-rise flex justify-between py-1" style={at(0.1 + i * 0.12)}>
            <span className="text-ink-2">{label}</span>
            <Money value={value} cur={cur} className="text-ink-2" />
          </p>
        ))}
        <p className="v v-rise border-ink text-ink mt-1 flex justify-between border-t-2 pt-1.5 text-[13px] font-extrabold" style={at(0.55)}>
          <span>{d.net}</span>
          <Money value="51,000" cur={cur} />
        </p>
      </div>
      <p className="text-success mt-3 flex items-center gap-2 text-[11px] font-bold">
        <svg viewBox="0 0 40 28" className="h-6 w-9" aria-hidden="true">
          <path d="M20 6v18M13 25h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <g className="v v-level" style={{ ...at(0.9), transformOrigin: '20px 7px' }}>
            <path d="M6 7h28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M2 14h8a4 3 0 0 1-8 0zM30 14h8a4 3 0 0 1-8 0z" fill="currentColor" />
            <path d="M6 7l-3 7M6 7l3 7M34 7l-3 7M34 7l3 7" stroke="currentColor" strokeWidth="1.1" />
          </g>
        </svg>
        <span className="v v-pop inline-flex items-center gap-1" style={at(1.6)}>
          <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
          {d.balanced}
        </span>
      </p>
    </div>
  );
}
