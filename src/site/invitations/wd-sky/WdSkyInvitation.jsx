import { useEffect, useRef, useState } from 'react'
import './wd-sky.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { Backdrop, Countdown, Footer, Hero, Intro, Program, Progress, Quote, Rsvp, SaveDate, Seating, Venue, WishBook } from './components/Sections'
import { onMusic, setMusic, stopSound } from './lib/music'

// Cormorant Garamond and Jost carry the Latin letters and the digits; they
// have no Armenian, so Armenian text falls back letter by letter to Noto
// Serif / Noto Sans Armenian, listed right after them.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=Jost:wght@300;400&family=Noto+Serif+Armenian:wght@300;400&family=Noto+Sans+Armenian:wght@300;400&display=swap'

function MusicButton() {
  const [on, setOn] = useState(false)
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <span className="bars" aria-hidden="true"><i /><i /><i /></span>
    </button>
  )
}

// `noIntro`: editing, or a link that opens straight to the content.
function WdSkyBody({ isEditing, noIntro }) {
  const [go, setGo] = useState(noIntro)
  // the opening fades out, then leaves the page
  const [introOn, setIntroOn] = useState(!noIntro)
  useEffect(() => { if (noIntro) { setGo(true); setIntroOn(false) } }, [noIntro])
  useEffect(() => () => stopSound(), [])

  // Locks page scroll while the opening is up.
  useEffect(() => {
    if (go) return undefined
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  function open() {
    if (go) return
    setGo(true)
    window.scrollTo(0, 0)
    setMusic(true)
    setTimeout(() => setIntroOn(false), 1300)
  }

  return (
    <div className={`wsy${go ? ' go' : ''}${isEditing ? ' editing' : ''}`}>
      <Backdrop />
      <Progress />
      {introOn && <Intro gone={go} onOpen={open} />}
      <main>
        <Hero />
        <div className="panel">
          <SaveDate />
          <Section id="schedule"><Program /></Section>
        </div>
        <Section id="quote"><Quote /></Section>
        <div className="panel">
          <Venue />
          <Section id="countdown"><Countdown /></Section>
          {/* only where the couple ordered seating — renders nothing otherwise */}
          <Seating />
          <Section id="rsvp"><Rsvp /></Section>
          {/* only where the couple ordered the wishes book */}
          <WishBook />
        </div>
      </main>
      <Footer><SiloonaCredit design="wd-sky" style={{ marginTop: 'auto' }} /></Footer>
      {!isEditing && <MusicButton />}
    </div>
  )
}

// "Աննա և Դավիթ" (sky) — one photo of the couple against the sky behind
// the whole page, the names in the sky above them, the content on frosted
// cream panels, a drawn circle with the monogram to open, the day on a
// centred line, a quote in a window of bare photo, Pachelbel's Canon.
export default function WdSkyInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  useDesignFonts('wsy-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the opening and the
  // reveals replay.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <WdSkyBody key={viewKey} isEditing={isEditing} noIntro={isEditing || skipIntro} />
}
