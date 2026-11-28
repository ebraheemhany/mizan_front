// lib/auth/visitor.ts
// On the public pages: whether this visitor is signed in. The marketing header learns it
// from the session cookie on the server (in a Suspense boundary, so the pages stay static)
// and shares it here, so the pages' "Get started" buttons can say "Open your dashboard".
'use client';

import { useSyncExternalStore } from 'react';

let signedIn: boolean | null = null;
const listeners = new Set<() => void>();

/** null until the server has said. */
export function setVisitorSignedIn(value: boolean | null) {
  if (value === signedIn) return;
  signedIn = value;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useVisitorSignedIn() {
  return useSyncExternalStore(subscribe, () => signedIn, () => null);
}
