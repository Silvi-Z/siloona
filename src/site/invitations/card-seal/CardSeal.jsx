import './card-seal.css'
import Editable from '../shared/Editable'
import Section from '../shared/Section'
import { InvitationContentProvider, useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { cardSealDefaultData } from './data'
import template from './assets/template.webp'

const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:wght@300;400;500&display=swap'

const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']
const MONTHS_GEN = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']

function dateParts(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return { weekday: WEEKDAYS[d.getDay()], day: d.getDate(), month: MONTHS_GEN[d.getMonth()], time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }
}

// The card itself (1152 × 2048 template; everything is placed in % / cqw
// of the card so it scales as one piece). The text sits on the torn paper,
// below the seal and clear of the star and the tree at the bottom corners.
function Card() {
  const { data, editing } = useInvitationContent()
  useDesignFonts('csl-fonts', FONTS_HREF)
  const d = dateParts(data.eventDate)
  return (
    <div className="csl-card">
      <img className="tpl" src={template} alt="" aria-hidden="true" />

      <p className="company"><Editable path="company" /></p>
      <h1 className="script"><Editable path="script" /></h1>
      <p className="year"><Editable path="year" /></p>

      <Section id="message">
        <p className="msg"><Editable path="message" /></p>
      </Section>

      <div className="when">
        <span className="side">{d.weekday}</span>
        <span className="mid">
          {editing
            ? <Editable path="eventDate" type="date" />
            : <><b>{d.day}</b><span>{d.month}</span></>}
        </span>
        <span className="side">Ժամը {d.time}</span>
      </div>

      <Section id="venue">
        <p className="addr"><Editable path="venue.name" /><br /><Editable path="venue.address" /></p>
      </Section>
    </div>
  )
}

// The card on its page (preview, dashboard, published link).
export default function CardSealInvitation() {
  return (
    <div className="csl">
      <div className="csl-sheet"><Card /></div>
      <SiloonaCredit design="card-seal" />
    </div>
  )
}

// The catalog thumbnail: the same card, rendered from its default content.
export function CardSealArt() {
  return (
    <div className="csl-art">
      <InvitationContentProvider defaultData={cardSealDefaultData} editing={false}>
        <div className="csl-sheet"><Card /></div>
      </InvitationContentProvider>
    </div>
  )
}
