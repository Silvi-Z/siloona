import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { INVITATION_PREVIEWS } from '../invitationRegistry'
import { InvitationEditProvider, InvitationContentProvider, useInvitationContent } from '../invitations/shared/EditableContext'
import { detailFields, syncNames, applyDetails } from '../invitationDetails'
import EditBar from '../invitations/shared/EditBar'
import { WEB_DESIGNS, CARD_DESIGNS } from '../designCatalog'
import { floatingBtnStyle, floatingTopLeft } from '../invitations/shared/chromeStyles'
import { LANG_LABELS, LANG_NAMES, rememberLang, stripLang, useLang, useText, withLang } from '../i18n'
import { defaultsFor, invitationLang, invitationLangs } from '../invitationDefaults'

const TEXT = {
  hy: { notFound: 'Հրավիրատոմսը չի գտնվել։', backToCatalog: '← Վերադառնալ հավաքածուին', backLabel: 'Վերադառնալ հավաքածուին', back: '← Հավաքածու' },
  ru: { notFound: 'Приглашение не найдено.', backToCatalog: '← Вернуться в коллекцию', backLabel: 'Вернуться в коллекцию', back: '← Коллекция' },
  en: { notFound: 'Invitation not found.', backToCatalog: '← Back to the collection', backLabel: 'Back to the collection', back: '← Collection' },
}

const backBtnStyle = { ...floatingTopLeft, ...floatingBtnStyle }
// bottom-left: the top corners already hold «back» and the edit bar
const langBarStyle = { ...floatingBtnStyle, position: 'fixed', bottom: 16, left: 16, zIndex: 200, padding: '2px 6px', gap: 0 }
const langLinkStyle = { color: 'inherit', textDecoration: 'none', padding: '7px 8px', opacity: 0.7 }
const langOnStyle = { ...langLinkStyle, opacity: 1, textDecoration: 'underline', textUnderlineOffset: 4 }
const LANG_GROUP = { hy: 'Հրավերի լեզուն', ru: 'Язык приглашения', en: 'Invitation language' }

// The invitation's language, when the design has more than one: the same
// preview under /, /ru or /en (the page's chrome follows along).
function InvitationLangSwitch({ slug, current }) {
  const { pathname, search } = useLocation()
  const { lang } = useLang()
  const langs = invitationLangs(slug)
  if (langs.length < 2) return null
  return (
    <nav style={langBarStyle} aria-label={LANG_GROUP[lang]}>
      {langs.map((l) => (
        <Link
          key={l} to={withLang(l, stripLang(pathname) + search)} lang={l} hrefLang={l}
          aria-label={LANG_NAMES[l]} aria-current={l === current ? 'true' : undefined}
          style={l === current ? langOnStyle : langLinkStyle} onClick={() => rememberLang(l)}
        >
          {LANG_LABELS[l]}
        </Link>
      ))}
    </nav>
  )
}

const noop = () => {}

// «Գույնը»: a design with a few colour sets (registry `palettes`) lets
// the visitor pick one right on the preview. It is kept
// with their other edits (data.palette), so the order carries it.
const PALETTE_WORD = { hy: 'Գույնը', ru: 'Цвет', en: 'Colour' }
const paletteBarStyle = { ...floatingBtnStyle, position: 'fixed', bottom: 16, right: 16, zIndex: 200, padding: '6px 10px', gap: 8, alignItems: 'center' }
function PaletteSwitch({ palettes }) {
  const { data, setField } = useInvitationContent()
  const { lang } = useLang()
  if (!palettes?.length) return null
  const current = data.palette || palettes[0].id
  return (
    <div role="radiogroup" aria-label={PALETTE_WORD[lang]} style={paletteBarStyle}>
      <span style={{ fontSize: 12, opacity: 0.8, marginRight: 2 }}>{PALETTE_WORD[lang]}</span>
      {palettes.map((p) => {
        const on = p.id === current
        const name = p.name[lang] || p.name.hy
        return (
          <button
            key={p.id} type="button" role="radio" aria-checked={on} aria-label={name} title={name}
            onClick={() => setField('palette', p.id)}
            style={{
              width: 22, height: 22, padding: 0, borderRadius: '50%', cursor: 'pointer', background: p.swatch,
              border: '2px solid #fff', boxShadow: on ? `0 0 0 2px ${p.swatch}` : '0 0 0 1px rgba(0,0,0,.18)',
              transform: on ? 'scale(1.08)' : 'none', transition: 'transform .2s, box-shadow .2s',
            }}
          />
        )
      })}
    </div>
  )
}

