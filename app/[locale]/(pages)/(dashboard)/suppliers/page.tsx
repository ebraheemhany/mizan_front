// app/[locale]/(pages)/(dashboard)/suppliers/page.tsx
import { setRequestLocale } from 'next-intl/server';
import SuppliersView from '@/component/dashbord/suppliers/SuppliersView';

export default async function SuppliersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SuppliersView />;
}
