import { useStore } from './store.jsx'

const RE = /([\u0600-\u06FF]+(?:\s[\u0600-\u06FF]+)*)/g

// Membungkus teks Arab dengan RTL benar; harakat dapat disembunyikan.
export default function Ar({ t }) {
  const { s } = useStore()
  return t.split(RE).map((p, i) =>
    i % 2 ? (
      <span key={i} className="ar" lang="ar" dir="rtl">
        {s.harakat ? p : p.replace(/[\u064B-\u0652\u0670]/g, '')}
      </span>
    ) : (
      p
    )
  )
}