// The order form under the invitation (web designs only — cards order
// in the dialog, CardOrder). Not while editing; it mounts again afterwards, so it
// picks up the edits just made.
const OrderSection = lazy(() => import('../order/OrderSection'))

// A card's order: the same dialog as a web design's page (OrderModal), opened
// by the edit bar's «Պատվիրել» or an old /checkout link (?order=1&option=…).
const OrderModal = lazy(() => import('../order/OrderModal'))
function CardOrder({ design }) {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const [preset, setPreset] = useState(null)
  useEffect(() => {
    if (params.get('order') !== '1') return
    const o = params.get('option')
    setPreset(o === 'diy' || o === 'assisted' ? o : null)
    setOpen(true)
    const next = new URLSearchParams(params)
    next.delete('order'); next.delete('option')
    setParams(next, { replace: true })
  }, [params, setParams])
  if (!design || design.kind !== 'card' || !open) return null
  return <Suspense fallback={null}><OrderModal key={design.id} design={design} open initialOption={preset} onClose={() => setOpen(false)} /></Suspense>
}
function OrderBelow({ design }) {
  const { editing } = useInvitationContent()
  if (!design || design.kind !== 'web' || editing) return null
  return <Suspense fallback={null}><OrderSection design={design} /></Suspense>
}

// The editing wizard (EditWizard.jsx): opens by itself the first time a
// visitor starts editing a design they haven't changed yet, and again
// from the edit bar's «Քայլ առ քայլ».
const EditWizard = lazy(() => import('../editor/EditWizard'))
const wizardKey = (slug) => `siloona:wizard-done:${slug}`
const wizardDone = (slug) => { try { return !!localStorage.getItem(wizardKey(slug)) } catch { return false } }
const markWizardDone = (slug) => { try { localStorage.setItem(wizardKey(slug), '1') } catch { /* private mode */ } }

function WizardHost({ slug, open, setOpen }) {
  const { editing, dirty, data, replaceData } = useInvitationContent()
  useEffect(() => {
    if (editing && !dirty && !wizardDone(slug)) setOpen(true)
  }, [editing]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!open || !editing) return null
  const close = () => { markWizardDone(slug); setOpen(false) }
  return (
    <Suspense fallback={null}>
      <EditWizard
        slug={slug} data={data} fromContent={dirty}
        onSkip={close}
        onDone={(details) => { replaceData(applyDetails(slug, data, details)); close() }}
      />
    </Suspense>
  )
}

// The edit-mode tour (EditGuide.jsx), on every design: starts by itself the first time a visitor is in edit mode
// with the wizard behind them (finished, skipped, or not needed because
// they've already edited), and again from the edit bar's «?».
const EditGuide = lazy(() => import('../editor/EditGuide'))
const guideKey = (slug) => `siloona:guide-done:${slug}`
const guideDone = (slug) => { try { return !!localStorage.getItem(guideKey(slug)) } catch { return false } }
const markGuideDone = (slug) => { try { localStorage.setItem(guideKey(slug), '1') } catch { /* private mode */ } }

function GuideHost({ slug, hasWizard, wizardOpen, open, setOpen }) {
  const { editing, dirty } = useInvitationContent()
  // Same condition under which WizardHost would *not* open the wizard, so
  // the two never show at once and the tour follows the wizard.
  useEffect(() => {
    if (editing && !wizardOpen && !guideDone(slug) && (!hasWizard || dirty || wizardDone(slug))) setOpen(true)
  }, [editing, wizardOpen]) // eslint-disable-line react-hooks/exhaustive-deps
  const close = useCallback(() => { markGuideDone(slug); setOpen(false) }, [slug, setOpen])
  if (!open || !editing || wizardOpen) return null
  return <Suspense fallback={null}><EditGuide onClose={close} /></Suspense>
}

