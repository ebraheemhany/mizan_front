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
 * Listed in the footer under "Contact us". An empty value hides its line, and with all three
 * empty the column is hidden. The phone is written as it should be read ("+20 100 123 4567").
 */
export const CONTACT = {
  email: LEGAL_CONTACT,
  phone: '',
  linkedin: '',
};
