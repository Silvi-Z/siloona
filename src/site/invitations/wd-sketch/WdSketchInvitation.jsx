import './wd-sketch.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Closing, DateBlock, DressCode, Hero, Program, Rsvp, Seating, Venue, Welcome, WishBook } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Mrs Saint Delafield for the handwritten line (a Latin script: Armenian
// typed there falls back to Noto Serif Armenian), Cormorant for numerals,
// light weights of Noto Serif Armenian.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Noto+Serif+Armenian:wght@300;400;500&display=swap'

// "Գոռ & Մարիամ" — a hand-drawn couple on cream paper: the bride leading
// the groom by his tie (from the supplied save-the-date artwork). The
// cover reproduces the card and comes alive — the drawing sketches in,
// the handwriting writes itself, the bride keeps tugging — and the rest
// of the sheet follows in the same pencil-and-paper hand. No intro screen.
export default function WdSketchInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('wsk-fonts', FONTS_HREF)
  return (
    <div className={`wsk${editing ? ' editing' : ''}`}>
      <main className="sheet">
        <Hero />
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
        <SiloonaCredit design="wd-sketch" />
      </main>
    </div>
  )
}
