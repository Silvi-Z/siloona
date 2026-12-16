import { useLang, useText } from '../i18n'
import { LEGAL_DOCS } from '../legal'
import useSeo from '../useSeo'
import { MONTHS } from '../pageMeta'

// /terms, /privacy, /refund — Siloona's legal pages. The texts live in
// ../legal/, one file per page; this only lays them out.

const TEXT = {
  hy: { eyebrow: 'Իրավական տեղեկատվություն', pending: 'Տեքստը պատրաստվում է։', updated: 'Վերջին թարմացում՝' },
  ru: { eyebrow: 'Правовая информация', pending: 'Текст готовится.', updated: 'Последнее обновление:' },
  en: { eyebrow: 'Legal', pending: 'The text is being prepared.', updated: 'Last updated:' },
}

const LOCALES = { hy: 'hy-AM', ru: 'ru-RU', en: 'en-GB' }

function formatDate(iso, lang) {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  // Armenian written out: browsers without the hy-AM locale fall back to English
  if (lang === 'hy') return `${d.getFullYear()} թ. ${MONTHS.hy[d.getMonth()]} ${d.getDate()}`
  return d.toLocaleDateString(LOCALES[lang], { day: 'numeric', month: 'long', year: 'numeric' })
}

// A "## " line is a heading on its own; the lines after it are text.
// Lines starting with "- " in a row are a list; blank lines separate
// paragraphs.
function Body({ text }) {
  const out = []
  let para = []
  let list = []
  const flush = () => {
    if (para.length) { out.push(<p key={out.length}>{para.join('\n')}</p>); para = [] }
    if (list.length) { out.push(<ul key={out.length}>{list.map((x, i) => <li key={i}>{x}</li>)}</ul>); list = [] }
  }
  for (const raw of text.trim().split('\n')) {
    const line = raw.trim()
    if (!line) { flush(); continue }
    if (line.startsWith('## ')) { flush(); out.push(<h2 key={out.length}>{line.slice(3).trim()}</h2>); continue }
    if (line.startsWith('- ')) { if (para.length) { const p = para; para = []; out.push(<p key={out.length}>{p.join('\n')}</p>) } list.push(line.slice(2).trim()); continue }
    if (list.length) flush()
    para.push(line)
  }
  flush()
  return out
}

export default function Legal({ doc }) {
  const { lang } = useLang()
  const t = useText(TEXT)
  const d = LEGAL_DOCS[doc]
  const page = d[lang] || d.hy
  useSeo(`${page.title} — Siloona`)
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{page.title}</h1>
          {d.updated && <p className="legal-updated">{t.updated} {formatDate(d.updated, lang)}</p>}
        </div>
      </section>

      <section className="block tight">
        <div className="wrap">
          <div className="legal-body">
            {page.body.trim() ? <Body text={page.body} /> : <p className="legal-pending">{t.pending}</p>}
          </div>
        </div>
      </section>
    </>
  )
}
