// component/ForVisitor.tsx
// Public pages: shows `member` to someone signed in and `guest` to everyone else (and
// until that is known, so the prerendered page is the guest one).
'use client';

import type { ReactNode } from 'react';
import { useVisitorSignedIn } from '@/lib/auth/visitor';

export default function ForVisitor({ guest, member }: { guest: ReactNode; member: ReactNode }) {
  return useVisitorSignedIn() ? member : guest;
}
