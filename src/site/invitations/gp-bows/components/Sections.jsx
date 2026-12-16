import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import EditablePhoto from '../../shared/EditablePhoto'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import GuestSelect from '../../shared/GuestSelect'
import { formatEventDate } from '../lib/date'
import { BLUE, PINK, chime, confettiAt } from '../lib/fx'
import bowBlue from '../assets/bow-blue.webp'
import bowPink from '../assets/bow-pink.webp'
import balloonsImg from '../assets/balloons.webp'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A page section whose `.rv` children reveal once it scrolls into view
// (d1–d3 stagger them).
function Block({ className = '', label, children }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} className={`sec ${className}${seen ? ' in' : ''}`} aria-label={label}>
      {children}
    </section>
  )
}

function Head({ kicker, title }) {
  return (
    <>
      <p className="kick rv"><Editable path={kicker} /></p>
      <h2 className="rv d1"><Editable path={title} /></h2>
    </>
  )
}

function Names() {
  return <><Editable path="parents.first" /> և <Editable path="parents.second" /></>
}

export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const end = (data.hero?.endTime || '').trim()
  return (
    <header className="hero">
      <div className="bw b" aria-hidden="true"><img src={bowBlue} alt="" /></div>
      <div className="bw p" aria-hidden="true"><img src={bowPink} alt="" /></div>
      <div className="bal l" aria-hidden="true"><img src={balloonsImg} alt="" /></div>
      <div className="bal r" aria-hidden="true"><img src={balloonsImg} alt="" /></div>
      <div className="in-h">
        <h1>
          <Editable as="span" className="w1" path="title.first" />
          <Editable as="span" className="or" path="title.or" />
          <Editable as="span" className="w2" path="title.second" />
        </h1>
        <div className="q" aria-hidden="true"><span className="grad">?</span></div>
        <Section id="greeting">
          <p className="lead-in"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></p>
        </Section>
        <div className="names grad"><Names /></div>
        <div className="dt">
          {d.weekday} · {d.day} {d.month} {d.year} · {d.time}{(end || editing) && <> – <Editable path="hero.endTime" /></>}
        </div>
        {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      </div>
    </header>
  )
}

// The ECG line under the photo, drawn again and again.
function Ekg() {
  return (
    <svg className="ekg rv" viewBox="0 0 420 60" aria-hidden="true">
      <path pathLength="1" d="M0 34 H110 L122 34 L130 14 L140 54 L150 4 L160 44 L168 34 H250 L262 34 L270 18 L280 50 L290 8 L300 40 L308 34 H420" />
    </svg>
  )
}

export function Ultrasound() {
  return (
    <Block label="Առաջին լուսանկարը">
      <div className="wrap">
        <Head kicker="ultrasound.kicker" title="ultrasound.title" />
        <div className="pol rv d2">
          <EditablePhoto path="ultrasound.photo" className="pol-ph" alt="Փոքրիկի ուլտրաձայնային նկարը" />
          <Editable as="span" className="cap" path="ultrasound.caption" />
        </div>
        <Ekg />
        <div className="heart" aria-hidden="true">♥</div>
        <Section id="message"><p className="lead rv"><Editable path="message" /></p></Section>
      </div>
    </Block>
  )
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

export function Details() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const { venue } = data
  const end = (data.hero?.endTime || '').trim()
  return (
    <Block className="details" label="Մանրամասներ">
      <div className="wrap">
        <Head kicker="details.kicker" title="details.title" />
        <div className="det">
          <div className="dc rv"><small><Editable path="details.dayLabel" /></small><b>{d.weekday},<br />{d.day} {d.month} {d.year}</b></div>
          <div className="dc rv d1"><small><Editable path="details.timeLabel" /></small><b>{d.time}{end && ` – ${end}`}</b></div>
          <div className="dc rv d2"><small><Editable path="details.placeLabel" /></small><b><Editable path="venue.name" /></b><span className="addr"><Editable path="venue.address" /></span></div>
        </div>
        <div className="btns rv">
          <a className="btn" href={editing ? undefined : mapUrl(venue.address)} target="_blank" rel="noopener noreferrer">
            <Editable path="details.mapButton" />
          </a>
          <AddToCalendar
            slug="gp-bows" className="btn"
            event={{ endTime: data.hero?.endTime, location: [venue.name, venue.address].filter(Boolean).join(', ') }}
          >
            <Editable path="details.calendarButton" />
          </AddToCalendar>
        </div>
      </div>
    </Block>
  )
}

