import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import { bell, jingle, sparkle } from '../lib/fx'
import paintingImg from '../assets/painting.webp'
import b1 from '../assets/b1.webp'
import b2 from '../assets/b2.webp'
import b3 from '../assets/b3.webp'
import b4 from '../assets/b4.webp'
import b5 from '../assets/b5.webp'
import b6 from '../assets/b6.webp'
import b7 from '../assets/b7.webp'
import b8 from '../assets/b8.webp'

const WEEKDAYS = ['Կիրակի', 'Երկուշաբթի', 'Երեքշաբթի', 'Չորեքշաբթի', 'Հինգշաբթի', 'Ուրբաթ', 'Շաբաթ']
// «6 հունվարի»: the month in the genitive, written out (browsers often have
// no Armenian month names).
const MONTHS = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի']

// Everything the design shows of eventDate.
export function formatEventDate(iso) {
  let d = new Date(iso)
  if (Number.isNaN(d.getTime())) d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return {
    // «6 · 01 · 2027»
    dots: `${d.getDate()} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}`,
    // «Չորեքշաբթի, 6 հունվարի 2027»
    long: `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`
const placeOf = (venue) => [venue.name, venue.address].filter(Boolean).join(', ')

// The baubles cut out of the painting: where each hangs (percent of the
// painting) and the point it swings from (percent of the bauble).
const BAUBLES = [
  [b1, 8.077, 10.108, 28.055, 17.883, 50, 2.01],
  [b4, 33.369, 19.617, 30.606, 19.498, 50, 1.84],
  [b2, 82.04, 14.115, 13.603, 8.612, 50, 4.17],
  [b3, 71.626, 31.28, 28.374, 18.122, 50.19, 1.98],
  [b6, 2.763, 40.67, 19.979, 12.679, 50, 2.83],
  [b7, 23.592, 51.854, 28.48, 18.122, 50, 1.98],
  [b5, 34.431, 73.804, 29.33, 18.66, 50, 1.92],
  [b8, 69.926, 68.9, 28.905, 18.421, 50, 1.95],
].map(([src, l, t, w, h, px, py], i) => ({
  src, i,
  style: {
    left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, '--px': `${px}%`, '--py': `${py}%`,
    '--a': `${(1.2 + Math.random() * 1.6).toFixed(2)}deg`, '--s': `${(2.6 + Math.random() * 2).toFixed(2)}s`,
    '--dl': `${(1 + i * 0.12).toFixed(2)}s`, '--m': `url(${src})`,
    '--ss': `${(5 + Math.random() * 4).toFixed(1)}s`, '--sd': `${(2 + Math.random() * 4).toFixed(1)}s`,
  },
}))

// Little stars glinting on the painting's gold details.
const GLINTS = Array.from({ length: 28 }, () => ({
  left: `${(4 + Math.random() * 92).toFixed(1)}%`, top: `${(4 + Math.random() * 92).toFixed(1)}%`,
  '--d': `${(2 + Math.random() * 3).toFixed(1)}s`, '--dl': `-${(Math.random() * 4).toFixed(1)}s`,
}))

// A bauble on the painting: swings, and rings and sparkles when tapped.
function Bauble({ b, live }) {
  const ref = useRef(null)
  const ring = () => {
    const o = ref.current
    o.style.animation = ''; o.classList.remove('hit'); void o.offsetWidth; o.classList.add('hit')
    bell(b.i)
    const r = o.getBoundingClientRect()
    sparkle(r.left + r.width / 2, r.top + r.height * 0.6, 22)
  }
  const settle = (e) => {
    if (e.animationName !== 'ceb-hit') return
    e.currentTarget.classList.remove('hit')
    e.currentTarget.style.animation = 'ceb-swing var(--s) ease-in-out infinite alternate'
  }
  const props = live ? {
    role: 'button', tabIndex: 0, 'aria-label': `Տոնածառի խաղալիք ${b.i + 1}`,
    onClick: ring, onAnimationEnd: settle,
    onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring() } },
  } : { 'aria-hidden': true }
  return (
    <div ref={ref} className="orn" style={b.style} {...props}>
      <img src={b.src} alt="" />
      <i className="sh" />
    </div>
  )
}

