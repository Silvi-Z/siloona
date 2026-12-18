import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EclipseCard from './EclipseCard'
import { WEB_DESIGNS } from './designCatalog'
import { newestFirst } from './designDates'
import { useLang, useText } from './i18n'
import OrderModal from './order/OrderModal'
import { isNewYearDesign } from './newYear'

const TEXT = {
  hy: { empty: 'Այս կատեգորիայում դիզայներ դեռ չկան։', order: 'Պատվիրել', prev: 'Նախորդ', next: 'Հաջորդ', pages: 'Էջեր', page: (n) => `Էջ ${n}` },
  ru: { empty: 'В этой категории пока нет дизайнов.', order: 'Заказать', prev: 'Назад', next: 'Далее', pages: 'Страницы', page: (n) => `Страница ${n}` },
  en: { empty: 'There are no designs in this category yet.', order: 'Order', prev: 'Previous', next: 'Next', pages: 'Pages', page: (n) => `Page ${n}` },
}

// 12 designs a page: whole rows both in 3 columns (desktop) and in 2
// (phones), so a full page never ends with a half-empty row. The page is in
// the address (?page=2), so coming back from a design's preview lands on
// the same page; a new category starts again at the first
// (pages/Invitations.jsx).
const PER_PAGE = 12

// Designs themselves live in designCatalog.js (shared with the dashboard's
// design picker) — add new ones there, not here. A card opens the design
// full screen (its live preview; the design's own page when it has none);
// «Պատվիրել» under it opens the order dialog right here, the same one as
// on the design's page.

// Each design's languages, as on its page (invitationDefaults.js). That
// module reads every demo's content, so it loads after the catalog shows.
let langsOf = null
export default function WebCatalog({ category = 'all' }) {
  const { to } = useLang()
  const t = useText(TEXT)
  const visible = newestFirst(category === 'all' ? WEB_DESIGNS
    : WEB_DESIGNS.filter((d) => (category === 'newyear' ? isNewYearDesign(d) : d.category === category)))
  // the design being ordered; it stays mounted after closing, so the dialog
  // can close smoothly and keeps what was already filled in
  const [order, setOrder] = useState({ design: null, open: false })
  const [params, setParams] = useSearchParams()
  const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE))
  const page = Math.min(pages, Math.max(1, parseInt(params.get('page'), 10) || 1))
  const shown = visible.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const top = useRef(null)
  const goTo = (n) => {
    const next = new URLSearchParams(params)
    if (n > 1) next.set('page', String(n)); else next.delete('page')
    setParams(next)
    // the new page starts at its top
    const el = top.current
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' })
  }
  const [, setLangsReady] = useState(!!langsOf)
  useEffect(() => {
    if (langsOf) return undefined
    let alive = true
    import('./invitationDefaults').then((m) => { langsOf = m.invitationLangs; if (alive) setLangsReady(true) }).catch(() => {})
    return () => { alive = false }
  }, [])

  return (
    <>
      {visible.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>{t.empty}</p>
      ) : (
        <div className="ec-grid" ref={top}>
          {shown.map((d, i) => (
            <EclipseCard
              key={d.id}
              design={d}
              eager={i < 2}
              href={d.available ? to(d.previewRoute || `/invitations/design/${d.id}`) : undefined}
              soon={!d.available}
              langs={langsOf && d.previewSlug ? langsOf(d.previewSlug) : undefined}
              actions={d.available ? (
                <button type="button" className="btn btn-ghost ec-order" onClick={() => setOrder({ design: d, open: true })}>{t.order}</button>
              ) : undefined}
            />
          ))}
        </div>
      )}
      {pages > 1 && (
        <nav className="cat-pager" aria-label={t.pages}>
          <button type="button" className="cat-pager-step" disabled={page === 1} onClick={() => goTo(page - 1)}>← {t.prev}</button>
          <span className="cat-pager-nums">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className={n === page ? 'on' : ''} aria-current={n === page ? 'page' : undefined} aria-label={t.page(n)} onClick={() => goTo(n)}>{n}</button>
            ))}
          </span>
          <button type="button" className="cat-pager-step" disabled={page === pages} onClick={() => goTo(page + 1)}>{t.next} →</button>
        </nav>
      )}
      {order.design && (
        <OrderModal
          key={order.design.id}
          design={order.design}
          open={order.open}
          onClose={() => setOrder((o) => ({ ...o, open: false }))}
        />
      )}
    </>
  )
}
