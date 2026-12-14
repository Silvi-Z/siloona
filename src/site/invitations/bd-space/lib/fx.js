// Sparkle bursts on one full-screen canvas (stars and dots in the
// palette's colours), and the small Web Audio sounds: the countdown
// beeps, the launch whoosh, the tap "zap" and a music-box tune.
// Module-level: one invitation is on the page at a time.

const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const COL = ['226,179,74', '169,199,221', '215,154,154', '46,71,102', '255,231,166']

let cv = null, cx = null, P = [], raf = 0, W = 0, H = 0, dpr = 1

function fit() {
  if (!cv) return
  dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr
}

function star(r) {
  cx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r
    cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  cx.closePath(); cx.fill()
}

function frame() {
  raf = 0
  if (!cx) return
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H)
  P = P.filter((p) => p.l > 0)
  for (const p of P) {
    p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.1; p.x += p.vx; p.y += p.vy; p.l -= 0.012
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.l * 4)
    cx.fillStyle = `rgba(${p.c},${Math.max(0, p.l)})`
    if (p.s) star(p.r * 1.6); else { cx.beginPath(); cx.arc(0, 0, p.r * 0.7, 0, 6.28); cx.fill() }
    cx.restore()
  }
  if (P.length) raf = requestAnimationFrame(frame) // idle when nothing flies
}

export function mountFx(canvas) {
  cv = canvas; cx = canvas.getContext('2d'); fit()
  window.addEventListener('resize', fit)
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; P = []
  }
}

// n particles from (x, y) in viewport pixels; sp = speed.
export function burst(x, y, n = 30, sp = 5) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = sp * (0.4 + Math.random())
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 1, r: 3 + Math.random() * 4, c: COL[i % 5], s: Math.random() < 0.5 })
  }
  if (!raf) raf = requestAnimationFrame(frame)
}

export const burstAt = (el, n, sp) => {
  const r = el?.getBoundingClientRect()
  if (r) burst(r.left + r.width / 2, r.top + r.height / 2, n, sp)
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
      dl.delayTime.value = 0.3; fb.gain.value = 0.25; w.gain.value = 0.2
      bus.connect(ac.destination); bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(w); w.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch { ac = null }
  return ac
}

const mf = (m) => 440 * 2 ** ((m - 69) / 12)
function tone(m, t, v, type = 'sine', d = 1.4) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.value = mf(m)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05)
}

// "Twinkle, Twinkle, Little Star" (traditional), as a music box.
const TUNE = [60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0, 67, 67, 65, 65, 64, 64, 62, 0, 67, 67, 65, 65, 64, 64, 62, 0, 60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0]
function loop() {
  if (!on || !ac) return
  const b = 0.36, t = ac.currentTime + 0.08
  TUNE.forEach((m, i) => {
    if (m) { tone(m + 12, t + i * b, 0.08); tone(m + 24, t + i * b, 0.015, 'triangle', 0.5) }
    if (i % 4 === 0) tone([48, 53, 48, 55][(i / 4) % 4], t + i * b, 0.04, 'sine', 1.6)
  })
  tm = setTimeout(loop, TUNE.length * b * 1000)
}

export const musicOn = () => on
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

function blip(type, f0, f1, vol, dur) {
  if (!audio()) return
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.setValueAtTime(f0, t)
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.75)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur)
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05)
}
export const beep = (f) => blip('triangle', f, 0, 0.12, 0.35)
export const zap = () => blip('sine', 400, 1600, 0.08, 0.4)
export function whoosh() {
  if (!audio()) return
  const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  n.buffer = b
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(2400, t + 1.6)
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.3); g.gain.linearRampToValueAtTime(0, t + 2)
  n.connect(f); f.connect(g); g.connect(ac.destination); n.start(t)
}
