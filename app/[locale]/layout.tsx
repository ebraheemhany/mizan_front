// app/[locale]/layout.tsx
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Aref_Ruqaa, Cairo, Inter, Rakkas } from 'next/font/google';
import { routing, rtlLocales } from '@/i18n/routing';
import { QueryProvider } from '@/lib/query/provider';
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
    <html
      lang={locale}
      dir={rtlLocales.includes(locale) ? 'rtl' : 'ltr'}
      className={`${cairo.variable} ${inter.variable} ${rakkas.variable} ${ruqaa.variable}`}
    >
      <body>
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
