import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import EditablePhoto from '../../shared/EditablePhoto'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import { SeatDialog, SeatForm, useSeatFinder } from '../../shared/Seating'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import RsvpExtra from '../../shared/RsvpExtra'
import WishForm, { useWishBook, useWishWords } from '../../shared/WishForm'
import { formatEventDate, initial } from '../lib/date'

// Something that gets `.in` once it scrolls into view; its `.rv` children
// reveal from that.
function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function Sec({ className = '', label, id, children }) {
  const [ref, seen] = useSeen()
  return (
    <section ref={ref} id={id} className={`sec ${className}${seen ? ' in' : ''}`} aria-label={label}>
      <div className="wrap">{children}</div>
    </section>
  )
}

// The photo behind the whole page, held still while the text moves over
// it; a blurred copy fills the sides on screens wider than the photo.
export function Backdrop() {
  const { data } = useInvitationContent()
  return (
    <div className="bg" aria-hidden="true">
      {data.photo && <><img className="bl" src={data.photo} alt="" decoding="async" /><img className="ph" src={data.photo} alt="" decoding="async" /></>}
    </div>
  )
}

// The thin line at the top that fills as the page is read.
export function Progress() {
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const upd = () => {
      raf = 0
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(upd) }
    upd()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return <div className="prog" ref={ref} aria-hidden="true" />
}

function Monogram({ className = '' }) {
  const { data } = useInvitationContent()
  return (
    <span className={`mono ${className}`}>
      <span>{initial(data.couple.bride)}</span><span>&amp;</span><span>{initial(data.couple.groom)}</span>
    </span>
  )
}

// ---------- the opening: a drawn circle with the monogram ----------
// Behind it, the couple's sky photo, soft and veiled in cream (a pale sky
// without a photo), drifting slowly closer — the same photo the page opens
// onto.
export function Intro({ gone, onOpen }) {
  const { data } = useInvitationContent()
  const seal = useRef(null)
  useEffect(() => { seal.current?.focus({ preventScroll: true }) }, [])
  return (
    <div className={`intro${gone ? ' gone' : ''}`}>
      <div className="intro-bg" aria-hidden="true">
        {data.photo && <img src={data.photo} alt="" decoding="async" />}
      </div>
      <button ref={seal} type="button" className="seal" aria-label="Բացել հրավերը" onClick={onOpen}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="o" cx="50" cy="50" r="49.5" pathLength="1" transform="rotate(-90 50 50)" />
          <circle cx="50" cy="50" r="44" pathLength="1" transform="rotate(-90 50 50)" />
        </svg>
        <Monogram />
      </button>
      <div className="open cap" aria-hidden="true">{data.intro?.hint}<small /></div>
    </div>
  )
}

// ---------- cover: the names in the sky above the couple, the date under them ----------
export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <header className="hero" aria-label="Հրավեր">
      {/* The photo shows from the backdrop; this only gives the editor its button. */}
      <EditablePhoto path="photo" className="hero-ph" imgClassName="hero-src" loading="eager">
        <div className="hero-in">
          <div>
            <p className="cap k"><Editable path="hero.kicker" /></p>
            <h1 className="names">
              <span className="w"><i><Editable path="couple.bride" /></i></span>
              <span className="amp"><Editable path="hero.and" /></span>
              <span className="w"><i><Editable path="couple.groom" /></i></span>
            </h1>
            <div className="rule" />
          </div>
          <div className="when">
            <p className="cap"><Editable path="hero.line" /></p>
            {editing ? <Editable path="eventDate" type="date" /> : <b>{d.dots}</b>}
          </div>
        </div>
      </EditablePhoto>
    </header>
  )
}

// ---------- the greeting, the text, the big date ----------
export function SaveDate() {
  const { data } = useInvitationContent()
  const isHidden = useSectionHidden()
  const d = formatEventDate(data.eventDate)
  if (['greeting', 'message', 'date'].every(isHidden)) return null
  return (
    <Sec className="save">
      <Section id="date"><p className="cap rv"><Editable path="date.kicker" /></p></Section>
      <Section id="greeting">
        <p className="greet rv d1"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></p>
      </Section>
      <Section id="message"><p className="intro-text rv d1"><Editable path="message" /></p></Section>
      <Section id="date">
        <div className="big rv d2">
          {d.big.map(([n, s], i) => (
            <div className="big-c" key={i}>
              {i > 0 && <i aria-hidden="true" />}
              <div><span className="num">{n}</span><small className="cap">{s}</small></div>
            </div>
          ))}
        </div>
      </Section>
    </Sec>
  )
}

