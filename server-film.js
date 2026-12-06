console.log(`
========================================
        IDENTITAS KELOMPOK
========================================
Muhammad Ra'id Dzaky       _ F5512520042
Graselia Gaharu Palunsu    _ F5512520073
Putri Alma Rizki           _ F5512520077
========================================
`);

require('dotenv').config();

const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'reviews.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

// Konfigurasi TMDB (API key diambil dari environment variable TMDB_API_KEY)
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p/w500';
const TMDB_TIMEOUT_MS = 20000;

// =========================================================================
// HELPER RESPONS & DATA PERSISTENCE
// =========================================================================
function kirimJSON(res, statusCode, data) {
    const body = JSON.stringify(data);
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body)
    });
    res.end(body);
}

function kirimError(res, statusCode, pesan) {
    kirimJSON(res, statusCode, { error: pesan });
}

function buatError(statusCode, pesan) {
    const err = new Error(pesan);
    err.statusCode = statusCode;
    return err;
}

async function bacaData() {
    try {
        const isi = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(isi);
    } catch (error) {
        return [];
    }
}

async function bacaDataPengguna() {
    try {
        const data = await fs.readFile(USERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }

        throw error;
    }
}

async function simpanDataPengguna(data) {
    await fs.writeFile(
        USERS_FILE,
        JSON.stringify(data, null, 2),
        'utf8'
    );
}

async function simpanData(data) {
    // Pastikan folder data/ ada sebelum menulis file
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

function bacaBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', (chunk) => { body += chunk; });
        req.on('end', () => {
            if (body === '') return resolve(null);
            try {
                resolve(JSON.parse(body));
            } catch (err) {
                reject(buatError(400, 'Body request bukan JSON yang valid'));
            }
        });
        req.on('error', reject);
    });
}

// =========================================================================
// VALIDASI FIELD (Sesuai Ketentuan Tugas: Minimal 4 field & Number Valid)
// =========================================================================
const FIELD_WAJIB = ['judulFilm', 'namaReviewer', 'rating', 'komentar'];

function validasiReview(input) {
    if (input === null || typeof input !== 'object' || Array.isArray(input)) {
        return 'Input harus berupa objek JSON';
    }
    
    const kurang = FIELD_WAJIB.filter(field => input[field] === undefined || input[field] === null);
    if (kurang.length > 0) {
        return `Field wajib belum diisi: ${kurang.join(', ')}`;
    }

    if (typeof input.judulFilm !== 'string' || input.judulFilm.trim() === '' ||
        typeof input.namaReviewer !== 'string' || input.namaReviewer.trim() === '' ||
        typeof input.komentar !== 'string' || input.komentar.trim() === '') {
        return 'Field judulFilm, namaReviewer, dan komentar harus berupa string non-kosong';
    }

    const ratingVal = input.rating;
    if (typeof ratingVal !== 'number' || !Number.isFinite(ratingVal) || ratingVal < 0 || ratingVal > 5) {
        return 'Field rating harus berupa angka valid dengan rentang 0 hingga 5';
    }

    return null;
}

// =========================================================================
// HANDLER ENDPOINT (/reviews)
// =========================================================================
async function daftarReview(req, res, urlObj) {
    const data = await bacaData();
    const judulFilter = urlObj.searchParams.get('judulFilm');

    if (judulFilter) {
        const hasil = data.filter(item => 
            item.judulFilm.toLowerCase().includes(judulFilter.toLowerCase())
        );
        return kirimJSON(res, 200, hasil);
    }

    kirimJSON(res, 200, data);
}

async function detailReview(req, res, id) {
    const data = await bacaData();
    const item = data.find(d => d.id === id);
    if (!item) return kirimError(res, 404, `Review dengan id ${id} tidak ditemukan`);
    kirimJSON(res, 200, item);
}

async function tambahReview(req, res) {
    try {
        const input = await bacaBody(req);
        const pesanError = validasiReview(input);
        if (pesanError) return kirimError(res, 400, pesanError);

        const data = await bacaData();
        const reviewBaru = {
            id: data.length > 0 ? data[data.length - 1].id + 1 : 1,
            judulFilm: input.judulFilm.trim(),
            namaReviewer: input.namaReviewer.trim(),
            rating: input.rating,
            komentar: input.komentar.trim()
        };

        data.push(reviewBaru);
        await simpanData(data);
        kirimJSON(res, 201, reviewBaru);
    } catch (err) {
        kirimError(res, err.statusCode || 500, err.message);
    }
}

