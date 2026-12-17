import { addonName } from '../../src/site/addons.js'
import { favorById } from '../../src/site/favors.js'

// Tells Siloona about new orders, custom-design requests and payments in
// Telegram — optional: set TELEGRAM_BOT_TOKEN (from @BotFather) and
// TELEGRAM_CHAT_ID (your chat or group) to turn it on. Without them it
// does nothing. A failure here never breaks the request that caused it.

// Two tries, each up to 4 s: a slow or busy moment at Telegram (a timeout,
// a 5xx, 429 «too many requests») no longer loses the message; together
// they stay well within the request's own time limit. A 400/401/403 is a
// wrong token or chat id — trying again can't help.
const TIMEOUT_MS = 4000
const ATTEMPTS = 2
const MAX_TEXT = 4000 // Telegram's limit is 4096

export const notifyEnabled = () => !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)

async function sendOnce(body) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: ctrl.signal,
    })
    if (r.ok) return { ok: true }
    const data = await r.json().catch(() => null)
    console.error('[notify] telegram answered', r.status, data?.description || '')
    return { ok: false, status: r.status, retryAfter: data?.parameters?.retry_after }
  } catch (e) {
    console.error('[notify] not sent:', e.name === 'AbortError' ? 'timeout' : e.message)
    return { ok: false }
  } finally {
    clearTimeout(timer)
  }
}

// → whether the message reached Telegram.
export async function notify(text) {
  if (!notifyEnabled()) return false
  return notifyChat(process.env.TELEGRAM_CHAT_ID, text)
}

// The same, to any chat of the bot's (a couple's own, coupleBot.js).
export async function notifyChat(chatId, text) {
  if (!process.env.TELEGRAM_BOT_TOKEN || !chatId) return false
  const t = String(text || '')
  const body = JSON.stringify({ chat_id: chatId, text: t.length > MAX_TEXT ? `${t.slice(0, MAX_TEXT)}…` : t, disable_web_page_preview: true })
  for (let i = 0; i < ATTEMPTS; i++) {
    const r = await sendOnce(body)
    if (r.ok) return true
    if (r.status && r.status !== 429 && r.status < 500) return false
    if (i < ATTEMPTS - 1) await new Promise((res) => setTimeout(res, Math.min(2000, (r.retryAfter || 0.6) * 1000)))
  }
  return false
}

const amd = (n) => (n == null ? 'գինը ճշտվում է' : `${Number(n).toLocaleString('ru-RU')} ֏`)

const LANG_HY = { hy: 'հայերեն', ru: 'ռուսերեն', en: 'անգլերեն' }
const OPTION_HY = { diy: 'Ինքս կլրացնեմ', assisted: 'Siloona-ն պատրաստում է' }

// The add-ons chosen at checkout (orders.addons), one per line; «Լրացուցիչ
// լեզու» with the languages it was ordered for.
function addonLines(addons) {
  if (!Array.isArray(addons) || !addons.length) return []
  return ['➕ Հավելումներ՝', ...addons.map((a) => {
    const langs = Array.isArray(a.langs) && a.langs.length ? ` (${a.langs.map((l) => LANG_HY[l] || l).join(', ')})` : ''
    return `   · ${addonName(a.id)}${langs} — ${amd(a.price)}`
  })]
}

// Whether the customer's own edits came with the order (anything beyond
// the invitation's language). A «do it yourself» order without them is
// flagged so Siloona knows the invitation is still empty.
function draftLine(order) {
  const content = order.customization?.content
  const edited = content && typeof content === 'object' && Object.keys(content).some((k) => k !== 'lang')
  if (edited) return '✏️ Կցված է հաճախորդի խմբագրած հրավերը'
  return order.design_option === 'diy' ? '✏️ Հրավերը դեռ չի լրացվել' : ''
}

