// component/FeaturesSection.tsx
// The features as "Mizan Street" (component/landing/FeatureStreet.tsx): one shop per job,
// its sign hanging out front and a scene from the product in its window.
import { BookOpenCheck, FileText, Handshake, Landmark, ReceiptText, Wallet } from 'lucide-react';
import { useLocale, useMessages, useTranslations } from 'next-intl';
import { rtlLocales } from '@/i18n/routing';
import FeatureStreet, { type StreetShop } from './landing/FeatureStreet';
import {
  BooksScene,
  ChequeScene,
  DealsScene,
  InvoiceScene,
  PayrollScene,
  ReceiptScene,
  type Demo,
} from './landing/StreetScenes';

export default function FeaturesSection() {
  const t = useTranslations('Features');
  const locale = useLocale();
  const messages = useMessages() as { Features: { demo: Demo } };
  const d = messages.Features.demo;
  const cur = t('currency');

  const shop = (key: string, icon: React.ReactNode, scene: React.ReactNode): StreetShop => ({
    key,
    icon,
    scene,
    sign: t(`shops.${key}.sign`),
    title: t(`shops.${key}.title`),
    desc: t(`shops.${key}.desc`),
  });

  const shops = [
    shop('invoices', <FileText aria-hidden="true" />, <InvoiceScene d={d} cur={cur} />),
    shop('cheques', <Landmark aria-hidden="true" />, <ChequeScene d={d} cur={cur} />),
    shop('expenses', <ReceiptText aria-hidden="true" />, <ReceiptScene d={d} cur={cur} />),
    shop('payroll', <Wallet aria-hidden="true" />, <PayrollScene d={d} cur={cur} />),
    shop('deals', <Handshake aria-hidden="true" />, <DealsScene d={d} cur={cur} />),
    shop('books', <BookOpenCheck aria-hidden="true" />, <BooksScene d={d} cur={cur} />),
  ];

  return (
    <FeatureStreet
      rtl={rtlLocales.includes(locale)}
      heading={
        <h2 className="font-display text-ink text-[clamp(30px,3.4vw,44px)] leading-[1.4] text-balance">
          {t('title')}
        </h2>
      }
      intro={<p>{t('description')}</p>}
      streetSign={t('streetSign')}
      streetSignOther={t('streetSignLatin')}
      shops={shops}
    />
  );
}
