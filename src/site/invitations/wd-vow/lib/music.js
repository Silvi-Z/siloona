// Pachelbel's Canon in D (public domain), soft and piano-like, in Web
// Audio. Module-level: one invitation is on the page at a time.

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
function note(m, t, d, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  o.type = 'sine'; o2.type = 'triangle'
  o.frequency.value = mf(m); o2.frequency.value = mf(m) * 2
  g2.gain.value = 0.12
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05)
}

// The ground bass, and the melody's pairs of notes over it.
const BASS = [50, 45, 47, 42, 43, 38, 43, 45]
const MEL = [[78, 76], [74, 73], [71, 69], [71, 73], [74, 73], [71, 69], [67, 66], [67, 69]]
function loop() {
  if (!on || !ac) return
  const b = 0.62
  let t = ac.currentTime + 0.08
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 8; i++) {
      note(BASS[i], t, b * 2.2, 0.09)
      note(BASS[i] + 12, t + b, b * 1.6, 0.035)
      if (r) MEL[i].forEach((m, k) => note(m, t + k * b, b * 1.8, 0.06))
      t += b * 2
    }
  }
  tm = setTimeout(loop, (t - ac.currentTime - 0.2) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.8 : 0, n + (v ? 2.5 : 0.6))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }
