import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { visibleFavors } from '../favors'
import { useLang, useText } from '../i18n'
import { formatPrice } from '../pricing'
import FavorsRequestDialog from '../favors/FavorsRequestDialog'
import { Arrow } from './Home'
import '../home.css'
import '../favors/favors.css'

// «Տարոսիկներ» — handmade keepsakes for guests. The items come from
// src/site/favors.js only; nothing on this page invents a product, price,
// quantity or timing. Hidden (example) items show only on localhost.

const TEXT = {
  hy: {
    title: 'Տարոսիկներ — Siloona',
    description: 'Ձեռագործ տարոսիկներ հյուրերի համար՝ ձեր տոնի ոճով։ Ուղարկեք հարցում, և կկապվենք Ձեզ հետ։',
    eyebrow: 'Ձեռագործ հուշանվերներ', h1: 'Տարոսիկներ', lede: 'Փոքրիկ շնորհակալություն յուրաքանչյուր հյուրին՝ ձեր տոնի ոճով։',
    request: 'Ուղարկել հարցում', collection: 'Հավաքածու', example: 'Օրինակ', byQty: 'Գինը՝ ըստ քանակի', from: (p) => `սկսած ${p}`,
    soon: 'Հավաքածուն շուտով կհայտնվի։ Արդեն հիմա կարող եք ուղարկել հարցում, և կպատմենք մանրամասները։',
    how: 'Ինչպես է աշխատում',
    steps: [['Ընտրեք', 'հուշանվերը, որը սազում է ձեր տոնին'], ['Գրեք', 'մոտավոր քանակը և ամսաթիվը'], ['Ստացեք', 'կկապվենք և կճշտենք մանրամասները']],
    closeH: 'Նախընտրում եք ամեն ինչ մեկ ոճով։', closeP: 'Հրավեր, քարտեր և տարոսիկներ՝ նույն տրամադրությամբ։', invitations: 'Դիտել հրավերները',
  },
  ru: {
    title: 'Бонбоньерки — Siloona',
    description: 'Бонбоньерки ручной работы для гостей — в стиле вашего праздника. Отправьте запрос, и мы свяжемся с Вами.',
    eyebrow: 'Сувениры ручной работы', h1: 'Бонбоньерки', lede: 'Маленькое «спасибо» каждому гостю — в стиле вашего праздника.',
    request: 'Отправить запрос', collection: 'Коллекция', example: 'Пример', byQty: 'Цена — по количеству', from: (p) => `от ${p}`,
    soon: 'Коллекция скоро появится. Уже сейчас можно отправить запрос — мы расскажем подробности.',
    how: 'Как это работает',
    steps: [['Выберите', 'сувенир, который подходит вашему празднику'], ['Напишите', 'примерное количество и дату'], ['Получите', 'мы свяжемся и уточним детали']],
    closeH: 'Хотите всё в одном стиле?', closeP: 'Приглашение, открытки и бонбоньерки — в одном настроении.', invitations: 'Смотреть приглашения',
  },
  en: {
    title: 'Favors — Siloona',
    description: 'Handmade favors for your guests, in the style of your celebration. Send a request and we’ll get in touch.',
    eyebrow: 'Handmade keepsakes', h1: 'Favors', lede: 'A small thank-you for every guest, in the style of your celebration.',
    request: 'Send a request', collection: 'The collection', example: 'Example', byQty: 'Price depends on quantity', from: (p) => `from ${p}`,
    soon: 'The collection is coming soon. You can already send a request, and we’ll tell you the details.',
    how: 'How it works',
    steps: [['Choose', 'the keepsake that suits your celebration'], ['Write', 'the rough quantity and date'], ['Receive', 'we’ll get in touch and confirm the details']],
    closeH: 'Prefer everything in one style?', closeP: 'Invitation, cards and favors in the same mood.', invitations: 'See the invitations',
  },
}

// <title> and the meta description while this page is open (as on /prices).
function useSeo(title, description) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]')
    const before = { title: document.title, description: meta?.getAttribute('content') }
    document.title = title
    meta?.setAttribute('content', description)
    return () => {
      document.title = before.title
      if (meta && before.description != null) meta.setAttribute('content', before.description)
    }
  }, [title, description])
}

