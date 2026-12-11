import { useState } from 'react'
import { useStore } from './store.jsx'
import { answer, gain } from './logic.js'
import { byId } from './content/index.js'
import Ar from './Ar.jsx'
import { sfx } from './feedback.js'

export default function Quiz({ ids, mode, onDone, onExit }) {
  const { s, update } = useStore()
  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [ans, setAns] = useState(null)
  const [score, setScore] = useState(0)
  const [xp, setXp] = useState(0)
  const q = byId[ids[i]]
  const hearts = mode === 'quiz'

  const check = () => {
    const ok = sel === q.answer
    sfx(ok ? 'ok' : 'bad')
    setXp((x) => x + gain(s, q, ok, mode))
    if (ok) setScore((c) => c + 1)
    update((st) => { answer(st, q, ok, mode); return st })
    setAns(sel)
  }
  const next = () => {
    const last = i + 1 >= ids.length || (hearts && s.hp <= 0)
    if (last) onDone({ score, total: ids.length, xp })
    else { setI(i + 1); setSel(null); setAns(null) }
  }
  if (!q) return null
  const ok = ans === q.answer

  return (
    <>
      <div className="lh">
        <button className="x" aria-label="Keluar" onClick={onExit}>✕</button>
        <div className="bar"><i style={{ width: `${(i / ids.length) * 100}%` }} /></div>
        {hearts && <span>❤️ {s.hp}</span>}
      </div>
      <h2><Ar t={q.question} /></h2>
      {q.options.map((o, k) => {
        const c = ans == null ? (sel === k ? 'sel' : '') : k === q.answer ? 'ok' : k === ans ? 'no' : ''
        return (
          <button key={k} className={`opt ${c}`} disabled={ans != null} onClick={() => { setSel(k); sfx('tap') }}>
            <Ar t={o} />
          </button>
        )
      })}
      {ans == null ? (
        <div className="foot"><div>
          <button className="btn" disabled={sel == null} onClick={check}>Periksa</button>
        </div></div>
      ) : (
        <>
          <div style={{ height: 190 }} />
          <div className={`foot ${ok ? 'ok' : 'no'}`}><div>
            <b style={{ fontSize: '1.2rem', color: ok ? 'var(--emd)' : 'var(--bad)' }}>{ok ? '✓ Benar' : '✗ Belum tepat'}</b>
            <div><Ar t={q.explanations[ans]} /></div>
            {!ok && (
              <div style={{ marginTop: 6 }}>
                <b>Yang benar:</b> <Ar t={q.explanations[q.answer]} /><br />
                <span className="tag">Kesalahan umum: {q.errorTag}</span>
              </div>
            )}
            <button className={`btn ${ok ? '' : 'bad'}`} onClick={next}>Lanjut</button>
          </div></div>
        </>
      )}
    </>
  )
}
