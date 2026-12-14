// Soft snow and gold sparkles on one full-screen canvas, and the Web Audio
// music box (O Tannenbaum, traditional) with a bell for each ornament.
// Module-level: one invitation is on the page at a time.

const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let cv = null, cx = null, S = [], P = [], raf = 0, W = 0, H = 0, dpr = 1

function fit() {
  if (!cv) return
  dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight
  cv.width = W * dpr; cv.height = H * dpr
}

function star(r) {
  cx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.35 : r
    cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  cx.closePath(); cx.fill()
}

function frame(t) {
  raf = 0
  if (!cx) return
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H)
  cx.fillStyle = 'rgba(255,255,255,.85)'
  for (const s of S) {
    s.y += s.v
    if (s.y > 1.02) { s.y = -0.02; s.x = Math.random() }
    cx.beginPath(); cx.arc(s.x * W + Math.sin(t / 1600 + s.p) * 14, s.y * H, s.r, 0, 6.28); cx.fill()
  }
  P = P.filter((p) => p.l > 0)
  for (const p of P) {
    p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.06; p.x += p.vx; p.y += p.vy; p.l -= 0.016
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.l * 5)
    cx.fillStyle = `rgba(${p.c},${Math.max(0, p.l)})`; star(p.r * 2)
    cx.restore()
  }
  if (S.length || P.length) raf = requestAnimationFrame(frame)
}
const kick = () => { if (cx && !raf) raf = requestAnimationFrame(frame) }

// `snow`: false while editing (a still page).
export function mountFx(canvas, snow) {
  cv = canvas; cx = canvas.getContext('2d'); fit()
  S = []
  if (snow && !RM()) {
    for (let i = 0; i < 45; i++) S.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 0.0005 + Math.random() * 0.001, p: Math.random() * 6 })
  }
  window.addEventListener('resize', fit)
  kick()
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; S = []; P = []
  }
}

// A burst of gold and white stars at (x, y) in viewport pixels.
export function sparkle(x, y, n = 22) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 1.5 + Math.random() * 4.5
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 1, r: 2 + Math.random() * 3, c: Math.random() < 0.6 ? '242,213,142' : '255,255,255' })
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
      bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch { ac = null }
  return ac
}

const mf = (m) => 440 * 2 ** ((m - 69) / 12)
function tine(m, t, v) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = 'sine'; o.frequency.value = mf(m)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.6)
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + 1.7)
}

// O Tannenbaum: [midi note, beats].
const SONG = [[60, .75], [65, .5], [65, .25], [65, 1.5], [67, .75], [69, .5], [69, .25], [69, 1.5], [69, .75], [67, .25], [69, .5], [70, 1], [64, 1], [67, 1], [65, 2], [72, .75], [72, .25], [69, .5], [74, 1.5], [72, .75], [72, .25], [70, .5], [70, 1.5], [70, .75], [70, .25], [67, .5], [72, 1.5], [70, .75], [70, .25], [69, .5], [69, 1.5], [60, .75], [65, .5], [65, .25], [65, 1.5], [67, .75], [69, .5], [69, .25], [69, 1.5], [69, .75], [67, .25], [69, .5], [70, 1], [64, 1], [67, 1], [65, 2]]
function loop() {
  if (!on || !ac) return
  const b = 0.5
  let t = ac.currentTime + 0.08
  for (const [m, d] of SONG) { tine(m + 12, t, 0.09); t += d * b }
  tm = setTimeout(loop, (t - ac.currentTime + 1) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export const musicOn = () => on
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.8 : 0, n + (v ? 1.2 : 0.4))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }

// A small bell, a different pitch for each ornament (rings with or without
// the music).
const BELLS = [1046, 1175, 1318, 1568, 1760, 2093, 1397, 987]
export function bell(k = 0) {
  if (!audio()) return
  const t = ac.currentTime, f = BELLS[k % BELLS.length]
  ;[[1, 0.09, 1.8], [2.76, 0.03, 0.8], [5.4, 0.012, 0.4]].forEach(([m, v, d]) => {
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.value = f * m
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d)
  })
}
