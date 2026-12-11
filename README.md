# Nahwa Play

Aplikasi PWA (React + Vite) untuk belajar nahwu dan sharaf berbasis Matan Jurumiyah dan Amtsilah Tasrifiyah. Ini vertical slice sesuai PRD v1.1: satu bab Jurumiyah, satu topik tashrif, dan Baca Kalimat mini.

## Menjalankan

Butuh Node.js 18+.

    npm install
    npm run dev        # pengembangan (service worker belum aktif)
    npm run build      # build produksi + service worker
    npm run preview    # uji PWA dan offline di http://localhost:4173
    npm test           # uji penjadwal pengulangan

Uji PWA lewat `npm run preview`: buka di Chrome, lalu pilih Install. Matikan jaringan untuk memastikan materi yang sudah dibuka tetap tampil. Di ponsel, deploy ke hosting HTTPS (Vercel atau Firebase Hosting) lalu pilih "Tambahkan ke layar utama".

## Struktur

    src/content/*.json   konten terpisah dari kode (bab, soal, game)
    src/srs.js           penjadwal pengulangan 1, 3, 7, 14 hari
    src/logic.js         XP, streak (toleransi 1 hari), nyawa, kelulusan bab
    src/store.jsx        state + penyimpanan IndexedDB (idb-keyval)
    src/Quiz.jsx         mesin kuis dengan pembahasan per opsi
    src/Games.jsx        I’rab Tap dan Tashrif Puzzle
    src/App.jsx          alur utama, jalur belajar, tes lompat, placement

## Menambah konten

Tambahkan bab di `chapters.json` dan soal di `questions.json` (isi `explanations` untuk setiap opsi dan `errorTag`). Semua konten kini berstatus `draft`. Setelah ditinjau pengajar, ubah menjadi `approved`, lalu set `VITE_SHOW_DRAFT=false` di `.env` agar hanya konten disetujui yang tampil.

## Catatan

- Tailwind belum dipakai; gaya ada di `src/styles.css`.
- Placement test baru 4 soal tetap (PRD: 10, adaptif).
- Belum ada login atau sinkronisasi awan; cadangan lewat ekspor/impor berkas.
- Teks materi adalah draf dan perlu divalidasi pengajar nahwu-sharaf.

## Deploy ke GitHub Pages

1. Buat repositori bernama `nahwa-play`, lalu push proyek ini ke cabang `main`.
2. Di GitHub buka Settings, Pages, Source, lalu pilih GitHub Actions.
3. Workflow `.github/workflows/deploy.yml` akan build dan deploy otomatis.
4. Alamat: https://USERNAME.github.io/nahwa-play/

Bila nama repositori berbeda, ubah `BASE_PATH` di `deploy.yml`.

## Efek suara dan haptik

`src/feedback.js` membuat suara dengan Web Audio (tanpa berkas audio, jadi tetap offline) dan getaran lewat `navigator.vibrate`. Keduanya bisa dimatikan di Profil.
