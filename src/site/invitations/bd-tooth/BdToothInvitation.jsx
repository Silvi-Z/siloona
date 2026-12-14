import { useEffect, useRef, useState } from 'react'
import './bd-tooth.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import Intro from './components/Intro'
import { Closing, Countdown, Details, Guess, Hero, Rsvp, Story } from './components/Sections'
import { bubble, confetti, mountFx, onMusic, setAmbient, setMusic, stopSound } from './lib/fx'

// Fredoka gives the round numerals of the original; its Armenian letters
// fall back to Noto Sans Armenian (Fredoka, Nunito and Caveat have no
// Armenian). The handwritten lines use Noto Serif Armenian.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&family=Noto+Sans+Armenian:wght@400;500;600&family=Noto+Serif+Armenian:wght@400;500&display=swap'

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

function BdToothBody({ editing, isEditing }) {
  const canvasRef = useRef(null)
  const bunnyRef = useRef(null)
  const [go, setGo] = useState(editing)
  const [pick, setPick] = useState(null)

  useEffect(() => mountFx(canvasRef.current), [])
  useEffect(() => () => stopSound(), [])

  // Locks page scroll while the opening screen is up.
  useEffect(() => {
    if (go) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  // Once open: bubbles drift up now and then, and foam rises from the
  // bunny's toothbrush while the cover is on screen.
  useEffect(() => {
    if (!go || isEditing) return
    setAmbient(true)
    const id = setInterval(() => {
      const r = bunnyRef.current?.getBoundingClientRect()
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return
      bubble(r.left + r.width * 0.1, r.top + r.height * 0.5, false)
    }, 380)
    return () => { clearInterval(id); setAmbient(false) }
  }, [go, isEditing])

  function begin(burst) {
    setGo(true)
    window.scrollTo(0, 0)
    if (burst) {
      const W = window.innerWidth, H = window.innerHeight
      confetti(W / 2, H / 2, 80)
      for (let i = 0; i < 14; i++) bubble(W / 2 + (Math.random() - 0.5) * 160, H / 2 + Math.random() * 80, true)
    }
  }

  return (
    <div className={`bdt${go ? ' go' : ''}${isEditing ? ' editing' : ''}`}>
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      <Intro editing={editing} onBegin={begin} />
      <main>
        <Hero bunnyRef={bunnyRef} />
        <Section id="story"><Story /></Section>
        <Section id="details"><Details /></Section>
        <Section id="guess"><Guess pick={pick} onPick={setPick} /></Section>
        <Section id="countdown"><Countdown /></Section>
        <Section id="rsvp"><Rsvp pick={pick} /></Section>
      </main>
      <Section id="closing"><Closing /></Section>
      <SiloonaCredit design="bd-tooth" />
      {!isEditing && <MusicButton />}
    </div>
  )
}

// Atamhatik, the first-tooth party — a tooth peeks over a bubbly screen,
// a bunny brushes its teeth on the cover, guests guess what the baby will
// pick from the tray (the guess goes with the RSVP), and a music box plays
// Twinkle Twinkle Little Star.
export default function BdToothInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  const editing = isEditing || skipIntro
  useDesignFonts('bdt-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the opening screen and
  // the reveals replay cleanly.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <BdToothBody key={viewKey} editing={editing} isEditing={isEditing} />
}
