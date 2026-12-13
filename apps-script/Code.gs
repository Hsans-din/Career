/**
 * Hsans Career - pengirim email lamaran dan pendeteksi lamaran portal di Gmail.
 * Script Properties wajib: API_KEY (teks acak panjang, sama dengan APPS_SCRIPT_KEY di Cloudflare),
 * CV_FILE_ID (ID file CV di Drive), SURAT_TEMPLATE_ID (ID Google Docs surat pengantar).
 * Deploy: Web app, Execute as: Me, Who has access: Anyone.
 */
const BATAS_HARIAN = 20;
const NAMA_PENGIRIM = 'Hasanudin';
const POSISI_DEFAULT = 'Senior Contract & Vendor Management Specialist';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const kunci = prop_('API_KEY');
    if (!kunci || data.key !== kunci) return json_({ ok: false, error: 'Akses ditolak' });
    const aksi = data.action || 'send';
    if (aksi === 'send') return json_(kirimLamaran_(data));
    if (aksi === 'ping') return json_({ ok: true, quota: MailApp.getRemainingDailyQuota() });
    if (aksi === 'detect') return json_(deteksiLamaran_(Number(data.days) || 3));
    return json_({ ok: false, error: 'Aksi tidak dikenal' });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

/** data: { id, to, subject, body, company, position?, cv_file_id?, template_id? } - subject dan body sudah berisi data asli.
 *  company dan position mengisi template surat pengantar yang dilampirkan sebagai PDF. */
function kirimLamaran_(data) {
  if (!data.id) throw new Error('id lamaran kosong');
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(data.to || '')) throw new Error('Email tujuan tidak valid');
  if (!data.subject || !data.body) throw new Error('Subjek atau isi kosong');
  if (!String(data.company || '').trim()) throw new Error('Nama perusahaan kosong');
  if (/\{\{.*?\}\}/.test(data.subject + data.body + data.company)) throw new Error('Masih ada placeholder yang belum terisi');

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const kunciKirim = 'SENT_' + data.id;
    if (props.getProperty(kunciKirim)) return { ok: true, duplikat: true };

    const hari = 'COUNT_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
    const terkirim = Number(props.getProperty(hari) || 0);
    if (terkirim >= BATAS_HARIAN) throw new Error('Batas kirim harian tercapai');
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Kuota email Google habis');

    MailApp.sendEmail({
      to: data.to,
      subject: data.subject,
      body: data.body,
      name: NAMA_PENGIRIM,
      attachments: [buatSurat_(data), ambilCv_(data.cv_file_id)]
    });

    props.setProperty(kunciKirim, new Date().toISOString());
    props.setProperty(hari, String(terkirim + 1));
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

