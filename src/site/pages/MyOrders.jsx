import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { findDesign } from '../designCatalog'
import { designTitle } from '../designI18n'
import { CUSTOM_DESIGN_ID, CUSTOM_DESIGN_LABEL } from '../customRequest'
import { formatPrice } from '../pricing'
import { useLang, useText } from '../i18n'
import { Arrow } from './Home'
import { getOrderStatus, listOrders, orderLink } from '../checkout/checkoutApi'
import { CONTACTS, opensTab } from '../contacts'
import '../checkout/checkout.css'
import '../home.css'
import '../myorders.css'
import InvitationLive from '../checkout/InvitationLive'
import '../checkout/invitationLive.css'
import { PREVIEW_TEXT, useOrderContent } from '../checkout/OrderPreview'
import useSeo from '../useSeo'

// /my-orders — no longer in the site's navigation, kept so old links work.
// Checkout needs no account: the order page's link (sent to the customer in
// a messenger) is their key. On a device that has placed or opened orders
// they're listed here; anywhere else the page says where the link is and
// how to ask for it again.

const TONE = { paid: 'ok', pending: 'wait', unpaid: 'wait', failed: 'bad', cancelled: 'bad', refunded: 'muted' }

const TEXT = {
  hy: {
    status: {
      paid: 'Վճարված', pending: 'Վճարումը ընթացքում է', unpaid: 'Վճարված չէ',
      failed: 'Վճարումը չի կատարվել', cancelled: 'Վճարումը չեղարկվել է', refunded: 'Գումարը վերադարձված է',
    },
    priceTbd: 'Գինը ճշտվում է', custom: CUSTOM_DESIGN_LABEL, locale: 'hy-AM',
    answers: (n, people) => <>Պատասխաններ՝ <b>{n}</b> · կգա <b>{people}</b> հոգի</>, noAnswers: 'Պատասխաններ դեռ չկան',
    open: 'Բացել պատվերը', copied: 'Պատճենված է', copyLink: 'Պատճենել հղումը',
    title: 'Իմ պատվերները', loading: 'Բեռնվում է…',
    loadErr: 'Որոշ պատվերներ չհաջողվեց բեռնել։ Ստուգեք ինտերնետ կապը և թարմացրեք էջը։',
    noneTitle: 'Ձեր պատվերը',
    noneText: 'Ձեր պատվերի էջի հղումը ուղարկել ենք մեսենջերով՝ Telegram, WhatsApp կամ Viber։ Չե՞ք գտնում, գրեք մեզ, և նորից կուղարկենք։',
    write: 'Գրել մեզ', browse: 'Դիտել հրավիրատոմսերը',
  },
  ru: {
    status: {
      paid: 'Оплачен', pending: 'Оплата в процессе', unpaid: 'Не оплачен',
      failed: 'Оплата не прошла', cancelled: 'Оплата отменена', refunded: 'Деньги возвращены',
    },
    priceTbd: 'Цена уточняется', custom: 'Индивидуальный дизайн', locale: 'ru-RU',
    answers: (n, people) => <>Ответов: <b>{n}</b> · придут <b>{people}</b> чел.</>, noAnswers: 'Ответов пока нет',
    open: 'Открыть заказ', copied: 'Скопировано', copyLink: 'Копировать ссылку',
    title: 'Мои заказы', loading: 'Загрузка…',
    loadErr: 'Некоторые заказы не удалось загрузить. Проверьте подключение к интернету и обновите страницу.',
    noneTitle: 'Ваш заказ',
    noneText: 'Ссылку на страницу вашего заказа мы отправили в мессенджер — Telegram, WhatsApp или Viber. Не можете найти? Напишите нам, и мы отправим её снова.',
    write: 'Написать нам', browse: 'Смотреть приглашения',
  },
  en: {
    status: {
      paid: 'Paid', pending: 'Payment in progress', unpaid: 'Not paid',
      failed: 'Payment failed', cancelled: 'Payment cancelled', refunded: 'Refunded',
    },
    priceTbd: 'Price being confirmed', custom: 'Custom design', locale: 'en-GB',
    answers: (n, people) => <>Answers: <b>{n}</b> · <b>{people}</b> attending</>, noAnswers: 'No answers yet',
    open: 'Open the order', copied: 'Copied', copyLink: 'Copy the link',
    title: 'My orders', loading: 'Loading…',
    loadErr: 'Some orders couldn’t be loaded. Check your internet connection and refresh the page.',
    noneTitle: 'Your order',
    noneText: 'We sent the link to your order page in a messenger: Telegram, WhatsApp or Viber. Can’t find it? Write to us and we’ll send it again.',
    write: 'Write to us', browse: 'See the invitations',
  },
}

