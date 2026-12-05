// app/[locale]/(auth)/register/page.tsx
import Logo from '@/component/Logo';
import ThemeMenu from '@/component/ThemeMenu';
import RegisterForm from '@/component/RegisterForm';
import RegisterShowcase from '@/component/RegisterShowcase';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: 'Meta' });
  return { title: t('register'), description: t('description') };
}

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Auth.register');

  // Sized to its content and centred, so the page doesn't scroll. On a phone the grey side
  // fills the screen instead of sitting in a frame, which leaves the form more room.
  return (
    <main className="bg-canvas flex min-h-dvh items-center sm:px-6 sm:py-3 lg:px-8">
      <div className="sm:border-line sm:bg-surface sm:rounded-card mx-auto grid min-h-dvh w-full max-w-6xl overflow-hidden sm:min-h-0 sm:border sm:shadow-[0_24px_64px_-40px_rgba(14,24,48,0.4)] lg:grid-cols-[0.92fr_1.08fr]">
        <section className="flex flex-col bg-[#eef1f6] px-5 py-4 sm:px-8 xl:px-12 dark:bg-canvas">
          <div className="flex items-center justify-between gap-3">
            <Logo />
            <ThemeMenu variant="ghost" />
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center pt-4">
            <div className="rounded-card border-line bg-surface border p-5 shadow-[0_18px_48px_-32px_rgba(14,24,48,0.35)] sm:p-6">
              <h1 className="font-display text-ink text-[28px] leading-[1.3] sm:text-[30px]">
                {t('title')}
              </h1>
              <p className="text-body mt-1.5 text-sm leading-6">
                {t('subtitle')}
              </p>
              <RegisterForm />
            </div>
          </div>
        </section>

        <RegisterShowcase />
      </div>
    </main>
  );
}