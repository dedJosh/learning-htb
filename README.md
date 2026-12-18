# HTB Academy Library — Portal Belajar Cybersecurity

Portal belajar statis bergaya LMS dari arsip materi **HTB Academy**. Seluruh isi modul asli
(teks, kode berwarna, tabel, gambar, dan embed interaktif) dirender menjadi situs statis yang siap
dipublikasikan di GitHub Pages — tanpa backend, database, framework runtime, maupun biaya hosting.

Antarmuka berbahasa Indonesia dengan tema gelap sebagai default (tersedia tema terang), responsif
untuk desktop, tablet, dan ponsel.

> **Tanpa fitur progres.** Portal ini dirancang untuk dipakai banyak orang, jadi tidak ada
> pelacakan progres, status "selesai", riwayat baca, maupun ringkasan progres. Satu-satunya data
> pribadi yang disimpan di browser hanyalah **bookmark** (dan preferensi tampilan ringan: tema &
> mode grid/list).

---

## 1. Fitur

### Dashboard (`index.html`)
- Hero dengan ringkasan koleksi (jumlah modul, kategori, learning path, bagian, estimasi jam baca).
- Panel akses cepat: tombol pencarian, 4 statistik utama, tautan ke katalog modul & learning path.
- 4 kartu kategori (Defensive, Offensive, General, Purple) yang membuka katalog dengan filter aktif.
- 3 learning path unggulan dan 6 modul pengantar pilihan.
- CTA pencarian di bagian bawah halaman.

### Katalog modul (`modules/`)
- Pencarian judul + ringkasan secara langsung.
- Filter kategori (chip), learning path, dan **hanya bookmark**; semuanya tersinkron ke URL
  (`?category=`, `?path=`, `?q=`, `?bookmarked=1`, `?sort=`) sehingga tautan bisa dibagikan.
- Urutan: default, judul A–Z, bagian terbanyak, durasi terpendek.
- Tampilan grid atau list (preferensi tersimpan di browser).
- Paginasi 24 modul per halaman dan tombol reset filter.

### Pencarian global (overlay)
- Dibuka lewat tombol topbar, `Ctrl+K`, atau tombol `/`.
- Mencakup judul modul **dan isi 4.205 bagian** (lebih dari 4 juta kata).
- Indeks pencarian (`assets/js/search-index.js`, ±1,4 MB) dimuat *malas* saat overlay pertama kali
  dibuka sehingga halaman awal tetap ringan.
- Navigasi keyboard (`↑` `↓` `Enter` `Esc`), sorotan `<mark>`, hasil modul + bagian dengan anchor
  `#section-N`, dan empty state untuk pencarian tanpa hasil.

### Halaman modul (`module/<slug>/`)
- Hero modul: badge kategori, ringkasan, jumlah bagian, estimasi durasi, jumlah kata.
- Tombol **Bookmark**, **Unduh .md** (Markdown asli arsip), dan **Cetak** (stylesheet cetak khusus).
- Daftar isi (TOC) dengan filter ketikan, penanda posisi baca, dan subjudul; menjadi blok statis di
  atas artikel pada tablet/ponsel.
- Bilah posisi baca tipis di topbar.
- Blok kode dengan tombol **Salin**, tabel dapat digulir horizontal, gambar dengan **lightbox**
  (panah kiri/kanan, `Esc`, unduh gambar, klik latar untuk menutup).
- Navigasi modul sebelumnya/berikutnya dan breadcrumb.
- Modul khusus gambar (tanpa teks) menampilkan pemberitahuan + galeri gambar dengan lightbox.

### Learning path (`paths/`)
- 25 learning path: 9 *job role* dan 16 *skill path*, dikelompokkan di halaman indeks.
- Halaman detail menampilkan daftar modul berurutan beserta jumlah modul/bagian, tautan ke modul
  pertama, dan tautan ke katalog yang sudah terfilter.

### Bookmark (`bookmarks/`)
- Menyimpan modul dari kartu katalog, halaman modul, atau tombol di mana pun.
- Halaman khusus berisi kartu modul tersimpan, jumlahnya, dan empty state bila kosong.
- Disimpan di `localStorage` (`htb-portal-bookmarks-v1`) — hanya di browser/perangkat tersebut.
- Kunci lama dari versi sebelumnya (`htb-portal-progress-v1`, `htb-portal-recent-v1`) otomatis
  dibersihkan saat halaman dimuat; tidak ada UI progres yang tersisa.

