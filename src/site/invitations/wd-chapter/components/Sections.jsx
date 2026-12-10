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
import { Calla, Lines, Torn } from './Art'

// A page section that gets `.in` once it scrolls into view; its `.r`
// children reveal from that, staggered by --i.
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

// A small caps heading with a short rule under it.
function Head({ path, i = 0 }) {
  return <h2 className="hd r" style={{ '--i': i }}><Editable path={path} /></h2>
}

// The cover — the first strip of the reference: the couple's initials as a
// huge serif monogram, a calla crossing it, a band of torn black paper and
// fine ink lines; the names and the date at the foot.
export function Cover() {
  const { data } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <Block className="cover" label="Հրավեր">
      <Lines className="lines" variant="cover" />
      <p className="side r" style={{ '--i': 3 }}><Editable path="cover.side" /></p>
      <div className="mono" aria-hidden="true">
        <span className="m1">{initial(data.couple.first)}</span>
        <i className="m-amp">&amp;</i>
        <span className="m2">{initial(data.couple.second)}</span>
      </div>
      <Calla className="calla" />
      <Torn className="torn" />
      <div className="story r" style={{ '--i': 4 }}>
        <p><Editable path="cover.story" /></p>
        <span className="tick" />
      </div>
      <div className="foot">
        <h1 className="names r" style={{ '--i': 5 }}>
          <Editable path="couple.first" />
          <i className="amp">&amp;</i>
          <Editable path="couple.second" />
        </h1>
        <p className="cdate r" style={{ '--i': 6 }}><Editable path="cover.label" /> · {d.long}</p>
      </div>
    </Block>
  )
}

// The second strip: a full-bleed black-and-white photo (the couple's own),
// four words down the top and a handwritten-feeling line at the foot.
export function Photo() {
  const { data } = useInvitationContent()
  return (
    <Block className="photo">
      <EditablePhoto path="photo.src" className="ph" imgClassName="ph-img" alt="" />
      <div className="ph-shade" aria-hidden="true" />
      <p className="words r">
        {data.photo.words.map((_, i) => <span key={i}><Editable path={`photo.words.${i}`} /></span>)}
      </p>
      <span className="vline" aria-hidden="true" />
      <p className="script r" style={{ '--i': 2 }}><Editable path="photo.line" /></p>
    </Block>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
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

// The third strip's top: the invitation line, the big day, month and year
// — torn paper in the corner — then the countdown and the calendar link.
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const place = data.places?.[1] || data.places?.[0] || {}
  return (
    <Block className="date">
      <Torn className="corner" edge="top" />
      <p className="kicker r"><Editable path="invite" /></p>
      <span className="tick r" style={{ '--i': 1 }} />
      {editing ? (
        <div className="r" style={{ '--i': 2 }}><Editable path="eventDate" type="date" /></div>
      ) : (
        <div className="big r" style={{ '--i': 2 }}>
          <b>{d.day}</b>
          <span className="month">{d.month}</span>
          <span className="year">{d.year} · {d.weekday} · {d.time}</span>
        </div>
      )}
      {cd && (
        <div className="cd r" style={{ '--i': 3 }}>
          <p className="caps"><Editable path="countdownTitle" /></p>
          <div className="cells" role="timer" aria-live="off">
            <span><b>{cd.d}</b>օր</span>
            <span><b>{pad(cd.h)}</b>ժամ</span>
            <span><b>{pad(cd.m)}</b>րոպե</span>
            <span><b>{pad(cd.s)}</b>վրկ</span>
          </div>
        </div>
      )}
      <AddToCalendar slug="wd-chapter" event={{ location: [place?.name, place?.address].filter(Boolean).join(', ') }} className="btn r" style={{ '--i': 4 }}>
        <Editable path="calendarButton" />
      </AddToCalendar>
    </Block>
  )
}

// The day as a thin vertical line with a dot at each moment.
export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Head path="scheduleTitle" />
      <ol className="tl">
        {data.schedule.map((_, i) => (
          <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 1 }}>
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
      <Head path="venueTitle" />
      {data.places.map((p, i) => (
        <div className="place r" key={i} style={{ '--i': i + 1 }}>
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

// Text and swatches on the left, a small photo bleeding off the right edge.
export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const { colors, colorNames = [] } = data.dressCode
  return (
    <Block className="dress">
      <div className="dress-txt">
        <h2 className="hd r"><Editable path="dressCode.title" /></h2>
        <p className="body r" style={{ '--i': 1 }}><Editable path="dressCode.intro" /></p>
        <div className="sw r" style={{ '--i': 2 }}>
          {colors.map((c, i) => (
            editing ? (
              <input key={i} type="color" className="sw-edit" value={c} aria-label={`Գույն ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
            ) : (
              <span key={i} className="sw-i" style={{ '--c': c }} title={colorNames[i] || undefined} />
            )
          ))}
        </div>
      </div>
      <EditablePhoto path="dressCode.photo" className="dress-ph r" imgClassName="dress-img" alt="" />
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
      <SeatDialog finder={f} className="sd-seat wcp-seat">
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
              aria-invalid={err || undefined} aria-describedby={err ? 'wcp-err' : undefined}
              onInput={() => err && setErr(false)}
            />
            {err && <span id="wcp-err" className="err">{rsvp.nameError}</span>}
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

// The end: a band of torn paper, the thank-you line, the initials again,
// a small drawn heart.
export function Closing() {
  const { data } = useInvitationContent()
  return (
    <Block className="closing">
      <Torn className="torn-end" />
      <Lines className="lines" variant="end" />
      <p className="cline r"><Editable path="closing.line" /></p>
      <svg className="heart r" style={{ '--i': 1 }} viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C 6 22 2 15 4 9 C 6 3 14 2 20 10 C 26 2 34 3 36 9 C 38 15 34 22 20 33 Z" fill="none" stroke="#161514" strokeWidth="1.2" /></svg>
      <p className="sign r" style={{ '--i': 2 }}><Editable path="closing.sign" /></p>
      <p className="names-end r" style={{ '--i': 3 }}>
        <Editable path="couple.first" /> <i className="amp">&amp;</i> <Editable path="couple.second" />
      </p>
      <p className="mono-end r" style={{ '--i': 4 }} aria-hidden="true">{initial(data.couple.first)}<i>&amp;</i>{initial(data.couple.second)}</p>
    </Block>
  )
}
