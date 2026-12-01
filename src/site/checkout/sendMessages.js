// The send kit's logic: the message each guest gets, and the links that
// open it in WhatsApp, Viber, Telegram or SMS with the text already filled
// in. Plain functions, no React and no imports — tested in
// tests/sendkit/sendKit.test.js. The couple still presses «send» in the
// messenger themselves: nothing is sent from Siloona's side.

export const TEMPLATES = {
  hy: {
    invite: 'Սիրելի {name}, սիրով հրավիրում ենք Ձեզ մեր տոնին։ Հրավերը՝ {link}',
    reminder: 'Սիրելի {name}, խնդրում ենք հաստատել Ձեր մասնակցությունը հրավերում՝ {link}',
  },
  ru: {
    invite: 'Дорогие {name}, с радостью приглашаем Вас на наш праздник. Приглашение: {link}',
    reminder: 'Дорогие {name}, пожалуйста, подтвердите Ваше участие в приглашении: {link}',
  },
  en: {
    invite: 'Dear {name}, we would love you to join our celebration. Your invitation: {link}',
    reminder: 'Dear {name}, please let us know if you can come — just reply in the invitation: {link}',
  },
}

// {name} and {link}; a template without {link} still gets the link at the end.
export function fillTemplate(template, { name = '', link = '' }) {
  const text = String(template ?? '').replace(/\{name\}/g, name).replace(/\{link\}/g, link)
  return link && !String(template ?? '').includes('{link}') ? `${text.trim()} ${link}` : text
}

// An Armenian number as WhatsApp/SMS want it: digits with the country code.
// '+374 91 12-34-56', '374911234 56', '091 123456', '91123456' → '37491123456'.
// Anything that doesn't look like a phone number → null.
export function phoneDigits(phone) {
  if (!phone) return null
  let d = String(phone).replace(/[^\d+]/g, '')
  if (d.startsWith('+')) d = d.slice(1)
  else if (d.startsWith('00')) d = d.slice(2)
  else if (/^0\d{8}$/.test(d)) d = '374' + d.slice(1)
  else if (/^\d{8}$/.test(d)) d = '374' + d
  d = d.replace(/\D/g, '')
  return d.length >= 10 && d.length <= 15 ? d : null
}

// The links for one message. With a phone number WhatsApp and SMS open the
// chat with that guest; without one, the couple picks the contact.
export function channelLinks({ text, link = '', phone = null }) {
  const enc = encodeURIComponent
  const digits = phoneDigits(phone)
  // Telegram shows the url as its own line: keep it out of the text.
  const withoutLink = link ? text.split(link).join('').replace(/[ \t]+$/gm, '').trim() : text
  return {
    whatsapp: digits ? `https://wa.me/${digits}?text=${enc(text)}` : `https://wa.me/?text=${enc(text)}`,
    viber: `viber://forward?text=${enc(text)}`,
    telegram: link ? `https://t.me/share/url?url=${enc(link)}&text=${enc(withoutLink)}` : `https://t.me/share/url?url=&text=${enc(text)}`,
    sms: digits ? `sms:+${digits}?&body=${enc(text)}` : `sms:?&body=${enc(text)}`,
  }
}

// Which guests a tab shows: all, not sent yet, or sent but with no reply.
export function filterGuests(guests, sent, tab) {
  if (tab === 'unsent') return guests.filter((g) => !sent[g.token])
  if (tab === 'noreply') return guests.filter((g) => sent[g.token] && !g.reply)
  return guests
}

// «Sent» marks live in this browser only (localStorage), per order.
const key = (orderId) => `siloona:sent:${orderId}`
export function loadSent(orderId, storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(key(orderId)) || '{}') || {} } catch { return {} }
}
export function saveSent(orderId, sent, storage = globalThis.localStorage) {
  try { storage?.setItem(key(orderId), JSON.stringify(sent)) } catch { /* private mode: marks last this visit */ }
}
