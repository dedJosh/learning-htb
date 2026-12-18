# Panduan Publikasi ke GitHub Pages

Portal ini adalah situs statis murni (HTML + CSS + JavaScript + gambar). Tidak ada backend,
database, atau proses build di sisi server. Folder yang di-publish adalah **root repositori**.

> `.gitignore` sudah mengecualikan `node_modules/`, `build/` (scan, log, screenshot, hasil uji),
> dan berkas sementara. Arsip sumber `HTB Academy All Modules` (±4,1 GB) berada **di luar**
> folder proyek ini dan tidak boleh ikut di-commit.

---

## 1. Prasyarat

- [Git](https://git-scm.com/downloads) terpasang di komputer.
- Akun GitHub (gratis).
- Repositori dibuat **Public** agar GitHub Pages gratis tersedia
  (paket GitHub Free hanya mengaktifkan Pages untuk repositori publik).

## 2. Buat repositori kosong di GitHub

1. Buka <https://github.com/new>.
2. Isi **Repository name**, misalnya `htb-academy-portal`.
3. Pilih **Public**.
4. Jangan centang *Add a README*, *.gitignore*, atau *license* (repositori harus kosong).
5. Klik **Create repository**.

## 3. Unggah proyek dari folder lokal

Buka PowerShell di folder proyek:

```powershell
cd "C:\Users\jk\Desktop\HTB\htb-academy-portal"

git init
git branch -M main
git add .
git status                 # periksa: node_modules/ dan build/ TIDAK boleh muncul
git commit -m "Initial commit: HTB Academy learning portal"
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

Ganti `<USERNAME>` dan `<REPO>` sesuai akun dan nama repositori Anda.
Jika diminta login, gunakan **Git Credential Manager** (bawaan Git for Windows) atau
*Personal Access Token* dengan izin `repo`.

> **Jangan** mengunggah lewat tombol *Add file → Upload files* di web GitHub untuk proyek ini:
> unggahan web dibatasi 100 berkas per kali unggah dan 25 MB per berkas, sedangkan portal memiliki
> ribuan berkas gambar. Gunakan Git CLI seperti di atas.

### Opsi: repositori sudah pernah dibuat

```powershell
git remote -v             # pastikan origin benar
git push -u origin main
```

## 4. Aktifkan GitHub Pages

1. Buka repositori di GitHub → tab **Settings**.
2. Di sidebar kiri klik **Pages**.
3. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
4. Pada **Branch**, pilih `main` dan folder `/ (root)`, lalu klik **Save**.
5. Tunggu 1–3 menit. Di bagian atas halaman *Pages* akan muncul tautan:
   `https://<USERNAME>.github.io/<REPO>/`

Berkas `.nojekyll` di root repositori sudah disertakan agar GitHub Pages menyajikan semua
berkas apa adanya (tanpa pemrosesan Jekyll). Halaman `404.html` otomatis dipakai untuk alamat
yang tidak ditemukan.

### Jika nama repositori `<USERNAME>.github.io`

Situs akan tersedia di `https://<USERNAME>.github.io/` (tanpa subfolder). Semua tautan di dalam
portal memakai **path relatif**, sehingga keduanya (subfolder maupun root) berfungsi tanpa
perubahan apa pun.

## 5. Verifikasi setelah publikasi

1. Buka URL Pages, pastikan dashboard tampil dengan tema gelap.
2. Klik **Modul** → cari `sql`, filter kategori, buka satu modul, klik tombol **Bookmark**.
3. Muat ulang halaman: daftar bookmark harus tetap tersimpan di halaman **Bookmark** (Local Storage browser, khusus browser/perangkat tersebut).
4. Buka `https://<USERNAME>.github.io/<REPO>/module/tidak-ada/` → harus muncul halaman 404 kustom.
5. Buka DevTools → tab **Console** dan **Network**: tidak boleh ada error 404 untuk aset lokal.
6. Jika baru saja push pembaruan tetapi situs belum berubah, tunggu 1–5 menit (cache CDN GitHub
   Pages) lalu lakukan *hard refresh* (`Ctrl+F5`).

## 6. Memperbarui situs

- **Perubahan tampilan/JS/CSS**: cukup edit berkas terkait (`assets/`, halaman root), `git add`, `git commit`, `git push`.
- **Materi & halaman modul** dihasilkan oleh `tools/build.mjs`; jangan mengedit `module/`, `paths/`, `modules/`, `bookmarks/`, `downloads/`, atau `assets/js/catalog.js` secara manual karena akan tertimpa saat render ulang.
- **Membangun ulang dari arsip sumber** (hanya jika arsip sumber berubah):

  ```powershell
  npm install                 # sekali saja
  npm run scan                # memindai arsip → build/scan.json + build/image-jobs.json
  npm run images              # optimasi gambar (Python + Pillow + numpy), bisa dilanjutkan jika terputus
  npm run render              # menulis HTML, catalog.js, search-index.js, downloads/
  node tools/check-site.mjs   # pemeriksaan integritas statis
  node tools/test-portal.mjs  # uji browser end-to-end (butuh Chrome lokal)
  ```

  `build/` tidak di-commit, jadi `npm run render` hanya bisa dijalankan di komputer yang masih
  memiliki `build/scan.json` dan `build/image-results.jsonl` (atau jalankan `npm run build` penuh
  dengan arsip sumber tersedia).

## 7. Batasan GitHub Pages & tips

| Hal | Batas / rekomendasi GitHub |
| --- | --- |
| Ukuran repositori sumber | disarankan ≤ 1 GB (batas keras per berkas 100 MB, peringatan di 50 MB) |
| Ukuran situs yang dipublikasikan | ≤ 1 GB |
| Bandwidth | ±100 GB/bulan (soft limit) |
| Build | 10 build/jam untuk Pages dari branch (soft limit) |
| Ukuran berkas di portal ini | lihat bagian "Ukuran proyek" di `README.md` |

- Jangan pernah menjalankan `git add -f` pada folder arsip sumber atau `node_modules/`.
- Jangan menyimpan token, kredensial, atau `.env` di repositori.
- Jika suatu saat repositori mendekati batas 1 GB, gambar dapat dipindahkan ke host terpisah
  (misalnya objek storage/CDN) dan `src` gambar diarahkan ke sana; struktur situs tidak perlu berubah.
- Konten berlisensi: materi dan gambar berasal dari arsip HTB Academy. Untuk repositori **publik**,
  pertimbangkan kembali aspek hak cipta/ToS sebelum mempublikasikan materi berbayar secara terbuka;
  alternatifnya gunakan repositori privat dengan GitHub Pro atau host statis privat.

## 8. Rollback

Setiap push ke `main` langsung menggantikan versi yang disajikan. Untuk kembali ke versi sebelumnya:

```powershell
git log --oneline
git revert <commit-hash>
git push
```
