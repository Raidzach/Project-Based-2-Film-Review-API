# Sistem Review Film Kelompok 1

Sistem Review Film merupakan aplikasi berbasis Node.js yang digunakan untuk mengelola ulasan film melalui REST API. Aplikasi ini menyediakan fitur CRUD review film, registrasi dan login pengguna, autentikasi menggunakan JSON Web Token (JWT), pengamanan akses menggunakan API Key, serta integrasi dengan The Movie Database (TMDB) API untuk memperoleh informasi film.

## Identitas Kelompok

| Nama | NIM |
|---|---|
| Muhammad Ra'id Dzaky | F5512520042 |
| Graselia Gaharu Palunsu | F5512520073 |
| Putri Alma Rizki | F5512520077 |

## Teknologi yang Digunakan

- Node.js versi 18 atau lebih baru
- HTTP Module
- REST API
- JSON
- The Movie Database (TMDB) API
- dotenv
- bcryptjs
- jsonwebtoken
- Postman
- Git dan GitHub

## Fitur Aplikasi

### 1. Manajemen Review Film

Aplikasi menyediakan fitur untuk mengelola data review film, meliputi:

- Menampilkan seluruh review film.
- Mencari review berdasarkan judul film.
- Menampilkan detail review berdasarkan ID.
- Menambahkan review film baru.
- Memperbarui review film.
- Menghapus review film.

Data review disimpan dalam file JSON lokal, yaitu `data/reviews.json`.

Data review memiliki beberapa field, yaitu:

- `judulFilm`: Judul film yang diulas.
- `namaReviewer`: Nama orang yang memberikan review.
- `rating`: Nilai rating film dalam rentang 0 hingga 5.
- `komentar`: Komentar atau ulasan terhadap film.

### 2. Registrasi dan Login

Aplikasi menyediakan fitur registrasi dan login pengguna.

- Registrasi pengguna baru.
- Login menggunakan username dan password.
- Password disimpan dalam bentuk hash menggunakan bcryptjs.
- Login menghasilkan token JWT yang digunakan untuk mengakses endpoint yang memerlukan autentikasi.

### 3. Keamanan API

Aplikasi menerapkan beberapa mekanisme keamanan, yaitu:

- API Key untuk memvalidasi akses ke API.
- JWT untuk autentikasi pengguna.
- Validasi token JWT pada endpoint yang memerlukan autentikasi.
- Pembatasan akses endpoint admin berdasarkan role pengguna.

### 4. Hak Akses Pengguna

Aplikasi memiliki dua role pengguna:

- **User:** Mengakses fitur review film sesuai ketentuan autentikasi yang diterapkan.
- **Admin:** Memiliki akses ke endpoint khusus admin, termasuk melihat daftar pengguna.

Endpoint admin hanya menampilkan informasi pengguna yang diperlukan dan tidak menampilkan password maupun password hash.

### 5. Integrasi TMDB API

Aplikasi terintegrasi dengan The Movie Database (TMDB) API untuk memperoleh informasi film.

Fitur TMDB meliputi:

- Pencarian film berdasarkan kata kunci.
- Menampilkan daftar film populer.
- Menampilkan detail film berdasarkan ID TMDB.
- Menampilkan informasi film seperti judul, ID TMDB, rating TMDB, dan poster.
- Menampilkan review lokal yang memiliki judul sama dengan film TMDB.
- Menampilkan jumlah review lokal dan rata-rata rating lokal pada detail film.

Request ke TMDB menggunakan API Key yang disimpan dalam environment variable `TMDB_API_KEY`.

Permintaan ke TMDB memiliki batas waktu 20 detik untuk mencegah request berjalan terlalu lama.

## Persyaratan

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js versi 18 atau lebih baru.
- npm.
- Git jika melakukan clone repository.
- API Key TMDB untuk menggunakan fitur pencarian dan informasi film.
- Koneksi internet untuk mengakses TMDB API.

## Instalasi

Clone repository:

```bash
git clone https://github.com/gpalunsu-sketch/Project-Based-2-Film-Review-API.git
```

Masuk ke folder project:

```bash
cd Project-Based-2-Film-Review-API
```

Install dependencies:

```bash
npm install
```

## Konfigurasi Environment Variable

Buat file `.env` pada direktori utama project dan isi dengan konfigurasi berikut:

