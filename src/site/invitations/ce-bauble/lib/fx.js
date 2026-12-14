// Snow (white flakes and a few gold ones) and star sparkles on one
// full-screen canvas, and the Web Audio sound: Silent Night (Gruber, 1818,
// public domain) on soft bells, a bell for each bauble and a sleigh-bell
// jingle. Module-level: one invitation is on the page at a time.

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
    const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.32 : r
    cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  cx.closePath(); cx.fill()
}

function frame(t) {
  raf = 0
  if (!cx) return
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H)
  for (const s of S) {
    s.y += s.v; s.x += Math.sin(t / 1800 + s.p) * 0.0003
    if (s.y > 1.02) { s.y = -0.02; s.x = Math.random() }
    cx.fillStyle = s.g ? 'rgba(226,194,126,.7)' : 'rgba(255,255,255,.95)'
    cx.beginPath(); cx.arc(s.x * W, s.y * H, s.r, 0, 6.28); cx.fill()
    // a faint outline, so white flakes show on the cream paper
    if (!s.g) { cx.strokeStyle = 'rgba(200,180,170,.25)'; cx.lineWidth = 0.6; cx.stroke() }
  }
  P = P.filter((p) => p.l > 0)
  for (const p of P) {
    p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.05; p.x += p.vx; p.y += p.vy; p.l -= 0.014
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.l * 4)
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
    for (let i = 0; i < 50; i++) S.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, v: 0.0004 + Math.random() * 0.0008, p: Math.random() * 6, g: Math.random() < 0.3 })
  }
  window.addEventListener('resize', fit)
  kick()
  return () => {
    window.removeEventListener('resize', fit); cancelAnimationFrame(raf)
    raf = 0; cv = null; cx = null; S = []; P = []
  }
}

// A burst of gold, rose and wine stars at (x, y) in viewport pixels.
export function sparkle(x, y, n = 22) {
  if (!cx || RM()) return
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 1.5 + Math.random() * 5
    const c = Math.random() < 0.6 ? '226,194,126' : Math.random() < 0.5 ? '216,140,142' : '142,27,44'
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 1, r: 2 + Math.random() * 3, c })
  }
  kick()
}

/* ---- sound ---- */

let ac = null, master = null, mus = null, on = false, tm = 0
const listeners = new Set()

function audio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch { ac = null }
  return ac
}

const mf = (m) => 440 * 2 ** ((m - 69) / 12)
function tone(f, t, d, type, v, out) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = type || 'sine'; o.frequency.value = f
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + d)
  o.connect(g); g.connect(out || master); o.start(t); o.stop(t + d + 0.05)
}

// A bell, a different pitch for each bauble.
export function bell(k = 0) {
  if (!audio()) return
  const t = ac.currentTime, f = [1046, 1175, 1318, 1568, 1760, 2093][k % 6]
  tone(f, t, 1.6, 'sine', 0.09); tone(f * 2.76, t, 0.8, 'sine', 0.03); tone(f * 5.4, t, 0.4, 'sine', 0.012)
}

// Sleigh bells.
export function jingle() {
  if (!audio()) return
  const t = ac.currentTime
  for (let i = 0; i < 10; i++) tone(2600 + Math.random() * 1800, t + i * 0.06 + Math.random() * 0.03, 0.25, 'sine', 0.05)
}

// Silent Night: [midi note, beats], three beats to the bar.
const SONG = '67:1.5 69:.5 67:1 64:3 67:1.5 69:.5 67:1 64:3 74:2 74:1 71:3 72:2 72:1 67:3 69:2 69:1 72:1.5 71:.5 69:1 67:1.5 69:.5 67:1 64:3 69:2 69:1 72:1.5 71:.5 69:1 67:1.5 69:.5 67:1 64:3 74:2 74:1 77:1.5 74:.5 71:1 72:3 76:3 72:1.5 67:.5 64:1 67:1.5 65:.5 62:1 60:6'
  .split(' ').map((x) => x.split(':').map(Number))
function loop() {
  if (!on || !ac) return
  const b = 0.36
  let t = ac.currentTime + 0.06, acc = 0
  for (const [m, d] of SONG) {
    tone(mf(m + 12), t, 1.8, 'sine', 0.08, mus); tone(mf(m + 24), t, 0.4, 'triangle', 0.012, mus)
    if (Math.abs(acc % 3) < 0.01) tone(mf(60), t, 2.2, 'sine', 0.04, mus)
    acc += d; t += d * b
  }
  tm = setTimeout(loop, (t - ac.currentTime + b * 3) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export const musicOn = () => on
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  if (mus) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(0, ac.currentTime); mus = null }
  if (v) {
    mus = ac.createGain(); mus.gain.setValueAtTime(0, ac.currentTime); mus.gain.linearRampToValueAtTime(1, ac.currentTime + 2)
    mus.connect(master); loop()
  }
}
export function stopSound() { if (on) setMusic(false) }
