import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { findDesign } from '../designCatalog'
import { CATEGORY_LABELS_I18N, designName, designTitle, designType } from '../designI18n'
import { DesignThumb } from '../DesignCard'
import EclipseCard from '../EclipseCard'
import PriceOptions from '../PriceOptions'
import { addonsFor, moodsOf, similarDesigns } from '../designFacts'
import { defaultsFor, invitationLang, invitationLangs } from '../invitationDefaults'
import { loadOverride } from '../invitations/shared/storage'
import { deepMerge } from '../invitations/shared/pathUtils'
import { LANG_NAMES_IN, formatAmount, useLang, useText } from '../i18n'
import LivePreview from '../../dashboard/components/LivePreview'
import OrderModal from '../order/OrderModal'
import '../catalog.css'
import '../designDetail.css'
import useSeo from '../useSeo'

const TEXT = {
  hy: {
    back: 'Բոլոր հրավիրատոմսերը', notFound: 'Այս դիզայնը չի գտնվել։',
    live: 'Կենդանի դեմո', liveHint: 'Թերթեք հրավերը հենց այստեղ՝ ինչպես հյուրը կտեսնի հեռախոսում։',
    full: 'Բացել ամբողջ էկրանով', zoom: 'Մեծացնել', digital: 'թվային հրավեր', choose: 'Պատվիրել', option: 'Ինչպես պատրաստել',
    langs: 'Հրավերի լեզուները', included: 'Ներառված է', free: 'անվճար',
    addons: 'Կարելի է ավելացնել', addonsHint: 'Հավելումներն ընտրվում են պատվիրելիս։',
    how: 'Ինչպես է աշխատում', steps: ['Ընտրում եք տարբերակը՝ «Լրացնում եմ ինքս» կամ «Պատրաստում է Siloona-ն»։', 'Լրացնում եք անունները, ամսաթիվը, վայրերը և լուսանկարները։', 'Ստանում եք հրավերի հղումը և ուղարկում հյուրերին։'],
    similar: 'Նման դիզայններ',
  },
  ru: {
    back: 'Все приглашения', notFound: 'Этот дизайн не найден.',
    live: 'Живое демо', liveHint: 'Пролистайте приглашение прямо здесь — так его увидит гость на телефоне.',
    full: 'Открыть на весь экран', zoom: 'Увеличить', digital: 'цифровое приглашение', choose: 'Заказать', option: 'Как подготовить',
    langs: 'Языки приглашения', included: 'Включено', free: 'бесплатно',
    addons: 'Можно добавить', addonsHint: 'Дополнения выбираются при заказе.',
    how: 'Как это работает', steps: ['Выбираете вариант: «Заполню сам(а)» или «Подготовит Siloona».', 'Заполняете имена, дату, места и фотографии.', 'Получаете ссылку на приглашение и отправляете гостям.'],
    similar: 'Похожие дизайны',
  },
  en: {
    back: 'All invitations', notFound: 'This design was not found.',
    live: 'Live demo', liveHint: 'Scroll the invitation right here — exactly as a guest will see it on their phone.',
    full: 'Open full screen', zoom: 'Enlarge', digital: 'digital invitation', choose: 'Order', option: 'How it’s made',
    langs: 'Invitation languages', included: 'Included', free: 'free',
    addons: 'You can add', addonsHint: 'Add-ons are chosen when you order.',
    how: 'How it works', steps: ['Pick an option: “I’ll fill it in myself” or “Siloona prepares it”.', 'Fill in the names, date, places and photos.', 'Get the invitation link and send it to your guests.'],
    similar: 'Similar designs',
  },
}

