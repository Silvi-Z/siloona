// Soap bubbles and confetti on one full-screen canvas, and the Web Audio
// music box (Twinkle Twinkle Little Star, traditional) with a little
// "boop" for taps. Module-level: one invitation is on the page at a time.

const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const COLS = ['143,170,192', '233,189,179', '201,216,228', '138,106,82', '255,255,255']

let cv = null, cx = null, B = [], C = [], raf = 0, W = 0, H = 0, dpr = 1
let ambient = false, lastAmbient = 0

function fit() {
  if (!cv) return
  dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr
}

function frame(t) {
  raf = 0
  if (!cx) return
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H)
  if (ambient && t - lastAmbient > 1300) { lastAmbient = t; bubble(Math.random() * W, H + 20, true) }
  B = B.filter((b) => b.l > 0 && b.y > -40)
  for (const b of B) {
    b.y += b.vy; b.x += Math.sin(t / 600 + b.p) * 0.5; b.l -= b.y < H * 0.2 ? 0.02 : 0.0025
    cx.globalAlpha = Math.max(0, b.l) * 0.8
    cx.strokeStyle = 'rgba(143,170,192,.7)'; cx.lineWidth = 1.2; cx.fillStyle = 'rgba(225,238,248,.35)'
    cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 6.28); cx.fill(); cx.stroke()
    cx.fillStyle = 'rgba(255,255,255,.9)'
    cx.beginPath(); cx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, 6.28); cx.fill()
    cx.globalAlpha = 1
  }
  C = C.filter((c) => c.l > 0 && c.y < H + 30)
  for (const c of C) {
    c.vx *= 0.97; c.vy = c.vy * 0.97 + 0.15; c.x += c.vx; c.y += c.vy; c.r += c.vr; c.l -= 0.008
    cx.save(); cx.translate(c.x, c.y); cx.rotate(c.r)
    cx.fillStyle = `rgba(${c.c},${Math.min(1, c.l * 2)})`; cx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2)
    cx.restore()
  }
  // Keep going while something floats or the ambient bubbles are on.
  if (B.length || C.length || ambient) raf = requestAnimationFrame(frame)
}
const kick = () => { if (cx && !raf) raf = requestAnimationFrame(frame) }

export function mountFx(canvas) {
  cv = canvas; cx = canvas.getContext('2d'); fit()
  window.addEventListener('resize', fit)
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; B = []; C = []; ambient = false
  }
}

// One bubble at (x, y) in viewport pixels; big ones drift up from the floor.
export function bubble(x, y, big) {
  if (!cx || RM()) return
  B.push({ x, y, r: big ? 6 + Math.random() * 12 : 3 + Math.random() * 6, vy: -(0.4 + Math.random() * 0.9), p: Math.random() * 6, l: 1 })
  kick()
}

// A bubble now and then from the bottom of the screen (after the intro).
export function setAmbient(v) { ambient = v && !RM(); kick() }

export function confetti(x, y, n = 60) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 2 + Math.random() * 6
    C.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 4 + Math.random() * 5, c: COLS[i % COLS.length], l: 1 })
  }
  kick()
}

export const confettiAt = (el, n, top = 0.5) => {
  const r = el?.getBoundingClientRect()
  if (r) confetti(r.left + r.width / 2, r.top + r.height * top, n)
}

/* ---- sound ---- */

let ac = null, bus = null, on = false, tm = 0
const listeners = new Set()

function audio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch { ac = null }
  return ac
}

const mf = (m) => 440 * 2 ** ((m - 69) / 12)
// One music-box tine: a sine with a faint fourth harmonic.
function tine(m, t, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  o.type = 'sine'; o2.type = 'sine'; o.frequency.value = mf(m); o2.frequency.value = mf(m) * 4; g2.gain.value = 0.08
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.5)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  o.start(t); o2.start(t); o.stop(t + 1.6); o2.stop(t + 1.6)
}

// Twinkle Twinkle Little Star, one note per beat (0 = rest), with a bass
// note every bar.
const SONG = [60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0, 67, 67, 65, 65, 64, 64, 62, 0, 67, 67, 65, 65, 64, 64, 62, 0, 60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0]
const BASS = [48, 53, 48, 55]
function loop() {
  if (!on || !ac) return
  const b = 0.42, t = ac.currentTime + 0.08
  SONG.forEach((m, i) => {
    if (m) tine(m + 12, t + i * b, 0.09)
    if (i % 4 === 0) tine(BASS[(i / 4) % 4], t + i * b, 0.04)
  })
  tm = setTimeout(loop, SONG.length * b * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.9 : 0, n + (v ? 1 : 0.3))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }

// Three high notes for taps (only while the music box is on).
export function boop() {
  if (!ac || !on) return
  const t = ac.currentTime
  ;[84, 88, 91].forEach((m, i) => tine(m, t + i * 0.07, 0.07))
}
