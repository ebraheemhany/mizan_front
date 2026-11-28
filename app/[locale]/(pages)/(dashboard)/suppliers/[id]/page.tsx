// app/[locale]/(pages)/(dashboard)/suppliers/[id]/page.tsx
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';

import RouteLoading from '@/component/RouteLoading';
import SupplierDetailView from '@/component/dashbord/suppliers/SupplierDetailView';

type Params = Promise<{ locale: string; id: string }>;

// The URL's id is request data: read it inside Suspense (Cache Components).
export default function SupplierPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Supplier params={params} />
    </Suspense>
  );
}

async function Supplier({ params }: { params: Params }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  // Data comes from the API in the browser (it needs the user's access token).
  return <SupplierDetailView key={id} id={id} />;
}
