// The order modal's rules (src/site/order/orderFlow.js): steps, «Ոչ» by
// default, add-ons a design can't have, the extra-language price, the
// contact checks and where old /checkout links go.
// Run: npm run test:order
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PRINT_INTEREST, canContinue, chosenAddons, contactErrors, defaultLanguages, languageChoices,
  legacyCheckoutTarget, orderPayload, orderTotal, questionGroups, stepsFor, toggleLanguage,
} from '../../src/site/order/orderFlow.js'
import { ADDON_PRICES, ASSISTED_EXTRA, DESIGN_PRICES } from '../../src/site/prices.js'
import { SEATING_DESIGNS } from '../../src/site/addons.js'

const design = (id, kind = 'web') => ({ id, kind, available: true, pricing: DESIGN_PRICES[id] || { diy: null, assisted: null } })
const ids = (g) => g.questions.map((q) => q.id)

test('steps: the price and «Ավելացնե՞լ հավելումներ» → the question groups → contact', () => {
  assert.deepEqual(stepsFor('wd-velvet', 'diy', true), ['extras', 'guests', 'day', 'last', 'contact'])
  // «day» has only the wishes book now, and that is for weddings only
  assert.deepEqual(stepsFor('bd-animals', 'assisted', true), ['extras', 'guests', 'last', 'contact'])
  // «Ոչ» or not answered yet: straight from the question to the contact details
  assert.deepEqual(stepsFor('wd-velvet', 'diy', false), ['extras', 'contact'])
  assert.deepEqual(stepsFor('wd-velvet', 'diy'), ['extras', 'contact'])
  assert.equal(canContinue('extras', { wantAddons: null }), false)
  assert.equal(canContinue('extras', { wantAddons: false }), true)
})

test('«Լրացրեք մեր փոխարեն» (assisted) is always the design price + ASSISTED_EXTRA', () => {
  assert.equal(ASSISTED_EXTRA, 7000)
  for (const [id, p] of Object.entries(DESIGN_PRICES)) assert.equal(p.assisted, p.diy == null ? null : p.diy + ASSISTED_EXTRA, id)
  assert.deepEqual(DESIGN_PRICES['wd-velvet'], { diy: 12900, assisted: 19900 })
  assert.deepEqual(DESIGN_PRICES['wd-noir'], { diy: 19900, assisted: 26900 })
  // ticking the box changes the total by exactly the extra
  const d = design('wd-velvet')
  assert.equal(orderTotal(d, 'assisted', {}, []) - orderTotal(d, 'diy', {}, []), ASSISTED_EXTRA)
})

test('add-on questions are optional: an unanswered question is «Ոչ»', () => {
  for (const g of ['guests', 'day', 'last']) assert.equal(canContinue(g, {}), true)
  assert.deepEqual(chosenAddons('wd-velvet', 'diy', {}), [])
  assert.deepEqual(chosenAddons('wd-velvet', 'diy', { seating: false, wishes: true }), ['wishes'])
  assert.equal(orderTotal(design('wd-velvet'), 'diy', {}, []), DESIGN_PRICES['wd-velvet'].diy)
})

test('a design without «Ձեր սեղանը» is not asked about it; wishes only for weddings', () => {
  assert.ok(!SEATING_DESIGNS.includes('bd-animals'))
  const groups = questionGroups('bd-animals', 'diy')
  // (the personal greeting is part of every invitation now: never asked)
  assert.deepEqual(ids(groups.find((g) => g.id === 'guests')), ['extra_rsvp_question'])
  assert.ok(!groups.some((g) => g.id === 'day'), 'no wishes book, so no «day» step')
  // no longer offered anywhere
  for (const d of ['wd-velvet', 'bd-animals']) {
    const all = questionGroups(d, 'assisted').flatMap(ids)
    assert.ok(!all.includes('live_schedule') && !all.includes('thank_you_page'), d)
  }
  assert.ok(ids(questionGroups('wd-velvet', 'diy').find((g) => g.id === 'guests')).includes('seating'))
  // an answer to a question the design doesn't get is never counted
  assert.deepEqual(chosenAddons('bd-animals', 'diy', { seating: true }), [])
})