function OrderCard({ o }) {
  const { lang, to } = useLang()
  const t = useText(TEXT)
  const d = o.data
  const design = findDesign(d.designId)
  const name = design ? `${design.code} · ${designTitle(design, lang)}` : d.designId === CUSTOM_DESIGN_ID ? t.custom : d.designId
  // a payment left on the bank's page (none going on now) is simply unpaid
  const ps = d.paymentStatus === 'pending' && !d.payingNow ? 'unpaid' : d.paymentStatus
  const [label, tone] = d.amount == null && ps === 'unpaid' ? [t.priceTbd, 'wait'] : TONE[ps] ? [t.status[ps], TONE[ps]] : [ps, 'muted']
  const link = d.invitationCode && design?.previewSlug ? `${window.location.origin}/i/${d.invitationLink || d.invitationCode}` : null
  const coming = (d.rsvps || []).filter((r) => r.status === 'confirmed')
  const people = coming.reduce((n, r) => n + 1 + (r.plus || 0), 0)
  const [copied, setCopied] = useState(false)
  const pv = useText(PREVIEW_TEXT)
  const live = useOrderContent(design?.kind === 'web' ? design?.previewSlug : null, d.preview)
  return (
    <li className="mor-card">
      {/* the ordered design, so the order is recognised at a glance */}
      <div className={`mor-thumb${live ? ' is-live' : ''}`} aria-hidden="true">
        {live ? (
          // the customer's own invitation, as the order has it (not the catalog's demo)
          <InvitationLive slug={design.previewSlug} content={live} width="fill" still mark={d.paymentStatus === 'paid' ? null : pv.mark} title={pv.frame} />
        ) : design?.image ? <img src={design.image} alt="" loading="lazy" decoding="async" /> : <span>{design?.code?.split('-').pop() || '✦'}</span>}
      </div>
      <div className="mor-body">
        <div className="mor-top">
          <span className="mor-num">№ {d.orderNumber}</span>
          <span className={`mor-st tone-${tone}`}>{label}</span>
        </div>
        <h2 className="mor-name">{name}</h2>
        <p className="mor-meta"><b>{formatPrice(d.amount, lang)}</b> · {new Date(d.createdAt).toLocaleDateString(t.locale)}</p>
        {link && (
          <>
            <p className="mor-link"><a href={link} target="_blank" rel="noopener noreferrer">{link.replace(/^https?:\/\//, '')}</a></p>
            <p className="mor-ans">{d.rsvps?.length ? t.answers(d.rsvps.length, people) : t.noAnswers}</p>
          </>
        )}
        <div className="mor-actions">
          <Link className="hm-btn hm-btn-solid" to={to(orderLink(o.orderId, o.token))}>{t.open} <Arrow /></Link>
          {link && (
            <button type="button" className="hm-btn hm-btn-line" onClick={() => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) })}>
              {copied ? t.copied : t.copyLink}
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

// «Գրել մեզ»: the same chat as the site's other «write to us» links
// (Telegram, or the first contact there is).
const CHAT = CONTACTS.find((c) => c.id === 'telegram') || CONTACTS[0]

// Kept out of search results: it only means something to one customer.
function useNoIndex() {
  useEffect(() => {
    if (document.querySelector('meta[name="robots"]')) return undefined
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])
}

export default function MyOrders() {
  const { to } = useLang()
  const t = useText(TEXT)
  useSeo(`${t.title} — Siloona`)
  useNoIndex()
  // nothing saved on this device: no need to wait for the server
  const [orders, setOrders] = useState(() => (listOrders().length ? null : []))

  useEffect(() => {
    const saved = listOrders()
    if (!saved.length) return
    Promise.all(saved.map(async (o) => {
      try { return { ...o, data: await getOrderStatus(o.orderId, o.token) } } catch (e) { return { ...o, error: e.status === 404 ? 'gone' : 'error' } }
    })).then(setOrders)
  }, [])

  const shown = (orders || []).filter((o) => o.data)
  const none = orders !== null && !shown.length
  return (
    <main className="hm mor">
      <section className="mor-top-sec" aria-labelledby="mor-h">
        <div className="hm-wrap">
          {/* the burgundy band hangs from this wrapper (as on the prices page) */}
          <div className="mor-band">
            <p className="hm-eyebrow">Siloona</p>
            <h1 className="hm-h2" id="mor-h">{none ? t.noneTitle : t.title}</h1>
          </div>

          {orders === null ? (
            <p className="mor-panel mor-note">{t.loading}</p>
          ) : shown.length ? (
            <ul className="mor-list">{shown.map((o) => <OrderCard key={o.orderId} o={o} />)}</ul>
          ) : (
            <div className="mor-panel mor-note mor-none">
              <p>{t.noneText}</p>
              <div className="mor-none-actions">
                {CHAT && (
                  <a className="hm-btn hm-btn-solid" href={CHAT.href} {...(opensTab(CHAT.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{t.write}</a>
                )}
                <Link className="hm-link" to={to('/invitations')}>{t.browse} <Arrow /></Link>
              </div>
            </div>
          )}
          {orders?.some((o) => o.error === 'error') && <p className="co-alert mor-alert">{t.loadErr}</p>}
        </div>
      </section>
    </main>
  )
}
