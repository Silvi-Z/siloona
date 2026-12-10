// Everything the design derives from eventDate. Armenian month names are
// written out: browsers often have none.
const MONTHS_G = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']
const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']

export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return {
    date: d,
    day: d.getDate(),
    month: MONTHS_G[d.getMonth()],
    year: d.getFullYear(),
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    long: `${d.getDate()} ${MONTHS_G[d.getMonth()]} ${d.getFullYear()}`,
  }
}

// The monogram's letters: the first letter of each name, as a capital.
export const initial = (name) => (String(name || '').trim().charAt(0) || '·').toLocaleUpperCase('hy')
