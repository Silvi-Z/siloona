import { useState } from 'react'
import { Link } from 'react-router-dom'
import EclipseCard from './EclipseCard'
import { CARD_DESIGNS } from './designCatalog'
import { useLang, useText } from './i18n'
import OrderModal from './order/OrderModal'

const TEXT = {
  hy: { h: 'Թղթի և երանգի ընտրություն', p: 'Վերջնական հավաքածուն և գները դեռ ճշտվում են. ստորև՝ ուղղության օրինակ։', edit: 'Խմբագրել', order: 'Պատվիրել' },
  ru: { h: 'Выбор бумаги и оттенка', p: 'Окончательная коллекция и цены ещё уточняются; ниже — пример направления.', edit: 'Редактировать', order: 'Заказать' },
  en: { h: 'Choosing paper and tone', p: 'The final collection and prices are still being confirmed; below is an example of the direction.', edit: 'Edit', order: 'Order' },
}

// Designs themselves live in designCatalog.js (shared with the dashboard's
// design picker) — add new ones there, not here. The card shows the lowest
// price; «Պատվիրել» opens the same order dialog as the web designs.
export default function CardCatalog({ showHeading = true }) {
  const { to } = useLang()
  const t = useText(TEXT)
  const [order, setOrder] = useState({ design: null, open: false })

  return (
    <>
      {showHeading && (
        <div className="section-head">
          <h2>{t.h}</h2>
          <p>{t.p}</p>
        </div>
      )}
      <div className="ec-grid">
        {CARD_DESIGNS.map((d) => (
          <EclipseCard
            key={d.id}
            design={d}
            actions={(
              <>
                {/* Opens the card's own page in edit mode; the edits ride along into the order. */}
                {d.previewRoute && <Link className="btn btn-ghost" to={to(`${d.previewRoute}?edit=1`)}>{t.edit}</Link>}
                <button type="button" className="btn btn-primary" onClick={() => setOrder({ design: d, open: true })}>{t.order}</button>
              </>
            )}
          />
        ))}
      </div>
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
