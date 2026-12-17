import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { INVITATION_PREVIEWS } from '../invitationRegistry'
import { InvitationContentProvider } from '../invitations/shared/EditableContext'
import { deepMerge } from '../invitations/shared/pathUtils'
import { findDesign } from '../designCatalog'
import { prefillFromEvent } from '../invitationPrefill'
import { orderInvitationContent } from '../orderContent'
import { withRealDates } from '../demoDates'
import ThankYouHost from '../invitations/shared/ThankYou'
import { savedLang } from '../i18n'

// The invitation guests open — /i/:code[/:token]. Two kinds, the server
// tells which (GET /api/invitations):
//   order  a purchased invitation: the design with the checkout details and
//          the customer's own edits; RSVPs are recorded for the order
//   event  a dashboard event: the design the organizer chose, filled from
//          the event's details and their edits; on a guest's own link the
//          greeting has their name. RSVPs go to the organizer's guest list.
// Full page, no site chrome.

const noop = () => {}

// The messages a guest sees when the invitation can't open. The invitation's
// own language isn't known yet then, so they follow the language the guest
// chose on the site before, else their phone's language, else Armenian.
const MESSAGES = {
  hy: { gone: 'Հրավերն այլևս հասանելի չէ', busyT: 'Մի պահ', busy: 'Շատ հարցումներ ստացանք։ Թարմացրեք էջը մեկ րոպեից։', errorT: 'Չհաջողվեց բացել հրավերը', error: 'Ստուգեք ինտերնետ կապը և թարմացրեք էջը։', missingT: 'Հրավերը չի գտնվել', missing: 'Ստուգեք հղումը։', soonT: 'Հրավերը պատրաստվում է', soon: 'Շուտով այն հասանելի կլինի այս հղումով։' },
  ru: { gone: 'Приглашение больше недоступно', busyT: 'Минутку', busy: 'Слишком много запросов. Обновите страницу через минуту.', errorT: 'Не удалось открыть приглашение', error: 'Проверьте подключение к интернету и обновите страницу.', missingT: 'Приглашение не найдено', missing: 'Проверьте ссылку.', soonT: 'Приглашение готовится', soon: 'Скоро оно будет доступно по этой ссылке.' },
  en: { gone: 'This invitation is no longer available', busyT: 'One moment', busy: 'We received too many requests. Refresh the page in a minute.', errorT: 'The invitation could not be opened', error: 'Check your internet connection and refresh the page.', missingT: 'Invitation not found', missing: 'Please check the link.', soonT: 'The invitation is being prepared', soon: 'It will be available at this link soon.' },
}
function guestLang() {
  const saved = savedLang()
  if (saved) return saved
  const nav = (typeof navigator !== 'undefined' && (navigator.languages?.[0] || navigator.language)) || ''
  return /^ru/i.test(nav) ? 'ru' : /^en/i.test(nav) ? 'en' : 'hy'
}

const Blank = () => <div style={{ minHeight: '100vh', background: '#FBF7F0' }} />

function Message({ title, text }) {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#FBF7F0', color: '#211C28', textAlign: 'center' }}>
      <div style={{ maxWidth: 420 }}>
        <p style={{ fontFamily: '"Cormorant Garamond",Georgia,serif', fontSize: 22, letterSpacing: '.12em', color: '#4A0611', margin: '0 0 18px' }}>SILOONA</p>
        <h1 style={{ fontFamily: '"Noto Serif Armenian",Georgia,serif', fontWeight: 500, fontSize: 24, margin: '0 0 10px' }}>{title}</h1>
        {text && <p style={{ fontFamily: '"Noto Sans Armenian",sans-serif', fontSize: 15, color: '#4B4256', margin: 0 }}>{text}</p>}
      </div>
    </div>
  )
}

