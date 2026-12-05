// app/[locale]/(marketing)/layout.tsx
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Header from '@/component/Header';
import Footer from '@/component/Footer';
import ScrollReveal from '@/component/ScrollReveal';
import { REFRESH_COOKIE } from '@/lib/auth/constants';

/**
 * What search engines show, and the preview when a link is shared (WhatsApp, Facebook…): the
 * shutter with the name painted on it (public/og-ar.jpg, og-en.jpg; 1200×630).
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Meta' });
  const image = { url: `/og-${locale}.jpg`, width: 1200, height: 630, alt: t('ogAlt') };
  return {
    description: t('description'),
    openGraph: {
      type: 'website',
      siteName: t('siteName'),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      title: t('title'),
      description: t('description'),
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [image],
    },
  };
}

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Lets the header and footer render statically (otherwise next-intl reads the request).
  setRequestLocale((await params).locale);
  return (
    // .landing: the marketing palette, type and spacing (globals.css)
    <div className="landing">
      {/* Who is visiting is request data: only the header waits for it, the page stays static. */}
      <Suspense fallback={<Header signedIn={null} />}>
        <HeaderForVisitor />
      </Suspense>
      {children}
      <Footer />
      {/* Brings the sections in as they scroll into view. */}
      <ScrollReveal />
    </div>
  );
}

/**
 * Signed in or not, from the session cookie (as proxy.ts decides redirects): someone
 * signed in gets "Go to dashboard" instead of "Log in" and "Get started".
 */
async function HeaderForVisitor() {
  const signedIn = (await cookies()).has(REFRESH_COOKIE);
  return <Header signedIn={signedIn} />;
}
