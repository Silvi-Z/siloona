import './wd-sage.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useInvLang } from '../shared/invLang'
import { useDesignFonts } from '../shared/useDesignFonts'
import { Calendar, Closing, Cover, Details, DressCode, Program, Rsvp, Seating, Venue, Welcome, WishBook } from './components/Sections'
import SiloonaCredit from '../shared/SiloonaCredit'

// Cormorant Garamond (Latin and Cyrillic) for the text, Noto Serif
// Armenian wherever it is Armenian, Great Vibes (Latin and Cyrillic) for
// «Save the Date» and the headings' calligraphic capitals.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Great+Vibes&family=Noto+Serif+Armenian:wght@300;400;500&display=swap'

// "Արթուր & Նատալի" — a cream page on sage, after the supplied reference:
// a full-height photo with «Save the Date», headings that open with a
// calligraphic capital under a pen loop, the month with a heart on the
// day, the programme on a sage card held by a brass clip, the dress code
// with its icons and colours, the details with a bow, and the venue over
// a photo. Armenian, Russian and English (data.i18n.js).
export default function WdSageInvitation() {
  const { editing } = useInvitationContent()
  const lang = useInvLang()
  useDesignFonts('wsg-fonts', FONTS_HREF)
  return (
    <div className={`wsg lang-${lang}${editing ? ' editing' : ''}`} lang={lang}>
      <main className="col">
        <Cover />
        <Welcome />
        <Section id="calendar"><Calendar /></Section>
        <Section id="schedule"><Program /></Section>
        <Section id="dressCode"><DressCode /></Section>
        <Section id="details"><Details /></Section>
        <Section id="venue"><Venue /></Section>
        {/* only where the couple ordered seating — renders nothing otherwise */}
        <Seating />
        <Section id="rsvp"><Rsvp /></Section>
        {/* only where the couple ordered the wishes book */}
        <WishBook />
        <Section id="closing"><Closing /></Section>
        <SiloonaCredit design="wd-sage" />
      </main>
    </div>
  )
}
