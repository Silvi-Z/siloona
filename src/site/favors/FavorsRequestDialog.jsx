import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createOrder, getCheckoutConfig } from '../checkout/checkoutApi'
import { DateField } from '../invitations/shared/ArmenianDate'
import { CHANNELS, contactErrors } from '../order/orderFlow'
import { ORDER_TEXT } from '../order/orderText'
import { FAVORS_REQUEST_ID } from '../favors'
import { useLang, useText } from '../i18n'
import '../order/orderModal.css'
import './favors.css'

// The «Տարոսիկներ» request: one screen, the order dialog's look
// (orderModal.css) and its contact fields, texts and consent. Sent to the
// same POST /api/orders as an order with design id 'favors' and no price
// (api/_lib/orders.js validateFavorsRequest) — the server keeps its
// honeypot, rate limit, idempotency and checks.

const TEXT = {
  hy: {
    title: 'Տարոսիկների հարցում', items: 'Ապրանք', qty: 'Մոտավոր քանակ', date: 'Միջոցառման ամսաթիվ',
    optional: 'ոչ պարտադիր', send: 'Ուղարկել հարցումը',
    done: (n) => `Շնորհակալություն, ${n}։ Նույն օրը կգրենք Ձեզ։`,
  },
  ru: {
    title: 'Запрос на бонбоньерки', items: 'Товар', qty: 'Примерное количество', date: 'Дата события',
    optional: 'необязательно', send: 'Отправить запрос',
    done: (n) => `Спасибо, ${n}! Мы напишем Вам в тот же день.`,
  },
  en: {
    title: 'Favors request', items: 'Item', qty: 'Rough quantity', date: 'Event date',
    optional: 'optional', send: 'Send the request',
    done: (n) => `Thank you, ${n}. We’ll write to you the same day.`,
  },
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]):not([tabindex="-1"]), select, textarea, [tabindex]:not([tabindex="-1"])'
const uuid = () => (crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)))

// What is sent: no amount, no price — the server stores it as a request.
export function favorsPayload({ items, quantity, eventDate, name, phone, channel, consent, website = '' }, lang) {
  const q = String(quantity || '').trim()
  return {
    designId: FAVORS_REQUEST_ID,
    option: 'assisted',
    customer: { name: name.trim(), phone: phone.trim(), contactVia: channel },
    consent: consent === true,
    website,
    customization: { items, quantity: q ? Number(q) : null, eventDate: eventDate || '', lang },
  }
}

