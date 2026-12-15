import { useEffect, useRef, useState } from 'react'
import { useInvitationContent } from '../../shared/EditableContext'
import { setMusic } from '../lib/music'
import { Envelope } from './Plush'

// The timeline after the tap, in ms (each step eases in softly over the
// one before it — see .bdp .intro in the stylesheet).
const FLAP = 200 // the flap starts folding back (1.8s)
const RISE = 1500 // the card rises out, the envelope settles lower (2s)
const ZOOM = 3600 // the view glides in to the card's words (2.4s)
const FADE = 5900 // the card dissolves into the page (1.1s)
const GONE = 7100

// The opening scene: the closed plush envelope breathing softly on white.
// A tap opens it — the flap folds back, the card rises, and the view glides
// in until the card's words sit exactly where the cover's are, then the
// scene dissolves into the page. The music starts with the tap. Skipped in
// edit mode; with reduced motion the tap simply fades it away.
export default function Intro({ editing, onDone }) {
  const { data } = useInvitationContent()
  const [phase, setPhase] = useState(0) // 0 closed, 1 opening, 2 rising, 3 zoom, 4 fading
  const [gone, setGone] = useState(editing)
  const stageRef = useRef(null)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  // Edit mode (also when it is switched on later) has no opening scene.
  useEffect(() => {
    if (editing) onDone()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  // The view's move: scale the stage so the card's name is the cover
  // name's size, and shift it so the two names coincide.
  function zoomIn() {
    const stage = stageRef.current
    const from = stage?.querySelector('.face .nm')
    const to = document.querySelector('.bdp .hero .face .nm')
    if (!from || !to) return
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), o = stage.getBoundingClientRect()
    const s = b.height / a.height
    const tx = b.left + b.width / 2 - o.left - s * (a.left + a.width / 2 - o.left)
    const ty = b.top + b.height / 2 - o.top - s * (a.top + a.height / 2 - o.top)
    stage.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`
  }

  function open() {
    if (phase) return
    setMusic(true)
    window.scrollTo(0, 0)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase(4); onDone()
      timers.current.push(setTimeout(() => setGone(true), 700))
      return
    }
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms))
    at(FLAP, () => setPhase(1))
    at(RISE, () => setPhase(2))
    at(ZOOM, () => { zoomIn(); setPhase(3) })
    at(FADE, () => { setPhase(4); onDone() })
    at(GONE, () => setGone(true))
  }

  if (gone || editing) return null
  return (
    <div className={`intro p${phase}`}>
      <div className="stage" ref={stageRef}>
        <div
          className="env-btn" role="button" tabIndex={0} aria-label="Բացել հրավերը"
          onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open() } }}
        >
          <Envelope seal={data.person.age}>
            <div className="face">
              <p className="k">{data.hero.kicker}</p>
              <p className="nm">{data.person.name}</p>
            </div>
          </Envelope>
        </div>
      </div>
      <p className="hint">{data.intro.hint}</p>
    </div>
  )
}
