// src/components/common/Logo.tsx
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LogoMark from './LogoMark';

export default function Logo({ href = '/' }: { href?: string }) {
  const t = useTranslations('Header');

  return (
    <Link href={href} className="inline-flex items-center gap-2.5">
      <LogoMark className="size-9" />
      <span className="font-display text-ink text-2xl leading-none">{t('logo')}</span>
    </Link>
  );
}
