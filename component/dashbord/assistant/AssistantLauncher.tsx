// component/dashbord/assistant/AssistantLauncher.tsx
// The assistant's button (bottom corner of every app page) and its panel. Shown only
// when the server has the assistant set up. The panel lives in the dashboard layout,
// so a conversation stays open while the user moves between pages.
'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Sparkles } from 'lucide-react';
import { useAssistantStatus } from '@/lib/assistant/hooks';
import AssistantPanel from './AssistantPanel';

export default function AssistantLauncher() {
  const t = useTranslations('Assistant');
  const status = useAssistantStatus();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (!status.data?.enabled) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-brand hover:bg-brand/90 focus-visible:ring-brand/30 shadow-float fixed end-5 bottom-5 z-40 flex h-12 items-center gap-2 rounded-full ps-4 pe-5 text-sm font-bold text-white transition outline-none focus-visible:ring-4"
          aria-label={t('open')}
        >
          <Sparkles className="size-5" />
          <span className="hidden sm:inline">{t('launcher')}</span>
        </button>
      )}
      <AssistantPanel open={open} onClose={close} status={status.data} />
    </>
  );
}
