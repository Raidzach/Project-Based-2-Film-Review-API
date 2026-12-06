// Integrasi public API kedua: Open-Meteo (tanpa API key)
// Dokumentasi: https://open-meteo.com/en/docs dan https://open-meteo.com/en/docs/geocoding-api
const { buatError, requestJSON } = require('../helpers/external-api');

const GEO_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const WEATHER_TIMEOUT_MS = 10000;

async function cuacaByKota(kota) {
    const geoUrl = new URL(GEO_BASE);
    geoUrl.searchParams.set('name', kota);
    geoUrl.searchParams.set('count', '1');
    geoUrl.searchParams.set('language', 'id');

    const geo = await requestJSON(geoUrl, { timeoutMs: WEATHER_TIMEOUT_MS, namaLayanan: 'Open-Meteo' });
    if (!geo.results || geo.results.length === 0) {
        throw buatError(404, `Kota "${kota}" tidak ditemukan di Open-Meteo`);
    }
    const lokasi = geo.results[0];

    const fUrl = new URL(FORECAST_BASE);
    fUrl.searchParams.set('latitude', lokasi.latitude);
    fUrl.searchParams.set('longitude', lokasi.longitude);
    fUrl.searchParams.set('current', 'temperature_2m,wind_speed_10m,weather_code');
    fUrl.searchParams.set('timezone', 'auto');

    const data = await requestJSON(fUrl, { timeoutMs: WEATHER_TIMEOUT_MS, namaLayanan: 'Open-Meteo' });
    const c = data.current || {};

    return {
        kota: lokasi.name,
        negara: lokasi.country || null,
        latitude: lokasi.latitude,
        longitude: lokasi.longitude,
        waktu: c.time || null,
        suhuC: c.temperature_2m ?? null,
        kecepatanAnginKmJam: c.wind_speed_10m ?? null,
        kodeCuaca: c.weather_code ?? null,
        sumber: 'Open-Meteo'
    };
}

module.exports = { cuacaByKota };