### Lain-lain
- Tema gelap/terang (tersimpan di `htb-portal-theme`), preferensi grid/list (`htb-portal-view`).
- Modal pencarian & drawer sidebar untuk layar kecil; sidebar off-canvas di bawah 1080 px.
- Halaman 404 kustom (`404.html`) yang menemukan root situs secara otomatis.
- Aksesibilitas: landmark semantik, `aria-label`/`aria-pressed`, fokus terlihat, `alt` gambar dari
  sumber (fallback bila kosong), skip-link, dan atribut `lang="id"`.
- Keamanan: artikel dibersihkan dengan `sanitize-html` (script & event handler inline dibuang),
  iframe hanya dari host yang di-whitelist, tautan eksternal memakai `target="_blank"` +
  `rel="noopener noreferrer"`.
- Tanpa cookie, analytics, atau pelacakan; tidak ada backend.

---

## 2. Struktur proyek

```
htb-academy-portal/
├─ index.html              # Dashboard
├─ 404.html                # Halaman 404 kustom (mandiri)
├─ modules/index.html      # Katalog modul (search, filter, sort, paginasi)
├─ paths/                  # Indeks + 25 halaman detail learning path
├─ bookmarks/index.html    # Modul tersimpan (localStorage)
├─ module/<slug>/index.html# 359 halaman modul (356 berisi teks, 3 galeri gambar)
├─ downloads/<slug>.md     # 357 berkas Markdown asli untuk diunduh
├─ assets/
│  ├─ css/                 # main, components, pages, article, responsive
│  ├─ js/
│  │  ├─ app.js            # Semua interaksi (vanilla JS, tanpa dependensi)
│  │  ├─ catalog.js        # Data katalog (window.PORTAL, ~1,2 MB)
│  │  └─ search-index.js   # Indeks pencarian malas (window.PORTAL_SEARCH)
│  ├─ fonts/               # Inter + Space Grotesk (woff2 lokal)
│  ├─ img/                 # Favicon & logo learning path
│  └─ media/<2>/<16>.webp  # Gambar modul teroptimasi & terdeduplikasi
├─ tools/
│  ├─ build.mjs            # Scanner arsip + generator situs (scan → render)
│  ├─ optimize-images.py   # Optimasi gambar (Pillow + numpy)
│  ├─ check-site.mjs       # Pemeriksaan integritas statis
│  ├─ test-portal.mjs      # Uji end-to-end (playwright-core + Chrome lokal)
│  └─ size-report.mjs      # Laporan ukuran proyek (build/size-report.json)
├─ .nojekyll               # Agar GitHub Pages menyajikan berkas apa adanya
├─ .gitignore              # node_modules/, build/, log, artefak uji, secrets
├─ package.json            # Skrip build & dependensi pengembangan
├─ README.md
└─ DEPLOY.md               # Panduan unggah ke GitHub & aktivasi Pages
```

Direktori hasil build (`module/`, `paths/`, `modules/`, `bookmarks/`, `downloads/`, `assets/js/catalog.js`,
`assets/js/search-index.js`, `assets/media/`) di-commit bersama repositori agar GitHub Pages dapat
menyajikannya langsung. Jangan mengeditnya manual — perubahan akan tertimpa saat render ulang.

---

## 3. Materi yang terintegrasi

| Komponen | Jumlah |
| --- | --- |
| Modul unik | **359** (356 dengan teks + 3 khusus gambar) |
| Kategori | 4 — Defensive (198), Offensive (100), General (57), Purple (4) |
| Learning path | 25 (9 job role + 16 skill) |
| Bagian materi (section) | **4.205** |
| Kata dalam materi | ±4,29 juta |
| Estimasi waktu baca | ±19.497 menit (≈325 jam) |
| Referensi gambar Markdown | 12.198 (setelah deduplikasi: 12.195 berkas media) |
| Embed iframe (YouTube, LetsDefend, dll.) | 267 |
| Tautan eksternal | 11.917 |
| Berkas Markdown unduhan | 357 |

Tiga modul tanpa teks (hanya gambar) adalah **Malicious Document Analysis** (230 gambar),
**File Upload Attacks** (35 gambar), dan **Shells & Payloads** (29 gambar); ketiganya tetap dapat
dibaca sebagai galeri.

Selama build, 28 tag `<script>` mentah dari arsip dibuang, 22 gambar yang berkasnya tidak ada di
arsip diganti komponen fallback, dan 46 tautan relatif yang rusak dinormalisasi (tautan situs HTB
menjadi URL absolut `academy.hackthebox.com`, tautan mati dijadikan teks non-klik).

### Optimasi gambar
- Sumber: ±1.812,5 MB gambar arsip → **±362 MB** setelah optimasi (hemat ±80%).
- Deduplikasi berdasarkan SHA-1; 12.221 pekerjaan selesai tanpa gagal.
- WebP lossy kualitas 80 (logo 86) untuk sebagian besar gambar; PNG palet lossless 256 warna bila
  lebih kecil dan PSNR ≥ 34 dB; transparansi dipertahankan; GIF/WebP animasi/SVG/berkas yang malah
  membesar disalin apa adanya; lebar maksimum 1600 px (logo 640 px).

