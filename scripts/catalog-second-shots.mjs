// Makes the second screenshot for each web design's /invitations catalog
// card (the back phone that fans out on hover): one other section of the
// same demo invitation — its schedule, else its venue, else its RSVP.
//
// Run by hand, never as part of the build:
//   npm i --no-save playwright-core     (uses the installed Chrome)
//   npx vite --port 5196                (in another terminal)
//   node scripts/catalog-second-shots.mjs [design-id ...]
// Writes src/site/invitations/<id>/assets/catalog-thumb2.webp. A design is
// only shown with a second phone once its entry in designCatalog.js has
// `image2`, so new shots can be checked before they go live.
//
// Env: BASE (default http://localhost:5196), CHROME (path to chrome.exe).
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.env.BASE || 'http://localhost:5196'
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
// Sections are wrapped in <div data-sec="…" style="display:contents">
// (invitations/shared/Section.jsx), so the wrapper's first child is the
// element with a real position.
const SECTIONS = ['schedule', 'venue', 'rsvp'].map((s) => `[data-sec="${s}"] > *`)
// Designs whose section ids differ from the list above.
const OVERRIDES = {}
// Intro screens that cover the invitation until a guest taps them.
const GATES = '.gate-btn, .gbtn, .bpb-veil, .bdc-gate'

const src = fs.readFileSync(path.join(root, 'src/site/designCatalog.js'), 'utf8')
const all = [...src.matchAll(/^\s{4}id: '([\w-]+)',[\s\S]*?^\s{4}kind: 'web'/gm)].map((m) => m[1])
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all

const browser = await chromium.launch({ executablePath: CHROME })
// 390 × 823 ≈ the 9:19 phone screen on the card
const ctx = await browser.newContext({ viewport: { width: 390, height: 823 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const results = []
for (const id of ids) {
  const page = await ctx.newPage()
  try {
    await page.goto(`${BASE}/invitations/preview/${id}`, { waitUntil: 'networkidle' })
    const gate = page.locator(GATES).first()
    if (await gate.isVisible().catch(() => false)) { await gate.click(); await page.waitForTimeout(2500) }
    const wanted = OVERRIDES[id] || SECTIONS
    let used = null
    for (const sel of wanted) if (await page.locator(sel).count()) { used = sel; break }
    if (!used) { results.push({ id, skipped: 'no section found' }); continue }
    // scroll down step by step so scroll-triggered reveals run on the way
    const top = await page.locator(used).first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
    for (let y = 0; y < top; y += 400) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(60) }
    await page.evaluate((v) => window.scrollTo(0, Math.max(0, v - 24)), top)
    await page.waitForTimeout(1600)
    // hide the preview's own floating controls (← back, Edit, Order) and
    // any small fixed buttons (music, etc.) — they're not the invitation
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el)
        if (cs.position === 'fixed' && el.getBoundingClientRect().height < 140) el.style.visibility = 'hidden'
      }
    })
    const png = await page.screenshot({ type: 'png' })
    // the browser re-encodes to webp (Playwright itself writes only png/jpeg)
    const webp = await page.evaluate(async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode()
      const c = document.createElement('canvas'); c.width = img.width / 2; c.height = img.height / 2
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      return c.toDataURL('image/webp', 0.82).split(',')[1]
    }, png.toString('base64'))
    const out = path.join(root, 'src/site/invitations', id, 'assets/catalog-thumb2.webp')
    fs.writeFileSync(out, Buffer.from(webp, 'base64'))
    results.push({ id, section: used, kb: Math.round(fs.statSync(out).size / 1024) })
  } catch (e) {
    results.push({ id, error: String(e.message || e).split('\n')[0] })
  } finally {
    await page.close()
  }
}
console.table(results)
await browser.close()
