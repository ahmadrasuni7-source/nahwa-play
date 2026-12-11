// Efek suara (Web Audio, tanpa berkas audio sehingga tetap offline) dan haptik (getaran).
// Catatan: navigator.vibrate didukung Chrome Android; iOS Safari tidak mendukungnya.
let ctx = null
let prefs = { sound: true, haptic: true }
export const setPrefs = (s) => { prefs = { sound: s.sound !== false, haptic: s.haptic !== false } }

function note(freq, start, dur, type = 'sine', vol = 0.12) {
  const t0 = ctx.currentTime + start
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
}

const SOUNDS = {
  tap: () => note(420, 0, 0.05, 'triangle', 0.06),
  ok: () => { note(660, 0, 0.12); note(880, 0.1, 0.2) },
  bad: () => { note(220, 0, 0.18, 'sawtooth', 0.07); note(165, 0.12, 0.22, 'sawtooth', 0.07) },
  done: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.25)),
}
const BUZZ = { tap: [8], ok: [18], bad: [40, 50, 40], done: [30, 60, 30, 60, 80] }

export function sfx(kind) {
  try {
    if (prefs.sound) {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
      if (ctx.state === 'suspended') ctx.resume()
      SOUNDS[kind]?.()
    }
    if (prefs.haptic && navigator.vibrate) navigator.vibrate(BUZZ[kind])
  } catch { /* perangkat tanpa audio atau getar: abaikan */ }
}