// The first screen: the painting with its live baubles, and the gift tag
// dropping in on a ribbon.
export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const tagRef = useRef(null)
  const [go, setGo] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setGo(true))
    if (editing) return () => cancelAnimationFrame(id)
    // a burst of stars once the tag has settled
    const t = setTimeout(() => {
      const r = tagRef.current?.getBoundingClientRect()
      if (r) sparkle(r.left + r.width / 2, r.top + r.height / 2, 40)
    }, 4100)
    return () => { cancelAnimationFrame(id); clearTimeout(t) }
  }, [editing])
  return (
    <header className={`hero${go ? ' go' : ''}`} style={{ '--paint': `url(${paintingImg})` }}>
      <div className="stage">
        <img className="base" src={paintingImg} alt="Ջրաներկ տոնածառի խաղալիքներ, ժապավեններ և եղևնու ճյուղեր" />
        {BAUBLES.map((b) => <Bauble key={b.i} b={b} live={!editing} />)}
        <div aria-hidden="true">{GLINTS.map((s, i) => <i key={i} className="gl" style={s} />)}</div>
        <div className="tagw" ref={tagRef}>
          <i className="str" />
          <div className="tag">
            <Section id="greeting">
              <div className="a"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></div>
            </Section>
            <h1 className="b"><Editable path="hero.title" /></h1>
            <div className="c" />
            <div className="d">{d.dots}</div>
            {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
            <div className="e">{d.time}{data.venue.address ? ` · ${data.venue.address}` : ''}</div>
          </div>
        </div>
      </div>
      <div className="tap"><span><Editable path="hero.tapHint" /></span></div>
      <div className="hint">
        {editing
          ? <span className="pill"><Editable path="hero.detailsButton" /> <span aria-hidden="true">↓</span></span>
          : <a className="pill" href="#ceb-details">{data.hero.detailsButton} <span aria-hidden="true">↓</span></a>}
      </div>
    </header>
  )
}

// A bauble hanging from the top of a section on its ribbon.
function Hang({ src, style }) {
  return <div className="hang" style={style} aria-hidden="true"><i /><img src={src} alt="" /></div>
}

// Day, time, place and dress code, each beside a small swinging bauble.
export function Details() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const place = placeOf(data.venue)
  return (
    <section className="sec" id="ceb-details">
      <Hang src={b1} style={{ left: '6%', '--len': '40px', '--s': '3.2s' }} />
      <Hang src={b2} style={{ right: '7%', '--len': '70px', '--s': '4s', width: 'clamp(50px,11vw,80px)' }} />
      <div className="wrap">
        <h2 className="rv first"><Editable path="details.title" /></h2>
        <Section id="message"><p className="quote rv"><Editable path="message" /></p></Section>
        <dl className="rows rv-group">
          <div className="row"><img src={b3} alt="" /><dt><Editable path="details.dayLabel" /></dt><dd>{d.long}</dd></div>
          <div className="row"><img src={b4} alt="" style={{ animationDelay: '-.6s' }} /><dt><Editable path="details.timeLabel" /></dt><dd>{d.time}</dd></div>
          <div className="row">
            <img src={b5} alt="" style={{ animationDelay: '-1.2s' }} />
            <dt><Editable path="details.placeLabel" /></dt>
            <dd>{editing ? <><Editable path="venue.name" />, <Editable path="venue.address" /></> : place}</dd>
          </div>
          <Section id="dressCode">
            <div className="row"><img src={b6} alt="" style={{ animationDelay: '-1.8s' }} /><dt><Editable path="details.dressLabel" /></dt><dd><Editable path="dressCode" /></dd></div>
          </Section>
        </dl>
        <div className="links rv">
          {editing
            ? <span className="lk"><Editable path="mapButton" /></span>
            : <a className="lk" href={mapUrl(place)} target="_blank" rel="noopener noreferrer">{data.mapButton}</a>}
          <AddToCalendar slug="ce-bauble" className="lk" event={{ title: data.hero.title, location: place }}>
            <Editable path="calendarButton" />
          </AddToCalendar>
        </div>
      </div>
    </section>
  )
}

// The evening's programme, a bauble for each moment.
const PROGRAM_BAUBLES = [b2, b4, b8, b3]
export function Program() {
  const { data, editing } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <>
      <h2 className="rv"><Editable path="scheduleTitle" /></h2>
      <ol className="pg rv-group">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'pi')} style={{ transitionDelay: `${(i * 0.15).toFixed(2)}s` }}>
            <img src={PROGRAM_BAUBLES[i % 4]} alt="" style={{ animationDelay: `-${i * 0.7}s` }} />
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
    </>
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