```env
PORT=3000
API_KEY=isi_api_key
JWT_SECRET=isi_jwt_secret
JWT_EXPIRES_IN=1h
TMDB_API_KEY=isi_api_key_tmdb
```

Keterangan:

| Environment Variable | Fungsi |
|---|---|
| `PORT` | Menentukan port server. Default aplikasi adalah 3000. |
| `API_KEY` | API Key untuk validasi akses ke API. |
| `JWT_SECRET` | Secret key untuk membuat dan memverifikasi token JWT. |
| `JWT_EXPIRES_IN` | Menentukan masa berlaku token JWT. Default adalah 1 jam. |
| `TMDB_API_KEY` | API Key untuk mengakses TMDB API. |

Ganti nilai konfigurasi sesuai kebutuhan. Jangan membagikan file `.env` yang berisi secret atau API Key ke publik.

## Menjalankan Aplikasi

### Menjalankan Server

Jalankan perintah berikut pada terminal di folder project:

```bash
npm start
```

Server berjalan pada alamat:

```text
http://localhost:3000
```

Port server dapat disesuaikan melalui environment variable `PORT`.

### Menjalankan Client

Buka terminal baru pada direktori project, kemudian jalankan:

```bash
npm run client
```

Client menyediakan interaksi melalui terminal dan menggunakan API Key serta token JWT untuk melakukan request ke server.

## Daftar Endpoint API

Seluruh endpoint API menggunakan validasi API Key. Endpoint yang membutuhkan autentikasi juga harus menyertakan token JWT.

### Autentikasi

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/register` | Registrasi pengguna baru |
| POST | `/login` | Login pengguna dan memperoleh token JWT |

### Review Film

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/reviews` | Menampilkan seluruh review |
| GET | `/reviews?judulFilm=judul` | Mencari review berdasarkan judul film |
| GET | `/reviews/:id` | Menampilkan review berdasarkan ID |
| POST | `/reviews` | Menambahkan review baru |
| PUT | `/reviews/:id` | Memperbarui review berdasarkan ID |
| DELETE | `/reviews/:id` | Menghapus review berdasarkan ID |

Field yang digunakan untuk menambahkan atau memperbarui review:

- `judulFilm` berupa string.
- `namaReviewer` berupa string.
- `rating` berupa angka valid dalam rentang 0 hingga 5.
- `komentar` berupa string.

### Admin

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/admin/users` | Menampilkan daftar pengguna khusus admin |

### TMDB

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/tmdb/search?query=judul` | Mencari film berdasarkan kata kunci |
| GET | `/tmdb/popular` | Menampilkan daftar film populer |
| GET | `/tmdb/movie/:id` | Menampilkan detail film berdasarkan ID TMDB |

Endpoint detail film TMDB juga menampilkan review lokal yang judulnya sesuai dengan judul film, jumlah review lokal, dan rata-rata rating lokal.

## Pengujian API

Pengujian endpoint dilakukan menggunakan Postman dengan beberapa skenario:

1. Login menggunakan username dan password yang benar.
2. Mengakses endpoint review menggunakan token JWT.
3. Menambahkan review film baru.
4. Mengakses endpoint tanpa token JWT.
5. Mengakses endpoint menggunakan API Key yang salah.
6. Mengakses endpoint menggunakan token JWT yang tidak valid.
7. Menguji pembatasan akses user ke endpoint admin.
8. Mengakses endpoint admin menggunakan akun dengan role admin.
9. Menampilkan detail review berdasarkan ID.
10. Memperbarui data review.
11. Menghapus data review.
12. Memastikan review yang telah dihapus tidak dapat ditemukan kembali.

Pengujian dilakukan untuk memastikan endpoint berjalan sesuai fungsi serta mekanisme keamanan dan autentikasi dapat diterapkan dengan baik.

## Struktur Project

```text
Project-Based-2-Film-Review-API/
├── data/
│   └── reviews.json
├── server-film.js
├── client-film.js
├── package.json
├── package-lock.json
├── .env
├── .gitignore
└── README.md
```

File `.env` berisi konfigurasi rahasia dan tidak boleh dibagikan ke repository publik.

## Repository

GitHub Repository:

https://github.com/gpalunsu-sketch/Project-Based-2-Film-Review-API

---

Project ini dikembangkan sebagai bagian dari tugas Project Based 2 dengan menerapkan pengelolaan data review film, integrasi API eksternal, autentikasi pengguna, keamanan API, serta pengelolaan source code menggunakan Git dan GitHub.
