import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang, useText } from '../i18n'
import { assistedOption, formatPrice } from '../pricing'
import { ASSISTED_EXTRA } from '../prices'
import { CHANNELS, contactErrors } from './orderFlow'
import { ORDER_TEXT } from './orderText'
import { orderError, useOrderRequest } from './useOrderRequest'
import './orderSection.css'

const TEXT = {
  hy: {
    kicker: 'Siloona',
    title: 'Ցանկանո՞ւմ եք այս հրավերը Ձեր տոնի համար',
    text: 'Թողեք Ձեր տվյալները՝ վճարել հիմա պետք չէ։ Կկապվենք հնարավորինս շուտ և կճշտենք մանրամասները։',
    errChannel: 'Ընտրեք, որտեղ գրենք։', errConsent: 'Հաստատեք համաձայնությունը։',
  },
  ru: {
    kicker: 'Siloona',
    title: 'Хотите такое приглашение для своего праздника?',
    text: 'Оставьте свои данные — платить сейчас не нужно. Мы свяжемся как можно скорее и уточним детали.',
    errChannel: 'Выберите, куда написать.', errConsent: 'Подтвердите согласие.',
  },
  en: {
    kicker: 'Siloona',
    title: 'Would you like this invitation for your celebration?',
    text: 'Leave your details — no payment now. We’ll get in touch as soon as possible to go over the details.',
    errChannel: 'Choose where we should write.', errConsent: 'Please confirm your consent.',
  },
}

const blank = { option: 'diy', name: '', phone: '', channel: '', consent: false, website: '' }

// The order form under a demo invitation (InvitationPreview): one short
// screen — the price (with the «Լրացրեք մեր փոխարեն» box), name, phone,
// where to write — instead of the
// dialog's steps; add-ons are agreed when Siloona gets in touch. Visitors'
// edits to the demo go with the request, as from the dialog. Siloona's
// look, not the invitation's: it sits after the invitation, on white.
export default function OrderSection({ design }) {
  const { lang, to } = useLang()
  const t = { ...useText(ORDER_TEXT), ...useText(TEXT) }
  const { ordersEnabled, send } = useOrderRequest(design, true)
  const [f, setF] = useState(blank)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const set = (patch) => setF((x) => ({ ...x, ...patch }))

  const errs = contactErrors(f)
  const show = (k) => tried && errs[k]
  const price = (k) => (design.pricing?.[k] == null ? t.priceLater : formatPrice(design.pricing[k], lang))
  const fill = assistedOption(lang)
  const assisted = f.option === 'assisted'

  async function submit(e) {
    e.preventDefault()
    setTried(true)
    if (Object.keys(errs).length || busy || !ordersEnabled) return
    setBusy(true)
    setError('')
    try {
      await send({ option: f.option, contact: f })
      setDone({ name: f.name.trim(), phone: f.phone.trim(), channel: f.channel })
    } catch (err) {
      setError(orderError(err, t, lang))
    } finally {
      setBusy(false)
    }
  }

  function again() {
    setF(blank); setTried(false); setDone(null); setError('')
  }

  return (
    <section className="ord-sec" aria-labelledby="ord-sec-t">
      <div className="ord-sec-in">
        <p className="ord-sec-k">{t.kicker}</p>
        <h2 className="ord-sec-t" id="ord-sec-t">{done ? t.doneTitle(done.name) : t.title}</h2>
        <p className="ord-sec-p" role={done ? 'status' : undefined}>
          {done ? t.doneText(t.channels[done.channel], done.phone, done.channel === 'call') : t.text}
        </p>
        {done && <button type="button" className="os-send os-again" onClick={again}>{t.ok}</button>}
      </div>

      {!done && (
        <form className="os-form" noValidate onSubmit={submit}>
          <div className="os-field">
            <p className="os-price"><span>{t.invitation}</span><b>{price('diy')}</b></p>
            <label className={`os-fill${assisted ? ' on' : ''}`}>
              <input type="checkbox" checked={assisted} onChange={(e) => set({ option: e.target.checked ? 'assisted' : 'diy' })} />
              <span><b>{fill.name} · +{formatPrice(ASSISTED_EXTRA, lang)}</b><small>{fill.text}</small></span>
            </label>
            <p className="os-price os-total"><span>{t.total}</span><b>{price(f.option)}</b></p>
          </div>

          <div className="os-row">
            <div className="os-field">
              <label htmlFor="os-name">{t.name}</label>
              <input
                id="os-name" autoComplete="given-name" maxLength={120} placeholder={t.namePh} value={f.name}
                onChange={(e) => set({ name: e.target.value })} aria-invalid={!!show('name')} aria-describedby={show('name') ? 'os-name-err' : undefined}
              />
              {show('name') && <p className="os-err" id="os-name-err">{t.errName}</p>}
            </div>
            <div className="os-field">
              <label htmlFor="os-phone">{t.phone}</label>
              <input
                id="os-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder={t.phonePh} value={f.phone}
                onChange={(e) => set({ phone: e.target.value })} aria-invalid={!!show('phone')} aria-describedby={show('phone') ? 'os-phone-err' : undefined}
              />
              {show('phone') && <p className="os-err" id="os-phone-err">{t.errPhone}</p>}
            </div>
          </div>

          <fieldset className="os-field">
            <legend>{t.channel}</legend>
            <div className="os-chips">
              {CHANNELS.map((c) => (
                <label key={c} className={f.channel === c ? 'on' : ''}>
                  <input type="radio" name="os-channel" value={c} checked={f.channel === c} onChange={() => set({ channel: c })} />
                  {t.channels[c]}
                </label>
              ))}
            </div>
            {show('channel') && <p className="os-err">{t.errChannel}</p>}
          </fieldset>

          <label className="os-consent">
            <input type="checkbox" checked={f.consent} onChange={(e) => set({ consent: e.target.checked })} />
            <span>{t.consent[0]}<Link to={to('/privacy')} target="_blank" rel="noopener">{t.consent[1]}</Link>{t.consent[2]}</span>
          </label>
          {show('consent') && <p className="os-err">{t.errConsent}</p>}
          {/* Honeypot — hidden from people, filled in by bots. */}
          <input className="os-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={(e) => set({ website: e.target.value })} />

          {(!ordersEnabled || error) && <p className="os-err os-alert" role="alert">{ordersEnabled ? error : t.ordersOff}</p>}
          <button type="submit" className="os-send" disabled={busy || !ordersEnabled} aria-busy={busy}>{busy ? t.sending : t.send}</button>
        </form>
      )}
    </section>
  )
}