// `?embed` — the chrome-less mode the dashboard loads in an <iframe>: the
// «Իմ հրավերը» live preview, and the published/guest view. The design runs
// against its own window, scroll and viewport exactly as on a guest's phone.
// Same-origin postMessage only, both ways:
//   parent → embed  siloona:invitation-content {data, editing, guestName, rsvp}
//                     show this content. Text changes update in place;
//                     visibility/guest changes re-render the page fresh.
//                   siloona:invitation-mode {editing}   view ↔ edit in place
//                   siloona:invitation-focus {id, intro}
//                     scroll to + briefly highlight that section
//   embed → parent  siloona:invitation-edit {data}  a field edited in place
//                   siloona:rsvp {name, status, plus, note}  (if `rsvp`)
// Editing uses the same InvitationContentProvider + <Editable> stack as
// every other host; the parent owns persistence.
const FOCUS_CSS = '.sil-sec-focus{outline:2px solid rgba(74,6,17,.6);outline-offset:8px;border-radius:6px;transition:outline-color .6s}'
const hiddenKey = (data) => JSON.stringify(data?.hidden || {})

function EmbeddedInvitation({ slug, Invitation, defaultData }) {
  const embedded = window.parent !== window
  const [view, setView] = useState(embedded ? null : { data: defaultData, editing: false, guestName: null, rsvp: false, skipIntro: false, rev: 0 })
  // Freshest content, including in-place edits not yet echoed back by the parent.
  const latest = useRef(defaultData)

  useEffect(() => {
    if (!embedded) return
    const post = (msg) => window.parent.postMessage({ slug, ...msg }, location.origin)
    const focus = (id) => {
      const el = document.querySelector(`[data-sec="${id}"]`)?.firstElementChild
      if (!el) return
      // only this frame's own window: scrollIntoView would scroll the
      // dashboard page around the frame too, away from the fields just opened
      const r = el.getBoundingClientRect()
      window.scrollTo({ top: Math.max(0, window.scrollY + r.top - (window.innerHeight - r.height) / 2), behavior: 'smooth' })
      el.classList.add('sil-sec-focus')
      setTimeout(() => el.classList.remove('sil-sec-focus'), 1600)
    }
    const onMessage = (e) => {
      if (e.origin !== location.origin || e.source !== window.parent) return
      const m = e.data
      if (m?.slug !== slug) return
      if (m.type === 'siloona:invitation-content') {
        latest.current = m.data
        setView((prev) => {
          const base = { data: m.data, editing: !!m.editing, guestName: m.guestName || null, rsvp: !!m.rsvp }
          if (!prev) return { ...base, skipIntro: false, rev: 1 }
          // Text-only change: update in place (no flicker, keeps scroll).
          // A section appearing/disappearing re-renders fresh so its
          // scroll-reveal animation is set up — straight to the content.
          const fresh = hiddenKey(prev.data) !== hiddenKey(m.data) || prev.guestName !== base.guestName
          return fresh ? { ...base, skipIntro: true, rev: prev.rev + 1 } : { ...prev, ...base }
        })
      } else if (m.type === 'siloona:invitation-mode') {
        // Commit a field still being typed in (Editable saves on blur)
        // before re-rendering, so switching mode never drops an edit.
        document.activeElement?.blur?.()
        setView((prev) => prev && ({ ...prev, data: latest.current, editing: !!m.editing, skipIntro: true, rev: prev.rev + 1 }))
      } else if (m.type === 'siloona:invitation-focus') {
        // The intro (envelope/curtain) is only visible before opening.
        const wantIntro = !!m.intro
        setView((prev) => {
          if (!prev || prev.skipIntro === !wantIntro) return prev
          return { ...prev, data: latest.current, skipIntro: !wantIntro, rev: prev.rev + 1 }
        })
        if (!wantIntro) setTimeout(() => focus(m.id), 180)
      }
    }
    window.addEventListener('message', onMessage)
    post({ type: 'siloona:embed-ready' })
    return () => window.removeEventListener('message', onMessage)
  }, [embedded, slug])

  if (!view) return null
  const onSave = (next) => {
    latest.current = next
    window.parent.postMessage({ type: 'siloona:invitation-edit', slug, data: next }, location.origin)
  }
  const onRsvp = view.rsvp ? (answer) => window.parent.postMessage({ type: 'siloona:rsvp', slug, ...answer }, location.origin) : undefined
  return (
    <>
      <style>{FOCUS_CSS}</style>
      <InvitationContentProvider
        key={view.rev}
        live
        defaultData={view.data}
        onSave={embedded ? onSave : undefined}
        editing={view.editing}
        setEditing={noop}
        guestName={view.guestName}
        onRsvp={onRsvp}
        skipIntro={view.skipIntro}
      >
        <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><Invitation /></Suspense>
      </InvitationContentProvider>
    </>
  )
}

