import './wd-grove.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Backdrop, Closing, Cover, DateBlock, DressCode, Program, Rsvp, Seating, Venue, Welcome, WishBook } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Light weights of Noto Serif Armenian (the names, the headings), Noto
// Sans Armenian for the small tracked lines, Cormorant for the numbers
// and the ampersand.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Noto+Serif+Armenian:wght@200;300;400&family=Noto+Sans+Armenian:wght@300;400;500&display=swap'

// "Դավիթ & Անի" — a walk in the forest: one photo of the couple on a
// forest path stays behind the whole page. The names stand in the misty
// canopy; under the day's words the forest softens and darkens; at the
// end it clears and the couple walks on. The day's moments and the places
// carry Siloona's hand-drawn illustrations. No intro screen.
export default function WdGroveInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('wgv-fonts', FONTS_HREF)
  return (
    <div className={`wgv${editing ? ' editing' : ''}`}>
      <Backdrop />
      <main className="col">
        <Cover />
        <Welcome />
        <Section id="countdown"><DateBlock /></Section>
        <Section id="schedule"><Program /></Section>
        <Section id="venue"><Venue /></Section>
        <Section id="dressCode"><DressCode /></Section>
        {/* only where the couple ordered seating — renders nothing otherwise */}
        <Seating />
        <Section id="rsvp"><Rsvp /></Section>
        {/* only where the couple ordered the wishes book */}
        <WishBook />
        <Section id="closing"><Closing /></Section>
        <SiloonaCredit design="wd-grove" />
      </main>
    </div>
  )
}