// An RSVP must never be lost. It is retried a few times — after a network
// drop, a server error or «too many requests» (429: a hall full of guests
// on one Wi-Fi) — and if it still doesn't go through, it waits on this
// phone (localStorage) and is sent when the connection comes back or the
// invitation is opened again, then removed. Any other refusal (4xx: an
// invalid answer, a closed invitation) is final: retrying can't help.
const RSVP_QUEUE = 'siloona:rsvp-pending'
const sameBody = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function pendingRsvps() {
  try {
    const q = JSON.parse(localStorage.getItem(RSVP_QUEUE) || '[]')
    return Array.isArray(q) ? q : []
  } catch { return [] }
}
function savePending(q) {
  try {
    if (q.length) localStorage.setItem(RSVP_QUEUE, JSON.stringify(q))
    else localStorage.removeItem(RSVP_QUEUE)
  } catch { /* private mode, storage full: nothing more we can do */ }
}

// → 'sent' | 'refused' (a final 4xx) | 'failed' (worth sending later)
async function postRsvp(body, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (r.ok) return 'sent'
      if (r.status !== 429 && r.status < 500) return 'refused'
    } catch { /* network — retry */ }
    if (i < tries - 1) await new Promise((res) => setTimeout(res, 2000 * (i + 1)))
  }
  return 'failed'
}

async function sendRsvp(body) {
  if (await postRsvp(body) === 'failed') savePending([...pendingRsvps().filter((x) => !sameBody(x, body)), body])
}

// The answers still waiting on this phone, sent one by one.
let flushing = false
async function sendPendingRsvps() {
  if (flushing) return
  flushing = true
  try {
    for (const body of pendingRsvps()) {
      if (await postRsvp(body, 2) !== 'failed') savePending(pendingRsvps().filter((x) => !sameBody(x, body)))
    }
  } finally {
    flushing = false
  }
}

// «Թողեք մաղթանք»: a wish for the couple. → { ok, status, message }
async function sendWish(body) {
  try {
    const r = await fetch('/api/invitations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wish: true, ...body }) })
    const data = await r.json().catch(() => null)
    return { ok: r.ok, status: r.status, message: r.ok ? '' : data?.message }
  } catch {
    return { ok: false, status: 0 }
  }
}

// «Ձեր սեղանը»: asks the server for one guest's table. Resolves to
// { status: 'found'|'ambiguous'|'not_found'|'empty', table? } or
// { status: 'not_open' | 'busy' | 'error' }.
async function findSeat(code, name) {
  try {
    const r = await fetch('/api/invitations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seat: true, code, name }),
    })
    const data = await r.json().catch(() => null)
    if (r.ok && data?.status) return data
    if (r.status === 409) return { status: 'not_open' }
    if (r.status === 429) return { status: 'busy' }
    if (r.status === 422) return { status: 'empty' }
    return { status: 'error' }
  } catch {
    return { status: 'error' }
  }
}

// The event as the dashboard's prefill expects it (dates as Date objects).
function reviveEvent(e) {
  const date = e.date ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(e.date) ? `${e.date}T00:00:00` : e.date) : undefined
  return {
    ...e,
    date,
    locations: e.locations || [],
    schedule: e.schedule || [],
    inv: { ...(e.inv || {}), deadline: e.inv?.deadline ? new Date(e.inv.deadline) : undefined },
  }
}

// The invitation's language, as the order's content records it.
const invLangOf = (data) => (data?.kind !== 'event' && INVITATION_WORD[data?.content?.lang] ? data.content.lang : 'hy')
const INVITATION_WORD = { hy: 'Հրավեր', ru: 'Приглашение', en: 'Invitation' }

