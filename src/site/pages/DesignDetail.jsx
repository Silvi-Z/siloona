import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { findDesign } from '../designCatalog'
import { CATEGORY_LABELS_I18N, designTitle } from '../designI18n'
import { DesignThumb } from '../DesignCard'
import PriceOptions from '../PriceOptions'
import { addonsFor, moodsOf, MOOD_LABELS, similarDesigns } from '../designFacts'
import { defaultsFor, invitationLang, invitationLangs } from '../invitationDefaults'
import { LANG_NAMES_IN, formatAmount, useLang, useText } from '../i18n'
import LivePreview from '../../dashboard/components/LivePreview'
import OrderModal from '../order/OrderModal'
import '../catalog.css'
import '../designDetail.css'

const TEXT = {
  hy: {
    back: 'Բոլոր հրավիրատոմսերը', notFound: 'Այս դիզայնը չի գտնվել։',
    lead: 'Սա ցուցադրական հրավեր է օրինակ անուններով։ Անունները, ամսաթիվը, վայրերը, տեքստերը և լուսանկարները փոխարինվում են Ձերով, իսկ դիզայնը մնում է նույնը։',
    live: 'Կենդանի դեմո', liveHint: 'Թերթեք հրավերը հենց այստեղ՝ ինչպես հյուրը կտեսնի հեռախոսում։',
    full: 'Բացել ամբողջ էկրանով', choose: 'Պատվիրել', option: 'Ինչպես պատրաստել',
    langs: 'Հրավերի լեզուները', mood: 'Ոճը', included: 'Ներառված է', free: 'անվճար',
    addons: 'Կարելի է ավելացնել', addonsHint: 'Հավելումներն ընտրվում են պատվիրելիս։',
    how: 'Ինչպես է աշխատում', steps: ['Ընտրում եք տարբերակը՝ ինքնուրույն խմբագրում կամ պատվեր։', 'Լրացնում եք անունները, ամսաթիվը, վայրերը և լուսանկարները։', 'Ստանում եք հրավերի հղումը և ուղարկում հյուրերին։'],
    similar: 'Նման դիզայններ', open: 'Դիտել',
  },
  ru: {
    back: 'Все приглашения', notFound: 'Этот дизайн не найден.',
    lead: 'Это демонстрационное приглашение с примерными именами. Имена, дата, места, тексты и фотографии заменяются Вашими, а дизайн остаётся тем же.',
    live: 'Живое демо', liveHint: 'Пролистайте приглашение прямо здесь — так его увидит гость на телефоне.',
    full: 'Открыть на весь экран', choose: 'Заказать', option: 'Как подготовить',
    langs: 'Языки приглашения', mood: 'Стиль', included: 'Включено', free: 'бесплатно',
    addons: 'Можно добавить', addonsHint: 'Дополнения выбираются при заказе.',
    how: 'Как это работает', steps: ['Выбираете вариант: самостоятельно или под ключ.', 'Заполняете имена, дату, места и фотографии.', 'Получаете ссылку на приглашение и отправляете гостям.'],
    similar: 'Похожие дизайны', open: 'Смотреть',
  },
  en: {
    back: 'All invitations', notFound: 'This design was not found.',
    lead: 'This is a demo invitation with sample names. The names, date, places, texts and photos become yours; the design stays the same.',
    live: 'Live demo', liveHint: 'Scroll the invitation right here — exactly as a guest will see it on their phone.',
    full: 'Open full screen', choose: 'Order', option: 'How it’s made',
    langs: 'Invitation languages', mood: 'Style', included: 'Included', free: 'free',
    addons: 'You can add', addonsHint: 'Add-ons are chosen when you order.',
    how: 'How it works', steps: ['Pick an option: do it yourself, or done for you.', 'Fill in the names, date, places and photos.', 'Get the invitation link and send it to your guests.'],
    similar: 'Similar designs', open: 'View',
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
  const slug = design.previewSlug
  const langs = slug ? invitationLangs(slug) : ['hy']
  const addons = addonsFor(design.id)
  const included = addons.filter((a) => a.included)
  const extras = addons.filter((a) => !a.included && (!a.options || a.options.includes(opt)))
  const moods = moodsOf(design.id)
  const similar = similarDesigns(design)

  return (
    <div className="dd">
      <section className="dd-hero">
        <div className="wrap dd-grid">
          <div className="dd-stage">
            <div className="dd-phone" aria-label={t.live}>
              <div className="dd-phone-screen" ref={screen}>
                {slug ? (
                  <LivePreview slug={slug} content={defaultsFor(slug, invitationLang(slug, lang))} title={`${t.live}: ${title}`} variant="full" />
                ) : (
                  <div className="sil-catalog"><DesignThumb design={design} /></div>
                )}
              </div>
            </div>
            <p className="dd-live-hint">{t.liveHint}</p>
          </div>

          <div className="dd-info">
            <Link className="dd-back" to={to('/invitations')}>← {t.back}</Link>
            <p className="eyebrow">{CATEGORY_LABELS_I18N[lang][design.category]} · {design.code}</p>
            <h1>{title}</h1>
            <p className="dd-lead">{t.lead}</p>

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
              {moods.length > 0 && <div><dt>{t.mood}</dt><dd>{moods.map((m) => MOOD_LABELS[lang][m]).join(' · ')}</dd></div>}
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
            <div className="sil-catalog dd-similar-grid">
              {similar.map((d) => (
                <Link key={d.id} className="dd-similar-card" to={to(`/invitations/design/${d.id}`)}>
                  <DesignThumb design={d} />
                  <span className="dd-similar-title">{designTitle(d, lang)}</span>
                  <span className="dd-similar-open">{t.open} →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
