import { forwardRef, useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import { bell, sparkle } from '../lib/fx'
import treeImg from '../assets/tree.webp'
import backdropImg from '../assets/backdrop.webp'
import nutImg from '../assets/nut.webp'
import clockImg from '../assets/clock.webp'
import mushImg from '../assets/mush.webp'
import ornImg from '../assets/orn.webp'
import horseImg from '../assets/horse.webp'
import houseImg from '../assets/house.webp'
import bellImg from '../assets/bell.webp'
import moonImg from '../assets/moon.webp'

const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']

// «6 · 01 · 2027», the weekday and the time, from eventDate.
export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return {
    num: `${d.getDate()} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}`,
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

// The fairy lights painted on the tree (percent of the painting).
const LIGHTS = [[28.26, 4.02], [88.43, 5.8], [60.02, 12.33], [24.4, 15.16], [93.53, 15.24], [61.29, 24.5], [23.22, 25.78], [98.04, 30.04], [59.19, 34.18], [21.61, 37.15], [61.77, 42.23], [20.1, 48.81], [18.21, 66.78], [62.29, 69.11], [16.5, 73.84], [12.04, 85.27], [61.34, 94.72], [6.9, 99.43]]
  .map(([x, y]) => ({ x, y, d: (1.6 + Math.random() * 2.4).toFixed(1), dl: (Math.random() * 3).toFixed(1) }))

// The ornaments cut out of the painting: where each hangs (percent of the
// painting) and the point it swings from (percent of the ornament).
const ORNAMENTS = [
  ['nut', nutImg, 27.407, 13.229, 20.648, 38.542, 51.121, 1.081],
  ['clock', clockImg, 69.537, 10.938, 25.741, 20.26, 48.201, 2.571],
  ['mush', mushImg, 52.407, 40.417, 20.648, 17.083, 44.395, 3.049],
  ['orn', ornImg, 0, 45.417, 23.704, 20.938, 44.922, 2.488],
  ['horse', horseImg, 51.944, 70.365, 44.722, 21.51, 49.482, 16.223],
  ['house', houseImg, 23.704, 78.698, 25.741, 21.302, 55.396, 2.689],
  ['bell', bellImg, 59.352, 0, 20.185, 8.802, 50, 0],
  ['moon', moonImg, 4.259, 0, 21.574, 11.146, 48.927, 0],
].map(([k, src, l, t, w, h, px, py], i) => ({
  k, src, i,
  style: {
    left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, '--px': `${px}%`, '--py': `${py}%`,
    '--a': `${(1.2 + Math.random() * 1.3).toFixed(2)}deg`, '--s': `${(2.6 + Math.random() * 1.8).toFixed(2)}s`, '--dl': `${(0.3 + i * 0.15).toFixed(2)}s`,
  },
}))

// The painting behind everything. Taps reach the ornaments through the
// page (see useOrnamentTaps): they ring, sparkle and swing.
export const Painting = forwardRef(function Painting(_, ref) {
  return (
    <div className="bg" aria-hidden="true">
      <div className="blur" style={{ backgroundImage: `url(${backdropImg})` }} />
      <div className="stage" ref={ref}>
        <img src={treeImg} alt="" />
        {LIGHTS.map((l, i) => <i key={i} className="lt" style={{ left: `${l.x}%`, top: `${l.y}%`, '--d': `${l.d}s`, '--dl': `-${l.dl}s` }} />)}
        {ORNAMENTS.map((o) => (
          <div key={o.k} className="orn" data-i={o.i} style={o.style}><img src={o.src} alt="" /></div>
        ))}
      </div>
    </div>
  )
})

// A tap anywhere outside the card, buttons and links that lands on an
// ornament makes it ring and swing.
export function useOrnamentTaps(stageRef, active) {
  useEffect(() => {
    if (!active) return undefined
    const stage = stageRef.current
    const orns = [...stage.querySelectorAll('.orn')]
    const settle = (e) => {
      if (e.animationName !== 'ceo-hit') return
      e.currentTarget.classList.remove('hit')
      e.currentTarget.style.animation = 'ceo-swing var(--s) ease-in-out infinite alternate'
    }
    orns.forEach((o) => o.addEventListener('animationend', settle))
    const onClick = (e) => {
      if (e.target.closest('button,a,input,label,dialog,.card,.sheet,.siloona-credit')) return
      const hit = orns.find((o) => {
        const r = o.getBoundingClientRect()
        return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom
      })
      if (!hit) return
      hit.style.animation = ''; hit.classList.remove('hit'); void hit.offsetWidth; hit.classList.add('hit')
      bell(+hit.dataset.i); sparkle(e.clientX, e.clientY, 22)
    }
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      orns.forEach((o) => o.removeEventListener('animationend', settle))
    }
  }, [stageRef, active])
}

// The first screen: the title over the painting.
export function Cover() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const title = String(data.hero.title || '')
  const cut = title.lastIndexOf(' ')
  return (
    <section className="top" aria-label={title}>
      <div className="k"><Editable path="hero.kicker" /></div>
      {editing ? <h1><Editable path="hero.title" /></h1> : (
        <h1>
          {cut > 0 ? <><span className="w">{title.slice(0, cut)}</span> <span className="w">{title.slice(cut + 1)}</span></> : <span className="w">{title}</span>}
        </h1>
      )}
      <div className="d">{d.num}</div>
      {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      <div className="tap"><Editable path="hero.tapHint" /></div>
      <div className="down" aria-hidden="true" />
    </section>
  )
}

function useCountdown(iso) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const diff = Math.max(0, new Date(iso).getTime() - now)
  if (Number.isNaN(diff)) return null
  return [
    [Math.floor(diff / 864e5), 'օր'], [Math.floor(diff / 36e5) % 24, 'ժամ'],
    [Math.floor(diff / 6e4) % 60, 'րոպե'], [Math.floor(diff / 1e3) % 60, 'վրկ'],
  ]
}

