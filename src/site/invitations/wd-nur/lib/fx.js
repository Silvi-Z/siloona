// Pomegranate seeds on one full-screen canvas — a few drifting down the
// page, bursts when the fruit opens, on the date and on sending the RSVP —
// and a duduk-like Web Audio melody over a drone (an original tune).
// Module-level: one invitation is on the page at a time.

const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let cv = null, cx = null, F = [], P = [], raf = 0, W = 0, H = 0, dpr = 1, drift = false

function fit() {
  if (!cv) return
  dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr
}

function seed(x, y, s, r, a) {
  cx.save(); cx.translate(x, y); cx.rotate(r); cx.scale(s, s); cx.globalAlpha = a
  const g = cx.createRadialGradient(-2, -4, 1, 0, 0, 12)
  g.addColorStop(0, '#FFC2CB'); g.addColorStop(0.35, '#E0334F'); g.addColorStop(1, '#8E0F26')
  cx.fillStyle = g
  cx.beginPath(); cx.moveTo(0, -12)
  cx.bezierCurveTo(8, -6, 10, 2, 8, 7); cx.bezierCurveTo(6, 12, -6, 12, -8, 7); cx.bezierCurveTo(-10, 2, -8, -6, 0, -12)
  cx.fill()
  cx.fillStyle = 'rgba(255,255,255,.55)'
  cx.beginPath(); cx.ellipse(-3, -3, 2, 3.4, 0, 0, 6.28); cx.fill()
  cx.restore()
}

function frame(t) {
  raf = 0
  if (!cx) return
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H)
  if (drift) {
    for (const f of F) {
      f.y += f.v
      if (f.y > 1.05) { f.y = -0.05; f.x = Math.random() }
      seed(f.x * W + Math.sin(t / 1500 + f.p) * 14, f.y * H, f.s, f.r + Math.sin(t / 900 + f.p) * 0.4, 0.35)
    }
  }
  P = P.filter((p) => p.l > 0 && p.y < H + 40)
  for (const p of P) {
    p.vx *= 0.985; p.vy += 0.22; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.l -= 0.006
    seed(p.x, p.y, p.s, p.r, Math.min(1, p.l * 2))
  }
  if ((drift && F.length) || P.length) raf = requestAnimationFrame(frame)
}
const kick = () => { if (cx && !raf) raf = requestAnimationFrame(frame) }

export function mountFx(canvas) {
  cv = canvas; cx = canvas.getContext('2d'); fit()
  F = []
  if (!RM()) {
    for (let i = 0; i < 14; i++) F.push({ x: Math.random(), y: Math.random(), s: 0.35 + Math.random() * 0.45, v: 0.00025 + Math.random() * 0.0004, r: Math.random() * 6, p: Math.random() * 6 })
  }
  window.addEventListener('resize', fit)
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; F = []; P = []; drift = false
  }
}

// The few seeds drifting down the page (on once the invitation is open).
export function setDrift(v) { drift = v; kick() }

// A burst of seeds at (x, y) in viewport pixels.
export function burst(x, y, n = 24, speed = 6) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = speed * (0.4 + Math.random())
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 0.6 + Math.random() * 0.7, l: 1 })
  }
  kick()
}

/* ---- sound ---- */

let ac = null, bus = null, on = false, tm = 0
const listeners = new Set()

function audio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      bus = ac.createGain(); bus.gain.value = 0
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200
      bus.connect(lp); lp.connect(ac.destination)
      // a soft echo
      const dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain()
      dl.delayTime.value = 0.33; fb.gain.value = 0.28; wet.gain.value = 0.25
      lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch { ac = null }
  return ac
}

const mf = (m) => 440 * 2 ** ((m - 69) / 12)

// A reed voice with a slow vibrato.
function reed(m, t, d, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  const vib = ac.createOscillator(), vg = ac.createGain()
  o.type = 'triangle'; o2.type = 'sine'
  o.frequency.value = mf(m); o2.frequency.value = mf(m) * 2
  vib.frequency.value = 5.2; vg.gain.value = mf(m) * 0.006
  vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency)
  g2.gain.value = 0.25
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12)
  g.gain.setValueAtTime(v, t + d * 0.75); g.gain.linearRampToValueAtTime(0, t + d)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  ;[o, o2, vib].forEach((x) => { x.start(t); x.stop(t + d + 0.05) })
}

function pluck(m, t, v, out = bus) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = 'triangle'; o.frequency.value = mf(m)
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.2)
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.3)
}

// An original melody in D (Phrygian dominant colour): [midi note, beats].
const MEL = [[69, 1], [70, .5], [69, .5], [67, 1], [66, 2], [67, .5], [69, .5], [70, 1], [72, 1], [70, 1], [69, 3], [74, 1], [72, .5], [70, .5], [69, 1], [70, 1], [67, 1], [66, 1], [67, .5], [66, .5], [63, 1], [62, 4]]
function loop() {
  if (!on || !ac) return
  const b = 0.5
  let t = ac.currentTime + 0.08
  const start = t
  for (const [m, d] of MEL) { reed(m, t, d * b * 1.02, 0.11); t += d * b }
  const total = t - start
  reed(50, start, total, 0.035); reed(57, start, total, 0.02)
  for (let i = 0; i < total / b; i += 2) pluck([62, 66, 69, 66][(i / 2) % 4] - 12, start + i * b, 0.05)
  tm = setTimeout(loop, (t - ac.currentTime + b * 2) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export const musicOn = () => on
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.9 : 0, n + (v ? 2 : 0.5))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }

// A few bright plucked notes (on sending the RSVP), only while the music
// plays.
export function chime() {
  if (!ac || !on) return
  const t = ac.currentTime
  ;[74, 78, 81, 86].forEach((m, i) => pluck(m, t + i * 0.08, 0.07))
}
