'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { setVisitorSignedIn } from '@/lib/auth/visitor';

import { Languages, ChevronDown, Check, LayoutDashboard, Menu, X } from 'lucide-react';
import LogoMark from './LogoMark';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import { Button } from '@/components/ui/button';
import { checkBadge } from '@/components/ui/menu-styles';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const LANGUAGES = [
  { code: 'ar', label: 'العربية', short: 'ع' },
  { code: 'en', label: 'English', short: 'EN' },
] as const;

type LocaleCode = (typeof LANGUAGES)[number]['code'];

function LanguageMenu({
  locale,
  label,
  onChange,
  fullWidth = false,
  onBoard = false,
}: {
  locale: string;
  label: string;
  onChange: (locale: LocaleCode) => void;
  fullWidth?: boolean;
  /** On the cobalt sign board (desktop header) instead of the light phone menu. */
  onBoard?: boolean;
}) {
  const current = LANGUAGES.find((l) => l.code === locale) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className={cn(
          'group inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2',
          onBoard
            ? 'border-white/30 bg-white/10 text-white hover:bg-white/15 focus-visible:ring-white data-popup-open:bg-white/20'
            : 'border-line-strong text-ink-2 hover:border-brand/40 hover:bg-canvas focus-visible:ring-brand/30 data-popup-open:border-brand/50 data-popup-open:bg-brand-soft bg-white',
          fullWidth && 'h-11 w-full',
        )}
      >
        <Languages className={cn('size-4', onBoard ? 'text-sign' : 'text-brand')} />
        {current.label}
        <ChevronDown
          className={cn(
            'size-3.5 transition-transform group-data-popup-open:rotate-180',
            onBoard ? 'text-brand-mint' : 'text-body',
            fullWidth && 'ms-auto',
          )}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className={fullWidth ? 'w-(--anchor-width)' : 'min-w-44'}
      >
        {LANGUAGES.map((lang) => {
          const active = lang.code === locale;
          return (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => onChange(lang.code)}
              aria-current={active ? 'true' : undefined}
              className={cn('text-sm', active && 'bg-brand-soft text-brand-deep font-bold')}
            >
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                  active ? 'bg-brand text-white' : 'bg-canvas text-muted',
                )}
              >
                {lang.short}
              </span>
              <span className="flex-1">{lang.label}</span>
              {active && (
                <span className={checkBadge}>
                  <Check strokeWidth={3} />
                </span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * signedIn: whether this visitor has a session (from the cookie, on the server). Signed
 * in, the actions are just "Go to dashboard"; null while that isn't known yet.
 */
export default function Header({ signedIn = false }: { signedIn?: boolean | null }) {
  const locale = useLocale();
  const t = useTranslations('Header');
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The page's own "Get started" buttons follow it too (ForVisitor).
  useEffect(() => setVisitorSignedIn(signedIn), [signedIn]);

  // Past the first 80px the bar gets smaller and darker.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setScrolled(window.scrollY > 80);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const isArabic = locale === 'ar';
  // Only the home page has the dark shutter behind the glass; elsewhere it is paper.
  const solid = pathname !== '/';

  const navLinks = [
    { label: t('features'), href: '/#features' },
    { label: t('howItWorks'), href: '/#how-it-works' },
    { label: t('pricing'), href: '/#pricing' },
    { label: t('faq'), href: '/#faq' },
  ];

  function changeLanguage(nextLocale: LocaleCode) {
    setOpen(false);

    if (nextLocale !== locale) {
      router.replace(pathname, { locale: nextLocale });
    }
  }

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header
      dir={isArabic ? 'rtl' : 'ltr'}
      className="site-header w-full"
      data-scrolled={scrolled ? '' : undefined}
      data-solid={solid ? '' : undefined}
    >
      <div aria-hidden="true" className="site-header-bg" />
      <div className="site-header-row mx-auto flex h-19 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="site-header-logo flex shrink-0 items-center gap-2 rounded-lg"
          aria-label={t('logo')}
        >
          <LogoMark light className="size-9" />
          <span className="font-display text-[26px] leading-none text-white sm:text-[30px]">
            {t('logo')}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex xl:gap-3">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} className="site-nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <LanguageMenu
            locale={locale}
            label={t('changeLanguage')}
            onChange={changeLanguage}
            onBoard
          />

          {signedIn === null ? (
            // Until the server says who this is: the buttons' space, so nothing jumps.
            <span aria-hidden="true" className="h-10 w-52" />
          ) : signedIn ? (
            <Link href="/dashboard" className="btn-sign h-10 px-4 text-sm">
              <LayoutDashboard className="size-4" aria-hidden="true" />
              {t('dashboard')}
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost h-10 px-4 text-sm">
                {t('login')}
              </Link>

              <Link href="/register" className="btn-sign h-10 px-4 text-sm">
                {t('getStarted')}
              </Link>
            </>
          )}
        </div>

        {/* Mobile & Tablet Menu */}
        <div className="lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              type="button"
              aria-label={t('openMenu')}
              className="flex size-11 items-center justify-center rounded-xl border border-white/30 bg-white/10 text-white outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
            >
              <Menu className="size-6" />
            </SheetTrigger>

            <SheetContent
              side={isArabic ? 'right' : 'left'}
              dir={isArabic ? 'rtl' : 'ltr'}
              showCloseButton={false}
              className="w-75 max-w-[85vw] border-line bg-surface p-5 sm:w-85"
            >
              <SheetHeader className="flex w-full flex-row items-center justify-between gap-3 border-b border-line pb-5">
                <SheetTitle className="flex items-center gap-2 text-ink">
                  <LogoMark className="size-9" />
                  <span className="font-display text-2xl leading-none">{t('logo')}</span>
                </SheetTitle>

                <SheetClose
                  className="flex size-9 items-center justify-center rounded-lg text-body transition hover:bg-canvas hover:text-ink"
                  aria-label={t('closeMenu')}
                >
                  <X size={18} />
                </SheetClose>
              </SheetHeader>

              <nav className="mt-5 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-xl px-4 py-3.5 text-sm font-medium text-body transition hover:bg-brand-soft hover:text-brand"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5">
                <LanguageMenu
                  locale={locale}
                  label={t('changeLanguage')}
                  onChange={changeLanguage}
                  fullWidth
                />

                {signedIn ? (
                  <Button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      router.push('/dashboard');
                    }}
                    className="h-11 gap-2 rounded-xl bg-brand font-bold text-white hover:bg-brand-deep"
                  >
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    {t('dashboard')}
                  </Button>
                ) : signedIn === false ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        closeMenu();
                        router.push('/login');
                      }}
                      className="h-11 rounded-xl border-line-strong bg-white"
                    >
                      {t('login')}
                    </Button>

                    <Button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        router.push('/register');
                      }}
                      className="h-11 rounded-xl bg-brand font-bold text-white hover:bg-brand-deep"
                    >
                      {t('getStarted')}
                    </Button>
                  </>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
