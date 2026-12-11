import { useState, useRef } from 'react'
import { useStore } from './store.jsx'
import { chapters } from './content/index.js'

export default function Profile({ onGo }) {
  const { s, update, replace } = useStore()
  const [msg, setMsg] = useState('')
  const [sure, setSure] = useState(false)
  const file = useRef()

  const exportFile = () => {
    const blob = new Blob([JSON.stringify({ app: 'nahwa-play', v: 1, data: s })], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'nahwa-play-progres.json'
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg('Berkas progres diunduh. Berkas ini tidak memuat data pribadi.')
  }
  const importFile = async (e) => {
    try {
      const j = JSON.parse(await e.target.files[0].text())
      if (j.app !== 'nahwa-play') throw new Error()
      replace(j.data)
      setMsg('Progres diimpor.')
    } catch { setMsg('Berkas tidak valid.') }
  }
  return (
    <>
      <h1>Profil</h1>
      <div className="card"><div className="stat">
        <div><b>{s.xp}</b>XP</div>
        <div><b>{s.streak}</b>hari beruntun</div>
        <div><b>{Object.keys(s.done).length}/{chapters.length}</b>bab</div>
      </div></div>
      <div className="card">
        <label><input type="checkbox" checked={s.harakat} onChange={(e) => update((st) => { st.harakat = e.target.checked; return st })} /> Tampilkan harakat</label>
      </div>
      <div className="card">
        <label><input type="checkbox" checked={s.sound} onChange={(e) => update((st) => { st.sound = e.target.checked; return st })} /> Efek suara</label><br />
        <label><input type="checkbox" checked={s.haptic} onChange={(e) => update((st) => { st.haptic = e.target.checked; return st })} /> Getaran (haptik)</label>
        <div className="mute">Getaran bekerja di Chrome Android; iPhone tidak mendukungnya.</div>
      </div>
      <div className="card">
        <b>Cadangkan progres</b>
        <button className="btn sec" onClick={exportFile}>Ekspor ke berkas</button>
        <button className="btn sec" onClick={() => file.current.click()}>Impor dari berkas</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={importFile} />
        <div className="mute">{msg}</div>
      </div>
      <div className="card">
        <b>Uji pengulangan</b>
        <div className="mute">Jadwal asli: 1, 3, 7, 14 hari.</div>
        <button className="btn sec" onClick={() => { update((st) => { Object.values(st.rep).forEach((r) => (r.due = 0)); return st }); onGo('review') }}>
          Jatuhkan tempo soal salah
        </button>
      </div>
      <button className="btn bad" onClick={() => {
        if (sure) replace({}); else setSure(true)
      }}>{sure ? 'Ketuk lagi untuk hapus' : 'Reset progres'}</button>
    </>
  )
}
