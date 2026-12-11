// Aturan XP, streak, nyawa, dan penyelesaian sesi. Semua fungsi mengubah salinan state.
import { schedule, advance } from './srs.js'

export const today = () => new Date().toISOString().slice(0, 10)

export function touch(s) {
  const t = today()
  if (s.last !== t) {
    const gap = s.last ? (new Date(t) - new Date(s.last)) / 864e5 : 0
    s.streak = !s.last ? 1 : gap <= 2 ? s.streak + 1 : 1 // toleransi satu hari libur
    s.last = t
  }
  s.day[t] = (s.day[t] || 0) + 1
}

// XP mengikuti penguasaan: penuh hanya untuk jawaban benar pertama kali.
export const gain = (s, q, ok, mode) => (!ok ? 0 : !s.seen[q.id] ? q.xp || 10 : mode === 'rep' ? 3 : 1)

export function answer(s, q, ok, mode) {
  const g = gain(s, q, ok, mode)
  if (ok) {
    s.seen[q.id] = 1
    if (mode === 'rep') s.rep = advance(s.rep, q.id)
  } else {
    s.rep = schedule(s.rep, q.id)
    if (mode === 'quiz') s.hp = Math.max(0, s.hp - 1)
  }
  s.xp += g
  touch(s)
}

export function finish(s, { mode, ch, score, total }) {
  const p = score / total
  if (mode === 'quiz') {
    if (s.hp <= 0 && p < 0.6) return { icon: '💔', msg: 'Nyawa habis. Pelajari materi lalu coba lagi, nyawa terisi kembali besok.' }
    if (p >= 0.6) {
      s.done[ch] = 1
      s.open = Math.max(s.open, ch + 1)
      return { icon: '🎉', msg: 'Bab selesai. Bab berikutnya terbuka.' }
    }
    return { icon: '📖', msg: 'Ulangi materi lalu coba lagi (minimal 60%).' }
  }
  if (mode === 'jump') {
    if (p >= 0.8) {
      s.open = Math.max(s.open, ch)
      return { icon: '🎉', msg: 'Lulus tes lompat. Bab terbuka.' }
    }
    return { icon: '📖', msg: 'Belum lulus (butuh 80%). Pelajari bab sebelumnya dulu.' }
  }
  if (mode === 'place') {
    const start = score >= 4 ? 3 : score >= 3 ? 2 : 1
    s.open = Math.max(s.open, start)
    return { icon: '🧭', msg: `Titik mulai yang disarankan: bab ${start}. Ubah kapan saja lewat tes lompat.` }
  }
  return { icon: '🔁', msg: 'Soal yang benar dijadwalkan lebih jauh.' }
}
