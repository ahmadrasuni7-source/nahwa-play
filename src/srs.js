// Penjadwal pengulangan (spaced repetition). Modul mandiri, mudah diuji.
export const INTERVALS = [1, 3, 7, 14] // hari
const DAY = 864e5

export const schedule = (rep, id, now = Date.now()) => ({
  ...rep,
  [id]: { step: 0, due: now + INTERVALS[0] * DAY },
})

// Jawaban benar: naik satu langkah; lewat langkah terakhir, soal keluar dari antrean.
export function advance(rep, id, now = Date.now()) {
  const r = rep[id]
  if (!r) return rep
  const step = r.step + 1
  const next = { ...rep }
  if (step >= INTERVALS.length) delete next[id]
  else next[id] = { step, due: now + INTERVALS[step] * DAY }
  return next
}

export const dueIds = (rep, now = Date.now()) => Object.keys(rep).filter((i) => rep[i].due <= now)
