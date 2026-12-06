// Helper request ke API eksternal (TMDB, Open-Meteo)
// Menangani timeout, koneksi gagal, dan status HTTP error.

function buatError(statusCode, pesan) {
    const err = new Error(pesan);
    err.statusCode = statusCode;
    return err;
}

async function requestJSON(url, { timeoutMs = 10000, namaLayanan = 'API eksternal' } = {}) {
    let resp;
    try {
        resp = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
        if (e.name === 'TimeoutError' || e.name === 'AbortError') {
            throw buatError(504, `Permintaan ke ${namaLayanan} melewati batas waktu ${timeoutMs / 1000} detik`);
        }
        throw buatError(502, `Gagal menghubungi server ${namaLayanan}`);
    }

    if (resp.status === 404) throw buatError(404, `Data tidak ditemukan di ${namaLayanan}`);
    if (resp.status === 401) throw buatError(500, `API key ${namaLayanan} tidak valid`);
    if (!resp.ok) throw buatError(502, `${namaLayanan} mengembalikan error ${resp.status}`);

    try {
        return await resp.json();
    } catch (e) {
        throw buatError(502, `Respons ${namaLayanan} bukan JSON yang valid`);
    }
}

module.exports = { buatError, requestJSON };
