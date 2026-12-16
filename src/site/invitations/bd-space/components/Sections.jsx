import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import RsvpExtra from '../../shared/RsvpExtra'
import GuestSelect from '../../shared/GuestSelect'
import { formatEventDate } from '../lib/date'
import { burstAt, zap } from '../lib/fx'
import rocketImg from '../assets/rocket.webp'
import saturnImg from '../assets/saturn.webp'
import orangeImg from '../assets/planet-orange.webp'
import blueImg from '../assets/planet-blue.webp'
import earthImg from '../assets/earth.webp'
import astronautImg from '../assets/astronaut.webp'
import ufoImg from '../assets/ufo.webp'
import cometImg from '../assets/comet.webp'
import meteorImg from '../assets/meteor.webp'
import starGold from '../assets/star-gold.webp'
import starBlue from '../assets/star-blue.webp'
import starSoft from '../assets/star-soft.webp'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A page section that gets `.in` once it scrolls into view; its `.rv`
// children reveal from that (d1–d3 stagger them, steps use --i).
function Block({ className = '', label, children }) {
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

// The things floating around the name. Each one wobbles, sparkles and
// zaps when tapped; the UFO also switches on its beam.
const ITEMS = [
  ['sat', saturnImg, 'Սատուրն'], ['org', orangeImg, 'Մոլորակ'], ['blu', blueImg, 'Մոլորակ'], ['ear', earthImg, 'Երկիր'],
  ['ast', astronautImg, 'Տիեզերագնաց'], ['ufo', ufoImg, 'Թռչող ափսե'], ['rkt', rocketImg, 'Հրթիռ'],
]
const STARS = [[22, 30, starGold], [78, 14, starBlue], [6, 28, starBlue], [70, 70, starSoft], [12, 40, starSoft], [88, 46, starGold], [54, 88, starBlue], [44, 20, starSoft], [84, 36, starBlue]]

function Item({ k, src, label }) {
  const [beam, setBeam] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function tap(e) {
    const b = e.currentTarget
    b.querySelector('img')?.animate(
      [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.15) rotate(-12deg)' }, { transform: 'scale(.95) rotate(8deg)' }, { transform: 'scale(1) rotate(0)' }],
      { duration: 800, easing: 'cubic-bezier(.3,1.5,.5,1)' },
    )
    burstAt(b, 26, 5); zap()
    if (k === 'ufo') { setBeam(true); clearTimeout(timer.current); timer.current = setTimeout(() => setBeam(false), 1400) }
  }
  return (
    <button type="button" className={`it ${k}${beam ? ' beam' : ''}`} aria-label={label} onClick={tap}>
      <img src={src} alt="" />
    </button>
  )
}

// A comet streaks across the sky every few seconds.
function Comet() {
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const fly = () => {
      const el = ref.current
      if (!el || !el.closest('.go')) return
      el.style.left = `${60 + Math.random() * 40}%`; el.style.top = `${-5 + Math.random() * 25}%`
      el.classList.remove('fly'); void el.offsetWidth; el.classList.add('fly')
    }
    const first = setTimeout(fly, 3500), id = setInterval(fly, 7000)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [])
  return <img ref={ref} className="cmt" src={cometImg} alt="" aria-hidden="true" />
}

// The name drops in letter by letter (whole, while editing).
function Name() {
  const { data, editing } = useInvitationContent()
  if (editing) return <h1><Editable path="hero.name" /></h1>
  return (
    <h1 aria-label={data.hero.name}>
      {[...(data.hero.name || '')].map((c, i) => (
        <span key={i} aria-hidden="true" style={{ transitionDelay: `${(1.1 + i * 0.12).toFixed(2)}s` }}>{c}</span>
      ))}
    </h1>
  )
}

