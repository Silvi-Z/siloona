import './bp-angel.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { Closing, Countdown, DateBlock, Dress, Family, Hero, Places, Rsvp, Welcome, WishBook } from './components/Sections'

// Thin Noto Serif Armenian for the words, Cormorant Garamond for the
// numerals (it has no Armenian).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@200;300;400&family=Noto+Sans+Armenian:wght@300;400&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&display=swap'

// A christening read inside one tall arch: a soft blue-grey frame on warm
// ivory, the little watercolour angel at its top, pale blue leaves along
// the margins (the painted pictures themselves, assets/). The angel floats
// gently; each part rises softly into view.
export default function BpAngelInvitation() {
  const { editing } = useInvitationContent()
  useDesignFonts('bpa-fonts', FONTS_HREF)

  return (
    <div className={`bpa${editing ? ' editing' : ''}`}>
      <div className="sheet">
        <i className="lv lv-l" aria-hidden="true" />
        <i className="lv lv-r" aria-hidden="true" />
        <i className="lv lv-t" aria-hidden="true" />
        <i className="lv lv-b" aria-hidden="true" />
        <div className="arch">
          <Section id="hero"><Hero /></Section>
          <Welcome />
          <Family />
          <Section id="date"><DateBlock /></Section>
          <Section id="countdown"><Countdown /></Section>
          <Places />
          <Section id="dressCode"><Dress /></Section>
          <Section id="rsvp"><Rsvp /></Section>
          <WishBook />
          <Closing><SiloonaCredit design="bp-angel" style={{ marginTop: 40 }} /></Closing>
        </div>
      </div>
    </div>
  )
}
