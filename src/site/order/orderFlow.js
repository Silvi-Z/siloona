import { EXTRA_LANGUAGES, addonPrice, orderableAddons } from '../addons.js'

// The order modal's rules, without React: which questions a design gets,
// the steps, the running total and the contact checks. Plain data so the
// tests (tests/order) can run it in Node. Prices are never written here:
// they come from prices.js through the design's `pricing` and addonPrice(),
// and the server prices the order again anyway (api/_lib/orders.js).

// The add-on questions, in three groups (steps 2–4). An add-on the design
// or option can't have (addons.js orderableAddons) is not asked; a group
// left with no question is skipped. Any orderable add-on not listed here
// is asked in the last group, so a newly added one is never lost.
export const GROUPS = [
  { id: 'guests', addons: ['seating', 'extra_rsvp_question'] },
  { id: 'day', addons: ['wishes'] },
  { id: 'last', addons: ['extra_language', 'print_adaptation', 'rush'], printInterest: true },
]
export const PRINT_INTEREST = 'print_interest'

// The add-on groups for a design + option (the steps between «Ավելացնե՞լ
// հավելումներ» and the contact details).
export function questionGroups(designId, option) {
  const orderable = orderableAddons(designId, option).map((a) => a.id)
  const listed = new Set(GROUPS.flatMap((g) => g.addons))
  const extra = orderable.filter((id) => !listed.has(id))
  return GROUPS.map((g) => {
    const ids = g.addons.filter((id) => orderable.includes(id))
    if (g.id === 'last') ids.push(...extra)
    const questions = ids.map((id) => ({ id, price: addonPrice(id) }))
    if (g.printInterest) questions.push({ id: PRINT_INTEREST, price: 0 })
    return { id: g.id, questions }
  }).filter((g) => g.questions.length)
}

// The option is 'diy' unless «Լրացրեք մեր փոխարեն» is ticked ('assisted');
// that box sits on the first step, 'extras', above its one question,
// «Ավելացնե՞լ հավելումներ»: «Ոչ» (wantAddons false) goes straight to the
// contact details, «Այո» (true) asks the add-on groups first. Not answered
// yet (null): the steps end at the contact details, so the progress shows
// the short way. A design with nothing to add has the box on the contact step.
export function stepsFor(designId, option, wantAddons = null) {
  const groups = questionGroups(designId, option).map((g) => g.id)
  if (!groups.length) return ['contact']
  return ['extras', ...(wantAddons === true ? groups : []), 'contact']
}

// «Լրացուցիչ լեզու»: the languages offered — every invitation language
// except the invitation's own — and the one picked when «Այո» is pressed.
export const languageChoices = (mainLang = 'hy') => EXTRA_LANGUAGES.filter((l) => l !== mainLang)
export const defaultLanguages = (mainLang = 'hy') => [mainLang === 'ru' ? 'hy' : 'ru']

// Toggling one language: the last one can't be removed (answer «Ոչ» for that).
export function toggleLanguage(list, lang) {
  if (list.includes(lang)) return list.length > 1 ? list.filter((l) => l !== lang) : list
  return [...list, lang]
}

// The add-ons answered «Այո» that this design + option can have. A question
// never answered counts as «Ոչ».
export function chosenAddons(designId, option, answers = {}) {
  const ids = new Set(questionGroups(designId, option).flatMap((g) => g.questions.map((q) => q.id)))
  return Object.keys(answers).filter((id) => answers[id] === true && ids.has(id) && id !== PRINT_INTEREST)
}

// One add-on's price in the total: the extra language once per language.
export function addonLinePrice(id, languages = []) {
  const p = addonPrice(id) || 0
  return id === 'extra_language' ? p * Math.max(1, languages.length) : p
}

// The total shown in the modal: the option's price (0 when it isn't set —
// «Գինը կճշտենք») plus the chosen add-ons. The server's own sum is what
// the order gets.
export function orderTotal(design, option, answers, languages) {
  const base = option ? design.pricing?.[option] ?? 0 : 0
  return base + chosenAddons(design.id, option, answers).reduce((s, id) => s + addonLinePrice(id, languages), 0)
}

// Contact step. The phone rule is the server's (api/_lib/orders.js).
export const CHANNELS = ['telegram', 'whatsapp', 'viber', 'call']
export const phoneOk = (p) => /^\+?\d{8,15}$/.test(String(p || '').replace(/[\s()-]/g, ''))
export function contactErrors({ name = '', phone = '', channel = '', consent = false } = {}) {
  const e = {}
  if (name.trim().length < 2) e.name = true
  if (!phoneOk(phone)) e.phone = true
  if (!CHANNELS.includes(channel)) e.channel = true
  if (consent !== true) e.consent = true
  return e
}

// Whether «Շարունակել» / «Ուղարկել հայտը» can be pressed on a step.
export function canContinue(step, state) {
  if (step === 'extras') return state.wantAddons === true || state.wantAddons === false
  if (step === 'contact') return Object.keys(contactErrors(state)).length === 0
  return true // add-on questions are optional
}

// What is sent to POST /api/orders. No amount: the server prices the order.
export function orderPayload({ design, option, answers, languages, contact, website = '', customization = {} }) {
  const addons = chosenAddons(design.id, option, answers)
  return {
    designId: design.id,
    option,
    consent: contact.consent === true,
    website,
    addons,
    ...(addons.includes('extra_language') ? { extraLanguages: languages } : {}),
    printInterest: answers?.[PRINT_INTEREST] === true,
    customer: { name: contact.name.trim(), phone: contact.phone.trim(), contactVia: contact.channel },
    customization,
  }
}

// Old /checkout/:designId links (?option=diy | assisted | order) now open
// the order dialog: a web design's page, or a card's own page (cards have
// no design page). Anything else keeps the old checkout (null).
export function legacyCheckoutTarget(design, search = '') {
  if (!design || design.available === false) return null
  const page = design.kind === 'web' ? `/invitations/design/${encodeURIComponent(design.id)}`
    : design.kind === 'card' && design.previewRoute ? design.previewRoute : null
  if (!page) return null
  const o = new URLSearchParams(search).get('option')
  const option = o === 'diy' ? 'diy' : o === 'assisted' || o === 'order' ? 'assisted' : ''
  return `${page}?order=1${option ? `&option=${option}` : ''}`
}