export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const end = (data.hero.endTime || '').trim()
  return (
    <header className="hero">
      {ITEMS.map(([k, src, label]) => <Item key={k} k={k} src={src} label={label} />)}
      <div aria-hidden="true">
        {STARS.map(([x, y, s], i) => (
          <div key={i} className="st" style={{ left: `${x}%`, top: `${y}%`, '--d': `${(2.4 + (i % 4) * 0.6).toFixed(1)}s` }}><img src={s} alt="" /></div>
        ))}
      </div>
      <Comet />
      <div className="txt">
        <Section id="greeting">
          <p className="kick k"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></p>
        </Section>
        <Name />
        <div className="age"><b><Editable path="hero.age" /></b><Editable path="hero.ageWord" /></div>
        <Section id="message"><p className="line"><Editable path="message" /></p></Section>
        <div className="when">
          <div className="d"><small>{d.month}</small>{d.day}</div>
          <i />
          <span>{d.weekday}<br />ժամը {d.time}{(end || editing) && <> – <Editable path="hero.endTime" /></>}</span>
        </div>
        {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      </div>
    </header>
  )
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

export function Venue() {
  const { data, editing } = useInvitationContent()
  const { venue } = data
  return (
    <Block label="Վայրը">
      <div className="deco star" aria-hidden="true"><img src={starGold} alt="" /></div>
      <div className="wrap">
        <Head kicker="venue.kicker" title="venue.title" />
        <div className="place rv d2">
          <b><Editable path="venue.name" /></b>
          <span><Editable path="venue.address" /></span>
        </div>
        <div className="btns rv d3">
          <a className="btn" href={editing ? undefined : mapUrl(venue.address)} target="_blank" rel="noopener noreferrer">
            <Editable path="venue.button" />
          </a>
          <AddToCalendar
            slug="bd-space" className="btn"
            event={{ endTime: data.hero.endTime, location: [venue.name, venue.address].filter(Boolean).join(', ') }}
          >
            Ավելացնել օրացույցում
          </AddToCalendar>
        </div>
      </div>
    </Block>
  )
}

// The programme stops take these pictures in turn.
const STEP_ICONS = [rocketImg, astronautImg, ufoImg, earthImg]

export function Program() {
  const { data, editing } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="alt" label="Ծրագիրը">
      <div className="deco meteor" aria-hidden="true"><img src={meteorImg} alt="" /></div>
      <div className="wrap">
        <Head kicker="scheduleKicker" title="scheduleTitle" />
        <ol className="plan">
          {data.schedule.map((s, i) => (
            <li key={i} className={live.cls(i, 'step')} style={{ '--i': i }}>
              <span className="ic" aria-hidden="true"><img src={STEP_ICONS[i % STEP_ICONS.length]} alt="" /></span>
              <div>
                <Editable as="time" path={`schedule.${i}.time`} />
                <b><Editable path={`schedule.${i}.label`} /></b>
                {(s.note || editing) && <small><Editable path={`schedule.${i}.note`} /></small>}
                <LiveStep live={live} i={i} />
              </div>
              <RowRemove list="schedule" index={i} />
            </li>
          ))}
        </ol>
        <RowAdd list="schedule" />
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
    [Math.floor(diff / 6e4) % 60, 'րոպե'], [Math.floor(diff / 1e3) % 60, 'վրկ'],
  ]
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

// The boarding pass a "yes" prints.
function Pass({ name, count, onEdit, show }) {
  const { data } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <div className={`pass${show ? ' show' : ''}`} aria-live="polite">
      <div className="top"><b><Editable path="rsvp.passTitle" /></b><img src={rocketImg} alt="" /></div>
      <div className="body">
        <div className="route">ԵՐԿ<i><img src={rocketImg} alt="" /></i>ՏԻԵԶ</div>
        <div><small>ՏԻԵԶԵՐԱԳՆԱՑ</small><span>{name}</span></div>
        <div><small>ԱՆՁՆԱԿԱԶՄ</small><span>{count} հոգի</span></div>
        <div><small>ՄԵԿՆԱՐԿ</small><span>{d.short}</span></div>
        <div><small>ԺԱՄ</small><span>{d.time}</span></div>
      </div>
      <div className="stub"><div className="bar" aria-hidden="true" />{onEdit && <button className="link" type="button" onClick={onEdit}>Փոխել</button>}</div>
    </div>
  )
}

export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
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
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: yes ? idx : 0, note: yes ? `Հյուրեր՝ ${count}` : '' })
    burstAt(sendRef.current, 60, 7); zap()
    setDone({ name, yes, count })
  }

  return (
    <Block className="alt" label="Հաստատում">
      <div className="wrap">
        <Head kicker="rsvp.kicker" title="rsvp.title" />
        <p className="intro rv d2"><Editable path="rsvp.intro" /></p>
        {!done && (
          <form className="form rv d2" noValidate onSubmit={submit}>
            <label className="field">
              <span className="lab"><Editable path="rsvp.nameLabel" /></span>
              <input
                ref={nameRef} type="text" autoComplete="name" defaultValue={lastName.current}
                aria-invalid={err || undefined} aria-describedby={err ? 'bsp-err' : undefined}
                onInput={() => err && setErr(false)}
              />
            </label>
            {err && <p className="err" id="bsp-err" role="alert">{rsvp.nameError}</p>}
            <div>
              <span className="lab">Կգա՞ք</span>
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
            <button ref={sendRef} className="send" type="submit"><Editable path="rsvp.button" /></button>
          </form>
        )}
        {editing && <Pass name={guestName || 'Անի'} count={opts[1] || opts[0]} show />}
        {done?.yes && <Pass name={done.name} count={done.count} show onEdit={() => setDone(null)} />}
        {done && !done.yes && <p className="thanks" role="status">{fillName(rsvp.thanksNo, done.name.split(/\s+/)[0])}</p>}
      </div>
    </Block>
  )
}

export function Closing() {
  return (
    <footer className="end">
      <img className="a" src={astronautImg} alt="" />
      <b><Editable path="closing.line" /></b>
      <p><Editable path="closing.signature" /></p>
    </footer>
  )
}

