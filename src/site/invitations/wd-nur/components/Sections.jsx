import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import AddToCalendar from '../../shared/AddToCalendar'
import { SeatDialog, SeatForm, useSeatFinder } from '../../shared/Seating'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import RsvpExtra from '../../shared/RsvpExtra'
import WishForm, { useWishBook, useWishWords } from '../../shared/WishForm'
import { ScheduleIllustration } from '../../shared/Illustration'
import { WEEK_SHORT, formatEventDate } from '../lib/date'
import { burst, chime } from '../lib/fx'
import pomegranates from '../assets/pomegranates.webp'
import sprig from '../assets/sprig.webp'

// Something that gets `.in` once it scrolls into view; its `.rv` children
// (and itself) reveal from that.
function useSeen(onSeen) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  const cb = useRef(onSeen)
  cb.current = onSeen
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); cb.current?.(el) }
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

// A small line over a heading, then the heading.
function Head({ kicker, title, children }) {
  return (
    <>
      {kicker && <p className="kick rv"><Editable path={kicker} /></p>}
      <h2 className="rv d1">{children || <Editable path={title} />}</h2>
    </>
  )
}

// Two gold hairlines with a little rug diamond between them.
function Orn() {
  return (
    <div className="orn rv d1" aria-hidden="true">
      <i />
      <svg viewBox="0 0 24 24"><path d="M12 2 14.6 9.4 22 12 14.6 14.6 12 22 9.4 14.6 2 12 9.4 9.4Z" fill="none" stroke="currentColor" /><path d="M12 8 16 12 12 16 8 12Z" fill="#B3213A" /></svg>
      <i />
    </div>
  )
}

// The painting, cut in two at the seam between the whole fruit and the
// open one — the opening screen pulls the halves apart, the story brings
// them together.
export function Halves({ className = '', eager = false }) {
  return (
    <div className={`halves ${className}`} aria-hidden="true">
      <img className="hl" src={pomegranates} alt="" decoding="async" loading={eager ? 'eager' : 'lazy'} />
      <img className="hr" src={pomegranates} alt="" decoding="async" loading={eager ? 'eager' : 'lazy'} />
    </div>
  )
}

// ---------- the opening screen ----------
// The painting on wine; a tap splits it, seeds burst out, the screen fades.
export function Intro({ state, onOpen }) {
  const { data } = useInvitationContent()
  const pomRef = useRef(null)
  const go = (sound) => {
    if (state) return
    const r = pomRef.current?.getBoundingClientRect()
    onOpen(sound, r ? { x: r.left + r.width * 0.5, y: r.top + r.height * 0.55 } : null)
  }
  // Opens on its own after a while (without music).
  useEffect(() => {
    if (state) return undefined
    const id = setTimeout(() => go(false), 9000)
    return () => clearTimeout(id)
  })
  return (
    <div
      className={`intro${state ? ` ${state}` : ''}`}
      role="button" tabIndex={0} aria-label="Բացել հրավերը"
      onClick={() => go(true)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(true) } }}
    >
      <div className="box">
        <div className="pom" ref={pomRef}><Halves eager /></div>
        <p className="t1">{data.intro?.line}</p>
        <p className="t2"><span>{data.intro?.hint}</span></p>
      </div>
    </div>
  )
}

// ---------- cover ----------
export function Hero() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <header className="hero" aria-label="Հրավեր">
      <div className="rug" aria-hidden="true"><i className="band" /></div>
      <img className="sprig s1" src={sprig} alt="" aria-hidden="true" decoding="async" />
      <img className="sprig s2" src={sprig} alt="" aria-hidden="true" decoding="async" />
      <div className="in-frame">
        <p className="kick"><Editable path="hero.kicker" /></p>
        <h1>
          <span className="nm b gold"><Editable path="couple.bride" /></span>
          <span className="amp">&amp;</span>
          <span className="nm a gold"><Editable path="couple.groom" /></span>
        </h1>
        <p className="sub"><Editable path="hero.sub" /></p>
        {editing ? (
          <div className="dt"><Editable path="eventDate" type="date" /><i /><span><Editable path="hero.city" /></span></div>
        ) : (
          <div className="dt"><b className="gold">{d.dots}</b><i /><span>{d.weekday}<br /><Editable path="hero.city" /></span></div>
        )}
      </div>
      <a className="down" href="#wnu-story" aria-label="Ներքև"><span aria-hidden="true">↓</span></a>
    </header>
  )
}

