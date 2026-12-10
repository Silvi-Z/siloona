import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import { formatEventDate } from '../lib/date'
import { ScheduleIllustration } from '../../shared/Illustration'
import AddToCalendar from '../../shared/AddToCalendar'
import { SeatDialog, SeatForm, useSeatFinder } from '../../shared/Seating'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import RsvpExtra from '../../shared/RsvpExtra'
import WishForm, { useWishBook, useWishWords } from '../../shared/WishForm'
import couple from '../assets/couple.webp'
import bang from '../assets/bang.webp'
import bouquet from '../assets/bouquet.webp'
import posy from '../assets/posy.webp'

// A page section that gets `.in` once it scrolls into view; its `.r`
// children reveal from that, staggered by --i, and its pencil doodles
// (hearts, rules) draw themselves.
function Block({ className = '', label, children }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} className={`blk ${className}${seen ? ' in' : ''}`} aria-label={label}>
      {children}
    </section>
  )
}

// A small hand-drawn heart, drawn as one pencil stroke.
export function Heart({ className = '' }) {
  return (
    <svg className={`heart ${className}`} viewBox="0 0 24 22" aria-hidden="true">
      <path pathLength="1" d="M12 19.5c-1.7-1.5-8.6-6.2-8.9-10.6C2.9 5.6 5 3.4 7.4 3.5c2.1.1 3.6 1.7 4.5 3.6.9-2 2.6-3.7 4.8-3.6 2.5.1 4.4 2.4 4 5.4-.6 4.3-6.6 8.6-8.4 10.4" />
    </svg>
  )
}

// hairline — heart — hairline, the divider of the reference card
function Divider({ className = '', style }) {
  return (
    <span className={`div ${className}`} style={style} aria-hidden="true">
      <i /><Heart /><i />
    </span>
  )
}

function Names() {
  return <><Editable path="couple.first" /><i className="amp">&amp;</i><Editable path="couple.second" /></>
}

// The drawing: the bride leading the groom by his tie. Three layers cut
// from the artwork (assets/*.webp, transparent): the couple, the little
// "!" marks over the groom's head, and the bouquet. The couple sketches
// in from the left, then keeps tugging; the marks pop, the bouquet sways.
function Drawing({ className = '' }) {
  return (
    <div className={`drawing ${className}`}>
      <div className="tug">
        <img className="couple" src={couple} alt="Հարսնացուն փողկապից քաշում է փեսացուին" width="465" height="322" />
        <img className="bang" src={bang} alt="" aria-hidden="true" width="35" height="32" />
        <img className="bouquet" src={bouquet} alt="" aria-hidden="true" width="72" height="87" />
      </div>
    </div>
  )
}

// The cover, as the reference card: the drawing, the handwritten line with
// its pen swash, the names in spaced capitals, the date, a heart between
// two hairlines, the place and an italic note.
export function Hero() {
  const { data } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <section className="hero" aria-label="Հրավեր">
      <Drawing />
      <div className="script-wrap">
        <p className="script"><Editable path="hero.script" /></p>
        <svg className="swash" viewBox="0 0 300 40" aria-hidden="true">
          <path pathLength="1" d="M4 36C40 37 86 33 132 26 186 18 238 9 296 2" />
        </svg>
      </div>
      <h1 className="names h-in" style={{ '--i': 0 }}><Names /></h1>
      <p className="hdate h-in" style={{ '--i': 1 }}>{d.short}</p>
      <Divider className="h-in" style={{ '--i': 2 }} />
      <p className="caps h-in" style={{ '--i': 3 }}><Editable path="hero.place" /></p>
      <p className="note h-in" style={{ '--i': 4 }}><Editable path="hero.note" /></p>
    </section>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
      <Section id="greeting">
        <h2 className="title r">
          <GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting>
        </h2>
      </Section>
      <Section id="message"><p className="body r" style={{ '--i': 1 }}><Editable path="message" /></p></Section>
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
  return {
    d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60,
  }
}