// The customer's own order page (checkout/CheckoutResult.jsx): the link
// Siloona sends the customer in a messenger, so they can come back to the
// order from any device. Empty when the site address isn't set.
export function orderPageUrl(order, siteUrl) {
  if (!siteUrl || !order?.id || !order?.access_token) return ''
  return `${siteUrl}/checkout/result?order=${encodeURIComponent(order.id)}&t=${encodeURIComponent(order.access_token)}`
}
const orderPageLine = (order, siteUrl) => {
  const url = orderPageUrl(order, siteUrl)
  return url ? `🔗 Պատվերի էջը (հաճախորդի համար)՝ ${url}` : ''
}

const LANG_NAME_HY = { hy: 'Հայերեն', ru: 'Ռուսերեն', en: 'Անգլերեն' }

// The colours the customer picked on the preview (content.palette), for a
// design that offers a choice of colours.
function paletteLine(order) {
  const id = order.customization?.content?.palette
  if (!id || typeof id !== 'string') return ''
  return `🎨 Գույնը՝ ${id.slice(0, 40)}`
}

// «🎁 Տարոսիկների հարցում» — a request from the /favors page.
export function favorsText(order, siteUrl) {
  const z = order.customization || {}
  const items = (Array.isArray(z.items) ? z.items : []).map((id) => favorById(id)?.name.hy || id)
  return [
    `🎁 Տարոսիկների հարցում · № ${order.order_number}`,
    `Ապրանքներ՝ ${items.length ? items.join(', ') : '—'}`,
    `Քանակ՝ ${z.quantity || '—'}`,
    `Ամսաթիվ՝ ${z.eventDate || '—'}`,
    `👤 ${order.customer_name}`,
    `📞 ${order.customer_phone}`,
    order.customer_contact ? `💬 Կապ՝ ${order.customer_contact}` : '',
    `Լեզու՝ ${LANG_NAME_HY[z.lang] || LANG_NAME_HY.hy}`,
    siteUrl ? `${siteUrl}/dashboard#orders` : '',
  ].filter(Boolean).join('\n')
}

export function orderText(order, siteUrl) {
  if (order.customization?.request === 'favors') return favorsText(order, siteUrl)
  const custom = order.customization?.request === 'custom'
  const lines = [
    custom ? `✳️ Նոր հայտ՝ անհատական դիզայն · № ${order.order_number}` : `🆕 Նոր պատվեր № ${order.order_number}`,
    `👤 ${order.customer_name}`,
    `📞 ${order.customer_phone}`,
    order.customer_contact ? `💬 Կապ՝ ${order.customer_contact}` : '',
    order.customer_email ? `✉️ ${order.customer_email}` : '',
    custom ? `Միջոցառում՝ ${order.customization.eventType || '—'}` : `Դիզայն՝ ${order.design_id} · ${order.design_option}${OPTION_HY[order.design_option] ? ` (${OPTION_HY[order.design_option]})` : ''}`,
    order.customization?.names ? `Անուններ՝ ${order.customization.names}` : '',
    order.customization?.eventDate ? `Ամսաթիվ՝ ${order.customization.eventDate}` : '',
    custom && order.customization.notes ? `Գաղափարը՝ ${order.customization.notes.slice(0, 300)}` : '',
    custom ? '' : draftLine(order),
    custom ? '' : paletteLine(order),
    ...addonLines(order.addons),
    order.print_interest ? '🖨 Հետաքրքրված է տպագրով և տարոսիկներով' : '',
    `Գումար՝ ${amd(order.amount)}`,
    orderPageLine(order, siteUrl),
    siteUrl ? `${siteUrl}/dashboard#orders` : '',
  ]
  return lines.filter(Boolean).join('\n')
}

export function paymentText(order, tx, status, siteUrl = '') {
  const what = status === 'paid' ? '✅ Վճարված' : '↩️ Վերադարձված'
  const test = tx.provider === 'test' ? ' (թեստ, իրական գումար չկա)' : ''
  const page = status === 'paid' ? orderPageLine(order, siteUrl) : ''
  return `${what}${test} · պատվեր № ${order.order_number}\n${order.customer_name} · ${amd(order.amount)} · ${tx.provider}${page ? `\n${page}` : ''}`
}
