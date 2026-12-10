import './wd-wildflower.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Closing, Cover, DateBlock, DressCode, Program, Rsvp, Seating, Venue, Welcome, WishBook } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Light weights of Noto Serif Armenian (the names, the big day) and the
// handwritten ampersand aren't all in the site-wide font link.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Noto+Serif+Armenian:wght@200;300;400&family=Noto+Sans+Armenian:wght@300;400;600&display=swap'

// "Էրիկ & Մարի" — wild flowers on white: a "save the date" card framed by
// hand-painted blooms, buds and sprigs, then the day on the same white
// page, one painted flower at the edge of each section. No intro screen.
export default function WdWildflowerInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('wwf-fonts', FONTS_HREF)
  return (
    <div className={`wwf${editing ? ' editing' : ''}`}>
      <main className="sheet">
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
        <SiloonaCredit design="wd-wildflower" />
      </main>
    </div>
  )
}