// The date as on a pencilled calendar page: weekday, the day circled by
// hand, month and year; the time, the countdown and the calendar link.
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const place = data.places?.[1] || data.places?.[0] || {}
  return (
    <Block className="date">
      <Heart className="mark" />
      <h2 className="title r"><Editable path="dateTitle" /></h2>
      {editing ? (
        <div className="r" style={{ '--i': 1 }}><Editable path="eventDate" type="date" /></div>
      ) : (
        <div className="day r" style={{ '--i': 1 }}>
          <span className="caps">{d.weekday}</span>
          <span className="circled">
            <b>{d.day}</b>
            <svg viewBox="0 0 120 100" aria-hidden="true"><path pathLength="1" d="M70 8C38 4 10 22 9 50c-1 28 26 44 55 42 30-2 50-20 49-44C112 22 88 6 58 9 46 10 38 14 32 18" /></svg>
          </span>
          <span className="caps">{d.monthYear}</span>
        </div>
      )}
      <p className="time r" style={{ '--i': 2 }}>Ժամը {d.time}</p>
      {cd && (
        <div className="cd r" style={{ '--i': 3 }}>
          <p className="caps small"><Editable path="countdownTitle" /></p>
          <div className="cells" role="timer" aria-live="off">
            <span><b>{cd.d}</b>օր</span>
            <span><b>{pad(cd.h)}</b>ժամ</span>
            <span><b>{pad(cd.m)}</b>րոպե</span>
            <span><b>{pad(cd.s)}</b>վրկ</span>
          </div>
        </div>
      )}
      <AddToCalendar slug="wd-sketch" event={{ location: [place?.name, place?.address].filter(Boolean).join(', ') }} className="link r" style={{ '--i': 4 }}>
        <Editable path="calendarButton" />
      </AddToCalendar>
    </Block>
  )
}

export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Heart className="mark" />
      <h2 className="title r"><Editable path="scheduleTitle" /></h2>
      <ol className="tl">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 1 }}>
            <Editable as="time" path={`schedule.${i}.time`} />
            <Editable path={`schedule.${i}.label`} />
            <ScheduleIllustration path={`schedule.${i}.art`} label={s.label} i={i} size={34} className="ill" />
            <LiveStep live={live} i={i} />
            <RowRemove list="schedule" index={i} />
          </li>
        ))}
      </ol>
      <RowAdd list="schedule" />
    </Block>
  )
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`

export function Venue() {
  const { data, editing } = useInvitationContent()
  return (
    <Block className="venue">
      <Heart className="mark" />
      <h2 className="title r"><Editable path="venueTitle" /></h2>
      {data.places.map((p, i) => (
        <div className="place r" key={i} style={{ '--i': i + 1 }}>
          {i > 0 && <Divider />}
          <p className="caps"><Editable path={`places.${i}.label`} /></p>
          <p className="pname"><Editable path={`places.${i}.name`} /></p>
          <p className="paddr"><Editable path={`places.${i}.time`} /> · <Editable path={`places.${i}.address`} /></p>
          <a className="link" href={editing ? undefined : mapUrl(p.address)} target="_blank" rel="noopener noreferrer">
            <Editable path="mapButton" />
          </a>
        </div>
      ))}
    </Block>
  )
}

export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const { colors, colorNames = [] } = data.dressCode
  return (
    <Block className="dress">
      <Heart className="mark" />
      <h2 className="title r"><Editable path="dressCode.title" /></h2>
      <p className="body r" style={{ '--i': 1 }}><Editable path="dressCode.intro" /></p>
      <div className="sw r" style={{ '--i': 2 }}>
        {colors.map((c, i) => (
          editing ? (
            <input key={i} type="color" className="sw-edit" value={c} aria-label={`Գույն ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
          ) : (
            <span key={i} className="sw-i" style={{ '--c': c, '--k': i }} title={colorNames[i] || undefined} />
          )
        ))}
      </div>
    </Block>
  )
}

// ---------- «Ձեր սեղանը» (only on invitations with seating) ----------
// The guest types their name and sees their table (shared/Seating.jsx);
// before the reveal only the date. Nothing renders without seating.
export function Seating() {
  const f = useSeatFinder()
  if (!f.on) return null
  return (
    <Block className="seat" label={f.t.title}>
      <Heart className="mark" />
      <h2 className="title r">{f.t.title}</h2>
      <div className="seat-card r" style={{ '--i': 2 }} tabIndex={f.result ? -1 : undefined} data-seat-return>
        {!f.revealed ? (
          <p className="seat-soon body">{f.soon}</p>
        ) : f.result ? (
          <div className="seat-res" role="status">
            <p className={`seat-table${f.result.table.length > 3 ? ' long' : ''}`}>{f.result.table}</p>
            <button type="button" className="seat-again" onClick={f.another}>{f.t.other}</button>
          </div>
        ) : (
          <>
            <p className="seat-teaser body">{f.t.teaser}</p>
            <button type="button" className="link seat-cta" onClick={f.open} aria-haspopup="dialog">{f.t.button}</button>
          </>
        )}
      </div>
      <SeatDialog finder={f} className="sd-seat wsk-seat">
        {(titleId) => <SeatForm finder={f} titleId={titleId} />}
      </SeatDialog>
    </Block>
  )
}

