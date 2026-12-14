// The plush: wine-red faux fur drawn with SVG filters (no image), for the
// envelope and the band behind the place and dress code.
//
// The fur filter: the shape's outline is roughened a little, softened, and
// cut again through fine noise, so its edge turns into loose hairs; fine
// streaky noise gives the pile, and large soft noise the light and shade
// of brushed plush.

// Rendered once per invitation; the envelope parts and the band refer to
// these ids.
export function FurDefs() {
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
        <linearGradient id="bdp-gb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5A0C16" /><stop offset="1" stopColor="#3A060D" />
        </linearGradient>
        <radialGradient id="bdp-gp" cx=".35" cy=".35" r=".9">
          <stop offset="0" stopColor="#8A1A2A" /><stop offset=".6" stopColor="#6C1120" /><stop offset="1" stopColor="#4A0912" />
        </radialGradient>
        <radialGradient id="bdp-gf" cx=".5" cy=".2" r=".9">
          <stop offset="0" stopColor="#7E1727" /><stop offset="1" stopColor="#530A15" />
        </radialGradient>
        <linearGradient id="bdp-gband" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#701425" /><stop offset=".5" stopColor="#5C0E1A" /><stop offset="1" stopColor="#470912" />
        </linearGradient>
      </defs>
    </svg>
  )
}

// The envelope, 540 × 400 units. Back to front: the back, the card (any
// children), the front pocket with its V and its creases, and the flap,
// which folds back behind the card when `.open`.
export function Envelope({ className = '', children }) {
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
        <g filter="url(#bdp-fur)"><path d="M-4 0 L544 0 L300 248 Q270 276 240 248 Z" fill="url(#bdp-gf)" /></g>
      </svg>
    </div>
  )
}

// A band of the same plush behind a section (its edges are fur too).
export function PlushBand() {
  return (
    <svg className="band-bg" aria-hidden="true">
      <g filter="url(#bdp-fur)"><rect width="100%" height="100%" fill="url(#bdp-gband)" /></g>
    </svg>
  )
}
