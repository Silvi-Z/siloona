import { HttpError } from './http.js'
import { loadOrderForCustomer } from './orders.js'

// A paid order and the customer's dashboard event (supabase/order-events.sql).
//
// From their order page the customer opens /dashboard?claim=…; once signed
// in, the dashboard asks here twice:
//   1. { action: 'claim', id, t }            → the order's details, to fill
//                                              their event with
//   2. { action: 'claim', id, t, eventId }   → links the order to that event
// Only the order's secret link (t) and the signed-in account together can
// do it, and an order belongs to one account and one event, for good.
// From then on the event's guest links open (guestLinks.js → loadPublished),
// and so does the order's own /i/<code> link with the event's content.

const paid = (o) => o && o.payment_status === 'paid' && o.order_status !== 'cancelled'

// The answers guests already gave on the order's own invitation
// (invitation_rsvps), for the event's guest list: one per name — the
// latest — with the couple's questions' answers. The dashboard adds them
// as guests «o<id>», so linking again never adds them twice.
async function earlierRsvps(store, order) {
  const inv = await store.getInvitationByOrder(order.id)
  if (!inv || !store.listRsvps) return []
  const rows = [...await store.listRsvps(inv.id)]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || a.id - b.id)
  const byName = new Map()
  for (const r of rows) {
    const name = String(r.guest_name || '').trim()
    if (name) byName.set(name.toLowerCase(), {
      id: r.id, name, status: r.status, plus: r.plus || 0, note: r.note || '',
      answers: r.answers && typeof r.answers === 'object' ? r.answers : null, at: r.created_at,
    })
  }
  return [...byName.values()]
}

export async function claimOrder(store, user, body = {}) {
  if (!user) throw new HttpError(401, 'sign_in', 'Մուտք գործեք Ձեր հաշիվ։')
  const order = await loadOrderForCustomer(store, body.id, body.t)
  if (!paid(order)) throw new HttpError(409, 'not_paid', 'Պատվերը դեռ վճարված չէ։')

  if (order.event_id) {
    const ev = await store.getEventBySlug(order.event_id)
    if (ev && ev.owner_id === user.id) return { linked: true, eventId: ev.id, orderNumber: order.order_number }
    if (ev) throw new HttpError(409, 'claimed', 'Այս պատվերն արդեն կապված է մեկ այլ հաշվի հետ։ Գրեք մեզ, եթե դա սխալ է։')
    // the event was deleted: the order may be linked again
  }

  if (!body.eventId) {
    const { names, eventDate, eventTime, venue, details, content } = order.customization || {}
    return {
      linked: false,
      orderNumber: order.order_number,
      designId: order.design_id,
      customization: { names, eventDate, eventTime, venue },
      details: details || null,
      content: content || null,
      // the add-ons' ids (the dashboard links the wishes book with them)
      addons: (Array.isArray(order.addons) ? order.addons : []).map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean),
      rsvps: await earlierRsvps(store, order),
    }
  }

  const eventId = typeof body.eventId === 'string' ? body.eventId.slice(0, 80) : ''
  const ev = eventId ? await store.getEventBySlug(eventId) : null
  if (!ev || ev.id !== eventId || ev.owner_id !== user.id) throw new HttpError(404, 'no_event', 'Միջոցառումը չի գտնվել։')
  const other = await store.getOrderByEvent(eventId)
  if (other && other.id !== order.id) throw new HttpError(409, 'event_taken', 'Այս միջոցառումն արդեն կապված է մեկ այլ պատվերի հետ։')
  try {
    await store.updateOrder(order.id, { event_id: eventId, owner_id: user.id })
  } catch (e) {
    if (String(e.message || e).includes('orders_event_id_uidx')) throw new HttpError(409, 'event_taken', 'Այս միջոցառումն արդեն կապված է մեկ այլ պատվերի հետ։')
    throw e
  }
  await store.logEvent({ order_id: order.id, source: 'admin', kind: 'linked_to_event', payload: { event_id: eventId }, actor: user.id })
  return { linked: true, eventId, orderNumber: order.order_number }
}

// A new account — only for a paid order (order → payment → the account,
// from the order page's link /dashboard?claim=…&t=…). There is no other
// way to sign up: Supabase's own sign-up is turned off (see the deploy
// note); this makes the account with the service key, email confirmed
// (the order's secret link is the proof). The order then belongs to the
// new account, so the same link can't make a second one.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export async function signUpWithOrder(store, body = {}) {
  const order = await loadOrderForCustomer(store, body.id, body.t)
  if (!paid(order)) throw new HttpError(409, 'not_paid', 'Հաշիվ կարելի է ստեղծել պատվերը վճարելուց հետո։')
  if (order.owner_id || order.event_id) throw new HttpError(409, 'has_account', 'Այս պատվերն արդեն կապված է հաշվի հետ։ Մուտք գործեք։')
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : ''
  const password = typeof body.password === 'string' ? body.password : ''
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : ''
  const fields = {}
  if (!name) fields.name = 'Նշեք Ձեր անունը։'
  if (!EMAIL.test(email)) fields.email = 'Նշեք ճիշտ email։'
  if (password.length < 8 || password.length > 72) fields.password = 'Գաղտնաբառը պետք է լինի առնվազն 8 նիշ։'
  if (Object.keys(fields).length) throw new HttpError(422, 'invalid', Object.values(fields)[0], fields)
  const made = await store.createUser({ email, password, name })
  if (made.exists) throw new HttpError(409, 'email_taken', 'Այս email-ով հաշիվ արդեն կա։ Մուտք գործեք։')
  await store.updateOrder(order.id, { owner_id: made.user.id })
  await store.logEvent({ order_id: order.id, source: 'admin', kind: 'account_created', payload: {}, actor: made.user.id })
  return { ok: true }
}

// The paid order behind an event, or null — what decides whether guests
// may open the event's invitation at all.
export async function liveOrderForEvent(store, eventId) {
  const order = await store.getOrderByEvent(eventId)
  return paid(order) ? order : null
}

// The event a purchased invitation's code now stands for, if its order
// was linked to one (the code's link then shows the dashboard version).
export async function eventIdForInvitationCode(store, code) {
  const inv = await store.getInvitationByCode(code)
  if (!inv) return null
  const order = await store.getOrder(inv.order_id)
  return order?.event_id || null
}
