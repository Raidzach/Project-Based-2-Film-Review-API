// Integrasi TMDB (API key dari environment variable TMDB_API_KEY)
const { buatError, requestJSON } = require('../helpers/external-api');

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p/w500';
const TMDB_TIMEOUT_MS = 20000;

async function panggilTMDB(endpoint, params = {}) {
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) throw buatError(500, 'TMDB_API_KEY belum diatur di environment');

    const url = new URL(TMDB_BASE + endpoint);
    url.searchParams.set('api_key', apiKey);
    url.searchParams.set('language', 'id-ID');
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

    return requestJSON(url, { timeoutMs: TMDB_TIMEOUT_MS, namaLayanan: 'TMDB' });
}

function ringkasFilm(f) {
    return {
        tmdbId: f.id,
        judul: f.title,
        tanggalRilis: f.release_date || null,
        ratingTMDB: f.vote_average,
        sinopsis: f.overview,
        poster: f.poster_path ? TMDB_IMG + f.poster_path : null
    };
}

function petakanFilmPencarian(film) {
    return {
        ...ringkasFilm(film),
        judulAsli: film.original_title || null,
        jumlahReviewLokal: 0,
        rataRataRatingLokal: null
    };
}

async function cariFilm(query) {
    const hasil = await panggilTMDB('/search/movie', { query });
    return hasil.results.map(petakanFilmPencarian);
}

async function filmPopuler() {
    const hasil = await panggilTMDB('/movie/popular');
    return hasil.results.map(petakanFilmPencarian);
}

// Mengembalikan data mentah TMDB + ringkasan; review lokal digabung di server
async function detailFilm(id) {
    const film = await panggilTMDB(`/movie/${id}`);
    return {
        ...ringkasFilm(film),
        genre: Array.isArray(film.genres) ? film.genres.map(g => g.name) : [],
        durasiMenit: film.runtime || null
    };
}

module.exports = { cariFilm, filmPopuler, detailFilm };
