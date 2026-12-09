import { Link } from 'react-router-dom'
import './eclipseCard.css'
import { designType } from './designI18n'
import { formatPrice } from './pricing'
import { useLang } from './i18n'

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
  return set.some((v) => v !== low) ? `${FROM[lang] || FROM.hy} ${price}` : price
}

function cardName(design, lang) {
  const n = design.name
  if (!n) return design.code
  return typeof n === 'string' ? n : n[lang] || n.hy || design.code
}

function Phone({ src, className }) {
  return (
    <span className={`ec-phone ${className}`} aria-hidden="true">
      <span className="ec-island" />
      <span className="ec-screen"><img src={src} alt="" loading="lazy" decoding="async" /></span>
    </span>
  )
}

// «Խավարում» catalog card for the public /invitations web catalog: the
// whole card is one link to the design's page, with no box of its own.
// The dashboard's design picker keeps DesignCard (it needs the option
// picker); this card is only for the public catalog.
export default function EclipseCard({ design, href }) {
  const { lang } = useLang()
  const name = cardName(design, lang)
  const type = designType(design, lang)
  const back = design.image2
  const body = (
    <>
      <span className="ec-stage">
        <span className="ec-disc" />
        <span className="ec-ring" />
        {back && <Phone src={back} className="ec-back" />}
        <Phone src={design.image} className="ec-front" />
      </span>
      <span className="ec-meta">
        <span className="ec-text">
          <span className="ec-cat">{type}</span>
          <span className="ec-name">{name}</span>
          <span className="ec-price">{href ? cardPrice(design.pricing, lang) : SOON[lang]}</span>
        </span>
        {href && <span className="ec-arrow" aria-hidden="true">→</span>}
      </span>
    </>
  )
  const cls = `ec-card${back ? ' has-back' : ''}`
  const style = { '--tint': design.tint || DEFAULT_TINT }
  return href ? (
    <Link className={cls} style={style} to={href} aria-label={`${name}, ${type}`}>{body}</Link>
  ) : (
    <div className={`${cls} is-soon`} style={style}>{body}</div>
  )
}
