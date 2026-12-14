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
import Header from './src/site/Header.jsx'
import Footer from './src/site/Footer.jsx'
import FavorsRequestDialog, { favorsPayload } from './src/site/favors/FavorsRequestDialog.jsx'
const at = (url, el) => renderToString(<StaticRouter location={url}>{el}</StaticRouter>)
export const page = (url, dev, list) => at(url, <Favors dev={dev} list={list} />)
export const header = (url) => at(url, <Header />)
export const footer = (url) => at(url, <Footer />)
export const dialog = (url, favors, initial) => at(url, <FavorsRequestDialog favors={favors} initial={initial} onClose={() => {}} />)
export { favorsPayload }
`
let ui
test.before(async () => { ui = await bundle(ENTRY) })

const CONTACT = { name: 'Անի', phone: '+374 99 123456', channel: 'viber', consent: true }
const L3 = (hy, ru, en) => ({ hy, ru, en })
// a fixed list, so these tests don't depend on what favors.js holds today
const LIST = [
  { id: 'priced', name: L3('Գնով', 'С ценой', 'Priced'), short: L3('մեկ տող', 'строка', 'a line'), image: '/favors/a.webp', price: 2500, priceNote: L3('1 հատի համար', 'за 1 шт.', 'per piece'), hidden: false },
  { id: 'by-qty', name: L3('Առանց գնի', 'Без цены', 'No price'), short: L3('մեկ տող', 'строка', 'a line'), image: '/favors/b.webp', price: null, hidden: false },
  { id: 'secret', name: L3('Թաքնված', 'Скрытый', 'Hidden'), short: L3('մեկ տող', 'строка', 'a line'), image: '/favors/c.webp', price: null, hidden: true },
]

test('every item in favors.js is complete, and its picture exists', async () => {
  const fs = await import('node:fs')
  const { FAVORS } = await mod('src/site/favors.js')
  assert.equal(new Set(FAVORS.map((f) => f.id)).size, FAVORS.length, 'ids are unique')
  for (const f of FAVORS) {
    for (const l of ['hy', 'ru', 'en']) assert.ok(f.name[l] && f.short[l], `${f.id} ${l}`)
    assert.ok(f.price === null || (Number.isInteger(f.price) && f.price > 0), `${f.id} price`)
    assert.equal(typeof f.hidden, 'boolean')
    assert.ok(fs.existsSync(path.join(ROOT, 'public', f.image)), `${f.id} picture ${f.image}`)
  }
})

test('hidden items never show in production, and do on localhost', async () => {
  const { visibleFavors } = await mod('src/site/favors.js')
  assert.deepEqual(visibleFavors(false, LIST).map((f) => f.id), ['priced', 'by-qty'])
  assert.deepEqual(visibleFavors(true, LIST).map((f) => f.id), ['priced', 'by-qty', 'secret'])
  const prod = ui.page('/favors', false, LIST)
  assert.doesNotMatch(prod, /Թաքնված|fv-tag/)
  const dev = ui.page('/favors', true, LIST)
  assert.match(dev, /Թաքնված/)
  assert.equal((dev.match(/class="fv-tag"/g) || []).length, 1, 'only the hidden item is labelled «Օրինակ»')
})

test('/favors opens in 3 languages: items with their price, or «by quantity», or the empty state', () => {
  for (const [p, h1, soon, qty, note] of [
    ['', 'Տարոսիկներ', 'Հավաքածուն շուտով կհայտնվի', 'Գինը՝ ըստ քանակի', '1 հատի համար'],
    ['/ru', 'Бонбоньерки', 'Коллекция скоро появится', 'Цена — по количеству', 'за 1 шт.'],
    ['/en', 'Favors', 'The collection is coming soon', 'Price depends on quantity', 'per piece'],
  ]) {
    const html = ui.page(`${p}/favors`, false, LIST)
    assert.ok(html.includes(`>${h1}</h1>`), `${p} title`)
    assert.match(html, /class="fv-grid"/)
    assert.ok(html.includes('2 500 ֏') && html.includes(note), `${p} price + note`)
    assert.ok(html.includes(qty), `${p} price by quantity`)
    assert.ok(!html.includes(soon))
    const empty = ui.page(`${p}/favors`, false, [])
    assert.ok(empty.includes(soon), `${p} empty state`)
    assert.doesNotMatch(empty, /fv-grid/)
  }
  const html = ui.page('/favors', false, LIST)
  assert.match(html, /href="\/invitations"[^>]*>Դիտել հրավերները/)
  assert.doesNotMatch(html, /պրեմիում/i)
})

test('the header and the footer link /favors, in all 3 languages', () => {
  for (const [p, cards, favors] of [['', 'Հրավերի քարտեր', 'Տարոսիկներ'], ['/ru', 'Пригласительные открытки', 'Бонбоньерки'], ['/en', 'Invitation cards', 'Favors']]) {
    assert.ok(ui.header(`${p}/`).includes(`href="${p}/favors"`), `${p} header`)
    const html = ui.footer(`${p}/`)
    const i = html.indexOf(`>${cards}</a>`)
    const j = html.indexOf(`href="${p}/favors">${favors}</a>`)
    assert.ok(i > 0 && j > i, `${p} footer: after «${cards}»`)
  }
})

test('the form: item select (the one it opened from chosen), no select without items, send disabled until required fields', async () => {
  const html = ui.dialog('/favors', LIST.slice(0, 2), 'by-qty')
  // the select starts closed, showing the item it opened from
  assert.match(html, /class="fv-select-btn" aria-expanded="false"/)
  assert.doesNotMatch(html, /fv-count/, 'one item chosen: no count badge')
  assert.match(ui.dialog('/favors', LIST.slice(0, 2), null), /class="fv-select-btn empty"/, 'nothing chosen: the placeholder')
  assert.match(html, /<button type="button" class="om-next" disabled=""/)
  assert.doesNotMatch(ui.dialog('/favors', [], null), /Ապրանք</)

  const { contactErrors } = await mod('src/site/order/orderFlow.js')
  assert.deepEqual(Object.keys(contactErrors({})).sort(), ['channel', 'consent', 'name', 'phone'])
  assert.deepEqual(contactErrors(CONTACT), {})
})

test('the request reaches the API as type «favors», with no price; the server checks required fields', async () => {
  const { validateOrderInput, createOrder } = await mod('api/_lib/orders.js')
  const { FAVORS } = await mod('src/site/favors.js')
  const [one, two] = FAVORS.map((f) => f.id)
  const body = ui.favorsPayload({ items: [one, two], quantity: '40', eventDate: '2027-06-12', ...CONTACT }, 'ru')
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
  assert.deepEqual(rows[0].customization, { request: 'favors', items: [one, two], quantity: 40, eventDate: '2027-06-12', lang: 'ru' })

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
  const { FAVORS } = await mod('src/site/favors.js')
  const text = orderText({
    order_number: 9, customer_name: 'Անի', customer_phone: '+37499123456', customer_contact: 'Viber',
    customization: { request: 'favors', items: [FAVORS[0].id], quantity: 40, eventDate: '2027-06-12', lang: 'en' },
  }, '')
  for (const s of ['🎁 Տարոսիկների հարցում · № 9', `Ապրանքներ՝ ${FAVORS[0].name.hy}`, 'Քանակ՝ 40', 'Ամսաթիվ՝ 2027-06-12', '👤 Անի', '📞 +37499123456', '💬 Կապ՝ Viber', 'Լեզու՝ Անգլերեն']) {
    assert.ok(text.includes(s), s)
  }
  assert.match(orderText({ order_number: 10, customer_name: 'Ա', customer_phone: '+1', customization: { request: 'favors', items: [], quantity: null, eventDate: '' } }, ''), /Ապրանքներ՝ —\nՔանակ՝ —\nԱմսաթիվ՝ —/)
})
