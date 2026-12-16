// One date for an event and its invitation (src/dashboard/data/designPrefill.js):
// the date, time and names edited in the invitation go to the event (not to
// the invitation's own edits); events saved before keep the invitation's
// value once; the RSVP deadline stays before the event. An order with no
// date makes an event with none (no invented date), saved as such.
// Run: node --test tests/dashboard/eventDates.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { bundle } from '../_lib/renderSite.js'

const m = await bundle(`
export { eventDesignContent, setDesignField, unifyEventDates } from './src/dashboard/data/designPrefill.js'
export { rowToEvent, setSyncClient, setSyncOwner, persistNow } from './src/dashboard/data/sync.js'
export { detailFields } from './src/site/invitationDetails.js'
export { getByPath } from './src/site/invitations/shared/pathUtils.js'
export { deadlineFor, fixDeadline } from './src/dashboard/data/actions.jsx'
export { INVITATION_DEFAULTS } from './src/site/invitationDefaults.js'
`)
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const SLUG = 'wd-cherry'
const pathOf = (key) => m.detailFields(SLUG).fields.find((f) => f.key === key).path

const eventRow = (data = {}, eventDate = '2027-12-30') => ({
  id: 'e1', owner_mode: 'couple', type: 'wedding', title: 'Աննա & Արամ', event_date: eventDate,
  data: { time: '17:00', person1: { first: 'Աննա' }, person2: { first: 'Արամ' }, inv: { design: SLUG, deadline: '2027-12-01T00:00:00.000Z' }, ...data },
})

test('the date and names edited in the invitation go to the event, not the invitation', () => {
  const ev = m.rowToEvent(eventRow())
  const datePath = pathOf('eventDate')
  const before = m.getByPath(m.eventDesignContent(SLUG, ev).content, datePath)
  assert.match(before, /^2027-12-30/)
  m.setDesignField(ev, SLUG, datePath, before.replace('2027-12-30', '2027-12-28'))
  assert.equal(iso(ev.date), '2027-12-28', 'the event has the new date')
  const view = m.eventDesignContent(SLUG, ev)
  assert.equal(m.getByPath(view.saved || {}, datePath), undefined, 'not kept as an invitation-only edit')
  assert.match(m.getByPath(view.content, datePath), /^2027-12-28/)
  assert.ok(ev.inv.deadline < ev.date, 'the deadline is before the event')
  // a name
  m.setDesignField(ev, SLUG, pathOf('p1'), 'Մարիամ')
  assert.equal(ev.person1.first, 'Մարիամ')
  assert.equal(ev.title, 'Մարիամ & Արամ', 'the event name follows')
})

test('an event that kept its own invitation date: the invitation wins, once', () => {
  const datePath = pathOf('eventDate')
  const designContent = { [SLUG]: {} }
  const parts = datePath.split('.')
  let o = designContent[SLUG]
  parts.slice(0, -1).forEach((p) => { o = o[p] = {} })
  o[parts.at(-1)] = '2027-12-28T17:00:00'
  const ev = m.rowToEvent(eventRow({ inv: { design: SLUG, deadline: '2028-01-05T00:00:00.000Z', designContent } }))
  assert.equal(m.unifyEventDates(ev), true)
  assert.equal(iso(ev.date), '2027-12-28')
  assert.equal(m.getByPath(ev.inv.designContent[SLUG] || {}, datePath), undefined)
  assert.ok(ev.inv.deadline < ev.date, 'a deadline after the event moved before it')
  assert.equal(ev.inv.datesUnified, true)
  assert.equal(m.unifyEventDates(ev), false, 'only once')
})

test('an order with no date: no invented date, saved without one', async () => {
  const ev = m.rowToEvent({ id: 'e2', owner_mode: 'couple', type: 'wedding', title: '', event_date: null, data: { inv: { design: SLUG } } })
  assert.equal(ev.dateUnset, true)
  // the invitation keeps the design's sample date, not «today + 60 days»
  const sample = m.getByPath(m.INVITATION_DEFAULTS[SLUG], pathOf('eventDate'))
  assert.equal(m.getByPath(m.eventDesignContent(SLUG, ev).content, pathOf('eventDate')), sample)
  // saved as an event with no date
  let written = null
  m.setSyncClient({ from: () => ({ insert(row) { written = row; return { select: () => ({ single: async () => ({ data: { updated_at: 'x' }, error: null }) }) } } }) })
  m.setSyncOwner('owner-1')
  await m.persistNow(ev)
  assert.equal(written.event_date, null)
  assert.equal('dateUnset' in written.data, false)
})

// The RSVP deadline (actions.jsx fixDeadline): more than 21 days away → two
// weeks before; closer → 3 days before, not earlier than tomorrow, not later
// than the day before; the customer's own deadline before the event stays.
test('the reply deadline: two weeks, or 3 days, never today', () => {
  const today = new Date(2027, 0, 10)
  const at = (days) => new Date(2027, 0, 10 + days)
  assert.equal(iso(m.deadlineFor(at(40), today)), iso(at(26)), 'far away: 14 days before')
  assert.equal(iso(m.deadlineFor(at(10), today)), iso(at(7)), 'close: 3 days before')
  assert.equal(iso(m.deadlineFor(at(3), today)), iso(at(1)), 'not earlier than tomorrow')
  assert.equal(iso(m.deadlineFor(at(1), today)), iso(at(0)), 'at the latest the day before')
  // her own deadline, still before the new date: kept
  const ev = m.rowToEvent(eventRow({ inv: { design: SLUG, deadline: '2027-12-20T00:00:00.000Z', deadlineOwn: true } }))
  ev.date = new Date(2027, 11, 28)
  m.fixDeadline(ev, true)
  assert.equal(iso(ev.inv.deadline), iso(new Date('2027-12-20T00:00:00.000Z')))
  // not her own: moves with the date
  ev.inv.deadlineOwn = false
  m.fixDeadline(ev, true)
  assert.notEqual(iso(ev.inv.deadline), iso(new Date('2027-12-20T00:00:00.000Z')))
  assert.ok(ev.inv.deadline < ev.date)
})

test('no time yet, only the date set in the invitation: a later change of the event\'s date shows in every design', () => {
  for (const slug of Object.keys(m.INVITATION_DEFAULTS)) {
    const f = m.detailFields(slug)?.fields.find((x) => x.key === 'eventDate')
    if (!f) continue
    const ev = m.rowToEvent({ id: 'e3', owner_mode: 'couple', type: 'corporate', title: 'Երեկո', event_date: null, data: { inv: { design: slug } } })
    const shown = () => String(m.getByPath(m.eventDesignContent(slug, ev).content, f.path))
    const sampleTime = shown().slice(10)
    m.setDesignField(ev, slug, f.path, shown().replace(/^\d{4}-\d\d-\d\d/, '2027-12-28'))
    assert.equal(shown(), `2027-12-28${sampleTime}`, `${slug}: the time stays`)
    ev.date = new Date(2027, 11, 30)
    assert.equal(shown(), `2027-12-30${sampleTime}`, slug)
  }
})
