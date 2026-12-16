import { PALETTES } from '../lib/palettes'

// The plush: wine-red faux fur drawn with SVG filters (no image), for the
// envelope and the band behind the place and dress code.
//
// The fur filter: the shape's outline is roughened a little, softened, and
// cut again through fine noise, so its edge turns into loose hairs; fine
// streaky noise gives the pile, and large soft noise the light and shade
// of brushed plush.

// Rendered once per invitation; the envelope parts and the band refer to
// these ids. `palette`: the fur's colours (lib/palettes.js).
export function FurDefs({ palette = PALETTES[0] }) {
  const p = palette
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="bdp-fur" x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="2" result="lump" />
          <feDisplacementMap in="SourceGraphic" in2="lump" scale="12" xChannelSelector="R" yChannelSelector="G" result="src" />
          <feGaussianBlur in="src" stdDeviation="6" result="cb" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="hair" />
          <feComposite in="cb" in2="hair" operator="arithmetic" k1="0" k2="2.6" k3="1" k4="-1.55" result="mask" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55 0.14" numOctaves="3" seed="7" result="fib" />
          <feColorMatrix in="fib" type="saturate" values="0" result="fibg" />
          <feBlend in="fibg" in2="cb" mode="soft-light" result="t1" />
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4" result="blot" />
          <feColorMatrix in="blot" type="saturate" values="0" result="blotg" />
          <feComponentTransfer in="blotg" result="blotc">
            <feFuncR type="linear" slope="1.8" intercept="-.4" />
            <feFuncG type="linear" slope="1.8" intercept="-.4" />
            <feFuncB type="linear" slope="1.8" intercept="-.4" />
          </feComponentTransfer>
          <feBlend in="blotc" in2="t1" mode="soft-light" result="t2" />
          <feComposite in="t2" in2="mask" operator="in" />
        </filter>
        {/* the flap's fur: the same pile with a shorter, denser edge, so
            the flap lies on the pocket as one piece instead of a cut-out */}
        <filter id="bdp-fur-flap" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="2" result="lump" />
          <feDisplacementMap in="SourceGraphic" in2="lump" scale="4" xChannelSelector="R" yChannelSelector="G" result="src" />
          <feGaussianBlur in="src" stdDeviation="2.2" result="cb" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="hair" />
          <feComposite in="cb" in2="hair" operator="arithmetic" k1="0" k2="2.4" k3=".6" k4="-.9" result="mask" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55 0.14" numOctaves="3" seed="7" result="fib" />
          <feColorMatrix in="fib" type="saturate" values="0" result="fibg" />
          <feBlend in="fibg" in2="cb" mode="soft-light" result="t1" />
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4" result="blot" />
          <feColorMatrix in="blot" type="saturate" values="0" result="blotg" />
          <feComponentTransfer in="blotg" result="blotc">
            <feFuncR type="linear" slope="1.8" intercept="-.4" />
            <feFuncG type="linear" slope="1.8" intercept="-.4" />
            <feFuncB type="linear" slope="1.8" intercept="-.4" />
          </feComponentTransfer>
          <feBlend in="blotc" in2="t1" mode="soft-light" result="t2" />
          <feComposite in="t2" in2="mask" operator="in" />
        </filter>
        <radialGradient id="bdp-gseal" cx=".4" cy=".35" r=".75">
          <stop offset="0" stopColor="#FBF7EF" /><stop offset="1" stopColor="#E9DFCF" />
        </radialGradient>
        <linearGradient id="bdp-gb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.back[0]} /><stop offset="1" stopColor={p.back[1]} />
        </linearGradient>
        <radialGradient id="bdp-gp" cx=".35" cy=".35" r=".9">
          <stop offset="0" stopColor={p.pocket[0]} /><stop offset=".6" stopColor={p.pocket[1]} /><stop offset="1" stopColor={p.pocket[2]} />
        </radialGradient>
        <radialGradient id="bdp-gf" cx=".45" cy=".3" r=".9">
          <stop offset="0" stopColor={p.flap[0]} /><stop offset=".65" stopColor={p.flap[1]} /><stop offset="1" stopColor={p.flap[2]} />
        </radialGradient>
        <linearGradient id="bdp-gband" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.band[0]} /><stop offset=".5" stopColor={p.band[1]} /><stop offset="1" stopColor={p.band[2]} />
        </linearGradient>
      </defs>
    </svg>
  )
}

// The envelope, 540 × 400 units. Back to front: the back, the card (any
// children), the front pocket with its V and its creases, and the flap,
// which folds back behind the card when `.open`. The flap follows the
// back's rounded top corners and comes down the sides to where the pocket
// starts, so no strip of the back shows between them. `seal` (the age)
// sits on the flap's tip as a round cream seal and opens with it.
export function Envelope({ className = '', children, seal }) {
  return (
    <div className={`env ${className}`}>
      <svg className="e-back" viewBox="0 0 540 400" aria-hidden="true">
        <g filter="url(#bdp-fur)"><rect width="540" height="400" rx="40" fill="url(#bdp-gb)" /></g>
      </svg>
      {children && <div className="e-card">{children}</div>}
      <svg className="e-pocket" viewBox="0 0 540 400" aria-hidden="true">
        <g filter="url(#bdp-fur)"><path d="M0 40 L270 250 L540 40 L540 360 Q540 400 500 400 L40 400 Q0 400 0 360Z" fill="url(#bdp-gp)" /></g>
        <path className="crease" d="M20 390 L250 255 M520 390 L290 255" />
      </svg>
      <svg className="e-flap" viewBox="0 0 540 400" aria-hidden="true">
        <g filter="url(#bdp-fur-flap)"><path d="M40 0 L500 0 Q540 0 540 40 L540 46 L300 250 Q270 276 240 250 L0 46 L0 40 Q0 0 40 0 Z" fill="url(#bdp-gf)" /></g>
        {seal != null && String(seal).trim() !== '' && (
          <g className="seal">
            <circle cx="270" cy="252" r="40" fill="var(--deep)" opacity=".22" transform="translate(0 4)" style={{ filter: 'blur(3px)' }} />
            <circle cx="270" cy="252" r="40" fill="url(#bdp-gseal)" />
            <circle cx="270" cy="252" r="33" fill="none" stroke="var(--wine)" strokeOpacity=".45" strokeWidth="1.2" />
            <text x="270" y="252" textAnchor="middle" dominantBaseline="central" className="seal-n">{seal}</text>
          </g>
        )}
      </svg>
    </div>
  )
}

// A band of the same plush behind a section or a button (its edges are
// fur too).
export function PlushBand({ className = 'band-bg' }) {
  return (
    <svg className={className} aria-hidden="true">
      <g filter="url(#bdp-fur)"><rect width="100%" height="100%" fill="url(#bdp-gband)" /></g>
    </svg>
  )
}
