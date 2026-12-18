// Siloona's contacts — the footer and the floating «Գրել մեզ» button read
// this list, in this order. One without an href isn't shown, so a contact
// appears on the site as soon as its href is filled in here.
//
// TODO: fill in Viber / WhatsApp when there are, e.g.
//   viber     'viber://chat?number=%2B37433700198'
//   whatsapp  'https://wa.me/37433700198'
export const CONTACTS = [
  { id: 'telegram', name: 'Telegram', href: 'https://t.me/siloona_am' },
  { id: 'instagram', name: 'Instagram', href: 'https://instagram.com/siloona.am' },
  { id: 'viber', name: 'Viber', href: null },
  { id: 'whatsapp', name: 'WhatsApp', href: null },
  { id: 'phone', name: '+374 33 700 198', href: 'tel:+37433700198' },
  { id: 'email', name: 'siloona.am@gmail.com', href: 'mailto:siloona.am@gmail.com' },
].filter((c) => c.href)

// tel:/mailto:/viber: open an app, not a page — no new tab for those.
export const opensTab = (href) => /^https?:/.test(href)
