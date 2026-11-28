// component/dashbord/settings/SettingsView.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useFormState } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import PageHeader from '@/component/PageHeader';
import { Button } from '@/components/ui/button';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { can } from '@/lib/auth/permissions';
import { useSession } from '@/lib/auth/session';
import { toApiBody, toFormValues, useSettings, useUpdateSettings } from '@/lib/settings/hooks';
import { cn } from '@/lib/utils';
import {
  settingsSchema,
  type SettingsValues,
} from '@/lib/validations/settings';
import ReportsTabs from '../reports/ReportsTabs';
import CompanyCard from './CompanyCard';
import NumberingCard from './NumberingCard';
import TaxesCard from './TaxesCard';
import TemplateCard from './TemplateCard';
import UsersSection from './UsersSection';
import NotificationsSection from './NotificationsSection';
import CollectSection from './CollectSection';
import EtaSection from './EtaSection';
import { SecuritySection } from './SecuritySection';
import { SubscriptionSection } from './SubscriptionSection';
type TabKey =
  | 'company'
  | 'taxes'
  | 'numbering'
  | 'template'
  | 'users'
  | 'notifications'
  | 'integrations'
  | 'collect'
  | 'eta'
  | 'security'
  | 'subscription';

const TAB_KEYS: TabKey[] = [
  'company',
  'taxes',
  'numbering',
  'template',
  'users',
  'notifications',
  'integrations',
  'collect',
  'eta',
  'security',
  'subscription',
];

/** A tab's section: settings-<key>, or just <key> for the ones other pages link to (#subscription). */
const sectionOf = (key: TabKey) => document.getElementById(`settings-${key}`) ?? document.getElementById(key);

const primaryBtn =
  'rounded-btn bg-brand hover:bg-brand/90 h-10 gap-2 text-xs font-bold text-white';

/** Loads the company settings, then shows the form with them. */
export default function SettingsView() {
  const tApi = useTranslations('SettingsApi');
  const settings = useSettings();

  if (settings.isPending) {
    return (
      <div className="text-muted flex justify-center py-20">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }
  if (settings.isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <p className="text-danger text-sm font-semibold">{tApi('loadError')}</p>
        <Button variant="outline" className="rounded-btn h-10 text-xs font-bold" onClick={() => settings.refetch()}>
          {tApi('retry')}
        </Button>
      </div>
    );
  }
  return <SettingsForm initial={toFormValues(settings.data)} />;
}

function SettingsForm({ initial }: { initial: SettingsValues }) {
  const t = useTranslations('Settings');
  const errorMessage = useApiErrorMessage();
  const user = useSession();
  // Only the owner changes company settings; everyone else sees them read-only.
  const canEdit = can(user.role, 'settings');
  const updateSettings = useUpdateSettings();
  const [tab, setTab] = useState<TabKey>('company');

  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: initial,
  });
  // Subscribed here, at render: react-hook-form only keeps the form state it is asked
  // for while rendering (read inside save() alone, isDirty stayed false and nothing saved).
  const { isDirty, isSubmitting } = useFormState({ control: form.control });

  // E-invoicing is the owner's (its link holds the company's ETA credentials).
  const tabs = TAB_KEYS.filter((key) => key !== 'eta' || canEdit).map((key) => ({
    value: key,
    label: t(`tabs.${key}`),
  }));

  useEffect(() => {
    const sections = TAB_KEYS.map(sectionOf).filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const active = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (active) {
          const activeKey = TAB_KEYS.find(
            (key) => active.target.id === `settings-${key}` || active.target.id === key,
          );
          if (activeKey) setTab(activeKey);
        }
      },
      { rootMargin: '-112px 0px -70% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Opened at a section (/settings#subscription): the sections only exist once the settings
  // have loaded, so the browser's own jump found nothing. Go there once the sections'
  // own data is in too (before that, their heights still change).
  const fetching = useIsFetching();
  const jumped = useRef(false);
  useEffect(() => {
    if (jumped.current || fetching > 0) return;
    jumped.current = true;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, [fetching]);

  // Refreshing or leaving with changes not saved: the browser asks first.
  const unsaved = canEdit && isDirty;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  function goTo(key: TabKey) {
    const el = sectionOf(key);
    if (el) {
      setTab(key);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // الأقسام اللي لسه ما اتبنتش
      toast.info(t('toasts.soon'));
    }
  }

  async function save(values: SettingsValues) {
    if (!isDirty) {
      toast.info(t('toasts.noChanges'));
      return;
    }
    try {
      const saved = await updateSettings.mutateAsync(toApiBody(values));
      // Start "not dirty" again from what the server actually stored.
      form.reset(toFormValues(saved));
      toast.success(t('toasts.saved'));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <FormProvider {...form}>
      {/* A field that doesn't pass gets the focus (react-hook-form); the toast says why nothing saved. */}
      <form onSubmit={form.handleSubmit(save, () => toast.error(t('toasts.invalid')))} noValidate className="space-y-5">
        <PageHeader
          title={t('title')}
          description={t('description')}
          actions={
            canEdit && (
              <Button type="submit" disabled={isSubmitting} className={primaryBtn}>
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                {t('actions.save')}
              </Button>
            )
          }
        />

        <ReportsTabs value={tab} tabs={tabs} onChange={goTo} />

        {/* A disabled fieldset makes every field inside read-only for non-owners. */}
        <fieldset disabled={!canEdit} className="space-y-5">
          <CompanyCard />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <TaxesCard />
            <NumberingCard />
          </div>
          <TemplateCard />
        </fieldset>
        <UsersSection />
        <fieldset disabled={!canEdit}>
          <NotificationsSection />
        </fieldset>
        {/* How customers pay on the invoice link (saved by itself, not with the form). */}
        <CollectSection />
        {/* E-invoicing with the tax authority (saved by itself too). */}
        {canEdit && <EtaSection />}
        <div className="grid gap-6 lg:grid-cols-2">
          <SecuritySection />
          <SubscriptionSection />
        </div>

        {/* While something is changed: save or discard, in sight wherever the page is scrolled. */}
        {unsaved && (
          <div className="pointer-events-none sticky bottom-4 z-30 flex justify-center">
            <div
              role="status"
              className="border-line bg-surface shadow-float rounded-card pointer-events-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-3 border px-4 py-3"
            >
              <p className="text-ink flex items-center gap-2 text-xs font-bold">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-amber-500" />
                {t('unsaved.message')}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.reset()}
                  disabled={isSubmitting}
                  className="rounded-btn h-9 text-xs font-bold"
                >
                  {t('unsaved.discard')}
                </Button>
                <Button type="submit" disabled={isSubmitting} className={cn(primaryBtn, 'h-9')}>
                  {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                  {t('actions.save')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </form>
    </FormProvider>
  );
}
