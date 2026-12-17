import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import WebCatalog from '../WebCatalog'
import CardCatalog from '../CardCatalog'
import { CATEGORY_LABELS_I18N } from '../designI18n'
import { useLang, useText } from '../i18n'
import useSeo from '../useSeo'
import { NEW_YEAR_TEXT, newYearActive } from '../newYear'
import '../newYear.css'

// its own chunk: it reads every design's demo content (languages)
const DesignFinder = lazy(() => import('../DesignFinder'))

const MODE_IDS = ['web', 'card']
const CATEGORY_IDS = ['all', 'wedding', 'baptism', 'genderReveal', 'birthday', 'corporate']
// «Ամանոր» comes right after «Բոլորը» while the season lasts (newYear.js)
const categoryIds = (ny) => (ny ? ['all', 'newyear', ...CATEGORY_IDS.slice(1)] : CATEGORY_IDS)

const Star = () => (
  <svg className="ny-star" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M6 .6l1.3 3.6 3.8.1-3 2.3 1.1 3.7L6 8.1 2.8 10.3l1.1-3.7-3-2.3 3.8-.1z" fill="currentColor" />
  </svg>
)

// a thin gold line drawing of a fir branch, over the New Year catalog
const Branch = () => (
  <svg className="ny-branch" viewBox="0 0 160 40" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
    <path d="M8 26 C48 22 104 18 152 12" />
    {[20, 34, 48, 62, 76, 90, 104, 118, 132].map((x, i) => {
      const y = 26 - (x - 8) * 0.095
      const l = 11 - i * 0.6
      return <g key={x}><path d={`M${x} ${y} l${l} ${-l * 0.75}`} /><path d={`M${x} ${y} l${l} ${l * 0.55}`} /></g>
    })}
    <circle cx="70" cy="27" r="2.2" /><path d="M70 24.8v-3" />
  </svg>
)

const TEXT = {
  hy: { title: 'Հրավիրատոմսեր', web: 'Վեբ հրավիրատոմս', card: 'Քարտային հրավիրատոմս', all: 'Բոլորը', kind: 'Հրավիրատոմսի տեսակ', category: 'Կատեգորիա' },
  ru: { title: 'Приглашения', web: 'Веб-приглашение', card: 'Приглашение-открытка', all: 'Все', kind: 'Тип приглашения', category: 'Категория' },
  en: { title: 'Invitations', web: 'Web invitation', card: 'Card invitation', all: 'All', kind: 'Invitation type', category: 'Category' },
}

export default function Invitations() {
  const [mode, setMode] = useState('web')
  const { lang } = useLang()
  const t = useText(TEXT)
  useSeo(`${t.title} — Siloona`)
  const MODES = MODE_IDS.map((id) => ({ id, label: t[id] }))
  const ny = newYearActive()
  const nyT = NEW_YEAR_TEXT[lang] || NEW_YEAR_TEXT.hy
  const ids = categoryIds(ny)
  const CATEGORIES = ids.map((id) => ({ id, label: id === 'all' ? t.all : id === 'newyear' ? nyT.tab : CATEGORY_LABELS_I18N[lang][id] }))
  // ?category=wedding (links from the home page) opens on that tab; after
  // the season ?category=newyear opens «Կորպորատիվ».
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState(() => {
    const c = params.get('category')
    if (c === 'newyear' && !ny) return 'corporate'
    return ids.includes(c) ? c : 'all'
  })
  const theme = category === 'newyear' ? 'newyear' : undefined
  // another category starts again at its first page (WebCatalog's ?page)
  const pickCategory = (c) => {
    setCategory(c)
    if (params.has('page')) { const next = new URLSearchParams(params); next.delete('page'); setParams(next, { replace: true }) }
  }

  // on a phone the tabs are one scrolling row: bring the chosen one into view
  const tabsRef = useRef(null)
  useEffect(() => {
    const box = tabsRef.current
    const btn = box?.querySelector('[aria-selected="true"]')
    if (!btn || box.scrollWidth <= box.clientWidth) return
    const b = btn.getBoundingClientRect(); const r = box.getBoundingClientRect()
    const left = box.scrollLeft + (b.left - r.left) - (r.width - b.width) / 2
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    box.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' })
  }, [category])

  return (
    <main className="catalog-page" data-theme={theme}>
      {theme && (
        <div className="ny-snow" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => <i key={i} />)}
        </div>
      )}
      <section className="page-hero catalog-hero">
        <div className="wrap">
          {theme ? (
            <header className="ny-head">
              <Branch />
              <h1>{nyT.title}</h1>
              <p>{nyT.sub}</p>
            </header>
          ) : (
            /* the page's heading, for screen readers and search; the catalog speaks for itself on screen */
            <h1 className="sr-only">{t.title}</h1>
          )}

          <div className="catalog-controls">
            <div className="mode-switch" role="tablist" aria-label={t.kind}>
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  className={mode === m.id ? 'active' : ''}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* «Օգնե՞լ ընտրել» comes before the categories */}
            {mode === 'web' && (
              <div className="catalog-finder">
                <Suspense fallback={null}>
                  <DesignFinder onCategory={(c) => pickCategory(c)} />
                </Suspense>
              </div>
            )}

            <div className="category-tabs" role="tablist" aria-label={t.category} ref={tabsRef}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={category === c.id}
                  className={[category === c.id && 'active', c.id === 'newyear' && 'ny-tab'].filter(Boolean).join(' ')}
                  onClick={() => pickCategory(c.id)}
                >
                  {c.id === 'newyear' && <Star />}{c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="block catalog-block">
        <div className="wrap">
          <div className="catalog-pane" key={mode + category}>
            {mode === 'web' ? <WebCatalog category={category} /> : <CardCatalog showHeading={false} />}
          </div>
        </div>
      </section>
    </main>
  )
}
