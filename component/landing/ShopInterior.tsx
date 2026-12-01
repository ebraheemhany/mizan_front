// component/landing/ShopInterior.tsx
// Inside the shop at closing time, everything Mizan keeps: box files on the shelves, the task
// notes on the cork board, the clock, the open/closed sign, and on the counter the paid
// invoices, the receipt printer, the card machine, the screen with the day's revenue, the
// phone with the invoice sent on WhatsApp, the lamp and a plant. Sized in container units so
// the scene keeps its layout at every width; the small things step out on phones.
// The little motions (`.v`) play when the shop comes into view; the sign flips to "closed"
// as the shutter starts down (both set by ClosingShutter).
import type { CSSProperties } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

const at = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;
const FILES_TOP = [
  ['invoices', '#1e46a0'],
  ['expenses', '#c98d07'],
  ['payroll', '#2f6f73'],
  ['taxes', '#b3261e'],
] as const;
const FILES_BOTTOM = [
  ['customers', '#5b6472'],
  ['suppliers', '#1e46a0'],
  ['cheques', '#c98d07'],
  ['reports', '#2f6f73'],
] as const;
const BARS = [46, 58, 52, 70, 64, 86];

export default function ShopInterior() {
  const t = useTranslations('ClosingShop');
  const td = useTranslations('DashboardPreview');
  const format = useFormatter();

  const files = (row: readonly (readonly [string, string])[]) =>
    row.map(([key, color]) => (
      <span key={key} className="int-file" style={{ background: color }}>
        <span>{t(`files.${key}`)}</span>
      </span>
    ));

  return (
    <div className="int">
      <div className="int-wall" />
      <div className="int-lamp-glow" />

      {/* Shelves with box files */}
      <div className="int-shelf int-shelf--1">{files(FILES_TOP)}</div>
      <div className="int-shelf int-shelf--2">{files(FILES_BOTTOM)}</div>

      {/* Clock: nine in the evening */}
      <svg className="int-clock" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18" fill="#f7f4ec" stroke="#2a2118" strokeWidth="2.4" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="20"
            y1="4.5"
            x2="20"
            y2={i % 3 ? 6.5 : 8}
            stroke="#2a2118"
            strokeWidth={i % 3 ? 0.9 : 1.6}
            transform={`rotate(${i * 30} 20 20)`}
          />
        ))}
        <line x1="20" y1="20" x2="11" y2="20" stroke="#2a2118" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="20" y1="20" x2="20" y2="7.5" stroke="#2a2118" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="20" cy="20" r="1.6" fill="#b3261e" />
      </svg>

      {/* Open / closed sign, hanging inside */}
      <div className="int-sign">
        <svg className="int-sign-strings" viewBox="0 0 60 24" preserveAspectRatio="none">
          <path d="M30 0L8 24M30 0L52 24" stroke="#3a2a1c" strokeWidth="1" fill="none" />
        </svg>
        <div className="int-sign-card">
          <span className="int-sign-face int-sign-face--open font-display">{t('open')}</span>
          <span className="int-sign-face int-sign-face--closed font-display">{t('closed')}</span>
        </div>
      </div>

      {/* Cork board with the day's tasks */}
      <div className="int-board">
        <span className="int-note int-note--1">{t('notes.n1')}</span>
        <span className="int-note int-note--2">{t('notes.n2')}</span>
        <span className="int-note int-note--3">{t('notes.n3')}</span>
      </div>

      <div className="int-counter" />

      {/* Paid invoices with their stamp */}
      <div className="int-papers">
        <span className="int-paper" />
        <span className="int-paper" />
        <span className="int-paper">
          <i />
          <i />
          <i />
        </span>
        <span className="v v-stamp int-stamp" style={at(0.6)}>
          {t('paid')}
        </span>
      </div>

      {/* Receipt printer */}
      <div className="int-printer">
        <span className="v v-print int-receipt" style={at(0.3)}>
          <b>{t('receipt')}</b>
          <i />
          <i />
          <i />
        </span>
        <span className="int-printer-body" />
      </div>

      {/* Card machine */}
      <div className="int-pos">
        <span className="int-pos-screen">
          <span className="v v-pop int-pos-ok" style={at(1)}>
            <Check aria-hidden="true" strokeWidth={3} />
          </span>
          <span className="v v-rise" style={at(1.2)}>
            {t('approved')}
          </span>
        </span>
        <span className="int-pos-keys" />
      </div>

      {/* The screen with the day's revenue */}
      <div className="int-monitor">
        <div className="int-screen">
          <p className="int-screen-label">{td('stats.revenue')}</p>
          <p className="int-screen-value tabular-nums">
            {format.number(184500, { numberingSystem: 'latn' })} <span>{td('currency')}</span>
          </p>
          <div className="int-bars">
            {BARS.map((h, i) => (
              <span key={i} className="v v-grow" style={{ height: `${h}%`, ...at(0.2 + i * 0.08) }} />
            ))}
          </div>
        </div>
        <span className="int-stand" />
      </div>

      {/* Phone with the invoice sent on WhatsApp */}
      <div className="int-phone">
        <span className="int-phone-screen">
          <span className="v v-pop int-bubble" style={at(1.5)}>
            <MessageCircle aria-hidden="true" />
            {t('whatsapp')}
          </span>
        </span>
      </div>

      {/* Desk lamp */}
      <svg className="int-lamp" viewBox="0 0 60 80">
        <path d="M14 78h32" stroke="#1d2230" strokeWidth="5" strokeLinecap="round" />
        <path d="M30 76V40L44 24" stroke="#2a3142" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M34 14l22 8-8 14-22-8z" fill="#1e46a0" />
        <ellipse cx="44" cy="31" rx="7" ry="3" transform="rotate(30 44 31)" fill="#ffe3a8" />
      </svg>

      {/* Plant */}
      <svg className="int-plant" viewBox="0 0 60 80">
        <path d="M30 52C22 36 10 34 6 22c12 0 20 12 24 30zM30 52c2-20 10-34 22-40-2 14-10 28-22 40zM30 50c-4-18-2-32 4-44 4 12 2 30-4 44z" fill="#2f6f4e" />
        <path d="M18 50h24l-4 28H22z" fill="#b65a2c" />
        <path d="M16 48h28v5H16z" fill="#c9693a" />
      </svg>
    </div>
  );
}