// ---------- story: greeting, the text, the two halves with the names ----------
export function Story() {
  const isHidden = useSectionHidden()
  const [hRef, hSeen] = useSeen()
  return (
    <Sec className="story" id="wnu-story">
      <Head kicker="story.kicker" title="story.title" />
      <Orn />
      <Section id="greeting">
        <p className="greet rv d2"><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></p>
      </Section>
      <Section id="message"><p className="msg rv d2"><Editable path="message" /></p></Section>
      <div ref={hRef} className={`pair${hSeen ? ' in' : ''}${isHidden('greeting') && isHidden('message') ? ' tight' : ''}`}>
        <Halves />
        <div className="names">
          <div><b><Editable path="couple.bride" /></b><small><Editable path="story.brideLabel" /></small></div>
          <span className="plus" aria-hidden="true">+</span>
          <div><b><Editable path="couple.groom" /></b><small><Editable path="story.groomLabel" /></small></div>
        </div>
      </div>
    </Sec>
  )
}

// ---------- the month, the day under a beating heart ----------
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const place = data.places?.[1] || data.places?.[0] || {}
  const [calRef, calSeen] = useSeen((el) => {
    const r = el.querySelector('.the')?.getBoundingClientRect()
    if (r) setTimeout(() => burst(r.left + r.width / 2, r.top + r.height / 2, 24, 5), 2200)
  })
  const cells = []
  for (let i = 0; i < d.lead; i++) cells.push(<span key={`b${i}`} />)
  for (let n = 1; n <= d.days; n++) {
    cells.push(n === d.day ? (
      <span key={n} className="day the" style={{ '--n': n }}>
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 35 C6 26 2 17 6 10 C10 4 18 5 20 11 C22 5 30 4 34 10 C38 17 34 26 20 35Z" /></svg>
        {n}
      </span>
    ) : <span key={n} className="day" style={{ '--n': n }}>{n}</span>)
  }
  return (
    <Sec className="calsec">
      <Head kicker="date.kicker" title="date.title" />
      <div ref={calRef} className={`cal${calSeen ? ' in' : ''}`}>
        <h3>{d.monthName} {d.year}</h3>
        <div className="grid" aria-hidden="true">
          {WEEK_SHORT.map((w) => <span key={w} className="wd">{w}</span>)}
          {cells}
        </div>
        {editing
          ? <div className="foot"><Editable path="eventDate" type="date" /></div>
          : <p className="foot">{d.weekday}, {d.day} {d.month} · {d.time}</p>}
      </div>
      <div className="btns rv">
        <AddToCalendar slug="wd-nur" event={{ location: [place.name, place.address].filter(Boolean).join(', ') }} className="btn dark">
          <Editable path="calendarButton" />
        </AddToCalendar>
      </div>
    </Sec>
  )
}

// ---------- the day: a line that grows as you scroll ----------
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
      el.style.setProperty('--p', Math.min(1, Math.max(0, (window.innerHeight * 0.8 - r.top) / r.height)).toFixed(3))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(upd) }
    upd()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return (
    <Sec className="program">
      <Head kicker="scheduleKicker" title="scheduleTitle" />
      <Orn />
      <ol className="tl" ref={tl}>
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'ev rv')} style={{ '--k': i }}>
            <span className="ic"><ScheduleIllustration path={`schedule.${i}.art`} label={s.label} i={i} size={34} /></span>
            <div className="ev-t">
              <Editable as="time" path={`schedule.${i}.time`} />
              <Editable as="b" path={`schedule.${i}.label`} />
              {(editing || (s.note || '').trim() !== '') && <Editable as="small" path={`schedule.${i}.note`} />}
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

// ---------- the places under gold arches, the dress code (on wine) ----------
const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

