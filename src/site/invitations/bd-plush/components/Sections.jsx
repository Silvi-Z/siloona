import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import WishForm, { useWishBook, useWishWords } from '../../shared/WishForm'
import { Envelope, PlushBand } from './Plush'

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

function Block({ className = '', id, children }) {
  const [ref, seen] = useSeen()
  return <section ref={ref} id={id} className={`blk ${className}${seen ? ' in' : ''}`}>{children}</section>
}

const Cap = ({ path, i = 0 }) => <p className="cap r" style={{ '--i': i }}><Editable path={path} /></p>

// ---------- cover: the card's words, now the page ----------
// The kicker and the name sit in the middle of the screen, exactly where
// the opening scene brings the card's (see Intro); the rest unfolds under
// them once the scene has gone.
export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <header className="hero">
      <div className="hero-c">
        <div className="face">
          <p className="k"><Editable path="hero.kicker" /></p>
          <h1 className="nm"><Editable path="person.name" /></h1>
        </div>
        <div className="rest">
          <i className="rule" aria-hidden="true" />
          <p className="age"><Editable path="person.age" /></p>
          <p className="cap"><Editable path="hero.caption" /></p>
          <p className="when">{d.dots}</p>
          {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
        </div>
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

// ---------- the date ----------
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
        slug="bd-plush" className="lnk r" style={{ '--i': 3 }}
        event={{ title: `${data.person.name} · ${data.hero.caption}`, location: placeOf(data.venue) }}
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

// On a band of plush, like the place.
export function Countdown() {
  const { data } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const [ref, seen] = useSeen()
  return (
    <section ref={ref} className={`band count-band${seen ? ' in' : ''}`}>
      <PlushBand />
      <div className="band-in">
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
      </div>
    </section>
  )
}

// ---------- the evening ----------
export function Program() {
  const { data, editing } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Cap path="scheduleTitle" />
      <ol className="tl">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'ev r')} style={{ '--i': i + 1 }}>
            <Editable as="time" path={`schedule.${i}.time`} />
            <div>
              <Editable as="b" path={`schedule.${i}.label`} />
              {(editing || (s.note || '').trim() !== '') && <Editable as="small" path={`schedule.${i}.note`} />}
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

// ---------- the place and the dress code, on a band of plush ----------
export function PlaceBand() {
  const { data, editing } = useInvitationContent()
  const isHidden = useSectionHidden()
  const [ref, seen] = useSeen()
  if (isHidden('details') && isHidden('dressCode')) return null
  return (
    <section ref={ref} className={`band${seen ? ' in' : ''}`}>
      <PlushBand />
      <div className="band-in">
        <Section id="details">
          <Cap path="venueTitle" />
          <p className="name r" style={{ '--i': 1 }}><Editable path="venue.name" /></p>
          <p className="sub r" style={{ '--i': 2 }}><Editable path="venue.address" /></p>
          {editing
            ? <span className="lnk r" style={{ '--i': 3 }}><Editable path="mapButton" /></span>
            : <a className="lnk r" style={{ '--i': 3 }} href={mapUrl(placeOf(data.venue))} target="_blank" rel="noopener noreferrer">{data.mapButton}</a>}
        </Section>
        <Section id="dressCode">
          <div className={`dress${isHidden('details') ? '' : ' gap'}`}>
            <Cap path="dressCode.title" i={4} />
            <p className="lead sm r" style={{ '--i': 5 }}><Editable path="dressCode.text" /></p>
          </div>
        </Section>
      </div>
    </section>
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
    <Block className="rsvp" id="bdp-rsvp">
      <Cap path="rsvp.title" />
      <p className="lead sm r" style={{ '--i': 1 }}><Editable path="rsvp.intro" /></p>
      {done && !editing ? (
        <div className="done" role="status">
          <h3>{done.yes ? rsvp.thanksYesTitle : rsvp.thanksNoTitle}</h3>
          <p className="lead sm">{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.first)}</p>
          <button type="button" className="lnk" onClick={() => setDone(null)}>{rsvp.change}</button>
        </div>
      ) : (
        <form className="form r" style={{ '--i': 2 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="lbl"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" autoComplete="name" value={name}
              aria-invalid={err || undefined} aria-describedby={err ? 'bdp-err' : undefined}
              onChange={(e) => { setName(e.target.value); if (err) setErr(false) }}
            />
            {err && <span id="bdp-err" className="err" role="alert">{rsvp.nameError}</span>}
          </label>
          <div className="seg" role="group" aria-label={rsvp.title}>
            <button type="button" aria-pressed={yes} onClick={() => setYes(true)}><Editable path="rsvp.yes" /></button>
            <button type="button" aria-pressed={!yes} onClick={() => setYes(false)}><Editable path="rsvp.no" /></button>
          </div>
          {yes && (
            <div>
              <span className="lbl" id="bdp-gc"><Editable path="rsvp.plusLabel" /></span>
              <div className="seg" role="group" aria-labelledby="bdp-gc">
                <button type="button" aria-pressed={!plus} onClick={() => setPlus(0)}><Editable path="rsvp.plusOptions.0" /></button>
                <button type="button" aria-pressed={plus > 0} onClick={() => setPlus((p) => p || 1)}><Editable path="rsvp.plusOptions.1" /></button>
              </div>
              {plus > 0 && (
                <div className="count-q">
                  <span className="lbl" id="bdp-cc"><Editable path="rsvp.countLabel" /></span>
                  <div className="seg" role="group" aria-labelledby="bdp-cc" style={{ gridTemplateColumns: `repeat(${counts.length},1fr)` }}>
                    {counts.map((c, i) => <button key={i} type="button" aria-pressed={plus === i + 1} onClick={() => setPlus(i + 1)}>{c}</button>)}
                  </div>
                </div>
              )}
            </div>
          )}
          <RsvpExtra />
          <button className="send" type="submit"><PlushBand className="send-bg" /><span><Editable path="rsvp.button" /></span></button>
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

// ---------- the end: the envelope again, closed ----------
export function Closing({ children }) {
  const { data } = useInvitationContent()
  const [ref, seen] = useSeen()
  return (
    <footer ref={ref} className={`foot${seen ? ' in' : ''}`}>
      <Section id="closing">
        <div className="r"><Envelope className="mini" seal={data.person.age} /></div>
        <p className="end r" style={{ '--i': 1 }}><Editable path="closing.title" /></p>
        <p className="sig r" style={{ '--i': 2 }}><Editable path="closing.signature" /></p>
      </Section>
      <p className="cap r" style={{ '--i': 3 }}>{formatEventDate(data.eventDate).dots}</p>
      {children}
    </footer>
  )
}