// The design's own page: a live, scrollable demo in a phone, what can be
// changed and added, the price, and the way to order. Between the catalog
// card (too small to judge a design) and the full-screen preview (no
// information about ordering).
export default function DesignDetail() {
  const { id } = useParams()
  const { lang, to } = useLang()
  const t = useText(TEXT)
  const design = findDesign(id)
  // «Rouge · Հարսանիք · թվային հրավեր — Siloona»
  useSeo(design ? `${designName(design)} · ${designType(design, lang)} · ${t.digital} — Siloona` : null)
  const [opt, setOpt] = useState('diy')
  // The order dialog. It opens from «Պատվիրել», or straight away when the
  // page is reached from an old /checkout link (?order=1&option=…).
  const [params, setParams] = useSearchParams()
  const [ordering, setOrdering] = useState(false)
  const [preset, setPreset] = useState(null)
  const optTouched = useRef(false)
  const orderBtn = useRef(null)
  useEffect(() => {
    if (params.get('order') !== '1') return
    const o = params.get('option')
    setPreset(o === 'diy' || o === 'assisted' ? o : null)
    setOrdering(true)
    const next = new URLSearchParams(params)
    next.delete('order'); next.delete('option')
    setParams(next, { replace: true })
  }, [params, setParams])
  const screen = useRef(null)
  const navigate = useNavigate()
  const previewHref = design?.previewRoute ? to(design.previewRoute) : null
  // A tap on the phone opens the full-screen preview. The demo is a
  // same-origin iframe: a press that moves more than 10px (a swipe, a
  // scroll) is not a tap, so scrolling the demo keeps working.
  useEffect(() => {
    const frame = screen.current?.querySelector('iframe')
    if (!frame || !previewHref) return undefined
    let doc = null
    let start = null
    let moved = false
    const down = (e) => { start = [e.clientX, e.clientY]; moved = false }
    const move = (e) => { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) moved = true }
    const scrolled = () => { if (start) moved = true }
    const click = (e) => {
      const tap = start && !moved
      start = null
      if (!tap) return
      e.preventDefault(); e.stopPropagation()
      navigate(previewHref)
    }
    const detach = () => {
      if (!doc) return
      doc.removeEventListener('pointerdown', down, true); doc.removeEventListener('pointermove', move, true)
      doc.removeEventListener('scroll', scrolled, true); doc.removeEventListener('click', click, true)
      doc = null
    }
    const attach = () => {
      detach()
      try { doc = frame.contentDocument } catch { doc = null }
      if (!doc) return
      doc.addEventListener('pointerdown', down, true); doc.addEventListener('pointermove', move, true)
      doc.addEventListener('scroll', scrolled, true); doc.addEventListener('click', click, true)
    }
    frame.addEventListener('load', attach)
    if (frame.contentDocument?.readyState === 'complete' && frame.contentWindow?.location.href !== 'about:blank') attach()
    return () => { frame.removeEventListener('load', attach); detach() }
  }, [id, previewHref, navigate])
  // the invitation runs at a real phone width (390px), scaled to the frame
  useEffect(() => {
    const el = screen.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => el.style.setProperty('--dd-scale', String(el.clientWidth / 390)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [id])

  if (!design || design.kind !== 'web' || design.available === false) {
    return (
      <section className="block dd-missing"><div className="wrap">
        <p>{t.notFound}</p>
        <Link className="link-arrow" to={to('/invitations')}>← {t.back}</Link>
      </div></section>
    )
  }

  const title = designTitle(design, lang)
  const name = designName(design)
  const slug = design.previewSlug
  const langs = slug ? invitationLangs(slug) : ['hy']
  const addons = addonsFor(design.id)
  const included = addons.filter((a) => a.included)
  const extras = addons.filter((a) => !a.included && (!a.options || a.options.includes(opt)))
  const moods = moodsOf(design.id)
  const similar = similarDesigns(design)

  return (
    <main className="dd">
      <section className="dd-hero">
        <div className="wrap dd-grid">
          <div className="dd-stage">
            {/* on a phone the invitation comes first, so the way back sits over it */}
            <Link className="dd-back dd-back-m" to={to('/invitations')}>← {t.back}</Link>
            <div className="dd-phone" aria-label={t.live}>
              <div className="dd-phone-screen" ref={screen}>
                {slug ? (
                  // the demo with this visitor's own edits on the preview (a colour, names…), as they'll order it
                  <LivePreview slug={slug} content={deepMerge(defaultsFor(slug, invitationLang(slug, lang)), loadOverride(slug, invitationLang(slug, lang)))} title={`${t.live}: ${title}`} variant="full" />
                ) : (
                  <div className="sil-catalog"><DesignThumb design={design} /></div>
                )}
              </div>
              {previewHref && (
                <Link className="dd-zoom" to={previewHref} aria-label={t.zoom} title={t.zoom}>
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" />
                  </svg>
                </Link>
              )}
            </div>
            <p className="dd-live-hint">{t.liveHint}</p>
          </div>

          <div className="dd-info">
            <Link className="dd-back dd-back-d" to={to('/invitations')}>← {t.back}</Link>
            <p className="eyebrow">{CATEGORY_LABELS_I18N[lang][design.category]}</p>
            <h1>{name}</h1>
            <p className="dd-code">{design.code}</p>

            <div className="dd-order">
              <p className="dd-label">{t.option}</p>
              <div className="sil-catalog dd-prices">
                <PriceOptions pricing={design.pricing} selected={opt} onSelect={(o) => { optTouched.current = true; setOpt(o) }} />
              </div>
              <div className="dd-ctas">
                <button ref={orderBtn} type="button" className="btn btn-primary" onClick={() => { setPreset(optTouched.current ? opt : null); setOrdering(true) }}>{t.choose} <span className="arr" aria-hidden="true">→</span></button>
                {design.previewRoute && <Link className="btn btn-ghost" to={to(design.previewRoute)}>{t.full}</Link>}
              </div>
            </div>

            <dl className="dd-facts">
              <div><dt>{t.langs}</dt><dd>{langs.map((l) => LANG_NAMES_IN[lang][l]).join(' · ')}</dd></div>
              {/* {moods.length > 0 && <div><dt>{t.mood}</dt><dd>{moods.map((m) => MOOD_LABELS[lang][m]).join(' · ')}</dd></div>} */}
              {included.length > 0 && <div><dt>{t.included}</dt><dd>{included.map((a) => a.name[lang] || a.name.hy).join(' · ')}</dd></div>}
            </dl>
          </div>
        </div>
      </section>

      {extras.length > 0 && (
        <section className="dd-addons">
          <div className="wrap">
            <div className="dd-section-head">
              <h2>{t.addons}</h2>
              <p>{t.addonsHint}</p>
            </div>
            <ul className="dd-addon-list">
              {extras.map((a) => (
                <li key={a.id}>
                  <div>
                    <h3>{a.name[lang] || a.name.hy}</h3>
                    <p>{a.text[lang] || a.text.hy}</p>
                  </div>
                  <span className="dd-addon-price">{a.price ? `+${formatAmount(a.price)} ֏` : t.free}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="dd-how">
        <div className="wrap">
          <h2>{t.how}</h2>
          <ol>
            {t.steps.map((s, i) => <li key={i}><span className="dd-step-n">0{i + 1}</span><p>{s}</p></li>)}
          </ol>
        </div>
      </section>

      <OrderModal
        key={design.id}
        design={design}
        open={ordering}
        initialOption={preset}
        onClose={() => { setOrdering(false); orderBtn.current?.focus() }}
      />

      {similar.length > 0 && (
        <section className="dd-similar">
          <div className="wrap">
            <h2>{t.similar}</h2>
            <div className="ec-grid ec-grid-4 dd-similar-grid">
              {similar.map((d) => (
                <EclipseCard key={d.id} design={d} href={to(d.previewRoute || `/invitations/design/${d.id}`)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
