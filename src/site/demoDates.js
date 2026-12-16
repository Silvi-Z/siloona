import { defaultsFor } from './invitationDefaults'

// The demo's own dates in a real invitation. Every design's demo text names
// a reply deadline («Խնդրում ենք պատասխանել մինչև մայիսի 12-ը», «до 12 мая»,
// «by May 12») and a few name the day itself («Սպասում ենք ձեզ հունիսի 12-ին՝
// ժամը 15:00-ին»). Where a real invitation still has that text word for word
// (the customer didn't write their own), the dates become the real ones:
// the customer's reply deadline, or «as soon as possible» when they gave
// none (or one after the event); the event's own day and time. Anything the
// customer wrote is left alone. Used on the final content of a purchased
// invitation (orderContent.js) and of a dashboard event (SharedInvitation,
// the dashboard's designPrefill), so the guest and the organizer see the same.

const HY = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']
const RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const ASAP = { hy: 'հնարավորինս շուտ', ru: 'как можно скорее', en: 'as soon as possible' }

const alt = (list) => list.join('|')
// «մինչև մայիսի 12-ը», «մինչև 2027 թ. մայիսի 1-ը», «մինչև 24 ապրիլի»
const HY_BY = new RegExp(`մինչև (?:(\\d{4}) թ\\. )?(${alt(HY)}) (\\d{1,2})-ը|մինչև (\\d{1,2}) (${alt(HY)})`, 'g')
// «до 12 мая»
const RU_BY = new RegExp(`до (\\d{1,2}) (${alt(RU)})`, 'g')
// «by 12 May», «by May 12» (any case: some demos write it in small letters)
const EN_BY = new RegExp(`by (?:(\\d{1,2}) (${alt(EN)})|(${alt(EN)}) (\\d{1,2}))`, 'gi')
// «հունիսի 12-ին՝ ժամը 15:00-ին»
const HY_ON = new RegExp(`(${alt(HY)}) (\\d{1,2})-ին՝ ժամը (\\d{1,2}:\\d{2})-ին`, 'g')

// Whether a text holds one of the demo's reply deadlines (also the test's check).
export const DEMO_DEADLINE = [HY_BY, RU_BY, EN_BY]
export const hasDemoDeadline = (s) => DEMO_DEADLINE.some((re) => { re.lastIndex = 0; return re.test(s) })

function toDate(v) {
  if (!v) return null
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v
  const s = String(v)
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s)
  return Number.isNaN(d.getTime()) ? null : d
}
const dayOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
const pad = (n) => String(n).padStart(2, '0')
const sameCase = (model, word) => (model === model.toLowerCase() ? word.toLowerCase() : word)

function replaceDeadline(s, by) {
  return s
    .replace(HY_BY, (...m) => {
      if (!by) return ASAP.hy
      if (m[4]) return `մինչև ${by.getDate()} ${HY[by.getMonth()]}`
      return `մինչև ${m[1] ? `${by.getFullYear()} թ. ` : ''}${HY[by.getMonth()]} ${by.getDate()}-ը`
    })
    .replace(RU_BY, () => (by ? `до ${by.getDate()} ${RU[by.getMonth()]}` : ASAP.ru))
    .replace(EN_BY, (...m) => {
      if (!by) return ASAP.en
      const month = m[2] ? sameCase(m[2], EN[by.getMonth()]) : sameCase(m[3], EN[by.getMonth()])
      return m[1] ? `by ${by.getDate()} ${month}` : `by ${month} ${by.getDate()}`
    })
}

function replaceDay(s, on) {
  if (!on) return s
  return s.replace(HY_ON, () => `${HY[on.getMonth()]} ${on.getDate()}-ին՝ ժամը ${pad(on.getHours())}:${pad(on.getMinutes())}-ին`)
}

// `content`: the invitation's final content; `deadline`: the customer's
// reply deadline (a Date or 'YYYY-MM-DD'), if any; `eventDate`: the event's
// date (else content.eventDate). Returns the content with the demo dates
// replaced (the same object when there is nothing to replace).
export function withRealDates(slug, lang, content, { deadline, eventDate } = {}) {
  const demo = defaultsFor(slug, lang)
  if (!demo || !content) return content
  const on = toDate(eventDate || content.eventDate)
  let by = toDate(deadline)
  if (by && on && dayOf(by) > dayOf(on)) by = null

  const walk = (d, c) => {
    if (typeof d === 'string') {
      if (c !== d) return c
      const next = replaceDay(replaceDeadline(d, by), on)
      return next
    }
    if (!d || typeof d !== 'object' || !c || typeof c !== 'object') return c
    let out = c
    for (const k of Object.keys(d)) {
      if (!(k in c)) continue
      const v = walk(d[k], c[k])
      if (v !== c[k]) {
        if (out === c) out = Array.isArray(c) ? [...c] : { ...c }
        out[k] = v
      }
    }
    return out
  }
  return walk(demo, content)
}
