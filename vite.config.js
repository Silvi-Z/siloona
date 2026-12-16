import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { PAGE_META, LEGAL_DESCRIPTION, DESIGN_WORDS, withMeta } from './src/site/pageMeta.js'
import { designName, designTitle, designType } from './src/site/designI18n.js'
import { LEGAL_DOCS } from './src/site/legal/index.js'

// On Vercel every file in /api is a serverless function. This serves the
// same files from `npm run dev`, so checkout and payments work locally
// without the Vercel CLI. Files and folders starting with "_" are helpers,
// never endpoints (same rule as Vercel).
function devApi() {
  return {
    name: 'siloona-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = req.url.split('?')[0].replace(/\/+$/, '')
        if (!urlPath.startsWith('/api/') || urlPath.includes('/_') || urlPath.includes('..')) return next()
        for (const rel of [`${urlPath}.js`, `${urlPath}/index.js`]) {
          if (!fs.existsSync(path.join(server.config.root, rel))) continue
          try {
            const mod = await server.ssrLoadModule(rel)
            return await mod.default(req, res)
          } catch (e) {
            server.ssrFixStacktrace(e)
            console.error(e)
            res.statusCode = 500
            return res.end('API error')
          }
        }
        res.statusCode = 404
        res.end('Not found')
      })
    },
  }
}

// Link previews (WhatsApp, Telegram, Instagram, Facebook) read the page's
// <meta> tags without running any JavaScript. So the build writes a copy
// of index.html for each other language — dist/ru/index.html and
// dist/en/index.html — with its own title, description, preview image and
// locale; vercel.json serves them for /ru/… and /en/….
const SITE = 'https://www.siloona.am'
const HTML_LANGS = {
  ru: {
    title: 'Siloona — цифровые приглашения',
    description: 'Красивые и персональные цифровые приглашения на свадьбу, день рождения, крестины и другие важные моменты вашей жизни.',
    og: 'Красивые и персональные цифровые приглашения для важных моментов вашей жизни.',
    locale: 'ru_RU',
  },
  en: {
    title: 'Siloona — digital invitations',
    description: 'Beautiful, personal digital invitations for weddings, birthdays, christenings and the other meaningful moments of your life.',
    og: 'Beautiful, personal digital invitations for the meaningful moments of your life.',
    locale: 'en_US',
  },
}

// Every public page and design gets its own copy of the language's
// index.html with its own title, description and picture (src/site/
// pageMeta.js), so a shared link shows that page, not the home page.
// Vercel serves dist/<path>/index.html for /<path> before any rewrite.
function writePages(root, outDir, lang, html) {
  const prefix = lang === 'hy' ? '' : `/${lang}`
  const write = (p, meta) => {
    const dir = path.join(outDir, prefix, p)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), withMeta(html, { ...meta, url: `${SITE}${prefix}${p}` }))
  }
  for (const [p, byLang] of Object.entries(PAGE_META)) write(p, byLang[lang] || byLang.hy)
  for (const [id, doc] of Object.entries(LEGAL_DOCS)) write(`/${id}`, { title: `${(doc[lang] || doc.hy).title} — Siloona`, description: LEGAL_DESCRIPTION[lang] })
  const words = DESIGN_WORDS[lang] || DESIGN_WORDS.hy
  for (const d of webDesigns(root)) {
    const image = fs.existsSync(path.join(root, 'public/og', `${d.id}.jpg`)) ? `${SITE}/og/${d.id}.jpg` : undefined
    const meta = {
      title: `${designName(d)} · ${designType(d, lang)} · ${words.digital} — Siloona`,
      description: words.description(designTitle(d, lang)),
      image,
    }
    write(`/invitations/design/${d.id}`, meta)
    if (d.slug) write(`/invitations/preview/${d.slug}`, meta)
  }
}

