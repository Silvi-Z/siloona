import './wd-linen.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Backdrop, Closing, Cover, DateBlock, DressCode, Program, Rsvp, Seating, Venue, Welcome, Win, WishBook } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Noto Serif Armenian with its width axis (the tall narrow headings and
// names), Noto Sans Armenian for the small lines, Pinyon Script for the
// ampersand only.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wdth,wght@62.5..100,300..600&family=Noto+Sans+Armenian:wght@300;400;500&family=Pinyon+Script&display=swap'

// "Լևոն & Մարիամ" — linen: an ivory page laid over the couple's joined
// hands, which show through windows cut into the paper — an arch on the
// cover, a strip, a circle, the arch again at the end. Numbered sections
// set to the left in tall narrow letters; the day's moments and the places
// carry Siloona's hand-drawn illustrations. No intro screen.
export default function WdLinenInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('wle-fonts', FONTS_HREF)
  return (
    <div className={`wle${editing ? ' editing' : ''}`}>
      <Backdrop />
      <main className="col">
        <Cover />
        <Welcome />
        <Section id="countdown"><DateBlock /></Section>
        <Win shape="strip" />
        <Section id="schedule"><Program /></Section>
        <Section id="venue"><Venue /></Section>
        <Win shape="circle" />
        <Section id="dressCode"><DressCode /></Section>
        {/* only where the couple ordered seating — renders nothing otherwise */}
        <Seating />
        <Section id="rsvp"><Rsvp /></Section>
        {/* only where the couple ordered the wishes book */}
        <WishBook />
        <Section id="closing"><Closing /></Section>
        <div className="paper foot"><SiloonaCredit design="wd-linen" /></div>
      </main>
    </div>
  )
}