async function ubahReview(req, res, id) {
    try {
        const input = await bacaBody(req);
        const pesanError = validasiReview(input);
        if (pesanError) return kirimError(res, 400, pesanError);

        const data = await bacaData();
        const index = data.findIndex(d => d.id === id);
        if (index === -1) return kirimError(res, 404, `Review dengan id ${id} tidak ditemukan`);

        data[index] = {
            id: id,
            judulFilm: input.judulFilm.trim(),
            namaReviewer: input.namaReviewer.trim(),
            rating: input.rating,
            komentar: input.komentar.trim()
        };

        await simpanData(data);
        kirimJSON(res, 200, data[index]);
    } catch (err) {
        kirimError(res, err.statusCode || 500, err.message);
    }
}

async function hapusReview(req, res, id) {
    const data = await bacaData();
    const index = data.findIndex(d => d.id === id);
    if (index === -1) return kirimError(res, 404, `Review dengan id ${id} tidak ditemukan`);

    data.splice(index, 1);
    await simpanData(data);
    res.writeHead(204);
    res.end();
}

// =========================================================================
// HANDLER ENDPOINT (/tmdb)
// =========================================================================

async function panggilTMDB(endpoint, params = {}) {
    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
        throw buatError(
            500,
            'TMDB_API_KEY belum diatur di environment'
        );
    }

    const url = new URL(TMDB_BASE + endpoint);

    url.searchParams.set('api_key', apiKey);
    url.searchParams.set('language', 'id-ID');

    for (const [k, v] of Object.entries(params)) {
        url.searchParams.set(k, v);
    }

    let resp;

    try {
        resp = await fetch(url, {
            signal: AbortSignal.timeout(TMDB_TIMEOUT_MS)
        });
    } catch (e) {
        if (e.name === 'TimeoutError' || e.name === 'AbortError') {
            throw buatError(504, 'Permintaan ke TMDB melewati batas waktu 20 detik');
        }
        throw buatError(502, 'Gagal menghubungi server TMDB');
    }

    if (resp.status === 404) {
        throw buatError(404, 'Data tidak ditemukan di TMDB');
    }

    if (resp.status === 401) {
        throw buatError(500, 'API key TMDB tidak valid');
    }

    if (!resp.ok) {
        throw buatError(
            502,
            `TMDB mengembalikan error ${resp.status}`
        );
    }

    return resp.json();
}

// Mengambil informasi utama film dari respons TMDB
function ringkasFilm(f) {
    return {
        tmdbId: f.id,
        judul: f.title,
        tanggalRilis: f.release_date || null,
        ratingTMDB: f.vote_average,
        sinopsis: f.overview,
        poster: f.poster_path
            ? TMDB_IMG + f.poster_path
            : null
    };
}

// Memetakan hasil pencarian/populer dan menyiapkan atribut review lokal.
function petakanFilmPencarian(film) {
    return {
        ...ringkasFilm(film),
        judulAsli: film.original_title || null,
        jumlahReviewLokal: 0,
        rataRataRatingLokal: null
    };
}

// GET /tmdb/search?query=judul
// Mencari film berdasarkan judul
async function cariFilmTMDB(req, res, urlObj) {
    const query = urlObj.searchParams.get('query');

    if (!query || query.trim() === '') {
        return kirimError(
            res,
            400,
            'Parameter query wajib diisi, contoh: /tmdb/search?query=inception'
        );
    }

    const hasil = await panggilTMDB('/search/movie', {
        query: query.trim()
    });

    kirimJSON(
        res,
        200,
        hasil.results.map(petakanFilmPencarian)
    );
}

// GET /tmdb/popular
// Menampilkan daftar film populer dari TMDB
async function filmPopulerTMDB(req, res) {
    const hasil = await panggilTMDB('/movie/popular');

    kirimJSON(
        res,
        200,
        hasil.results.map(petakanFilmPencarian)
    );
}

// GET /tmdb/movie/:id
// Menampilkan detail film beserta review lokal yang judulnya cocok
async function detailFilmTMDB(req, res, id) {
    const film = await panggilTMDB(`/movie/${id}`);

    const reviews = await bacaData();

    const reviewLokal = reviews.filter(r =>
        String(r.judulFilm).toLowerCase() === film.title.toLowerCase()
    );
    const jumlahReviewLokal = reviewLokal.length;
    const rataRataRatingLokal = jumlahReviewLokal > 0
        ? Number((reviewLokal.reduce((total, review) => total + review.rating, 0) / jumlahReviewLokal).toFixed(1))
        : null;

    kirimJSON(res, 200, {
        ...ringkasFilm(film),
        genre: Array.isArray(film.genres) ? film.genres.map(g => g.name) : [],
        durasiMenit: film.runtime || null,
        jumlahReviewLokal,
        rataRataRatingLokal,
        reviewLokal
    });
}

