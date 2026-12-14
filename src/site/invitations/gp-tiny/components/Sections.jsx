import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import EditablePhoto from '../../shared/EditablePhoto'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'

const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']
// Written out: browsers often have no Armenian month names.
const MONTHS = ['Հունվար', 'Փետրվար', 'Մարտ', 'Ապրիլ', 'Մայիս', 'Հունիս', 'Հուլիս', 'Օգոստոս', 'Սեպտեմբեր', 'Հոկտեմբեր', 'Նոյեմբեր', 'Դեկտեմբեր']

export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return {
    // «13 · 03 · 2027»
    dots: `${pad(d.getDate())} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}`,
    day: pad(d.getDate()),
    month: MONTHS[d.getMonth()],
    year: String(d.getFullYear()),
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`
const placeOf = (venue) => [venue.name, venue.address].filter(Boolean).join(', ')

// Something that gets `.in` once it scrolls into view; its `.r` children
// reveal from that, one after another (--i).
function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function Block({ className = '', children, id }) {
  const [ref, seen] = useSeen()
  return <section ref={ref} id={id} className={`blk ${className}${seen ? ' in' : ''}`}>{children}</section>
}

// A small spaced label over each part.
const Cap = ({ path, i = 0 }) => <p className="cap r" style={{ '--i': i }}><Editable path={path} /></p>

// A title word with its question mark drawn in colour («Տղա՞» → Տղա + a
// blue ՞). While editing, the word is plain text to type into.
function Word({ path, tone }) {
  const { data, editing } = useInvitationContent()
  if (editing) return <Editable path={path} />
  const text = String(path.split('.').reduce((o, k) => o?.[k], data) || '')
  const parts = text.split('՞')
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>{p}{i < parts.length - 1 && <span className={`q ${tone}`}>՞</span>}</span>
      ))}
    </>
  )
}

// ---------- cover: the photo, white fading up from its foot, the question on it ----------
export function Hero() {
  const { data } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <header className="hero">
      <EditablePhoto path="photo" className="ph-wrap" imgClassName="ph" loading="eager" alt="">
        <div className="veil" aria-hidden="true" />
      </EditablePhoto>
      <div className="hero-in">
        <p className="cap k"><Editable path="kicker" /></p>
        <h1 className="ttl">
          <span className="w1"><Word path="title.first" tone="boy" />,</span>{' '}
          <span className="w2"><Editable path="title.or" /></span>{' '}
          <span className="w3"><Word path="title.second" tone="girl" /></span>
        </h1>
        <i className="split" aria-hidden="true"><b /><b /></i>
        <p className="who">
          <Editable path="parents.first" /> <Editable path="parents.and" /> <Editable path="parents.second" />
        </p>
        <p className="when">{d.dots}</p>
      </div>
    </header>
  )
}

// ---------- the greeting and the message ----------
export function Welcome() {
  return (
    <Block className="welcome">
      <Section id="greeting">
        <p className="cap r"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></p>
      </Section>
      <Section id="message">
        <p className="lead r" style={{ '--i': 1 }}><Editable path="message" /></p>
      </Section>
    </Block>
  )
}

function useCountdown(iso) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return null
  const diff = t - now
  if (diff <= 0) return { done: true }
  return { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 }
}

// ---------- the date, large and thin, and the countdown under it ----------
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <Block className="date">
      <Cap path="dateTitle" />
      <div className="big r" style={{ '--i': 1 }}>
        <span className="n">{d.day}</span>
        <span className="mid"><span>{d.month}</span><span>{d.year}</span></span>
      </div>
      <p className="sub r" style={{ '--i': 2 }}>{d.weekday} · {d.time}</p>
      {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      <AddToCalendar
        slug="gp-tiny" className="lnk r" style={{ '--i': 3 }}
        event={{ title: `${data.parents.first} ${data.parents.and} ${data.parents.second} · գենդեր երեկույթ`, location: placeOf(data.venue) }}
      >
        <Editable path="calendarButton" />
      </AddToCalendar>
    </Block>
  )
}

export function Countdown() {
  const { data } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  return (
    <Block className="count">
      <Cap path="countdownTitle" />
      {cd && (cd.done ? (
        <p className="lead r" style={{ '--i': 1 }}><Editable path="countdownDone" /></p>
      ) : (
        <div className="cells r" style={{ '--i': 1 }} role="timer" aria-live="off">
          {[[cd.d, 'օր'], [pad(cd.h), 'ժամ'], [pad(cd.m), 'րոպե'], [pad(cd.s), 'վրկ']].map(([v, l]) => (
            <span key={l}><b>{v}</b><small>{l}</small></span>
          ))}
        </div>
      ))}
    </Block>
  )
}

// ---------- the programme: hour and moment on hairlines ----------
export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Cap path="scheduleTitle" />
      <ol className="tl">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'ev r')} style={{ '--i': i + 1 }}>
            <Editable as="time" path={`schedule.${i}.time`} />
            <div>
              <Editable path={`schedule.${i}.label`} />
              <LiveStep live={live} i={i} />
            </div>
            <RowRemove list="schedule" index={i} />
          </li>
        ))}
      </ol>
      <RowAdd list="schedule" />
    </Block>
  )
}

// ---------- the place ----------
export function Venue() {
  const { data, editing } = useInvitationContent()
  return (
    <Block className="venue">
      <Cap path="venueTitle" />
      <p className="name r" style={{ '--i': 1 }}><Editable path="venue.name" /></p>
      <p className="sub r" style={{ '--i': 2 }}><Editable path="venue.address" /></p>
      {editing
        ? <span className="lnk r" style={{ '--i': 3 }}><Editable path="mapButton" /></span>
        : <a className="lnk r" style={{ '--i': 3 }} href={mapUrl(placeOf(data.venue))} target="_blank" rel="noopener noreferrer">{data.mapButton}</a>}
    </Block>
  )
}

// ---------- the colours to wear ----------
export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const { colors } = data.dressCode
  return (
    <Block className="dress">
      <Cap path="dressCode.title" />
      <div className="sw r" style={{ '--i': 1 }}>
        {colors.map((c, i) => (
          editing
            ? <input key={i} type="color" className="sw-edit" value={c} aria-label={`Գույն ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
            : <span key={i} className="sw-i" style={{ '--c': c }} />
        ))}
      </div>
      <p className="lead sm r" style={{ '--i': 2 }}><Editable path="dressCode.text" /></p>
    </Block>
  )
}

