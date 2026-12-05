// lib/site.ts
// The site's public address (for link previews and search engines) and how to reach Mizan.
import { LEGAL_CONTACT } from './legal';

/**
 * NEXT_PUBLIC_SITE_URL when set (e.g. once the site has its own domain), else the address
 * Railway gives the service, else the current production address.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '') ||
  'https://mizanfront-production.up.railway.app';

/**
 * Listed in the footer under "Contact us". An empty value hides its line, and with all of them
 * empty the column is hidden. `phone` is shown as written; `phoneTel` is the number the link
 * dials (with the country code, so it also works from outside Egypt).
 */
export const CONTACT = {
  email: LEGAL_CONTACT,
  phone: '01050931447',
  phoneTel: '+201050931447',
  linkedin: 'https://www.linkedin.com/in/ebraheem-hany2004',
};

/** A WhatsApp chat with the same number (empty when there is no number). */
export const WHATSAPP_URL = CONTACT.phoneTel
  ? `https://wa.me/${CONTACT.phoneTel.replace(/\D/g, '')}`
  : '';
