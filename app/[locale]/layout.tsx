// app/[locale]/layout.tsx
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Aref_Ruqaa, Cairo, Inter, Rakkas } from 'next/font/google';
import { routing, rtlLocales } from '@/i18n/routing';
import { QueryProvider } from '@/lib/query/provider';
import { SITE_URL } from '@/lib/site';
import { THEME_SCRIPT } from '@/lib/theme';
import ThemeWatcher from '@/component/ThemeWatcher';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-cairo',
});
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});
// Sign-painter lettering for the shopfront pages (marketing + sign-in). Not preloaded: the
// dashboard never uses them, so the files load only where a heading asks for them.
const rakkas = Rakkas({
  subsets: ['arabic', 'latin'],
  weight: '400',
  variable: '--font-rakkas',
  preload: false,
});
const ruqaa = Aref_Ruqaa({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-ruqaa',
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/**
 * Every page: the tab reads "<page> | ميزان" ("ميزان | …" where a page sets no title). The
 * description and link preview are set on the public pages only (the marketing layout), so
 * an invoice link sent to a customer doesn't show Mizan's advertising.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Meta' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('title'), template: `%s | ${t('siteName')}` },
    applicationName: t('siteName'),
  };
}

/** The browser bar on phones takes the header's blue. */
export const viewport: Viewport = { themeColor: '#1e46a0' };

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    // suppressHydrationWarning: the theme script below adds data-theme before React hydrates.
    <html
      lang={locale}
      dir={rtlLocales.includes(locale) ? 'rtl' : 'ltr'}
      className={`${cairo.variable} ${inter.variable} ${rakkas.variable} ${ruqaa.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Light or dark before the first paint (lib/theme.ts); the page stays static. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ThemeWatcher />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <QueryProvider>
            {children}
          </QueryProvider>
        </NextIntlClientProvider>
        <Toaster
          dir={rtlLocales.includes(locale) ? 'rtl' : 'ltr'}
          position="top-center"
          toastOptions={{ classNames: { toast: 'font-sans' } }}
        />
      </body>
    </html>
  );
}