// ---------- RSVP with the boy/girl guess ----------
// The guess and the wish reach the hosts as the RSVP note, so they see
// every guess. The guess tints the page's hairlines (onGuess).
export function Rsvp({ onGuess }) {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [guess, setGuess] = useState('')
  const [name, setName] = useState(guestName || '')
  const [wish, setWish] = useState('')
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null)
  const nameRef = useRef(null)

  const pick = (g) => { setGuess(g); onGuess?.(g) }

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const n = name.trim()
    setErr(!n)
    if (!n) { nameRef.current?.focus(); return }
    const note = [guess && `Գուշակություն՝ ${guess === 'boy' ? rsvp.boy : rsvp.girl}`, wish.trim()].filter(Boolean).join(' · ')
    onRsvp?.({ name: n, status: yes ? 'confirmed' : 'declined', plus: 0, note })
    setDone({ yes, first: n.split(/\s+/)[0] })
  }

  return (
    <Block className="rsvp" id="gpt-rsvp">
      <Cap path="rsvp.title" />
      <p className="lead sm r" style={{ '--i': 1 }}><Editable path="rsvp.intro" /></p>
      {done && !editing ? (
        <div className="done" role="status">
          <i className="split on" aria-hidden="true"><b /><b /></i>
          <p className="lead">{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.first)}</p>
          <button type="button" className="lnk" onClick={() => setDone(null)}>{rsvp.change}</button>
        </div>
      ) : (
        <form className="form r" style={{ '--i': 2 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="lbl"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" autoComplete="name" value={name}
              aria-invalid={err || undefined} aria-describedby={err ? 'gpt-err' : undefined}
              onChange={(e) => { setName(e.target.value); if (err) setErr(false) }}
            />
            {err && <span id="gpt-err" className="err" role="alert">{rsvp.nameError}</span>}
          </label>
          <div className="seg" role="group" aria-label={rsvp.title}>
            <button type="button" aria-pressed={yes} onClick={() => setYes(true)}><Editable path="rsvp.yes" /></button>
            <button type="button" aria-pressed={!yes} onClick={() => setYes(false)}><Editable path="rsvp.no" /></button>
          </div>
          <div>
            <span className="lbl" id="gpt-gs"><Editable path="rsvp.guessLabel" /></span>
            <div className="seg guess" role="group" aria-labelledby="gpt-gs">
              <button type="button" className="boy" aria-pressed={guess === 'boy'} onClick={() => pick('boy')}><i aria-hidden="true" /><Editable path="rsvp.boy" /></button>
              <button type="button" className="girl" aria-pressed={guess === 'girl'} onClick={() => pick('girl')}><i aria-hidden="true" /><Editable path="rsvp.girl" /></button>
            </div>
          </div>
          <label className="field">
            <span className="lbl"><Editable path="rsvp.wishLabel" /></span>
            <textarea rows={2} value={wish} onChange={(e) => setWish(e.target.value)} />
          </label>
          <RsvpExtra />
          <button className="send" type="submit"><Editable path="rsvp.button" /></button>
        </form>
      )}
    </Block>
  )
}

// ---------- the end: the booties up close, from the same photo ----------
export function Closing({ children }) {
  const { data } = useInvitationContent()
  const [ref, seen] = useSeen()
  return (
    <footer ref={ref} className={`foot${seen ? ' in' : ''}`}>
      <Section id="closing">
        <div className="detail r" aria-hidden="true">{data.photo && <img src={data.photo} alt="" loading="lazy" decoding="async" />}</div>
        <p className="end r" style={{ '--i': 1 }}><Editable path="closing.title" /></p>
        <p className="sig r" style={{ '--i': 2 }}><Editable path="closing.signature" /></p>
      </Section>
      <p className="cap r" style={{ '--i': 3 }}>{formatEventDate(data.eventDate).dots}</p>
      {children}
    </footer>
  )
}
