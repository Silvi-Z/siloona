import { loadInvitation } from './orders.js'
import { codeForSlug, loadPublished } from './guestLinks.js'
import { INVITATION_WORD, dayText, withMeta } from '../../src/site/pageMeta.js'

// A guest's invitation link (/i/<code>[/<token>], vercel.json → GET
// /api/invitations?page=…): the site's index.html with the invitation's own
// title, date and picture, so WhatsApp / Telegram show «Աննա & Արամ ·
// Հրավեր», not Siloona's home page. Only what the invitation itself shows
// (names, date, place) — never a guest's name or anything private. Any
// problem: the plain page, which then shows its own message.

const SITE = 'https://www.siloona.am'
const ORDER_CODE = /^[0-9a-f]{12}$/
const LANGS = ['hy', 'ru', 'en']
const NO_PICTURE = new Set(['custom', 'favors']) // requests with no design of their own

// The built index.html of a language, fetched from this same site, kept 10 minutes.
const cache = new Map()
async function baseHtml(req, lang) {
  const hit = cache.get(lang)
  if (hit && Date.now() - hit.at < 600000) return hit.html
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0]
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const r = await fetch(`${proto}://${host}${lang === 'hy' ? '' : `/${lang}`}/index.html`)
  if (!r.ok) throw new Error(`index.html: ${r.status}`)
  const html = await r.text()
  cache.set(lang, { html, at: Date.now() })
  return html
}

const first = (p) => (p && typeof p.first === 'string' ? p.first.trim() : '')

// → { lang, names, date, place, designId } or null
async function invitationFacts(store, code) {
  // a purchased invitation linked to a dashboard event shows the event (guestLinks.js)
  const event = await loadPublished(store, code).catch(() => null)
  if (event) {
    const d = event.data || {}
    const names = [first(d.person1), first(d.person2)].filter(Boolean).join(' & ') || first(d.celebrant) || first(d.child) || event.title || ''
    return { lang: 'hy', names, date: event.event_date || d.date || '', place: d.locations?.[0]?.name || '', designId: event.order.design_id }
  }
  // a link with the names in it, not published: its paid invitation's code
  const real = ORDER_CODE.test(code) ? code : await codeForSlug(store, code)
  if (!real) return null
  const { order } = await loadInvitation(store, real)
  const z = order.customization || {}
  const lang = LANGS.includes(z.content?.lang) ? z.content.lang : 'hy'
  return { lang, names: z.names || '', date: z.eventDate || z.details?.eventDate || '', place: z.venue || '', designId: order.design_id }
}

export async function invitationPage(store, req, page) {
  const [code] = String(page || '').split('/')
  let facts = null
  // messengers wait a few seconds for a preview: past 4 s, the plain page
  const late = new Promise((resolve) => setTimeout(() => resolve(null), 4000).unref?.())
  try { facts = code ? await Promise.race([invitationFacts(store, code), late]) : null } catch { facts = null }
  const lang = facts?.lang || 'hy'
  const html = await baseHtml(req, lang)
  if (!facts) return html
  const word = INVITATION_WORD[lang]
  const title = facts.names ? `${facts.names} · ${word}` : `${word} — Siloona`
  const description = [dayText(facts.date, lang), facts.place].filter(Boolean).join(' · ') || title
  // an envelope in the design's colours: the catalogue's picture (/og/<id>.jpg)
  // shows the demo couple's names, which must never appear on a real invitation
  const image = facts.designId && !NO_PICTURE.has(facts.designId) ? `${SITE}/og/guest/${encodeURIComponent(facts.designId)}.jpg` : undefined
  return withMeta(html, { title, description, image, url: `${SITE}/i/${code}` })
}
