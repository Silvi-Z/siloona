// What a customer needs to know about one design before choosing it —
// worked out from data the site already has (designCatalog.js, addons.js,
// prices.js, invitationDefaults.js), plus one curated list: MOODS.
// Read by the design page (pages/DesignDetail.jsx) and the design finder
// (DesignFinder.jsx). Plain data and functions, no React.
//
// MOODS is a judgement call made from looking at each design (Nov 2026).
// Review it when a design is added: a design with no mood here still works
// everywhere, it just never matches the finder's mood question.
import { ADDONS, addonById } from './addons.js'
import { ADDON_PRICES } from './prices.js'
import { WEB_DESIGNS } from './designCatalog'

export const MOOD_IDS = ['floral', 'minimal', 'photo', 'cinematic', 'playful']

export const MOOD_LABELS = {
  hy: { floral: 'Ծաղկային, ռոմանտիկ', minimal: 'Մաքուր, տիպոգրաֆիկ', photo: 'Ձեր լուսանկարներով', cinematic: 'Մուգ, կինեմատոգրաֆիկ', playful: 'Վառ, նկարազարդ' },
  ru: { floral: 'Цветочный, романтичный', minimal: 'Чистый, типографичный', photo: 'С вашими фото', cinematic: 'Тёмный, кинематографичный', playful: 'Яркий, иллюстрированный' },
  en: { floral: 'Floral & romantic', minimal: 'Clean & typographic', photo: 'Built around your photos', cinematic: 'Dark & cinematic', playful: 'Bright & illustrated' },
}

export const MOODS = {
  'wd-velvet': ['floral', 'cinematic'],
  'wd-line': ['minimal', 'floral'],
  'wd-sketch': ['playful', 'minimal'],
  'wd-calla': ['floral', 'minimal'],
  'wd-chapter': ['minimal', 'photo'],
  'wd-wildflower': ['floral', 'minimal'],
  'wd-meadow': ['floral'],
  'wd-mono': ['photo', 'cinematic'],
  'wd-rouge': ['minimal'],
  'wd-cherry': ['photo', 'playful'],
  'wd-portrait': ['photo', 'minimal'],
  'wd-chateau': ['playful'],
  'wd-sage': ['photo', 'minimal'],
  'wd-grove': ['photo', 'cinematic'],
  'wd-linen': ['photo', 'minimal'],
  'wd-nur': ['cinematic', 'playful'],
  'wd-vow': ['photo', 'cinematic'],
  'wd-sky': ['photo', 'minimal'],
  'wd-noir': ['photo', 'minimal'],
  'wd-noir-lite': ['photo', 'cinematic'],
  'wd-green': ['floral'],
  'wd-garden': ['floral'],
  'bd-animals': ['playful'],
  'bd-planet': ['playful'],
  'bd-balloons': ['playful'],
  'bd-stitch': ['playful'],
  'bd-cars': ['playful'],
  'bd-build': ['playful'],
  'bd-castle': ['playful'],
  'bd-dots': ['playful'],
  'bd-teddy': ['playful', 'minimal'],
  'bd-space': ['playful'],
  'bd-tooth': ['playful'],
  'bd-rip': ['playful'],
  'bd-plush': ['cinematic', 'minimal'],
  'gp-balloons': ['playful', 'minimal'],
  'gp-stork': ['minimal'],
  'gp-bows': ['playful'],
  'gp-tiny': ['photo', 'minimal'],
  'bp-blue': ['floral', 'minimal'],
  'bp-angel': ['floral', 'minimal'],
  'ce-garland': ['minimal', 'floral'],
  'ce-pine': ['cinematic'],
  'ce-truck': ['playful'],
  'ce-toast': ['playful'],
  'ce-holly': ['playful'],
  'ce-groovy': ['playful'],
  'ce-jingle': ['playful'],
  'ce-sparkle': ['cinematic'],
  'ce-cozy': ['cinematic'],
  'ce-ornament': ['cinematic', 'playful'],
  'ce-bauble': ['cinematic', 'playful'],
}

export const moodsOf = (id) => MOODS[id] || []

// Add-ons this design can have, as the checkout offers them: switched on,
// meant for this design and for at least one price option.
export function addonsFor(id) {
  return ADDONS
    .filter((a) => a.enabled && (!a.designs || a.designs(id)))
    .map((a) => ({ ...a, price: ADDON_PRICES[a.id] ?? null }))
}

export const hasAddon = (id, addonId) => {
  const a = addonById(addonId)
  return !!a && a.enabled && (!a.designs || a.designs(id))
}

// Other designs for the same kind of event, nearest in mood first.
export function similarDesigns(design, n = 4) {
  const mine = new Set(moodsOf(design.id))
  return WEB_DESIGNS
    .filter((d) => d.id !== design.id && d.available !== false && d.category === design.category)
    .map((d, i) => ({ d, score: moodsOf(d.id).filter((m) => mine.has(m)).length * 10 - i / 100 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.d)
}

// ---------------------------------------------------------------------------
// The design finder: event → must-haves → mood, ranked.
// `langs` is passed in (invitationDefaults.invitationLangs) so this module
// stays light enough for the catalog page.
// ---------------------------------------------------------------------------
export const NEED_IDS = ['seating', 'personal_greeting', 'wishes', 'ru', 'en']

export function rankDesigns({ category = null, needs = [], mood = null, langsOf = () => ['hy'] }, designs = WEB_DESIGNS) {
  return designs
    .filter((d) => d.available !== false && (!category || d.category === category))
    .map((d, i) => {
      const langs = langsOf(d.id)
      const isLang = (n) => n === 'ru' || n === 'en'
      const met = needs.filter((n) => (isLang(n) ? langs.includes(n) : hasAddon(d.id, n)))
      // a language the design doesn't have built in can still be ordered
      // as the «extra language» service (Siloona translates it)
      const viaService = needs.filter((n) => isLang(n) && !met.includes(n) && hasAddon(d.id, 'extra_language'))
      const moodHit = mood ? moodsOf(d.id).includes(mood) : false
      // every must-have counts more than the mood; catalog order breaks ties
      const score = met.length * 10 + viaService.length * 5 + (moodHit ? 6 : 0) - i / 1000
      return { design: d, met, viaService, missing: needs.filter((n) => !met.includes(n) && !viaService.includes(n)), moodHit, score }
    })
    .sort((a, b) => b.score - a.score)
}
