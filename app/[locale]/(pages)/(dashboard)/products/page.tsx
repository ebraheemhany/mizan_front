// app/[locale]/(pages)/(dashboard)/products/page.tsx
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import ProductsView from '@/component/dashbord/products/ProductsView';
import { setRequestLocale } from 'next-intl/server';

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // The view reads ?stock= (request data): inside Suspense (Cache Components).
  return (
    <Suspense
      fallback={
        <div className="text-muted flex justify-center py-20">
          <Loader2 className="size-5 animate-spin" />
        </div>
      }
    >
      <ProductsView />
    </Suspense>
  );
}
