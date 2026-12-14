import { useEffect, useRef, useState } from 'react'
import './bd-rip.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import Intro from './components/Intro'
import { Closing, Countdown, Details, Hero, Rsvp, Witnesses } from './components/Sections'
import { confetti, mountFx, onMusic, setMusic, stopSound } from './lib/fx'

// Luckiest Guy draws the digits and Latin letters of the original; it has
// no Armenian, so Armenian falls back to Noto Sans Armenian Black (the
// stylesheet turns off fake bold, so Luckiest Guy keeps its one weight).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Noto+Sans+Armenian:wght@400;500;600;700;800;900&display=swap'

function MusicButton() {
  const [on, setOn] = useState(false)
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12.5a3 3 0 1 1-2-2.83V6.9L9 8.6z" /></svg>
    </button>
  )
}

function BdRipBody({ editing, isEditing }) {
  const canvasRef = useRef(null)
  const [go, setGo] = useState(editing)

  useEffect(() => mountFx(canvasRef.current), [])
  useEffect(() => () => stopSound(), [])

  // Locks page scroll while the opening scene plays.
  useEffect(() => {
    if (go) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  function begin(burst) {
    setGo(true)
    window.scrollTo(0, 0)
    if (burst) setTimeout(() => confetti(window.innerWidth / 2, window.innerHeight * 0.95, 110, true), 700)
  }

  return (
    <div className={`brp${go ? ' go' : ''}${isEditing ? ' editing' : ''}`}>
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      <Intro editing={editing} onBegin={begin} />
      <main>
        <Hero />
        <Section id="witnesses"><Witnesses /></Section>
        <Section id="details"><Details /></Section>
        <Section id="countdown"><Countdown /></Section>
        <Section id="rsvp"><Rsvp /></Section>
      </main>
      <Section id="closing"><Closing /></Section>
      <SiloonaCredit design="bd-rip" />
      {!isEditing && <MusicButton />}
    </div>
  )
}

// A grown-up birthday as a cartoon crime story: the new age "kills" the
// old one on the opening screen, the guests give their statements, the
// countdown is the old age's time left, and a toy piano plays Happy
// Birthday.
export default function BdRipInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  const editing = isEditing || skipIntro
  useDesignFonts('brp-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the opening scene and
  // the reveals replay cleanly.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <BdRipBody key={viewKey} editing={editing} isEditing={isEditing} />
}
