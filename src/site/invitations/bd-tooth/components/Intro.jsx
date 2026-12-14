import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { setMusic } from '../lib/fx'
import toothImg from '../assets/tooth.webp'

// The opening screen: a tooth peeks up and down; a tap (or Enter) sends
// it flying, starts the music box and fades the screen. With no tap it
// opens by itself (silently) after a few seconds. Skipped in edit mode
// and with reduced motion.
export default function Intro({ editing, onBegin }) {
  const [phase, setPhase] = useState('closed') // closed -> open -> gone -> done
  const timers = useRef([])
  const ref = useRef(null)
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || editing) { setPhase('done'); onBegin(false); return }
    ref.current?.focus({ preventScroll: true })
    later(() => open(false), 6500)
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
    later(() => { setPhase('gone'); onBegin(true) }, 600)
    later(() => setPhase('done'), 2200)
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
      <div className="box">
        <img className="t" src={toothImg} alt="" />
        <Editable as="b" path="intro.title" />
        <Editable as="small" path="intro.hint" />
      </div>
    </div>
  )
}
