// The invitation's link with the names in it (src/dashboard/data/selectors.js
// nameLink / invUrl) and the guest list's Excel file (src/dashboard/utils/xlsx.js).
// Run: node --test tests/dashboard/linksAndExport.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { bundle } from '../_lib/renderSite.js'

const m = await bundle(`
export { nameLink, slugFromNames, invUrl } from './src/dashboard/data/selectors.js'
export { LINKS } from './src/dashboard/data/orderLinks.js'
export { xlsxBlob } from './src/dashboard/utils/xlsx.js'
`)

const ev = (over = {}) => ({ id: 'a1b2c3d4-0000-4000-8000-000000000000', title: 'Աննա & Արամ', person1: { first: 'Աննա' }, person2: { first: 'Արամ' }, inv: { slug: 'a1b2c3d4-0000-4000-8000-000000000000' }, ...over })

test('the link carries the couple’s or the celebrant’s names, set once', () => {
  const e = ev()
  m.LINKS.set(e.id, { live: true, code: '0123456789ab' })
  assert.equal(m.invUrl(e), 'www.siloona.am/i/0123456789ab', 'the code until the names link is made')
  assert.equal(m.nameLink(e), true)
  assert.equal(e.inv.slug, 'anna-aram-a1b2')
  assert.equal(m.invUrl(e), 'www.siloona.am/i/anna-aram-a1b2')
  // the names change later: links already sent keep working
  e.person1.first = 'Անի'
  assert.equal(m.nameLink(e), false)
  assert.equal(e.inv.slug, 'anna-aram-a1b2')

  assert.equal(m.slugFromNames({ celebrant: { first: 'Ժաննա' }, title: 'x' }), 'zhanna')
  assert.equal(m.slugFromNames({ child: { first: 'Ռուզաննա' } }), 'ruzanna')
  assert.equal(m.slugFromNames({ person1: { first: 'Мария' }, person2: { first: 'Հովհաննես' } }), 'mariya-hovhannes')
  // an old local event («event-…») gets one too; no names → none
  assert.equal(m.nameLink(ev({ inv: { slug: 'event-x' } })), true)
  assert.equal(m.nameLink(ev({ person1: null, person2: null, title: '' })), false)
  // the claimed order's placeholder title is not a name; a link made from it
  // earlier («patver-1048-…») gives way to the names once they're filled in
  assert.equal(m.nameLink(ev({ person1: null, person2: null, title: 'Պատվեր №1048' })), false)
  const o = ev({ inv: { slug: 'patver-1048-e179' } })
  m.LINKS.set(o.id, { live: true, code: '0123456789ab' })
  assert.equal(m.invUrl(o), 'www.siloona.am/i/0123456789ab')
  assert.equal(m.nameLink(o), true)
  assert.equal(o.inv.slug, 'anna-aram-a1b2')
  // the paid invitation's own link with the names (set from the order, or by
  // Siloona) is the one shown
  m.LINKS.set(o.id, { live: true, code: '0123456789ab', link: 'anna-aram-2027' })
  assert.equal(m.invUrl(o), 'www.siloona.am/i/anna-aram-2027')
})

test('the guest list as a real, formatted Excel file', async () => {
  const blob = m.xlsxBlob({
    sheet: 'Հյուրեր', title: 'Աննա & Արամ · հյուրերի ցուցակ', subtitle: '18.09.2027',
    columns: [{ h: 'Անուն', w: 16 }, { h: 'Պատասխան', w: 18 }, { h: 'Մարդ', w: 8 }],
    rows: [['Լիլիթ <&>', 'Կգա', 2], ['Արմեն', 'Չի գա', 1]],
    tone: (row, i) => (i === 1 ? { 'Կգա': 'yes', 'Չի գա': 'no' }[row[i]] : null),
  })
  const bytes = new Uint8Array(await blob.arrayBuffer())
  assert.equal(String.fromCharCode(bytes[0], bytes[1]), 'PK', 'a ZIP, as .xlsx is')
  const text = new TextDecoder().decode(bytes)
  for (const part of ['[Content_Types].xml', 'xl/workbook.xml', 'xl/styles.xml', 'xl/worksheets/sheet1.xml']) assert.ok(text.includes(part), part)
  assert.ok(text.includes('Լիլիթ &lt;&amp;&gt;'), 'text escaped')
  assert.ok(text.includes('state="frozen"') && text.includes('<autoFilter ref="A4:C6"/>'), 'header frozen, filter on')
  assert.match(text, /<c r="B5" s="6"/, '«Կգա» green')
  assert.match(text, /<c r="B6" s="7"/, '«Չի գա» red')
  assert.match(text, /<c r="C5" s="9"><v>2<\/v>/, 'numbers stay numbers')
})
