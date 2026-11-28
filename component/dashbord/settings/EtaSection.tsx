// component/dashbord/settings/EtaSection.tsx
// E-invoicing with the Egyptian Tax Authority (ETA): the company's ERP credentials from the
// ETA portal (the secret is write-only), the details ETA needs about the company (activity,
// branch address; the tax number is the company's own, above), and the item code used for
// invoice lines that aren't linked to a catalog item. The owner's; saved on its own.
// Rendered inside the settings <form>: no nested forms, every button is type="button".
'use client';

import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { BadgeCheck, Check, ChevronDown, FileCheck2, Loader2, PlugZap, Unplug } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ApiError } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { useDateTime } from '@/lib/data';
import { ETA_UNITS, GOVERNORATES_AR, loadActivityCodes, type ActivityCode } from '@/lib/eta/codes';
import { useClearEtaCredentials, useEtaSetup, useSaveEtaSetup, useVerifyEta, type EtaSetup, type EtaSetupInput } from '@/lib/eta/hooks';
import { cn } from '@/lib/utils';
import SettingsSelect from './SettingsSelect';
import { settingsInput, settingsLabel, settingsSelectTrigger } from './fieldStyles';

const card = 'rounded-card border-line bg-surface border p-6 shadow-sm';

/** Enter in these fields must not submit the settings form around them. */
const noSubmit = (e: KeyboardEvent) => {
  if (e.key === 'Enter') e.preventDefault();
};

const TEXT_FIELDS = [
  'clientId',
  'activityCode',
  'branchId',
  'governorate',
  'regionCity',
  'street',
  'buildingNumber',
  'postalCode',
  'defaultCodeType',
  'defaultCode',
  'defaultUnit',
  'environment',
] as const;
type Field = (typeof TEXT_FIELDS)[number];
type Values = Record<Field, string> & { clientSecret: string };

const valuesOf = (s: EtaSetup): Values => ({
  clientId: s.clientId ?? '',
  clientSecret: '',
  activityCode: s.activityCode ?? '',
  branchId: s.branchId,
  governorate: s.governorate ?? '',
  regionCity: s.regionCity ?? '',
  street: s.street ?? '',
  buildingNumber: s.buildingNumber ?? '',
  postalCode: s.postalCode ?? '',
  defaultCodeType: s.defaultCodeType ?? '',
  defaultCode: s.defaultCode ?? '',
  defaultUnit: s.defaultUnit,
  environment: s.environment,
});

