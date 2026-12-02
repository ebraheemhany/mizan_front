import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Mail, Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CONTACT } from '@/lib/site';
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
      <g fill="#0e1830">
        <rect x="6" y="10" width="2.6" height="8" />
        <circle cx="7.3" cy="6.9" r="1.5" />
        <path d="M10.6 10h2.5v1.2c.5-.8 1.5-1.4 2.8-1.4 2.2 0 3.1 1.4 3.1 3.6V18h-2.6v-4.1c0-1.1-.3-1.9-1.4-1.9s-1.8.8-1.8 2V18h-2.6z" />
      </g>
    </svg>
  );
}

export default function Footer() {
  const t = useTranslations('Footer');

  // The ways to reach Mizan (lib/site.ts); a channel with no value isn't listed.
  const contact: Channel[] = [];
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
  if (CONTACT.linkedin)
    contact.push({
      key: 'linkedin',
      label: t('linkedin'),
      href: CONTACT.linkedin,
      text: t('linkedin'),
      icon: <LinkedInIcon className="size-4 shrink-0" />,
    });

  return (
    <footer className="bg-steel px-4 pt-16 pb-8 font-sans text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* الجزء العلوي */}
        <div className="flex flex-col items-start justify-between gap-10 pb-12 md:flex-row">
          {/* الشعار والوصف */}
          <div className="max-w-sm">
            <div className="mb-4 flex items-center gap-3">
              <LogoMark className="size-9" />
              <span className="font-display text-3xl leading-none">{t('brandName')}</span>
            </div>
            <p className="text-sm leading-relaxed text-zinc sm:text-base">
              {t('description')}
            </p>
          </div>

          {/* مجموعات الروابط */}
          <div className="flex w-full flex-wrap gap-12 sm:gap-16 md:w-auto">
            {columns.map((col) => (
              <div key={col.title} className="min-w-[120px]">
                <h4 className="mb-4 text-base font-bold text-white">
                  {t(col.title)}
                </h4>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-zinc transition-colors duration-200 hover:text-white"
                      >
                        {t(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {contact.length > 0 && (
              <div className="min-w-[120px]">
                <h4 className="mb-4 text-base font-bold text-white">{t('contactUs')}</h4>
                <ul className="space-y-3">
                  {contact.map((c) => (
                    <li key={c.key}>
                      <a
                        href={c.href}
                        aria-label={c.label === c.text ? undefined : `${c.label}: ${c.text}`}
                        {...(c.key === 'linkedin' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="flex items-center gap-2 text-sm text-zinc transition-colors duration-200 hover:text-white"
                      >
                        {c.icon}
                        {/* Addresses and numbers read left to right, also in Arabic */}
                        <span dir={c.key === 'linkedin' ? undefined : 'ltr'}>{c.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* خط الفاصل وحقوق النشر */}
        <div className="border-t border-white/10 pt-6 text-center text-sm text-zinc">
          <p>{t('rights')}</p>
        </div>
      </div>
    </footer>
  );
}