// ---------- the day: a centred line, the hour left, the moment right ----------
export function Program() {
  const { data, editing } = useInvitationContent()
  const live = useLiveSchedule()
  const tl = useRef(null)
  useEffect(() => {
    const el = tl.current
    if (!el) return undefined
    let raf = 0
    const upd = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      el.style.setProperty('--p', Math.min(1, Math.max(0, (window.innerHeight * 0.75 - r.top) / r.height)).toFixed(3))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(upd) }
    upd()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return (
    <Sec className="program">
      <p className="cap rv"><Editable path="scheduleTitle" /></p>
      <ol className="tl" ref={tl}>
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'ev rv')} style={{ '--k': i }}>
            <Editable as="time" path={`schedule.${i}.time`} />
            <div>
              <Editable as="b" path={`schedule.${i}.label`} />
              {(editing || (s.note || '').trim() !== '') && <Editable path={`schedule.${i}.note`} className="ev-note" />}
              <LiveStep live={live} i={i} />
            </div>
            <RowRemove list="schedule" index={i} />
          </li>
        ))}
      </ol>
      <RowAdd list="schedule" />
    </Sec>
  )
}

// ---------- a window of bare photo, the quote in its sky ----------
export function Quote() {
  const [ref, seen] = useSeen()
  return (
    <div ref={ref} className={`window${seen ? ' in' : ''}`}>
      <div>
        <p className="q rv"><Editable path="quote.text" /></p>
        <p className="cap rv d1"><Editable path="quote.by" /></p>
      </div>
    </div>
  )
}

// ---------- the place, the map, the calendar, the dress code ----------
const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`

export function Venue() {
  const { data, editing, setField } = useInvitationContent()
  const isHidden = useSectionHidden()
  if (isHidden('venue') && isHidden('dressCode')) return null
  const v = data.venue
  return (
    <Sec className="venue-s">
      <Section id="venue">
        <p className="cap rv"><Editable path="venueTitle" /></p>
        <p className="venue rv d1"><Editable path="venue.name" /></p>
        <p className="addr rv d2"><Editable path="venue.address" /></p>
        <div className="btns rv d3">
          <a className="btn" href={editing ? undefined : mapUrl(v.address || v.name)} target="_blank" rel="noopener noreferrer"><Editable path="mapButton" /></a>
          <AddToCalendar slug="wd-sky" event={{ location: [v.name, v.address].filter(Boolean).join(', ') }} className="btn ghost">
            <Editable path="calendarButton" />
          </AddToCalendar>
        </div>
      </Section>
      <Section id="dressCode">
        <div className={`dress-b rv${isHidden('venue') ? '' : ' gap'}`}>
          <p className="cap"><Editable path="dressCode.title" /></p>
          <div className="dress">
            {data.dressCode.colors.map((c, i) => (
              editing
                ? <input key={i} type="color" className="sw-edit" value={c} aria-label={`Գույն ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
                : <i key={i} style={{ background: c, '--k': i }} />
            ))}
          </div>
        </div>
      </Section>
    </Sec>
  )
}

// ---------- countdown ----------
function useCountdown(iso) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const diff = Math.max(0, new Date(iso).getTime() - now)
  if (Number.isNaN(diff)) return null
  return { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 }
}

export function Countdown() {
  const { data } = useInvitationContent()
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const units = cd ? [[pad(cd.d), 'Օր'], [pad(cd.h), 'Ժամ'], [pad(cd.m), 'Րոպե'], [pad(cd.s), 'Վայրկյան']] : []
  return (
    <Sec className="count">
      <p className="cap rv"><Editable path="countdownTitle" /></p>
      <div className="cd rv d1" role="timer" aria-live="off">
        {units.map(([v, l]) => (
          <div key={l}><b key={v}>{v}</b><small className="cap">{l}</small></div>
        ))}
      </div>
    </Sec>
  )
}

