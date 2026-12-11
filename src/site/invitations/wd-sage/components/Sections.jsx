import { useEffect, useRef, useState } from 'react'
import Editable from '../../shared/Editable'
import EditablePhoto from '../../shared/EditablePhoto'
import { RowAdd, RowRemove } from '../../shared/ListEdit'
import GuestGreeting, { fillName } from '../../shared/GuestGreeting'
import Section, { useSectionHidden } from '../../shared/Section'
import { useInvitationContent } from '../../shared/EditableContext'
import { pick, useInvLang } from '../../shared/invLang'
import { formatEventDate } from '../lib/date'
import AddToCalendar from '../../shared/AddToCalendar'
import { SeatDialog, SeatForm, useSeatFinder } from '../../shared/Seating'
import { LiveStep, useLiveSchedule } from '../../shared/LiveSchedule'
import RsvpExtra from '../../shared/RsvpExtra'
import WishForm, { useWishBook, useWishWords } from '../../shared/WishForm'

// The design's own fixed words, in the invitation's language.
const WORDS = {
  hy: { invitation: 'Հրավեր', answer: 'Ձեր պատասխանը', color: 'Գույն', newItem: 'Նոր կետ', calendar: 'Ավելացնել օրացույցում', suit: 'Կոստյում', dress: 'Զգեստ' },
  ru: { invitation: 'Приглашение', answer: 'Ваш ответ', color: 'Цвет', newItem: 'Новый пункт', calendar: 'Добавить в календарь', suit: 'Костюм', dress: 'Платье' },
  en: { invitation: 'Invitation', answer: 'Your answer', color: 'Colour', newItem: 'New item', calendar: 'Add to calendar', suit: 'Suit', dress: 'Dress' },
}
const useWords = () => pick(WORDS, useInvLang())

