import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { visibleFavors } from '../favors'
import { useLang, useText } from '../i18n'
import { formatPrice } from '../pricing'
import FavorsRequestDialog from '../favors/FavorsRequestDialog'
import '../favors/favors.css'

// «Տարոսիկներ» — handmade keepsakes for guests. The items come from
// src/site/favors.js only; nothing on this page invents a product, price,
// quantity or timing. Hidden (example) items show only on localhost.

const TEXT = {
  hy: {
    title: 'Տարոսիկներ — Siloona',
    description: 'Ձեռագործ տարոսիկներ հյուրերի համար՝ ձեր տոնի ոճով։ Ուղարկեք հարցում, և կկապվենք Ձեզ հետ։',
    eyebrow: 'Ձեռագործ հուշանվերներ', h1: 'Տարոսիկներ', lede: 'Փոքրիկ շնորհակալություն յուրաքանչյուր հյուրին՝ ձեր տոնի ոճով։',
    request: 'Ուղարկել հարցում', collection: 'Հավաքածու', example: 'Օրինակ', byQty: 'Գինը՝ ըստ քանակի',
    soon: 'Հավաքածուն շուտով կհայտնվի։ Արդեն հիմա կարող եք ուղարկել հարցում, և կպատմենք մանրամասները։',
    how: 'Ինչպես է աշխատում',
    steps: [['Ընտրեք', 'հուշանվերը, որը սազում է ձեր տոնին'], ['Գրեք', 'մոտավոր քանակը և ամսաթիվը'], ['Ստացեք', 'կկապվենք և կճշտենք մանրամասները']],
    closeH: 'Նախընտրում եք ամեն ինչ մեկ ոճով։', closeP: 'Հրավեր, քարտեր և տարոսիկներ՝ նույն տրամադրությամբ։', invitations: 'Դիտել հրավերները',
  },
  ru: {
    title: 'Бонбоньерки — Siloona',
    description: 'Бонбоньерки ручной работы для гостей — в стиле вашего праздника. Отправьте запрос, и мы свяжемся с Вами.',
    eyebrow: 'Сувениры ручной работы', h1: 'Бонбоньерки', lede: 'Маленькое «спасибо» каждому гостю — в стиле вашего праздника.',
    request: 'Отправить запрос', collection: 'Коллекция', example: 'Пример', byQty: 'Цена — по количеству',
    soon: 'Коллекция скоро появится. Уже сейчас можно отправить запрос — мы расскажем подробности.',
    how: 'Как это работает',
    steps: [['Выберите', 'сувенир, который подходит вашему празднику'], ['Напишите', 'примерное количество и дату'], ['Получите', 'мы свяжемся и уточним детали']],
    closeH: 'Хотите всё в одном стиле?', closeP: 'Приглашение, открытки и бонбоньерки — в одном настроении.', invitations: 'Смотреть приглашения',
  },
  en: {
    title: 'Favors — Siloona',
    description: 'Handmade favors for your guests, in the style of your celebration. Send a request and we’ll get in touch.',
    eyebrow: 'Handmade keepsakes', h1: 'Favors', lede: 'A small thank-you for every guest, in the style of your celebration.',
    request: 'Send a request', collection: 'The collection', example: 'Example', byQty: 'Price depends on quantity',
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

// `dev` is only for tests; the site uses Vite's flag (true on localhost).
export default function Favors({ dev = import.meta.env.DEV }) {
  const { lang, to } = useLang()
  const t = useText(TEXT)
  useSeo(t.title, t.description)
  const items = visibleFavors(dev)
  // null = closed; '' = opened without an item; an id = opened from that item
  const [asking, setAsking] = useState(null)
  const ask = (id = '') => setAsking(id)

  return (
    <main className="fv">
      <section className="fv-hero" aria-labelledby="fv-h1">
        <div className="wrap">
          <p className="fv-eyebrow">{t.eyebrow}</p>
          <h1 id="fv-h1">{t.h1}</h1>
          <p className="fv-lede">{t.lede}</p>
          <button type="button" className="fv-btn" onClick={() => ask()}>{t.request}</button>
        </div>
      </section>

      <section className="fv-sec" aria-labelledby="fv-col">
        <div className="wrap">
          <h2 className="fv-h2" id="fv-col">{t.collection}</h2>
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
              <button type="button" className="fv-btn" onClick={() => ask()}>{t.request}</button>
            </div>
          )}
        </div>
      </section>

      <section className="fv-sec" aria-labelledby="fv-how">
        <div className="wrap">
          <h2 className="fv-h2" id="fv-how">{t.how}</h2>
          <ol className="fv-steps">
            {t.steps.map(([h, p], i) => (
              <li key={h}><span className="n">0{i + 1}</span><h3>{h}</h3><p>{p}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="fv-sec fv-close" aria-labelledby="fv-end">
        <div className="wrap">
          <h2 className="fv-h2" id="fv-end">{t.closeH}</h2>
          <p>{t.closeP}</p>
          <div className="fv-close-actions">
            <button type="button" className="fv-btn" onClick={() => ask()}>{t.request}</button>
            <Link className="fv-link" to={to('/invitations')}>{t.invitations} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      {asking !== null && <FavorsRequestDialog favors={items} initial={asking || null} onClose={() => setAsking(null)} />}
    </main>
  )
}