// ---------- «Ձեր սեղանը» (only on invitations with seating) ----------
export function Seating() {
  const f = useSeatFinder()
  if (!f.on) return null
  return (
    <Sec className="seat" label={f.t.title}>
      <p className="cap rv">{f.t.title}</p>
      <div className="seat-in rv d1" tabIndex={f.result ? -1 : undefined} data-seat-return>
        {!f.revealed ? (
          <p className="addr">{f.soon}</p>
        ) : f.result ? (
          <div className="seat-res" role="status">
            <p className={`seat-table${f.result.table.length > 3 ? ' long' : ''}`}>{f.result.table}</p>
            <button type="button" className="link" onClick={f.another}>{f.t.other}</button>
          </div>
        ) : (
          <>
            <p className="addr">{f.t.teaser}</p>
            <button type="button" className="btn seat-cta" onClick={f.open} aria-haspopup="dialog">{f.t.button}</button>
          </>
        )}
      </div>
      <SeatDialog finder={f} className="sd-seat wsy-seat">
        {(titleId) => <SeatForm finder={f} titleId={titleId} />}
      </SeatDialog>
    </Sec>
  )
}

// ---------- RSVP ----------
export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const counts = rsvp.countOptions?.length ? rsvp.countOptions : ['1']
  const [yes, setYes] = useState(true)
  const [plus, setPlus] = useState(0) // companions: 0 alone, else how many
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null)
  const [name, setName] = useState(guestName || '')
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
    <Sec className="rsvp" id="wsy-rsvp">
      <p className="cap rv"><Editable path="rsvp.kicker" /></p>
      <p className="venue rv d1"><Editable path="rsvp.title" /></p>
      <p className="addr rv d2"><Editable path="rsvp.intro" /></p>
      {done ? (
        <div className="done" role="status">
          <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" pathLength="1" /><path d="M21 33l7 7 15-16" pathLength="1" /></svg>
          <h3>{done.yes ? rsvp.thanksYesTitle : rsvp.thanksNoTitle}</h3>
          <p className="addr">{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.first)}</p>
          <button type="button" className="link" onClick={() => setDone(null)}>{rsvp.change}</button>
        </div>
      ) : (
        <form className="form rv d3" noValidate onSubmit={submit}>
          <label className="field">
            <span className="cap"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" autoComplete="name" required value={name}
              aria-invalid={err || undefined} aria-describedby={err ? 'wsy-err' : undefined}
              onChange={(e) => { setName(e.target.value); if (err) setErr(false) }}
            />
            {err && <span id="wsy-err" className="err" role="alert">{rsvp.nameError}</span>}
          </label>
          <div>
            <span className="cap lab" id="wsy-att"><Editable path="rsvp.attendLabel" /></span>
            <div className="seg" role="group" aria-labelledby="wsy-att">
              <button type="button" aria-pressed={yes} onClick={() => setYes(true)}><Editable path="rsvp.yes" /></button>
              <button type="button" aria-pressed={!yes} onClick={() => setYes(false)}><Editable path="rsvp.no" /></button>
            </div>
          </div>
          {yes && (
            <div>
              <span className="cap lab" id="wsy-gc"><Editable path="rsvp.plusLabel" /></span>
              <div className="seg" role="group" aria-labelledby="wsy-gc">
                <button type="button" aria-pressed={!plus} onClick={() => setPlus(0)}><Editable path="rsvp.plusOptions.0" /></button>
                <button type="button" aria-pressed={plus > 0} onClick={() => setPlus((p) => p || 1)}><Editable path="rsvp.plusOptions.1" /></button>
              </div>
              {plus > 0 && (
                <div className="count-q">
                  <span className="cap lab" id="wsy-cc"><Editable path="rsvp.countLabel" /></span>
                  <div className="seg" role="group" aria-labelledby="wsy-cc" style={{ gridTemplateColumns: `repeat(${counts.length},1fr)` }}>
                    {counts.map((c, i) => <button key={i} type="button" aria-pressed={plus === i + 1} onClick={() => setPlus(i + 1)}>{c}</button>)}
                  </div>
                </div>
              )}
            </div>
          )}
          <RsvpExtra />
          <button className="btn send" type="submit"><Editable path="rsvp.button" /></button>
        </form>
      )}
    </Sec>
  )
}

// ---------- «Թողեք մաղթանք» (only on invitations with the wishes book) ----------
export function WishBook() {
  const on = useWishBook()
  const t = useWishWords()
  if (!on) return null
  return (
    <Sec className="wish" label={t.title}>
      <p className="cap rv">{t.title}</p>
      <div className="wish-in rv d1"><WishForm btnClass="btn send" bodyClass="addr" /></div>
    </Sec>
  )
}

// ---------- the end: the monogram and the date in the sky, the couple under them ----------
export function Footer({ children }) {
  const { data } = useInvitationContent()
  return (
    <footer className="foot">
      <Monogram />
      <p className="cap">{formatEventDate(data.eventDate).dots}</p>
      {children}
    </footer>
  )
}