// Team Boy / Team Girl. The pick tints the page, bursts confetti in the
// team's colours and travels with the RSVP as its note.
export function Teams({ team, onTeam }) {
  const { data, editing } = useInvitationContent()
  const { teams } = data
  function pick(t, e) {
    if (editing) return
    onTeam(t)
    confettiAt(e.currentTarget, 70, t === 'boy' ? BLUE : PINK, 0.33)
    chime()
  }
  const Tag = editing ? 'div' : 'button'
  const card = (t, img) => (
    <Tag type={editing ? undefined : 'button'} className={`team ${t}`} aria-pressed={team === t} onClick={(e) => pick(t, e)}>
      <img src={img} alt="" />
      <b><Editable path={`teams.${t}.title`} /></b>
      <span><Editable path={`teams.${t}.text`} /></span>
      <em><Editable path="teams.choose" /></em>
    </Tag>
  )
  return (
    <Block label="Թիմերը">
      <div className="wrap">
        <Head kicker="teams.kicker" title="teams.title" />
        <div className="teams rv d2">
          {card('boy', bowBlue)}
          <span className="vs" aria-hidden="true"><Editable path="teams.or" /></span>
          {card('girl', bowPink)}
        </div>
        <p className="tmsg" aria-live="polite">
          {editing ? <Editable path="teams.boy.picked" /> : team ? teams[team].picked : ''}
        </p>
        {editing && <p className="tmsg"><Editable path="teams.girl.picked" /></p>}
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

// The balloons under the countdown: each tap pops them (they grow back)
// and shows the next teaser.
function Pop() {
  const { data, editing } = useInvitationContent()
  const { pop } = data
  const d = formatEventDate(data.eventDate)
  const [n, setN] = useState(0)
  const [popping, setPopping] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const msgs = pop.messages?.length ? pop.messages : ['']
  function tap(e) {
    if (editing) return
    confettiAt(e.currentTarget, 60); chime()
    setN((k) => k + 1)
    if (!reduced()) { setPopping(true); clearTimeout(timer.current); timer.current = setTimeout(() => setPopping(false), 900) }
  }
  const msg = n ? msgs[(n - 1) % msgs.length].replace('{date}', d.on) : ''
  return (
    <>
      <button type="button" className={`popzone rv${popping ? ' pop' : ''}`} aria-label="Պայթեցնել փուչիկները" onClick={tap}>
        <img src={balloonsImg} alt="" />
      </button>
      <p className="popmsg" aria-live="polite">
        {msg}<small><Editable path={n ? 'pop.again' : 'pop.hint'} /></small>
      </p>
    </>
  )
}

export function Countdown() {
  const { data, editing } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  return (
    <Block label="Հետհաշվարկ">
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
        <Pop />
      </div>
    </Block>
  )
}

// A row of toggle buttons (plain boxes while editing, so their words can
// be typed into).
function Seg({ options, value, onChange, cols, editing }) {
  const Tag = editing ? 'div' : 'button'
  return (
    <div className="seg" style={cols ? { gridTemplateColumns: `repeat(${cols},1fr)` } : undefined}>
      {options.map(([v, label]) => (
        <Tag key={v} type={editing ? undefined : 'button'} aria-pressed={value === v} onClick={() => onChange(v)}>{label}</Tag>
      ))}
    </div>
  )
}

export function Rsvp({ team }) {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp, teams } = data
  const opts = rsvp.guestOptions
  const [yes, setYes] = useState(true)
  const [count, setCount] = useState(opts[Math.min(1, opts.length - 1)])
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null) // { name, yes, count }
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
    const idx = Math.max(0, opts.indexOf(count))
    const note = [yes && `Հյուրեր՝ ${count}`, team && teams[team].title].filter(Boolean).join(' · ')
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: yes ? idx : 0, note })
    confettiAt(sendRef.current, 70, undefined, 0); chime()
    setDone({ name, yes, count })
  }

  const first = (n) => n.split(/\s+/)[0]
  const countWord = (c) => (/\+$/.test(c) ? `${c.replace('+', '')} և ավելի` : c)

  return (
    <Block label="Հաստատում">
      <div className="wrap">
        <Head kicker="rsvp.kicker" title="rsvp.title" />
        <p className="sub rv d2"><Editable path="rsvp.intro" /></p>
        {(!done || editing) && (
          <form className="form rv d2" noValidate onSubmit={submit}>
            <label className="field">
              <span className="lab"><Editable path="rsvp.nameLabel" /></span>
              <input
                ref={nameRef} type="text" autoComplete="name" defaultValue={lastName.current}
                aria-invalid={err || undefined} aria-describedby={err ? 'gbw-err' : undefined}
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
            {yes && (
              <div>
                <span className="lab"><Editable path="rsvp.guestLabel" /></span>
                <GuestSelect options={opts} index={opts.indexOf(count)} onIndex={(i) => setCount(opts[i])} label={rsvp.guestLabel} />
              </div>
            )}
            <RsvpExtra />
            {err && <p className="err" id="gbw-err" role="alert">{rsvp.nameError}</p>}
            <button ref={sendRef} className="send" type="submit"><i aria-hidden="true" /><Editable path="rsvp.button" /></button>
          </form>
        )}
        {done && !editing && (
          <div className="done" aria-live="polite">
            <div className="sl" aria-hidden="true" />
            <h3>{done.yes ? rsvp.doneYes : rsvp.doneNo}</h3>
            <p>{done.yes
              ? fillName(rsvp.thanksYes, first(done.name)).replace('{count}', countWord(done.count))
              : fillName(rsvp.thanksNo, first(done.name))}</p>
            <button className="link" type="button" onClick={() => setDone(null)}>{rsvp.change}</button>
          </div>
        )}
      </div>
    </Block>
  )
}

export function Closing() {
  const { data } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <footer className="end">
      <div className="bws" aria-hidden="true"><img src={bowBlue} alt="" /><img src={bowPink} alt="" /></div>
      <b className="grad"><Editable path="closing.signature" /></b>
      <p>{d.dots}</p>
    </footer>
  )
}

