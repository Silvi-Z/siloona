// «Տարոսիկներ» (/favors): the page in 3 languages, hidden items only in dev,
// the empty state, the request form's required fields, and the request
// reaching POST /api/orders as type 'favors' with the server's protections.
import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT, bundle, fakeStorage } from '../_lib/renderSite.js'

// never message Telegram from a test
delete process.env.TELEGRAM_BOT_TOKEN
delete process.env.TELEGRAM_CHAT_ID
globalThis.localStorage = fakeStorage()

const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href)
const ENTRY = `
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import Favors from './src/site/pages/Favors.jsx'
import Footer from './src/site/Footer.jsx'
import FavorsRequestDialog, { favorsPayload } from './src/site/favors/FavorsRequestDialog.jsx'
import { visibleFavors } from './src/site/favors.js'
const at = (url, el) => renderToString(<StaticRouter location={url}>{el}</StaticRouter>)
export const page = (url, dev) => at(url, <Favors dev={dev} />)
export const footer = (url) => at(url, <Footer />)
export const dialog = (url, favors, initial) => at(url, <FavorsRequestDialog favors={favors} initial={initial} onClose={() => {}} />)
export { favorsPayload, visibleFavors }
`
let ui
test.before(async () => { ui = await bundle(ENTRY) })

const CONTACT = { name: 'Անի', phone: '+374 99 123456', channel: 'viber', consent: true }

test('hidden (example) items never show in production, and do on localhost', async () => {
  const { FAVORS, visibleFavors } = await mod('src/site/favors.js')
  assert.ok(FAVORS.length >= 3 && FAVORS.every((f) => f.hidden === true), 'the examples ship hidden')
  assert.deepEqual(visibleFavors(false), [])
  assert.equal(visibleFavors(true).length, FAVORS.length)
  const real = [...FAVORS, { id: 'real', name: { hy: 'Իրական' }, short: { hy: '' }, image: '/favors/x.webp', price: 2500, hidden: false }]
  assert.deepEqual(visibleFavors(false, real).map((f) => f.id), ['real'])
})

test('/favors opens in 3 languages; production shows the empty state, dev the examples with a label', () => {
  for (const [p, h1, soon] of [['', 'Տարոսիկներ', 'Հավաքածուն շուտով կհայտնվի'], ['/ru', 'Бонбоньерки', 'Коллекция скоро появится'], ['/en', 'Favors', 'The collection is coming soon']]) {
    const prod = ui.page(`${p}/favors`, false)
    assert.ok(prod.includes(h1), `${p} title`)
    assert.ok(prod.includes(soon), `${p} empty state`)
    assert.doesNotMatch(prod, /fv-grid|Օրինակ|Пример|>Example</)
    const dev = ui.page(`${p}/favors`, true)
    assert.match(dev, /class="fv-grid"/)
    assert.ok(!dev.includes(soon))
  }
  const dev = ui.page('/favors', true)
  assert.equal((dev.match(/class="fv-tag"/g) || []).length, 3)
  assert.match(dev, /Գինը՝ ըստ քանակի/) // price null → «by quantity»
  assert.match(dev, /href="\/invitations"[^>]*>Դիտել հրավերները/)
  assert.doesNotMatch(dev, /պրեմիում/i)
})

test('footer links /favors right after «Հրավերի քարտեր», in all 3 languages', () => {
  for (const [p, cards, favors] of [['', 'Հրավերի քարտեր', 'Տարոսիկներ'], ['/ru', 'Пригласительные открытки', 'Бонбоньерки'], ['/en', 'Invitation cards', 'Favors']]) {
    const html = ui.footer(`${p}/`)
    const i = html.indexOf(`>${cards}</a>`)
    const j = html.indexOf(`href="${p}/favors">${favors}</a>`)
    assert.ok(i > 0 && j > i, `${p} footer order`)
  }
})