test('rush is only asked with «Siloona-ն թող պատրաստի»; print interest is always asked, never priced', () => {
  assert.ok(!ids(questionGroups('wd-velvet', 'diy').find((g) => g.id === 'last')).includes('rush'))
  assert.ok(ids(questionGroups('wd-velvet', 'assisted').find((g) => g.id === 'last')).includes('rush'))
  const last = questionGroups('bd-animals', 'diy').find((g) => g.id === 'last')
  assert.equal(last.questions.find((q) => q.id === PRINT_INTEREST).price, 0)
  assert.equal(orderTotal(design('bd-animals'), 'diy', { [PRINT_INTEREST]: true }, []), DESIGN_PRICES['bd-animals'].diy)
})

test('a group left with no question is skipped and the step count follows', () => {
  // a card design gets no feature add-ons, only print adaptation + print interest
  const steps = stepsFor('card-mouse', 'diy', true)
  assert.deepEqual(steps, ['extras', 'last', 'contact'])
})

test('prices come from prices.js; an option without a price counts as 0', () => {
  const d = design('wd-velvet')
  const answers = { seating: true, wishes: true, live_schedule: true }
  // a retired add-on answered «Այո» is never counted
  assert.equal(orderTotal(d, 'assisted', answers, []), DESIGN_PRICES['wd-velvet'].assisted + ADDON_PRICES.seating + ADDON_PRICES.wishes)
  // every design is priced now, so the rule is checked on one without a price
  const unpriced = { ...design('wd-sketch'), pricing: { diy: null, assisted: null } }
  assert.equal(orderTotal(unpriced, 'diy', {}, []), 0)
  assert.equal(orderTotal(unpriced, 'diy', { wishes: true }, []), ADDON_PRICES.wishes)
})

test('extra language: several languages, priced per language, the last one stays', () => {
  assert.deepEqual(languageChoices('hy'), ['ru', 'en'])
  assert.deepEqual(languageChoices('ru'), ['hy', 'en'])
  assert.deepEqual(defaultLanguages('hy'), ['ru'])
  assert.deepEqual(defaultLanguages('ru'), ['hy'])
  assert.deepEqual(toggleLanguage(['ru'], 'en'), ['ru', 'en'])
  assert.deepEqual(toggleLanguage(['ru', 'en'], 'ru'), ['en'])
  assert.deepEqual(toggleLanguage(['en'], 'en'), ['en'], 'the last language can not be removed')
  const d = design('wd-velvet')
  assert.equal(orderTotal(d, 'diy', { extra_language: true }, ['ru', 'en']), DESIGN_PRICES['wd-velvet'].diy + 2 * ADDON_PRICES.extra_language)
})

test('contact: name ≥ 2, the server phone rule, a channel and consent are all required', () => {
  const ok = { name: 'Լիլիթ', phone: '+374 99 123456', channel: 'viber', consent: true }
  assert.deepEqual(contactErrors(ok), {})
  assert.equal(canContinue('contact', ok), true)
  assert.ok(contactErrors({ ...ok, name: 'Լ' }).name)
  assert.ok(contactErrors({ ...ok, phone: '12345' }).phone)
  assert.ok(contactErrors({ ...ok, phone: '+374 99 12' }).phone)
  assert.ok(contactErrors({ ...ok, channel: '' }).channel)
  assert.ok(contactErrors({ ...ok, channel: 'email' }).channel)
  assert.ok(contactErrors({ ...ok, consent: false }).consent)
  assert.equal(canContinue('contact', { ...ok, consent: false }), false)
})