function Arch({ i }) {
  const { data, editing } = useInvitationContent()
  const p = data.places[i]
  const [ref, seen] = useSeen()
  return (
    <div className={`place${seen ? ' in' : ''}`} style={{ '--k': i }}>
      <div ref={ref} className="arch">
        <svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
          <path className="fill" d="M20 395 V150 Q20 20 150 20 Q280 20 280 150 V395 Z" />
          <path className="frame" pathLength="1" d="M20 395 V150 Q20 20 150 20 Q280 20 280 150 V395" />
          <path className="frame2" pathLength="1" d="M36 395 V156 Q36 38 150 38 Q264 38 264 156 V395" />
          <path className="frame2" pathLength="1" d="M0 395 H300" />
        </svg>
        <div className="txt">
          <em><Editable path={`places.${i}.label`} /> · <Editable path={`places.${i}.time`} /></em>
          <b><Editable path={`places.${i}.name`} /></b>
          <span><Editable path={`places.${i}.address`} /></span>
        </div>
      </div>
      <a className="btn" href={editing ? undefined : mapUrl(p.address || p.name)} target="_blank" rel="noopener noreferrer">
        <Editable path="mapButton" />
      </a>
    </div>
  )
}

function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const [ref, seen] = useSeen()
  return (
    <div ref={ref} className={`dress${seen ? ' in' : ''}`}>
      <p className="kick"><Editable path="dressCode.title" /></p>
      <p className="dtext"><Editable path="dressCode.intro" /></p>
      <div className="sw">
        {data.dressCode.colors.map((c, i) => (
          editing
            ? <input key={i} type="color" className="sw-edit" value={c} aria-label={`Գույն ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
            : <i key={i} style={{ background: c, '--k': i }} />
        ))}
      </div>
    </div>
  )
}

export function VenueBand() {
  const { data } = useInvitationContent()
  const isHidden = useSectionHidden()
  if (isHidden('venue') && isHidden('dressCode')) return null
  return (
    <Sec className="venue">
      <Section id="venue">
        <Head kicker="venueKicker" title="venueTitle" />
        <div className="arches">{data.places.map((_, i) => <Arch key={i} i={i} />)}</div>
      </Section>
      <Section id="dressCode"><DressCode /></Section>
    </Sec>
  )
}

// ---------- countdown: wine tiles with gold numbers, the sprig above ----------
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
  const units = cd ? [[cd.d, 'օր'], [pad(cd.h), 'ժամ'], [pad(cd.m), 'րոպե'], [pad(cd.s), 'վրկ']] : []
  return (
    <Sec className="count">
      <img className="sprig-c rv" src={sprig} alt="" aria-hidden="true" decoding="async" loading="lazy" />
      <Head kicker="countdown.kicker" title="countdown.title" />
      <div className="cd rv d2" role="timer" aria-live="off">
        {units.map(([v, l], i) => (
          <div className="cdi" key={l} style={{ '--k': i }}>
            <b key={v}>{v}</b>
            <small>{l}</small>
          </div>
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
      <Head>{f.t.title}</Head>
      <div className="frame-card rv d2" tabIndex={f.result ? -1 : undefined} data-seat-return>
        {!f.revealed ? (
          <p className="seat-soon">{f.soon}</p>
        ) : f.result ? (
          <div className="seat-res" role="status">
            <p className={`seat-table${f.result.table.length > 3 ? ' long' : ''}`}>{f.result.table}</p>
            <button type="button" className="link" onClick={f.another}>{f.t.other}</button>
          </div>
        ) : (
          <>
            <p className="seat-teaser">{f.t.teaser}</p>
            <button type="button" className="send" onClick={f.open} aria-haspopup="dialog">{f.t.button}</button>
          </>
        )}
      </div>
      <SeatDialog finder={f} className="sd-seat wnu-seat">
        {(titleId) => <SeatForm finder={f} titleId={titleId} />}
      </SeatDialog>
    </Sec>
  )
}

// ---------- RSVP ----------
export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [plus, setPlus] = useState(Math.min(1, rsvp.guestOptions.length - 1))
  const [err, setErr] = useState(false)
  const [done, setDone] = useState(null)
  const [vals, setVals] = useState({ name: guestName || '', wish: '' })
  const nameRef = useRef(null)
  const sendRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const name = vals.name.trim()
    setErr(!name)
    if (!name) { nameRef.current?.focus(); return }
    const wish = vals.wish.trim()
    const note = [yes ? `Հյուրեր՝ ${rsvp.guestOptions[plus]}` : '', wish].filter(Boolean).join(' · ')
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: yes ? plus : 0, note })
    const r = sendRef.current?.getBoundingClientRect()
    if (r) burst(r.left + r.width / 2, r.top, 50, 7)
    chime()
    setDone({ yes, first: name.split(/\s+/)[0] })
  }

  return (
    <Sec className="rsvp" id="wnu-rsvp">
      <Head kicker="rsvp.kicker" title="rsvp.title" />
      <p className="intro-t rv d2"><Editable path="rsvp.intro" /></p>
      {done ? (
        <div className="done" role="status">
          <img src={pomegranates} alt="" aria-hidden="true" decoding="async" />
          <h3>{done.yes ? rsvp.thanksYesTitle : rsvp.thanksNoTitle}</h3>
          <p>{fillName(done.yes ? rsvp.thanksYes : rsvp.thanksNo, done.first)}</p>
          <button type="button" className="link" onClick={() => setDone(null)}>{rsvp.change}</button>
        </div>
      ) : (
        <form className="form rv d2" noValidate onSubmit={submit}>
          <label className="field">
            <span className="lab"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" name="n" autoComplete="name" required value={vals.name}
              aria-invalid={err || undefined} aria-describedby={err ? 'wnu-err' : undefined}
              onChange={(e) => { setVals((v) => ({ ...v, name: e.target.value })); if (err) setErr(false) }}
            />
            {err && <span id="wnu-err" className="err" role="alert">{rsvp.nameError}</span>}
          </label>
          <div className="field">
            <span className="lab" id="wnu-att"><Editable path="rsvp.attendLabel" /></span>
            <div className="seg" role="group" aria-labelledby="wnu-att">
              <button type="button" aria-pressed={yes} onClick={() => setYes(true)}><Editable path="rsvp.yes" /></button>
              <button type="button" aria-pressed={!yes} onClick={() => setYes(false)}><Editable path="rsvp.no" /></button>
            </div>
          </div>
          {yes && (
            <div className="field">
              <span className="lab" id="wnu-gc"><Editable path="rsvp.guestLabel" /></span>
              <div className="seg nums" role="group" aria-labelledby="wnu-gc" style={{ '--n': rsvp.guestOptions.length }}>
                {rsvp.guestOptions.map((o, i) => (
                  <button key={i} type="button" aria-pressed={plus === i} onClick={() => setPlus(i)}>{o}</button>
                ))}
              </div>
            </div>
          )}
          <label className="field">
            <span className="lab"><Editable path="rsvp.wishLabel" /></span>
            <textarea name="w" rows="3" value={vals.wish} onChange={(e) => setVals((v) => ({ ...v, wish: e.target.value }))} />
          </label>
          <RsvpExtra />
          <button ref={sendRef} className="send" type="submit"><Editable path="rsvp.button" /></button>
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
      <Head>{t.title}</Head>
      <div className="frame-card rv d2">
        <WishForm btnClass="send" bodyClass="wish-body" />
      </div>
    </Sec>
  )
}

// ---------- the end ----------
export function Closing({ children }) {
  const { data } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const [ref, seen] = useSeen()
  return (
    <footer ref={ref} className={`fin${seen ? ' in' : ''}`}>
      <img className="foot-pom" src={pomegranates} alt="" aria-hidden="true" decoding="async" loading="lazy" />
      <p className="kick"><Editable path="closing.line" /></p>
      <h3><Editable path="couple.bride" /> <span className="amp">&amp;</span> <Editable path="couple.groom" /></h3>
      <p className="fdate">{d.dots}</p>
      {children}
    </footer>
  )
}
