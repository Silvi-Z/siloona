import { useEffect, useRef, useState } from 'react'
import './gp-tiny.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { Closing, Countdown, DateBlock, DressCode, Hero, Program, Rsvp, Venue, Welcome } from './components/Sections'
import { musicOn, onMusic, setMusic, stopSound } from './lib/music'

// Thin weights of Noto Serif Armenian for the text, Cormorant Garamond for
// the numerals (it has no Armenian).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@200;300;400&family=Noto+Sans+Armenian:wght@300;400&family=Cormorant+Garamond:wght@300;400&display=swap'

// The music-box switch, top right.
function MusicButton() {
  const [on, setOn] = useState(musicOn())
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <i /><i /><i />
    </button>
  )
}

function GpTinyBody({ isEditing }) {
  const [guess, setGuess] = useState('')
  useEffect(() => () => stopSound(), [])

  // The music box starts with the guest's first tap (not on the switch
  // itself, which works on its own).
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

  return (
    <div className={`gpt${isEditing ? ' editing' : ''}${guess ? ` ${guess}` : ''}`}>
      <Hero />
      <main className="page">
        <Welcome />
        <Section id="date"><DateBlock /></Section>
        <Section id="countdown"><Countdown /></Section>
        <Section id="schedule"><Program /></Section>
        <Section id="details"><Venue /></Section>
        <Section id="dressCode"><DressCode /></Section>
        <Section id="rsvp"><Rsvp onGuess={setGuess} /></Section>
      </main>
      <Closing><SiloonaCredit design="gp-tiny" style={{ marginTop: 48 }} /></Closing>
      {!isEditing && <MusicButton />}
    </div>
  )
}

// "Տղա՞, թե՞ աղջի՞կ" — minimal and monochrome: one black-and-white photo
// of the parents-to-be with tiny knitted booties, white paper, thin black
// type; colour only in the title's two question marks (blue and pink) and
// in the hairlines once a guest makes a guess. Brahms' Lullaby on a music
// box.
export default function GpTinyInvitation() {
  const { editing: isEditing } = useInvitationContent()
  useDesignFonts('gpt-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the reveals replay.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <GpTinyBody key={viewKey} isEditing={isEditing} />
}