export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [err, setErr] = useState(false)
  const [thanks, setThanks] = useState('')
  const nameRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    if (editing) return
    const f = e.target.elements
    const name = f.n.value.trim()
    setErr(!name)
    if (!name) { nameRef.current?.focus(); return }
    const idx = yes ? Math.max(0, f.g.selectedIndex) : 0
    const wish = f.w.value.trim()
    const note = [yes ? `Հյուրեր՝ ${rsvp.guestOptions[idx]}` : '', wish].filter(Boolean).join(' · ')
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: idx, note })
    setThanks(fillName(yes ? rsvp.thanksYes : rsvp.thanksNo, name.split(/\s+/)[0]))
  }

  return (
    <Block className="rsvp">
      <div className="card">
        <Heart className="mark" />
        <h2 className="title r"><Editable path="rsvp.title" /></h2>
        <p className="body r" style={{ '--i': 1 }}><Editable path="rsvp.intro" /></p>
        {thanks ? (
          <p className="thanks" role="status">{thanks}</p>
        ) : (
          <form className="form r" style={{ '--i': 2 }} noValidate onSubmit={submit}>
            <label className="field">
              <span className="caps small"><Editable path="rsvp.nameLabel" /></span>
              <input
                ref={nameRef} type="text" name="n" autoComplete="name" defaultValue={guestName || ''} required
                aria-invalid={err || undefined} aria-describedby={err ? 'wsk-err' : undefined}
                onInput={() => err && setErr(false)}
              />
              {err && <span id="wsk-err" className="err">{rsvp.nameError}</span>}
            </label>
            <div className="choice" role="radiogroup" aria-label="Ձեր պատասխանը">
              <label className={yes ? 'on' : ''}><input type="radio" name="a" checked={yes} onChange={() => setYes(true)} /><Editable path="rsvp.yes" /></label>
              <label className={!yes ? 'on' : ''}><input type="radio" name="a" checked={!yes} onChange={() => setYes(false)} /><Editable path="rsvp.no" /></label>
            </div>
            {yes && (
              <label className="field">
                <span className="caps small"><Editable path="rsvp.guestLabel" /></span>
                <select name="g">{rsvp.guestOptions.map((o) => <option key={o}>{o}</option>)}</select>
              </label>
            )}
            <label className="field">
              <span className="caps small"><Editable path="rsvp.wishLabel" /></span>
              <textarea name="w" rows="2" />
            </label>
            <RsvpExtra />
            <button className="send" type="submit"><Editable path="rsvp.button" /></button>
          </form>
        )}
      </div>
    </Block>
  )
}

// ---------- «Թողեք մաղթանք» (only on invitations with the wishes book) ----------
// Guests write a wish for the couple (shared/WishForm.jsx); nobody but the
// couple ever reads them. Nothing renders without the book.
export function WishBook() {
  const on = useWishBook()
  const t = useWishWords()
  if (!on) return null
  return (
    <Block className="wish" label={t.title}>
      <Heart className="mark" />
      <h2 className="title r">{t.title}</h2>
      <div className="wish-in r" style={{ '--i': 2 }}>
        <WishForm btnClass="link" bodyClass="body" />
      </div>
    </Block>
  )
}

// The end of the sheet: the bride's bouquet on its own (assets/posy.webp,
// her hand left out), swaying, over the last words.
export function Closing() {
  return (
    <Block className="closing">
      <img className="c-bouquet r" src={posy} alt="" aria-hidden="true" width="72" height="87" />
      <p className="title r" style={{ '--i': 1 }}><Editable path="closing.line" /></p>
      <p className="sign r" style={{ '--i': 2 }}><Editable path="closing.sign" /></p>
      <p className="names r" style={{ '--i': 3 }}><Names /></p>
    </Block>
  )
}
