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
import Illustration, { ScheduleIllustration, pickIllustration } from '../../shared/Illustration'
import { formatEventDate } from '../lib/date'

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
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} className={`blk ${className}${seen ? ' in' : ''}`} aria-label={label}>
      {children}
    </section>
  )
}

// A small tracked line over a heading, and the heading itself.
function Head({ path, i = 0 }) {
  return <h2 className="hd r" style={{ '--i': i }}><Editable path={path} /></h2>
}

// The thin rule with a dot that sits under headings — a path seen from above.
function Rule({ i = 1 }) {
  return <span className="rule r" style={{ '--i': i }} aria-hidden="true"><i /></span>
}

function Names({ className = '', i = 0, as: Tag = 'p' }) {
  return (
    <Tag className={`names r ${className}`} style={{ '--i': i }}>
      <Editable path="couple.first" />
      <i className="amp">&amp;</i>
      <Editable path="couple.second" />
    </Tag>
  )
}

// The photo behind the whole invitation, held still while the page moves
// over it. --veil (0…1, set from the scroll) softens and darkens it under
// the text; it is clear on the cover and again at the end.
export function Backdrop() {
  const { data } = useInvitationContent()
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight || 1
      const y = window.scrollY
      const end = document.documentElement.scrollHeight - vh
      const into = Math.min(1, Math.max(0, (y - vh * 0.15) / (vh * 0.55)))
      const out = Math.min(1, Math.max(0, (end - y) / (vh * 0.7)))
      el.style.setProperty('--veil', String(Math.min(into, out).toFixed(3)))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div className="bg" ref={ref} aria-hidden="true">
      {data.photo && <img className="bg-far" src={data.photo} alt="" decoding="async" />}
      {data.photo && <img className="bg-sharp" src={data.photo} alt="" decoding="async" />}
      {data.photo && <img className="bg-soft" src={data.photo} alt="" decoding="async" />}
      <span className="bg-shade" />
    </div>
  )
}

// The cover: the kicker, the names in the canopy, the date and the
// invitation line; the couple below, walking away down the path.
export function Cover() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <Block className="cover" label="Հրավեր">
      {/* The photo shows from the backdrop; this only gives the editor its button. */}
      <EditablePhoto path="photo" className="cover-ph" imgClassName="cover-src" loading="eager">
        <div className="cover-in">
          <p className="kick r"><Editable path="cover.kicker" /></p>
          <Names as="h1" className="names-cover" i={1} />
          {editing
            ? <div className="r" style={{ '--i': 2 }}><Editable path="eventDate" type="date" /></div>
            : <p className="nums r" style={{ '--i': 2 }} aria-label={`${d.day} ${d.month} ${d.year}`}>{d.numbers.map((n, i) => <span key={i}>{n}</span>)}</p>}
          <p className="cline r" style={{ '--i': 3 }}><Editable path="cover.line" /></p>
        </div>
      </EditablePhoto>
      <span className="scroll-cue" aria-hidden="true" />
    </Block>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
      <Section id="greeting">
        <h2 className="hd r">
          <GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting>
        </h2>
        <Rule />
      </Section>
      <Section id="message"><p className="body r" style={{ '--i': 2 }}><Editable path="message" /></p></Section>
    </Block>
  )
}

function useCountdown(iso) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const diff = new Date(iso).getTime() - now
  if (Number.isNaN(diff) || diff <= 0) return null
  return { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 }
}

// The day written out large, the countdown, the calendar link.
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const place = data.places?.[1] || data.places?.[0] || {}
  return (
    <Block className="date">
      {editing ? (
        <div className="r"><Editable path="eventDate" type="date" /></div>
      ) : (
        <div className="big r">
          <span className="b-wd">{d.weekday}</span>
          <b>{d.day}</b>
          <span className="b-my">{d.month} {d.year}</span>
          <span className="b-t">{d.time}</span>
        </div>
      )}
      {cd && (
        <div className="cd r" style={{ '--i': 1 }}>
          <p className="caps"><Editable path="countdownTitle" /></p>
          <div className="cells" role="timer" aria-live="off">
            <span><b>{cd.d}</b>օր</span>
            <span><b>{pad(cd.h)}</b>ժամ</span>
            <span><b>{pad(cd.m)}</b>րոպե</span>
            <span><b>{pad(cd.s)}</b>վայրկյան</span>
          </div>
        </div>
      )}
      <AddToCalendar slug="wd-grove" event={{ location: [place?.name, place?.address].filter(Boolean).join(', ') }} className="btn r" style={{ '--i': 2 }}>
        <Editable path="calendarButton" />
      </AddToCalendar>
    </Block>
  )
}

