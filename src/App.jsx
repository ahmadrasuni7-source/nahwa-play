import { useState } from 'react'
import { useStore } from './store.jsx'
import { chapters, questionsOf } from './content/index.js'
import { dueIds } from './srs.js'
import { finish, today } from './logic.js'
import Quiz from './Quiz.jsx'
import { IrabTap, TashrifPuzzle } from './Games.jsx'
import Profile from './Profile.jsx'
import Ar from './Ar.jsx'
import { sfx } from './feedback.js'

const OFF = [0, 36, 54, 36, 0, -36, -54, -36]
const PLACEMENT = ['a1', 'b1', 'c1', 'b3']

export default function App() {
  const { s, update, error } = useStore()
  const [v, setV] = useState({ n: 'home' })
  const go = (n, p = {}) => { setV({ n, ...p }); window.scrollTo(0, 0) }
  const quiz = (ids, mode, ch) => go('quiz', { ids, mode, ch })
  const due = dueIds(s.rep)

  const done = ({ score, total, xp }) => {
    const copy = structuredClone(s)
    const r = finish(copy, { mode: v.mode, ch: v.ch, score, total })
    sfx(['🎉', '🧭', '🔁'].includes(r.icon) ? 'done' : 'bad')
    update(() => copy)
    go('result', { r, score, total, xp })
  }

  if (!s.goal) {
    const pick = (g) => {
      update((st) => { st.goal = g; return st })
      if (g !== 'nol') quiz(PLACEMENT, 'place')
    }
    return (
      <div className="app">
        <div className="big" style={{ marginTop: 40 }}>📖</div>
        <h1 style={{ textAlign: 'center' }}>Nahwa Play</h1>
        <p className="mute" style={{ textAlign: 'center' }}>Latih mata dan nalar membaca kitab: tandai kedudukan kata, tashrif, dan alasan i’rab.</p>
        <h2>Apa tujuanmu?</h2>
        {[['nol', 'Mulai dari nol'], ['ulang', 'Mengulang pelajaran'], ['baca', 'Melatih membaca']].map(([k, l]) => (
          <button key={k} className="opt" onClick={() => pick(k)}>{l}</button>
        ))}
      </div>
    )
  }

  const top = (
    <div className="top">
      <span>🔥 {s.streak}</span><span>⚡ {s.xp} XP</span><span>❤️ {s.hp}</span>
    </div>
  )
  const tab = (n, l) => (
    <button className={v.n === n || (n === 'home' && v.n === 'lesson') ? 'on' : ''} onClick={() => go(n)}>{l}</button>
  )
  const nav = (
    <div className="nav">
      {tab('home', '📚 Belajar')}
      {tab('review', '🔁 Ulang' + (due.length ? ` (${due.length})` : ''))}
      {tab('profile', '👤 Profil')}
    </div>
  )
  const shell = (body) => (
    <div className="app">
      {error && <div className="card" style={{ borderColor: 'var(--bad)' }}>{error}</div>}
      {top}{body}{nav}
    </div>
  )

  switch (v.n) {
    case 'quiz':
      return <div className="app"><Quiz key={v.mode + v.ch} ids={v.ids} mode={v.mode} onDone={done} onExit={() => go('home')} /></div>
    case 'irab': return <div className="app"><IrabTap onExit={() => go('home')} /></div>
    case 'tashrif': return <div className="app"><TashrifPuzzle onExit={() => go('home')} /></div>
    case 'result':
      return (
        <div className="app">
          <div className="big" style={{ marginTop: 50 }}>{v.r.icon}</div>
          <h1 style={{ textAlign: 'center' }}>Latihan selesai</h1>
          <div className="card"><div className="stat">
            <div><b>{v.score}/{v.total}</b>benar</div><div><b>+{v.xp}</b>XP</div>
          </div></div>
          <p style={{ textAlign: 'center' }}>{v.r.msg}</p>
          <div className="foot"><div><button className="btn" onClick={() => go('home')}>Lanjut</button></div></div>
        </div>
      )
    case 'lesson': {
      const c = chapters.find((x) => x.id === v.id)
      return shell(<>
        <button className="btn sec" style={{ width: 'auto', padding: '8px 16px' }} onClick={() => go('home')}>‹ Kembali</button>
        <h1>{c.title}</h1>
        <div className="card">
          <span className="tag">Tujuan</span>
          <p>{c.goal}</p><p><Ar t={c.body} /></p>
          {c.examples.map((e, i) => <div key={i}><Ar t={e} /></div>)}
        </div>
        <div className="card" style={{ borderColor: 'var(--bad)' }}><b>Kesalahan umum</b><p className="mute">{c.mistake}</p></div>
        <button className="btn" onClick={() => quiz(questionsOf(c.id), 'quiz', c.id)}>Mulai kuis</button>
        <p className="mute">Sumber: {c.source}. Status: {c.status}.</p>
      </>)
    }
    case 'review':
      return shell(<>
        <h1>Ulang Cepat</h1>
        <div className="card">
          <div className="big">🔁</div>
          <p style={{ textAlign: 'center' }}>{due.length ? `${due.length} soal jatuh tempo untuk diulang.` : 'Belum ada soal jatuh tempo. Soal yang salah akan muncul di sini.'}</p>
        </div>
        {due.length > 0 && <button className="btn" onClick={() => quiz(due.slice(0, 5), 'rep')}>Mulai ulang (5 soal)</button>}
      </>)
    case 'profile': return shell(<Profile onGo={go} />)
    default: {
      const t = s.day[today()] || 0
      let k = 0
      return shell(<>
        <div className="card">
          <div className="mute">Misi harian: jawab 5 soal ({Math.min(t, 5)}/5)</div>
          <div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${Math.min(t, 5) * 20}%` }} /></div>
        </div>
        {chapters.map((c) => {
          const open = c.id <= s.open
          const nodes = [
            ['📖', 'Materi', () => { update((st) => { st.seen['m' + c.id] = 1; return st }); go('lesson', { id: c.id }) }, !!s.seen['m' + c.id]],
            ['⭐', 'Kuis', () => quiz(questionsOf(c.id), 'quiz', c.id), !!s.done[c.id]],
          ]
          if (c.game) nodes.push([c.game === 'irab' ? '🎯' : '🧩', c.game === 'irab' ? 'I’rab Tap' : 'Tashrif', () => go(c.game), !!s.seen['game-' + c.game]])
          return (
            <div key={c.id}>
              <div className="unit"><div className="mute">{c.module}</div><h2>{c.title}</h2></div>
              <div className="nodes">
                {nodes.map(([ic, l, fn, dn]) => (
                  <div key={l} style={{ display: 'contents' }}>
                    <button
                      className={`node ${open ? (dn ? 'done' : '') : 'lock'}`}
                      style={{ transform: `translateX(${OFF[k++ % 8]}px)` }}
                      aria-label={open ? l : `${l} terkunci, mulai tes lompat`}
                      onClick={open ? fn : () => quiz(questionsOf(c.id), 'jump', c.id)}
                    >{open ? ic : '🔒'}</button>
                    <div className="lbl">{open ? l : 'Tes lompat'}</div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </>)
    }
  }
}
