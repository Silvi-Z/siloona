import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import GuestSelect from '../../shared/GuestSelect'
import WishForm, { useWishBook, useWishWords } from '../../shared/WishForm'
import angelImg from '../assets/angel.webp'

const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']
// Written out: browsers often have no Armenian month names.
const MONTHS = ['Հունվար', 'Փետրվար', 'Մարտ', 'Ապրիլ', 'Մայիս', 'Հունիս', 'Հուլիս', 'Օգոստոս', 'Սեպտեմբեր', 'Հոկտեմբեր', 'Նոյեմբեր', 'Դեկտեմբեր']

export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return {
    dots: `${pad(d.getDate())} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}`,
    day: pad(d.getDate()),
    month: MONTHS[d.getMonth()],
    year: String(d.getFullYear()),
    weekday: WEEKDAYS[d.getDay()],
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`
const placeOf = (p) => [p.name, p.address].filter(Boolean).join(', ')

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
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function Block({ className = '', id, children }) {
  const [ref, seen] = useSeen()
  return <section ref={ref} id={id} className={`blk ${className}${seen ? ' in' : ''}`}>{children}</section>
}

const Cap = ({ path, i = 0 }) => <p className="cap r" style={{ '--i': i }}><Editable path={path} /></p>

// The divider between parts: a hairline, a small gold star, a hairline.
export const Star = ({ i = 0 }) => (
  <div className="orn r" style={{ '--i': i }} aria-hidden="true">
    <i />
    <svg viewBox="0 0 12 12"><path d="M6 0.5 7.1 4.9 11.5 6 7.1 7.1 6 11.5 4.9 7.1 0.5 6 4.9 4.9Z" fill="currentColor" /></svg>
    <i />
  </div>
)

// ---------- the top of the arch: the angel, the child's name ----------
export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <header className="hero">
      <div className="angel" aria-hidden="true">
        <span className="glow" />
        <img src={angelImg} alt="" width="274" height="265" decoding="async" />
      </div>
      <p className="k"><Editable path="hero.kicker" /></p>
      <h1 className="nm"><Editable path="childName" /></h1>
      <p className="ttl"><Editable path="hero.title" /></p>
      <Star />
      <p className="when">{d.dots}</p>
      {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
    </header>
  )
}

// ---------- the greeting, the message and the blessing ----------
export function Welcome() {
  return (
    <Block className="welcome">
      <Section id="greeting">
        <p className="cap r"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></p>
      </Section>
      <Section id="message">
        <p className="lead r" style={{ '--i': 1 }}><Editable path="message" /></p>
      </Section>
      <Section id="verse">
        <p className="verse r" style={{ '--i': 2 }}><Editable path="verse" /></p>
      </Section>
    </Block>
  )
}

// ---------- parents and godparents ----------
function People({ path, i }) {
  return (
    <div className="ppl r" style={{ '--i': i }}>
      <p className="cap"><Editable path={`${path}.label`} /></p>
      <p className="who"><Editable path={`${path}.first`} /></p>
      <p className="who"><Editable path={`${path}.second`} /></p>
    </div>
  )
}

export function Family() {
  const isHidden = useSectionHidden()
  if (isHidden('parents') && isHidden('godparents')) return null
  return (
    <Block className="family">
      <Star />
      <Section id="parents"><People path="parents" i={1} /></Section>
      <Section id="godparents"><People path="godparents" i={2} /></Section>
    </Block>
  )
}

// ---------- the date ----------
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <Block className="date">
      <Star />
      <Cap path="dateTitle" i={1} />
      <div className="big r" style={{ '--i': 2 }}>
        <span className="side">{d.weekday}</span>
        <span className="n">{d.day}</span>
        <span className="side">{d.month}<br />{d.year}</span>
      </div>
      {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      <AddToCalendar
        slug="bp-angel" className="lnk r" style={{ '--i': 3 }}
        event={{ title: `${data.childName} ${data.hero.title}`, location: placeOf(data.places[0] || {}) }}
      >
        <Editable path="calendarButton" />
      </AddToCalendar>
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

// ---------- the church and the celebration ----------
function Place({ i }) {
  const { data, editing } = useInvitationContent()
  const p = data.places[i] || {}
  return (
    <div className="place r" style={{ '--i': i + 1 }}>
      <p className="time"><Editable path={`places.${i}.time`} /></p>
      <p className="cap"><Editable path={`places.${i}.title`} /></p>
      <p className="name"><Editable path={`places.${i}.name`} /></p>
      <p className="addr"><Editable path={`places.${i}.address`} /></p>
      {editing
        ? <span className="lnk"><Editable path="mapButton" /></span>
        : <a className="lnk" href={mapUrl(placeOf(p))} target="_blank" rel="noopener noreferrer">{data.mapButton}</a>}
    </div>
  )
}

export function Places() {
  const isHidden = useSectionHidden()
  if (isHidden('church') && isHidden('party')) return null
  return (
    <Block className="places">
      <Star />
      <Section id="church"><Place i={0} /></Section>
      <Section id="party"><Place i={1} /></Section>
    </Block>
  )
}

export function Dress() {
  return (
    <Block className="dress">
      <Cap path="dressCode.title" />
      <p className="lead sm r" style={{ '--i': 1 }}><Editable path="dressCode.text" /></p>
    </Block>
  )
}

// ---------- RSVP ----------
export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const counts = rsvp.countOptions?.length ? rsvp.countOptions : ['1']
  const [yes, setYes] = useState(true)
  const [plus, setPlus] = useState(0) // companions: 0 alone, else how many
  const [name, setName] = useState(guestName || '')
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null)
  const nameRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const n = name.trim()
    setErr(!n)
    if (!n) { nameRef.current?.focus(); return }
    onRsvp?.({ name: n, status: yes ? 'confirmed' : 'declined', plus: yes ? plus : 0, note: yes ? (plus ? `${rsvp.plusOptions[1]}՝ ${counts[plus - 1]}` : rsvp.plusOptions[0]) : '' })
    setDone({ yes, first: n.split(/\s+/)[0] })
  }

  return (
    <Block className="rsvp" id="bpa-rsvp">
      <Star />
      <h2 className="h r" style={{ '--i': 1 }}><Editable path="rsvp.title" /></h2>
      <p className="lead sm r" style={{ '--i': 2 }}><Editable path="rsvp.intro" /></p>
      {done && !editing ? (
        <div className="done" role="status">
          <h3>{done.yes ? rsvp.thanksYesTitle : rsvp.thanksNoTitle}</h3>
          <p className="lead sm">{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.first)}</p>
          <button type="button" className="lnk" onClick={() => setDone(null)}>{rsvp.change}</button>
        </div>
      ) : (
        <form className="form r" style={{ '--i': 3 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="lbl"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" autoComplete="name" value={name}
              aria-invalid={err || undefined} aria-describedby={err ? 'bpa-err' : undefined}
              onChange={(e) => { setName(e.target.value); if (err) setErr(false) }}
            />
            {err && <span id="bpa-err" className="err" role="alert">{rsvp.nameError}</span>}
          </label>
          <div className="seg" role="group" aria-label={rsvp.title}>
            <button type="button" aria-pressed={yes} onClick={() => setYes(true)}><Editable path="rsvp.yes" /></button>
            <button type="button" aria-pressed={!yes} onClick={() => setYes(false)}><Editable path="rsvp.no" /></button>
          </div>
          {yes && (
            <div>
              <span className="lbl" id="bpa-gc"><Editable path="rsvp.plusLabel" /></span>
              <div className="seg" role="group" aria-labelledby="bpa-gc">
                <button type="button" aria-pressed={!plus} onClick={() => setPlus(0)}><Editable path="rsvp.plusOptions.0" /></button>
                <button type="button" aria-pressed={plus > 0} onClick={() => setPlus((p) => p || 1)}><Editable path="rsvp.plusOptions.1" /></button>
              </div>
              {plus > 0 && (
                <div className="count-q">
                  <span className="lbl" id="bpa-cc"><Editable path="rsvp.countLabel" /></span>
                  <GuestSelect options={counts} index={plus - 1} onIndex={(i) => setPlus(i + 1)} labelledBy="bpa-cc" />
                </div>
              )}
            </div>
          )}
          <RsvpExtra />
          <button className="send" type="submit"><Editable path="rsvp.button" /></button>
        </form>
      )}
    </Block>
  )
}

// ---------- the wishes book (only on invitations that have it) ----------
export function WishBook() {
  const on = useWishBook()
  const t = useWishWords()
  if (!on) return null
  return (
    <Block className="wish">
      <p className="cap r">{t.title}</p>
      <div className="r" style={{ '--i': 1 }}><WishForm btnClass="send" bodyClass="lead sm" /></div>
    </Block>
  )
}

// ---------- the end ----------
export function Closing({ children }) {
  const { data } = useInvitationContent()
  const [ref, seen] = useSeen()
  return (
    <footer ref={ref} className={`foot${seen ? ' in' : ''}`}>
      <Section id="closing">
        <Star />
        <p className="end r" style={{ '--i': 1 }}><Editable path="closing.line" /></p>
        <p className="sig r" style={{ '--i': 2 }}><Editable path="closing.signature" /></p>
      </Section>
      <p className="cap r" style={{ '--i': 3 }}>{formatEventDate(data.eventDate).dots}</p>
      {children}
    </footer>
  )
}
