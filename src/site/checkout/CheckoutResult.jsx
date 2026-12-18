import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { findDesign } from '../designCatalog'
import { formatPrice } from '../pricing'
import { useLang, useText } from '../i18n'
import PaymentMethods, { SecureNote } from './PaymentMethods'
import OrderPreview from './OrderPreview'
import { CONTACTS, opensTab } from '../contacts'
import ContactIcon from '../ContactIcon'
import RsvpQuestions from './RsvpQuestions'
import ThankYouEditor from './ThankYouEditor'
import { GuestsSetup, LiveHint, SeatingSetup } from './CoupleSetup'
import {
  getOrderStatus, goToProvider, isTestChoice, paymentChoices, orderLink, recallOrder, rememberOrder, startPayment,
} from './checkoutApi'
import './checkout.css'
import { CUSTOMER_DASHBOARD } from '../features'
import { isLinkSlug } from '../nameSlug'

// The customer's order page. Everything shown comes from the server
// (/api/orders/status), which reads the payment state from the provider —
// nothing in this URL can make an order look paid.

const TEXT = {
  hy: {
    invitation: 'Հրավեր', linkLabel: 'Հրավերի հղում', yourInvitation: 'Ձեր հրավերը', sendLink: 'Ուղարկեք այս հղումը հյուրերին',
    copied: 'Պատճենված է', copy: 'Պատճենել', share: 'Կիսվել', openInvitation: 'Բացել հրավերը',
    changeLink: 'Փոխել հղումը', saveLink: 'Պահպանել', savingLink: 'Պահպանում ենք…', cancelLink: 'Չեղարկել',
    linkRule: 'Լատինատառ փոքրատառեր, թվեր և «-», 3–60 նիշ։',
    linkWarn: 'Եթե հին հղումն արդեն ուղարկել եք հյուրերին, այն կդադարի աշխատել։', linkErr: 'Հղումը չփոխվեց։ Փորձեք կրկին։',
    paidEyebrow: 'Վճարումը հաստատված է', thanks: (n) => `Շնորհակալություն, ${n}`,
    waitEyebrow: 'Սպասում ենք հաստատման', notYet: 'Վճարումը դեռ հաստատված չէ',
    notYetText: 'Եթե վճարումը կատարել եք, այն կհաստատվի մի քանի րոպեում, թարմացրեք էջը։ Եթե ոչ, կարող եք վճարել ստորև։',
    checking: 'Ստուգում ենք վճարումը', checkingText: 'Սովորաբար դա տևում է մի քանի վայրկյան։ Էջը կթարմանա ինքնաբերաբար։',
    failEyebrow: 'Վճարումը չի կատարվել', failed: 'Վճարումը չհաջողվեց',
    failedText: 'Վճարումը չհաստատվեց։ Պատվերը պահպանված է․ կարող եք փորձել կրկին՝ նույն կամ այլ եղանակով։',
    cancelled: 'Վճարումը չեղարկվեց', cancelledText: 'Դուք դուրս եկաք վճարման էջից առանց վճարելու։ Պատվերը պահպանված է, կարող եք վճարել ցանկացած պահի։',
    refundEyebrow: 'Վերադարձ', refunded: 'Գումարը վերադարձված է', refundedText: 'Այս պատվերի վճարումը վերադարձվել է։ Հարցերի դեպքում գրեք մեզ։',
    requestEyebrow: 'Հայտը ստացված է', requestText: 'Մենք կկապվենք Ձեզ հետ՝ գինն ու մանրամասները հաստատելու համար։',
    placedEyebrow: 'Պատվերը գրանցված է', toPay: 'Մնում է վճարել', toPayText: 'Ընտրեք վճարման եղանակը՝ պատվերը հաստատելու համար։',
    contactPay: 'Մենք կկապվենք Ձեզ հետ հնարավորինս շուտ՝ կճշտենք վճարումը և կուղարկենք հրավերի հղումը։',
    accepted: 'Պատվերը ընդունված է', acceptedText: 'Հնարավորինս շուտ կկապվենք Ձեզ հետ՝ վճարումը համաձայնեցնելու համար։', writeUs: 'Կամ գրեք մեզ',
    notFound: 'Պատվերը չի գտնվել։ Ստուգեք հղումը։', order: 'Պատվեր', retry: 'Փորձել կրկին', viewCollection: 'Դիտել հավաքածուն',
    loading: 'Բեռնվում է…', testNote: 'Թեստային վճարում · իրական գումար չի գանձվել', reason: 'Պատճառ՝',
    redirecting: 'Ուղղորդում ենք վճարման էջ…', pay: (a) => `Վճարել ${a}`,
    wbEyebrow: 'Մաղթանքների գիրք', wbTitle: 'Ձեր հյուրերի մաղթանքները', wbText: 'Հյուրերի թողած մաղթանքները տեսնում եք միայն Դուք։ Կարող եք թաքցնել որևէ մեկը, ներբեռնել կամ տպել։', wbOpen: 'Բացել գիրքը',
    manageEyebrow: 'Անձնական հրավերներ', manageTitle: 'Ուղարկեք յուրաքանչյուր հյուրին իր հրավերը',
    manageText: 'Ձեր վահանակում ավելացրեք հյուրերին․ յուրաքանչյուրը կստանա իր անունով հրավեր, իսկ Դուք կտեսնեք, թե ով է բացել և ինչ է պատասխանել։',
    manageBtn: 'Բացել վահանակը', linkedText: 'Պատվերը կապված է Ձեր վահանակի հետ․ հյուրերի նոր պատասխանները այնտեղ են։',
  },
  ru: {
    invitation: 'Приглашение', linkLabel: 'Ссылка на приглашение', yourInvitation: 'Ваше приглашение', sendLink: 'Отправьте эту ссылку гостям',
    copied: 'Скопировано', copy: 'Копировать', share: 'Поделиться', openInvitation: 'Открыть приглашение',
    changeLink: 'Изменить ссылку', saveLink: 'Сохранить', savingLink: 'Сохраняем…', cancelLink: 'Отмена',
    linkRule: 'Строчные латинские буквы, цифры и «-», 3–60 символов.',
    linkWarn: 'Если старую ссылку уже отправили гостям, она перестанет работать.', linkErr: 'Ссылка не изменилась. Попробуйте ещё раз.',
    paidEyebrow: 'Оплата подтверждена', thanks: (n) => `Спасибо, ${n}`,
    waitEyebrow: 'Ждём подтверждения', notYet: 'Оплата ещё не подтверждена',
    notYetText: 'Если Вы уже оплатили, оплата подтвердится в течение нескольких минут — обновите страницу. Если нет, Вы можете оплатить ниже.',
    checking: 'Проверяем оплату', checkingText: 'Обычно это занимает несколько секунд. Страница обновится сама.',
    failEyebrow: 'Оплата не прошла', failed: 'Оплата не удалась',
    failedText: 'Оплата не подтвердилась. Заказ сохранён — можно попробовать ещё раз тем же или другим способом.',
    cancelled: 'Оплата отменена', cancelledText: 'Вы вышли со страницы оплаты, не оплатив заказ. Заказ сохранён, оплатить его можно в любой момент.',
    refundEyebrow: 'Возврат', refunded: 'Деньги возвращены', refundedText: 'Оплата по этому заказу возвращена. Если есть вопросы, напишите нам.',
    requestEyebrow: 'Заявка получена', requestText: 'Мы свяжемся с Вами, чтобы согласовать цену и детали.',
    placedEyebrow: 'Заказ оформлен', toPay: 'Осталось оплатить', toPayText: 'Выберите способ оплаты, чтобы подтвердить заказ.',
    contactPay: 'Мы свяжемся с Вами как можно скорее, уточним оплату и пришлём ссылку на приглашение.',
    accepted: 'Заказ принят', acceptedText: 'Мы свяжемся с Вами как можно скорее, чтобы согласовать оплату.', writeUs: 'Или напишите нам',
    notFound: 'Заказ не найден. Проверьте ссылку.', order: 'Заказ', retry: 'Попробовать ещё раз', viewCollection: 'Смотреть коллекцию',
    loading: 'Загрузка…', testNote: 'Тестовая оплата · реальные деньги не списаны', reason: 'Причина:',
    redirecting: 'Переходим на страницу оплаты…', pay: (a) => `Оплатить ${a}`,
    wbEyebrow: 'Книга пожеланий', wbTitle: 'Пожелания ваших гостей', wbText: 'Пожелания гостей видите только вы. Можно скрыть любое, скачать или распечатать.', wbOpen: 'Открыть книгу',
    manageEyebrow: 'Личные приглашения', manageTitle: 'Отправьте каждому гостю его приглашение',
    manageText: 'Добавьте гостей в личном кабинете: каждый получит приглашение со своим именем, а Вы увидите, кто открыл его и что ответил.',
    manageBtn: 'Открыть кабинет', linkedText: 'Заказ связан с Вашим кабинетом — новые ответы гостей теперь там.',
  },
  en: {
    invitation: 'Invitation', linkLabel: 'Invitation link', yourInvitation: 'Your invitation', sendLink: 'Send this link to your guests',
    copied: 'Copied', copy: 'Copy', share: 'Share', openInvitation: 'Open the invitation',
    changeLink: 'Change the link', saveLink: 'Save', savingLink: 'Saving…', cancelLink: 'Cancel',
    linkRule: 'Lowercase Latin letters, digits and “-”, 3–60 characters.',
    linkWarn: 'If you have already sent the old link to guests, it will stop working.', linkErr: 'The link was not changed. Please try again.',
    paidEyebrow: 'Payment confirmed', thanks: (n) => `Thank you, ${n}`,
    waitEyebrow: 'Awaiting confirmation', notYet: 'Payment not confirmed yet',
    notYetText: 'If you’ve already paid, it will be confirmed within a few minutes — refresh the page. If not, you can pay below.',
    checking: 'Checking your payment', checkingText: 'This usually takes a few seconds. The page will update by itself.',
    failEyebrow: 'Payment not completed', failed: 'Payment failed',
    failedText: 'The payment wasn’t confirmed. Your order is saved — you can try again with the same or another method.',
    cancelled: 'Payment cancelled', cancelledText: 'You left the payment page without paying. Your order is saved and you can pay at any time.',
    refundEyebrow: 'Refund', refunded: 'Payment refunded', refundedText: 'The payment for this order has been refunded. If you have any questions, write to us.',
    requestEyebrow: 'Request received', requestText: 'We’ll be in touch to confirm the price and details.',
    placedEyebrow: 'Order placed', toPay: 'One step left: payment', toPayText: 'Choose a payment method to confirm your order.',
    contactPay: 'We’ll get in touch as soon as possible to arrange payment and send you the invitation link.',
    accepted: 'Order received', acceptedText: 'We’ll get in touch as soon as possible to arrange payment.', writeUs: 'Or write to us',
    notFound: 'Order not found. Please check the link.', order: 'Order', retry: 'Try again', viewCollection: 'View the collection',
    loading: 'Loading…', testNote: 'Test payment · no real money was charged', reason: 'Reason:',
    redirecting: 'Taking you to the payment page…', pay: (a) => `Pay ${a}`,
    wbEyebrow: 'Wishes book', wbTitle: 'Your guests’ wishes', wbText: 'Only you can see the wishes your guests leave. Hide any of them, download or print them.', wbOpen: 'Open the book',
    manageEyebrow: 'Personal invitations', manageTitle: 'Send each guest their own invitation',
    manageText: 'Add your guests in your dashboard: each one gets an invitation with their name, and you see who opened it and what they answered.',
    manageBtn: 'Open your dashboard', linkedText: 'This order is linked to your dashboard — new answers from guests are there now.',
  },
}

