import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import RsvpExtra from '../../shared/RsvpExtra'
import { formatEventDate } from '../lib/date'
import bearImg from '../assets/bear.webp'

// A page section that gets `.in` once it scrolls into view; its `.r`
// children reveal from that, staggered by --i.
function Block({ className = '', label, children }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} className={`blk ${className}${seen ? ' in' : ''}`} aria-label={label}>
      {children}
    </section>
  )
}

// A gold four-pointed sparkle; it twinkles, each one on its own beat (--d).
export function Spark({ className = '', d = 0 }) {
  return (
    <svg className={`spark ${className}`} style={{ '--d': `${d}s` }} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 0C21 13 27 19 40 20C27 21 21 27 20 40C19 27 13 21 0 20C13 19 19 13 20 0Z" />
    </svg>
  )
}

// The bear. Tapping it makes it hop.
function Bear({ className = '' }) {
  const [hop, setHop] = useState(0)
  return (
    <span
      className={`bear ${className}${hop ? ' hop' : ''}`} aria-hidden="true"
      onClick={() => setHop((n) => n + 1)} onAnimationEnd={(e) => e.animationName.endsWith('hop') && setHop(0)}
    >
      <img src={bearImg} alt="" width="434" height="750" />
    </span>
  )
}

function Head({ path, i = 0 }) {
  return <h2 className="head r" style={{ '--i': i }}><Editable path={path} /></h2>
}

// The cover: the oval card of the reference — the line curved along its
// top, the bear, the name in script, the title in tall capitals, then the
// date, time, place and the reply-by note.
export function Hero() {
  const { data, editing } = useInvitationContent()
  const { hero, venue } = data
  const d = formatEventDate(data.eventDate)
  const end = (hero.endTime || '').trim()
  return (
    <Block className="hero" label="Հրավեր">
      <Spark className="s1" d={0} /><Spark className="s2" d={1.3} /><Spark className="s3" d={.6} /><Spark className="s4" d={2} />
      <div className="oval">
        {editing ? (
          <p className="kick-edit r"><Editable path="hero.kicker" /></p>
        ) : (
          <svg className="kick r" viewBox="0 0 300 92" role="img" aria-label={hero.kicker}>
            <path id="bth-arc" d="M28 90A134 82 0 0 1 272 90" fill="none" />
            <text><textPath href="#bth-arc" startOffset="50%" textAnchor="middle">{hero.kicker}</textPath></text>
          </svg>
        )}
        <Bear className="r" />
        <h1 className="r" style={{ '--i': 2 }}>
          <span className="owner"><Editable path="hero.owner" /></span>
          <span className="htitle"><Editable path="hero.title" /></span>
        </h1>
        <div className="when r" style={{ '--i': 3 }}>
          {editing ? <Editable path="eventDate" type="date" /> : <p className="hdate">{d.date}</p>}
          <p className="htime">
            {d.time}{(end || editing) && <> – <Editable path="hero.endTime" /></>}
          </p>
        </div>
        {(venue.name || venue.address) && (
          <p className="hwhere r" style={{ '--i': 4 }}>
            {venue.name}{venue.name && venue.address && <br />}{venue.address}
          </p>
        )}
        <p className="hnote r" style={{ '--i': 5 }}><Editable path="hero.rsvpNote" /></p>
      </div>
    </Block>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
      <div className="card">
        <Section id="greeting">
          <h2 className="head r">
            <GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting>
          </h2>
        </Section>
        <Section id="message"><p className="body r" style={{ '--i': 1 }}><Editable path="message" /></p></Section>
      </div>
    </Block>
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
  return {
    d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60,
  }
}

export function Countdown() {
  const { data, editing } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  return (
    <Block className="count">
      <div className="card">
        <Head path="countdownTitle" />
        {editing && <div className="r" style={{ '--i': 1 }}><Editable path="eventDate" type="date" /></div>}
        {cd && (
          <div className="cells r" style={{ '--i': 1 }} role="timer" aria-live="off">
            <span><b>{cd.d}</b>օր</span>
            <span><b>{pad(cd.h)}</b>ժամ</span>
            <span><b>{pad(cd.m)}</b>րոպե</span>
            <span><b>{pad(cd.s)}</b>վրկ</span>
          </div>
        )}
        <AddToCalendar
          slug="bd-teddy" className="btn r" style={{ '--i': 2 }}
          event={{ endTime: data.hero.endTime, location: [data.venue.name, data.venue.address].filter(Boolean).join(', ') }}
        >
          Ավելացնել օրացույցում
        </AddToCalendar>
      </div>
    </Block>
  )
}

export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <div className="card">
        <Head path="scheduleTitle" />
        <ol className="tl">
          {data.schedule.map((_, i) => (
            <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 1 }}>
              <Editable as="time" path={`schedule.${i}.time`} />
              <Editable path={`schedule.${i}.label`} />
              <LiveStep live={live} i={i} />
              <RowRemove list="schedule" index={i} />
            </li>
          ))}
        </ol>
        <RowAdd list="schedule" />
      </div>
    </Block>
  )
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

