import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { defaultsFor, invitationLang } from '../invitationDefaults'
import { loadOverride } from '../invitations/shared/storage'
import { deepMerge, diffData } from '../invitations/shared/pathUtils'
import { createOrder, getCheckoutConfig, rememberOrder, uploadPhotos } from '../checkout/checkoutApi'
import { orderPayload } from './orderFlow'

const uuid = () => (crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)))

// What both order forms share (the dialog, OrderModal.jsx, and the short
// form under a demo, OrderSection.jsx): whether online requests are on, the
// customer's own edits to the demo (only the differences — they go with the
// request, with names / date / venue read back out of them), and sending.
export function useOrderRequest(design, open) {
  const { lang } = useLang()
  const [draft, setDraft] = useState(null)
  const [ordersEnabled, setOrdersEnabled] = useState(true)
  const idem = useRef({ key: null, ref: null })
  const photoCache = useRef(new Map())
  // invitationDetails.js, once loaded (names / date / venue out of the edits)
  const detailsMod = useRef(null)

  const slug = design.previewSlug
  const mainLang = slug ? invitationLang(slug, lang) : 'hy'

  useEffect(() => {
    if (!open) return undefined
    let alive = true
    getCheckoutConfig().then((c) => alive && setOrdersEnabled(!!c.ordersEnabled)).catch(() => alive && setOrdersEnabled(false))
    if (!slug) { setDraft(null); return () => { alive = false } }
    import('../invitationDetails').then((m) => { if (m.detailFields(slug, lang)) detailsMod.current = m }).catch(() => {})
    const defaults = defaultsFor(slug, mainLang)
    const saved = defaults && loadOverride(slug, mainLang)
    const edits = saved && diffData(defaults, saved)
    if (!edits) { setDraft(null); return () => { alive = false } }
    setDraft({ edits, details: null })
    import('../invitationDetails').then((m) => {
      if (!alive || !m.detailFields(slug, lang)) return
      setDraft({ edits, details: m.detailsFromContent(slug, deepMerge(defaults, saved)), m })
    }).catch(() => {})
    return () => { alive = false }
  }, [open, slug, mainLang, lang])

  // The edits as they are right now: the visitor may have changed something
  // (a colour on the preview) after this form appeared.
  function currentDraft() {
    if (!slug) return null
    const defaults = defaultsFor(slug, mainLang)
    const saved = defaults && loadOverride(slug, mainLang)
    const edits = saved && diffData(defaults, saved)
    if (!edits) return null
    const m = detailsMod.current
    return { edits, details: m ? m.detailsFromContent(slug, deepMerge(defaults, saved)) : null, m }
  }

  // Sends the request; throws what createOrder throws (see orderError).
  async function send({ option, answers = {}, languages, contact }) {
    const draft = currentDraft()
    let content = draft?.edits || null
    if (mainLang !== 'hy') content = { ...(content || {}), lang: mainLang }
    const customization = {}
    if (draft?.details && draft.m) {
      const d = draft.details
      const names = draft.m.namesFromDetails(d)
      if (names && names.trim().length >= 2) customization.names = names
      if (/^\d{4}-\d{2}-\d{2}$/.test(d.eventDate || '')) customization.eventDate = d.eventDate
      if (/^\d{2}:\d{2}$/.test(d.eventTime || '')) customization.eventTime = d.eventTime
      const venue = draft.m.venueFromDetails(d)
      if (venue) customization.venue = venue
      customization.details = { ...d, source: 'editor' }
    }
    if (content) customization.content = await uploadPhotos(content, photoCache.current)
    const payload = orderPayload({ design, option, answers, languages, contact, website: contact.website || '', customization })
    // one idempotency key per version of the request: a double click or a
    // retry returns the same order; changed answers make a new one
    const key = JSON.stringify(payload)
    if (idem.current.key !== key) idem.current = { key, ref: uuid() }
    const r = await createOrder({ ...payload, clientRef: idem.current.ref })
    rememberOrder(r.orderId, r.token)
    return r
  }

  return { draft, ordersEnabled, mainLang, send }
}

// The message for a failed send, in the order texts (ORDER_TEXT).
export function orderError(e, t, lang) {
  if (e.code === 'network') return t.errNetwork
  if (e.status === 429) return t.errBusy
  if (e.status === 422 && lang === 'hy' && e.message) return e.message
  return t.errServer
}