// Router khusus untuk endpoint TMDB
async function routerTMDB(req, res, urlObj, segmen) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');

        return kirimError(
            res,
            405,
            `Method ${req.method} tidak didukung pada endpoint ini`
        );
    }

    try {
        // Pencarian film berdasarkan judul
        if (
            segmen[1] === 'search' &&
            segmen.length === 2
        ) {
            return await cariFilmTMDB(req, res, urlObj);
        }

        // Daftar film populer
        if (
            segmen[1] === 'popular' &&
            segmen.length === 2
        ) {
            return await filmPopulerTMDB(req, res);
        }

        // Detail film berdasarkan ID TMDB
        if (
            segmen[1] === 'movie' &&
            segmen.length === 3
        ) {
            const id = Number(segmen[2]);

            if (!Number.isInteger(id) || id < 1) {
                return kirimError(
                    res,
                    400,
                    'id harus berupa bilangan bulat positif'
                );
            }

            return await detailFilmTMDB(req, res, id);
        }

        return kirimError(
            res,
            404,
            'Endpoint TMDB tidak ditemukan'
        );

    } catch (err) {
        kirimError(
            res,
            err.statusCode || 500,
            err.message
        );
    }
}


 // =========================================================================
 // HANDLER AUTENTIKASI PENGGUNA
 // =========================================================================

async function registrasiPengguna(req, res) {
    try {
        const input = await bacaBody(req);

        if (!input || !input.username || !input.password) {
            return kirimError(
                res,
                400,
                'Username dan password wajib diisi'
            );
        }

        const username = input.username.trim();

        if (username.length < 3) {
            return kirimError(
                res,
                400,
                'Username minimal 3 karakter'
            );
        }

        if (input.password.length < 8) {
            return kirimError(
                res,
                400,
                'Password minimal 8 karakter'
            );
        }

        const pengguna = await bacaDataPengguna();

        const sudahAda = pengguna.find(
            item => item.username.toLowerCase() === username.toLowerCase()
        );

        if (sudahAda) {
            return kirimError(
                res,
                409,
                'Username sudah terdaftar'
            );
        }

        const passwordHash = await bcrypt.hash(input.password, 10);

        const penggunaBaru = {
            id: pengguna.length > 0
                ? pengguna[pengguna.length - 1].id + 1
                : 1,
            username: username,
            passwordHash: passwordHash,
            role: 'user'
        };

        pengguna.push(penggunaBaru);

        await simpanDataPengguna(pengguna);

        kirimJSON(res, 201, {
            pesan: 'Registrasi berhasil',
            pengguna: {
                id: penggunaBaru.id,
                username: penggunaBaru.username,
                role: penggunaBaru.role
            }
        });

    } catch (err) {
        kirimError(
            res,
            err.statusCode || 500,
            err.message
        );
    }
}

async function loginPengguna(req, res) {
    try {
        const input = await bacaBody(req);

        if (!input || !input.username || !input.password) {
            return kirimError(
                res,
                400,
                'Username dan password wajib diisi'
            );
        }

        const pengguna = await bacaDataPengguna();

        const akun = pengguna.find(
            item => item.username.toLowerCase() === input.username.trim().toLowerCase()
        );

        if (!akun) {
            return kirimError(
                res,
                401,
                'Username atau password salah'
            );
        }

        const passwordCocok = await bcrypt.compare(
            input.password,
            akun.passwordHash
        );

        if (!passwordCocok) {
            return kirimError(
                res,
                401,
                'Username atau password salah'
            );
        }

        const token = jwt.sign(
            {
                id: akun.id,
                username: akun.username,
                role: akun.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1h'
            }
        );

        kirimJSON(res, 200, {
            pesan: 'Login berhasil',
            token: token,
            pengguna: {
                id: akun.id,
                username: akun.username,
                role: akun.role
            }
        });

    } catch (err) {
        kirimError(
            res,
            err.statusCode || 500,
            err.message
        );
    }
}


 // =========================================================================
 // JWT AUTHENTICATION
 // =========================================================================

function autentikasiJWT(req, res) {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        kirimError(res, 401, 'Token JWT tidak ditemukan');
        return false;
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.pengguna = decoded;
        return true;
    } catch (error) {
        kirimError(res, 401, 'Token JWT tidak valid atau kedaluwarsa');
        return false;
    }
}

