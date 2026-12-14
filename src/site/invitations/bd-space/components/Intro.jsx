import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { beep, setMusic, whoosh } from '../lib/fx'
import rocketImg from '../assets/rocket.webp'

// The launch screen: a rocket on a night sky. A tap starts «3, 2, 1» with
// beeps, the rocket lifts off with a whoosh, the music box starts and the
// screen fades. With no tap it launches by itself (silently) after a few
// seconds. Skipped in edit mode and with reduced motion.
export default function Intro({ editing, onBegin }) {
  const [phase, setPhase] = useState('closed') // closed -> count -> lift -> fade -> done
  const [num, setNum] = useState('')
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || editing) { setPhase('done'); onBegin(); return }
    later(() => launch(false), 6500)
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  const started = useRef(false)
  function launch(sound) {
    if (started.current) return
    started.current = true
    timers.current.forEach(clearTimeout); timers.current = []
    setPhase('count')
    ;['3', '2', '1'].forEach((n, i) => later(() => { setNum(n); if (sound) beep(600 + i * 120) }, i * 800))
    later(() => {
      setNum(''); setPhase('lift')
      if (sound) { whoosh(); later(() => setMusic(true), 1200) }
    }, 2400)
    later(() => { setPhase('fade'); onBegin() }, 3300)
    later(() => setPhase('done'), 5600)
  }

  if (phase === 'done') return null
  return (
    <div
      className={`launch ${phase}`} role="button" tabIndex={0} aria-label="Մեկնարկել և բացել հրավերը"
      onClick={() => launch(true)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); launch(true) } }}
    >
      <div className="dots" aria-hidden="true" />
      {phase === 'closed' && (
        <div className="msg">
          <Editable as="b" path="intro.title" />
          <Editable as="small" path="intro.hint" />
        </div>
      )}
      <div className="num" key={num} aria-live="polite">{num}</div>
      <div className="rk" aria-hidden="true"><img src={rocketImg} alt="" /><i className="flame" /></div>
    </div>
  )
}
