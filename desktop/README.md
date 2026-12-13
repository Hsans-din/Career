# Hsans Career Desktop

Membungkus aplikasi web Career Hsans dan menampilkan job portal di dalam jendela aplikasi.
Login portal tersimpan, dan Anda tetap yang menekan tombol Lamar. Setelah melamar, klik
"Catat sudah dilamar" (perusahaan terisi otomatis dari judul halaman), atau tunggu deteksi email
konfirmasi dari Gmail.

## Menjalankan
```
cd desktop
npm install
npm start
```
Alamat aplikasi bisa diganti dengan variabel `HSANS_URL`. Installer: `npm run dist`.

## Keamanan
- Halaman portal berjalan di partisi `persist:portal` dengan sandbox, terpisah dari aplikasi.
- Hanya halaman dari alamat aplikasi yang boleh memerintah jendela portal (cek asal di setiap perintah).
- Hanya alamat https yang dibuka. Tidak ada akses Node dari halaman web.
