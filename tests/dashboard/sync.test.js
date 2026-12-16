// The dashboard's saving (src/dashboard/data/sync.js): a change of the date
// alone is saved; two devices editing one event both keep their changes
// (each save is conditional on the row's updated_at, then merged three
// ways); a failed save is retried; and phone numbers for wa.me / sms
// links (src/dashboard/data/constants.js). Each «device» is its own bundle
// of sync.js (its own memory), both talking to one in-memory database.
// Run: node --test tests/dashboard/sync.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { bundle } from '../_lib/renderSite.js'

const ENTRY = `
export { setSyncClient, setSyncOwner, markSaved, rowToEvent, persistNow, retryNow, onSyncStatus, hasPending } from './src/dashboard/data/sync.js'
export { intlPhone, CHANNELS } from './src/dashboard/data/constants.js'
`
const clone = (v) => JSON.parse(JSON.stringify(v))

// Just the calls sync.js makes, on rows kept as jsonb would keep them.
function fakeDb() {
  const rows = new Map()
  let tick = 0
  const stamp = () => `2027-01-01T00:00:00.${String(++tick).padStart(6, '0')}+00:00`
  const failures = { n: 0 }
  function query() {
    const q = { op: 'select', filters: [], one: false, maybe: false }
    const api = {
      insert(row) { q.op = 'insert'; q.row = row; return api },
      update(row) { q.op = 'update'; q.row = row; return api },
      delete() { q.op = 'delete'; return api },
      select() { return api },
      eq(k, v) { q.filters.push([k, v]); return api },
      single() { q.one = true; return api },
      maybeSingle() { q.maybe = true; return api },
      then(ok, bad) { return Promise.resolve().then(run).then(ok, bad) },
    }
    const match = (r) => q.filters.every(([k, v]) => r[k] === v)
    function run() {
      if (failures.n > 0) { failures.n--; return { data: null, error: { message: 'Failed to fetch' } } }
      if (q.op === 'insert') {
        if (rows.has(q.row.id)) return { data: null, error: { code: '23505', message: 'duplicate key' } }
        const r = { ...clone(q.row), updated_at: stamp() }
        rows.set(r.id, r)
        return { data: { updated_at: r.updated_at }, error: null }
      }
      if (q.op === 'update') {
        const hit = [...rows.values()].filter(match)
        hit.forEach((r) => { Object.assign(r, clone(q.row)); r.updated_at = stamp() })
        return { data: hit.map((r) => ({ updated_at: r.updated_at })), error: null }
      }
      const found = [...rows.values()].filter(match).map(clone)
      return { data: q.maybe || q.one ? found[0] || null : found, error: null }
    }
    return api
  }
  return { rows, failures, from: () => query(), stamp }
}

// One device: a fresh bundle of sync.js, signed in, with the event loaded.
async function device(db, id) {
  const m = await bundle(ENTRY)
  m.setSyncClient(db)
  m.setSyncOwner('owner-1')
  const row = clone(db.rows.get(id))
  const ev = m.rowToEvent(row)
  m.markSaved(ev, row.updated_at)
  return { m, ev }
}

function seed(db, id, data = {}) {
  db.rows.set(id, { id, owner_id: 'owner-1', owner_mode: 'couple', type: 'wedding', title: 'Հարսանիք', event_date: '2027-09-18', data: clone(data), updated_at: db.stamp() })
}
const guest = (id, first, extra = {}) => ({ id, first, last: '', rsvp: 'pending', notes: '', ...extra })

test('changing only the date is saved', async () => {
  const db = fakeDb()
  seed(db, 'e1', { guests: [guest('g1', 'Աննա')] })
  const { m, ev } = await device(db, 'e1')
  ev.date = new Date(2027, 5, 1)
  await m.persistNow(ev)
  assert.equal(db.rows.get('e1').event_date, '2027-06-01')
  ev.title = 'Նոր անուն'
  await m.persistNow(ev)
  assert.equal(db.rows.get('e1').title, 'Նոր անուն')
})

