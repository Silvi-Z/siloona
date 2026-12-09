import EclipseCard from './EclipseCard'
import { WEB_DESIGNS } from './designCatalog'
import { useLang, useText } from './i18n'

const TEXT = {
  hy: { empty: 'Այս կատեգորիայում դիզայներ դեռ չկան։' },
  ru: { empty: 'В этой категории пока нет дизайнов.' },
  en: { empty: 'There are no designs in this category yet.' },
}

// Designs themselves live in designCatalog.js (shared with the dashboard's
// design picker) — add new ones there, not here. Each card links to the
// design's page; the price option is chosen there, not on the card.
export default function WebCatalog({ category = 'all' }) {
  const { to } = useLang()
  const t = useText(TEXT)
  const visible = category === 'all' ? WEB_DESIGNS : WEB_DESIGNS.filter((d) => d.category === category)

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
              href={d.available ? to(`/invitations/design/${d.id}`) : undefined}
              soon={!d.available}
            />
          ))}
        </div>
      )}
    </>
  )
}
