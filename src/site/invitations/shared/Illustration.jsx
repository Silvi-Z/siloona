import './illustration.css'
import { useInvitationContent } from './EditableContext'
import { getByPath } from './pathUtils'

// Siloona's own hand-drawn wedding illustrations (church, rings, glasses,
// cake, music…), shared by every design. Each file is a transparent
// line drawing; it is shown as a mask, so the drawing takes the colour of
// the text around it (`color` / currentColor) and fits any palette.
// Width ÷ height of each drawing keeps its proportions at any size.
const files = import.meta.glob('./illustrations/*.webp', { eager: true, import: 'default' })
const url = (name) => files[`./illustrations/${name}.webp`]

const RATIO = {
  church: 67 / 94, toast: 114 / 149, rings: 134 / 90, flute: 80 / 144, coupes: 70 / 68,
  'place-setting': 102 / 80, 'cake-bow': 98 / 74, music: 82 / 76, arch: 104 / 110,
  'ice-bucket': 103 / 159, tower: 137 / 175, 'cake-hearts': 104 / 117, table: 163 / 134,
  car: 147 / 148, 'car-flowers': 114 / 96, coupe: 45 / 74, cake: 93 / 134, cutlery: 58 / 115,
  bottle: 46 / 96, key: 65 / 85, 'menu-plate': 112 / 81, 'ring-box': 75 / 106,
}
export const ILLUSTRATION_NAMES = Object.keys(RATIO)

// What a schedule moment or a place is about, from its own words (hy, ru,
// en) — so the right drawing appears without the couple choosing one.
const MATCH = [
  ['rings', /ամուսն|գրանցում|ЗАГС|загс|регистрац|роспис|registr|civil/i],
  ['ring-box', /նշանադր|помолв|engage|proposal/i],
  ['church', /պսակ|եկեղեց|վանք|венчан|церк|храм|church|ceremony/i],
  ['key', /տուն|տնից|дом|house|home/i],
  ['car', /մեքենա|կորտեժ|ճանապարհ|машин|кортеж|car\b|transfer|depart/i],
  ['flute', /դիմավոր|ֆուրշետ|фуршет|встреч|welcome|cocktail|аперитив/i],
  ['toast', /կենաց|շամպայն|тост|шампан|бокал|toast|champagne/i],
  ['cake-hearts', /տորթ|торт|cake/i],
  ['music', /պար|երաժշտ|դիսկո|танц|музык|дискот|dance|music|party/i],
  ['menu-plate', /ընթրիք|ճաշ|խնջույք|ռեստորան|սրահ|банкет|ужин|обед|ресторан|зал|dinner|banquet|lunch|feast|restaurant|hall|reception/i],
  ['arch', /արարողություն|այգի|բացօթյա|выездн|сад|garden|outdoor|arch/i],
]
// When nothing matches: the order of a typical wedding day.
const DAY = ['church', 'flute', 'toast', 'menu-plate', 'cake-hearts', 'music']

export function pickIllustration(text, i = 0) {
  const hit = MATCH.find(([, re]) => re.test(String(text || '')))
  return hit ? hit[0] : DAY[i % DAY.length]
}

export default function Illustration({ name, size = 56, className = '' }) {
  const src = url(name) ? name : 'church'
  return (
    <span
      className={`siloona-ill ${className}`}
      aria-hidden="true"
      style={{ '--ill': `url(${url(src)})`, height: size, width: Math.round(size * RATIO[src]) }}
    />
  )
}

// A schedule item's drawing: the one the couple chose (`path` → a name),
// else one matched from the label. While editing, a tap cycles through
// all the drawings.
export function ScheduleIllustration({ path, label, i = 0, size, className = '' }) {
  const { data, editing, setField } = useInvitationContent()
  const chosen = getByPath(data, path)
  const name = chosen && url(chosen) ? chosen : pickIllustration(label, i)
  if (!editing) return <Illustration name={name} size={size} className={className} />
  const next = ILLUSTRATION_NAMES[(ILLUSTRATION_NAMES.indexOf(name) + 1) % ILLUSTRATION_NAMES.length]
  return (
    <button type="button" className={`siloona-ill-pick ${className}`} title="Փոխել նկարը" aria-label="Փոխել նկարը" onClick={() => setField(path, next)}>
      <Illustration name={name} size={size} />
    </button>
  )
}
