// Outlined cartoon confetti on one full-screen canvas, the Web Audio toy
// piano (Happy Birthday to You, public domain) and the opening scene's
// gags (pop, drum "dun-dun", thud, gasp). Module-level: one invitation is
// on the page at a time.

const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const COL = ['#3C7BD9', '#F5C23C', '#E85C8A', '#5DB548', '#9B5DE5', '#F28A2E']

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
  C = C.filter((c) => c.l > 0 && c.y < H + 40)
  for (const c of C) {
    c.vx *= 0.98; c.vy = c.vy * 0.98 + 0.18; c.x += c.vx; c.y += c.vy; c.r += c.vr; c.l -= 0.006
    cx.save(); cx.translate(c.x, c.y); cx.rotate(c.r); cx.globalAlpha = Math.min(1, c.l * 2)
    cx.fillStyle = c.c; cx.strokeStyle = '#1D1B1A'; cx.lineWidth = 1.5
    cx.beginPath()
    if (c.sh === 0) cx.rect(-c.s / 2, -c.s / 4, c.s, c.s / 2)
    else if (c.sh === 1) cx.arc(0, 0, c.s / 2.6, 0, 6.28)
    else { cx.moveTo(0, -c.s / 2); cx.lineTo(c.s / 2, c.s / 2); cx.lineTo(-c.s / 2, c.s / 2); cx.closePath() }
    cx.fill(); cx.stroke(); cx.restore()
  }
  if (C.length) raf = requestAnimationFrame(frame)
}

export function mountFx(canvas) {
  cv = canvas; cx = canvas.getContext('2d'); fit()
  window.addEventListener('resize', fit)
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; C = []
  }
}

// A burst at (x, y) in viewport pixels; `up` fires it upwards like a popper.
export function confetti(x, y, n = 60, up = false) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 1.6 : Math.random() * 6.28, v = 3 + Math.random() * 8
    C.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up ? 2 : 4), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: 6 + Math.random() * 7, c: COL[i % 6], l: 1, sh: i % 3 })
  }
  if (!raf) raf = requestAnimationFrame(frame)
}

export const confettiAt = (el, n, top = 0.5, up = false) => {
  const r = el?.getBoundingClientRect()
  if (r) confetti(r.left + r.width / 2, r.top + r.height * top, n, up)
}

/* ---- sound ---- */

let ac = null, bus = null, on = false, tm = 0
const listeners = new Set()

// Creates (or wakes) the audio context. Only call it from a tap: browsers
// keep sound locked until the guest touches the page.
export function unlockAudio() {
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
// One toy-piano key: a triangle with a faint bell harmonic.
function toy(m, t, v, d = 1.2) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = mf(m); o2.frequency.value = mf(m) * 4; g2.gain.value = 0.12
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05)
}

// Happy Birthday to You: [note, beats], with a bass note every bar.
const SONG = [[67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2], [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2], [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 3]]
const BASS = [0, 7, 7, 0, 5, 0, 7, 0]
function loop() {
  if (!on || !ac) return
  const b = 0.4
  let t = ac.currentTime + 0.08, beat = 0
  for (const [m, d] of SONG) {
    toy(m, t, 0.09)
    if (Math.abs(beat % 3) < 0.01) toy(48 + BASS[Math.floor(beat / 3) % 8], t, 0.05, 1.4)
    t += d * b; beat += d
  }
  tm = setTimeout(loop, (t - ac.currentTime + 1.2) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!unlockAudio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.8 : 0, n + (v ? 0.8 : 0.3))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }

// The gags. They play only once sound is unlocked (after a tap).
export function sfx(kind) {
  if (!ac) return
  const t = ac.currentTime, out = ac.destination
  if (kind === 'pop') {
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(500 + Math.random() * 400, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.08)
    g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.15)
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.2)
  }
  if (kind === 'thud') {
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3)
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.4)
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.45)
  }
  if (kind === 'dun') {
    [[62, 0], [62, 0.35], [62, 0.7], [58, 1.05]].forEach(([m, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter()
      o.type = 'sawtooth'; o.frequency.value = mf(m - 12); f.type = 'lowpass'; f.frequency.value = 900
      g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.06, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + d + (d > 1 ? 1.2 : 0.3))
      o.connect(f); f.connect(g); g.connect(out); o.start(t + d); o.stop(t + d + 1.3)
    })
  }
  if (kind === 'gasp') {
    const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length)
    n.buffer = b
    const f = ac.createBiquadFilter(), g = ac.createGain()
    f.type = 'bandpass'; f.frequency.value = 1200; g.gain.value = 0.25
    n.connect(f); f.connect(g); g.connect(out); n.start(t)
  }
}
