// component/FAQ.tsx
// Two columns from 1024px: the heading and "another question? message us on WhatsApp" stay
// in view at the start side while the questions run beside them.
import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { WHATSAPP_URL } from '@/lib/site';
import FaqAccordion from './landing/FaqAccordion';

export default function FAQ() {
  const t = useTranslations('FAQ');
  // Every q1, q2… the messages have, in order.
  const items: { id: string; q: string; a: string }[] = [];
  for (let i = 1; t.has(`items.q${i}.q`); i++) {
    items.push({ id: `q${i}`, q: t(`items.q${i}.q`), a: t(`items.q${i}.a`) });
  }

  return (
    <section id="faq" className="lp-section scroll-mt-20">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div data-reveal="wipe">
            <h2 className="lp-h2">{t('title')}</h2>
          </div>
          {WHATSAPP_URL && (
            <div className="mt-6">
              <p className="text-ink text-base font-bold">{t('more')}</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp mt-3 px-5 py-3 text-[15px]"
              >
                <MessageCircle aria-hidden="true" className="size-5" />
                {t('whatsapp')}
              </a>
            </div>
          )}
        </div>

        <FaqAccordion items={items} />
      </div>
    </section>
  );
}