// Countdown units; Russian and English take the plural form the number needs.
const ruForm = (n, [one, few, many]) => {
  const t = n % 10, h = n % 100
  if (t === 1 && h !== 11) return one
  if (t >= 2 && t <= 4 && (h < 12 || h > 14)) return few
  return many
}
const UNITS = {
  hy: { label: 'Մինչև մեր օրը', unit: (k) => ({ d: 'օր', h: 'ժամ', m: 'րոպե', s: 'վայրկյան' }[k]) },
  ru: {
    label: 'До нашего дня',
    unit: (k, n) => ruForm(n, { d: ['день', 'дня', 'дней'], h: ['час', 'часа', 'часов'], m: ['минута', 'минуты', 'минут'], s: ['секунда', 'секунды', 'секунд'] }[k]),
  },
  en: { label: 'Until our day', unit: (k, n) => ({ d: 'day', h: 'hour', m: 'minute', s: 'second' }[k] + (n === 1 ? '' : 's')) },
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

// The frosted countdown strip at the foot of the cover (gone once the day has come).
function Countdown() {
  const { data } = useInvitationContent()
  const u = pick(UNITS, useInvLang())
  const cd = useCountdown(data.eventDate)
  if (!cd) return null
  const pad = (n) => String(n).padStart(2, '0')
  return (
    <div className="cd r" style={{ '--i': 2 }} role="timer" aria-label={u.label}>
      {['d', 'h', 'm', 's'].map((k) => (
        <span key={k} className="cd-u">
          <b>{k === 'd' ? cd[k] : pad(cd[k])}</b>
          <small>{u.unit(k, cd[k])}</small>
        </span>
      ))}
    </div>
  )
}

// A page section that gets `.in` once it scrolls into view; its `.r`
// children reveal from that, staggered by --i.
function Block({ className = '', id, label, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect() }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <section ref={ref} id={id} className={`blk ${className}`} aria-label={label}>{children}</section>
}

// The pen loop that rises over a heading's calligraphic capital.
function Swash() {
  return (
    <svg className="swash" viewBox="0 0 60 70" aria-hidden="true" focusable="false">
      <path d="M10 66 C 6 44, 14 14, 34 6 C 50 0, 58 12, 50 22 C 42 32, 26 28, 30 16 C 33 8, 44 6, 52 10" />
    </svg>
  )
}

// A heading whose first letter is a calligraphic capital (CSS
// ::first-letter, so it follows whatever the couple types).
function Heading({ path, children, i = 0, as: Tag = 'h2' }) {
  return (
    <Tag className="hd r" style={{ '--i': i }}>
      <span className="hd-in"><Swash />{children || <Editable path={path} />}</span>
    </Tag>
  )
}

// Cover: the couple's photo, full height, «Save the Date» and the names on it.
export function Cover() {
  const w = useWords()
  return (
    <Block className="cover in" label={w.invitation}>
      <EditablePhoto path="cover.photo" className="cv-ph" imgClassName="cv-img" loading="eager">
        <div className="cv-txt">
          <p className="cv-title r"><Editable path="cover.title" /></p>
          <h1 className="cv-names r" style={{ '--i': 1 }}>
            <Editable path="couple.first" /> <span className="amp">&amp;</span> <Editable path="couple.second" />
          </h1>
        </div>
        <Countdown />
      </EditablePhoto>
    </Block>
  )
}

export function Welcome() {
  const isHidden = useSectionHidden()
  if (isHidden('greeting') && isHidden('message')) return null
  return (
    <Block className="welcome">
      <Section id="greeting">
        <Heading>
          <GuestGreeting personalPath="greeting.personal"><Editable path="greeting.general" /></GuestGreeting>
        </Heading>
      </Section>
      <Section id="message"><p className="body r" style={{ '--i': 1 }}><Editable path="message" /></p></Section>
    </Block>
  )
}

// A baroque corner for the calendar (mirrored for the other one).
function Corner({ className }) {
  return (
    <svg className={`cc ${className}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path pathLength="1" strokeWidth="2.4" d="M4 4 H 58 M60 4 V 60" />
        <path pathLength="1" strokeWidth="1.6" d="M10 10 C 22 8, 34 12, 40 20 C 46 28, 56 30, 54 42 M14 4 C 16 12, 24 16, 32 14 M60 30 C 52 32, 48 40, 50 48" />
        <path pathLength="1" strokeWidth="1.4" d="M40 20 C 36 14, 28 18, 32 24 C 35 28, 40 24 38 22 M54 42 C 58 48, 52 56, 46 52 C 42 49, 46 44, 49 46" />
        <path pathLength="1" strokeWidth="1.2" d="M22 10 C 20 18, 28 22, 30 16 M60 18 C 52 18, 50 26, 56 28" />
      </g>
      <circle cx="58" cy="6" r="3.4" fill="currentColor" />
    </svg>
  )
}

const HEART = 'M16 28 C 6 20, 1 14, 1 8.5 C 1 4.4, 4.2 1.5, 8 1.5 C 11.3 1.5, 14 3.6, 16 6.4 C 18 3.6, 20.7 1.5, 24 1.5 C 27.8 1.5, 31 4.4, 31 8.5 C 31 14, 26 20, 16 28 Z'

// The month with a sage heart on the day, between two ornate corners.
export function Calendar() {
  const { data, editing } = useInvitationContent()
  const lang = useInvLang()
  const w = useWords()
  const d = formatEventDate(data.eventDate, lang)
  return (
    <Block className="calendar">
      <div className="cal r">
        <Corner className="tr" /><Corner className="bl" />
        <Heading as="h3">{d.month}</Heading>
        {editing && <p className="edit-when"><Editable path="eventDate" type="date" /></p>}
        <div className="cal-g" role="grid" aria-label={`${d.month} ${d.year}`}>
          {d.weekHeads.map((x) => <span key={x} className="cal-wd">{x}</span>)}
          {d.cells.map((n, i) => (
            <span key={i} className={n === d.day ? 'cal-day on' : 'cal-day'} style={{ '--d': i }} aria-current={n === d.day ? 'date' : undefined}>
              {n === d.day && <svg viewBox="0 0 32 30" aria-hidden="true" focusable="false"><path d={HEART} /></svg>}
              <b>{n || ''}</b>
            </span>
          ))}
        </div>
      </div>
      <AddToCalendar slug="wd-sage" event={{ location: [data.venue.name, data.venue.address].filter(Boolean).join(', ') }} className="link r" style={{ '--i': 1 }}>
        {w.calendar}
      </AddToCalendar>
    </Block>
  )
}

// A bronze bulldog clip holding the programme card.
function Clip() {
  return (
    <svg className="clip" viewBox="0 0 80 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="wsg-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#6d5634" /><stop offset=".35" stopColor="#c9ad78" /><stop offset=".55" stopColor="#efdcae" /><stop offset=".8" stopColor="#9c7f4c" /><stop offset="1" stopColor="#5d4828" />
        </linearGradient>
      </defs>
      <path d="M28 30 C 22 8, 30 2, 40 2 C 50 2, 58 8, 52 30" fill="none" stroke="#7a6240" strokeWidth="3" />
      <path d="M30 30 C 25 12, 32 6, 40 6 C 48 6, 55 12, 50 30" fill="none" stroke="#d8c18d" strokeWidth="1.2" />
      <path d="M12 34 Q 40 24, 68 34 L 72 56 Q 40 52, 8 56 Z" fill="url(#wsg-brass)" />
      <path d="M10 54 Q 40 50, 70 54 L 72 60 Q 40 56, 8 60 Z" fill="#4e3d22" opacity=".85" />
      <path d="M16 38 Q 40 31, 64 38" fill="none" stroke="#fff4d4" strokeWidth="1" opacity=".7" />
    </svg>
  )
}

export function Program() {
  const { data } = useInvitationContent()
  const live = useLiveSchedule()
  const w = useWords()
  return (
    <Block className="program">
      <Heading path="scheduleTitle" />
      <div className="pcard r" style={{ '--i': 1 }}>
        <Clip />
        <ol className="tl">
          {data.schedule.map((_, i) => (
            <li key={i} className={live.cls(i, 'r')} style={{ '--i': i + 2 }}>
              <Editable as="time" path={`schedule.${i}.time`} />
              <Editable path={`schedule.${i}.label`} />
              <LiveStep live={live} i={i} />
              <RowRemove list="schedule" index={i} />
            </li>
          ))}
        </ol>
        <RowAdd list="schedule" text={w.newItem} />
      </div>
    </Block>
  )
}

// The two dress-code icons: a tuxedo front and a dress, each in a ring.
function Suit() {
  return (
    <svg viewBox="0 0 100 100" focusable="false">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <path d="M22 34 L 38 24 L 50 30 L 62 24 L 78 34 L 74 76 L 26 76 Z" fill="currentColor" />
      <path d="M38 25 L 50 31 L 62 25 L 53 72 L 47 72 Z" fill="#fbf7ee" />
      <path d="M38 25 L 47 46 L 41 50 L 44 56 L 34 30 Z M62 25 L 53 46 L 59 50 L 56 56 L 66 30 Z" fill="currentColor" />
      <path d="M50 32 L 41 27.5 L 41 37 Z M50 32 L 59 27.5 L 59 37 Z" fill="currentColor" />
      <circle cx="50" cy="32" r="2.4" fill="currentColor" />
      <circle cx="50" cy="48" r="2" fill="currentColor" /><circle cx="50" cy="58" r="2" fill="currentColor" />
    </svg>
  )
}
function Dress() {
  return (
    <svg viewBox="0 0 100 100" focusable="false">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <path d="M40 18 L 42 30 Q 37 36, 39 44 L 26 76 Q 50 82, 74 76 L 61 44 Q 63 36, 58 30 L 60 18 L 57 18 L 55 28 Q 50 31, 45 28 L 43 18 Z" fill="currentColor" />
    </svg>
  )
}

export function DressCode() {
  const { data, editing, setField } = useInvitationContent()
  const w = useWords()
  return (
    <Block className="dress">
      <Heading path="dressCode.title" />
      <p className="body r" style={{ '--i': 1 }}><Editable path="dressCode.text" /></p>
      <div className="icons r" style={{ '--i': 2 }}>
        <span role="img" aria-label={w.suit}><Suit /></span>
        <span role="img" aria-label={w.dress}><Dress /></span>
      </div>
      <div className="sw r" style={{ '--i': 3 }}>
        {data.dressCode.colors.map((c, i) => (
          editing ? (
            <input key={i} type="color" className="sw-edit" value={c} aria-label={`${w.color} ${i + 1}`} onChange={(e) => setField(`dressCode.colors.${i}`, e.target.value)} />
          ) : (
            <span key={i} className="sw-i" style={{ '--c': c, '--k': i }} />
          )
        ))}
      </div>
    </Block>
  )
}

// The bow with pen flourishes either side.
function Bow() {
  return (
    <svg className="bow r" style={{ '--i': 2 }} viewBox="0 0 200 30" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path pathLength="1" d="M84 15 C 66 15, 56 8, 44 10 C 34 12, 34 22, 42 21 C 48 20, 46 13, 40 15 M44 10 C 30 6, 16 16, 4 13" />
        <path pathLength="1" d="M116 15 C 134 15, 144 8, 156 10 C 166 12, 166 22, 158 21 C 152 20, 154 13, 160 15 M156 10 C 170 6, 184 16, 196 13" />
        <path pathLength="1" d="M96 15 C 88 6, 80 6, 80 15 C 80 24, 88 24, 96 15 Z M104 15 C 112 6, 120 6, 120 15 C 120 24, 112 24, 104 15 Z" />
        <path pathLength="1" d="M97 17 L 92 27 M103 17 L 108 27" />
        <rect x="96" y="12" width="8" height="6" rx="2" />
      </g>
    </svg>
  )
}

export function Details() {
  return (
    <Block className="details">
      <Heading path="details.title" />
      <p className="body r" style={{ '--i': 1 }}><Editable path="details.text" /></p>
      <Bow />
    </Block>
  )
}

const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`

// The venue: its words and the map button over a darkened photo.
export function Venue() {
  const { data, editing } = useInvitationContent()
  const { venue } = data
  return (
    <Block className="venue">
      <Heading path="venue.title" />
      <EditablePhoto path="venue.photo" className="v-ph r" imgClassName="v-img" style={{ '--i': 1 }}>
        <div className="v-txt">
          <p><Editable path="venue.lead" /> <Editable path="venue.name" /></p>
          <p className="v-addr"><Editable path="venue.address" /></p>
          <a className="v-btn" href={editing ? undefined : mapUrl(venue.address || venue.name)} target="_blank" rel="noopener noreferrer">
            <Editable path="venue.button" /> <span aria-hidden="true">⟶</span>
          </a>
        </div>
      </EditablePhoto>
    </Block>
  )
}

// ---------- «Ձեր սեղանը» (only on invitations with seating) ----------
export function Seating() {
  const f = useSeatFinder()
  if (!f.on) return null
  return (
    <Block className="seat" label={f.t.title}>
      <Heading>{f.t.title}</Heading>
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
      <SeatDialog finder={f} className="sd-seat wsg-seat">
        {(titleId) => <SeatForm finder={f} titleId={titleId} />}
      </SeatDialog>
    </Block>
  )
}

export function Rsvp() {
  const { data, editing, onRsvp, guestName } = useInvitationContent()
  const w = useWords()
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
    const note = f.w.value.trim()
    onRsvp?.({ name, status: yes ? 'confirmed' : 'declined', plus: yes ? plus : 0, note })
    setThanks(fillName(yes ? rsvp.thanksYes : rsvp.thanksNo, name.split(/\s+/)[0]))
  }

  return (
    <Block className="rsvp" id="wsg-rsvp">
      <Heading path="rsvp.title" />
      <p className="body r" style={{ '--i': 1 }}><Editable path="rsvp.intro" /></p>
      {thanks ? (
        <p className="thanks" role="status">{thanks}</p>
      ) : (
        <form className="form r" style={{ '--i': 2 }} noValidate onSubmit={submit}>
          <label className="field">
            <span className="lbl"><Editable path="rsvp.nameLabel" /></span>
            <input
              ref={nameRef} type="text" name="n" autoComplete="name" required defaultValue={guestName || ''}
              aria-invalid={err || undefined} aria-describedby={err ? 'wsg-err' : undefined}
              onInput={() => err && setErr(false)}
            />
            {err && <span id="wsg-err" className="err">{rsvp.nameError}</span>}
          </label>
          <div className="choice" role="radiogroup" aria-label={w.answer}>
            <label className={yes ? 'on' : ''}><input type="radio" name="a" checked={yes} onChange={() => setYes(true)} /><Editable path="rsvp.yes" /></label>
            <label className={!yes ? 'on' : ''}><input type="radio" name="a" checked={!yes} onChange={() => setYes(false)} /><Editable path="rsvp.no" /></label>
          </div>
          {yes && (
            <div className="field">
              <span className="lbl"><Editable path="rsvp.guestsLabel" /></span>
              <div className="choice nums" role="radiogroup" aria-label={rsvp.guestsLabel}>
                {rsvp.guestOptions.map((o, i) => (
                  <label key={i} className={plus === i ? 'on' : ''}><input type="radio" name="p" checked={plus === i} onChange={() => setPlus(i)} />{o}</label>
                ))}
              </div>
            </div>
          )}
          <label className="field">
            <span className="lbl"><Editable path="rsvp.wishLabel" /></span>
            <textarea name="w" rows="3" />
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
      <Heading>{t.title}</Heading>
      <div className="wish-in r" style={{ '--i': 2 }}>
        <WishForm btnClass="btn" bodyClass="body" />
      </div>
    </Block>
  )
}

export function Closing() {
  const { data } = useInvitationContent()
  return (
    <Block className="closing">
      <p className="cline r"><Editable path="closing.line" /></p>
      <p className="cnames r" style={{ '--i': 1 }}>{data.couple.first} <span className="amp">&amp;</span> {data.couple.second}</p>
    </Block>
  )
}
