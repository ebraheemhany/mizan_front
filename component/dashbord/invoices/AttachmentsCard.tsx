// components/invoices/AttachmentsCard.tsx
// Files kept with the invoice: the customer's purchase order, a delivery note, a signed
// copy... Images or PDFs up to 5 MB, uploaded to the invoice (backend
// /api/invoices/:ref/attachments). Everyone who sees the invoice can open them; adding
// and removing is for whoever issues invoices.
'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileImage, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { api, apiBlob, apiUpload } from '@/lib/api/client';
import { useApiErrorMessage } from '@/lib/api/use-api-error';
import { compactPhoto } from '@/lib/photos';
import { queryKeys } from '@/lib/query/keys';
import { cn } from '@/lib/utils';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

type Attachment = { id: string; name: string | null; contentType: string; size: number; createdAt: string };

export default function AttachmentsCard({ invoiceRef, canEdit }: { invoiceRef: string; canEdit: boolean }) {
  const t = useTranslations('InvoiceDetail.attachments');
  const format = useFormatter();
  const errorMessage = useApiErrorMessage();
  const queryClient = useQueryClient();
  const base = `/api/invoices/${invoiceRef}/attachments`;
  const key = queryKeys.invoices.attachments(invoiceRef);

  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [opening, setOpening] = useState<string | null>(null);

  const list = useQuery({
    queryKey: key,
    queryFn: async () => (await api<{ attachments: Attachment[] }>(base)).attachments,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api<void>(`${base}/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    onError: (err) => toast.error(errorMessage(err)),
  });

  const n = (v: number) => format.number(v, { maximumFractionDigits: 1, numberingSystem: 'latn' });
  const sizeLabel = (bytes: number) =>
    bytes < 1024 * 1024 ? `${n(Math.max(1, Math.round(bytes / 1024)))} KB` : `${n(bytes / 1024 / 1024)} MB`;

  async function addFiles(files: FileList | null) {
    if (!files || !canEdit) return;
    setError(null);
    const picked = await Promise.all(Array.from(files).map(compactPhoto));
    const accepted = picked.filter((file) => {
      if (!ALLOWED.includes(file.type)) setError(t('errors.type'));
      else if (file.size > MAX_SIZE) setError(t('errors.size'));
      else return true;
      return false;
    });
    for (const file of accepted) {
      setUploading((count) => count + 1);
      try {
        await apiUpload(base, file, file.name);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setUploading((count) => count - 1);
      }
    }
    if (accepted.length) await queryClient.invalidateQueries({ queryKey: key });
  }

  /** Opens the file in a new tab (it needs the session, so it is fetched first). */
  async function open(file: Attachment) {
    // Opened right away (before the download) so the browser doesn't block it as a popup.
    const tab = window.open('', '_blank');
    setOpening(file.id);
    try {
      const blob = await apiBlob(`${base}/${file.id}`);
      const url = URL.createObjectURL(blob);
      if (tab) tab.location.assign(url);
      else window.location.assign(url);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      tab?.close();
      toast.error(errorMessage(err));
    } finally {
      setOpening(null);
    }
  }

  const files = list.data ?? [];

  return (
    <section className="rounded-card border-line bg-surface border p-6 shadow-sm">
      <h2 className="text-ink text-base font-extrabold">{t('title')}</h2>

      {canEdit && (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void addFiles(e.dataTransfer.files);
          }}
          className={cn(
            'border-line-strong text-muted has-[:focus-visible]:ring-brand/30 mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center text-xs transition-colors has-[:focus-visible]:ring-2',
            dragging ? 'border-brand bg-brand-soft/60' : 'hover:bg-canvas/60',
          )}
        >
          {uploading > 0 ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
          {uploading > 0 ? t('uploading') : t('drop')}
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={uploading > 0}
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
      )}

      {error && (
        <p role="alert" className="text-danger mt-2 text-xs font-semibold">
          {error}
        </p>
      )}

      {list.isPending ? (
        <div className="text-muted flex justify-center py-6">
          <Loader2 className="size-4 animate-spin" />
        </div>
      ) : files.length === 0 ? (
        !canEdit && <p className="text-muted mt-3 text-xs">{t('empty')}</p>
      ) : (
        <ul className="divide-line mt-4 divide-y">
          {files.map((file) => {
            const Icon = file.contentType === 'application/pdf' ? FileText : FileImage;
            const name = file.name ?? t('unnamed');
            return (
              <li key={file.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="bg-brand-soft text-brand-deep flex size-9 shrink-0 items-center justify-center rounded-lg">
                  {opening === file.id ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
                </span>
                <button type="button" onClick={() => void open(file)} className="min-w-0 flex-1 text-start">
                  <p dir="auto" className="text-ink truncate font-bold hover:underline">
                    {name}
                  </p>
                  <p className="text-muted text-xs tabular-nums">{sizeLabel(file.size)}</p>
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => remove.mutate(file.id)}
                    disabled={remove.isPending}
                    aria-label={t('remove', { name })}
                    className="text-muted hover:bg-canvas hover:text-danger rounded-md p-1.5 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
