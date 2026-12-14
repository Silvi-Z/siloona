import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import { ages, fillAges, formatEventDate, textAt } from '../lib/text'
import { confettiAt, sfx } from '../lib/fx'
import { Killer, Victim } from './Figures'
import g1 from '../assets/guest1.webp'
import g2 from '../assets/guest2.webp'
import g3 from '../assets/guest3.webp'
import g4 from '../assets/guest4.webp'
import g5 from '../assets/guest5.webp'
import g6 from '../assets/guest6.webp'
import g7 from '../assets/guest7.webp'
import g8 from '../assets/guest8.webp'
import g9 from '../assets/guest9.webp'

const GUESTS = [g1, g2, g3, g4, g5, g6, g7, g8, g9]
// The hats offered in the RSVP (guests 1, 2, 3, 4, 5 and 7).
const HATS = [0, 1, 2, 3, 4, 6]

// A text with {age} and {old} filled in; the raw template while editing.
function T({ path, as }) {
  const { data, editing } = useInvitationContent()
  if (editing) return <Editable path={path} as={as} />
  const Tag = as || 'span'
  return <Tag>{textAt(data, path)}</Tag>
}

// A page section whose `.rv` children reveal once it scrolls into view.
function Block({ className = '', label, id, children }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} id={id} className={`sec ${className}${seen ? ' in' : ''}`} aria-label={label}>
      {children}
    </section>
  )
}

function Head({ kicker, title }) {
  return (
    <>
      <div className="hand rv"><T path={kicker} /></div>
      <h2 className="rv d1"><T path={title} /></h2>
    </>
  )
}

// The cover: «Աննան դառնում է», a huge age next to the new age holding
// its knife, a line about the old age, and the date tag. Bunting on top,
// two guests peeking from the corners.
export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const { age } = ages(data)
  // A short last word («է») stays with the word before it.
  const words = (data.hero?.title || '').split(' ').filter(Boolean)
    .reduce((a, w) => (a.length && w.length <= 2 ? [...a.slice(0, -1), `${a[a.length - 1]}\u00A0${w}`] : [...a, w]), [])
  return (
    <header className="hero">
      <div className="bunt" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ animationDelay: `-${(i * 0.37).toFixed(2)}s` }} />)}
      </div>
      <div className="in">
        <Section id="greeting">
          <div className="who"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></div>
        </Section>
        {editing
          ? <h1><Editable path="hero.title" /></h1>
          : (
            <h1 aria-label={`${data.hero?.title} ${age}`}>
              {words.map((w, i) => (
                <span key={i}>{i > 0 && ' '}<span className="w" aria-hidden="true" style={{ transitionDelay: `${(0.3 + i * 0.2).toFixed(2)}s` }}>{w}</span></span>
              ))}
            </h1>
          )}
        <div className="thirty">
          {editing ? <b className="num"><Editable path="person.age" /></b> : <b className="num" aria-hidden="true">{age}</b>}
          <Killer num={age} className="k" />
        </div>
        <p className="txt"><T path="hero.text" /></p>
        <div className="tag">{d.weekday} · {d.day} {d.month} · {d.time}</div>
        {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      </div>
      <img className="side l" src={g2} alt="" aria-hidden="true" />
      <img className="side r" src={g7} alt="" aria-hidden="true" />
    </header>
  )
}