---

## 4. Teknologi & keterampilan

- **Front-end**: HTML5 statis, CSS3 modern (custom properties, grid, clamp, `color-mix`), JavaScript
  vanilla (ES5-compatible IIFE, tanpa framework), `localStorage`, IntersectionObserver-free scroll spy
  berbasis `requestAnimationFrame`.
- **Build**: Node.js ≥ 18 (ESM) — `markdown-it` (Markdown), `highlight.js` (sorotan sintaks),
  `sanitize-html` (pembersihan HTML), `cheerio` (manipulasi DOM saat build).
- **Gambar**: Python 3 + Pillow + numpy (konversi WebP, kuantisasi palet, PSNR, multi-proses).
- **Pengujian**: `playwright-core` mengendalikan Google Chrome lokal terhadap server statis khusus
  yang memasang situs di sub-path `/htb-academy-portal/` (meniru GitHub Pages project site) dan
  mengembalikan status 404 asli; `check-site.mjs` memeriksa tautan, aset, anchor, ID ganda, iframe,
  gambar yatim, dan atribut aksesibilitas di 393 halaman.
- **Desain**: sistem desain gelap kustom (latar `#070b10`, aksen lime `#9fef00`, font Inter +
  Space Grotesk yang di-host sendiri, ikon SVG inline), animasi halus, responsif penuh.
- **Publikasi**: GitHub Pages (branch `main`, folder root, `.nojekyll`, path relatif).

---

## 5. Pengembangan lokal

```powershell
cd "C:\Users\jk\Desktop\HTB\htb-academy-portal"

# Pratinjau lokal (disarankan — tautan direktori butuh HTTP)
npm run serve            # python -m http.server 8080 → http://localhost:8080
```

Membuka `index.html` langsung lewat `file://` hanya berfungsi untuk halaman root (dashboard, katalog,
learning path, bookmark); halaman `module/...` memerlukan server HTTP karena memakai tautan direktori.

### Membangun ulang dari arsip sumber

Arsip sumber (`HTB Academy All Modules`, ±4,1 GB) berada di luar folder proyek dan tidak pernah
di-commit. Jika arsip berubah:

```powershell
npm install              # sekali saja
npm run scan             # pindai arsip → build/scan.json + build/image-jobs.json
npm run images           # optimasi gambar (bisa dilanjutkan jika terputus)
npm run render           # tulis HTML, catalog.js, search-index.js, downloads/
npm run check            # pemeriksaan integritas statis (laporan di build/check-report.json)
npm run test             # uji end-to-end di Chrome (desktop + tablet + mobile + file://)
node tools/size-report.mjs   # laporan ukuran → build/size-report.json
```

Skrip `npm run build` menjalankan scan, render, dan (jika perlu) optimasi gambar sekaligus.
`build/` di-ignore oleh Git.

---

## 6. Ukuran proyek

Ringkasan dari `node tools/size-report.mjs` (tidak termasuk `tools/`, `node_modules/`, `build/`,
`.git/`, dan berkas dotfile):

| Komponen | Ukuran |
| --- | --- |
| **Total berkas yang dipublikasikan** | **±454 MB** (12.984 berkas, 476,3 MB dalam byte) |
| `assets/media/` (12.195 gambar teroptimasi) | 361,9 MB |
| `module/` (359 halaman HTML) | 55,9 MB |
| `downloads/` (357 Markdown) | 33,7 MB |
| `assets/` (CSS, JS, font, logo, ikon) | 2,1 MB |
| `paths/` (26 halaman) | 611 KB |
| Halaman root, `modules/`, `bookmarks/`, `404.html` | ±53 KB |

Berkas terbesar:

| Berkas | Ukuran |
| --- | --- |
| `assets/js/search-index.js` | 1,4 MB |
| `module/active-directory-enumeration-and-attacks/index.html` | 1,1 MB |
| `module/windows-kernel-telemetry-and-detection-techniques/index.html` | 824 KB |
| `module/privilege-escalation-tradecraft-analysis/index.html` | 798 KB |
| `downloads/active-directory-enumeration-and-attacks.md` | 735 KB |
| `assets/media/30/30614d993de50880.webp` | 656 KB |

Tidak ada berkas ≥ 10 MB; semua berkas jauh di bawah batas keras GitHub 100 MB dan total situs
berada di bawah batas 1 GB. Angka pasti selalu dapat dihasilkan ulang dengan `node tools/size-report.mjs`.

---

## 7. Hasil pengujian

