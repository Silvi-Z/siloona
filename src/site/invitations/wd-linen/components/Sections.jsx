import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

// Something that gets `.in` once it scrolls into view: its `.r` children
// reveal from that (staggered by --i) and a window opens.
function useSeen() {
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
  return [ref, seen]
}

function Block({ className = '', label, children }) {
  const [ref, seen] = useSeen()
  return (
    <section ref={ref} className={`blk paper ${className}${seen ? ' in' : ''}`} aria-label={label}>
      {children}
    </section>
  )
}

// A window cut into the paper: the photo under the page shows through it.
// `arch` and `circle` are holes in a paper band; `strip` is a gap the
// width of the page.
const SHAPES = {
  arch: 'M0 140V50A50 50 0 0 1 100 50V140Z',
  circle: 'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z',
}
export function Win({ shape = 'arch', className = '', children }) {
  const [ref, seen] = useSeen()
  const d = SHAPES[shape]
  return (
    <div ref={ref} className={`win win-${shape}${d ? ' paper' : ''} ${className}${seen ? ' in' : ''}`} aria-hidden={children ? undefined : 'true'}>
      {d && (
        <svg className="win-line" viewBox={shape === 'arch' ? '0 0 100 140' : '0 0 100 100'} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d={d} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      {children}
    </div>
  )
}

// The section's number on a hairline, then its title in tall narrow
// letters. The number is the section's place among those shown, so a
// hidden section leaves no gap (CSS counters stop at the column, which is
// a size container).
function Head({ path, children, i = 0 }) {
  useInvitationContent() // re-count when sections are hidden or shown
  const ref = useRef(null)
  const [n, setN] = useState('')
  useLayoutEffect(() => {
    const all = [...document.querySelectorAll('.wle .no')]
    setN(String(all.indexOf(ref.current) + 1).padStart(2, '0'))
  })
  return (
    <>
      <p ref={ref} className="no r" style={{ '--i': i }} aria-hidden="true">{n}</p>
      <h2 className="hd r" style={{ '--i': i + 1 }}>{children || <Editable path={path} />}</h2>
    </>
  )
}

// The photo under the page, held still while the paper and its windows
// move over it; it eases closer as the page goes on (--p, 0…1).
export function Backdrop() {
  const { data } = useInvitationContent()
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const end = document.documentElement.scrollHeight - window.innerHeight
      el.style.setProperty('--p', end > 0 ? (window.scrollY / end).toFixed(4) : '0')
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
      {data.photo && <img src={data.photo} alt="" decoding="async" />}
    </div>
  )
}

// The cover: a small line, the names around a tall arch cut into the
// paper (the joined hands inside it), the date and the city under it.
export function Cover() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  return (
    <section className="cover in" aria-label="Հրավեր">
      {/* The photo shows from the backdrop; this only gives the editor its button. */}
      <EditablePhoto path="photo" className="cover-ph" imgClassName="cover-src" loading="eager">
        <div className="c-top paper">
          <p className="caps r"><Editable path="cover.kicker" /></p>
          <p className="caps r" style={{ '--i': 1 }}>{d.year}</p>
        </div>
        <div className="c-stage">
          <Win shape="arch" className="c-arch" />
          <h1 className="c-names">
            <span className="n1 r" style={{ '--i': 1 }}><Editable path="couple.first" /></span>
            <i className="amp r" style={{ '--i': 2 }}>&amp;</i>
            <span className="n2 r" style={{ '--i': 3 }}><Editable path="couple.second" /></span>
          </h1>
        </div>
        <div className="c-date paper">
          {editing ? (
            <div className="r"><Editable path="eventDate" type="date" /></div>
          ) : (
            <p className="c-day r" style={{ '--i': 4 }}>
              <b>{d.numbers[0]}.{d.numbers[1]}</b>
              <span>{d.weekday}, {d.time}</span>
            </p>
          )}
          <p className="c-city r" style={{ '--i': 5 }}><Editable path="cover.line" /></p>
        </div>
      </EditablePhoto>
    </section>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
      <Section id="greeting">
        <Head><GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting></Head>
      </Section>
      <Section id="message"><p className="body lead r" style={{ '--i': 2 }}><Editable path="message" /></p></Section>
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

// The day: the date large on the left, the month, weekday and hour beside
// it, the countdown under a hairline, the calendar link.
export function DateBlock() {
  const { data, editing } = useInvitationContent()
  const d = formatEventDate(data.eventDate)
  const cd = useCountdown(data.eventDate)
  const pad = (n) => String(n).padStart(2, '0')
  const place = data.places?.[1] || data.places?.[0] || {}
  return (
    <Block className="date">
      <Head path="dateTitle" />
      {editing ? (
        <div className="r" style={{ '--i': 2 }}><Editable path="eventDate" type="date" /></div>
      ) : (
        <div className="big r" style={{ '--i': 2 }}>
          <b>{d.day}</b>
          <span className="b-side">
            <span>{d.month}</span>
            <span>{d.year}</span>
            <span className="b-wd">{d.weekday} · {d.time}</span>
          </span>
        </div>
      )}
      {cd && (
        <div className="cd r" style={{ '--i': 3 }}>
          <p className="caps"><Editable path="countdownTitle" /></p>
          <div className="cells" role="timer" aria-live="off">
            <span><b>{cd.d}</b>օր</span>
            <span><b>{pad(cd.h)}</b>ժամ</span>
            <span><b>{pad(cd.m)}</b>րոպե</span>
            <span><b>{pad(cd.s)}</b>վայրկյան</span>
          </div>
        </div>
      )}
      <AddToCalendar slug="wd-linen" event={{ location: [place?.name, place?.address].filter(Boolean).join(', ') }} className="link r" style={{ '--i': 4 }}>
        <Editable path="calendarButton" /> <span aria-hidden="true">→</span>
      </AddToCalendar>
    </Block>
  )
}

// The day as a ruled list: the moment's drawing (the shared illustrations,
// picked from its label), the hour, the words.
export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  return (
    <Block className="program">
      <Head path="scheduleTitle" />
      <ol className="tl">
        {data.schedule.map((s, i) => (
          <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 2 }}>
            <ScheduleIllustration path={`schedule.${i}.art`} label={s.label} i={i} size={40} className="ill" />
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
      <div className="places">
        {data.places.map((p, i) => (
          <div className="place r" key={i} style={{ '--i': i + 2 }}>
            <Illustration name={pickIllustration(`${p.label} ${p.name}`, i ? 3 : 0)} size={54} className="ill" />
            <div>
              <p className="caps"><Editable path={`places.${i}.label`} /> · <Editable path={`places.${i}.time`} /></p>
              <p className="pname"><Editable path={`places.${i}.name`} /></p>
              <p className="paddr"><Editable path={`places.${i}.address`} /></p>
              <a className="link" href={editing ? undefined : mapUrl(p.address || p.name)} target="_blank" rel="noopener noreferrer">
                <Editable path="mapButton" /> <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </Block>
  )
}

// The palette as tall strips of cloth, each named underneath.
export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const { colors, colorNames = [] } = data.dressCode
  return (
    <Block className="dress">
      <Head path="dressCode.title" />
      <p className="body r" style={{ '--i': 2 }}><Editable path="dressCode.intro" /></p>
      <div className="sw r" style={{ '--i': 3 }}>
        {colors.map((c, i) => (
          editing ? (
            <input key={i} type="color" className="sw-edit" value={c} aria-label={`Գույն ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
          ) : (
            <span key={i} className="sw-i" style={{ '--c': c, '--k': i }}>
              <i />
              {colorNames[i] && <small>{colorNames[i]}</small>}
            </span>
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
      <Head>{f.t.title}</Head>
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
      <SeatDialog finder={f} className="sd-seat wle-seat">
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
      <p className="body r" style={{ '--i': 2 }}><Editable path="rsvp.intro" /></p>
      {thanks ? (
        <p className="thanks" role="status">{thanks}</p>
      ) : (
        <form className="form r" style={{ '--i': 3 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="caps"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" name="n" autoComplete="name" defaultValue={guestName || ''} required
              aria-invalid={err || undefined} aria-describedby={err ? 'wle-err' : undefined}
              onInput={() => err && setErr(false)}
            />
            {err && <span id="wle-err" className="err">{rsvp.nameError}</span>}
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
      <Head>{t.title}</Head>
      <div className="wish-in r" style={{ '--i': 2 }}>
        <WishForm btnClass="btn" bodyClass="body" />
      </div>
    </Block>
  )
}

// The end: the line, the arch once more, the names under it.
export function Closing() {
  return (
    <>
      <Block className="closing">
        <p className="end-line r"><Editable path="closing.line" /></p>
      </Block>
      <Win shape="arch" className="end-arch" />
      <Block className="closing-names">
        <p className="caps r"><Editable path="closing.sign" /></p>
        <p className="end-names r" style={{ '--i': 1 }}>
          <Editable path="couple.first" /> <i className="amp">&amp;</i> <Editable path="couple.second" />
        </p>
      </Block>
    </>
  )
}
