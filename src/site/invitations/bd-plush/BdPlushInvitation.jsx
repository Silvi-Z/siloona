import { useEffect, useRef, useState } from 'react'
import './bd-plush.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import Intro from './components/Intro'
import { FurDefs } from './components/Plush'
import { Closing, Countdown, DateBlock, Hero, PlaceBand, Program, Rsvp, WishBook, Welcome } from './components/Sections'
import { musicOn, onMusic, setMusic, stopSound } from './lib/music'
import { paletteOf } from './lib/palettes'

// Thin Noto Serif Armenian for the words, Cormorant Garamond for the
// numerals (it has no Armenian).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@200;300;400&family=Noto+Sans+Armenian:wght@300;400&family=Cormorant+Garamond:wght@300;400&display=swap'

function MusicButton() {
  const [on, setOn] = useState(musicOn())
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <i /><i /><i />
    </button>
  )
}

function BdPlushBody({ editing, isEditing }) {
  const { data } = useInvitationContent()
  // the chosen colours (lib/palettes.js): the fur, and the accent of the words
  const palette = paletteOf(data.palette)
  const [go, setGo] = useState(editing)
  useEffect(() => () => stopSound(), [])

  // The page stays still under the opening scene.
  useEffect(() => {
    if (go) return undefined
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = prev }
  }, [go])

  return (
    <div className={`bdp${go ? ' go' : ''}${isEditing ? ' editing' : ''}`} style={{ '--wine': palette.accent, '--deep': palette.deep }}>
      <FurDefs palette={palette} />
      <Intro editing={editing} onDone={() => setGo(true)} />
      <Section id="cover"><Hero /></Section>
      <main className="page">
        <Welcome />
        <Section id="date"><DateBlock /></Section>
      </main>
      <Section id="countdown"><Countdown /></Section>
      <main className="page">
        <Section id="schedule"><Program /></Section>
      </main>
      <PlaceBand />
      <main className="page">
        <Section id="rsvp"><Rsvp /></Section>
        <WishBook />
      </main>
      <Closing><SiloonaCredit design="bd-plush" style={{ marginTop: 48 }} /></Closing>
      {go && !isEditing && <MusicButton />}
    </div>
  )
}

// A grown-up birthday in a plush envelope: a closed envelope of wine-red
// faux fur that opens slowly at a tap — the flap folds back, the card
// rises and the view glides in until the card's words become the cover —
// then a cream page with a plush band, and the envelope, closed, at the
// end. Happy Birthday plays as a slow piano waltz.
export default function BdPlushInvitation() {
  const { editing: isEditing, skipIntro } = useInvitationContent()
  const editing = isEditing || skipIntro
  useDesignFonts('bdp-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the opening replays.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <BdPlushBody key={viewKey} editing={editing} isEditing={isEditing} />
}
