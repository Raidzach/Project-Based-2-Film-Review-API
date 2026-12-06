const http = require('http');
const readline = require('readline');

require('dotenv').config();

const API_KEY = process.env.API_KEY;
let tokenJWT = null;

const HOST = 'localhost';
const PORT = 3000;

async function loginClient() {
    console.log('\n=== LOGIN SISTEM REVIEW FILM ===');

    const username = await tanya('Masukkan username: ');
    const password = await tanya('Masukkan password: ');

    if (!username.trim() || !password.trim()) {
        console.log('Username dan password wajib diisi.');
        return;
    }

    try {
        const hasil = await kirimRequest('POST', '/login', {
            username: username.trim(),
            password: password
        });

        console.log('Status HTTP:', hasil.statusCode);

        if (hasil.statusCode === 200) {
            tokenJWT = hasil.data.token;
            console.log('Login berhasil!');
            console.log('JWT berhasil disimpan pada client.');
        } else {
            tampilkanKesalahanHTTP(hasil.statusCode, hasil.data);
        }
    } catch (error) {
        console.log('\nTerjadi kesalahan:', error.message);
    }
}

function tampilkanMenu() {
    console.log('\n========================================');
    console.log('       SISTEM REVIEW FILM');
    console.log('        KELOMPOK 1');
    console.log('========================================');
    console.log('1. Menampilkan Semua Review');
    console.log('2. Mencari Review Berdasarkan Judul Film');
    console.log('3. Menampilkan Detail Review');
    console.log('4. Menambahkan Review Film');
    console.log('5. Mengubah Review Film');
    console.log('6. Menghapus Review Film');
    console.log('7. Mencari Film melalui TMDB API');
    console.log('8. Menampilkan Detail Film dari TMDB API');
    console.log('9. Login');
    console.log('10. Menampilkan Film Populer dari TMDB API');
    console.log('11. Menampilkan Cuaca Berdasarkan Kota (Open-Meteo)');
    console.log('0. Keluar');
    console.log('========================================');
}

function kirimRequest(method, endpoint, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: HOST,
            port: PORT,
            path: endpoint,
            method: method,
            headers: {
                'x-api-key': API_KEY
            }
        };

        if (tokenJWT) {
            options.headers['Authorization'] = `Bearer ${tokenJWT}`;
        }

        let body = '';

        if (data !== null) {
            body = JSON.stringify(data);
            options.headers['Content-Type'] = 'application/json';
            options.headers['Content-Length'] = Buffer.byteLength(body);
        }

        const req = http.request(options, (res) => {
            let responseData = '';

            res.on('data', (chunk) => {
                responseData += chunk;
            });

            res.on('end', () => {
                let hasil = null;

                if (responseData) {
                    try {
                        hasil = JSON.parse(responseData);
                    } catch (error) {
                        hasil = responseData;
                    }
                }

                resolve({
                    statusCode: res.statusCode,
                    data: hasil
                });
            });
        });

        req.on('error', (error) => {
            reject(new Error('Tidak dapat terhubung ke server. Pastikan server-film.js sedang berjalan.'));
        });

        if (body) {
            req.write(body);
        }

        req.end();
    });
}

