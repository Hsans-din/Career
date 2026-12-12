# Hsans Career

Aplikasi pribadi untuk mengirim dan mencatat lamaran kerja.

- **Kirim lamaran lewat email**: subjek, isi email, surat pengantar (PDF), dan CV terisi otomatis lewat Google Apps Script.
- **Job portal** (Jobstreet, LinkedIn, Glints, Indeed): portal dibuka di tab baru, surat pengantar tersalin otomatis, lamaran dicatat. Status berubah sendiri saat email konfirmasi portal masuk ke Gmail (dicek tiap jam).
- **Dashboard**: jumlah lamaran per status dan per sumber, tema terang/gelap, tampilan HP dengan bar menu bawah.

## Struktur

| Bagian | Isi |
| --- | --- |
| `src/worker.js` | API dan cron (Cloudflare Worker) |
| `public/` | Tampilan web |
| `schema.sql` | Skema database D1 `career-hsans` |
| `apps-script/Code.gs` | Skrip pengirim email dan pembaca Gmail |
| `wrangler.jsonc` | Konfigurasi deploy |

## Secret (diatur di Cloudflare, jangan ditulis di repo ini)

Repo ini publik. Semua kunci disimpan sebagai **secret** di Worker `career-hsans`
(Workers & Pages › career-hsans › Settings › Variables and Secrets):

| Nama | Isi |
| --- | --- |
| `APP_PASSWORD` | Kata sandi untuk masuk ke aplikasi |
| `APPS_SCRIPT_KEY` | Sama persis dengan Script Property `API_KEY` di Apps Script |
| `SESSION_SECRET` | Sudah dibuat otomatis, jangan diubah |

## Apps Script

1. Tempel `apps-script/Code.gs` ke proyek Apps Script.
2. Script Properties: `API_KEY`, `CV_FILE_ID`, `SURAT_TEMPLATE_ID`.
3. Jalankan `tesDeteksi` sekali dari editor untuk memberi izin Gmail.
4. Deploy › New deployment › Web app, Execute as **Me**, Who has access **Anyone**.
5. Tempel URL `/exec` di menu Pengaturan aplikasi.

## Deploy ulang dari komputer

```bash
npm install
npx wrangler login
npx wrangler deploy
```