- **Build/render**: 359 modul · 4.205 entri pencarian · 4.205 bagian · ±325 jam — sukses.
- **Integritas statis** (`tools/check-site.mjs`): **0 error**, 200 peringatan (hanya tautan eksternal
  `http://` dari konten sumber, dibatasi 200 oleh pelapor).
- **Uji browser end-to-end** (`tools/test-portal.mjs`): **243/243 pemeriksaan lulus** —
  dashboard, halaman modul, katalog (search/filter/sort/paginasi/URL sync/bookmark filter/view),
  learning path, bookmark (persistensi setelah reload & empty state), pembersihan kunci progres lama,
  tema, overlay pencarian (Ctrl+K, `/`, keyboard, indeks malas), modul galeri, modul terbesar (52
  bagian), 404, tablet 820×1180, ponsel 390×844, desktop lebar 1920×1080, serta `file://`.
  Telemetri: 0 error halaman, 0 error konsol, 0 permintaan lokal gagal, 0 respons 4xx/5xx tak
  disengaja, dan tidak ada overflow horizontal. 23 tangkapan layar tersimpan di `build/screenshots/`.
- **Ukuran**: tidak ada berkas melebihi 100 MB; `.gitignore` mengecualikan `node_modules/`,
  `build/`, log, artefak uji, dan berkas rahasia.

> Angka pemeriksaan statis terakhir (`build/check-report.json`): 393 halaman HTML, 4.205 entri
> pencarian, 12.195 berkas media, 0 media yatim, 12.198 gambar Markdown, 22 fallback gambar,
> 267 iframe, 0 `<script>` di artikel, 11.917 tautan eksternal, 294 gambar galeri.

---

## 8. Publikasi ke GitHub Pages

Ikuti langkah lengkap di [`DEPLOY.md`](DEPLOY.md). Ringkasnya:

```powershell
git init
git branch -M main
git add .
git status                 # pastikan node_modules/ dan build/ tidak ikut
git commit -m "Initial commit: HTB Academy learning portal"
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

Lalu di GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch →
Branch: `main` / `/ (root)` → Save**. Situs tersedia di `https://<USERNAME>.github.io/<REPO>/`.
Karena semua tautan relatif, situs juga berfungsi bila repositori bernama
`<USERNAME>.github.io`.

---

## 9. Catatan & batasan

- **Tiga modul hanya berisi gambar** (tanpa teks) sehingga tidak memiliki tombol unduh `.md`; materi
  ditampilkan sebagai galeri dengan lightbox.
- **Embed eksternal** (YouTube, LetsDefend, dll.) memerlukan koneksi internet dan dapat diblokir
  oleh kebijakan jaringan atau pemblokir konten. Tersedia tautan "Buka di tab baru" di bawah embed.
- **Gambar yang hilang dari arsip** (22 referensi) ditampilkan sebagai kotak fallback; tidak ada
  gambar rusak.
- **Tautan sumber yang mati** diubah menjadi teks non-klik; tautan eksternal lain mengarah ke situs
  pihak ketiga yang bisa berubah atau tidak dapat diakses (sebagian memakai `http://`).
- **Bookmark bersifat lokal** per browser/perangkat dan akan hilang bila data situs dibersihkan.
  Karena portal bisa dipakai bergantian di browser yang sama, bookmark juga terlihat oleh pengguna
  lain di browser tersebut. Tidak ada sinkronisasi akun.
- **Tanpa backend**: pencarian berjalan sepenuhnya di sisi klien; indeks pencarian berukuran ±1,4 MB
  dimuat saat overlay pencarian pertama kali dibuka.
- **`file://`**: hanya halaman root yang dapat dibuka langsung; gunakan server HTTP lokal untuk
  navigasi modul.
- **Bahasa**: antarmuka berbahasa Indonesia, sedangkan isi materi tetap dalam bahasa Inggris asli
  dari arsip (tidak diubah).
- **Hak cipta/konten**: materi dan gambar berasal dari arsip HTB Academy. Sebelum mempublikasikan
  repositori secara **publik**, pertimbangkan aspek hak cipta/ToS; alternatifnya gunakan repositori
  privat dengan GitHub Pro atau host statis privat.
- **Batas GitHub Pages**: repositori disarankan ≤ 1 GB (proyek ini ±454 MB), berkas < 100 MB
  (terbesar 1,4 MB), situs ≤ 1 GB, bandwidth ±100 GB/bulan (soft limit), dan ±10 build/jam.
- **Jangan pernah meng-commit** arsip sumber ±4,1 GB, `node_modules/`, `build/`, token, atau berkas
  rahasia. `.gitignore` sudah menanganinya, tetapi tetap periksa `git status` sebelum commit.