test('two devices each add a guest: both stay', async () => {
  const db = fakeDb()
  seed(db, 'e2', { guests: [guest('g1', 'Աննա')] })
  const a = await device(db, 'e2')
  const b = await device(db, 'e2')
  a.ev.guests.push(guest('ga', 'Արամ'))
  b.ev.guests.push(guest('gb', 'Լիլիթ'))
  await a.m.persistNow(a.ev)
  await b.m.persistNow(b.ev)
  assert.deepEqual(db.rows.get('e2').data.guests.map((g) => g.id).sort(), ['g1', 'ga', 'gb'])
  // the second device now shows both, in the same object the pages hold
  assert.deepEqual(b.ev.guests.map((g) => g.id).sort(), ['g1', 'ga', 'gb'])
})

test('one device deletes a guest, the other changes another: both kept', async () => {
  const db = fakeDb()
  seed(db, 'e3', { guests: [guest('g1', 'Աննա'), guest('g2', 'Արամ')], inv: { lastReply: 3, views: 10, message: 'Բարև' } })
  const a = await device(db, 'e3')
  const b = await device(db, 'e3')
  a.ev.guests = a.ev.guests.filter((g) => g.id !== 'g1')
  a.ev.inv.views = 12
  b.ev.guests.find((g) => g.id === 'g2').notes = 'բուսակեր'
  b.ev.inv.message = 'Սիրով'
  b.ev.inv.lastReply = 5
  await a.m.persistNow(a.ev)
  await b.m.persistNow(b.ev)
  const saved = db.rows.get('e3').data
  assert.deepEqual(saved.guests.map((g) => [g.id, g.notes]), [['g2', 'բուսակեր']])
  assert.equal(saved.inv.message, 'Սիրով')
  assert.equal(saved.inv.views, 12, 'counters: the larger')
  assert.equal(saved.inv.lastReply, 5)
  // the same field changed on both devices: the one saving now (mine) wins
  const x = await device(db, 'e3')
  const y = await device(db, 'e3')
  x.ev.inv.message = 'Առաջին'
  y.ev.inv.message = 'Երկրորդ'
  await x.m.persistNow(x.ev)
  await y.m.persistNow(y.ev)
  assert.equal(db.rows.get('e3').data.inv.message, 'Երկրորդ')
})

test('a failed save shows, stays pending and is saved on retry', async () => {
  const db = fakeDb()
  seed(db, 'e4', { guests: [] })
  const { m, ev } = await device(db, 'e4')
  const states = []
  m.onSyncStatus((s) => states.push(s))
  db.failures.n = 1
  ev.guests.push(guest('g1', 'Աննա'))
  await m.persistNow(ev)
  assert.equal(db.rows.get('e4').data.guests.length, 0)
  assert.equal(states.at(-1), 'error')
  assert.equal(m.hasPending(), true)
  await m.retryNow()
  assert.equal(db.rows.get('e4').data.guests.length, 1)
  assert.equal(states.at(-1), 'ok')
  assert.equal(m.hasPending(), false)
})

test('phone numbers in wa.me and sms links are international; the guest keeps theirs', async () => {
  const m = await bundle(ENTRY)
  assert.equal(m.intlPhone('099 12 34 56'), '37499123456')
  assert.equal(m.intlPhone('99123456'), '37499123456')
  assert.equal(m.intlPhone('0037499123456'), '37499123456')
  assert.equal(m.intlPhone('+374 99 123456'), '37499123456')
  assert.equal(m.intlPhone('37499123456'), '37499123456')
  assert.equal(m.intlPhone('+7 912 345-67-89'), '79123456789')
  const contact = '099 12 34 56'
  assert.match(m.CHANNELS.whatsapp.link(contact, 'Բարև'), /^https:\/\/wa\.me\/37499123456\?/)
  assert.match(m.CHANNELS.sms.link(contact, 'Բարև'), /^sms:\+37499123456\?/)
  assert.equal(contact, '099 12 34 56')
})
