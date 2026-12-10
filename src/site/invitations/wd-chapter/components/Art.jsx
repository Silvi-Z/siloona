// The design's drawn pieces: the calla lily, torn sage paper and the fine
// ink lines. All SVG, so they scale cleanly and the customer's photos stay
// the only photographs.

// A small seeded random generator: the torn edges are irregular but
// exactly the same on every load (and in the catalog picture).
function rng(seed) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

// A torn edge from x=0 to x=400 around `y`: large slow waves plus fine
// fibre-like jitter, like paper ripped by hand.
function tornEdge(seed, y, amp, reverse = false) {
  const r = rng(seed)
  const pts = []
  const phase = r() * 6
  for (let x = 0; x <= 400; x += 2 + r() * 5) {
    const wave = Math.sin(x / 47 + phase) * amp * 0.55 + Math.sin(x / 13 + phase * 2) * amp * 0.18
    const fibre = (r() - 0.5) * amp * (r() < 0.12 ? 0.9 : 0.35)
    pts.push([x, y + wave + fibre])
  }
  pts.push([400, y + (r() - 0.5) * amp * 0.4])
  if (reverse) pts.reverse()
  return pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`)
}
const TOP = tornEdge(11, 46, 26)
const BOTTOM = tornEdge(29, 150, 30, true)
const BAND = `M${TOP.join(' L')} L${BOTTOM.join(' L')} Z`
const PIECE = `M${TOP.join(' L')} L400 200 L0 200 Z`
const FIBRE = `M${TOP.join(' L')}`
const FIBRE_B = `M${BOTTOM.join(' L')}`

// A strip of torn sage paper: 'both' edges torn (a band) or only the top
// (a piece reaching the page's edge).
export function Torn({ className = '', edge = 'both' }) {
  return (
    <svg className={className} viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <filter id="wcp-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1 .55" numOctaves="3" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 .42  0 0 0 0 .47  0 0 0 0 .36  0 0 0 .22 0" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gi" /></feMerge>
        </filter>
      </defs>
      <path d={edge === 'top' ? PIECE : BAND} fill="#C5CCB4" filter="url(#wcp-grain)" />
      {/* the torn fibres: a thin pale rim where the paper's core shows */}
      <path d={FIBRE} fill="none" stroke="#FFFDF8" strokeWidth="1.8" strokeLinejoin="round" opacity=".95" vectorEffect="non-scaling-stroke" />
      {edge !== 'top' && <path d={FIBRE_B} fill="none" stroke="#FFFDF8" strokeWidth="1.5" strokeLinejoin="round" opacity=".8" vectorEffect="non-scaling-stroke" />}
    </svg>
  )
}

// A fresh white calla on a green stem with one slender leaf: the
// funnel-shaped spathe opening upward with a pointed tip, its rolled rim,
// a soft green-cream throat and a golden spadix inside.
export function Calla({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 240 600" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="wcp-sp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#fbf8f1" />
          <stop offset=".85" stopColor="#e7ead9" />
          <stop offset="1" stopColor="#bcc7a2" />
        </linearGradient>
        <linearGradient id="wcp-th" x1="0" y1="0" x2=".8" y2="1">
          <stop offset="0" stopColor="#f6f1df" />
          <stop offset=".6" stopColor="#e4e2c2" />
          <stop offset="1" stopColor="#c3c99c" />
        </linearGradient>
        <linearGradient id="wcp-st" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d6f45" />
          <stop offset=".45" stopColor="#93a676" />
          <stop offset="1" stopColor="#5a6b42" />
        </linearGradient>
      </defs>
      {/* stem: a long slow S down to the bottom */}
      <path d="M163 232 C 176 300 184 372 176 440 C 170 500 152 552 132 600 L 141 600 C 162 552 181 500 187 440 C 195 372 188 300 172 230 Z" fill="url(#wcp-st)" />
      {/* one slender leaf off the stem */}
      <path d="M181 420 C 206 380 226 330 232 270 C 214 318 196 360 178 392 Z" fill="url(#wcp-st)" opacity=".9" />
      <path d="M182 410 C 202 372 218 330 228 282" fill="none" stroke="#c9d4b4" strokeWidth=".8" opacity=".8" />
      {/* spathe, outer */}
      <path d="M168 236 C 140 206 108 172 80 138 C 58 112 36 84 12 50 C 40 58 70 62 100 62 C 132 62 160 74 176 98 C 192 124 190 176 176 214 C 173 222 171 230 168 236 Z" fill="url(#wcp-sp)" />
      {/* the open throat */}
      <path d="M24 56 C 52 66 86 72 116 80 C 142 88 164 104 172 126 C 160 108 136 98 110 96 C 82 94 50 80 24 56 Z" fill="url(#wcp-th)" />
      {/* spadix */}
      <path d="M150 168 C 142 146 130 124 116 106 C 112 101 117 97 122 102 C 138 120 152 146 158 166 Z" fill="#E3BC4E" />
      {/* the rolled rim, lit */}
      <path d="M12 50 C 40 58 70 62 100 62 C 132 62 160 74 176 98" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <path d="M100 62 C 132 62 160 74 176 98 C 186 114 189 140 186 164" fill="none" stroke="#b9c2a4" strokeWidth=".8" opacity=".7" />
      {/* a soft vein */}
      <path d="M160 222 C 130 186 92 140 60 98" fill="none" stroke="#d6dcc6" strokeWidth=".7" opacity=".7" />
    </svg>
  )
}

// Fine ink lines that sweep across a page.
export function Lines({ className = '', variant = 'cover' }) {
  const paths = variant === 'cover'
    ? ['M-10 250 C 120 200 300 230 420 120', 'M40 900 C 120 780 110 600 250 500 C 330 444 380 400 410 320']
    : ['M420 60 C 360 140 380 260 300 340 C 230 410 250 520 330 600', 'M-10 700 C 80 640 160 690 230 640']
  return (
    <svg className={className} viewBox="0 0 400 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {paths.map((p) => <path key={p} d={p} fill="none" stroke="#8E9A7C" strokeWidth=".9" vectorEffect="non-scaling-stroke" />)}
    </svg>
  )
}
