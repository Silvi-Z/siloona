// Confetti and hearts on one full-screen canvas, and the Web Audio music
// box (Brahms' Lullaby, public domain) with a small chime for taps.
// Module-level: one invitation is on the page at a time.

const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const BLUE = ['175,200,228', '124,157,198', '255,255,255']
export const PINK = ['243,191,203', '215,135,156', '255,255,255']
const BOTH = [...BLUE, ...PINK]

let cv = null, cx = null, C = [], raf = 0, W = 0, H = 0, dpr = 1

function fit() {
  if (!cv) return
  dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr
}

function frame() {
  raf = 0
  if (!cx) return
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H)
  C = C.filter((c) => c.l > 0 && c.y < H + 30)
  for (const c of C) {
    c.vx *= 0.97; c.vy = c.vy * 0.97 + 0.14; c.x += c.vx; c.y += c.vy; c.r += c.vr; c.l -= 0.007
    cx.save(); cx.translate(c.x, c.y); cx.rotate(c.r)
    cx.fillStyle = `rgba(${c.c},${Math.min(1, c.l * 2)})`
    if (c.h) {
      const s = c.s * 0.6
      cx.beginPath(); cx.moveTo(0, s * 0.3)
      cx.bezierCurveTo(-s, -s * 0.4, -s * 0.4, -s * 1.1, 0, -s * 0.4)
      cx.bezierCurveTo(s * 0.4, -s * 1.1, s, -s * 0.4, 0, s * 0.3); cx.fill()
    } else cx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2)
    cx.restore()
  }
  if (C.length) raf = requestAnimationFrame(frame) // idle when nothing flies
}

export function mountFx(canvas) {
  cv = canvas; cx = canvas.getContext('2d'); fit()
  window.addEventListener('resize', fit)
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; C = []
  }
}

// n pieces from (x, y) in viewport pixels, in the given colours.
export function confetti(x, y, n = 60, col = BOTH) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 2 + Math.random() * 7
    C.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 5 + Math.random() * 6, c: col[i % col.length], l: 1, h: Math.random() < 0.4 })
  }
  if (!raf) raf = requestAnimationFrame(frame)
}

export const confettiAt = (el, n, col, top = 0.5) => {
  const r = el?.getBoundingClientRect()
  if (r) confetti(r.left + r.width / 2, r.top + r.height * top, n, col)
}

/* ---- sound ---- */

let ac = null, bus = null, on = false, tm = 0
const listeners = new Set()

function audio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      bus = ac.createGain(); bus.gain.value = 0
      const dl = ac.createDelay(1), fb = ac.createGain(), w = ac.createGain()
      dl.delayTime.value = 0.35; fb.gain.value = 0.22; w.gain.value = 0.18
      bus.connect(ac.destination); bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(w); w.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch { ac = null }
  return ac
}

const mf = (m) => 440 * 2 ** ((m - 69) / 12)
// One music-box tine: a sine with a faint third harmonic.
function tine(m, t, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  o.type = 'sine'; o2.type = 'sine'; o.frequency.value = mf(m); o2.frequency.value = mf(m) * 3; g2.gain.value = 0.1
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.8)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  o.start(t); o2.start(t); o.stop(t + 1.9); o2.stop(t + 1.9)
}

// Brahms' Lullaby: [midi note, beats].
const SONG = [[64, 0.5], [64, 0.5], [67, 2], [64, 0.5], [64, 0.5], [67, 2], [64, 0.5], [67, 0.5], [72, 1], [71, 1.5], [69, 0.5], [69, 1], [67, 1], [62, 0.5], [64, 0.5], [65, 1], [62, 1], [62, 0.5], [64, 0.5], [65, 2], [62, 0.5], [65, 0.5], [71, 0.5], [69, 0.5], [67, 1], [71, 1], [72, 3], [60, 0.5], [60, 0.5], [72, 2], [69, 0.5], [65, 0.5], [67, 2], [64, 0.5], [60, 0.5], [65, 1], [67, 1], [69, 1], [67, 2], [60, 0.5], [60, 0.5], [72, 2], [69, 0.5], [65, 0.5], [67, 2], [64, 0.5], [60, 0.5], [65, 1], [64, 1], [62, 1], [60, 3]]
function loop() {
  if (!on || !ac) return
  const b = 0.42
  let t = ac.currentTime + 0.08
  for (const [m, d] of SONG) { tine(m + 12, t, 0.085); t += d * b }
  tm = setTimeout(loop, (t - ac.currentTime + 1) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.9 : 0, n + (v ? 1.2 : 0.3))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }

// A three-note chime for team picks, balloon pops and the RSVP (only
// while the music box is on, as in the original).
export function chime() {
  if (!ac || !on) return
  const t = ac.currentTime
  ;[79, 84, 88].forEach((m, i) => tine(m, t + i * 0.08, 0.06))
}