export default function SharedInvitation() {
  const { code, token } = useParams()
  const [state, setState] = useState({ status: 'loading' })
  // the couple's own RSVP questions: the form writes the answers here
  const rsvpAnswers = useRef({})

  // answers that couldn't be sent before go now, and when the phone is back online
  useEffect(() => {
    sendPendingRsvps()
    window.addEventListener('online', sendPendingRsvps)
    return () => window.removeEventListener('online', sendPendingRsvps)
  }, [])

  useEffect(() => {
    let alive = true
    const qs = new URLSearchParams({ code })
    if (token) qs.set('t', token)
    fetch(`/api/invitations?${qs}`)
      .then(async (r) => {
        const data = await r.json().catch(() => null)
        if (!alive) return
        if (r.ok) setState({ status: 'ok', data })
        else setState({ status: r.status === 410 ? 'gone' : r.status === 429 ? 'busy' : 'missing', message: data?.message })
      })
      .catch(() => alive && setState({ status: 'error' }))
    return () => { alive = false }
  }, [code, token])

  const data = state.data
  // a link with the names in it: the server sends the paid invitation's own
  // code, which the answers / wishes / seat lookups use
  const apiCode = data?.code || code
  const slug = data ? findDesign(data.designId)?.previewSlug : null
  const entry = slug ? INVITATION_PREVIEWS[slug] : null

  const content = useMemo(() => {
    if (!entry || !data) return null
    if (data.kind === 'event') {
      // Same layering as the dashboard preview: design ← event details ← the organizer's edits.
      // The demo's own dates become the real ones, as in the dashboard (designPrefill.js).
      const ev = reviveEvent(data.event)
      const base = deepMerge(entry.defaultData, prefillFromEvent(slug, ev))
      return withRealDates(slug, 'hy', deepMerge(base, data.designContent?.[slug]), { deadline: ev.inv.deadline })
    }
    // Purchased: design ← checkout details ← the customer's edits (orderContent.js).
    return orderInvitationContent(slug, data)
  }, [entry, slug, data])

  // Only when the server says this invitation has seating.
  const seating = useMemo(
    () => (data?.seating ? { ...data.seating, key: apiCode, find: (name) => findSeat(apiCode, name) } : null),
    [data, apiCode],
  )

  useEffect(() => {
    if (!data) return
    const names = data.kind === 'event'
      ? [data.event.person1?.first, data.event.person2?.first].filter(Boolean).join(' & ') || data.event.title
      : data.customization?.names
    const lang = invLangOf(data)
    if (names) document.title = `${names} · ${INVITATION_WORD[lang]}`
    document.documentElement.lang = lang
  }, [data])

  if (state.status === 'loading') return <Blank />
  const m = MESSAGES[data ? invLangOf(data) : guestLang()] || MESSAGES.hy
  // (the server's own text for «gone» is Armenian: shown only to Armenian readers)
  if (state.status === 'gone') return <Message title={m.gone} text={m === MESSAGES.hy ? state.message : undefined} />
  if (state.status === 'busy') return <Message title={m.busyT} text={m.busy} />
  if (state.status === 'error') return <Message title={m.errorT} text={m.error} />
  if (state.status === 'missing') return <Message title={m.missingT} text={m.missing} />
  if (!entry) return <Message title={m.soonT} text={m.soon} />

  const Invitation = entry.component
  const isEvent = data.kind === 'event'
  // A guest's own link: a purchased invitation's personal link (the server
  // sends `personal` only when it has the personal_greeting add-on), or a
  // dashboard event's guest.
  const guestName = data.personal?.name || (isEvent && data.event.inv?.personalize !== false ? data.guest?.first || null : null)
  const rsvpOn = !isEvent || data.event.inv?.rsvp !== false
  // add-on features this invitation has (the server decides)
  const features = Array.isArray(data.features) ? data.features : []
  const onRsvp = rsvpOn
    ? (answer) => {
      const answers = data.rsvpQuestions?.length ? { answers: rsvpAnswers.current } : {}
      sendRsvp(isEvent ? { slug: apiCode, t: data.personal ? undefined : token, ...answer, ...answers } : { code: apiCode, t: token, ...answer, ...answers })
    }
    : undefined
  return (
    <InvitationContentProvider defaultData={content} editing={false} setEditing={noop} guestName={guestName} onRsvp={onRsvp} seating={seating} features={features} rsvpQuestions={data.rsvpQuestions || null} rsvpAnswers={rsvpAnswers}
      wishes={data.wishes || null} onWish={(w) => sendWish({ code: apiCode, t: token, ...w })}>
      <Suspense fallback={<Blank />}>
      {/* «Շնորհակալական էջ»: over the invitation from the couple's chosen moment */}
      {data.thankYou ? (
        <ThankYouHost thankYou={data.thankYou} names={data.customization?.names || ''} lang={invLangOf(data)}>
          <Invitation />
        </ThankYouHost>
      ) : <Invitation />}
      </Suspense>
    </InvitationContentProvider>
  )
}