// favors: the visible items (chips); `initial`: the one it was opened from.
export default function FavorsRequestDialog({ favors, initial, onClose }) {
  const { lang, to } = useLang()
  const o = useText(ORDER_TEXT)
  const t = useText(TEXT)
  const titleId = useId()
  const box = useRef(null)
  const [f, setF] = useState(() => ({
    items: initial ? [initial] : [], quantity: '', eventDate: '', name: '', phone: '', channel: '', consent: false, website: '', touched: {},
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [ordersEnabled, setOrdersEnabled] = useState(true)
  const idem = useRef({ key: '', ref: '' })
  const set = (patch) => setF((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }))
  const touch = (k) => set((x) => ({ touched: { ...x.touched, [k]: true } }))

  const closeRef = useRef(onClose)
  closeRef.current = () => { if (!busy) onClose() }

  useEffect(() => {
    let alive = true
    getCheckoutConfig().then((c) => alive && setOrdersEnabled(!!c.ordersEnabled)).catch(() => alive && setOrdersEnabled(false))
    return () => { alive = false }
  }, [])

  // Page behind: no scrolling while open; Esc closes; Tab stays inside;
  // focus goes back to the button that opened it.
  useEffect(() => {
    const opener = document.activeElement
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.querySelector('.om-x')?.focus()
    const onKey = (e) => {
      // the date picker has its own dialog and Esc
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not(.om)')) return
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current() }
      if (e.key !== 'Tab' || !box.current) return
      const els = [...box.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!els.length) return
      const a = els[0]; const z = els[els.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); opener?.focus?.() }
  }, [])

  const errs = contactErrors(f)
  const qty = String(f.quantity).trim()
  const qtyBad = qty !== '' && !(/^\d+$/.test(qty) && Number(qty) >= 1 && Number(qty) <= 100000)
  const ready = Object.keys(errs).length === 0 && !qtyBad && ordersEnabled

  async function send() {
    if (!ready || busy) return
    setBusy(true)
    setError('')
    try {
      const payload = favorsPayload(f, lang)
      // one idempotency key per version of the request (double click / retry → same request)
      const key = JSON.stringify(payload)
      if (idem.current.key !== key) idem.current = { key, ref: uuid() }
      await createOrder({ ...payload, clientRef: idem.current.ref })
      setDone({ name: f.name.trim() })
    } catch (e) {
      if (e.code === 'network') setError(o.errNetwork)
      else if (e.status === 429) setError(o.errBusy)
      else if (e.status === 422 && lang === 'hy' && e.message) setError(e.message)
      else setError(o.errServer)
    } finally {
      setBusy(false)
    }
  }

  const toggle = (id) => set((x) => ({ items: x.items.includes(id) ? x.items.filter((i) => i !== id) : [...x.items, id] }))

  return (
    <div className="om-overlay fv-dialog" onMouseDown={(e) => { if (e.target === e.currentTarget) closeRef.current() }}>
      <div className="om" ref={box} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="om-head">
          <div>
            <p className="om-title" id={done ? undefined : titleId}>{t.title}</p>
          </div>
          <button type="button" className="om-x" aria-label={o.close} onClick={() => closeRef.current()}>✕</button>
        </div>

        <div className="om-body">
          {done ? (
            <div className="om-done">
              <div className="om-seal" aria-hidden="true">✓</div>
              <h2 className="om-q-title" id={titleId}>{t.done(done.name)}</h2>
              <button type="button" className="om-cta" onClick={onClose}>{o.ok}</button>
            </div>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); send() }}>
              <div className="om-fields">
                {favors.length > 0 && (
                  <fieldset className="om-field">
                    <legend>{t.items}</legend>
                    <div className="om-chips fv-chips">
                      {favors.map((x) => {
                        const on = f.items.includes(x.id)
                        return (
                          <label key={x.id} className={on ? 'on' : ''}>
                            <input type="checkbox" checked={on} onChange={() => toggle(x.id)} />
                            {on && <span aria-hidden="true">✓ </span>}{x.name[lang] || x.name.hy}
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                )}
                <div className="fv-row">
                  <div className="om-field">
                    <label htmlFor="fv-qty">{t.qty} <small className="fv-opt">· {t.optional}</small></label>
                    <input
                      id="fv-qty" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={f.quantity}
                      onChange={(e) => set({ quantity: e.target.value.replace(/[^\d]/g, '') })}
                      aria-invalid={qtyBad || undefined}
                    />
                  </div>
                  <div className="om-field">
                    <label htmlFor="fv-date">{t.date} <small className="fv-opt">· {t.optional}</small></label>
                    <DateField id="fv-date" className="fv-date" value={f.eventDate} onChange={(v) => set({ eventDate: v })} accent="#8F1028" ariaLabel={t.date} />
                  </div>
                </div>
                <div className="om-field">
                  <label htmlFor="fv-name">{o.name}</label>
                  <input
                    id="fv-name" autoComplete="given-name" maxLength={120} placeholder={o.namePh} value={f.name}
                    onChange={(e) => set({ name: e.target.value })} onBlur={() => touch('name')}
                    aria-invalid={!!(f.touched.name && errs.name)} aria-describedby={f.touched.name && errs.name ? 'fv-name-err' : undefined}
                  />
                  {f.touched.name && errs.name && <p className="om-err" id="fv-name-err">{o.errName}</p>}
                </div>
                <div className="om-field">
                  <label htmlFor="fv-phone">{o.phone}</label>
                  <input
                    id="fv-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder={o.phonePh} value={f.phone}
                    onChange={(e) => set({ phone: e.target.value })} onBlur={() => touch('phone')}
                    aria-invalid={!!(f.touched.phone && errs.phone)} aria-describedby={f.touched.phone && errs.phone ? 'fv-phone-err' : undefined}
                  />
                  {f.touched.phone && errs.phone && <p className="om-err" id="fv-phone-err">{o.errPhone}</p>}
                </div>
                <fieldset className="om-field">
                  <legend>{o.channel}</legend>
                  <div className="om-chips">
                    {CHANNELS.map((c) => (
                      <label key={c} className={f.channel === c ? 'on' : ''}>
                        <input type="radio" name="fv-channel" value={c} checked={f.channel === c} onChange={() => set({ channel: c })} />
                        {o.channels[c]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="om-consent">
                  <input type="checkbox" checked={f.consent} onChange={(e) => set({ consent: e.target.checked })} />
                  <span>{o.consent[0]}<Link to={to('/privacy')} target="_blank" rel="noopener">{o.consent[1]}</Link>{o.consent[2]}</span>
                </label>
                {/* Honeypot — hidden from people, filled in by bots. */}
                <input className="om-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={(e) => set({ website: e.target.value })} />
              </div>
            </form>
          )}
        </div>

        {!done && (!ordersEnabled || error) && (
          <p className="om-err om-alert" role="alert">
            {!ordersEnabled ? o.ordersOff : <>{error} <button type="button" className="om-retry" onClick={send} disabled={busy}>{o.retry}</button></>}
          </p>
        )}

        {!done && (
          <div className="om-foot fv-foot">
            <button type="button" className="om-next" onClick={send} disabled={!ready || busy} aria-busy={busy}>{busy ? o.sending : t.send}</button>
          </div>
        )}
      </div>
    </div>
  )
}
