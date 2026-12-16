// Guests from the phone's contacts (src/dashboard/utils/contacts.js): .vcf
// files as phones and computers write them (vCard 2.1 with
// QUOTED-PRINTABLE, 3.0, 4.0), Armenian names, several numbers, and the
// review rows — a number repeated in the selection kept once, one already
// in the guest list noted and not ticked, a contact with no number kept.
// Run: node --test tests/dashboard/contacts.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { bundle } from '../_lib/renderSite.js'

const m = await bundle(`export * from './src/dashboard/utils/contacts.js'`)

// vCard 3.0 (iPhone): UTF-8, home and mobile numbers, a folded line
const V30 = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:Պետրոսյան;Արամ;;;',
  'FN:Արամ Պետ',
  ' րոսյան',
  'item1.TEL;type=HOME;type=VOICE:010 55 44 33',
  'TEL;type=CELL;type=VOICE;type=pref:+374 91 11 22 33',
  'END:VCARD',
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:;Լիլիթ;;;',
  'TEL;TYPE=CELL:099 12 34 56',
  'END:VCARD',
].join('\r\n')

// vCard 2.1 (Android export): QUOTED-PRINTABLE with a soft line break,
// bare parameters; a second card without a name
const V21 = [
  'BEGIN:VCARD',
  'VERSION:2.1',
  'N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:;=D5=84=D5=A1=D5=B4=D5=A1;;;',
  'FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=D5=84=D5=A1=D5=B4=D5=A1 =D5=8D=D5=A1=D6=80=D5=A3=D5=BD=',
  '=D5=B5=D5=A1=D5=B6',
  'TEL;CELL:+37499123456',
  'END:VCARD',
  'BEGIN:VCARD',
  'VERSION:2.1',
  'FN:Գործընկեր',
  'END:VCARD',
  'BEGIN:VCARD',
  'VERSION:4.0',
  'FN:Արամ գործ',
  'TEL;VALUE=uri;TYPE=cell:tel:+374-77-00-11-22',
  'END:VCARD',
].join('\n')

test('vCard 3.0: Armenian names, folded lines, the mobile number first', () => {
  const cards = m.parseVcf(V30)
  assert.equal(cards.length, 2)
  assert.equal(cards[0].name, 'Արամ Պետրոսյան')
  assert.deepEqual(cards[0].phones.map((p) => p.value), ['010 55 44 33', '+374 91 11 22 33'])
  assert.equal(m.defaultPhone(cards[0].phones), '+374 91 11 22 33', 'the mobile one by default')
  assert.equal(cards[1].name, 'Լիլիթ', 'no FN: the N field')
})

test('vCard 2.1 and 4.0: QUOTED-PRINTABLE, bare parameters, tel: links', () => {
  const cards = m.parseVcf(V21)
  assert.equal(cards[0].name, 'Մամա Սարգսյան')
  assert.equal(cards[0].phones[0].value, '+37499123456')
  assert.equal(cards[0].phones[0].mobile, true)
  assert.deepEqual(cards[1], { name: 'Գործընկեր', phones: [] })
  assert.equal(cards[2].name, 'Արամ գործ')
  assert.equal(cards[2].phones[0].value, '+374-77-00-11-22')
})

test('the review: repeats once, a known number not ticked, no number kept', () => {
  const contacts = [...m.parseVcf(V30), ...m.parseVcf(V21)]
  const guests = [{ phone: '091 11 22 33' }] // Արամ is already in the list, written differently
  const rows = m.reviewRows(contacts, guests)
  // Լիլիթ (099 12 34 56) and Մամա (+37499123456) are one number: kept once
  assert.deepEqual(rows.map((r) => r.name), ['Արամ Պետրոսյան', 'Լիլիթ', 'Գործընկեր', 'Արամ գործ'])
  const aram = rows[0]
  assert.equal(aram.exists, true)
  assert.equal(aram.checked, false, 'already in the list: not ticked')
  assert.equal(m.isKnownPhone(aram.phone, guests), true)
  const none = rows.find((r) => r.name === 'Գործընկեր')
  assert.equal(none.noPhone, true)
  assert.equal(none.phone, '')
  assert.equal(none.checked, true, 'kept, with its name')
  assert.equal(rows.find((r) => r.name === 'Լիլիթ').checked, true)
})
