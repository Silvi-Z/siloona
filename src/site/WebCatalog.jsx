import { useEffect, useState } from 'react'
import EclipseCard from './EclipseCard'
import { WEB_DESIGNS } from './designCatalog'
import { newestFirst } from './designDates'
import { useLang, useText } from './i18n'
import OrderModal from './order/OrderModal'
import { isNewYearDesign } from './newYear'

const TEXT = {
  hy: { empty: 'Այս կատեգորիայում դիզայներ դեռ չկան։', order: 'Պատվիրել' },
  ru: { empty: 'В этой категории пока нет дизайнов.', order: 'Заказать' },
  en: { empty: 'There are no designs in this category yet.', order: 'Order' },
}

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
        <div className="ec-grid">
          {visible.map((d) => (
            <EclipseCard
              key={d.id}
              design={d}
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