function Price({ item, lang, t }) {
  if (item.price == null) return <span className="fv-price">{t.byQty}</span>
  const note = item.priceNote?.[lang] || item.priceNote?.hy
  return <span className="fv-price">{formatPrice(item.price, lang)}{note && <small>{note}</small>}</span>
}

// `dev` and `list` are only for tests; the site uses Vite's flag (true on
// localhost) and the list in favors.js.
export default function Favors({ dev = import.meta.env.DEV, list }) {
  const { lang, to } = useLang()
  const t = useText(TEXT)
  useSeo(t.title, t.description)
  const items = visibleFavors(dev, list)
  // null = closed; '' = opened without an item; an id = opened from that item
  const [asking, setAsking] = useState(null)
  const ask = (id = '') => setAsking(id)

  const prices = items.map((x) => x.price).filter((v) => v != null)
  const from = prices.length ? Math.min(...prices) : null
  const shots = items.slice(0, 3)

  return (
    <main className="hm fv">
      <section className="hm-hero fv-hero" aria-labelledby="fv-h1">
        <div className="hm-wrap">
          <div className="fv-hero-text">
            <p className="hm-eyebrow">{t.eyebrow}</p>
            <h1 id="fv-h1">{t.h1}</h1>
            <p className="hm-lede">{t.lede}</p>
            <div className="hm-actions">
              <span className="hm-main-cta">
                <button type="button" className="hm-btn hm-btn-solid" onClick={() => ask()}>{t.request} <Arrow /></button>
                {from != null && <span className="hm-from">{t.from(formatPrice(from, lang))}</span>}
              </span>
            </div>
          </div>
          <div className={`fv-stage fv-stage-${shots.length}`} aria-hidden="true">
            <i className="fv-arch" />
            <i className="fv-arch-line" />
            {shots.map((x, i) => (
              <img key={x.id} className={`fv-pic fv-pic-${i + 1}`} src={x.image} alt="" decoding="async" />
            ))}
          </div>
        </div>
      </section>

      <section className="hm-section fv-collection hm-dark" aria-labelledby="fv-col">
        <div className="hm-wrap">
          <p className="hm-eyebrow">{t.eyebrow}</p>
          <h2 className="hm-h2" id="fv-col">{t.collection}</h2>
          {items.length ? (
            <ul className="fv-grid">
              {items.map((x) => (
                <li key={x.id}>
                  <button type="button" className="fv-item" onClick={() => ask(x.id)}>
                    <span className="fv-shot">
                      <img src={x.image} alt="" loading="lazy" decoding="async" />
                      {x.hidden && <span className="fv-tag">{t.example}</span>}
                    </span>
                    <span className="fv-name">{x.name[lang] || x.name.hy}</span>
                    <span className="fv-short">{x.short[lang] || x.short.hy}</span>
                    <Price item={x} lang={lang} t={t} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fv-soon">
              <p>{t.soon}</p>
              <button type="button" className="hm-btn hm-btn-solid" onClick={() => ask()}>{t.request} <Arrow /></button>
            </div>
          )}
        </div>
      </section>

      <section className="hm-section fv-how" aria-labelledby="fv-how">
        <div className="hm-wrap">
          <h2 className="hm-h2" id="fv-how">{t.how}</h2>
          <ol className="hm-steps">
            {t.steps.map(([h, p]) => (
              <li key={h}><h3>{h}</h3><p>{p}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="hm-section hm-closing hm-dark" aria-labelledby="fv-end">
        <div className="hm-wrap">
          <div>
            <h2 id="fv-end">{t.closeH}</h2>
            <p className="fv-close-p">{t.closeP}</p>
          </div>
          <div className="hm-actions">
            <button type="button" className="hm-btn hm-btn-solid" onClick={() => ask()}>{t.request} <Arrow /></button>
            <Link className="hm-btn hm-btn-line" to={to('/invitations')}>{t.invitations} <Arrow /></Link>
          </div>
        </div>
      </section>

      {asking !== null && <FavorsRequestDialog favors={items} initial={asking || null} onClose={() => setAsking(null)} />}
    </main>
  )
}
