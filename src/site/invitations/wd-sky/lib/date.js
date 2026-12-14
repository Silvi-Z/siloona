// Everything the design derives from eventDate. Armenian month names are
// written out: browsers often have none.
const MONTHS = ['Հունվար', 'Փետրվար', 'Մարտ', 'Ապրիլ', 'Մայիս', 'Հունիս', 'Հուլիս', 'Օգոստոս', 'Սեպտեմբեր', 'Հոկտեմբեր', 'Նոյեմբեր', 'Դեկտեմբեր']
const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']

export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const y = d.getFullYear()
  return {
    date: d,
    // "12 · 06 · 2027"
    dots: `${pad(d.getDate())} · ${pad(d.getMonth() + 1)} · ${y}`,
    // The big date: 12 / 06 / 27 with the weekday, the month and the year under them.
    big: [
      [pad(d.getDate()), WEEKDAYS[d.getDay()]],
      [pad(d.getMonth() + 1), MONTHS[d.getMonth()]],
      [pad(y % 100), String(y)],
    ],
  }
}

// The first letter of a name, for the monogram («Աննա» → «Ա»).
export const initial = (name) => Array.from((name || '').trim())[0] || ''