export default function EtaSection() {
  const t = useTranslations('Settings.eta');
  const setup = useEtaSetup();

  return (
    <section id="settings-eta" className="scroll-mt-24 space-y-4">
      <div>
        <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>
        <p className="text-muted mt-0.5 text-xs leading-5">{t('description')}</p>
      </div>
      {setup.isPending ? (
        <div className={cn(card, 'text-muted flex justify-center py-10')}>
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : setup.isError ? (
        <div className={cn(card, 'text-center')}>
          <p className="text-danger text-sm font-semibold">{t('loadError')}</p>
          <Button type="button" variant="outline" onClick={() => setup.refetch()} className="border-line-strong mt-3 h-9 text-xs font-bold">
            {t('retry')}
          </Button>
        </div>
      ) : (
        <EtaForm setup={setup.data} />
      )}
    </section>
  );
}

function EtaForm({ setup }: { setup: EtaSetup }) {
  const t = useTranslations('Settings.eta');
  const errorMessage = useApiErrorMessage();
  const dateTime = useDateTime();
  const save = useSaveEtaSetup();
  const verify = useVerifyEta();
  const clear = useClearEtaCredentials();
  const [values, setValues] = useState<Values>(() => valuesOf(setup));
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  // After a save the server's copy is the new starting point.
  useEffect(() => setValues(valuesOf(setup)), [setup]);

  const initial = valuesOf(setup);
  const changed = values.clientSecret !== '' || TEXT_FIELDS.some((k) => values[k] !== initial[k]);
  const set = (key: keyof Values) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const taxOk = /^\d{9}$/.test((setup.taxNumber ?? '').replace(/[\s-]/g, ''));
  const connected = Boolean(setup.clientId && setup.hasSecret);

  async function submit() {
    setErrors({});
    const body: EtaSetupInput = {};
    for (const key of TEXT_FIELDS) if (values[key] !== initial[key]) (body as Record<string, string>)[key] = values[key];
    if (values.clientSecret.trim()) body.clientSecret = values.clientSecret.trim();
    try {
      await save.mutateAsync(body);
      toast.success(t('saved'));
    } catch (error) {
      const fields = error instanceof ApiError ? (error.details?.fieldErrors as Record<string, unknown> | undefined) : undefined;
      const field = error instanceof ApiError ? ((error.details as { field?: string } | undefined)?.field) : undefined;
      if (fields) setErrors(Object.fromEntries(Object.keys(fields).map((k) => [k, t('invalid')])));
      else if (field) setErrors({ [field]: t('invalid') });
      else toast.error(errorMessage(error));
    }
  }

  async function check() {
    try {
      await verify.mutateAsync();
      toast.success(t('verified'));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function disconnect() {
    try {
      await clear.mutateAsync();
      toast.success(t('disconnected'));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  const input = (key: keyof Values, opts: { ltr?: boolean; placeholder?: string; type?: string; list?: string } = {}) => (
    <input
      id={`eta-${key}`}
      list={opts.list}
      type={opts.type ?? 'text'}
      dir={opts.ltr ? 'ltr' : undefined}
      autoComplete="off"
      value={values[key]}
      placeholder={opts.placeholder}
      onChange={(e) => set(key)(e.target.value)}
      onKeyDown={noSubmit}
      aria-invalid={!!errors[key]}
      className={cn(settingsInput, opts.ltr && 'text-left')}
    />
  );
  const field = (key: keyof Values, label: string, control: ReactNode, hint?: string) => (
    <div>
      <label htmlFor={`eta-${key}`} className={settingsLabel}>
        {label}
      </label>
      {control}
      {errors[key] ? (
        <p className="text-danger mt-1 text-[11px] font-semibold">{errors[key]}</p>
      ) : (
        hint && <p className="text-muted mt-1 text-[11px] leading-5">{hint}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {/* The link */}
        <div className={card}>
          <div className="mb-4 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="bg-brand-soft text-brand flex size-9 items-center justify-center rounded-xl">
                <PlugZap className="size-4.5" />
              </span>
              <div>
                <h3 className="text-ink text-sm font-extrabold">{t('link.title')}</h3>
                <p className="text-muted text-[11px]">{t('link.hint')}</p>
              </div>
            </div>
            <span
              className={cn(
                'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold',
                setup.verifiedAt ? 'bg-brand-soft text-brand-deep' : connected ? 'bg-amber-50 text-amber-800' : 'bg-neutral-soft text-muted',
              )}
            >
              {setup.verifiedAt ? t('link.verified') : connected ? t('link.unverified') : t('link.none')}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              {field(
                'environment',
                t('fields.environment'),
                <SettingsSelect
                  id="eta-environment"
                  value={values.environment}
                  onValueChange={set('environment')}
                  options={[
                    { value: 'preprod', label: t('environments.preprod') },
                    { value: 'production', label: t('environments.production') },
                  ]}
                />,
                values.environment === 'production' && !setup.signingAvailable ? t('signingSoon') : t('environmentHint'),
              )}
            </div>
            {field('clientId', t('fields.clientId'), input('clientId', { ltr: true }))}
            {field(
              'clientSecret',
              t('fields.clientSecret'),
              input('clientSecret', { ltr: true, type: 'password', placeholder: setup.hasSecret ? t('secretSaved') : '' }),
            )}
          </div>
          <p className="text-muted mt-3 text-[11px] leading-5">{t('link.where')}</p>
          {setup.verifiedAt && (
            <p className="text-brand-deep mt-2 flex items-center gap-1.5 text-[11px] font-semibold">
              <BadgeCheck className="size-3.5" />
              {t('link.verifiedAt', { at: dateTime(setup.verifiedAt) })}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void check()}
              disabled={!connected || changed || verify.isPending}
              className="border-line-strong h-9 gap-1.5 text-xs font-bold"
            >
              {verify.isPending ? <Loader2 className="size-4 animate-spin" /> : <BadgeCheck className="size-4" />}
              {t('verify')}
            </Button>
            {connected && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void disconnect()}
                disabled={clear.isPending}
                className="border-line-strong text-danger hover:text-danger h-9 gap-1.5 text-xs font-bold"
              >
                {clear.isPending ? <Loader2 className="size-4 animate-spin" /> : <Unplug className="size-4" />}
                {t('disconnect')}
              </Button>
            )}
          </div>
        </div>

        {/* The company at ETA */}
        <div className={card}>
          <div className="mb-4 flex items-center gap-2.5">
            <span className="bg-brand-soft text-brand flex size-9 items-center justify-center rounded-xl">
              <FileCheck2 className="size-4.5" />
            </span>
            <div>
              <h3 className="text-ink text-sm font-extrabold">{t('company.title')}</h3>
              <p className="text-muted text-[11px]">{t('company.hint')}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className={settingsLabel}>{t('fields.taxNumber')}</span>
              <div
                dir="ltr"
                className={cn(
                  'rounded-btn flex h-11 items-center border px-3 text-xs font-semibold',
                  taxOk ? 'border-line bg-canvas/60 text-ink' : 'border-amber-200 bg-amber-50 text-amber-800',
                )}
              >
                {setup.taxNumber || '—'}
              </div>
              {!taxOk && <p className="mt-1 text-[11px] leading-5 text-amber-800">{t('taxNumberHint')}</p>}
            </div>
            {field('branchId', t('fields.branchId'), input('branchId', { ltr: true }), t('branchHint'))}
            <div className="sm:col-span-2">
              {field('activityCode', t('fields.activityCode'), <ActivityPicker value={values.activityCode} onChange={set('activityCode')} invalid={!!errors.activityCode} />)}
            </div>
            {field(
              'governorate',
              t('fields.governorate'),
              <>
                {input('governorate', { list: 'eta-governorates' })}
                <datalist id="eta-governorates">
                  {GOVERNORATES_AR.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </>,
            )}
            {field('regionCity', t('fields.regionCity'), input('regionCity'))}
            {field('street', t('fields.street'), input('street'))}
            {field('buildingNumber', t('fields.buildingNumber'), input('buildingNumber'))}
            {field('postalCode', t('fields.postalCode'), input('postalCode', { ltr: true }))}
          </div>
        </div>
      </div>

      {/* Lines with no item code of their own */}
      <div className={card}>
        <h3 className="text-ink text-sm font-extrabold">{t('defaultCode.title')}</h3>
        <p className="text-muted mt-0.5 text-[11px] leading-5">{t('defaultCode.hint')}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {field(
            'defaultCodeType',
            t('fields.codeType'),
            <SettingsSelect
              id="eta-defaultCodeType"
              value={values.defaultCodeType || 'none'}
              onValueChange={(v) => set('defaultCodeType')(v === 'none' ? '' : v)}
              options={[
                { value: 'none', label: t('codeTypes.none') },
                { value: 'EGS', label: t('codeTypes.EGS') },
                { value: 'GS1', label: t('codeTypes.GS1') },
              ]}
            />,
          )}
          {field('defaultCode', t('fields.code'), input('defaultCode', { ltr: true, placeholder: 'EG-123456789-SERVICES' }))}
          {field(
            'defaultUnit',
            t('fields.unit'),
            <SettingsSelect
              id="eta-defaultUnit"
              value={values.defaultUnit}
              onValueChange={set('defaultUnit')}
              options={ETA_UNITS.map((u) => ({ value: u, label: `${t(`units.${u}`)} (${u})` }))}
            />,
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => void submit()}
          disabled={!changed || save.isPending}
          className="rounded-btn bg-brand hover:bg-brand/90 h-10 gap-2 text-xs font-bold text-white"
        >
          {save.isPending && <Loader2 className="size-4 animate-spin" />}
          {t('save')}
        </Button>
      </div>
    </div>
  );
}

/** ETA's 435 activity codes, searched by code or name. */
function ActivityPicker({ value, onChange, invalid }: { value: string; onChange: (code: string) => void; invalid: boolean }) {
  const t = useTranslations('Settings.eta');
  const [open, setOpen] = useState(false);
  const [codes, setCodes] = useState<ActivityCode[] | null>(null);
  useEffect(() => {
    if ((open || value) && !codes) void loadActivityCodes().then(setCodes);
  }, [open, value, codes]);
  const current = useMemo(() => codes?.find((c) => c.code === value), [codes, value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger id="eta-activityCode" type="button" aria-invalid={invalid} className={cn(settingsSelectTrigger, 'min-w-0')}>
        <span className={cn('min-w-0 flex-1 truncate', !value && 'text-muted')}>
          {value ? `${value}${current ? ` · ${current.ar || current.en}` : ''}` : t('activityPlaceholder')}
        </span>
        <ChevronDown className="size-4 shrink-0 opacity-60" />
      </PopoverTrigger>
      <PopoverContent align="start" className="border-line bg-surface w-[min(32rem,calc(100vw-2rem))] gap-0 overflow-hidden rounded-xl border p-0 shadow-lg">
        <Command className="bg-surface rounded-xl p-1.5">
          <CommandInput placeholder={t('activitySearch')} className="text-ink placeholder:text-muted" />
          <CommandList className="max-h-72 py-1">
            <CommandEmpty className="text-muted py-5 text-center text-xs">{codes ? t('activityEmpty') : t('loading')}</CommandEmpty>
            <CommandGroup>
              {(codes ?? []).map((c) => (
                <CommandItem
                  key={c.code}
                  value={`${c.code} ${c.ar} ${c.en}`}
                  onSelect={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                  className="data-selected:bg-brand-soft data-selected:text-brand-deep rounded-lg px-3 py-2"
                >
                  <span dir="ltr" className="text-muted w-10 shrink-0 text-xs font-bold tabular-nums">
                    {c.code}
                  </span>
                  <span className="min-w-0 flex-1 text-xs leading-5">{c.ar || c.en}</span>
                  {c.code === value && <Check className="text-brand size-4 shrink-0" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
