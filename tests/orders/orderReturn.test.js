// «Իմ պատվերները» out of the navigation, /my-orders as a fallback page, the
// «Պահեք այս հղումը» tip on the order page, and the order page link in the
// Telegram messages. Components are rendered with react-dom/server
// (tests/_lib/renderSite.js) — no browser needed.
import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT, bundle, fakeStorage } from '../_lib/renderSite.js'

// a localStorage the components can read in Node
const ls = fakeStorage()
globalThis.localStorage = ls
const store = ls.map

const ENTRY = `
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import Header from './src/site/Header.jsx'
import Footer from './src/site/Footer.jsx'
import MyOrders from './src/site/pages/MyOrders.jsx'
import KeepLinkHint from './src/site/checkout/KeepLinkHint.jsx'
const at = (url, el) => renderToString(<StaticRouter location={url}>{el}</StaticRouter>)
export const header = (url) => at(url, <Header />)
export const footer = (url) => at(url, <Footer />)
export const myOrders = (url) => at(url, <MyOrders />)
export const hint = (url, orderId) => at(url, <KeepLinkHint orderId={orderId} />)
`

let ui
test.before(async () => { ui = await bundle(ENTRY) })

const LANGS = [['', 'Իմ պատվերները'], ['/ru', 'Мои заказы'], ['/en', 'My orders']]
const SAVED = JSON.stringify([{ orderId: '11111111-1111-4111-8111-111111111111', token: 'abc' }])

test('«Իմ պատվերները» is in neither the header (desktop + mobile menu) nor the footer, in all 3 languages', () => {
  for (const saved of [false, true]) {
    store.clear()
    if (saved) store.set('siloona:orders', SAVED) // the header used to show it once an order was saved
    for (const [p, label] of LANGS) {
      assert.ok(ui.header(`${p}/`).includes(`${p}/prices"`), 'the nav rendered')
      for (const html of [ui.header(`${p}/`), ui.footer(`${p}/`)]) {
        assert.doesNotMatch(html, /my-orders/, `${p || '/'} still links /my-orders`)
        assert.ok(!html.includes(label), `${p || '/'} still says «${label}»`)
      }
    }
  }
})

test('/my-orders without saved orders: «Ձեր պատվերը», where the link is, «Գրել մեզ», no paste field', () => {
  store.clear()
  const html = ui.myOrders('/my-orders')
  assert.match(html, /Ձեր պատվերը/)
  assert.match(html, /ուղարկել ենք մեսենջերով՝ Telegram, WhatsApp կամ Viber/)
  assert.match(html, /href="https:\/\/t\.me\/[^"]+"[^>]*>Գրել մեզ/)
  assert.match(html, /href="\/invitations"[^>]*>Դիտել հրավիրատոմսերը/)
  assert.doesNotMatch(html, /<input|<form|Ավելացնել/)
  assert.match(ui.myOrders('/ru/my-orders'), /Ваш заказ/)
  assert.match(ui.myOrders('/en/my-orders'), /Your order/)
})

test('/my-orders with saved orders: the list as before (loading first), still no paste field', () => {
  store.clear()
  store.set('siloona:orders', SAVED)
  const html = ui.myOrders('/my-orders')
  assert.match(html, /Իմ պատվերները/)
  assert.match(html, /Բեռնվում է/)
  assert.doesNotMatch(html, /<input|<form|Ձեր պատվերը/)
  // the saved orders themselves are left alone
  assert.equal(store.get('siloona:orders'), SAVED)
})

test('/my-orders still opens when storage is blocked', () => {
  ls.broken = true
  try { assert.match(ui.myOrders('/my-orders'), /Ձեր պատվերը/) } finally { ls.broken = false }
})

test('order page tip: shown, hidden for that order once closed, shown again if storage is blocked', () => {
  store.clear()
  const id = '22222222-2222-4222-8222-222222222222'
  const html = ui.hint('/checkout/result', id)
  assert.match(html, /Պահեք այս հղումը/)
  assert.match(html, /Պատճենել հղումը/)
  assert.doesNotMatch(html, /Ուղարկել ինձ/) // no navigator.share in Node: the button isn't shown
  assert.match(ui.hint('/ru/checkout/result', id), /Сохраните эту ссылку/)
  assert.match(ui.hint('/en/checkout/result', id), /Keep this link/)

  store.set(`siloona:keep-link-closed:${id}`, '1') // what ✕ stores
  assert.equal(ui.hint('/checkout/result', id), '')
  assert.match(ui.hint('/checkout/result', 'another-order'), /Պահեք այս հղումը/)

  ls.broken = true
  try { assert.match(ui.hint('/checkout/result', id), /Պահեք այս հղումը/) } finally { ls.broken = false }
})

test('Telegram: new-order and paid messages carry the full order page link', async () => {
  const { orderText, paymentText, orderPageUrl } = await import(pathToFileURL(path.join(ROOT, 'api/_lib/notify.js')).href)
  const order = {
    id: '33333333-3333-4333-8333-333333333333', access_token: 'tok123', order_number: 7, customer_name: 'Ա', customer_phone: '+374',
    design_id: 'wd-rouge', design_option: 'assisted', customization: {}, amount: 29000, addons: [],
  }
  const url = 'https://siloona.am/checkout/result?order=33333333-3333-4333-8333-333333333333&t=tok123'
  assert.equal(orderPageUrl(order, 'https://siloona.am'), url)
  assert.ok(orderText(order, 'https://siloona.am').includes(url))
  assert.ok(paymentText(order, { provider: 'arca' }, 'paid', 'https://siloona.am').includes(url))
  assert.ok(!paymentText(order, { provider: 'arca' }, 'refunded', 'https://siloona.am').includes(url))
  // no site address set: no half-made link
  assert.doesNotMatch(orderText(order, ''), /checkout\/result/)
  assert.doesNotMatch(paymentText(order, { provider: 'arca' }, 'paid'), /checkout\/result/)
})
