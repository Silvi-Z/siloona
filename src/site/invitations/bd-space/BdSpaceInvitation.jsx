import { useEffect, useRef, useState } from 'react'
import './bd-space.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import Intro from './components/Intro'
import { Closing, Countdown, Hero, Program, Rsvp, Venue } from './components/Sections'
import { burst, mountFx, onMusic, setMusic, stopSound } from './lib/fx'
import SiloonaCredit from '../shared/SiloonaCredit'

// Fredoka: the rounded numerals (age, countdown, times). The Armenian
// serif and sans are already in the site-wide font link.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&display=swap'

// The music-box switch, top right.
function MusicButton() {
  const [on, setOn] = useState(false)
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12.5a3 3 0 1 1-2-2.83V6.9L9 8.6z" /></svg>
    </button>
  )
}

function BdSpaceBody({ editing, isEditing }) {
  const canvasRef = useRef(null)
  const [go, setGo] = useState(editing)

  useEffect(() => mountFx(canvasRef.current), [])
  useEffect(() => () => stopSound(), [])

  // Locks page scroll while the launch screen is up.
  useEffect(() => {
    if (go) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  function begin() {
    setGo(true)
    window.scrollTo(0, 0)
    if (!editing) setTimeout(() => burst(window.innerWidth / 2, window.innerHeight * 0.45, 80, 7), 900)
  }

  return (
    <div className={`bsp${go ? ' go' : ''}${isEditing ? ' editing' : ''}`}>
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      <Intro editing={editing} onBegin={begin} />
      <main>
        <Hero />
        <Section id="venue"><Venue /></Section>
        <Section id="schedule"><Program /></Section>
        <Section id="countdown"><Countdown /></Section>
        <Section id="rsvp"><Rsvp /></Section>
      </main>
      <Section id="closing"><Closing /></Section>
      <SiloonaCredit design="bd-space" />
      {!isEditing && <MusicButton />}
    </div>
  )
}

// "Լևոնը 4 տարեկան է" — a little astronaut's birthday mission. A launch
// countdown opens it; watercolour planets, a rocket, an astronaut and a
// UFO float round the name (tap them); the programme is a mission plan
// and the RSVP prints a boarding pass. A music box plays "Twinkle,
// Twinkle" after a tapped launch.
export default function BdSpaceInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  const editing = isEditing || skipIntro
  useDesignFonts('bsp-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the launch and the
  // reveals replay cleanly.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <BdSpaceBody key={viewKey} editing={editing} isEditing={isEditing} />
}
