// Everything the design derives from eventDate. Armenian month names are
// written out: browsers often have none.
const MONTHS = ['Հունվար', 'Փետրվար', 'Մարտ', 'Ապրիլ', 'Մայիս', 'Հունիս', 'Հուլիս', 'Օգոստոս', 'Սեպտեմբեր', 'Հոկտեմբեր', 'Նոյեմբեր', 'Դեկտեմբեր']
const MONTHS_G = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']
const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']
// The calendar's header row, Monday first.
export const WEEK_SHORT = ['Երկ', 'Երք', 'Չրք', 'Հնգ', 'Ուր', 'Շբթ', 'Կիր']

export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const y = d.getFullYear(), m = d.getMonth()
  return {
    date: d,
    day: d.getDate(),
    monthName: MONTHS[m],
    month: MONTHS_G[m],
    year: y,
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    // The cover's "12 · 06 · 2027".
    dots: `${pad(d.getDate())} · ${pad(m + 1)} · ${y}`,
    // The month grid: blanks before the 1st (Monday first), then the days.
    lead: (new Date(y, m, 1).getDay() + 6) % 7,
    days: new Date(y, m + 1, 0).getDate(),
  }
}
