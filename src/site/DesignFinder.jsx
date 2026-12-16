import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DesignThumb } from './DesignCard'
import { CATEGORY_LABELS_I18N, designTitle } from './designI18n'
import { MOOD_IDS, MOOD_LABELS, NEED_IDS, rankDesigns } from './designFacts'
import { addonById } from './addons.js'
import { invitationLangs } from './invitationDefaults'
import { useLang, useText } from './i18n'
import './designFinder.css'

const CATEGORY_IDS = ['wedding', 'birthday', 'baptism', 'genderReveal', 'corporate']

const TEXT = {
  hy: {
    open: 'Օգնե՞լ ընտրել', openHint: '3 հարց, և ցույց կտանք համապատասխան դիզայնները', close: 'Փակել',
    q1: 'Ինչ միջոցառում է', q2: 'Ինչ պետք է անպայման լինի', q2hint: 'կարող եք ընտրել մի քանիսը', q3: 'Ինչ տրամադրություն',
    ru: 'Ռուսերեն տարբերակ', en: 'Անգլերեն տարբերակ', any: 'Ցանկացած',
    results: (n) => `Լավագույն համընկնումները · ${n} դիզայնից`, view: 'Դիտել', none: 'Ընտրեք միջոցառումը՝ արդյունքները տեսնելու համար։',
    lacks: (x) => `Չկա՝ ${x}`, service: (x) => `${x}՝ «Լրացուցիչ լեզու» հավելումով`, moodHit: 'Ձեր ընտրած ոճով',
  },
  ru: {
    open: 'Помочь выбрать?', openHint: '3 вопроса — и мы покажем подходящие дизайны', close: 'Закрыть',
    q1: 'Какое событие', q2: 'Что обязательно нужно', q2hint: 'можно выбрать несколько', q3: 'Какое настроение',
    ru: 'Версия на русском', en: 'Версия на английском', any: 'Любое',
    results: (n) => `Лучшие совпадения · из ${n} дизайнов`, view: 'Смотреть', none: 'Выберите событие, чтобы увидеть результаты.',
    lacks: (x) => `Нет: ${x}`, service: (x) => `${x} — с дополнением «Дополнительный язык»`, moodHit: 'В выбранном стиле',
  },
  en: {
    open: 'Help me choose', openHint: '3 questions and we’ll show you the designs that fit', close: 'Close',
    q1: 'What’s the event', q2: 'What it must have', q2hint: 'pick as many as you like', q3: 'What mood',
    ru: 'A Russian version', en: 'An English version', any: 'Any',
    results: (n) => `Best matches · out of ${n} designs`, view: 'View', none: 'Choose the event to see results.',
    lacks: (x) => `Not included: ${x}`, service: (x) => `${x} — with the “extra language” add-on`, moodHit: 'In the style you chose',
  },
}

function Chip({ on, onClick, children }) {
  return <button type="button" className={`df-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}>{children}</button>
}

// «Help me choose» — a short, inline finder above the catalog: event type,
// must-have features, mood. Ranks with designFacts.rankDesigns (no server,
// no AI cost); every result says why it matched.
export default function DesignFinder({ onCategory }) {
  const { lang, to } = useLang()
  const t = useText(TEXT)
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState(null)
  const [needs, setNeeds] = useState([])
  const [mood, setMood] = useState(null)

  const needLabel = (n) => (n === 'ru' || n === 'en' ? t[n] : addonById(n)?.name[lang] || n)
  const pool = useMemo(() => (category ? rankDesigns({ category, langsOf: invitationLangs }) : []), [category])
  const ranked = useMemo(
    () => (category ? rankDesigns({ category, needs, mood, langsOf: invitationLangs }).slice(0, 4) : []),
    [category, needs, mood],
  )
  const toggleNeed = (n) => setNeeds((xs) => (xs.includes(n) ? xs.filter((x) => x !== n) : [...xs, n]))
  const pickCategory = (c) => { setCategory(c); onCategory?.(c) }

  if (!open) {
    return (
      <div className="df-teaser">
        <button type="button" className="df-open" onClick={() => setOpen(true)} aria-expanded="false">
          <span className="df-open-title">{t.open}</span>
          <span className="df-open-hint">{t.openHint}</span>
          <span className="df-open-arr" aria-hidden="true">→</span>
        </button>
      </div>
    )
  }

  return (
    <section className="df" aria-label={t.open}>
      <div className="df-head">
        <h2>{t.open}</h2>
        <button type="button" className="df-close" onClick={() => setOpen(false)} aria-expanded="true">{t.close}</button>
      </div>

      <div className="df-qs">
        <fieldset className="df-q">
          <legend><span className="df-n">01</span>{t.q1}</legend>
          <div className="df-chips">
            {CATEGORY_IDS.map((c) => <Chip key={c} on={category === c} onClick={() => pickCategory(c)}>{CATEGORY_LABELS_I18N[lang][c]}</Chip>)}
          </div>
        </fieldset>
        <fieldset className="df-q">
          <legend><span className="df-n">02</span>{t.q2} <small>· {t.q2hint}</small></legend>
          <div className="df-chips">
            {NEED_IDS.filter((n) => n !== 'wishes' || category === null || category === 'wedding').map((n) => (
              <Chip key={n} on={needs.includes(n)} onClick={() => toggleNeed(n)}>{needLabel(n)}</Chip>
            ))}
          </div>
        </fieldset>
        <fieldset className="df-q">
          <legend><span className="df-n">03</span>{t.q3}</legend>
          <div className="df-chips">
            <Chip on={mood === null} onClick={() => setMood(null)}>{t.any}</Chip>
            {MOOD_IDS.map((m) => <Chip key={m} on={mood === m} onClick={() => setMood(m)}>{MOOD_LABELS[lang][m]}</Chip>)}
          </div>
        </fieldset>
      </div>

      <div className="df-results" aria-live="polite">
        {!category ? (
          <p className="df-none">{t.none}</p>
        ) : (
          <>
            <p className="df-label">{t.results(pool.length)}</p>
            <ol className="df-list">
              {ranked.map(({ design, met, viaService, missing, moodHit }) => (
                <li key={design.id}>
                  <Link to={to(design.previewRoute || `/invitations/design/${design.id}`)} className="df-item">
                    <span className="sil-catalog df-thumb"><DesignThumb design={design} /></span>
                    <span className="df-item-body">
                      <span className="df-item-title">{designTitle(design, lang)}</span>
                      <span className="df-why">
                        {met.map((n) => <span key={n} className="df-yes">✓ {needLabel(n)}</span>)}
                        {moodHit && <span className="df-yes">✓ {t.moodHit}</span>}
                        {viaService.map((n) => <span key={n} className="df-via">+ {t.service(needLabel(n))}</span>)}
                        {missing.map((n) => <span key={n} className="df-no">{t.lacks(needLabel(n))}</span>)}
                      </span>
                      <span className="df-view">{t.view} →</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  )
}
