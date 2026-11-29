// node --test tests/sendkit/sendKit.test.js   (no dependencies)
import test from 'node:test'
import assert from 'node:assert/strict'
import { TEMPLATES, channelLinks, fillTemplate, filterGuests, loadSent, phoneDigits, saveSent } from '../../src/site/checkout/sendMessages.js'

const LINK = 'https://siloona.am/i/abc123def456/TOKEN0123456789abcdefgh'

test('the template takes the guest name and their link', () => {
  const s = fillTemplate(TEMPLATES.hy.invite, { name: 'Արամ և Անի', link: LINK })
  assert.ok(s.includes('Սիրելի Արամ և Անի'))
  assert.ok(s.endsWith(LINK))
  assert.ok(!s.includes('{'))
})

test('a template the couple wrote without {link} still carries the link', () => {
  assert.equal(fillTemplate('Բարև {name}', { name: 'Լիլիթ', link: LINK }), `Բարև Լիլիթ ${LINK}`)
})

test('all three languages have both messages with both placeholders', () => {
  for (const lang of ['hy', 'ru', 'en']) for (const kind of ['invite', 'reminder']) {
    assert.ok(TEMPLATES[lang][kind].includes('{name}') && TEMPLATES[lang][kind].includes('{link}'), `${lang}.${kind}`)
  }
})

test('Armenian phone numbers in the ways people write them', () => {
  assert.equal(phoneDigits('+374 91 12-34-56'), '37491123456')
  assert.equal(phoneDigits('091 123456'), '37491123456')
  assert.equal(phoneDigits('91123456'), '37491123456')
  assert.equal(phoneDigits('0037491123456'), '37491123456')
  assert.equal(phoneDigits('+7 912 345 67 89'), '79123456789')
  assert.equal(phoneDigits('123'), null)
  assert.equal(phoneDigits(''), null)
  assert.equal(phoneDigits(null), null)
})

test('channel links: with a phone the chat opens with that guest', () => {
  const text = fillTemplate(TEMPLATES.en.invite, { name: 'Ani', link: LINK })
  const l = channelLinks({ text, link: LINK, phone: '091 123456' })
  assert.ok(l.whatsapp.startsWith('https://wa.me/37491123456?text='))
  assert.equal(decodeURIComponent(l.whatsapp.split('text=')[1]), text)
  assert.ok(l.sms.startsWith('sms:+37491123456?&body='))
  assert.ok(l.viber.startsWith('viber://forward?text='))
  // Telegram: the link is the url, not repeated inside the text
  const tg = new URL(l.telegram)
  assert.equal(tg.searchParams.get('url'), LINK)
  assert.ok(!tg.searchParams.get('text').includes(LINK))
  assert.ok(tg.searchParams.get('text').startsWith('Dear Ani'))
})

test('channel links: without a phone the couple picks the contact', () => {
  const l = channelLinks({ text: 'hi', link: '', phone: null })
  assert.equal(l.whatsapp, 'https://wa.me/?text=hi')
  assert.equal(l.sms, 'sms:?&body=hi')
})

test('tabs: not sent yet, and sent without a reply', () => {
  const guests = [{ token: 'a', reply: null }, { token: 'b', reply: 'confirmed' }, { token: 'c', reply: null }]
  const sent = { a: 1, b: 2 }
  assert.deepEqual(filterGuests(guests, sent, 'all').map((g) => g.token), ['a', 'b', 'c'])
  assert.deepEqual(filterGuests(guests, sent, 'unsent').map((g) => g.token), ['c'])
  assert.deepEqual(filterGuests(guests, sent, 'noreply').map((g) => g.token), ['a'])
})

test('sent marks are kept per order and survive a broken storage', () => {
  const mem = new Map()
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }
  saveSent('order-1', { a: 123 }, storage)
  assert.deepEqual(loadSent('order-1', storage), { a: 123 })
  assert.deepEqual(loadSent('order-2', storage), {})
  const broken = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
  assert.deepEqual(loadSent('order-1', broken), {})
  assert.doesNotThrow(() => saveSent('order-1', {}, broken))
})

test('server: the couple’s guest list carries phone and the reply from that guest’s own link', async () => {
  const { guestsView } = await import('../../api/_lib/coupleSetup.js')
  const store = {
    // newest first, as the stores return them
    listRsvps: async () => [
      { guest_id: 'g1', status: 'declined' },
      { guest_id: 'g1', status: 'confirmed' },
      { guest_id: null, status: 'confirmed' },
    ],
  }
  const list = [
    { id: 'g1', display_name: 'Արամ', token: 't1', phone: '+37491000000' },
    { id: 'g2', display_name: 'Լիլիթ', token: 't2', phone: null },
  ]
  const { guests } = await guestsView(store, { id: 'inv' }, list)
  assert.deepEqual(guests, [
    { name: 'Արամ', token: 't1', phone: '+37491000000', reply: 'declined' },
    { name: 'Լիլիթ', token: 't2', phone: null, reply: null },
  ])
  assert.ok(!JSON.stringify(guests).includes('g1'), 'internal ids never leave the server')
})
