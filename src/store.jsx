import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { get, set } from 'idb-keyval'
import { today } from './logic.js'
import { setPrefs } from './feedback.js'

const KEY = 'nahwa-play-v1'
export const initial = {
  goal: null, xp: 0, streak: 0, last: '', open: 1,
  done: {}, seen: {}, rep: {}, day: {}, harakat: true, sound: true, haptic: true, hp: 5, hd: '',
}
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [s, setS] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    get(KEY)
      .then((v) => ready({ ...initial, ...(v || {}) }))
      .catch(() => {
        setError('Penyimpanan lokal tidak tersedia. Progres tidak akan tersimpan.')
        ready({ ...initial })
      })
    function ready(st) {
      if (st.hd !== today()) { st.hp = 5; st.hd = today() }
      setS(st)
    }
  }, [])

  useEffect(() => {
    if (s) setPrefs(s)
  }, [s])

  useEffect(() => {
    if (s) set(KEY, s).catch(() => setError('Penyimpanan penuh atau dinonaktifkan. Ekspor progres secara berkala.'))
  }, [s])

  const update = useCallback((fn) => setS((prev) => fn(structuredClone(prev)) ?? prev), [])
  const replace = useCallback((next) => setS({ ...initial, ...next }), [])
  return s ? <Ctx.Provider value={{ s, update, replace, error }}>{children}</Ctx.Provider> : null
}