// The guests: a tap makes one wobble and say its line in a speech bubble.
export function Witnesses() {
  const { editing } = useInvitationContent()
  const [say, setSay] = useState(null)
  const [hit, setHit] = useState(null)
  function tap(i, e) {
    if (editing) return
    setSay((s) => (s === i ? null : i))
    setHit(null); requestAnimationFrame(() => setHit(i))
    sfx('pop'); confettiAt(e.currentTarget, 14, 0.33)
  }
  const Tag = editing ? 'div' : 'button'
  return (
    <Block className="alt" label="Վկաները">
      <div className="wrap">
        <Head kicker="witnesses.kicker" title="witnesses.title" />
        <div className="wit">
          {GUESTS.map((src, i) => (
            <Tag
              key={i} type={editing ? undefined : 'button'}
              className={`wb rv${say === i || editing ? ' say' : ''}${hit === i ? ' hit' : ''}`}
              style={{ transitionDelay: `${((i % 3) * 0.08).toFixed(2)}s` }}
              onClick={(e) => tap(i, e)}
            >
              <img src={src} alt="" />
              <span className="bub"><T path={`witnesses.lines.${i}`} /></span>
            </Tag>
          ))}
        </div>
        <p className="tip rv"><T path="witnesses.tip" /></p>
      </div>
    </Block>
  )
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

export function Details() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const { venue } = data
  return (
    <Block label="Երբ և որտեղ">
      <div className="wrap">
        <Head kicker="details.kicker" title="details.title" />
        <div className="cards">
          <div className="card rv" style={{ '--r': '-2deg', '--c': 'var(--blue)' }}>
            <span className="lab"><Editable path="details.whenLabel" /></span>
            <b>{d.weekday}, {d.day} {d.month}</b>
            <p>{d.time}, <T path="details.whenNote" /></p>
          </div>
          <div className="card rv d1" style={{ '--r': '1.5deg', '--c': 'var(--pink)' }}>
            <span className="lab"><Editable path="details.whereLabel" /></span>
            <b><Editable path="venue.name" /></b>
            <p><Editable path="venue.address" /></p>
          </div>
          <div className="card rv d2" style={{ '--r': '-1deg', '--c': 'var(--green)' }}>
            <span className="lab"><Editable path="details.dressLabel" /></span>
            <b><Editable path="details.dress" /></b>
            <p><T path="details.dressNote" /></p>
          </div>
        </div>
        <div className="btns rv">
          <a className="btn" href={editing ? undefined : mapUrl(venue.address)} target="_blank" rel="noopener noreferrer">
            <Editable path="details.mapButton" />
          </a>
          <AddToCalendar
            slug="bd-rip" className="btn"
            event={{ title: fillAges(data.details?.calendarTitle, data), location: [venue.name, venue.address].filter(Boolean).join(', ') }}
          >
            <Editable path="details.calendarButton" />
          </AddToCalendar>
        </div>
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
  return [
    [Math.floor(diff / 864e5), 'օր'], [Math.floor(diff / 36e5) % 24, 'ժամ'],
    [Math.floor(diff / 6e4) % 60, 'րոպե'], [Math.floor(diff / 1e3) % 60, 'վայրկյան'],
  ]
}

// The old age's time left, with the old age lying underneath (it shakes
// once when it scrolls into view).
export function Countdown() {
  const { data, editing } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  const { old } = ages(data)
  return (
    <Block className="alt" label="Հետհաշվարկ">
      <div className="wrap">
        <Head kicker="countdownKicker" title="countdownTitle" />
        {editing && <div className="rv d2 date-edit"><Editable path="eventDate" type="date" /></div>}
        {cd && (
          <div className="cd rv d2" role="timer" aria-live="off">
            {cd.map(([v, l]) => {
              const t = String(v).padStart(2, '0')
              return <div key={l}><b key={t} className="t">{t}</b><small>{l}</small></div>
            })}
          </div>
        )}
        <div className="lying rv"><Victim num={old} /></div>
      </div>
    </Block>
  )
}

// A row of toggle buttons (plain boxes while editing, so their words can
// be typed into).
function Seg({ options, value, onChange, editing }) {
  const Tag = editing ? 'div' : 'button'
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <Tag key={v} type={editing ? undefined : 'button'} aria-pressed={value === v} onClick={() => onChange(v)}>{label}</Tag>
      ))}
    </div>
  )
}

export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [hat, setHat] = useState(0)
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null) // { name, yes, hat }
  const lastName = useRef(guestName || '')
  const nameRef = useRef(null)
  const sendRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const name = nameRef.current.value.trim()
    setErr(!name)
    if (!name) { nameRef.current.focus(); return }
    lastName.current = name
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: 0, note: yes ? `Գլխարկ՝ ${hat + 1}` : '' })
    confettiAt(sendRef.current, 90, 0, true); sfx('pop')
    setDone({ name, yes, hat })
  }

  const first = (n) => n.split(/\s+/)[0]
  const thanks = (tpl, n) => fillAges(fillName(tpl, first(n)), data)

  return (
    <Block label="Հաստատում" id="rsvp">
      <div className="wrap">
        <Head kicker="rsvp.kicker" title="rsvp.title" />
        <p className="sub rv d2"><Editable path="rsvp.intro" /></p>
        {(!done || editing) && (
          <form className="form rv d2" noValidate onSubmit={submit}>
            <label className="field">
              <span className="lab2"><Editable path="rsvp.nameLabel" /></span>
              <input
                ref={nameRef} type="text" autoComplete="name" defaultValue={lastName.current}
                aria-invalid={err || undefined} aria-describedby={err ? 'brp-err' : undefined}
                onInput={() => err && setErr(false)}
              />
            </label>
            <div>
              <span className="lab2"><Editable path="rsvp.attendLabel" /></span>
              <Seg
                editing={editing} value={yes ? 'y' : 'n'} onChange={(v) => setYes(v === 'y')}
                options={[['y', <Editable key="y" path="rsvp.yes" />], ['n', <Editable key="n" path="rsvp.no" />]]}
              />
            </div>
            {yes && (
              <div>
                <span className="lab2"><Editable path="rsvp.hatLabel" /></span>
                <div className="hats">
                  {HATS.map((g, i) => (
                    <button
                      key={g} type="button" aria-pressed={hat === i} aria-label={`Գլխարկ ${i + 1}`}
                      onClick={() => { if (!editing) { setHat(i); sfx('pop') } }}
                    >
                      <img src={GUESTS[g]} alt="" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            <RsvpExtra />
            {err && <p className="err" id="brp-err" role="alert">{rsvp.nameError}</p>}
            <button ref={sendRef} className="send" type="submit"><Editable path="rsvp.button" /></button>
          </form>
        )}
        {done && !editing && (
          <div className="done" aria-live="polite">
            <img src={done.yes ? GUESTS[HATS[done.hat]] : g5} alt="" />
            <h3>{done.yes ? rsvp.doneYes : rsvp.doneNo}</h3>
            <p>{thanks(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.name)}</p>
            <button className="link" type="button" onClick={() => setDone(null)}>{rsvp.change}</button>
          </div>
        )}
      </div>
    </Block>
  )
}

export function Closing() {
  const { data } = useInvitationContent()
  const { old } = ages(data)
  return (
    <footer className="end">
      <div className="row" aria-hidden="true">
        <img src={g3} alt="" />
        <Victim num={old} />
        <img src={g9} alt="" />
      </div>
      <b><T path="closing.title" /></b>
      <p><T path="closing.signature" /></p>
    </footer>
  )
}
