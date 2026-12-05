# Sistem Review Film Menggunakan TMDB API (Kelompok 1)

Aplikasi konsol untuk mengelola review film dan mengambil informasi film melalui TMDB API. Server dibuat menggunakan modul bawaan Node.js (`http`, `fs/promises`, dan `path`), tanpa framework eksternal.


## Anggota kelompok

- Muhammad Ra'id Dzaky — F5512520042
- Graselia Gaharu Palunsu — F5512520073
- Putri Alma Rizki


## Struktur proyek

- `server-film.js` — server HTTP, endpoint CRUD review, dan integrasi TMDB.
- `client-film.js` — antarmuka client berbasis terminal dengan 8 menu.
- `data/reviews.json` — penyimpanan data review lokal (awal: array kosong).
- `package.json` — metadata dan perintah menjalankan aplikasi.

## Persyaratan

- Node.js 18 atau lebih baru.
- API key TMDB.
- Koneksi internet untuk fitur TMDB.

## Menjalankan aplikasi

1. Buka terminal pada folder proyek.
2. Atur API key TMDB sebagai environment variable.

   **PowerShell:**
   ```powershell
   $env:TMDB_API_KEY="ISI_API_KEY_TMDB"
   ```

   **Linux/macOS:**
   ```bash
   export TMDB_API_KEY="ISI_API_KEY_TMDB"
   ```

3. Jalankan server pada terminal pertama:
   ```bash
   npm start
   ```
   atau `node server-film.js`.
4. Jalankan client pada terminal kedua:
   ```bash
   npm run client
   ```
   atau `node client-film.js`.

Server berjalan pada `http://localhost:3000`.

## Endpoint utama

### Review lokal

- `GET /reviews` — menampilkan semua review.
- `GET /reviews?judulFilm=judul` — mencari review berdasarkan judul film.
- `GET /reviews/:id` — menampilkan detail review.
- `POST /reviews` — menambahkan review.
- `PUT /reviews/:id` — mengubah review.
- `DELETE /reviews/:id` — menghapus review.

Field wajib untuk POST/PUT: `judulFilm` (string), `namaReviewer` (string), `rating` (angka 0–5), dan `komentar` (string). Rating harus dikirim sebagai angka JSON, bukan teks angka.

### TMDB

- `GET /tmdb/search?query=judul` — mencari film.
- `GET /tmdb/popular` — menampilkan film populer.
- `GET /tmdb/movie/:id` — detail film, genre, durasi, review lokal yang judulnya cocok, jumlah review lokal, dan rata-rata rating lokal.

Permintaan ke TMDB memiliki batas waktu 20 detik. API key tidak ditulis langsung di dalam kode; aplikasi membacanya dari `TMDB_API_KEY`.

## Catatan

- Data review disimpan secara lokal di `data/reviews.json`.
- Pencocokan review lokal dengan film TMDB menggunakan kesamaan judul film tanpa membedakan huruf besar/kecil.
- Fitur TMDB memerlukan API key yang valid dan koneksi internet.
