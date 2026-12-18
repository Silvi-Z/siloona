import { createHash } from 'node:crypto'
import { HttpError } from './http.js'
import { seatingPlan, seatingView } from './seating.js'
import { eventIdForInvitationCode, liveOrderForEvent } from './orderEvents.js'
import { invitationFeatures } from '../../src/site/addons.js'
import { cleanAnswers } from '../../src/site/rsvpQuestions.js'
import { rsvpQuestionsOf } from './orders.js'
import { wishesView } from './wishes.js'
import { thankYouView } from './thankYou.js'
import { tellCouple } from './coupleBot.js'

// Guests' links to a dashboard event's invitation:
//   siloona.am/i/<event slug>             the general link
//   siloona.am/i/<event slug>/<token>     one guest's own link
// The page asks GET /api/invitations?code=<slug>&t=<token>; the answer is
// only what the invitation shows — never the guest list, phones or notes.
// A guest's RSVP (and each open) is stored as its own row in
// event_replies; the owner's dashboard folds those into its guest list.

const SLUG = /^[A-Za-z0-9_-]{1,80}$/
const TOKEN = /^[A-Za-z0-9]{10,40}$/
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o?.[k] !== undefined).map((k) => [k, o[k]]))

const notFound = () => new HttpError(404, 'not_found', 'Հրավերը չի գտնվել։ Ստուգեք հղումը։')

// ---------------------------------------------------------------------------
// Rate limiting (supabase/guest-links.sql → hit_rate_limit)
// ---------------------------------------------------------------------------

// The caller's address, hashed — only used as a rate-limit key.
export function clientKey(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = fwd || String(req.headers['x-real-ip'] || '') || req.socket?.remoteAddress || 'unknown'
  return createHash('sha256').update(ip).digest('hex').slice(0, 20)
}

export const LIMITS = {
  order: [3600, 12], // orders + custom-design requests, per hour
  upload: [3600, 40], // photos, per hour
  // Guests' limits are per address, and 150+ guests in a restaurant share
  // one Wi-Fi address: generous, per 10 minutes.
  rsvp: [600, 60], // RSVP answers
  open: [600, 600], // invitation page loads
  seat: [600, 300], // «Ձեր սեղանը» name lookups
  wish: [600, 30], // wishes for the couple
}

// RATE_LIMITS=off turns it off (the local test suite and demo, which make
// many requests from one address). Never set it on the live site.
export async function rateLimit(store, req, scope) {
  if (!store.rateLimit || process.env.RATE_LIMITS === 'off') return
  const [windowSeconds, max] = LIMITS[scope]
  const ok = await store.rateLimit(`${scope}:${clientKey(req)}`, windowSeconds, max)
  if (!ok) throw new HttpError(429, 'rate_limited', 'Չափազանց շատ հարցումներ։ Խնդրում ենք փորձել մի քանի րոպեից։')
}

// ---------------------------------------------------------------------------
// The public invitation of a dashboard event
// ---------------------------------------------------------------------------

// Dashboard events' links are on by default; EVENT_LINKS=off turns them off
// (every event link is "not found", a kill switch). An event opens only when a
// paid order is linked to it (orderEvents.js) — publishing in the
// dashboard alone is not enough, since the browser can write its own
// event. `slug` is the event's id / link slug, or the 12-character code
// of a purchased invitation whose order was linked to an event.
const eventLinksEnabled = () => process.env.EVENT_LINKS !== 'off'
const ORDER_CODE = /^[0-9a-f]{12}$/

// A link with the names in it (/i/ani-aram-3f9a, the dashboard's
// nameLink) or the event's id → the 12-character code of the paid
// invitation behind that event, so the link opens exactly what the code
// opens (published event or not). null: no such event or no paid order.
export async function codeForSlug(store, slug) {
  if (!SLUG.test(slug || '') || ORDER_CODE.test(slug)) return null
  // the paid invitation's own link with the names (invitation-slugs.sql)
  const own = store.getInvitationBySlug ? await store.getInvitationBySlug(slug) : null
  if (own?.code && ORDER_CODE.test(own.code)) return own.code
  if (!store.getEventBySlug) return null
  const row = await store.getEventBySlug(slug)
  const order = row ? await liveOrderForEvent(store, row.id) : null
  const inv = order ? await store.getInvitationByOrder(order.id) : null
  return inv?.code && ORDER_CODE.test(inv.code) ? inv.code : null
}

export async function loadPublished(store, slug) {
  if (!eventLinksEnabled() || !SLUG.test(slug || '')) throw notFound()
  const id = (ORDER_CODE.test(slug) && await eventIdForInvitationCode(store, slug)) || slug
  const row = await store.getEventBySlug(id)
  if (!row) throw notFound()
  const order = await liveOrderForEvent(store, row.id)
  if (!order || row.data?.inv?.status !== 'published') {
    throw new HttpError(410, 'not_published', 'Հրավերը դեռ հրապարակված չէ կամ այլևս հասանելի չէ։')
  }
  return { ...row, order }
}

// The features (src/site/addons.js) an event's page shows — those of
// the paid order linked to it and of that order's invitation.
export async function eventFeatures(store, row) {
  const inv = row.order ? await store.getInvitationByOrder(row.order.id) : null
  return { inv, features: invitationFeatures(row.order?.addons, inv?.features) }
}

