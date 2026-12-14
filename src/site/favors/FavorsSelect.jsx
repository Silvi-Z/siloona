import { useEffect, useId, useRef, useState } from 'react'
import { useLang, useText } from '../i18n'
import { formatPrice } from '../pricing'

const TEXT = {
  hy: { placeholder: 'Ընտրեք ապրանքը', search: 'Որոնել ապրանք', none: 'Չգտնվեց', done: 'Պատրաստ է' },
  ru: { placeholder: 'Выберите товар', search: 'Найти товар', none: 'Ничего не найдено', done: 'Готово' },
  en: { placeholder: 'Choose an item', search: 'Find an item', none: 'Nothing found', done: 'Done' },
}

// With more items than this, the list gets a search field.
const SEARCH_FROM = 7

// The favors request's «Ապրանք»: a select that takes several items. Closed,
// it shows what is chosen («Մոմ «Երիցուկ» +2»); open, a list of the items
// with ticks (and a search field once the list is long). The list opens in
// the flow of the form, not over it, so it is never cut off by the
// dialog's scrolling body on a phone.
export default function FavorsSelect({ favors, value, onChange, labelId }) {
  const { lang } = useLang()
  const t = useText(TEXT)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const listId = useId()
  const wrap = useRef(null)
  const btn = useRef(null)
  const name = (x) => x.name[lang] || x.name.hy

  // a tap outside closes it
  useEffect(() => {
    if (!open) return undefined
    const away = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', away)
    document.addEventListener('touchstart', away)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('touchstart', away) }
  }, [open])

  const chosen = favors.filter((x) => value.includes(x.id))
  const shown = chosen.length === 0 ? t.placeholder
    : chosen.length === 1 ? name(chosen[0])
      : `${name(chosen[0])} +${chosen.length - 1}`
  const needle = q.trim().toLocaleLowerCase()
  const list = needle ? favors.filter((x) => name(x).toLocaleLowerCase().includes(needle)) : favors
  const toggle = (id) => onChange(value.includes(id) ? value.filter((i) => i !== id) : [...value, id])
  const close = () => { setOpen(false); setQ(''); btn.current?.focus() }

  return (
    <div
      className={`fv-select${open ? ' open' : ''}`} ref={wrap}
      // Esc closes the list first, not the whole dialog
      onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }}
    >
      <button
        ref={btn} type="button" className={`fv-select-btn${chosen.length ? '' : ' empty'}`}
        aria-expanded={open} aria-controls={listId} aria-labelledby={`${labelId} ${listId}-v`}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span id={`${listId}-v`}>{shown}</span>
        {chosen.length > 1 && <span className="fv-count" aria-hidden="true">{chosen.length}</span>}
        <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </button>
      {open && (
        <div className="fv-panel">
          {favors.length >= SEARCH_FROM && (
            <input
              type="search" className="fv-search" placeholder={t.search} aria-label={t.search} value={q}
              onChange={(e) => setQ(e.target.value)} autoFocus
            />
          )}
          <ul id={listId} role="group" aria-labelledby={labelId}>
            {list.map((x) => {
              const on = value.includes(x.id)
              return (
                <li key={x.id}>
                  <label className={on ? 'on' : ''}>
                    <input type="checkbox" checked={on} onChange={() => toggle(x.id)} />
                    <span className="fv-tick" aria-hidden="true" />
                    {x.image && <img src={x.image} alt="" loading="lazy" />}
                    <span className="fv-name">{name(x)}</span>
                    {x.price != null && <span className="fv-price">{formatPrice(x.price, lang)}</span>}
                  </label>
                </li>
              )
            })}
            {list.length === 0 && <li className="fv-none">{t.none}</li>}
          </ul>
          <button type="button" className="fv-done" onClick={close}>{t.done}</button>
        </div>
      )}
    </div>
  )
}
