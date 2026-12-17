import { Link } from 'react-router-dom'
import './eclipseCard.css'
import { designName, designType } from './designI18n'
import { formatPrice } from './pricing'
import { LANG_LABELS, useLang } from './i18n'

const FROM = { hy: 'սկսած', ru: 'от', en: 'from' }
const SOON = { hy: 'Շուտով', ru: 'Скоро', en: 'Coming soon' }
const DEFAULT_TINT = '#EDE4D6'

// The card's one price: the lowest of the design's priced options, as
// "from X" when it has more than one price, the bare price when only one
// option is priced, and "price to be confirmed" when none is. Reads the
// same prices.js figures as the checkout; never computes a new price.
export function cardPrice(pricing, lang) {
  const set = Object.values(pricing || {}).filter((v) => v != null)
  if (!set.length) return formatPrice(null, lang)
  const low = Math.min(...set)
  const price = formatPrice(low, lang)
  return set.some((v) => v !== low) ? ` ${price}` : price
}

export function cardName(design, lang) {
  const n = design.name
  if (!n) return designName(design)
  return typeof n === 'string' ? n : n[lang] || n.hy || designName(design)
}

function Phone({ src, className, eager }) {
  return (
    <span className={`ec-phone ${className}`} aria-hidden="true">
      <span className="ec-island" />
      <span className="ec-screen">{src && <img src={src} alt="" {...(eager ? { fetchpriority: 'high' } : { loading: 'lazy' })} decoding="async" />}</span>
    </span>
  )
}

// The eclipse picture: tinted disc + thin ring behind the design — a phone
// for web invitations (a second phone fans out on hover when there is a
// second screenshot), the printed sheet itself for card invitations.
function Stage({ design, eager }) {
  if (design.kind === 'card') {
    return (
      <span className="ec-stage">
        <span className="ec-disc" />
        <span className="ec-ring" />
        <span className="ec-paper" aria-hidden="true"><design.Art /></span>
      </span>
    )
  }
  return (
    <span className="ec-stage">
      <span className="ec-disc" />
      <span className="ec-ring" />
      {design.image2 && <Phone src={design.image2} className="ec-back" />}
      <Phone src={design.image} className="ec-front" eager={eager} />
    </span>
  )
}

// «Խավարում» — the one invitation card used everywhere a design is shown
// as a card: the public catalogs, the home page, «similar designs» and the
// dashboard's design picker.
//   href      the whole card links there (no href: not a link)
//   actions   a button row under the card (dashboard, printed cards); the
//             picture and text then stay the link, the buttons sit outside it
//   badge     a small label over the picture (e.g. «✓ Ձեր հրավերը»)
//   soon      show «coming soon» instead of the price
//   note      any other text in place of the price (e.g. «Վճարված»)
//   eager     on screen at once (the catalogue's first cards): load the picture first
//   langs     the design's languages (['hy', 'ru', 'en']), shown small
export default function EclipseCard({ design, href, actions, badge, soon = false, note, langs, eager = false, className = '' }) {
  const { lang } = useLang()
  const name = cardName(design, lang)
  const type = designType(design, lang)
  const hasBack = design.kind !== 'card' && design.image2
  const body = (
    <>
      <Stage design={design} eager={eager} />
      {badge && <span className="ec-badge">{badge}</span>}
      <span className="ec-meta">
        <span className="ec-text">
          <span className="ec-cat">{type}</span>
          <span className="ec-name">{name}</span>
          {design.code && <span className="ec-code">{design.code}</span>}
          {langs?.length > 0 && <span className="ec-langs">{langs.map((l) => LANG_LABELS[l]).join(' · ')}</span>}
          <span className="ec-price">{note || (soon ? SOON[lang] : cardPrice(design.pricing, lang))}</span>
        </span>
        {href && <span className="ec-arrow" aria-hidden="true">→</span>}
      </span>
    </>
  )
  const cls = ['ec-card', hasBack && 'has-back', soon && 'is-soon', className].filter(Boolean).join(' ')
  const style = { '--tint': design.tint || DEFAULT_TINT }
  const label = `${name}, ${design.code ? `${design.code}, ` : ''}${type}`
  const face = href
    ? <Link className={actions ? 'ec-face' : cls} style={actions ? undefined : style} to={href} aria-label={label}>{body}</Link>
    : <div className={actions ? 'ec-face' : cls} style={actions ? undefined : style}>{body}</div>
  if (!actions) return face
  return (
    <article className={`${cls} has-actions`} style={style}>
      {face}
      <div className="ec-actions">{actions}</div>
    </article>
  )
}
