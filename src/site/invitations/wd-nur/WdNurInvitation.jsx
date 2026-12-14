import { useEffect, useRef, useState } from 'react'
import './wd-nur.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { Closing, Countdown, DateBlock, Hero, Intro, Program, Rsvp, Seating, Story, VenueBand, WishBook } from './components/Sections'
import { burst, mountFx, onMusic, setDrift, setMusic, stopSound } from './lib/fx'

// Noto Serif / Sans Armenian set the text; Cormorant Garamond only draws
// the ampersand and the digits (it has no Armenian).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@300;400;500&family=Noto+Sans+Armenian:wght@300;400&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&display=swap'

function MusicButton() {
  const [on, setOn] = useState(false)
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12.5a3 3 0 1 1-2-2.83V6.9L9 8.6z" /></svg>
    </button>
  )
}

// `noIntro`: editing, or a link that opens straight to the content.
function WdNurBody({ isEditing, noIntro }) {
  const canvasRef = useRef(null)
  // '' → the opening screen; 'open' → splitting; 'gone' → faded away
  const [intro, setIntro] = useState(noIntro ? 'gone' : '')
  const go = intro === 'gone'
  // Entering the editor mid-opening: straight to the content.
  useEffect(() => { if (noIntro) setIntro('gone') }, [noIntro])

  useEffect(() => mountFx(canvasRef.current), [])
  useEffect(() => () => stopSound(), [])
  useEffect(() => { setDrift(go && !isEditing) }, [go, isEditing])

  // Locks page scroll while the opening screen is up.
  useEffect(() => {
    if (go) return undefined
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  // Once open, a tap on the page (not on a control) lets a few seeds fall.
  useEffect(() => {
    if (!go || isEditing) return undefined
    const tap = (e) => { if (!e.target.closest('button,a,input,textarea,select,label,dialog')) burst(e.clientX, e.clientY, 8, 4) }
    document.addEventListener('pointerdown', tap)
    return () => document.removeEventListener('pointerdown', tap)
  }, [go, isEditing])

  function open(sound, at) {
    setIntro('open')
    if (sound) setMusic(true)
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (at) setTimeout(() => burst(at.x, at.y, 70, 9), rm ? 0 : 450)
    setTimeout(() => { setIntro('gone'); window.scrollTo(0, 0) }, rm ? 100 : 1100)
  }

  return (
    <div className={`wnu${go ? ' go' : ''}${isEditing ? ' editing' : ''}`}>
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      {intro !== 'gone' && <Intro state={intro} onOpen={open} />}
      <main>
        <Hero />
        <Story />
        <Section id="date"><DateBlock /></Section>
        <Section id="schedule"><Program /></Section>
        <VenueBand />
        <Section id="countdown"><Countdown /></Section>
        {/* only where the couple ordered seating — renders nothing otherwise */}
        <Seating />
        <Section id="rsvp"><Rsvp /></Section>
        {/* only where the couple ordered the wishes book */}
        <WishBook />
      </main>
      <Section id="closing"><Closing /></Section>
      <div className="credit"><SiloonaCredit design="wd-nur" /></div>
      {!isEditing && <MusicButton />}
    </div>
  )
}

// "Աննա & Դավիթ" — pomegranates: a watercolor of a whole fruit and an open
// one on wine. The opening screen splits the painting and seeds burst out;
// a rug-patterned frame and gold-foil names on the cover; the story brings
// the two halves together over the couple's names; a June calendar with a
// beating heart, the day on a growing line, the places under gold arches,
// a countdown on wine tiles, and a duduk-like melody.
export default function WdNurInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  useDesignFonts('wnu-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the opening and the
  // reveals replay.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <WdNurBody key={viewKey} isEditing={isEditing} noIntro={isEditing || skipIntro} />
}