export function Venue() {
  const { data, editing } = useInvitationContent()
  return (
    <Block className="venue">
      <div className="card">
        <Head path="venue.title" />
        <p className="vname r" style={{ '--i': 1 }}><Editable path="venue.name" /></p>
        <p className="vaddr r" style={{ '--i': 2 }}><Editable path="venue.address" /></p>
        <a className="btn r" style={{ '--i': 3 }} href={editing ? undefined : mapUrl(data.venue.address)} target="_blank" rel="noopener noreferrer">
          <Editable path="venue.button" />
        </a>
      </div>
    </Block>
  )
}

export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [err, setErr] = useState(false)
  const [thanks, setThanks] = useState('')
  const nameRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const f = e.target.elements
    const name = f.n.value.trim()
    setErr(!name)
    if (!name) { nameRef.current?.focus(); return }
    const idx = yes ? Math.max(0, f.g.selectedIndex) : 0
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: idx, note: yes ? `Հյուրեր՝ ${rsvp.guestOptions[idx]}` : '' })
    setThanks(fillName(yes ? rsvp.thanksYes : rsvp.thanksNo, name.split(/\s+/)[0]))
  }

  return (
    <Block className="rsvp">
      <div className="card">
        <Head path="rsvp.title" />
        <p className="body r" style={{ '--i': 1 }}><Editable path="rsvp.intro" /></p>
        {thanks ? (
          <p className="thanks" role="status">{thanks}</p>
        ) : (
          <form className="form r" style={{ '--i': 2 }} noValidate onSubmit={submit}>
            <label className="field">
              <span><Editable path="rsvp.nameLabel" /></span>
              <input
                ref={nameRef} type="text" name="n" autoComplete="name" defaultValue={guestName || ''} required
                aria-invalid={err || undefined} aria-describedby={err ? 'bth-err' : undefined}
                onInput={() => err && setErr(false)}
              />
              {err && <span id="bth-err" className="err">{rsvp.nameError}</span>}
            </label>
            <div className="choice" role="radiogroup" aria-label="Ձեր պատասխանը">
              <label className={yes ? 'on' : ''}><input type="radio" name="a" checked={yes} onChange={() => setYes(true)} /><Editable path="rsvp.yes" /></label>
              <label className={!yes ? 'on' : ''}><input type="radio" name="a" checked={!yes} onChange={() => setYes(false)} /><Editable path="rsvp.no" /></label>
            </div>
            {yes && (
              <label className="field">
                <span><Editable path="rsvp.guestLabel" /></span>
                <select name="g">{rsvp.guestOptions.map((o) => <option key={o}>{o}</option>)}</select>
              </label>
            )}
            <RsvpExtra />
            <button className="btn send" type="submit"><Editable path="rsvp.button" /></button>
          </form>
        )}
      </div>
    </Block>
  )
}

export function Closing() {
  return (
    <Block className="closing">
      <div className="oval small">
        <Bear className="mini r" />
        <p className="cline r" style={{ '--i': 1 }}><Editable path="closing.line" /></p>
        <p className="sig r" style={{ '--i': 2 }}><Editable path="closing.signature" /></p>
      </div>
    </Block>
  )
}