// =========================================================================
// ROLE AUTHORIZATION
// =========================================================================

function otorisasiRole(req, res, ...rolesDiizinkan) {
    if (!req.pengguna || !rolesDiizinkan.includes(req.pengguna.role)) {
        kirimError(res, 403, 'Anda tidak memiliki hak akses ke endpoint ini');
        return false;
    }

    return true;
}

// =========================================================================
// API KEY AUTHENTICATION
// =========================================================================

function validasiApiKey(req, res) {
    const apiKey = req.headers['x-api-key'];
    const apiKeyServer = process.env.API_KEY;

    if (!apiKeyServer) {
        kirimError(res, 500, 'API_KEY belum diatur di environment');
        return false;
    }

    if (!apiKey || apiKey !== apiKeyServer) {
        kirimError(res, 401, 'API Key tidak valid atau tidak ditemukan');
        return false;
    }

    return true;
}

// =========================================================================
// ROUTER UTAMA
// =========================================================================
async function router(req, res) {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const method = req.method;
    const segmen = urlObj.pathname.split('/').filter(Boolean);

    // Pemeriksaan API Key untuk seluruh endpoint API
    if (!validasiApiKey(req, res)) {
        return;
    }

    // Endpoint autentikasi pengguna
    if (segmen[0] === 'register' && segmen.length === 1) {
        if (method === 'POST') {
            return registrasiPengguna(req, res);
        }

        res.setHeader('Allow', 'POST');
        return kirimError(res, 405, `Method ${method} tidak didukung pada endpoint ini`);
    }

    if (segmen[0] === 'login' && segmen.length === 1) {
        if (method === 'POST') {
            return loginPengguna(req, res);
        }

        res.setHeader('Allow', 'POST');
        return kirimError(res, 405, `Method ${method} tidak didukung pada endpoint ini`);
    }

    // =========================================================================
    // ADMIN USERS
    // =========================================================================

    if (segmen[0] === 'admin' && segmen[1] === 'users' && segmen.length === 2) {

        // Pemeriksaan JWT
        if (!autentikasiJWT(req, res)) {
            return;
        }

        // Hanya Role admin yang diizinkan
        if (!otorisasiRole(req, res, 'admin')) {
            return;
        }

        if (method === 'GET') {
            const pengguna = await bacaDataPengguna();

            // Jangan kirim passwordHash ke client
            const daftarPengguna = pengguna.map(akun => ({
                id: akun.id,
                username: akun.username,
                role: akun.role
            }));

            return kirimJSON(res, 200, daftarPengguna);
        }

        res.setHeader('Allow', 'GET');
        return kirimError(res, 405, `Method ${method} tidak didukung pada endpoint ini`);
    }
    // Pemeriksaan JWT untuk endpoint review
    if (segmen[0] === 'reviews') {
        if (!autentikasiJWT(req, res)) {
            return;
        }
    }
        // Endpoint TMDB
    if (segmen[0] === 'tmdb') {
        return routerTMDB(req, res, urlObj, segmen);
    }

    if (segmen[0] !== 'reviews' || segmen.length > 2) {
        return kirimError(res, 404, 'Endpoint tidak ditemukan');
    }

    if (segmen.length === 1) {
        if (method === 'GET') return daftarReview(req, res, urlObj);
        if (method === 'POST') return tambahReview(req, res);
        
        res.setHeader('Allow', 'GET, POST');
        return kirimError(res, 405, `Method ${method} tidak didukung pada endpoint ini`);
    }

    if (segmen.length === 2) {
        const id = Number(segmen[1]);
        if (!Number.isInteger(id) || id < 1) {
            return kirimError(res, 400, 'id harus berupa bilangan bulat positif');
        }

        if (method === 'GET') return detailReview(req, res, id);
        if (method === 'PUT') return ubahReview(req, res, id);
        if (method === 'DELETE') return hapusReview(req, res, id);

        res.setHeader('Allow', 'GET, PUT, DELETE');
        return kirimError(res, 405, `Method ${method} tidak didukung pada endpoint ini`);
    }
}

// =========================================================================
// SERVER INITIALIZATION
// =========================================================================
const server = http.createServer(async (req, res) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    try {
        await router(req, res);
    } catch (err) {
        console.error(err);
        kirimError(res, 500, 'Terjadi kesalahan internal pada server');
    }
});

server.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:3000`);
});