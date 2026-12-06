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
- Pengaturan masa berlaku token JWT.
- Pembatasan akses endpoint admin berdasarkan role pengguna.
- Password pengguna disimpan dalam bentuk hash menggunakan bcryptjs.

### 4. Hak Akses Pengguna

Aplikasi memiliki dua role pengguna:

- **User:** Mengakses fitur review film sesuai ketentuan autentikasi dan hak akses yang diterapkan.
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

### 6. Integrasi Open-Meteo API

Aplikasi terintegrasi dengan Open-Meteo API untuk memperoleh informasi cuaca berdasarkan nama kota.

Fitur Open-Meteo meliputi:
- Pencarian lokasi berdasarkan nama kota menggunakan Geocoding API.
- Menampilkan informasi cuaca saat ini berdasarkan koordinat lokasi.
- Menampilkan nama kota dan negara.
- Menampilkan koordinat latitude dan longitude.
- Menampilkan waktu pengambilan data cuaca.
- Menampilkan suhu dalam derajat Celsius.
- Menampilkan kecepatan angin dalam km/jam.
- Menampilkan kode cuaca dari Open-Meteo.

Open-Meteo merupakan public API yang tidak memerlukan API Key. Request menggunakan batas waktu 10 detik untuk mencegah proses berjalan terlalu lama.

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
| `JWT_EXPIRES_IN` | Menentukan masa berlaku token JWT. |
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

### Open-Meteo

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/weather?kota=Palu` | Menampilkan informasi cuaca saat ini berdasarkan nama kota |

Endpoint cuaca dilindungi API Key dan JWT. Parameter `kota` wajib diisi. Server menggunakan Open-Meteo Geocoding API untuk mendapatkan koordinat kota, kemudian mengambil data cuaca berdasarkan koordinat tersebut.

Jika kota tidak ditemukan, server mengembalikan HTTP 404.

## Dokumentasi Keamanan API

Aplikasi menggunakan API Key dan JSON Web Token (JWT) untuk membatasi akses serta melakukan autentikasi dan otorisasi pengguna.

### 1. API Key

Setiap request ke API harus menyertakan API Key yang sesuai dengan konfigurasi server.

Header yang digunakan:

```http
x-api-key: API_KEY_ANDA
```

Jika API Key tidak disertakan atau nilainya tidak valid, server akan menolak request dengan HTTP 401.

Contoh respons berdasarkan pengujian:

```json
{
  "error": "API Key tidak valid atau tidak ditemukan"
}
```

### 2. Autentikasi JWT

Pengguna melakukan login melalui endpoint:

```http
POST /login
```

Login menggunakan username dan password yang telah terdaftar. Password pengguna disimpan dalam bentuk hash menggunakan bcryptjs.

Jika autentikasi berhasil, server memberikan token JWT yang digunakan untuk mengakses endpoint yang memerlukan autentikasi.

Token dikirim melalui header Authorization dengan format:

```http
Authorization: Bearer TOKEN_JWT
```

Jika token tidak disertakan, server akan memberikan respons HTTP 401.

Contoh respons:

```json
{
  "error": "Token JWT tidak ditemukan"
}
```

Token yang tidak valid atau telah kedaluwarsa juga akan ditolak dengan HTTP 401.

Contoh respons:

```json
{
  "error": "Token JWT tidak valid atau kedaluwarsa"
}
```

### 3. Masa Berlaku Token JWT

Token JWT memiliki masa berlaku yang ditentukan melalui environment variable `JWT_EXPIRES_IN`.

Setelah masa berlaku token berakhir, token tidak dapat digunakan lagi untuk mengakses endpoint yang memerlukan autentikasi.

Pengujian token kedaluwarsa dilakukan dengan membuat token JWT yang memiliki masa berlaku satu detik, kemudian mengirim request setelah token melewati masa berlakunya.

Hasil pengujian menunjukkan server memberikan HTTP 401 dengan pesan:

```json
{
  "error": "Token JWT tidak valid atau kedaluwarsa"
}
```

Pengujian ini menunjukkan bahwa server dapat menolak token JWT yang telah kedaluwarsa.

### 4. Role dan Authorization

Aplikasi memiliki dua role pengguna:

- `user`: pengguna biasa yang dapat mengakses fitur sesuai hak aksesnya.
- `admin`: administrator yang memiliki hak akses ke endpoint khusus admin.

Endpoint khusus admin:

```http
GET /admin/users
```

Endpoint tersebut hanya dapat diakses oleh pengguna dengan role admin.

Jika pengguna biasa mencoba mengakses endpoint admin, server akan memberikan respons HTTP 403.

Contoh respons berdasarkan pengujian:

```json
{
  "error": "Anda tidak memiliki hak akses ke endpoint ini"
}
```

Pengujian dilakukan dengan membandingkan akses menggunakan token JWT milik user dan admin. User ditolak saat mengakses endpoint admin, sedangkan admin dapat mengakses endpoint tersebut.

### 5. Ringkasan Respons Keamanan

| Status HTTP | Kondisi |
|---|---|
| 200 | Request berhasil |
| 201 | Data berhasil dibuat |
| 204 | Data berhasil dihapus tanpa mengembalikan isi respons |
| 400 | Request atau data yang dikirim tidak valid |
| 401 | API Key atau autentikasi JWT tidak valid |
| 403 | Pengguna tidak memiliki hak akses |
| 404 | Resource atau endpoint tidak ditemukan |

Status HTTP digunakan untuk menunjukkan hasil request dan membantu client mengetahui apakah request berhasil atau ditolak oleh server.

## Pengujian API

Pengujian endpoint dilakukan menggunakan Postman dan PowerShell dengan beberapa skenario:

1. Login menggunakan username dan password yang benar.
2. Login menggunakan password yang salah.
3. Mengakses endpoint review menggunakan token JWT yang valid.
4. Menambahkan review film baru.
5. Mengakses endpoint tanpa API Key.
6. Mengakses endpoint menggunakan API Key yang salah.
7. Mengakses endpoint tanpa token JWT.
8. Mengakses endpoint menggunakan token JWT yang tidak valid.
9. Mengakses endpoint menggunakan token JWT yang telah kedaluwarsa.
10. Menguji pembatasan akses user ke endpoint admin.
11. Mengakses endpoint admin menggunakan akun dengan role admin.
12. Menampilkan detail review berdasarkan ID.
13. Memperbarui data review.
14. Menghapus data review.
15. Memastikan review yang telah dihapus tidak dapat ditemukan kembali.
16. Menguji fitur pencarian film melalui TMDB API.
17. Menguji fitur daftar film populer dan detail film melalui TMDB API.
18. Menguji integrasi Open-Meteo berdasarkan nama kota.
19. Menguji endpoint cuaca menggunakan token JWT yang valid.
20. Menguji endpoint cuaca tanpa token JWT.
21. Menguji endpoint cuaca menggunakan API Key yang tidak valid.
22. Menguji pencarian kota yang tidak ditemukan pada Open-Meteo.

Pengujian dilakukan untuk memastikan endpoint berjalan sesuai fungsi serta mekanisme keamanan, autentikasi, dan otorisasi dapat diterapkan dengan baik.

## Struktur Project

```text
Project-Based-2-Film-Review-API/
├── data/
│   ├── reviews.json
│   └── users.json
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