// The day as a path: a thin line runs down the middle, each moment a stop
// on it — its drawing (the shared illustrations), the time, the words.
export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Head path="scheduleTitle" />
      <Rule />
      <ol className="tl">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 2 }}>
            <ScheduleIllustration path={`schedule.${i}.art`} label={s.label} i={i} size={52} className="ill" />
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
      <Rule />
      <div className="places">
        {data.places.map((p, i) => (
          <div className="place r" key={i} style={{ '--i': i + 2 }}>
            <Illustration name={pickIllustration(`${p.label} ${p.name}`, i ? 3 : 0)} size={62} className="ill" />
            <p className="caps"><Editable path={`places.${i}.label`} /> · <Editable path={`places.${i}.time`} /></p>
            <p className="pname"><Editable path={`places.${i}.name`} /></p>
            <p className="paddr"><Editable path={`places.${i}.address`} /></p>
            <a className="btn" href={editing ? undefined : mapUrl(p.address || p.name)} target="_blank" rel="noopener noreferrer">
              <Editable path="mapButton" />
            </a>
          </div>
        ))}
      </div>
    </Block>
  )
}

export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const { colors, colorNames = [] } = data.dressCode
  return (
    <Block className="dress">
      <Head path="dressCode.title" />
      <Rule />
      <p className="body r" style={{ '--i': 2 }}><Editable path="dressCode.intro" /></p>
      <div className="sw r" style={{ '--i': 3 }}>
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
      <Rule />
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
      <SeatDialog finder={f} className="sd-seat wgv-seat">
        {(titleId) => <SeatForm finder={f} titleId={titleId} />}
      </SeatDialog>
    </Block>
  )
}

export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const { rsvp } = data
  const [yes, setYes] = useState(true)
  const [plus, setPlus] = useState(0)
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
    const wish = f.w.value.trim()
    const note = [yes ? `Հյուրեր՝ ${rsvp.guestOptions[plus]}` : '', wish].filter(Boolean).join(' · ')
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: yes ? plus : 0, note })
    setThanks(fillName(yes ? rsvp.thanksYes : rsvp.thanksNo, name.split(/\s+/)[0]))
  }

  return (
    <Block className="rsvp">
      <Head path="rsvp.title" />
      <Rule />
      <p className="body r" style={{ '--i': 2 }}><Editable path="rsvp.intro" /></p>
      {thanks ? (
        <p className="thanks" role="status">{thanks}</p>
      ) : (
        <form className="form r" style={{ '--i': 3 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="caps"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" name="n" autoComplete="name" defaultValue={guestName || ''} required
              aria-invalid={err || undefined} aria-describedby={err ? 'wgv-err' : undefined}
              onInput={() => err && setErr(false)}
            />
            {err && <span id="wgv-err" className="err">{rsvp.nameError}</span>}
          </label>
          <div className="choice" role="radiogroup" aria-label="Ձեր պատասխանը">
            <label className={yes ? 'on' : ''}><input type="radio" name="a" checked={yes} onChange={() => setYes(true)} /><Editable path="rsvp.yes" /></label>
            <label className={!yes ? 'on' : ''}><input type="radio" name="a" checked={!yes} onChange={() => setYes(false)} /><Editable path="rsvp.no" /></label>
          </div>
          {yes && (
            <div className="field">
              <span className="caps"><Editable path="rsvp.guestLabel" /></span>
              <div className="choice nums" role="radiogroup" aria-label={rsvp.guestLabel}>
                {rsvp.guestOptions.map((o, i) => (
                  <label key={i} className={plus === i ? 'on' : ''}><input type="radio" name="p" checked={plus === i} onChange={() => setPlus(i)} />{o}</label>
                ))}
              </div>
            </div>
          )}
          <label className="field">
            <span className="caps"><Editable path="rsvp.wishLabel" /></span>
            <textarea name="w" rows="2" />
          </label>
          <RsvpExtra />
          <button className="btn send" type="submit"><Editable path="rsvp.button" /></button>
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
      <Rule />
      <div className="wish-in r" style={{ '--i': 2 }}>
        <WishForm btnClass="btn" bodyClass="body" />
      </div>
    </Block>
  )
}

// The end: the forest clears again and the couple walks on beneath the
// last words.
export function Closing() {
  return (
    <Block className="closing">
      <p className="end-line r"><Editable path="closing.line" /></p>
      <p className="sign r" style={{ '--i': 1 }}><Editable path="closing.sign" /></p>
      <Names className="names-end" i={2} />
    </Block>
  )
}
