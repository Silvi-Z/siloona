import { useEffect, useRef, useState } from 'react'
import './ce-ornament.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { Card, Cover, Painting, RsvpSheet, useOrnamentTaps } from './components/Sections'
import { mountFx, musicOn, onMusic, setMusic, stopSound } from './lib/fx'

// Noto Serif / Sans Armenian set the text; Cormorant Garamond only draws
// the date and countdown digits (it has no Armenian).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@300;400;500&family=Noto+Sans+Armenian:wght@300;400&family=Cormorant+Garamond:wght@500;600&display=swap'

// The music-box switch, top right.
function MusicButton() {
  const [on, setOn] = useState(musicOn())
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12.5a3 3 0 1 1-2-2.83V6.9L9 8.6z" /></svg>
    </button>
  )
}

function CeOrnamentBody({ isEditing }) {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const dlgRef = useRef(null)
  const [answered, setAnswered] = useState(false)

  useEffect(() => mountFx(canvasRef.current, !isEditing), [isEditing])
  useEffect(() => () => stopSound(), [])
  useOrnamentTaps(stageRef, !isEditing)

  // The music box starts with the guest's first tap (not on the music
  // switch itself, which works on its own).
  useEffect(() => {
    if (isEditing) return undefined
    const first = (e) => {
      if (e.target.closest('.music')) return
      document.removeEventListener('pointerdown', first)
      setMusic(true)
    }
    document.addEventListener('pointerdown', first)
    return () => document.removeEventListener('pointerdown', first)
  }, [isEditing])

  const open = () => { try { dlgRef.current.showModal() } catch { dlgRef.current.setAttribute('open', '') } }
  const close = () => { try { dlgRef.current.close() } catch { dlgRef.current.removeAttribute('open') } }

  return (
    <div className={`ceo${isEditing ? ' editing' : ''}`}>
      <Painting ref={stageRef} />
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      <Section id="cover"><Cover /></Section>
      <main>
        <Card answered={answered} onOpen={open} />
        {isEditing && <Section id="rsvp"><RsvpSheet /></Section>}
        <SiloonaCredit design="ce-ornament" />
      </main>
      {!isEditing && (
        <Section id="rsvp">
          <dialog ref={dlgRef} aria-labelledby="ceo-dh">
            <RsvpSheet onDone={() => setAnswered(true)} onClose={close} />
          </dialog>
        </Section>
      )}
      {!isEditing && <MusicButton />}
    </div>
  )
}

// A Christmas evening: a painted fir tree with twinkling lights and
// wooden ornaments that swing and chime when tapped, a cream card with a
// hook sliding up over it, the RSVP in a small sheet, and a music box
// playing O Tannenbaum.
export default function CeOrnamentInvitation() {
  const { editing: isEditing } = useInvitationContent()
  useDesignFonts('ceo-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the reveals replay.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <CeOrnamentBody key={viewKey} isEditing={isEditing} />
}
