import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CONTACT, WHATSAPP_URL } from '@/lib/site';
import LogoMark from './LogoMark';

type FooterLink = {
  label: 'features' | 'pricing' | 'startFree' | 'desktopApp' | 'faq' | 'privacyPolicy' | 'terms';
  href: string;
};

const columns: {
  title: 'productTitle' | 'companyTitle' | 'legalTitle';
  links: FooterLink[];
}[] = [
  {
    title: 'productTitle',
    links: [
      { label: 'features', href: '/#features' },
      { label: 'pricing', href: '/#pricing' },
      { label: 'startFree', href: '/register' },
      { label: 'desktopApp', href: '/download' },
    ],
  },
  {
    title: 'companyTitle',
    links: [{ label: 'faq', href: '/#faq' }],
  },
  {
    title: 'legalTitle',
    links: [
      { label: 'privacyPolicy', href: '/privacy' },
      { label: 'terms', href: '/terms' },
    ],
  },
];

type Channel = { key: string; label: string; href: string; text: string; icon: ReactNode };

/** LinkedIn's "in" mark (lucide has no brand icons). */
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="20" height="20" rx="3" fill="currentColor" />
      <g fill="#0b1530">
        <rect x="6" y="10" width="2.6" height="8" />
        <circle cx="7.3" cy="6.9" r="1.5" />
        <path d="M10.6 10h2.5v1.2c.5-.8 1.5-1.4 2.8-1.4 2.2 0 3.1 1.4 3.1 3.6V18h-2.6v-4.1c0-1.1-.3-1.9-1.4-1.9s-1.8.8-1.8 2V18h-2.6z" />
      </g>
    </svg>
  );
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function Footer() {
  const t = useTranslations('Footer');

  // The ways to reach Mizan (lib/site.ts); a channel with no value isn't listed.
  const contact: Channel[] = [];
  if (WHATSAPP_URL)
    contact.push({
      key: 'whatsapp',
      label: t('whatsapp'),
      href: WHATSAPP_URL,
      text: t('whatsapp'),
      icon: <MessageCircle aria-hidden="true" className="size-4 shrink-0" />,
    });
  if (CONTACT.linkedin)
    contact.push({
      key: 'linkedin',
      label: t('linkedin'),
      href: CONTACT.linkedin,
      text: t('linkedin'),
      icon: <LinkedInIcon className="size-4 shrink-0" />,
    });
  if (CONTACT.email)
    contact.push({
      key: 'email',
      label: t('email'),
      href: `mailto:${CONTACT.email}`,
      text: CONTACT.email,
      icon: <Mail aria-hidden="true" className="size-4 shrink-0" />,
    });
  if (CONTACT.phone)
    contact.push({
      key: 'phone',
      label: t('phone'),
      href: `tel:${(CONTACT.phoneTel || CONTACT.phone).replace(/[^\d+]/g, '')}`,
      text: CONTACT.phone,
      icon: <Phone aria-hidden="true" className="size-4 shrink-0" />,
    });
  const isWeb = (c: Channel) => c.href.startsWith('http');

  return (
    <footer className="bg-night lp-noise px-4 pt-14 pb-8 font-sans text-white sm:px-6">
      <div className="relative z-1 mx-auto max-w-6xl">
        <div className="grid gap-10 pb-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)] md:gap-14">
          {/* Logo, line, WhatsApp and the other channels as icons */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <LogoMark className="size-9" />
              <span className="font-display text-3xl leading-none">{t('brandName')}</span>
            </div>
            <p className="mt-3 text-[15px] leading-[1.8] text-[#cbd5e1]">{t('description')}</p>

            {WHATSAPP_URL && (
              <a href={WHATSAPP_URL} {...external} className="btn-whatsapp mt-5 px-5 py-3 text-[15px]">
                <MessageCircle aria-hidden="true" className="size-5" />
                {t('whatsappCta')}
              </a>
            )}

            {contact.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {contact.map((c) => (
                  <li key={c.key}>
                    <a
                      href={c.href}
                      aria-label={c.label === c.text ? c.label : `${c.label}: ${c.text}`}
                      title={c.label}
                      {...(isWeb(c) ? external : {})}
                      className="footer-icon"
                    >
                      {c.icon}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Link groups */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.5fr]">
            {columns.map((col) => (
              <div key={col.title}>
                <h4 className="mb-4 text-[13px] font-bold tracking-wide text-[#94a3b8]">{t(col.title)}</h4>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="footer-link">
                        {t(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {contact.length > 0 && (
              // The email address needs a whole row on phones
              <div className="col-span-2 min-w-0 sm:col-span-3 lg:col-span-1">
                <h4 className="mb-4 text-[13px] font-bold tracking-wide text-[#94a3b8]">{t('contactUs')}</h4>
                <ul className="space-y-3">
                  {contact
                    .filter((c) => c.key === 'email' || c.key === 'phone')
                    .map((c) => (
                      <li key={c.key}>
                        <a
                          href={c.href}
                          aria-label={`${c.label}: ${c.text}`}
                          className="footer-link inline-flex items-center gap-2"
                        >
                          {c.icon}
                          {/* Addresses and numbers read left to right, also in Arabic */}
                          <span dir="ltr" className="wrap-anywhere">
                            {c.text}
                          </span>
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-center text-sm text-[#94a3b8]">
          <p>{t('rights')}</p>
        </div>
      </div>
    </footer>
  );
}
