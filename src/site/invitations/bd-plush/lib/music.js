// Happy Birthday (Mildred and Patty Hill, public domain) as a slow, soft
// piano waltz in Web Audio. Module-level: one invitation is on the page at
// a time.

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
// A soft piano-like note: a sine with a quiet octave, fading out.
function note(m, t, d, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  o.type = 'sine'; o2.type = 'triangle'
  o.frequency.value = mf(m); o2.frequency.value = mf(m) * 2
  g2.gain.value = 0.1
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05)
}

// The tune in C, [midi note, beats], after a one-beat pickup.
const TUNE = [
  [67, .75], [67, .25],
  [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25],
  [69, 1], [67, 1], [74, 1], [72, 2], [67, .75], [67, .25],
  [79, 1], [76, 1], [72, 1], [71, 1], [69, 1], [77, .75], [77, .25],
  [76, 1], [72, 1], [74, 1], [72, 3],
]
// One chord per bar: the bass on the first beat, the chord softly on the
// second and third (a waltz).
const BARS = [
  [48, [64, 67, 72]], [43, [62, 67, 71]], [43, [62, 65, 71]], [48, [64, 67, 72]],
  [48, [64, 67, 72]], [41, [65, 69, 72]], [48, [64, 67, 72]], [43, [62, 65, 71]], [48, [64, 67, 72]],
]
function loop() {
  if (!on || !ac) return
  const b = 0.62
  const t0 = ac.currentTime + 0.1
  let t = t0
  for (const [m, d] of TUNE) { note(m, t, Math.max(1.4, d * b * 2), 0.075); t += d * b }
  // bars start after the pickup beat
  BARS.forEach(([bass, chord], i) => {
    const s = t0 + (1 + i * 3) * b
    note(bass, s, b * 3.2, 0.06)
    for (const k of [1, 2]) chord.forEach((c) => note(c - 12, s + k * b, b * 1.4, 0.016))
  })
  tm = setTimeout(loop, (t - ac.currentTime + b * 3) * 1000)
}

export function onMusic(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export const musicOn = () => on
export function setMusic(v) {
  on = v; listeners.forEach((fn) => fn(v))
  if (!audio()) return
  clearTimeout(tm)
  const n = ac.currentTime
  bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n)
  bus.gain.linearRampToValueAtTime(v ? 0.8 : 0, n + (v ? 3 : 0.6))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }
