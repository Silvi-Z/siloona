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
import Illustration, { ScheduleIllustration, pickIllustration } from '../../shared/Illustration'
import { formatEventDate } from '../lib/date'
import { CoverFlowers, EndFlowers, Fl } from './Flowers'

// A page section that gets `.in` once it scrolls into view; its `.r`
// children (and its flowers) reveal from that, staggered by --i.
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

// Widely tracked capitals, as "SAVE THE DATE" on the reference card.
function Head({ path, i = 0 }) {
  return <h2 className="hd r" style={{ '--i': i }}><Editable path={path} /></h2>
}

// The couple's names as one light, slanted line; the ampersand is the
// only handwritten glyph (no script face covers Armenian letters).
function Names({ className = '', i = 0, as: Tag = 'p' }) {
  return (
    <Tag className={`names r ${className}`} style={{ '--i': i }}>
      <Editable path="couple.first" />
      <i className="amp">&amp;</i>
      <Editable path="couple.second" />
    </Tag>
  )
}

// The cover — the reference card itself: the date as three tracked
// numbers, the kicker, the names, the place line; wild flowers all
// around the edge.
export function Cover() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <Block className="cover" label="Հրավեր">
      <CoverFlowers />
      <div className="cover-in">
        {editing
          ? <div className="r"><Editable path="eventDate" type="date" /></div>
          : <p className="nums r" aria-label={`${d.day} ${d.month} ${d.year}`}>{d.numbers.map((n, i) => <span key={i}>{n}</span>)}</p>}
        <p className="kick r" style={{ '--i': 1 }}><Editable path="cover.kicker" /></p>
        <Names as="h1" className="names-cover" i={2} />
        <p className="cline-cover r" style={{ '--i': 3 }}><Editable path="cover.line" /></p>
      </div>
      <span className="scroll-cue" aria-hidden="true" />
    </Block>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
      <Fl art="hang" className="a-welcome" />
      <Section id="greeting">
        <h2 className="greet r">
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
  return { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 }
}

// The invitation line, the day written out, the countdown and the
// calendar link; a blush bloom reaching in from the left edge.
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const place = data.places?.[1] || data.places?.[0] || {}
  return (
    <Block className="date">
      <Fl art="bloom" className="a-date" />
      <p className="kicker r"><Editable path="invite" /></p>
      {editing ? (
        <div className="r" style={{ '--i': 1 }}><Editable path="eventDate" type="date" /></div>
      ) : (
        <div className="big r" style={{ '--i': 1 }}>
          <b>{d.day}</b>
          <span className="month">{d.month} {d.year}</span>
          <span className="year">{d.weekday} · {d.time}</span>
        </div>
      )}
      {cd && (
        <div className="cd r" style={{ '--i': 2 }}>
          <p className="caps"><Editable path="countdownTitle" /></p>
          <div className="cells" role="timer" aria-live="off">
            <span><b>{cd.d}</b>օր</span>
            <span><b>{pad(cd.h)}</b>ժամ</span>
            <span><b>{pad(cd.m)}</b>րոպե</span>
            <span><b>{pad(cd.s)}</b>վրկ</span>
          </div>
        </div>
      )}
      <AddToCalendar slug="wd-wildflower" event={{ location: [place?.name, place?.address].filter(Boolean).join(', ') }} className="btn r" style={{ '--i': 3 }}>
        <Editable path="calendarButton" />
      </AddToCalendar>
    </Block>
  )
}

// The day as centred lines: a small drawing of the moment (from the
// shared illustrations, picked from its label), the time, the moment.
export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Fl art="bud" className="a-program" />
      <Head path="scheduleTitle" />
      <ol className="tl">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 1 }}>
            <ScheduleIllustration path={`schedule.${i}.art`} label={s.label} i={i} size={46} className="ill" />
            <Editable as="time" path={`schedule.${i}.time`} />
            <Editable path={`schedule.${i}.label`} />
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
      <Fl art="stem" className="a-venue" />
      <Head path="venueTitle" />
      {data.places.map((p, i) => (
        <div className="place r" key={i} style={{ '--i': i + 1 }}>
          <Illustration name={pickIllustration(`${p.label} ${p.name}`, i ? 3 : 0)} size={58} className="ill" />
          <p className="caps"><Editable path={`places.${i}.label`} /> · <Editable path={`places.${i}.time`} /></p>
          <p className="pname"><Editable path={`places.${i}.name`} /></p>
          <p className="paddr"><Editable path={`places.${i}.address`} /></p>
          <a className="btn" href={editing ? undefined : mapUrl(p.address)} target="_blank" rel="noopener noreferrer">
            <Editable path="mapButton" />
          </a>
        </div>
      ))}
    </Block>
  )
}

// The palette as painted dots, the bells growing up beside it.
export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const { colors, colorNames = [] } = data.dressCode
  return (
    <Block className="dress">
      <Fl art="bells" className="a-dress" />
      <Head path="dressCode.title" />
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
export function Seating() {
  const f = useSeatFinder()
  if (!f.on) return null
  return (
    <Block className="seat" label={f.t.title}>
      <h2 className="hd r">{f.t.title}</h2>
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
            <button type="button" className="btn seat-cta" onClick={f.open} aria-haspopup="dialog">{f.t.button}</button>
          </>
        )}
      </div>
      <SeatDialog finder={f} className="sd-seat wwf-seat">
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
      <Fl art="leaves" className="a-rsvp" />
      <Head path="rsvp.title" />
      <p className="body r" style={{ '--i': 1 }}><Editable path="rsvp.intro" /></p>
      {thanks ? (
        <p className="thanks" role="status">{thanks}</p>
      ) : (
        <form className="form r" style={{ '--i': 2 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="caps"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" name="n" autoComplete="name" defaultValue={guestName || ''} required
              aria-invalid={err || undefined} aria-describedby={err ? 'wwf-err' : undefined}
              onInput={() => err && setErr(false)}
            />
            {err && <span id="wwf-err" className="err">{rsvp.nameError}</span>}
          </label>
          <div className="choice" role="radiogroup" aria-label="Ձեր պատասխանը">
            <label className={yes ? 'on' : ''}><input type="radio" name="a" checked={yes} onChange={() => setYes(true)} /><Editable path="rsvp.yes" /></label>
            <label className={!yes ? 'on' : ''}><input type="radio" name="a" checked={!yes} onChange={() => setYes(false)} /><Editable path="rsvp.no" /></label>
          </div>
          {yes && (
            <label className="field">
              <span className="caps"><Editable path="rsvp.guestLabel" /></span>
              <select name="g">{rsvp.guestOptions.map((o) => <option key={o}>{o}</option>)}</select>
            </label>
          )}
          <label className="field">
            <span className="caps"><Editable path="rsvp.wishLabel" /></span>
            <textarea name="w" rows="2" />
          </label>
          <RsvpExtra />
          <button className="send" type="submit"><Editable path="rsvp.button" /></button>
        </form>
      )}
    </Block>
  )
}

// ---------- «Թողեք մաղթանք» (only on invitations with the wishes book) ----------
export function WishBook() {
  const on = useWishBook()
  const t = useWishWords()
  if (!on) return null
  return (
    <Block className="wish" label={t.title}>
      <h2 className="hd r">{t.title}</h2>
      <div className="wish-in r" style={{ '--i': 2 }}>
        <WishForm btnClass="btn" bodyClass="body" />
      </div>
    </Block>
  )
}

// The end: the thank-you line, the names again, flowers along the foot.
export function Closing() {
  return (
    <Block className="closing">
      <p className="end-line r"><Editable path="closing.line" /></p>
      <p className="sign r" style={{ '--i': 1 }}><Editable path="closing.sign" /></p>
      <Names className="names-end" i={2} />
      <EndFlowers />
    </Block>
  )
}