const POLL_MS = 3000
const MAX_POLLS = 40 // ~2 minutes

// The paid order's invitation link, ready to send to guests. The customer
// can change its part with the names (siloona.am/i/anna-aram-7k2p).
function ShareInvitation({ code, id, token, onLink }) {
  const t = useText(TEXT)
  const url = `${window.location.origin}/i/${code}`
  const shown = url.replace(/^https?:\/\//, '')
  const [copied, setCopied] = useState(false)
  const [edit, setEdit] = useState(null)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const value = (edit || '').trim().toLowerCase()
  const save = async (e) => {
    e.preventDefault()
    if (!isLinkSlug(value) || saving) return
    setSaving(true); setErr('')
    try {
      const r = await fetch('/api/orders/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'set_link', id, t: token, slug: value }) })
      const out = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(out.message || t.linkErr)
      onLink(out.slug)
      setEdit(null)
    } catch (x) { setErr(x.message || t.linkErr) } finally { setSaving(false) }
  }
  const text = t.invitation
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard blocked — the link is visible to select */ }
  }
  const share = () => navigator.share({ title: text, url }).catch(() => {})
  return (
    <section className="co-share" aria-label={t.linkLabel}>
      <p className="eyebrow">{t.yourInvitation}</p>
      <h2>{t.sendLink}</h2>
      {edit === null ? (
        <>
          <div className="co-link">
            <a href={url} target="_blank" rel="noopener noreferrer">{shown}</a>
            <button type="button" onClick={copy}>{copied ? t.copied : t.copy}</button>
          </div>
          <button type="button" className="co-link-change" onClick={() => { setEdit(/^[0-9a-f]{12}$/.test(code) ? '' : code); setErr('') }}>{t.changeLink}</button>
        </>
      ) : (
        <form className="co-link-edit" onSubmit={save}>
          <div className="co-link">
            <span className="co-link-pre">{window.location.host}/i/</span>
            <input value={edit} onChange={(e) => { setEdit(e.target.value); setErr('') }} autoFocus placeholder="anna-aram" aria-label={t.linkLabel}
              autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={60} />
          </div>
          <p className={`co-link-note${(edit && !isLinkSlug(value)) || err ? ' bad' : ''}`} role={err ? 'alert' : undefined}>
            {err || (edit && !isLinkSlug(value) ? t.linkRule : t.linkWarn)}
          </p>
          <div className="co-share-btns">
            <button type="submit" className="btn btn-primary" disabled={!isLinkSlug(value) || saving} aria-busy={saving}>{saving ? t.savingLink : t.saveLink}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>{t.cancelLink}</button>
          </div>
        </form>
      )}
      {edit === null && <div className="co-share-btns">
        {typeof navigator !== 'undefined' && navigator.share && <button type="button" className="btn btn-primary" onClick={share}>{t.share}</button>}
        <a className="btn btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(`${text}
${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn btn-ghost" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Telegram</a>
        <a className="btn btn-ghost" href={url} target="_blank" rel="noopener noreferrer">{t.openInvitation}</a>
      </div>}
    </section>
  )
}

// Paid: the way into the customer's dashboard (guest list, personal links,
// answers), right under the title so it isn't missed — /dashboard?claim=…
// links the order once they sign in.
function ManageGuests({ id, token, linked }) {
  const t = useText(TEXT)
  const href = linked ? '/dashboard' : `/dashboard?claim=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`
  return (
    <section className="co-dash" aria-label={t.manageEyebrow}>
      <p className="eyebrow">{t.manageEyebrow}</p>
      <h2>{t.manageTitle}</h2>
      <p>{linked ? t.linkedText : t.manageText}</p>
      <a className="btn co-dash-btn" href={href}>{t.manageBtn} →</a>
    </section>
  )
}

function stateCopy(d, pollsDone, t) {
  const first = d.customerName.split(' ')[0]
  // only a payment really going on now is «being checked»; one left on
  // the bank's page is an unpaid order
  const status = d.paymentStatus === 'pending' && !d.payingNow ? 'unpaid' : d.paymentStatus
  switch (status) {
    case 'paid':
      return { tone: 'ok', eyebrow: t.paidEyebrow, title: t.thanks(first) }
    case 'pending':
      return pollsDone
        ? { tone: 'wait', eyebrow: t.waitEyebrow, title: t.notYet, text: t.notYetText }
        : { tone: 'wait', eyebrow: t.waitEyebrow, title: t.checking, text: t.checkingText }
    case 'failed':
      return { tone: 'bad', eyebrow: t.failEyebrow, title: t.failed, text: t.failedText }
    case 'cancelled':
      return { tone: 'bad', eyebrow: t.failEyebrow, title: t.cancelled, text: t.cancelledText }
    case 'refunded':
      return { tone: 'muted', eyebrow: t.refundEyebrow, title: t.refunded, text: t.refundedText }
    default: // unpaid
      if (d.amount == null) {
        return { tone: 'ok', eyebrow: t.requestEyebrow, title: t.thanks(first), text: t.requestText }
      }
      return d.methods.length
        ? { tone: 'wait', eyebrow: t.placedEyebrow, title: t.toPay, text: t.toPayText }
        // no online payment (orders as requests): we get in touch
        : { tone: 'ok', eyebrow: t.placedEyebrow, title: t.accepted, text: t.acceptedText }
  }
}

export default function CheckoutResult() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { lang, to } = useLang()
  const t = useText(TEXT)
  const fromUrl = params.get('order') && params.get('t')
  const last = fromUrl ? null : recallOrder()
  const id = fromUrl ? params.get('order') : last?.orderId
  const token = fromUrl ? params.get('t') : last?.token

  const [data, setData] = useState(null)
  const [err, setErr] = useState(id && token ? '' : t.notFound)
  const [polls, setPolls] = useState(0)
  const [method, setMethod] = useState(null)
  const [busy, setBusy] = useState(false)
  const [payErr, setPayErr] = useState('')
  const alive = useRef(true)

  const load = useCallback(async () => {
    try {
      const d = await getOrderStatus(id, token)
      if (!alive.current) return
      setData(d)
      // A real order, so it shows on «Իմ պատվերները» on this device too.
      rememberOrder(id, token)
      setMethod((m) => m || paymentChoices(d.methods)[0] || null)
      setErr('')
    } catch (e) {
      if (alive.current) setErr(e.message)
    }
  }, [id, token])

  useEffect(() => {
    alive.current = true
    if (id && token) load()
    // Put the order in the address bar so the page can be bookmarked.
    if (!fromUrl && id && token) navigate(to(orderLink(id, token)), { replace: true })
    return () => { alive.current = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load])

  useEffect(() => {
    if (data?.paymentStatus !== 'pending' || !data.payingNow || polls >= MAX_POLLS) return
    const h = setTimeout(() => { setPolls((n) => n + 1); load() }, POLL_MS)
    return () => clearTimeout(h)
  }, [data, polls, load])

  useEffect(() => {
    const onShow = (e) => { if (e.persisted) { setBusy(false); load() } }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [load])

  async function pay() {
    setPayErr('')
    setBusy(true)
    try {
      const r = await startPayment(id, token, method)
      if (r.alreadyPaid || !goToProvider(r)) { setBusy(false); load() }
    } catch (e) {
      setBusy(false)
      setPayErr(e.message)
      load()
    }
  }

  if (err && !data) {
    return (
      <main className="co co-result">
        <div className="wrap co-empty">
          <p className="eyebrow">{t.order}</p>
          <h1>{err}</h1>
          <div className="co-actions center">
            {id && token && <button type="button" className="btn btn-ghost" onClick={load}>{t.retry}</button>}
            <Link className="btn btn-primary" to={to('/invitations')}>{t.viewCollection}</Link>
          </div>
        </div>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="co co-result">
        <div className="wrap co-empty"><span className="co-spin lg" aria-hidden="true" /><p className="co-note center">{t.loading}</p></div>
      </main>
    )
  }

  const design = findDesign(data.designId)
  const copy = stateCopy(data, polls >= MAX_POLLS, t)
  const pendingLive = data.paymentStatus === 'pending' && data.payingNow && polls < MAX_POLLS
  // no online payment switched on: how to reach us, for an order still to pay
  const contactUs = !data.methods.length && !['paid', 'refunded'].includes(data.paymentStatus) && data.orderStatus !== 'cancelled'
  const showPay = data.canPay && data.methods.length > 0 && !pendingLive
  const showPreview = design?.previewSlug && data.preview && data.paymentStatus !== 'refunded' && data.orderStatus !== 'cancelled'

  return (
    <main className="co co-result">
      <div className="wrap">
        {/* with the invitation's preview: the phone beside the rest on wide screens */}
        <article className={`co-card tone-${copy.tone}${showPreview ? ' co-card-side' : ''}`} aria-live="polite">
          <div className="co-mark" aria-hidden="true">
            {copy.tone === 'ok' ? (
              <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" /><path d="m15 24.5 6 6 12-13" /></svg>
            ) : copy.tone === 'bad' ? (
              <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" /><path d="M17 17l14 14M31 17 17 31" /></svg>
            ) : pendingLive ? (
              <span className="co-spin lg" />
            ) : (
              <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" /><path d="M24 13v12l7 5" /></svg>
            )}
          </div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          {copy.text && <p className="co-lede">{copy.text}</p>}
          {data.provider === 'test' && data.paymentStatus !== 'unpaid' && <p className="co-test-note">{t.testNote}</p>}
          {data.lastError && ['failed', 'cancelled'].includes(data.paymentStatus) && (
            <p className="co-reason">{t.reason} {data.lastError}</p>
          )}

          {/* first thing after the title: the way into the dashboard */}
          {CUSTOMER_DASHBOARD && data.invitationCode && design?.previewSlug && <ManageGuests id={id} token={token} linked={data.linked} />}

          {contactUs && (
            <div className="co-contact">
              <p className="co-contact-h">{t.writeUs}</p>
              <div className="co-contact-row">
                {CONTACTS.map((c) => (
                  <a key={c.id} className="co-contact-btn" href={c.href} {...(opensTab(c.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <ContactIcon id={c.id} /><span>{c.name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
          {data.invitationCode && design?.previewSlug && <ShareInvitation code={data.invitationLink || data.invitationCode} id={id} token={token} onLink={(slug) => setData((d) => ({ ...d, invitationLink: slug }))} />}
          {showPreview && (
            <OrderPreview slug={design.previewSlug} preview={data.preview} paid={data.paymentStatus === 'paid'} />
          )}
          {/* add-ons whose data the couple fills in here (CoupleSetup.jsx) */}
          {data.invitationCode && data.setup?.seating && <SeatingSetup id={id} token={token} eventDate={data.preview?.customization?.eventDate} />}
          {data.invitationCode && data.setup?.guests && <GuestsSetup id={id} token={token} code={data.invitationLink || data.invitationCode} />}
          {data.invitationCode && data.setup?.liveSchedule && design?.previewSlug && <LiveHint slug={design.previewSlug} preview={data.preview} />}
          {data.invitationCode && Array.isArray(data.rsvpQuestions) && (
            <RsvpQuestions id={id} token={token} questions={data.rsvpQuestions} onSaved={(qs) => setData((d) => ({ ...d, rsvpQuestions: qs }))} />
          )}
          {data.invitationCode && data.thankYou && (
            <ThankYouEditor id={id} token={token} value={data.thankYou} eventDate={data.preview?.customization?.eventDate} />
          )}
          {data.invitationCode && data.wishesBook && (
            <section className="co-share" aria-labelledby="co-wb-h">
              <p className="eyebrow">{t.wbEyebrow}</p>
              <h2 id="co-wb-h">{t.wbTitle}</h2>
              <p className="co-share-note">{t.wbText}</p>
              <div className="co-share-btns"><Link className="btn btn-primary" to={to(`/checkout/wishes?order=${id}&t=${token}`)}>{t.wbOpen}</Link></div>
            </section>
          )}
          {showPay && (
            <div className="co-retry">
              <PaymentMethods methods={paymentChoices(data.methods)} value={method} onChange={setMethod} disabled={busy} />
              {payErr && <p className="co-alert" role="alert">{payErr}</p>}
              <button type="button" className="btn btn-primary co-pay" onClick={pay} disabled={busy || !method} aria-busy={busy}>
                {busy ? <><span className="co-spin" aria-hidden="true" />{t.redirecting}</> : t.pay(formatPrice(data.amount, lang))}
              </button>
              <SecureNote test={isTestChoice(method)} />
            </div>
          )}

        </article>
      </div>
    </main>
  )
}