function tampilkanKesalahanHTTP(statusCode, data) {
    switch (statusCode) {
        case 400:
            console.log('Permintaan tidak valid. Periksa kembali data yang dimasukkan.');
            break;

        case 404:
            console.log('Data yang diminta tidak ditemukan.');
            break;

        case 405:
            console.log('Metode HTTP yang digunakan tidak didukung.');
            break;

        case 500:
            console.log('Terjadi kesalahan pada server. Silakan coba lagi nanti.');
            break;

        default:
            console.log('Permintaan gagal dengan status HTTP:', statusCode);
    }

    if (data) {
        console.log('Detail respons:', JSON.stringify(data, null, 2));
    }
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function tanya(pertanyaan) {
    return new Promise((resolve) => {
        rl.question(pertanyaan, (jawaban) => {
            resolve(jawaban);
        });
    });
}

async function menuUtama() {
    let berjalan = true;

    while (berjalan) {
        tampilkanMenu();

        const pilihan = await tanya('Pilih menu (0-9): ');

        switch (pilihan) {
            case '1':
                try {
                    const hasil = await kirimRequest('GET', '/reviews');

                    console.log('\n=== DAFTAR REVIEW FILM ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(
                            JSON.stringify(hasil.data, null, 2)
                        );
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '2':
                try {
                    const judulFilm = await tanya(
                    'Masukkan judul film yang ingin dicari: '
                    );

                    if (!judulFilm.trim()) {
                        console.log('Judul film tidak boleh kosong.');
                        break;
                    }

                    const endpoint =
                        '/reviews?judulFilm=' + encodeURIComponent(judulFilm.trim());

                    const hasil = await kirimRequest('GET', endpoint);

                    console.log('\n=== HASIL PENCARIAN REVIEW ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '3':
                try {
                    const id = await tanya(
                    'Masukkan ID review yang ingin dilihat: '
                    );

                    if (!id.trim()) {
                        console.log('ID review tidak boleh kosong.');
                        break;
                    }

                    if (!/^\d+$/.test(id.trim())) {
                        console.log('ID review harus berupa angka.');
                        break;
                    }

                    const hasil = await kirimRequest(
                        'GET',
                        '/reviews/' + encodeURIComponent(id.trim())
                    );

                    console.log('\n=== DETAIL REVIEW FILM ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else if (hasil.statusCode === 404) {
                        console.log('Review dengan ID tersebut tidak ditemukan.');
                        console.log(hasil.data);
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '4':
                try {
                    console.log('\n=== TAMBAH REVIEW FILM ===');

                    const judulFilm = await tanya('Masukkan judul film: ');
                    const namaReviewer = await tanya('Masukkan nama reviewer: ');
                    const ratingInput = await tanya('Masukkan rating (0-5): ');
                    const komentar = await tanya('Masukkan komentar: ');

                    if (
                        !judulFilm.trim() ||
                        !namaReviewer.trim() ||
                        !ratingInput.trim() ||
                        !komentar.trim()
                    ) {
                        console.log('Semua data review wajib diisi.');
                        break;
                    }

                    const rating = Number(ratingInput);

                    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
                        console.log('Rating harus berupa angka dari 0 sampai 5.');
                        break;
                    }

                    const dataReview = {
                        judulFilm: judulFilm.trim(),
                        namaReviewer: namaReviewer.trim(),
                        rating: rating,
                        komentar: komentar.trim()
                    };

                    const hasil = await kirimRequest(
                        'POST',
                        '/reviews',
                        dataReview
                    );

                    console.log('\n=== HASIL PENAMBAHAN REVIEW ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 201) {
                        console.log('Review berhasil ditambahkan!');
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '5':
                try {
                    console.log('\n=== UBAH REVIEW FILM ===');

                    const id = await tanya(
                        'Masukkan ID review yang ingin diubah: '
                    );

                    if (!id.trim()) {
                        console.log('ID review tidak boleh kosong.');
                        break;
                    }

                    if (!/^\d+$/.test(id.trim())) {
                        console.log('ID review harus berupa angka.');
                        break;
                    }

                    const judulFilm = await tanya('Masukkan judul film baru: ');
                    const namaReviewer = await tanya('Masukkan nama reviewer baru: ');
                    const ratingInput = await tanya('Masukkan rating baru (0-5): ');
                    const komentar = await tanya('Masukkan komentar baru: ');

                    if (
                        !judulFilm.trim() ||
                        !namaReviewer.trim() ||
                        !ratingInput.trim() ||
                        !komentar.trim()
                    ) {
                        console.log('Semua data review wajib diisi.');
                        break;
                    }

                    const rating = Number(ratingInput);

                    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
                        console.log('Rating harus berupa angka dari 0 sampai 5.');
                        break;
                    }

                    const dataReview = {
                        judulFilm: judulFilm.trim(),
                        namaReviewer: namaReviewer.trim(),
                        rating: rating,
                        komentar: komentar.trim()
                    };

                    const hasil = await kirimRequest(
                        'PUT',
                        '/reviews/' + encodeURIComponent(id.trim()),
                        dataReview
                    );

                    console.log('\n=== HASIL PERUBAHAN REVIEW ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log('Review berhasil diubah.');
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '6':
                try {
                    console.log('\n=== HAPUS REVIEW FILM ===');

                    const id = await tanya(
                        'Masukkan ID review yang ingin dihapus: '
                    );

                    if (!id.trim()) {
                        console.log('ID review tidak boleh kosong.');
                        break;
                    }

                    if (!/^\d+$/.test(id.trim())) {
                        console.log('ID review harus berupa angka.');
                        break;
                    }

                    const konfirmasi = await tanya(
                        'Apakah kamu yakin ingin menghapus review ini? (y/n): '
                    );

                    if (konfirmasi.trim().toLowerCase() !== 'y') {
                        console.log('Penghapusan review dibatalkan.');
                        break;
                    }

                    const hasil = await kirimRequest(
                        'DELETE',
                        '/reviews/' + encodeURIComponent(id.trim())
                    );

                    console.log('\n=== HASIL PENGHAPUSAN REVIEW ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 204) {
                        console.log('Review berhasil dihapus.');
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '7':
                try {
                    console.log('\n=== PENCARIAN FILM MELALUI TMDB API ===');

                    const query = await tanya(
                        'Masukkan judul film yang ingin dicari: '
                    );

                    if (!query.trim()) {
                        console.log('Judul film tidak boleh kosong.');
                        break;
                    }

                    const endpoint =
                        '/tmdb/search?query=' + encodeURIComponent(query.trim());

                    const hasil = await kirimRequest('GET', endpoint);

                    console.log('\n=== HASIL PENCARIAN FILM ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '8':
                try {
                    console.log('\n=== DETAIL FILM MELALUI TMDB API ===');

                    const idFilm = await tanya(
                        'Masukkan ID film TMDB yang ingin dilihat: '
                    );

                    if (!idFilm.trim()) {
                        console.log('ID film tidak boleh kosong.');
                        break;
                    }

                    if (!/^\d+$/.test(idFilm.trim())) {
                        console.log('ID film TMDB harus berupa angka.');
                        break;
                    }

                    const hasil = await kirimRequest(
                        'GET',
                        '/tmdb/movie/' + encodeURIComponent(idFilm.trim())
                    );

                    console.log('\n=== DETAIL FILM TMDB ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;
            
            case '9':
                await loginClient();
                break;

            
            case '10':
                try {
                    console.log('\n=== FILM POPULER DARI TMDB API ===');

                    const hasil = await kirimRequest(
                        'GET',
                        '/tmdb/popular'
                    );

                    console.log('\n=== DAFTAR FILM POPULER ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '11':
                try {
                    console.log('\n=== INFORMASI CUACA OPEN-METEO ===');

                    const kota = await tanya(
                        'Masukkan nama kota (contoh: Palu): '
                    );

                    if (!kota.trim()) {
                        console.log('Nama kota tidak boleh kosong.');
                        break;
                    }

                    const endpoint =
                        '/weather?kota=' + encodeURIComponent(kota.trim());

                    const hasil = await kirimRequest('GET', endpoint);

                    console.log('\n=== HASIL INFORMASI CUACA ===');
                    console.log('Status HTTP:', hasil.statusCode);

                    if (hasil.statusCode === 200) {
                        console.log(JSON.stringify(hasil.data, null, 2));
                    } else {
                        tampilkanKesalahanHTTP(
                            hasil.statusCode,
                            hasil.data
                        );
                    }
                } catch (error) {
                    console.log('\nTerjadi kesalahan:', error.message);
                }
                break;

            case '0':
                console.log('\nTerima kasih telah menggunakan Sistem Review Film.');
                berjalan = false;
                break;

            default:
                console.log('\nPilihan tidak valid. Silakan pilih angka 0-11.');
        }
    }

    rl.close();
}

menuUtama();