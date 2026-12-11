import './bd-teddy.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Closing, Countdown, Hero, Program, Rsvp, Venue, Welcome } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Noto Serif Armenian with its width axis: the condensed capitals of the
// title and date lines, and the (synthetic italic) script name.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wdth,wght@62.5..100,300..700&display=swap'

// "Արամի առաջին տարեդարձը" — a watercolour teddy bear in a harlequin party
// hat, on an oval paper card over a pale blue harlequin with gold
// sparkles. The other sections are paper capsules on the same harlequin.
export default function BdTeddyInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('bth-fonts', FONTS_HREF)
  return (
    <div className={`bth${editing ? ' editing' : ''}`}>
      <main className="sheet">
        <Hero />
        <Welcome />
        <Section id="countdown"><Countdown /></Section>
        <Section id="schedule"><Program /></Section>
        <Section id="venue"><Venue /></Section>
        <Section id="rsvp"><Rsvp /></Section>
        <Section id="closing"><Closing /></Section>
        <SiloonaCredit design="bd-teddy" />
      </main>
    </div>
  )
}