/** Salin template, isi tanggal dan nama perusahaan, jadikan PDF, lalu buang salinannya. */
function buatSurat_(data) {
  const perusahaan = String(data.company).trim();
  const nama = ('Surat Pengantar - Hasanudin - ' + perusahaan).replace(/[\\/:*?"<>|]/g, ' ');
  const salinan = DriveApp.getFileById(idDrive_(data.template_id, 'SURAT_TEMPLATE_ID')).makeCopy(nama);
  try {
    const doc = DocumentApp.openById(salinan.getId());
    const isi = doc.getBody();
    isi.replaceText('\\{\\{tanggal\\}\\}', tanggalIndonesia_(new Date()));
    isi.replaceText('\\{\\{nama_perusahaan\\}\\}', perusahaan);
    isi.replaceText('\\{\\{posisi\\}\\}', String(data.position || '').trim() || POSISI_DEFAULT);
    if (/\{\{.*?\}\}/.test(isi.getText())) throw new Error('Template surat masih punya placeholder yang tidak dikenal');
    doc.saveAndClose();
    return salinan.getAs('application/pdf').setName(nama + '.pdf');
  } finally {
    salinan.setTrashed(true);
  }
}

function tanggalIndonesia_(tgl) {
  const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const p = Utilities.formatDate(tgl, 'Asia/Jakarta', 'yyyy-M-d').split('-').map(Number);
  return p[2] + ' ' + bulan[p[1] - 1] + ' ' + p[0];
}

/** Kirim lamaran manual dari editor: isi dua baris pertama, lalu klik Run. */
function kirimSekarang() {
  const PERUSAHAAN = '';   // contoh: 'PT Contoh Sejahtera'
  const EMAIL_HRD = '';    // contoh: 'hrd@contoh.co.id'
  if (!PERUSAHAAN || !EMAIL_HRD) throw new Error('Isi PERUSAHAAN dan EMAIL_HRD dulu');
  const posisi = POSISI_DEFAULT;   // ganti bila melamar posisi lain
  console.log(kirimLamaran_({
    id: (EMAIL_HRD + '|' + PERUSAHAAN).toLowerCase(),
    to: EMAIL_HRD,
    company: PERUSAHAAN,
    position: posisi,
    subject: 'Lamaran ' + posisi + ' - Hasanudin',
    body: 'Yth. Tim Rekrutmen ' + PERUSAHAAN + ',\n\n' +
      'Dengan hormat, saya Hasanudin mengajukan lamaran untuk posisi ' + posisi + '. ' +
      'Surat pengantar dan CV saya terlampir.\n\n' +
      'Portofolio: https://hsans-din.github.io/VendormanagementSpesialist/\n\n' +
      'Hormat saya,\nHasanudin\n+62 898-4623-040'
  }));
}

/** Cari email konfirmasi lamaran dari job portal dalam beberapa hari terakhir. */
function deteksiLamaran_(hari) {
  hari = Math.min(Math.max(hari, 1), 14);
  const q = 'newer_than:' + hari + 'd ' +
    '(from:linkedin.com OR from:jobstreet.com OR from:jobstreet.co.id OR from:seek.com OR from:glints.com OR from:indeed.com) ' +
    '(subject:lamaran OR subject:application OR subject:applied OR subject:melamar OR subject:terkirim)';
  const pesan = [];
  GmailApp.search(q, 0, 50).forEach(function (thread) {
    thread.getMessages().forEach(function (m) {
      if (Date.now() - m.getDate().getTime() > hari * 86400000) return;
      pesan.push({
        id: m.getId(),
        from: m.getFrom(),
        subject: m.getSubject(),
        date: m.getDate().toISOString(),
        snippet: m.getPlainBody().replace(/\s+/g, ' ').slice(0, 400)
      });
    });
  });
  return { ok: true, messages: pesan };
}

/** Jalankan manual dari editor sekali untuk memberi izin Gmail dan melihat hasilnya. */
function tesDeteksi() {
  console.log(JSON.stringify(deteksiLamaran_(14), null, 2));
}

/** Pakai ID dari kiriman (CV/surat per posisi) bila valid, kalau tidak pakai Script Property bawaan. */
function idDrive_(dariKiriman, namaProp) {
  const id = String(dariKiriman || '');
  return /^[\w-]{20,}$/.test(id) ? id : prop_(namaProp);
}

function ambilCv_(cvFileId) {
  const file = DriveApp.getFileById(idDrive_(cvFileId, 'CV_FILE_ID'));
  return file.getMimeType() === 'application/pdf' ? file.getBlob() : file.getAs('application/pdf');
}

/** Jalankan manual dari editor: mengirim contoh ke email Anda sendiri. */
function tesKirim() {
  const hasil = kirimLamaran_({
    id: 'tes-' + Date.now(),
    to: Session.getEffectiveUser().getEmail(),
    company: 'PT Contoh Sejahtera',
    subject: 'Tes Career Hsans',
    body: 'Jika email ini masuk dengan lampiran surat pengantar dan CV, skrip sudah berjalan.'
  });
  console.log(hasil);
}

function prop_(nama) {
  return PropertiesService.getScriptProperties().getProperty(nama);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
