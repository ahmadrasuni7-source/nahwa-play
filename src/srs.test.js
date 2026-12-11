import { describe, it, expect } from 'vitest'
import { schedule, advance, dueIds, INTERVALS } from './srs.js'

describe('srs', () => {
  it('menjadwalkan soal salah besok', () => {
    const r = schedule({}, 'q1', 0)
    expect(r.q1.due).toBe(864e5)
    expect(dueIds(r, 0)).toEqual([])
    expect(dueIds(r, 864e5)).toEqual(['q1'])
  })
  it('mengeluarkan soal setelah semua langkah benar', () => {
    let r = schedule({}, 'q1', 0)
    for (let i = 1; i < INTERVALS.length; i++) r = advance(r, 'q1', 0)
    expect(r.q1.step).toBe(INTERVALS.length - 1)
    r = advance(r, 'q1', 0)
    expect(r.q1).toBeUndefined()
  })
})
