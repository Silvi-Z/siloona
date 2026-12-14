import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { useInvitationContent } from '../../shared/EditableContext'
import { setMusic } from '../lib/fx'
import sealImg from '../assets/seal.webp'
import bowBlue from '../assets/bow-blue.webp'
import bowPink from '../assets/bow-pink.webp'

// The sealed envelope: a tap (or Enter) lifts the flap, the ultrasound
// photo rises out and the music box starts; the screen then fades. With
// no tap it opens by itself (silently) after a few seconds. Skipped in
// edit mode and with reduced motion.
export default function Intro({ editing, onBegin }) {
  const { data } = useInvitationContent()
  const [phase, setPhase] = useState('closed') // closed -> open -> gone -> done
  const timers = useRef([])
  const ref = useRef(null)
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || editing) { setPhase('done'); onBegin(); return }
    ref.current?.focus({ preventScroll: true })
    later(() => open(false), 7000)
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  const started = useRef(false)
  function open(sound) {
    if (started.current) return
    started.current = true
    timers.current.forEach(clearTimeout); timers.current = []
    setPhase('open')
    if (sound) setMusic(true)
    later(() => { setPhase('gone'); onBegin() }, 1900)
    later(() => setPhase('done'), 4700)
  }

  if (phase === 'done') return null
  return (
    <div
      ref={ref}
      className={`intro${phase !== 'closed' ? ' open' : ''}${phase === 'gone' ? ' gone' : ''}`}
      role="button" tabIndex={0} aria-label="Բացել հրավերը"
      onClick={() => open(true)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(true) } }}
    >
      <div className="bows" aria-hidden="true"><img src={bowBlue} alt="" /><img src={bowPink} alt="" /></div>
      <div className="env" aria-hidden="true">
        <div className="back" />
        <div className="photo">{data.ultrasound?.photo && <img src={data.ultrasound.photo} alt="" />}</div>
        <div className="front" />
        <div className="flap" />
        <div className="seal" style={{ backgroundImage: `url(${sealImg})` }} />
      </div>
      <div className="t">
        <Editable as="b" path="intro.title" />
        <Editable as="small" path="intro.hint" />
      </div>
    </div>
  )
}