// The countdown, each number on a bauble.
export function Countdown() {
  const { data, editing } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  return (
    <>
      <h2 className="rv cd-t"><Editable path="countdownTitle" /></h2>
      {cd && (
        <div className="cd rv" role="timer" aria-live="off" aria-label={data.countdownTitle}>
          {cd.map(([v, l], i) => {
            const t = String(v).padStart(2, '0')
            return (
              <div key={l} className="cdo" style={{ animationDelay: `-${i * 0.6}s` }}>
                <img src={b3} alt="" />
                <div className="v"><b key={t} className={editing ? undefined : 't'}>{t}</b><small>{l}</small></div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

// ---------- RSVP ----------
export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const opts = rsvp.guestOptions?.length ? rsvp.guestOptions : ['1']
  const [yes, setYes] = useState(true)
  const [plus, setPlus] = useState(Math.min(1, opts.length - 1))
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null)
  const [name, setName] = useState(guestName || '')
  const nameRef = useRef(null)
  const sendRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const n = name.trim()
    setErr(!n)
    if (!n) { nameRef.current?.focus(); return }
    onRsvp?.({ name: n, status: yes ? 'confirmed' : 'declined', plus: yes ? plus : 0, note: yes ? `Հյուրեր՝ ${opts[plus]}` : '' })
    const r = sendRef.current?.getBoundingClientRect()
    setDone({ yes, first: n.split(/\s+/)[0], n: opts[plus] })
    jingle()
    if (r) sparkle(r.left + r.width / 2, r.top, 60)
  }

  return (
    <section className="sec" id="ceb-rsvp">
      <div className="wrap">
        <h2 className="rv"><Editable path="rsvp.title" /></h2>
        <p className="quote rv"><Editable path="rsvp.intro" /></p>
        {done && !editing ? (
          <div className="done" aria-live="polite">
            <img src={b7} alt="" />
            <h3>{done.yes ? rsvp.thanksYesTitle : rsvp.thanksNoTitle}</h3>
            <p>{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.first).replace(/\{n\}/g, done.n)}</p>
            <button className="link" type="button" onClick={() => setDone(null)}>{rsvp.change}</button>
          </div>
        ) : (
          <form className="rv" noValidate onSubmit={submit}>
            <label>
              <span className="lab"><Editable path="rsvp.nameLabel" /></span>
              <input
                ref={nameRef} type="text" autoComplete="name" value={name}
                aria-invalid={err || undefined} aria-describedby={err ? 'ceb-err' : undefined}
                onChange={(e) => { setName(e.target.value); if (err) setErr(false) }}
              />
            </label>
            <div>
              <span className="lab" id="ceb-att"><Editable path="rsvp.attendLabel" /></span>
              <div className="seg" role="group" aria-labelledby="ceb-att">
                <button type="button" aria-pressed={yes} onClick={() => setYes(true)}><Editable path="rsvp.yes" /></button>
                <button type="button" aria-pressed={!yes} onClick={() => setYes(false)}><Editable path="rsvp.no" /></button>
              </div>
            </div>
            {yes && (
              <div>
                <span className="lab" id="ceb-gc"><Editable path="rsvp.guestLabel" /></span>
                <div className="seg" role="group" aria-labelledby="ceb-gc" style={{ gridTemplateColumns: `repeat(${opts.length},1fr)` }}>
                  {opts.map((o, i) => <button key={i} type="button" aria-pressed={plus === i} onClick={() => setPlus(i)}>{o}</button>)}
                </div>
              </div>
            )}
            <RsvpExtra />
            {err && <p className="err" id="ceb-err" role="alert">{rsvp.nameError}</p>}
            <button className="send" type="submit" ref={sendRef}><Editable path="rsvp.button" /></button>
          </form>
        )}
      </div>
    </section>
  )
}

// The end: a bauble on its ribbon, the greeting, the date and the bells.
export function Footer({ children }) {
  const { data, editing } = useInvitationContent()
  const ring = (e) => {
    if (editing) return
    jingle()
    const r = e.currentTarget.getBoundingClientRect()
    sparkle(r.left + r.width / 2, r.top, 40)
  }
  return (
    <footer className="foot">
      <Hang src={b8} style={{ left: 'calc(50% - 50px)', '--len': '30px', '--s': '3.4s', width: '100px' }} />
      <b className="ft"><Editable path="footer.title" /></b>
      <p>{formatEventDate(data.eventDate).dots}</p>
      {editing
        ? <span className="jb"><Editable path="footer.bellsButton" /></span>
        : <button className="jb" type="button" onClick={ring}>{data.footer.bellsButton}</button>}
      {children}
    </footer>
  )
}