function localizedHtml() {
  let outDir
  let root
  return {
    name: 'siloona-localized-html',
    apply: 'build',
    configResolved(c) { root = c.root; outDir = path.resolve(c.root, c.build.outDir) },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      writePages(root, outDir, 'hy', base)
      const attr = (html, sel, value) => html.replace(new RegExp(`(<meta ${sel} content=")[^"]*(")`, 'g'), `$1${value}$2`)
      for (const [lang, t] of Object.entries(HTML_LANGS)) {
        let html = base
          .replace('<html lang="hy">', `<html lang="${lang}">`)
          .replace(/<title>[^<]*<\/title>/, `<title>${t.title}</title>`)
        html = attr(html, 'name="description"', t.description)
        html = attr(html, 'property="og:title"', t.title)
        html = attr(html, 'name="twitter:title"', t.title)
        html = attr(html, 'property="og:image:alt"', t.title)
        html = attr(html, 'property="og:description"', t.og)
        html = attr(html, 'name="twitter:description"', t.og)
        html = attr(html, 'property="og:url"', `${SITE}/${lang}/`)
        html = attr(html, 'property="og:image"', `${SITE}/og-${lang}.png`)
        html = attr(html, 'name="twitter:image"', `${SITE}/og-${lang}.png`)
        html = attr(html, 'property="og:locale"', t.locale)
        // the alternates: every locale but this page's own
        html = html.replace(/\s*<meta property="og:locale:alternate"[^>]*>/g, '')
        const alts = ['hy_AM', 'ru_RU', 'en_US'].filter((l) => l !== t.locale)
          .map((l) => `\n    <meta property="og:locale:alternate" content="${l}" />`).join('')
        html = html.replace(/(<meta property="og:locale" content="[^"]*" \/>)/, `$1${alts}`)
        fs.mkdirSync(path.join(outDir, lang), { recursive: true })
        fs.writeFileSync(path.join(outDir, lang, 'index.html'), html)
        writePages(root, outDir, lang, html)
      }
    },
  }
}

// /sitemap.xml for search engines, written by the build: the site's public
// pages and every design's page (/invitations/design/:id — web designs on
// sale, read from designCatalog.js), each in all three languages. No
// previews, checkout, guests' invitations (/i/), sign-in or dashboard.
const SITEMAP_ORIGIN = 'https://www.siloona.am'
const SITEMAP_PAGES = ['/', '/invitations', '/invitation-cards', '/favors', '/prices', '/about', '/terms', '/privacy', '/refund']

// The web designs on sale, read from designCatalog.js (it imports images,
// so it can't be imported here): { id, title, type, slug }.
function webDesigns(root) {
  const src = fs.readFileSync(path.join(root, 'src/site/designCatalog.js'), 'utf8')
  const web = src.slice(src.indexOf('export const WEB_DESIGNS'), src.indexOf('export const CARD_DESIGNS'))
  // one entry per "id: '…'" up to the next one
  const parts = web.split(/\n\s*id: '/).slice(1)
  const field = (body, k) => (new RegExp(`${k}: '([^']*)'`).exec(body) || [])[1] || ''
  return parts
    .map((p) => ({ id: p.slice(0, p.indexOf("'")), body: p }))
    .filter(({ body }) => /kind: 'web'/.test(body) && !/available: false/.test(body))
    .map(({ id, body }) => ({ id, title: field(body, 'title'), type: field(body, 'type'), slug: field(body, 'previewSlug') }))
}
const designPageIds = (root) => webDesigns(root).map((d) => d.id)

function sitemap() {
  let outDir
  let root
  return {
    name: 'siloona-sitemap',
    apply: 'build',
    configResolved(c) { root = c.root; outDir = path.resolve(c.root, c.build.outDir) },
    closeBundle() {
      const paths = [...SITEMAP_PAGES, ...designPageIds(root).map((id) => `/invitations/design/${id}`)]
      const url = (lang, p) => `${SITEMAP_ORIGIN}${lang === 'hy' ? '' : `/${lang}`}${p === '/' && lang !== 'hy' ? '' : p}`
      const urls = paths.flatMap((p) => ['hy', 'ru', 'en'].map((lang) => `  <url><loc>${url(lang, p)}</loc></url>`))
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml)
    },
  }
}

export default defineConfig(({ mode }) => {
  // Server-only variables from .env.local (SUPABASE_SERVICE_ROLE_KEY,
  // ARCA_*, IDRAM_*) for the dev API above. They are NOT exposed to the
  // browser bundle — only VITE_-prefixed variables ever are.
  const env = loadEnv(mode, process.cwd(), '')
  for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v

  return {
    plugins: [react(), devApi(), localizedHtml(), sitemap()],
    server: {
      host: '0.0.0.0',
      port: 5173,
    },
  }
})
