import { useEffect, useRef, useState } from 'react'
import './ce-bauble.css'
import Section from '../shared/Section'
import { useInvitationContent } from '../shared/EditableContext'
import { useDesignFonts } from '../shared/useDesignFonts'
import SiloonaCredit from '../shared/SiloonaCredit'
import { Countdown, Details, Footer, Hero, Program, Rsvp } from './components/Sections'
import { mountFx, musicOn, onMusic, setMusic, sparkle, stopSound } from './lib/fx'

// Noto Serif / Sans Armenian set the text; Cormorant Garamond only draws
// the dates, times and countdown digits (it has no Armenian).
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Armenian:wght@300;400;500&family=Noto+Sans+Armenian:wght@300;400&family=Cormorant+Garamond:wght@500;600&display=swap'

// The music switch, top right.
function MusicButton() {
  const [on, setOn] = useState(musicOn())
  useEffect(() => onMusic(setOn), [])
  return (
    <button type="button" className={`music${on ? ' on' : ''}`} aria-label="Երաժշտություն" aria-pressed={on} onClick={() => setMusic(!on)}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12.5a3 3 0 1 1-2-2.83V6.9L9 8.6z" /></svg>
    </button>
  )
}

// `.rv` and `.rv-group` get `.in` once they scroll into view (also ones
// that appear later, like the RSVP form coming back).
function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    const sel = '.rv:not(.in),.rv-group:not(.in)'
    if (!('IntersectionObserver' in window)) {
      root.querySelectorAll(sel).forEach((el) => el.classList.add('in'))
      return undefined
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.2 })
    const scan = () => root.querySelectorAll(sel).forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [rootRef])
}

function CeBaubleBody({ isEditing }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => mountFx(canvasRef.current, !isEditing), [isEditing])
  useEffect(() => () => stopSound(), [])
  useReveal(rootRef)

  // The music starts with the guest's first tap (not on the music switch
  // itself, which works on its own); any tap on the page away from the
  // buttons leaves a few stars.
  useEffect(() => {
    if (isEditing) return undefined
    let first = true
    const onDown = (e) => {
      if (first && !e.target.closest('.music')) { first = false; setMusic(true) }
      if (!e.target.closest('button,a,input,label,.orn')) sparkle(e.clientX, e.clientY, 8)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [isEditing])

  return (
    <div ref={rootRef} className={`ceb${isEditing ? ' editing' : ''}`}>
      <canvas className="fx" ref={canvasRef} aria-hidden="true" />
      <Section id="cover"><Hero /></Section>
      <Section id="details"><Details /></Section>
      <section className="sec paper">
        <div className="wrap">
          <Section id="schedule"><Program /></Section>
          <Section id="countdown"><Countdown /></Section>
        </div>
      </section>
      <Section id="rsvp"><Rsvp /></Section>
      <Footer><SiloonaCredit design="ce-bauble" style={{ marginTop: 40 }} /></Footer>
      {!isEditing && <MusicButton />}
    </div>
  )
}

// A Christmas evening: a watercolour of glass baubles that swing, shine
// and ring when tapped, a gift tag with the title dropping in on a ribbon,
// the details beside hanging baubles on cream paper, a countdown on
// baubles, snow, and Silent Night on bells.
export default function CeBaubleInvitation() {
  const { editing: isEditing } = useInvitationContent()
  useDesignFonts('ceb-fonts', FONTS_HREF)

  // Leaving edit mode remounts the invitation so the reveals replay.
  const [viewKey, setViewKey] = useState(0)
  const wasEditing = useRef(isEditing)
  useEffect(() => {
    if (wasEditing.current && !isEditing) setViewKey((k) => k + 1)
    wasEditing.current = isEditing
  }, [isEditing])

  return <CeBaubleBody key={viewKey} isEditing={isEditing} />
}