// «Ձեր սեղանը» for an event (only with the seating feature): its own
// list, or the one imported for the purchased invitation of its order.
export async function seatingPlanForEvent(store, row, known) {
  const { inv, features } = known || await eventFeatures(store, row)
  if (!features.includes('seating')) return null
  const own = await seatingPlan(store, { event_id: row.id })
  if (own || !inv) return own
  return seatingPlan(store, { invitation_id: inv.id })
}

// The couple's own RSVP questions on an event's page: those of the linked
// order's invitation, with the add-on — the same rule as /i/<code>
// (orders.js publicInvitation).
const eventQuestions = ({ inv, features }) => (inv && features.includes('extra_rsvp_question') ? rsvpQuestionsOf(inv) : [])

function findGuest(row, token) {
  if (!token) return null
  if (!TOKEN.test(token)) throw notFound()
  const g = (row.data.guests || []).find((x) => x.inviteToken === token)
  if (!g) throw notFound()
  return g
}

const person = (p) => (p && typeof p === 'object' ? pick(p, ['first', 'last', 'age']) : undefined)

export async function publicEventInvitation(store, slug, token) {
  const row = await loadPublished(store, slug)
  const d = row.data
  const inv = d.inv || {}
  const guest = findGuest(row, token)
  const known = await eventFeatures(store, row)
  // what the paid order brings, as on its own page (orders.js publicInvitation):
  // the couple's questions, the wishes book (whether it's open), the thank-you page
  const rsvpQuestions = eventQuestions(known)
  const wishes = known.inv ? wishesView(row.order, known.inv) : null
  const thankYou = known.inv ? await thankYouView(store, row.order, known.inv) : null
  // Counted for the dashboard («բացել է»); never blocks the page.
  try { await store.insertReply({ event_id: row.id, guest_token: guest ? token : null, kind: 'open' }) } catch (e) { console.error('[invitations] open not logged:', e.message) }
  return {
    kind: 'event',
    // always the design that was paid for
    designId: row.order.design_id,
    // the user's edits per design (keyed by the design's page slug)
    designContent: inv.designContent || {},
    event: {
      type: row.type || null,
      title: row.title || '',
      date: row.event_date || d.date || null,
      time: d.time || '',
      person1: person(d.person1), person2: person(d.person2),
      celebrant: person(d.celebrant), child: person(d.child),
      parents: d.parents ? pick(d.parents, ['father', 'mother']) : undefined,
      company: typeof d.company === 'string' ? d.company : undefined,
      locations: (d.locations || []).map((l) => pick(l, ['id', 'kind', 'name', 'address', 'time'])),
      schedule: (d.schedule || []).map((x) => pick(x, ['id', 'time', 'title'])),
      info: pick(d.info || {}, ['maxPlus']),
      inv: pick(inv, ['deadline', 'personalize', 'greeting', 'message', 'rsvp']),
    },
    guest: guest ? { first: guest.first || '', last: guest.last || '', companions: guest.companions || 0 } : null,
    seating: seatingView(await seatingPlanForEvent(store, row, known)),
    features: known.features,
    ...(rsvpQuestions.length ? { rsvpQuestions } : {}),
    ...(wishes ? { wishes } : {}),
    ...(thankYou ? { thankYou } : {}),
  }
}

export async function submitEventRsvp(store, body) {
  const row = await loadPublished(store, str(body.slug, 80))
  if (row.data.inv?.rsvp === false) throw new HttpError(409, 'rsvp_closed', 'Այս հրավերով պատասխաններ չեն ընդունվում։')
  const token = str(body.t, 40)
  const guest = findGuest(row, token || null)
  const name = guest ? `${guest.first || ''} ${guest.last || ''}`.trim() : str(body.name, 120)
  const fields = {}
  if (name.length < 2) fields.name = 'Նշեք Ձեր անունը։'
  const status = body.status === 'confirmed' || body.status === 'declined' ? body.status : null
  if (!status) fields.status = 'Ընտրեք պատասխանը։'
  if (Object.keys(fields).length) throw new HttpError(422, 'invalid', Object.values(fields)[0], fields)
  // the couple's own questions (only with the add-on); unknown answers are dropped
  const { answers, missing } = cleanAnswers(eventQuestions(await eventFeatures(store, row)), body.answers)
  if (missing.length) throw new HttpError(422, 'invalid', `Պատասխանեք՝ «${missing[0]}»։`)
  const maxPlus = Math.min(20, Math.max(0, Number(row.data.info?.maxPlus ?? 2) || 0))
  const plus = status === 'confirmed' ? Math.min(maxPlus, Math.max(0, Math.floor(Number(body.plus) || 0))) : 0
  await store.insertReply({
    event_id: row.id, guest_token: guest ? token : null, kind: 'rsvp',
    guest_name: name, status, plus, note: str(body.note, 500) || null,
    ...(Object.keys(answers).length ? { answers } : {}),
  })
  // the couple's own Telegram, if they linked it (coupleBot.js)
  await tellCouple(store, row.owner_id, { title: row.title || '', name, status, plus, note: str(body.note, 500) })
}
