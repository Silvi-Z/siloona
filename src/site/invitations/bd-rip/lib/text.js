import { getByPath } from '../../shared/pathUtils'

const MONTHS_G = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']
const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']

// Everything the design derives from eventDate.
export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return {
    day: d.getDate(),
    month: MONTHS_G[d.getMonth()],
    year: d.getFullYear(),
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

// The new age and the one before it («30» → «29»).
export function ages(data) {
  const age = String(data.person?.age ?? '').trim()
  const n = parseInt(age, 10)
  return { age, old: Number.isFinite(n) ? String(n - 1) : '' }
}

// A text with {age} and {old} filled in.
export function fillAges(text, data) {
  const { age, old } = ages(data)
  return String(text || '').replace(/\{age\}/g, age).replace(/\{old\}/g, old)
}

export const textAt = (data, path) => fillAges(getByPath(data, path), data)
