import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { designType } from '../designI18n'
import { assistedOption, formatPrice } from '../pricing'
import { ASSISTED_EXTRA } from '../prices'
import { addonName } from '../addons'
import { useLang, useText } from '../i18n'
import {
  PRINT_INTEREST, CHANNELS, addonLinePrice, canContinue, chosenAddons, contactErrors, defaultLanguages,
  languageChoices, orderTotal, questionGroups, stepsFor, toggleLanguage,
} from './orderFlow'
import { orderError, useOrderRequest } from './useOrderRequest'
import { ORDER_TEXT } from './orderText'
import './orderModal.css'

// The order, as a dialog on the design's page (replaces /checkout/:id for
// web and card designs): the price, with «Լրացրեք մեր փոխարեն» as a box →
// the add-ons as yes/no questions → how to contact the customer → done. Nothing is paid here:
// the request is sent, Siloona gets in touch as soon as possible.
//
// Answers live in memory per design until the page is reloaded (never in
// localStorage), so closing and reopening the dialog keeps them.
const memory = new Map()
const fresh = (option) => ({
  step: 0, option: option || 'diy', wantAddons: null, answers: {}, languages: null,
  name: '', phone: '', channel: '', consent: false, website: '', touched: {},
})

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select,textarea,summary,[tabindex]:not([tabindex="-1"])'

