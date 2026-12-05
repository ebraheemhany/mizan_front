// src/components/landing/DashboardPreview.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BarChart3,
  FileText,
  Home,
  Kanban,
  Receipt,
  Users,
} from 'lucide-react';
import {
  DASHBOARD_ALERTS,
  DASHBOARD_EXPENSES,
  DASHBOARD_REVENUE,
  DASHBOARD_STATS,
} from '@/lib/dashboard-data';
import LogoMark from './LogoMark';
import CountUp from './landing/CountUp';

const NAV = [
  { key: 'home', icon: Home, active: true },
  { key: 'customers', icon: Users },
  { key: 'deals', icon: Kanban },
  { key: 'invoices', icon: FileText },
  { key: 'expenses', icon: Receipt },
  { key: 'reports', icon: BarChart3 },
] as const;

function useInView<T extends Element>(threshold = 0.1) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/**
 * play: when the hero drives it (the shop opening), the numbers start counting then;
 * left out, they start when the preview scrolls into view.
 */
export default function DashboardPreview({ play }: { play?: boolean }) {
  const t = useTranslations('DashboardPreview');
  const tf = useTranslations('Footer');
  const { ref, inView: seen } = useInView<HTMLDivElement>();
  const inView = play ?? seen;

  return (
    <div
      ref={ref}
      className="border-line bg-surface flex w-full max-w-5xl overflow-hidden rounded-[14px] border text-start shadow-[0_40px_80px_-30px_rgb(0_0_0/0.65)]"
    >
      {/* Sidebar */}
      <aside className="border-line hidden w-44 shrink-0 border-e p-4 sm:block">
        <div className="mb-5 flex items-center gap-2 px-2">
          <LogoMark className="size-5" />
          <span className="font-display text-ink text-base leading-none">
            {tf('brandName')}
          </span>
        </div>
        <nav className="space-y-1">
          {NAV.map(({ key, icon: Icon, ...rest }) => (
            <div
              key={key}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                'active' in rest
                  ? 'bg-brand-soft text-brand-deep'
                  : 'text-ink-2'
              }`}
            >
              <Icon className="size-3.5" />
              {t(`nav.${key}`)}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="bg-canvas min-w-0 flex-1 space-y-3 p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DASHBOARD_STATS.map((s) => (
            <div
              key={s.key}
              className="border-line bg-surface rounded-xl border p-3"
            >
              <p className="text-muted text-[11px]">{t(`stats.${s.key}`)}</p>
              <p className="text-ink mt-1 text-lg font-extrabold">
                <CountUp to={s.value} start={inView} />
                <span className="text-muted ms-1 text-[10px] font-semibold">
                  {t('currency')}
                </span>
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_16rem]">
          {/* Chart */}
          <div className="border-line bg-surface rounded-xl border p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-ink text-xs font-bold">{t('chart.title')}</h3>
              <div className="text-muted flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1">
                  <i className="bg-brand size-2 rounded-full" />{' '}
                  {t('chart.revenue')}
                </span>
                <span className="flex items-center gap-1">
                  <i className="size-2 rounded-full bg-[#d99a0b]" />{' '}
                  {t('chart.expenses')}
                </span>
              </div>
            </div>

            {/* The bars rise from the baseline one after another (transform only). */}
            <div className="preview-chart flex h-32 items-end justify-between px-3 sm:h-52">
              {DASHBOARD_REVENUE.map((rev, i) => (
                <div key={i} className="flex h-full items-end gap-1.5">
                  <div
                    className="bg-brand w-2.5 origin-bottom rounded-t-[3px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    style={{
                      height: `${rev}%`,
                      transform: inView ? 'scaleY(1)' : 'scaleY(0)',
                      transitionDelay: `${i * 110}ms`,
                    }}
                  />
                  <div
                    className="w-2.5 origin-bottom rounded-t-[3px] bg-[#d99a0b] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    style={{
                      height: `${DASHBOARD_EXPENSES[i]}%`,
                      transform: inView ? 'scaleY(1)' : 'scaleY(0)',
                      transitionDelay: `${i * 110 + 60}ms`,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Alerts. Not on phones: stacked under the chart it would run below the counter
              and show cut off. */}
          <div className="border-line bg-surface hidden rounded-xl border p-4 md:block">
            <h3 className="text-ink mb-3 text-xs font-bold">
              {t('alerts.title')}
            </h3>
            <ul className="divide-line divide-y">
              {DASHBOARD_ALERTS.map((a) => (
                <li
                  key={a.key}
                  className="flex items-center justify-between gap-2 py-2.5 text-[11px]"
                >
                  <span className="text-ink-2">{t(`alerts.${a.key}`)}</span>
                  <span
                    className={`shrink-0 font-bold ${
                      a.tone === 'danger' ? 'text-danger' : 'text-amber-700'
                    }`}
                  >
                    {t('days', { count: a.days })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="text-muted text-[10px]">{t('demoNotice')}</p>
      </div>
    </div>
  );
}
