// Brahms' Lullaby (Wiegenlied, 1868, public domain) on a soft music box,
// in Web Audio. Module-level: one invitation is on the page at a time.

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
// A music-box tine: a sine with a faint bright overtone, ringing out.
function tine(m, t, v) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain()
  o.type = 'sine'; o2.type = 'sine'
  o.frequency.value = mf(m); o2.frequency.value = mf(m) * 4.02
  g2.gain.value = 0.08
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + 2.2)
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
  o.start(t); o2.start(t); o.stop(t + 2.3); o2.stop(t + 2.3)
}

// [midi note, beats] in C, three beats to the bar, an octave up when played.
const SONG = [
  [64, .5], [64, .5], [67, 1.5], [64, .5], [64, 1], [67, 2], [64, .5], [67, .5],
  [72, 1], [71, 1.5], [69, .5], [69, 1], [67, 1], [62, .5], [64, .5],
  [65, 1], [62, 1], [62, .5], [64, .5], [65, 2], [62, .5], [65, .5],
  [71, .5], [69, .5], [67, 1], [71, 1], [72, 2], [60, .5], [60, .5],
  [72, 2], [69, .5], [65, .5], [67, 2], [64, .5], [60, .5],
  [65, 1], [67, 1], [69, 1], [67, 2], [60, .5], [60, .5],
  [72, 2], [69, .5], [65, .5], [67, 2], [64, .5], [60, .5],
  [65, 1], [64, 1], [62, 1], [60, 3],
]
// A soft low note on the first beat of each bar.
const BASS = { 0: 48, 3: 48, 6: 48, 9: 43, 12: 43, 15: 43, 18: 43, 21: 48, 24: 48, 27: 41, 30: 48, 33: 41, 36: 48, 39: 41, 42: 48, 45: 41, 48: 43, 51: 48 }
function loop() {
  if (!on || !ac) return
  const b = 0.55
  let t = ac.currentTime + 0.08, beat = -1 // the two pickup notes come before the first bar
  for (const [m, d] of SONG) {
    tine(m + 12, t, 0.08)
    const bar = Math.round(beat * 2) / 2
    if (bar >= 0 && bar % 3 === 0 && BASS[bar]) tine(BASS[bar] + 12, t, 0.035)
    beat += d; t += d * b
  }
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
  bus.gain.linearRampToValueAtTime(v ? 0.75 : 0, n + (v ? 2 : 0.5))
  if (v) loop()
}
export function stopSound() { if (on) setMusic(false) }
