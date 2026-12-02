// app/[locale]/[...missing]/page.tsx
// Any address no other page matches ends here and shows "page not found" (../not-found.tsx).
// proxy.ts also sends visitors without a session here for unknown one-segment addresses.
import { notFound } from 'next/navigation';

export default function MissingPage() {
  notFound();
}
