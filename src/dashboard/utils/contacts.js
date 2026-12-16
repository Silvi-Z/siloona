// Guests from the phone's contacts: the Contact Picker (Android Chrome) or
// a .vcf file (iPhone «Share contact», a computer's address book). The
// file is read in the browser only and sent nowhere. Every contact then
// goes through a review (GroupsModal ImportBody): people are saved as
// «Մամա» or «Արամ գործ», and the invitation greets the guest by that name.
import { intlPhone } from '../data/constants';

// ---------------------------------------------------------------------------
// .vcf (vCard 2.1 / 3.0 / 4.0), several cards in one file
// ---------------------------------------------------------------------------

// QUOTED-PRINTABLE → text (the bytes are UTF-8 unless another charset is named).
function decodeQP(s, charset = 'utf-8') {
  const bytes = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(s.slice(i + 1, i + 3))) { bytes.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2; }
    else bytes.push(...new TextEncoder().encode(s[i]));
  }
  try { return new TextDecoder(charset).decode(new Uint8Array(bytes)); } catch { return new TextDecoder('utf-8').decode(new Uint8Array(bytes)); }
}

const unescape = (s) => s.replace(/\\n/gi, ' ').replace(/\\([,;:\\])/g, '$1');

// The file's lines, with folded ones joined: a line starting with a space
// or tab continues the one before (2.1/3.0/4.0); a QUOTED-PRINTABLE value
// ending in «=» goes on in the next line (2.1).
function unfold(text) {
  const raw = String(text || '').replace(/^﻿/, '').split(/\r\n|\r|\n/);
  const out = [];
  for (const line of raw) {
    const prev = out.length ? out[out.length - 1] : null;
    if (prev != null && /^[ \t]/.test(line)) out[out.length - 1] = prev + line.slice(1);
    else if (prev != null && /QUOTED-PRINTABLE/i.test(prev.split(':')[0]) && /=$/.test(prev)) out[out.length - 1] = prev.slice(0, -1) + line;
    else out.push(line);
  }
  return out;
}

// «item1.TEL;TYPE=CELL;CHARSET=UTF-8:value» → { name, params, value }
function parseLine(line) {
  const colon = line.indexOf(':');
  if (colon < 0) return null;
  const head = line.slice(0, colon).split(';');
  const name = head[0].replace(/^[^.]*\./, '').toUpperCase();
  const params = {};
  const types = [];
  for (const p of head.slice(1)) {
    // vCard 2.1 also writes bare values: «TEL;CELL», «N;QUOTED-PRINTABLE»
    const [k, v] = p.includes('=') ? p.split('=') : [/^(quoted-printable|base64|8bit|7bit)$/i.test(p) ? 'ENCODING' : 'TYPE', p];
    const key = k.toUpperCase();
    if (key === 'TYPE') types.push(...v.split(',').map((t) => t.replace(/"/g, '').toLowerCase()));
    else params[key] = v.replace(/"/g, '');
  }
  let value = line.slice(colon + 1);
  if ((params.ENCODING || '').toUpperCase() === 'QUOTED-PRINTABLE') value = decodeQP(value, params.CHARSET || 'utf-8');
  return { name, params, types, value }
}

// → [{ name, phones: [{ value, mobile }] }]
export function parseVcf(text) {
  const cards = [];
  let card = null;
  for (const line of unfold(text)) {
    const p = parseLine(line.trim());
    if (!p) continue;
    if (p.name === 'BEGIN' && /vcard/i.test(p.value)) { card = { fn: '', n: '', phones: [] }; continue; }
    if (!card) continue;
    if (p.name === 'END') {
      const name = card.fn || card.n;
      if (name || card.phones.length) cards.push({ name, phones: card.phones });
      card = null;
    } else if (p.name === 'FN') card.fn = unescape(p.value).trim();
    else if (p.name === 'N') {
      // N: family;given;additional;prefix;suffix
      const [family = '', given = ''] = p.value.split(/(?<!\\);/).map(unescape);
      card.n = [given.trim(), family.trim()].filter(Boolean).join(' ');
    } else if (p.name === 'TEL') {
      const value = p.value.replace(/^tel:/i, '').trim();
      if (value) card.phones.push({ value, mobile: p.types.some((t) => ['cell', 'mobile', 'iphone'].includes(t)) });
    }
  }
  return cards;
}

// The Contact Picker's answer ({ name: [...], tel: [...] }) in the same shape.
export function fromPicker(list) {
  return (list || []).map((c) => ({
    name: (c.name || []).find(Boolean) || '',
    phones: (c.tel || []).filter(Boolean).map((value) => ({ value, mobile: false })),
  }));
}

export const pickerSupported = () => typeof navigator !== 'undefined' && typeof window !== 'undefined'
  && 'contacts' in navigator && 'ContactsManager' in window;

// Opens the phone's contacts. A cancelled picker is no error: [].
export async function pickContacts() {
  try {
    return fromPicker(await navigator.contacts.select(['name', 'tel'], { multiple: true }));
  } catch (e) {
    if (e?.name === 'AbortError' || e?.name === 'InvalidStateError') return [];
    throw e;
  }
}

// ---------------------------------------------------------------------------
// The review
// ---------------------------------------------------------------------------

// The number a contact is added with: its first mobile one, else its first.
export const defaultPhone = (phones) => (phones.find((p) => p.mobile) || phones[0])?.value || '';

// One row per contact: { key, name, phones, phone, checked, noPhone }.
// A number already in the guest list (compared internationally) is noted
// «արդեն կա» and not ticked; a number repeated in this selection is kept once.
export function reviewRows(contacts, guests = []) {
  const known = new Set(guests.map((g) => g.phone && intlPhone(g.phone)).filter(Boolean));
  const seen = new Set();
  const rows = [];
  contacts.forEach((c, i) => {
    // repeats of a number inside one contact
    const phones = [];
    for (const p of c.phones) if (!phones.some((x) => intlPhone(x.value) === intlPhone(p.value))) phones.push(p);
    const phone = defaultPhone(phones);
    const key = phone ? intlPhone(phone) : '';
    if (key && seen.has(key)) return;
    if (key) seen.add(key);
    const exists = !!key && known.has(key);
    rows.push({ key: `c${i}`, name: c.name || '', phones, phone, noPhone: !phone, exists, checked: !exists && !!(c.name || phone) });
  });
  return rows;
}

// Whether a (possibly changed) number is already in the guest list.
export const isKnownPhone = (phone, guests) => !!phone && guests.some((g) => g.phone && intlPhone(g.phone) === intlPhone(phone));
