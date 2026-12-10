import './wd-chapter.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Closing, Cover, DateBlock, DressCode, Photo, Program, Rsvp, Seating, Venue, Welcome, WishBook } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Light weights of Noto Serif Armenian (the monogram, the big day) and
// Cormorant's italic ampersand aren't all in the site-wide font link.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Noto+Serif+Armenian:wght@200;300;400&family=Noto+Sans+Armenian:wght@300;400&display=swap'

// "Արթուր & Վերա" — black-and-white editorial: the cover is a magazine
// page (the initials as a huge serif monogram, a drawn calla, torn black
// paper, ink lines), then a full-bleed portrait, then the day itself set
// like an editorial spread. No intro screen.
export default function WdChapterInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('wcp-fonts', FONTS_HREF)
  return (
    <div className={`wcp${editing ? ' editing' : ''}`}>
      <main className="sheet">
        <Cover />
        <Section id="photo"><Photo /></Section>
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
        <SiloonaCredit design="wd-chapter" />
      </main>
    </div>
  )
}
