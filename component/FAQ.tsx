// component/FAQ.tsx
import { useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const ITEMS = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;

export default function FAQ() {
  const t = useTranslations('FAQ');

  return (
    <section id="faq" className="scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div data-reveal="wipe" className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="font-display text-ink text-[clamp(30px,3.4vw,44px)] leading-[1.4] text-balance">
            {t('title')}
          </h2>
        </div>

        <Accordion defaultValue={['q1']} className="border-line-strong border-t">
          {ITEMS.map((key) => (
            <AccordionItem
              key={key}
              value={key}
              data-reveal="rise"
              className="border-line-strong border-b"
            >
              <AccordionTrigger className="text-ink [&_svg]:text-brand min-h-18 py-6 text-start text-base leading-8 font-bold hover:no-underline sm:text-lg">
                {t(`items.${key}.q`)}
              </AccordionTrigger>
              <AccordionContent className="text-body max-w-[62ch] pb-7 text-[15px] leading-8 sm:text-base sm:leading-9">
                {t(`items.${key}.a`)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
