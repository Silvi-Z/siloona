// Which of this account's events have a paid order behind them. Only the
// server links an order to an event (api/_lib/orderEvents.js); the
// dashboard reads the account's own orders (RLS «orders: owner read») to
// know which events guests can actually open — publishing an event with
// no paid order changes nothing for guests, so the dashboard says so.
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

export const LINKS = new Map(); // event id → { orderNumber, designId, live, orderId, token, addons }

export async function loadLinks(userId) {
  LINKS.clear();
  if (!isSupabaseConfigured || !userId) return;
  const { data, error } = await supabase
    .from('orders')
    .select('id, access_token, addons, order_number, design_id, event_id, payment_status, order_status')
    .eq('owner_id', userId)
    .not('event_id', 'is', null);
  // before supabase/order-events.sql has run there's no event_id column:
  // then simply nothing is linked yet
  if (error) return;
  for (const o of data || []) {
    LINKS.set(o.event_id, {
      orderNumber: o.order_number,
      designId: o.design_id,
      live: o.payment_status === 'paid' && o.order_status !== 'cancelled',
      // the owner's own order page key (RLS «orders: owner read»): its
      // questions (below) and the wishes book's page
      orderId: o.id, token: o.access_token,
      addons: (Array.isArray(o.addons) ? o.addons : []).map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean),
    });
  }
  // not waited for: the dashboard opens at once, the questions follow
  Promise.all([...LINKS.keys()].map(loadQuestions));
}

// The couple's own RSVP questions (the extra_rsvp_question add-on, set on
// their order page), read through the order page's own API — the guests'
// answers in the dashboard are shown with them. event id → [{ id, type, text }]
const QUESTIONS = new Map();
async function loadQuestions(eventId) {
  const l = LINKS.get(eventId);
  if (!l?.live || !l.orderId || !l.token) return;
  try {
    const r = await fetch(`/api/orders/status?${new URLSearchParams({ id: l.orderId, t: l.token })}`);
    const data = r.ok ? await r.json() : null;
    if (Array.isArray(data?.rsvpQuestions)) QUESTIONS.set(eventId, data.rsvpQuestions);
    // the add-ons the invitation really has — with those Siloona turned on
    // after the order (the order's own list is only what was bought)
    if (Array.isArray(data?.features)) l.features = data.features;
    // the paid invitation's short code: guests' links use it (selectors.js invUrl)
    if (/^[0-9a-f]{12}$/.test(data?.invitationCode || '')) l.code = data.invitationCode;
    // …and its link with the names, when it has one (siloona.am/i/anna-aram-7k2p)
    if (/^[a-z0-9-]{3,80}$/.test(data?.invitationLink || '')) l.link = data.invitationLink;
  } catch { /* offline: the answers show without their questions */ }
}
export const questionsOf = (ev) => (ev ? QUESTIONS.get(ev.id) || [] : []);

// A guest's answers to those questions, as [question, answer] rows.
const YESNO = { yes: 'Այո', no: 'Ոչ' };
export function answerRows(ev, g) {
  const a = g?.answers;
  if (!a || typeof a !== 'object') return [];
  const qs = questionsOf(ev);
  const known = qs.filter((q) => a[q.id]).map((q) => [q.text, q.type === 'yesno' ? YESNO[a[q.id]] || a[q.id] : a[q.id]]);
  const other = Object.keys(a).filter((id) => !qs.some((q) => q.id === id)).map((id) => ['Հարց', a[id]]);
  return [...known, ...other];
}
// For the CSV: one column per question.
export const answerColumns = (ev) => questionsOf(ev).map((q) => q.text);
export const answerCells = (ev, g) => questionsOf(ev).map((q) => {
  const v = g?.answers?.[q.id];
  return v ? (q.type === 'yesno' ? YESNO[v] || v : v) : '';
});

// «Մաղթանքների գիրք»: the couple's page with the wishes, when the event's
// paid order has the add-on.
export function wishesBookHref(ev) {
  const l = linkedOrder(ev);
  if (!l?.live || !l.orderId || !l.token || !hasFeature(ev, 'wishes')) return null;
  return `/checkout/wishes?${new URLSearchParams({ order: l.orderId, t: l.token })}`;
}

// Does the event's paid invitation have this add-on? (features once loaded,
// the order's bought add-ons until then)
export function hasFeature(ev, id) {
  const l = linkedOrder(ev);
  return !!l?.live && (l.features || l.addons || []).includes(id);
}

export const linkedOrder = (ev) => (ev ? LINKS.get(ev.id) || null : null);
export const isLive = (ev) => !!linkedOrder(ev)?.live;
// The design guests see: the one the event's paid order is for (or null).
// (An order linked earlier may not have reported its design: then the one
// the claim put on the event, which is that same design.)
export const paidDesignId = (ev) => (isLive(ev) ? linkedOrder(ev).designId || ev.inv.design || null : null);
// The site's order page for a design.
export const checkoutHref = (design) => `/checkout/${encodeURIComponent(design.id)}`;

export const NOT_LINKED = 'Հյուրերը հրավերը կտեսնեն դիզայնը պատվիրելուց և վճարելուց հետո։ Ընտրեք դիզայն կայքում, ապա պատվերի էջից բացեք Ձեր վահանակը։';
