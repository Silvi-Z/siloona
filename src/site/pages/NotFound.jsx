import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import '../home.css'
import { useLang, useText } from '../i18n'
import { Arrow } from './Home'

// Any address the site doesn't have (it used to open the home page
// silently, so a mistyped link looked like it worked). Not for search
// engines; offers the two ways on: the designs and the home page.

const TEXT = {
  hy: { eyebrow: '404', h1: 'Էջը չի գտնվել', p: 'Հնարավոր է՝ հղումը սխալ է կամ էջն այլևս չկա։', designs: 'Դիտել հրավերները', home: 'Գլխավոր էջ', title: 'Էջը չի գտնվել · Siloona' },
  ru: { eyebrow: '404', h1: 'Страница не найдена', p: 'Возможно, ссылка неверна или страницы больше нет.', designs: 'Смотреть приглашения', home: 'На главную', title: 'Страница не найдена · Siloona' },
  en: { eyebrow: '404', h1: 'Page not found', p: 'The link may be wrong, or the page no longer exists.', designs: 'See the invitations', home: 'Home page', title: 'Page not found · Siloona' },
}

export default function NotFound() {
  const t = useText(TEXT)
  const { to } = useLang()
  useEffect(() => {
    const before = document.title
    document.title = t.title
    const robots = document.createElement('meta')
    robots.name = 'robots'; robots.content = 'noindex'
    document.head.appendChild(robots)
    return () => { document.title = before; robots.remove() }
  }, [t.title])
  return (
    <main className="hm">
      <section className="hm-section" aria-labelledby="nf-h" style={{ minHeight: '56vh', display: 'flex', alignItems: 'center' }}>
        <div className="hm-wrap">
          <p className="hm-eyebrow">{t.eyebrow}</p>
          <h1 className="hm-h2" id="nf-h">{t.h1}</h1>
          <p style={{ maxWidth: 460, margin: '14px 0 28px', opacity: 0.8 }}>{t.p}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link className="hm-btn hm-btn-solid" to={to('/invitations')}>{t.designs} <Arrow /></Link>
            <Link className="hm-btn hm-btn-line" to={to('/')}>{t.home}</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
