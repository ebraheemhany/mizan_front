// component/dashbord/SendWhatsAppDialog.tsx
// Sending a document (invoice, quote) to the customer by WhatsApp: the number and a
// message with the document's link, ready to edit. WhatsApp opens on this device with the
// message filled in (the person presses send there); the app records that it was sent.
// Free: it's the company's own WhatsApp, not a paid API.
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MessageCircle, X } from 'lucide-react';

import {
  dialogCancelButton,
  dialogClose,
  dialogConfirmButton,
  dialogFooterBar,
  dialogHeaderBar,
  dialogHeading,
  dialogIconTile,
  dialogPopup,
  dialogTitle,
} from '@/component/dialog-chrome';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { openWhatsApp, toWhatsAppNumber } from '@/lib/whatsapp';

const MAX = 1000;

/** recipient: the number in WhatsApp's form, or null when the chat is picked in WhatsApp. */
export type SendWhatsAppInput = { recipient: string | null; message: string };

function SendWhatsAppForm({
  defaultPhone,
  defaultMessage,
  onSend,
  onCancel,
}: {
  defaultPhone: string;
  defaultMessage: string;
  /** Called once WhatsApp was opened: records it. */
  onSend: (input: SendWhatsAppInput) => Promise<void>;
  onCancel: () => void;
}) {
  const t = useTranslations('SendWhatsApp');
  const [phone, setPhone] = useState(defaultPhone);
  const [message, setMessage] = useState(defaultMessage);
  const [error, setError] = useState<'phoneInvalid' | 'required' | 'max' | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return setError('required');
    if (text.length > MAX) return setError('max');
    const typed = phone.trim();
    const number = typed ? toWhatsAppNumber(typed) : null;
    if (typed && !(number && /^\d{8,15}$/.test(number))) return setError('phoneInvalid');
    // Before any await: browsers only allow the new tab straight from the click.
    openWhatsApp(number, text);
    onCancel();
    await onSend({ recipient: number, message: text });
  }

  return (
    <form onSubmit={submit} noValidate className="min-w-0">
      <div className="space-y-5 px-6 py-5">
        <div>
          <Label htmlFor="send-wa-phone" className="text-ink mb-2 text-sm font-bold">
            {t('phone')}
          </Label>
          <Input
            id="send-wa-phone"
            type="tel"
            dir="ltr"
            autoComplete="off"
            value={phone}
            placeholder="01012345678"
            onChange={(e) => {
              setPhone(e.target.value);
              setError(null);
            }}
            aria-invalid={error === 'phoneInvalid'}
            className="rounded-btn border-line-strong h-11"
          />
          <p className="text-muted mt-1.5 text-xs leading-5">{t('phoneHint')}</p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label htmlFor="send-wa-message" className="text-ink text-sm font-bold">
              {t('message')}
            </Label>
            <span className="text-muted text-xs tabular-nums">
              {message.length}/{MAX}
            </span>
          </div>
          <Textarea
            id="send-wa-message"
            rows={8}
            dir="auto"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError(null);
            }}
            aria-invalid={error === 'required' || error === 'max'}
            // Fixed size: sized by its content, the link (one long word) would widen the dialog.
            className="rounded-btn border-line-strong bg-surface h-56 resize-none leading-7 wrap-anywhere field-sizing-fixed"
          />
          <p className="text-muted mt-1.5 text-xs leading-5">{t('hint')}</p>
        </div>

        {error && (
          <p role="alert" className="text-danger text-xs font-semibold">
            {t(`errors.${error}`)}
          </p>
        )}
      </div>

      <DialogFooter className={dialogFooterBar}>
        <Button type="button" variant="outline" onClick={onCancel} className={dialogCancelButton}>
          {t('cancel')}
        </Button>
        <Button type="submit" className={cn(dialogConfirmButton, 'bg-brand hover:bg-brand/90')}>
          <MessageCircle className="size-4" />
          {t('submit')}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function SendWhatsAppDialog({
  open,
  onOpenChange,
  title,
  description,
  defaultPhone,
  defaultMessage,
  onSend,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  defaultPhone: string;
  /** The message with the document's link (the person can change it). */
  defaultMessage: string;
  onSend: (input: SendWhatsAppInput) => Promise<void>;
}) {
  const t = useTranslations('SendWhatsApp');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className={cn(dialogPopup, 'sm:max-w-lg')}>
        <div className={dialogHeaderBar()}>
          <span className={dialogIconTile()}>
            <MessageCircle className="size-5" />
          </span>
          <DialogHeader className={dialogHeading}>
            <DialogTitle className={dialogTitle}>{title}</DialogTitle>
            <DialogDescription className="text-muted truncate text-xs">{description}</DialogDescription>
          </DialogHeader>
          <button type="button" onClick={() => onOpenChange(false)} aria-label={t('close')} className={dialogClose}>
            <X className="size-4" />
          </button>
        </div>
        {/* Mounted only while open, so each opening starts from the customer's number and the standard message. */}
        {open && (
          <SendWhatsAppForm
            defaultPhone={defaultPhone}
            defaultMessage={defaultMessage}
            onSend={onSend}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
