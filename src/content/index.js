import chaptersRaw from './chapters.json'
import questionsRaw from './questions.json'
import games from './games.json'

// Hanya konten berstatus "approved" yang tampil ke pengguna.
// Selama pengembangan, VITE_SHOW_DRAFT=true (lihat .env) menampilkan juga yang masih "draft".
const show = (x) => x.status === 'approved' || import.meta.env.VITE_SHOW_DRAFT === 'true'

export const chapters = chaptersRaw.filter(show)
export const questions = questionsRaw.filter(show)
export const byId = Object.fromEntries(questions.map((q) => [q.id, q]))
export const questionsOf = (ch) => questions.filter((q) => q.chapter === ch).map((q) => q.id)
export { games }