const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`

// The cream card: greeting, title, message, date and place, countdown,
// and the RSVP and calendar buttons.
export function Card({ answered, onOpen }) {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const cd = useCountdown(data.eventDate)
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const { venue } = data
  const place = [venue.name, venue.address].filter(Boolean).join(', ')
  return (
    <article className={`card${seen || editing ? ' in' : ''}`} ref={ref}>
      <span className="hook" aria-hidden="true" />
      <Section id="greeting">
        <div className="kick"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></div>
      </Section>
      <h2><Editable path="hero.title" /></h2>
      <div className="flags" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} />)}</div>
      <Section id="message"><p><Editable path="message" /></p></Section>
      <Section id="details">
        <div className="when"><b>{d.num}</b><i aria-hidden="true" /><span>{d.weekday}<br />{d.time}</span></div>
        {editing
          ? <div className="place"><Editable path="venue.name" />, <Editable path="venue.address" /></div>
          : <a className="place" href={mapUrl(place)} target="_blank" rel="noopener noreferrer">{place}</a>}
      </Section>
      <Section id="countdown">
        {cd && (
          <div className="cd" role="timer" aria-live="off" aria-label="Մինչև երեկոն մնաց">
            {cd.map(([v, l]) => {
              const t = String(v).padStart(2, '0')
              return <div key={l}><b key={t} className={editing ? undefined : 't'}>{t}</b><small>{l}</small></div>
            })}
          </div>
        )}
      </Section>
      <div className="acts">
        <Section id="rsvp">
          {editing
            ? <span className="btn fill"><Editable path="rsvp.open" /></span>
            : <button type="button" className="btn fill" onClick={onOpen}>{answered ? data.rsvp.answered : data.rsvp.open}</button>}
        </Section>
        <Section id="details">
          <AddToCalendar
            slug="ce-ornament" className="btn"
            event={{ title: data.hero.title, location: place }}
          >
            <Editable path="calendarButton" />
          </AddToCalendar>
        </Section>
      </div>
    </article>
  )
}

// A pair of toggle buttons (plain boxes while editing, so their words can
// be typed into).
function Seg({ value, onChange, editing, options }) {
  const Tag = editing ? 'div' : 'button'
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <Tag key={v} type={editing ? undefined : 'button'} aria-pressed={value === v} onClick={() => onChange(v)}>{label}</Tag>
      ))}
    </div>
  )
}

// The RSVP sheet: a dialog over the page for guests, laid out under the
// card while editing (so its words can be typed into).
export function RsvpSheet({ onDone, onClose }) {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null) // { name, yes }
  const lastName = useRef(guestName || '')
  const nameRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const name = nameRef.current.value.trim()
    setErr(!name)
    if (!name) { nameRef.current.focus(); return }
    lastName.current = name
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: 0, note: '' })
    setDone({ name, yes })
    onDone?.()
    const r = e.currentTarget.getBoundingClientRect()
    sparkle(r.left + r.width / 2, r.top + 20, 40); bell(5)
  }

  const first = (n) => n.split(/\s+/)[0]
  return (
    <div className="sheet">
      <h2 id="ceo-dh"><Editable path="rsvp.title" /></h2>
      {(!done || editing) && (
        <form noValidate onSubmit={submit}>
          <label>
            <span className="lab"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" autoComplete="name" defaultValue={lastName.current}
              aria-invalid={err || undefined} aria-describedby={err ? 'ceo-err' : undefined}
              onInput={() => err && setErr(false)}
            />
          </label>
          <div>
            <span className="lab"><Editable path="rsvp.attendLabel" /></span>
            <Seg
              editing={editing} value={yes ? 'y' : 'n'} onChange={(v) => setYes(v === 'y')}
              options={[['y', <Editable key="y" path="rsvp.yes" />], ['n', <Editable key="n" path="rsvp.no" />]]}
            />
          </div>
          <RsvpExtra />
          {err && <p className="err" id="ceo-err" role="alert">{rsvp.nameError}</p>}
          <button className="btn fill" type="submit"><Editable path="rsvp.button" /></button>
          {!editing && <button className="btn" type="button" onClick={onClose}>{rsvp.close}</button>}
        </form>
      )}
      {done && !editing && (
        <div className="done" aria-live="polite">
          <p>{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, first(done.name))}</p>
          <div className="btns">
            <button className="btn" type="button" onClick={() => setDone(null)}>{rsvp.change}</button>
            <button className="btn fill" type="button" onClick={onClose}>{rsvp.close}</button>
          </div>
        </div>
      )}
    </div>
  )
}