test('the request carries no amount; languages only with the extra-language add-on', () => {
  const contact = { name: ' Լիլիթ ', phone: '+374 99 123456', channel: 'call', consent: true }
  const p = orderPayload({ design: design('wd-velvet'), option: 'diy', answers: { wishes: true, [PRINT_INTEREST]: true }, languages: ['ru'], contact })
  assert.equal(p.amount, undefined)
  assert.deepEqual(p.addons, ['wishes'])
  assert.equal(p.extraLanguages, undefined)
  assert.equal(p.printInterest, true)
  assert.deepEqual(p.customer, { name: 'Լիլիթ', phone: '+374 99 123456', contactVia: 'call' })
  const q = orderPayload({ design: design('wd-velvet'), option: 'diy', answers: { extra_language: true }, languages: ['ru', 'en'], contact })
  assert.deepEqual(q.extraLanguages, ['ru', 'en'])
})

test('old /checkout links open the design page with the dialog and the option', () => {
  const d = design('wd-velvet')
  assert.equal(legacyCheckoutTarget(d, ''), '/invitations/design/wd-velvet?order=1')
  assert.equal(legacyCheckoutTarget(d, '?option=diy'), '/invitations/design/wd-velvet?order=1&option=diy')
  assert.equal(legacyCheckoutTarget(d, '?option=assisted'), '/invitations/design/wd-velvet?order=1&option=assisted')
  assert.equal(legacyCheckoutTarget(d, '?option=order'), '/invitations/design/wd-velvet?order=1&option=assisted')
  assert.equal(legacyCheckoutTarget(d, '?option=xyz'), '/invitations/design/wd-velvet?order=1')
  // a card opens the dialog on its own page; a card without one and unknown designs keep the old checkout
  assert.equal(legacyCheckoutTarget({ ...design('card-mouse', 'card'), previewRoute: '/invitations/preview/card-mouse' }, '?option=diy'), '/invitations/preview/card-mouse?order=1&option=diy')
  assert.equal(legacyCheckoutTarget(design('card-x', 'card'), ''), null)
  assert.equal(legacyCheckoutTarget(null, ''), null)
})

// The demo's own dates in a real invitation (src/site/demoDates.js): an
// order for 2027-01-20 with no reply deadline keeps none of the demos'
// deadlines («մինչև մայիսի 12-ը», «до 12 мая», «by May 12») in any design or
// language; «հունիսի 12-ին՝ ժամը 15:00-ին» becomes the real day and hour.
test('a real invitation keeps none of the demo deadlines', async () => {
  const { bundle } = await import('../_lib/renderSite.js')
  const m = await bundle(`
    export { orderInvitationContent } from './src/site/orderContent.js'
    export { hasDemoDeadline } from './src/site/demoDates.js'
    export { INVITATION_DEFAULTS, invitationLangs } from './src/site/invitationDefaults.js'
  `)
  const leaves = (v, out = []) => {
    if (typeof v === 'string') out.push(v)
    else if (v && typeof v === 'object') for (const x of Object.values(v)) leaves(x, out)
    return out
  }
  const left = []
  let checked = 0
  for (const slug of Object.keys(m.INVITATION_DEFAULTS)) {
    for (const lang of m.invitationLangs(slug)) {
      const c = m.orderInvitationContent(slug, { details: { eventDate: '2027-01-20', eventTime: '18:00' }, content: lang === 'hy' ? null : { lang } })
      checked++
      for (const s of leaves(c)) if (m.hasDemoDeadline(s)) left.push(`${slug}/${lang}: ${s}`)
    }
  }
  assert.ok(checked > 50)
  assert.deepEqual(left, [])
  // the day itself, with the real time; a deadline given by the customer is used
  const animals = m.orderInvitationContent('bd-animals', { details: { eventDate: '2027-01-20', eventTime: '18:00', deadline: '2027-01-10' }, content: null })
  assert.match(animals.rsvp.thanksYes, /հունվարի 20-ին՝ ժամը 18:00-ին/)
  assert.ok(leaves(m.orderInvitationContent('wd-cherry', { details: { eventDate: '2027-01-20', deadline: '2027-01-10' }, content: null })).some((s) => s.includes('մինչև հունվարի 10-ը')))
})
