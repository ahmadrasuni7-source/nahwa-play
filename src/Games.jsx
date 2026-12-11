import { useState } from 'react'
import { useStore } from './store.jsx'
import { touch } from './logic.js'
import { games } from './content/index.js'
import Ar from './Ar.jsx'
import { sfx } from './feedback.js'

const award = (update, key) =>
  update((st) => { if (!st.seen[key]) { st.seen[key] = 1; st.xp += 15 } touch(st); return st })

function Head({ onExit, pct }) {
  return (
    <div className="lh">
      <button className="x" aria-label="Keluar" onClick={onExit}>✕</button>
      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
    </div>
  )
}

export function IrabTap({ onExit }) {
  const { update } = useStore()
  const g = games.irab
  const [i, setI] = useState(0)
  const [msg, setMsg] = useState(null)
  const fin = i >= g.words.length

  const pick = (c) => {
    const w = g.words[i]
    if (c === w.answer) {
      sfx('ok')
      setMsg({ ok: true, t: 'Benar. ' + w.reason })
      if (i + 1 >= g.words.length) award(update, 'game-irab')
      setI(i + 1)
    } else { sfx('bad'); setMsg({ ok: false, t: 'Belum tepat. ' + w.reason }) }
  }
  return (
    <>
      <Head onExit={onExit} pct={(i / g.words.length) * 100} />
      <h2>{g.title}</h2>
      <p className="mute">{g.goal} Ketuk pilihan untuk kata yang disorot.</p>
      <div className="card" style={{ textAlign: 'center' }}>
        {g.words.map((w, k) => (
          <span key={k} className={`w ${k === i ? 'cur' : k < i ? 'dn' : ''}`}><Ar t={w.ar} /></span>
        ))}
      </div>
      {msg && <div className="card" style={{ borderColor: msg.ok ? 'var(--em)' : 'var(--bad)' }}><Ar t={msg.t} /></div>}
      {fin
        ? <button className="btn" onClick={onExit}>Selesai</button>
        : g.choices.map((c) => <button key={c} className="opt" onClick={() => pick(c)}>{c}</button>)}
    </>
  )
}

export function TashrifPuzzle({ onExit }) {
  const { update } = useStore()
  const g = games.tashrif
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [res, setRes] = useState(null)
  const sel = (val, set) => (
    <select value={val} onChange={(e) => set(e.target.value)}>
      <option value="">Pilih…</option>
      {g.tiles.map((t) => <option key={t}>{t}</option>)}
    </select>
  )
  const check = () => {
    const ok = a === g.mudhari && b === g.masdar
    setRes(ok)
    sfx(ok ? 'ok' : 'bad')
    if (ok) award(update, 'game-tashrif')
  }
  return (
    <>
      <Head onExit={onExit} pct={50} />
      <h2>{g.title}</h2>
      <p className="mute">{g.goal}</p>
      <div className="card">
        <p>Madhi: <Ar t={g.madhi} /> ({g.meaning})</p>
        <label className="mute">Mudhari’</label>{sel(a, setA)}<br /><br />
        <label className="mute">Masdar</label>{sel(b, setB)}
        <button className="btn" onClick={check}>Periksa</button>
        {res != null && (
          <div className="card" style={{ borderColor: res ? 'var(--em)' : 'var(--bad)' }}>
            <Ar t={res ? 'Benar. ' + g.explain : 'Belum tepat. ' + g.explain} />
          </div>
        )}
      </div>
    </>
  )
}
