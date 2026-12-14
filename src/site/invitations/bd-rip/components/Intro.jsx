import { useEffect, useRef, useState } from 'react'
import { useInvitationContent } from '../../shared/EditableContext'
import { ages, textAt } from '../lib/text'
import { setMusic, sfx, unlockAudio } from '../lib/fx'
import { Killer, Victim } from './Figures'
import g1 from '../assets/guest1.webp'
import g2 from '../assets/guest2.webp'
import g3 from '../assets/guest3.webp'
import g4 from '../assets/guest4.webp'
import g5 from '../assets/guest5.webp'
import g6 from '../assets/guest6.webp'
import g7 from '../assets/guest7.webp'
import g8 from '../assets/guest8.webp'

const CROWD = [g1, g2, g3, g4, g5, g6, g7, g8]
const DELAYS = [0, -0.3, -0.6, -0.9, -1.2, -0.4, -0.8, -1.1]

// The opening scene, played on its own: the guests pop up and bob, the
// new age slides in with a knife (drum hit), the old one drops (thud,
// gasp, a red flash and a shake), and the button appears. A tap anywhere
// unlocks sound for the gags; the button opens the invitation with the
// music on. Without a tap it opens by itself, silently. Skipped in edit
// mode and with reduced motion.
export default function Intro({ editing, onBegin }) {
  const { data } = useInvitationContent()
  const { age, old } = ages(data)
  const [step, setStep] = useState(0) // 0 party, 1 crowd, 2 arrive, 3 drop, 4 dead, 5 button
  const [gone, setGone] = useState(false)
  const [done, setDone] = useState(false)
  const sound = useRef(false)
  const finished = useRef(false)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || editing) { setDone(true); onBegin(false); return }
    later(() => setStep(1), 400)
    later(() => { setStep(2); if (sound.current) sfx('dun') }, 3000)
    later(() => setStep(3), 4700)
    later(() => { setStep(4); if (sound.current) { sfx('thud'); sfx('gasp') } }, 5150)
    later(() => setStep(5), 6000)
    later(() => finish(false), 9900)
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  // A pop per guest as they appear (only once sound is unlocked).
  useEffect(() => {
    if (step !== 1 || !sound.current) return
    const ids = CROWD.map((_, i) => setTimeout(() => sound.current && sfx('pop'), i * 170))
    return () => ids.forEach(clearTimeout)
  }, [step])

  function finish(withMusic) {
    if (finished.current) return
    finished.current = true
    timers.current.forEach(clearTimeout); timers.current = []
    if (withMusic) setMusic(true)
    setGone(true); onBegin(true)
    setTimeout(() => setDone(true), 900)
  }

  function tap() {
    if (!sound.current) { sound.current = true; unlockAudio() }
  }

  if (done) return null
  const caption = step >= 4 ? textAt(data, 'intro.dead') : step >= 2 ? textAt(data, 'intro.arrive') : textAt(data, 'intro.party')
  return (
    <div className={`intro${step >= 4 ? ' shake' : ''}${gone ? ' gone' : ''}`} onClick={tap}>
      <div className="cap" aria-live="polite"><span key={caption}>{caption}</span></div>
      <div className="crowd" aria-hidden="true">
        {CROWD.map((src, i) => (
          <img key={i} src={src} alt="" className={step >= 1 ? 'on' : ''} style={{ '--dl': `${DELAYS[i]}s`, transitionDelay: `${i * 0.17}s` }} />
        ))}
        <div className="stage">
          <Killer num={age} className={step >= 2 ? 'in' : ''} />
          <Victim num={old} className={step >= 3 ? 'in' : ''} />
        </div>
        <div className={`flash${step >= 4 ? ' go' : ''}`} />
      </div>
      <button type="button" className={`skip${step >= 5 ? ' show' : ''}`} onClick={(e) => { e.stopPropagation(); sound.current = true; unlockAudio(); finish(true) }}>
        {data.intro?.button}
      </button>
    </div>
  )
}