// Rendered outside <SiteLayout/> (see App.jsx) so it carries no site
// header/footer — the invitation occupies the entire page, exactly as
// the source demo does. The floating "back" control is this route's own
// minimal navigation, not part of the invitation itself.
export default function InvitationPreview() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const { to } = useLang()
  const t = useText(TEXT)
  const entry = INVITATION_PREVIEWS[slug]

  if (!entry) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: '-apple-system,"Segoe UI",Roboto,sans-serif', textAlign: 'center', gap: 16 }}>
        <div>
          <p style={{ marginBottom: 12 }}>{t.notFound}</p>
          <Link to={to('/invitations')}>{t.backToCatalog}</Link>
        </div>
      </div>
    )
  }

  const Invitation = entry.component
  // The catalog design this page belongs to, if it's on sale.
  const orderable = [...WEB_DESIGNS, ...CARD_DESIGNS].find((d) => d.previewSlug === slug && d.available !== false)
  return searchParams.has('embed')
    ? <EmbeddedInvitation slug={slug} Invitation={Invitation} defaultData={entry.defaultData} />
    : <EditablePreview slug={slug} entry={entry} orderable={orderable} />
}

function EditablePreview({ slug, entry, orderable }) {
  const Invitation = entry.component
  const { lang, to } = useLang()
  // The page's language if the design has it, else Armenian.
  const inv = invitationLang(slug, lang)
  const t = useText(TEXT)
  const [wizardOpen, setWizardOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  // A renamed person carries into the sentences built from their name.
  const transform = useCallback((prev, next) => syncNames(slug, prev, next), [slug])
  const hasWizard = !!detailFields(slug)
  return (
    // keyed by language: another language is another set of content and edits
    <InvitationEditProvider key={inv} slug={slug} lang={inv} defaultData={defaultsFor(slug, inv)} transform={transform}>
      <Link to={to('/invitations')} style={backBtnStyle} aria-label={t.backLabel}>{t.back}</Link>
      <InvitationLangSwitch slug={slug} current={inv} />
      <EditBar
        orderTo={orderable ? to(orderable.kind === 'card' && orderable.previewRoute ? `${orderable.previewRoute}?order=1` : `/checkout/${orderable.id}`) : null}
        onWizard={hasWizard ? () => setWizardOpen(true) : undefined}
        onGuide={() => setGuideOpen(true)}
      />
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><Invitation /></Suspense>
      <PaletteSwitch palettes={entry.palettes} />
      <OrderBelow design={orderable} />
      <CardOrder design={orderable} />
      {hasWizard && <WizardHost slug={slug} open={wizardOpen} setOpen={setWizardOpen} />}
      <GuideHost slug={slug} hasWizard={hasWizard} wizardOpen={hasWizard && wizardOpen} open={guideOpen} setOpen={setGuideOpen} />
    </InvitationEditProvider>
  )
}
