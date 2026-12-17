import { EVENTS } from './mockEvents';
import { TYPES } from './constants';
import { LINKS } from './orderLinks';
import { TODAY, dayDiff, pct } from '../utils/format';

export const EV = id => EVENTS.find(e => e.id === id);
// The account's events — every account can have several, one per paid
// order (a wedding, later a birthday…). Old 'couple' and 'org' events alike
// (owner_mode stays in the database, nothing reads it). An event with no
// type yet is the empty one the database makes at sign-up
// (handle_new_user, supabase/schema.sql): not shown, and reused by the
// first claimed order (data/claim.js).
export const myEvents = () => EVENTS.filter(e => e.type);
export const grp = (ev, id) => ev.groups.find(g => g.id === id) || { name: '—', color: '#ccc' };
export const fullName = g => `${g.first} ${g.last}`.trim();
export const ppl = g => 1 + (+g.companions || 0);
export const evDateTime = e => { const [h, m] = (e.time || '00:00').split(':').map(Number); return new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate(), h || 0, m || 0); };
// The invitation's address: the couple's / celebrant's names
// (siloona.am/i/ani-aram-3f9a, see nameLink) once the event has them, else
// the paid order's short code (siloona.am/i/<12 characters>), else the
// event's id — all of them open it, so older links keep working.
const hasNameSlug = e => !!e.inv.slug && e.inv.slug !== e.id && !String(e.inv.slug).startsWith('event-');
export const invUrl = e => `www.siloona.am/i/${hasNameSlug(e) ? e.inv.slug : LINKS.get(e.id)?.code || e.inv.slug}`;

// Names in Latin letters for the link: «Անի & Արամ» → «ani-aram».
const LATIN = {
  ա: 'a', բ: 'b', գ: 'g', դ: 'd', ե: 'e', զ: 'z', է: 'e', ը: 'e', թ: 't', ժ: 'zh', ի: 'i', լ: 'l', խ: 'kh', ծ: 'ts', կ: 'k',
  հ: 'h', ձ: 'dz', ղ: 'gh', ճ: 'ch', մ: 'm', յ: 'y', ն: 'n', շ: 'sh', ո: 'o', չ: 'ch', պ: 'p', ջ: 'j', ռ: 'r', ս: 's', վ: 'v',
  տ: 't', ր: 'r', ց: 'ts', ւ: 'v', փ: 'p', ք: 'k', օ: 'o', ֆ: 'f', և: 'ev',
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
const latin = s => [...String(s || '').toLowerCase().replace(/ու/g, 'u')].map(c => LATIN[c] ?? c).join('')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export function slugFromNames(e) {
  const names = e.person1?.first || e.person2?.first
    ? [e.person1?.first, e.person2?.first]
    : [e.celebrant?.first || e.child?.first || (e.title || '').split(' & ').join(' ')];
  return names.map(latin).filter(Boolean).join('-').slice(0, 48).replace(/-+$/, '');
}
// Gives an event its name link once (it never changes after that, so links
// already sent keep working). The tail from the event's id keeps two
// «Անի & Արամ» apart. → true when it changed (to be saved).
export function nameLink(e) {
  if (hasNameSlug(e)) return false;
  const base = slugFromNames(e);
  if (!base) return false;
  e.inv.slug = `${base}-${String(e.id).replace(/[^a-z0-9]/gi, '').slice(0, 4).toLowerCase()}`;
  return true;
}
// A guest's own link is addressed by an unguessable token, not by name or
// a sequential id — opening it is how the invitation recognizes the guest.
export const guestInviteUrl = (e, g) => `${invUrl(e)}/${g.inviteToken}`;
export const personalizedGreeting = (e, g) => {
  if (!e.inv.personalize || !g) return e.inv.message;
  return e.inv.greeting.replace('{name}', g.first);
};
// What the event is fundamentally "about" — drives which identity fields
// (Details form, invitation summary, title) apply. See TYPES in constants.js.
export const identityKind = e => TYPES[e.type]?.identity || 'none';

export function evStatus(e) {
  const d = dayDiff(e.date, TODAY);
  if (d < 0) return 'done';
  if (e.inv.status !== 'published') return 'draft';
  return d === 0 ? 'today' : 'active';
}

export function stats(e, list = e.guests) {
  const s = { records: list.length, people: 0, confirmed: 0, declined: 0, pending: 0, cR: 0, dR: 0, pR: 0, arrived: 0, m: 0, f: 0, n: 0 };
  list.forEach(g => {
    const p = ppl(g); s.people += p; s[g.gender]++;
    if (g.rsvp === 'confirmed') { s.confirmed += p; s.cR++; if (g.att === 'arrived') s.arrived += p; }
    else if (g.rsvp === 'declined') { s.declined += p; s.dR++; }
    else { s.pending += p; s.pR++; }
  });
  s.responded = s.cR + s.dR; s.rate = pct(s.responded, s.records);
  return s;
}

// Returns ['Name1', 'Name2'] for "Name1 & Name2" titles, else null.
export const titleParts = e => e.title.includes(' & ') ? e.title.split(' & ') : null;