test('the form: item chips (the one it opened from chosen), no chips without items, send disabled until required fields', async () => {
  const items = ui.visibleFavors(true)
  const html = ui.dialog('/favors', items, 'example-box')
  assert.equal((html.match(/type="checkbox" checked=""/g) || []).length, 1, 'only the item it opened from is ticked')
  assert.match(html, /<button type="button" class="om-next" disabled=""/)
  assert.doesNotMatch(ui.dialog('/favors', [], null), /Ապրանք</)

  const { contactErrors } = await mod('src/site/order/orderFlow.js')
  assert.deepEqual(Object.keys(contactErrors({})).sort(), ['channel', 'consent', 'name', 'phone'])
  assert.deepEqual(contactErrors(CONTACT), {})
})

test('the request reaches the API as type «favors», with no price; the server checks required fields', async () => {
  const { validateOrderInput, createOrder } = await mod('api/_lib/orders.js')
  const body = ui.favorsPayload({ items: ['example-box', 'example-candle'], quantity: '40', eventDate: '2027-06-12', ...CONTACT }, 'ru')
  assert.equal(body.designId, 'favors')
  assert.equal(body.amount, undefined)

  const rows = []
  const store = {
    getOrderByClientRef: async () => null,
    insertOrder: async (row) => { rows.push(row); return { order: { ...row, id: 'o1', order_number: 1 } } },
    logEvent: async () => {},
  }
  await createOrder(store, { ...body, clientRef: '55555555-5555-4555-8555-555555555555' }, null)
  assert.equal(rows.length, 1)
  assert.equal(rows[0].design_id, 'favors')
  assert.equal(rows[0].amount, null)
  assert.equal(rows[0].customer_contact, 'Viber')
  assert.deepEqual(rows[0].customization, { request: 'favors', items: ['example-box', 'example-candle'], quantity: 40, eventDate: '2027-06-12', lang: 'ru' })

  // required: name, phone, channel, consent
  for (const [patch, field] of [[{ name: '' }, 'name'], [{ phone: '12' }, 'phone'], [{ channel: '' }, 'contactVia'], [{ consent: false }, 'consent']]) {
    const b = ui.favorsPayload({ items: [], quantity: '', eventDate: '', ...CONTACT, ...patch }, 'hy')
    assert.throws(() => validateOrderInput(b), (e) => e.status === 422 && Object.hasOwn(e.fields, field), field)
  }
  // optional fields stay optional; nonsense in them is refused
  assert.doesNotThrow(() => validateOrderInput(ui.favorsPayload({ items: [], quantity: '', eventDate: '', ...CONTACT }, 'hy')))
  const bad = (customization) => validateOrderInput({ ...body, customization: { ...body.customization, ...customization } })
  assert.throws(() => bad({ items: ['no-such-item'] }), (e) => Object.hasOwn(e.fields, 'items'))
  assert.throws(() => bad({ quantity: 0 }), (e) => Object.hasOwn(e.fields, 'quantity'))
  assert.throws(() => bad({ eventDate: '12.06.2027' }), (e) => Object.hasOwn(e.fields, 'eventDate'))
  // the honeypot still rejects bots
  await assert.rejects(createOrder(store, { ...body, website: 'spam' }, null), (e) => e.status === 400)
})

test('Telegram: «🎁 Տարոսիկների հարցում» with items, quantity, date, name, phone, channel and language', async () => {
  const { orderText } = await mod('api/_lib/notify.js')
  const text = orderText({
    order_number: 9, customer_name: 'Անի', customer_phone: '+37499123456', customer_contact: 'Viber',
    customization: { request: 'favors', items: ['example-candle'], quantity: 40, eventDate: '2027-06-12', lang: 'en' },
  }, '')
  for (const s of ['🎁 Տարոսիկների հարցում · № 9', 'Ապրանքներ՝ Մոմ', 'Քանակ՝ 40', 'Ամսաթիվ՝ 2027-06-12', '👤 Անի', '📞 +37499123456', '💬 Կապ՝ Viber', 'Լեզու՝ Անգլերեն']) {
    assert.ok(text.includes(s), s)
  }
  assert.match(orderText({ order_number: 10, customer_name: 'Ա', customer_phone: '+1', customization: { request: 'favors', items: [], quantity: null, eventDate: '' } }, ''), /Ապրանքներ՝ —\nՔանակ՝ —\nԱմսաթիվ՝ —/)
})
