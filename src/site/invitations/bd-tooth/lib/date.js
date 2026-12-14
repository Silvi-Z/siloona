// Genitive month names («1 մայիսի») and the locative used by the
// closing line («1 մայիսին»).
const MONTHS_G = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']
const MONTHS = ['ՀՈՒՆՎԱՐ', 'ՓԵՏՐՎԱՐ', 'ՄԱՐՏ', 'ԱՊՐԻԼ', 'ՄԱՅԻՍ', 'ՀՈՒՆԻՍ', 'ՀՈՒԼԻՍ', 'ՕԳՈՍՏՈՍ', 'ՍԵՊՏԵՄԲԵՐ', 'ՀՈԿՏԵՄԲԵՐ', 'ՆՈՅԵՄԲԵՐ', 'ԴԵԿՏԵՄԲԵՐ']
const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']

// Everything the design derives from eventDate.
export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const month = MONTHS_G[d.getMonth()]
  return {
    day: d.getDate(),
    month,
    monthCaps: MONTHS[d.getMonth()],
    year: d.getFullYear(),
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    on: `${d.getDate()} ${month}ն`,
  }
}
