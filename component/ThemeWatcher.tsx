// component/ThemeWatcher.tsx
// Mounted once in the root layout. Keeps <html data-theme> right after the inline script
// has set it on load (lib/theme.ts): when the device switches between light and dark, and
// when the choice changes in another tab.
'use client';

import { useEffect, useLayoutEffect } from 'react';
import { applyTheme, watchTheme } from '@/lib/use-theme';

export default function ThemeWatcher() {
  // In development, React's Strict Mode remount resets <html> to the attributes in its JSX
  // and drops data-theme; this puts it back before paint. In production it finds the
  // attribute already right and does nothing.
  useLayoutEffect(() => {
    applyTheme();
  }, []);

  useEffect(() => watchTheme(), []);

  return null;
}