export default function OrderModal({ design, open, initialOption, onClose }) {
  const { lang, to } = useLang()
  const t = useText(ORDER_TEXT)
  const titleId = useId()
  const [s, setS] = useState(() => memory.get(design.id) || fresh(initialOption))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [bump, setBump] = useState(false)
  const box = useRef(null)
  const body = useRef(null)
  // the customer's edits from the site's editor go with the request
  const { draft, ordersEnabled, mainLang, send: sendRequest } = useOrderRequest(design, open)
  const update = (patch) => setS((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }))

  useEffect(() => { memory.set(design.id, s) }, [design.id, s])

  // A preselected option (old /checkout?option=assisted links) ticks the
  // «Լրացրեք մեր փոխարեն» box when the dialog opens.
  useEffect(() => {
    if (open && initialOption) update({ option: initialOption })
  }, [open, initialOption]) // eslint-disable-line react-hooks/exhaustive-deps

  // Page behind: no scrolling while open; Esc closes; Tab stays inside.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const first = box.current?.querySelector('.om-x')
    first?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current() }
      if (e.key !== 'Tab' || !box.current) return
      const els = [...box.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!els.length) return
      const a = els[0]; const z = els[els.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
      else if (!box.current.contains(document.activeElement)) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey) }
  }, [open, done]) // eslint-disable-line react-hooks/exhaustive-deps

  const steps = stepsFor(design.id, s.option || 'diy', s.wantAddons)
  const step = done ? 'done' : steps[Math.min(s.step, steps.length - 1)]
  const groups = useMemo(() => questionGroups(design.id, s.option || 'diy'), [design.id, s.option])
  const languages = s.languages || defaultLanguages(mainLang)
  const total = s.option ? orderTotal(design, s.option, s.answers, languages) : null
  const chosen = s.option ? chosenAddons(design.id, s.option, s.answers) : []

  // the total turns burgundy for a moment whenever it changes
  const firstTotal = useRef(true)
  useEffect(() => {
    if (firstTotal.current) { firstTotal.current = false; return undefined }
    setBump(true)
    const id = setTimeout(() => setBump(false), 500)
    return () => clearTimeout(id)
  }, [total])

  // a new step starts at its top
  useEffect(() => { body.current?.scrollTo?.(0, 0) }, [step])

  function close() {
    if (busy) return
    if (done) { memory.delete(design.id); setS(fresh()); setDone(null); setError('') }
    onClose?.()
  }
  const closeRef = useRef(close)
  closeRef.current = close

  const go = (d) => { setError(''); update((x) => ({ step: Math.max(0, Math.min(steps.length - 1, x.step + d)) })) }
  // «Ավելացնե՞լ հավելումներ»: the answer moves on at once — «Ոչ» to the
  // contact details (any add-ons answered before are dropped), «Այո» to the
  // first add-on question.
  const chooseExtras = (v) => {
    setError('')
    update((x) => ({ wantAddons: v, answers: v ? x.answers : {}, step: x.step + 1 }))
  }
  const answer = (id, v) => update((x) => {
    const patch = { answers: { ...x.answers, [id]: v } }
    if (id === 'extra_language' && v && !x.languages) patch.languages = defaultLanguages(mainLang)
    return patch
  })

  async function send() {
    if (!canContinue('contact', s) || busy) return
    setBusy(true)
    setError('')
    try {
      await sendRequest({ option: s.option, answers: s.answers, languages, contact: s })
      setDone({ name: s.name.trim(), phone: s.phone.trim(), channel: s.channel })
    } catch (e) {
      setError(orderError(e, t, lang))
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  const errs = contactErrors(s)
  const price = (k) => (design.pricing?.[k] == null ? t.priceLater : formatPrice(design.pricing[k], lang))
  const okNext = canContinue(step, s) && !(step === 'contact' && !ordersEnabled)
  const stepIndex = steps.indexOf(step)
  const fill = assistedOption(lang)
  const assisted = s.option === 'assisted'
  // The order so far: the design's price, then the one optional box
  // «Լրացրեք մեր փոխարեն» (option 'assisted'); it comes before the add-ons,
  // which depend on it («Շտապ» is only asked with it).
  const orderBox = (
    <div className="om-order">
      <div className="om-order-row"><span>{t.invitation} · {design.code}</span><b>{price('diy')}</b></div>
      {design.previewRoute && (
        <p className="om-draft">
          {draft ? t.editedNote : t.demoNote}{' '}
          <Link to={to(`${design.previewRoute}?edit=1`)}>{draft ? t.continueEdit : t.editOnSite}</Link>
        </p>
      )}
      <label className={`om-opt om-fill ${assisted ? 'sel' : ''}`}>
        <input type="checkbox" checked={assisted} onChange={(e) => update({ option: e.target.checked ? 'assisted' : 'diy' })} />
        <span className="om-radio" aria-hidden="true" />
        <span className="om-opt-t"><b>{fill.name} · +{formatPrice(ASSISTED_EXTRA, lang)}</b><span>{fill.text}</span></span>
      </label>
    </div>
  )

  return (
    <div className="om-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close() }}>
      <div className="om" ref={box} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="om-head">
          <span className="om-thumb" aria-hidden="true">{design.image ? <img src={design.image} alt="" /> : design.Art ? <span className="om-thumb-art"><design.Art /></span> : null}</span>
          <div>
            <p className="om-title">{design.code}</p>
            <p className="om-sub">{designType(design, lang)} · {design.kind === 'card' ? t.cardKind : t.webKind}</p>
          </div>
          <button type="button" className="om-x" aria-label={t.close} onClick={close}>✕</button>
        </div>

        {step !== 'done' && (
          <>
            <div className="om-progress" aria-hidden="true">{steps.map((x, i) => <i key={x} className={i <= stepIndex ? 'on' : ''} />)}</div>
            <p className="om-step">{t.step(stepIndex + 1, steps.length)}</p>
          </>
        )}

        <div className="om-body" ref={body}>
          {step === 'extras' && (() => {
            const ids = groups.flatMap((g) => g.questions.map((q) => q.id)).filter((id) => id !== PRINT_INTEREST)
            const names = ids.slice(0, 3).map((id) => addonName(id, lang)).join(', ')
            return (
              <>
                {orderBox}
                <h2 className="om-q-title" id={titleId}>{t.extrasTitle}</h2>
                <p className="om-hint">{t.extrasHint}</p>
                <div className="om-opts" role="group" aria-labelledby={titleId}>
                  {[[false, t.extrasNo.name, t.extrasNo.text], [true, t.extrasYes.name, t.extrasYes.text(names, Math.max(0, ids.length - 3))]].map(([v, name, text]) => (
                    <button key={String(v)} type="button" className={`om-opt om-opt-btn ${s.wantAddons === v ? 'sel' : ''}`} aria-pressed={s.wantAddons === v} onClick={() => chooseExtras(v)}>
                      <span className="om-radio" aria-hidden="true" />
                      <span className="om-opt-t"><b>{name}</b><span>{text}</span></span>
                      <span className="om-go" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </>
            )
          })()}

          {groups.map((g) => step === g.id && (
            <div key={g.id}>
              {t.groups[g.id].title && <h2 className="om-q-title" id={titleId}>{t.groups[g.id].title}</h2>}
              {t.groups[g.id].hint ? <p className="om-hint">{t.groups[g.id].hint}</p> : <div className="om-gap" />}
              <div className="om-qs">
                {g.questions.map((q) => {
                  const a = s.answers[q.id]
                  const [qq, dd] = t.q[q.id] || [addonName(q.id, lang), '']
                  const qid = `om-q-${q.id}`
                  return (
                    <div className="om-q" key={q.id}>
                      <div className="om-q-row">
                        <div className="om-q-text">
                          <b id={qid}>{qq}</b>
                          {dd && <p>{dd}</p>}
                          {q.price > 0 && <p className="om-price-tag">+{formatPrice(q.price, lang)}{q.id === 'extra_language' ? ` ${t.perLang}` : ''}</p>}
                        </div>
                        <div className="om-yn" role="group" aria-labelledby={qid}>
                          <button type="button" className={`yes ${a === true ? 'on' : ''}`} aria-pressed={a === true} onClick={() => answer(q.id, true)}>{t.yes}</button>
                          <button type="button" className={`no ${a === false ? 'on' : ''}`} aria-pressed={a === false} onClick={() => answer(q.id, false)}>{t.no}</button>
                        </div>
                      </div>
                      {q.id === 'extra_language' && a === true && (
                        <div className="om-sub-choice" role="group" aria-labelledby={qid}>
                          {languageChoices(mainLang).map((l) => {
                            const on = languages.includes(l)
                            return (
                              <button key={l} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => update({ languages: toggleLanguage(languages, l) })}>
                                {on && <span aria-hidden="true">✓ </span>}{t.langs[l]}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {step === 'contact' && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); send() }}>
              {!steps.includes('extras') && orderBox}
              <h2 className="om-q-title" id={titleId}>{t.cTitle}</h2>
              <p className="om-hint">{t.cHint}</p>
              <div className="om-fields">
                <div className="om-field">
                  <label htmlFor="om-name">{t.name}</label>
                  <input
                    id="om-name" autoComplete="given-name" maxLength={120} placeholder={t.namePh} value={s.name}
                    onChange={(e) => update({ name: e.target.value })} onBlur={() => update((x) => ({ touched: { ...x.touched, name: true } }))}
                    aria-invalid={!!(s.touched.name && errs.name)} aria-describedby={s.touched.name && errs.name ? 'om-name-err' : undefined}
                  />
                  {s.touched.name && errs.name && <p className="om-err" id="om-name-err">{t.errName}</p>}
                </div>
                <div className="om-field">
                  <label htmlFor="om-phone">{t.phone}</label>
                  <input
                    id="om-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder={t.phonePh} value={s.phone}
                    onChange={(e) => update({ phone: e.target.value })} onBlur={() => update((x) => ({ touched: { ...x.touched, phone: true } }))}
                    aria-invalid={!!(s.touched.phone && errs.phone)} aria-describedby={s.touched.phone && errs.phone ? 'om-phone-err' : undefined}
                  />
                  {s.touched.phone && errs.phone && <p className="om-err" id="om-phone-err">{t.errPhone}</p>}
                </div>
                <fieldset className="om-field">
                  <legend>{t.channel}</legend>
                  <div className="om-chips">
                    {CHANNELS.map((c) => (
                      <label key={c} className={s.channel === c ? 'on' : ''}>
                        <input type="radio" name="om-channel" value={c} checked={s.channel === c} onChange={() => update({ channel: c })} />
                        {t.channels[c]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="om-consent">
                  <input type="checkbox" checked={s.consent} onChange={(e) => update({ consent: e.target.checked })} />
                  <span>{t.consent[0]}<Link to={to('/privacy')} target="_blank" rel="noopener">{t.consent[1]}</Link>{t.consent[2]}</span>
                </label>
                {/* Honeypot — hidden from people, filled in by bots. */}
                <input className="om-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={s.website} onChange={(e) => update({ website: e.target.value })} />
              </div>

              <details className="om-summary">
                <summary>{t.summary(chosen.length)}<span>{formatPrice(total, lang)}</span></summary>
                <div className="row"><span>{t.invitation}</span><span>{price('diy')}</span></div>
                {assisted && <div className="row"><span>{fill.name}</span><span>+{formatPrice(ASSISTED_EXTRA, lang)}</span></div>}
                {chosen.map((id) => (
                  <div className="row" key={id}>
                    <span>{addonName(id, lang)}{id === 'extra_language' ? ` (${languages.map((l) => t.langs[l]).join(', ')})` : ''}</span>
                    <span>+{formatPrice(addonLinePrice(id, languages), lang)}</span>
                  </div>
                ))}
                {s.answers[PRINT_INTEREST] === true && <div className="row"><span>{t.printRow}</span><span>—</span></div>}
              </details>

            </form>
          )}

          {step === 'done' && (
            <div className="om-done">
              <div className="om-seal" aria-hidden="true">✓</div>
              <h2 className="om-q-title" id={titleId}>{t.doneTitle(done.name)}</h2>
              <p className="om-hint">{t.doneText(t.channels[done.channel], done.phone, done.channel === 'call')}</p>
              <button type="button" className="om-cta" onClick={close}>{t.ok}</button>
            </div>
          )}
        </div>

        {/* above the sticky foot, so it's seen without scrolling */}
        {step === 'contact' && (!ordersEnabled || error) && (
          <p className="om-err om-alert" role="alert">
            {!ordersEnabled ? t.ordersOff : <>{error} <button type="button" className="om-retry" onClick={send} disabled={busy}>{t.retry}</button></>}
          </p>
        )}

        {step !== 'done' && (
          <div className="om-foot">
            <div className="om-total">{t.total}<b className={bump ? 'bump' : ''} aria-live="polite">{total == null ? '—' : formatPrice(total, lang)}</b></div>
            <button type="button" className={`om-back ${stepIndex === 0 ? 'hide' : ''}`} onClick={() => go(-1)} disabled={busy || stepIndex === 0}>{t.back}</button>
            {step === 'contact' ? (
              <button type="button" className="om-next" onClick={send} disabled={!okNext || busy} aria-busy={busy}>{busy ? t.sending : t.send}</button>
            ) : (
              <button type="button" className="om-next" onClick={() => go(1)} disabled={!okNext}>{t.next}</button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
