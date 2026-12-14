import { useEffect, useRef, useState } from 'react'
import './gp-bows.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import Intro from './components/Intro'
import { Closing, Countdown, Details, Hero, Rsvp, Teams, Ultrasound } from './components/Sections'
import { confetti, mountFx, onMusic, setMusic, stopSound } from './lib/fx'
import SiloonaCredit from '../shared/SiloonaCredit'

// The light weights of the Armenian serif and sans, and Cormorant for the
// question mark and the countdown numerals.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@300;400;500&family=Noto+Sans+Armenian:wght@300;400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap'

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

function GpBowsBody({ editing, isEditing }) {
  const canvasRef = useRef(null)
  const [go, setGo] = useState(editing)
  const [team, setTeam] = useState('')

  useEffect(() => mountFx(canvasRef.current), [])
  useEffect(() => () => stopSound(), [])

  // Locks page scroll while the envelope is up.
  useEffect(() => {
    if (go) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  function begin() {
    setGo(true)
    window.scrollTo(0, 0)
    if (!editing) confetti(window.innerWidth / 2, window.innerHeight / 2, 90)
  }

  return (
    <div className={`gbw${go ? ' go' : ''}${team ? ` team-${team}` : ''}${isEditing ? ' editing' : ''}`}>
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      <Intro editing={editing} onBegin={begin} />
      <main>
        <Hero />
        <Section id="ultrasound"><Ultrasound /></Section>
        <Section id="details"><Details /></Section>
        <Section id="teams"><Teams team={team} onTeam={setTeam} /></Section>
        <Section id="countdown"><Countdown /></Section>
        <Section id="rsvp"><Rsvp team={team} /></Section>
      </main>
      <Section id="closing"><Closing /></Section>
      <SiloonaCredit design="gp-bows" />
      {!isEditing && <MusicButton />}
    </div>
  )
}

// "Տղա՞, թե՞ աղջիկ" with bows — a sealed envelope opens to the baby's
// first ultrasound photo; blue and pink bows sway over the cover, guests
// pick Team Boy or Team Girl (the pick goes with the RSVP), tap the
// balloons for teasers, and a music box plays Brahms' Lullaby.
export default function GpBowsInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  const editing = isEditing || skipIntro
  useDesignFonts('gbw-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the envelope and the
  // reveals replay cleanly.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <GpBowsBody key={viewKey} editing={editing} isEditing={isEditing} />
}
