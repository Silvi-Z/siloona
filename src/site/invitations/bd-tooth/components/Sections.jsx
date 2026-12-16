import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import RsvpExtra from '../../shared/RsvpExtra'
import GuestSelect from '../../shared/GuestSelect'
import { formatEventDate } from '../lib/date'
import { boop, confettiAt } from '../lib/fx'
import toothImg from '../assets/tooth.webp'
import bunnyImg from '../assets/bunny.webp'
import tubeImg from '../assets/toothpaste.webp'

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
      <div className="hand rv"><Editable path={kicker} /></div>
      <h2 className="rv d1"><Editable path={title} /></h2>
    </>
  )
}

// The title drops in letter by letter (words never break apart).
function DropTitle({ text }) {
  let i = 0
  return (
    <h1 aria-label={text}>
      {text.split(' ').map((w, wi) => (
        <span key={wi}>
          {wi > 0 && ' '}
          <span className="w">
            {[...w].map((c, ci) => (
              <span key={ci} className="ch" aria-hidden="true" style={{ transitionDelay: `${(0.3 + i++ * 0.06).toFixed(2)}s` }}>{c}</span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  )
}

// The cover: the title, the date, and a bunny brushing its teeth next to
// a tooth that twirls when tapped.
export function Hero({ bunnyRef }) {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const toothRef = useRef(null)
  function twirl() {
    if (editing) return
    const t = toothRef.current
    t.classList.remove('spin'); void t.offsetWidth; t.classList.add('spin')
    confettiAt(t, 30); boop()
  }
  return (
    <header className="hero">
      <div className="head">
        <div className="k"><Editable path="hero.kicker" /></div>
        {editing ? <h1><Editable path="hero.title" /></h1> : <DropTitle text={data.hero.title} />}
        <div className="date">{d.weekday} · {d.day} {d.month} {d.year}</div>
        {editing && <div className="date-edit"><Editable path="eventDate" type="date" /></div>}
      </div>
      <div className="scene">
        <div className="ground" />
        <div className="bunny" ref={bunnyRef}><img src={bunnyImg} alt="Ատամները լվացող նապաստակ" /></div>
        <img className="tube" src={tubeImg} alt="" />
        <button ref={toothRef} type="button" className="tooth" aria-label="Պտտել ատամիկը" onClick={twirl}>
          <img src={toothImg} alt="" />
        </button>
        <i className="shine" aria-hidden="true" />
        <span className="tapme" aria-hidden={!editing}><Editable path="hero.tapMe" /></span>
      </div>
    </header>
  )
}

export function Story() {
  return (
    <Block label="Հրավեր">
      <div className="wrap">
        <Section id="greeting">
          <div className="hand rv"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></div>
        </Section>
        <h2 className="rv d1"><Editable path="story.title" /></h2>
        <p className="lead rv d2"><Editable path="story.text" /></p>
      </div>
    </Block>
  )
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

function Wave({ flip }) {
  return (
    <svg className={`wave${flip ? ' flip' : ''}`} viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40 V20 Q50 0 100 20 T200 20 T300 20 T400 20 V40Z" fill="currentColor" />
    </svg>
  )
}

export function Details() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const { venue } = data
  return (
    <>
      <Wave />
      <Block className="alt details" label="Երբ և որտեղ">
        <div className="wrap">
          <Head kicker="details.kicker" title="details.title" />
          <div className="cards">
            <div className="cardx rv"><div className="n">{d.day}</div><small>{d.monthCaps} {d.year}</small><p>{d.weekday}</p></div>
            <div className="cardx rv d1"><div className="n">{d.time}</div><small><Editable path="details.timeLabel" /></small><p><Editable path="details.timeNote" /></p></div>
            <div className="cardx rv d2"><div className="n" aria-hidden="true">♡</div><small><Editable path="venue.name" /></small><p><Editable path="venue.address" /></p></div>
          </div>
          <div className="btns rv">
            <a className="btn" href={editing ? undefined : mapUrl(venue.address)} target="_blank" rel="noopener noreferrer">
              <Editable path="details.mapButton" />
            </a>
            <AddToCalendar
              slug="bd-tooth" className="btn"
              event={{ title: data.details?.calendarTitle, location: [venue.name, venue.address].filter(Boolean).join(', ') }}
            >
              <Editable path="details.calendarButton" />
            </AddToCalendar>
          </div>
        </div>
      </Block>
      <Wave flip />
    </>
  )
}

// The tray: guests guess what the baby will pick. The guess bursts
// confetti, shuffles the tray and travels with the RSVP as its note.
export function Guess({ pick, onPick }) {
  const { data, editing } = useInvitationContent()
  const { guess } = data
  const trayRef = useRef(null)
  function choose(i, e) {
    if (editing) return
    onPick(i)
    confettiAt(e.currentTarget, 26); boop()
    const tr = trayRef.current
    tr.classList.remove('shuffle'); void tr.offsetWidth; tr.classList.add('shuffle')
  }
  const Tag = editing ? 'div' : 'button'
  const picked = pick != null && guess.items[pick]
  return (
    <Block label="Ի՞նչ կընտրի">
      <div className="wrap">
        <Head kicker="guess.kicker" title="guess.title" />
        <p className="lead rv d2 small"><Editable path="guess.text" /></p>
        <div className="tray rv d2" ref={trayRef}>
          {guess.items.map((it, i) => (
            <Tag key={i} type={editing ? undefined : 'button'} className="pick" aria-pressed={pick === i} data-badge={guess.badge} onClick={(e) => choose(i, e)}>
              <b><Editable path={`guess.items.${i}.name`} /></b>
              <span><Editable path={`guess.items.${i}.meaning`} /></span>
            </Tag>
          ))}
        </div>
        <p className="guess-msg" aria-live="polite">
          {editing ? <Editable path="guess.picked" /> : picked ? guess.picked.replace('{pick}', picked.meaning) : ''}
        </p>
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
    [Math.floor(diff / 864e5), 'ՕՐ'], [Math.floor(diff / 36e5) % 24, 'ԺԱՄ'],
    [Math.floor(diff / 6e4) % 60, 'ՐՈՊԵ'], [Math.floor(diff / 1e3) % 60, 'ՎՐԿ'],
  ]
}

export function Countdown() {
  const { data, editing } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  return (
    <Block className="alt" label="Հետհաշվարկ">
      <div className="wrap">
        <Head kicker="countdownKicker" title="countdownTitle" />
        {editing && <div className="rv d2 date-edit"><Editable path="eventDate" type="date" /></div>}
        {cd && (
          <div className="cd rv d2" role="timer" aria-live="off">
            {cd.map(([v, l]) => {
              const t = String(v).padStart(2, '0')
              return (
                <div className="ct" key={l}>
                  <img src={toothImg} alt="" />
                  <div className="v"><b key={t} className="t">{t}</b><small>{l}</small></div>
                </div>
              )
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

export function Rsvp({ pick }) {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp, guess } = data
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
    const item = pick != null && guess.items[pick]
    const note = [yes && `Հյուրեր՝ ${count}`, item && `Գուշակություն՝ ${item.name}`].filter(Boolean).join(' · ')
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: yes ? idx : 0, note })
    confettiAt(sendRef.current, 70, 0); boop()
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
                aria-invalid={err || undefined} aria-describedby={err ? 'bdt-err' : undefined}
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
            {err && <p className="err" id="bdt-err" role="alert">{rsvp.nameError}</p>}
            <button ref={sendRef} className="send" type="submit"><Editable path="rsvp.button" /></button>
          </form>
        )}
        {done && !editing && (
          <div className="done" aria-live="polite">
            <img src={toothImg} alt="" />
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
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <footer className="end">
      <img src={bunnyImg} alt="" />
      <b><Editable path="closing.signature" /></b>
      <p>{editing ? <Editable path="closing.line" /> : (data.closing.line || '').replace('{date}', d.on)}</p>
    </footer>
  )
}
