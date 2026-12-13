/**
 * Career Hsans - Cloudflare Worker (API + cron).
 * Binding: DB (D1), ASSETS (folder public).
 * Secret: APP_PASSWORD (kata sandi masuk), SESSION_SECRET (acak), APPS_SCRIPT_KEY (sama dengan API_KEY di Apps Script).
 */

const STATUSES = ['draf', 'dibuka', 'mengirim', 'terkirim', 'wawancara', 'diterima', 'ditolak', 'gagal'];
const SOURCES = ['Email', 'Jobstreet', 'LinkedIn', 'Glints', 'Indeed', 'Lainnya'];
const SESSION_DAYS = 30;

const DEFAULTS = {
  email_subject: 'Lamaran {{posisi}} - Hasanudin',
  email_body:
    'Yth. Tim Rekrutmen {{nama_perusahaan}},\n\n' +
    'Dengan hormat,\n\n' +
    'Saya Hasanudin, profesional contract & vendor management berlatar hukum, ingin mengajukan lamaran untuk posisi {{posisi}} di {{nama_perusahaan}}. ' +
    'Surat pengantar dan CV saya lampirkan bersama email ini.\n\n' +
    'Portofolio: {{link_portofolio}}\n\n' +
    'Terima kasih atas waktu dan perhatian Bapak/Ibu. Saya berharap dapat berdiskusi lebih lanjut dalam sesi wawancara.\n\n' +
    'Hormat saya,\nHasanudin\n+62 898-4623-040\nlinkedin.com/in/s-hasanudin',
  default_position: 'Senior Contract & Vendor Management Specialist',
  daily_limit: '20',
  apps_script_url: '',
  cv_url: 'https://docs.google.com/document/d/1wqzE3HVxEjz2gS2EYIlw4SD4Jz4HW3zIjMxABNN5CuA/edit',
  portfolio_url: 'https://hsans-din.github.io/VendormanagementSpesialist/',
  cover_doc_url: 'https://docs.google.com/document/d/1LGAiDIC1bprmT85Pf7HwC8dzwEpd7tquGhCuN5ah2Ck/edit',
  cover_text:
    'Yth. Tim Rekrutmen {{nama_perusahaan}},\n\n' +
    'Saya mengajukan lamaran untuk posisi {{posisi}} di {{nama_perusahaan}}. Saya profesional contract & vendor management berlatar Syariah/Hukum Islam, saat ini Vendor Management Specialist & Legal di PT Integrasi Jaringan Ekosistem (Surge Group), menangani tata kelola vendor dan kontrak untuk 944+ PO proyek FTTH serta 150+ mitra aktif.\n\n' +
    '- Kontrak dan sengketa: merancang template PKS dan SPK induk (step-in, take over, retensi, penalti, SLA/KPI, RACI); bersama tim Legal menghentikan somasi mitra tanpa litigasi.\n' +
    '- Take over proyek: memimpin take over 431+ PO di 4 region, ±95% tertangani lengkap.\n' +
    '- Kinerja mitra: memimpin eskalasi 83+ surat peringatan kepada 52+ mitra; ±60% ditutup setelah kondisi membaik.\n' +
    '- Rekonsiliasi: memimpin rekonsiliasi dan negosiasi refund DP senilai Rp1,35 miliar (34 PO).\n' +
    '- Otomasi proses: membangun STARLITE; siklus tanda tangan dari 7+ hari menjadi 1–2 hari.\n\n' +
    'Portofolio: {{link_portofolio}}\n\nHormat saya,\nHasanudin',
  last_gmail_sync: ''
};
const SETTING_KEYS = Object.keys(DEFAULTS).filter((k) => k !== 'last_gmail_sync');

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await handleApi(request, env, url);
    } catch (err) {
      if (err instanceof HttpError) return json({ ok: false, error: err.message }, err.status);
      console.error(err);
      return json({ ok: false, error: 'Terjadi kesalahan di server' }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(syncGmail(env).catch((err) => console.error('sync gagal', err)));
  }
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }
  });
}

async function handleApi(request, env, url) {
  const method = request.method;
  const path = url.pathname;

  if (method !== 'GET') {
    // Perlindungan CSRF: hanya terima JSON dari asal yang sama.
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) throw new HttpError(403, 'Asal permintaan tidak diizinkan');
    if (!(request.headers.get('content-type') || '').includes('application/json')) throw new HttpError(415, 'Format harus JSON');
  }

  if (path === '/api/login' && method === 'POST') return login(request, env);
  if (path === '/api/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'set-cookie': 'hc_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });
  }

  const authed = await checkSession(request, env);
  if (path === '/api/session') return json({ ok: true, loggedIn: authed, passwordSet: !!env.APP_PASSWORD });
  if (!authed) throw new HttpError(401, 'Silakan masuk dulu');

  if (path === '/api/summary' && method === 'GET') return json({ ok: true, ...(await summary(env)) });
  if (path === '/api/applications' && method === 'GET') return listApplications(env, url);
  if (path === '/api/applications' && method === 'POST') return createApplication(env, await body(request));
  const m = path.match(/^\/api\/applications\/(\d+)$/);
  if (m && method === 'PATCH') return updateApplication(env, Number(m[1]), await body(request));
  if (m && method === 'DELETE') {
    await env.DB.prepare('DELETE FROM applications WHERE id = ?').bind(Number(m[1])).run();
    return json({ ok: true });
  }
  if (path === '/api/positions' && method === 'GET') return json({ ok: true, positions: await listPositions(env) });
  if (path === '/api/positions' && method === 'POST') return savePosition(env, null, await body(request));
  const pm = path.match(/^\/api\/positions\/(\d+)$/);
  if (pm && method === 'PUT') return savePosition(env, Number(pm[1]), await body(request));
  if (pm && method === 'DELETE') return deletePosition(env, Number(pm[1]));
  if (path === '/api/preview' && method === 'POST') return previewEmail(env, await body(request));
  if (path === '/api/send' && method === 'POST') return sendApplication(env, await body(request));
  if (path === '/api/settings' && method === 'GET') return json({ ok: true, settings: await getSettings(env), keySet: !!env.APPS_SCRIPT_KEY });
  if (path === '/api/settings' && method === 'PUT') return saveSettings(env, await body(request));
  if (path === '/api/test-connection' && method === 'POST') return json(await callAppsScript(env, { action: 'ping' }));
  if (path === '/api/sync-gmail' && method === 'POST') return json({ ok: true, ...(await syncGmail(env)) });

  throw new HttpError(404, 'Alamat API tidak ditemukan');
}

async function body(request) {
  const text = await request.text();
  if (text.length > 100000) throw new HttpError(413, 'Data terlalu besar');
  try { return JSON.parse(text || '{}'); } catch { throw new HttpError(400, 'JSON tidak valid'); }
}

/* ---------- Login dan sesi ---------- */

const enc = new TextEncoder();

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function safeEqual(a, b, secret) {
  // Bandingkan lewat HMAC supaya waktunya tidak membocorkan isi.
  const [x, y] = await Promise.all([hmac(secret, String(a)), hmac(secret, String(b))]);
  return x === y;
}

function sessionSecret(env) {
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) throw new HttpError(500, 'SESSION_SECRET belum diatur');
  return env.SESSION_SECRET;
}

async function login(request, env) {
  if (!env.APP_PASSWORD) throw new HttpError(503, 'Kata sandi aplikasi (APP_PASSWORD) belum diatur di Cloudflare');
  const secret = sessionSecret(env);
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const now = Date.now();
  const windowStart = now - 15 * 60 * 1000;
  await env.DB.prepare('DELETE FROM login_attempts WHERE at < ?').bind(windowStart).run();
  const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND at >= ?').bind(ip, windowStart).first();
  if (row.n >= 5) throw new HttpError(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');

  const { password } = await body(request);
  if (!(await safeEqual(password || '', env.APP_PASSWORD, secret))) {
    await env.DB.prepare('INSERT INTO login_attempts (ip, at) VALUES (?, ?)').bind(ip, now).run();
    throw new HttpError(401, 'Kata sandi salah');
  }
  await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
  const exp = now + SESSION_DAYS * 86400 * 1000;
  // Tanda tangan ikut memakai kata sandi, jadi mengganti kata sandi membatalkan semua sesi.
  const sig = await hmac(secret + env.APP_PASSWORD, String(exp));
  const cookie = `hc_session=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;
  return json({ ok: true }, 200, { 'set-cookie': cookie });
}

async function checkSession(request, env) {
  if (!env.APP_PASSWORD || !env.SESSION_SECRET) return false;
  const cookie = request.headers.get('cookie') || '';
  const m = cookie.match(/(?:^|;\s*)hc_session=(\d+)\.([A-Za-z0-9_-]+)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  const expected = await hmac(env.SESSION_SECRET + env.APP_PASSWORD, m[1]);
  return expected === m[2];
}

/* ---------- Pengaturan ---------- */

async function getSettings(env) {
  const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
  const out = { ...DEFAULTS };
  for (const r of results) out[r.key] = r.value;
  return out;
}

async function saveSettings(env, data) {
  const stmts = [];
  for (const key of SETTING_KEYS) {
    if (data[key] === undefined) continue;
    let value = String(data[key]).slice(0, 20000);
    if (key === 'daily_limit') {
      const n = Math.round(Number(value));
      if (!(n >= 1 && n <= 90)) throw new HttpError(400, 'Batas harian harus 1 sampai 90');
      value = String(n);
    }
    if (key === 'apps_script_url' && value && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(value.trim())) {
      throw new HttpError(400, 'URL Apps Script harus berbentuk https://script.google.com/macros/s/.../exec');
    }
    if (/_url$/.test(key) && value && !/^https:\/\//.test(value.trim())) throw new HttpError(400, `Link ${key} harus diawali https://`);
    stmts.push(env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value.trim()));
  }
  if (stmts.length) await env.DB.batch(stmts);
  return json({ ok: true, settings: await getSettings(env) });
}

/* ---------- Posisi dan dokumen (CV + surat pengantar per posisi) ---------- */

let positionsReady = false;

function driveId(url) {
  const u = String(url || '');
  const m = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
  return m ? m[1] : '';
}

async function ensurePositions(env) {
  if (positionsReady) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS positions (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       name TEXT NOT NULL UNIQUE,
       cv_url TEXT NOT NULL DEFAULT '',
       cover_url TEXT NOT NULL DEFAULT '',
       created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     )`
  ).run();
  // Kolom link portofolio per posisi ditambahkan belakangan; abaikan bila sudah ada.
  await env.DB.prepare("ALTER TABLE positions ADD COLUMN portfolio_url TEXT NOT NULL DEFAULT ''").run().catch(() => null);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM positions').first();
  if (!n.n) {
    const st = await getSettings(env);
    await env.DB.prepare('INSERT OR IGNORE INTO positions (name, cv_url, cover_url) VALUES (?, ?, ?)')
      .bind(st.default_position, st.cv_url, st.cover_doc_url).run();
  }
  positionsReady = true;
}

async function listPositions(env) {
  await ensurePositions(env);
  const { results } = await env.DB.prepare('SELECT * FROM positions ORDER BY id').all();
  return results;
}

async function savePosition(env, id, d) {
  await ensurePositions(env);
  const name = clean(d.name, 150);
  if (!name) throw new HttpError(400, 'Nama posisi wajib diisi');
  if (/[{}]/.test(name)) throw new HttpError(400, 'Nama posisi tidak boleh berisi { }');
  const cv = clean(d.cv_url, 1000);
  const cover = clean(d.cover_url, 1000);
  for (const [label, v] of [['CV', cv], ['surat pengantar', cover]]) {
    if (v && (!/^https:\/\//.test(v) || !driveId(v))) throw new HttpError(400, `Link ${label} harus link Google Drive atau Docs (https://...)`);
  }
  const portfolio = clean(d.portfolio_url, 1000);
  if (portfolio && !/^https:\/\/[^\s{}]+\.[^\s{}]+$/.test(portfolio)) throw new HttpError(400, 'Link portofolio harus diawali https:// dan berupa alamat yang valid');
  try {
    const row = id
      ? await env.DB.prepare('UPDATE positions SET name = ?, cv_url = ?, cover_url = ?, portfolio_url = ? WHERE id = ? RETURNING *').bind(name, cv, cover, portfolio, id).first()
      : await env.DB.prepare('INSERT INTO positions (name, cv_url, cover_url, portfolio_url) VALUES (?, ?, ?, ?) RETURNING *').bind(name, cv, cover, portfolio).first();
    if (!row) throw new HttpError(404, 'Posisi tidak ditemukan');
    return json({ ok: true, position: row });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (/UNIQUE/i.test(String(err.message))) throw new HttpError(409, 'Nama posisi itu sudah ada');
    throw err;
  }
}

async function deletePosition(env, id) {
  await ensurePositions(env);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM positions').first();
  if (n.n <= 1) throw new HttpError(400, 'Minimal harus ada satu posisi');
  await env.DB.prepare('DELETE FROM positions WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

/* ---------- Lamaran ---------- */

function clean(v, max = 300) { return String(v ?? '').trim().slice(0, max); }

async function listApplications(env, url) {
  const status = url.searchParams.get('status');
  const source = url.searchParams.get('source');
  const q = clean(url.searchParams.get('q'), 100);
  const where = [];
  const args = [];
  if (status && STATUSES.includes(status)) { where.push('status = ?'); args.push(status); }
  if (source && SOURCES.includes(source)) { where.push('source = ?'); args.push(source); }
  if (q) { where.push('(company LIKE ? OR position LIKE ? OR email LIKE ?)'); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const limit = Math.min(Number(url.searchParams.get('limit')) || 500, 1000);
  const sql = `SELECT * FROM applications ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY COALESCE(sent_at, created_at) DESC LIMIT ${limit}`;
  const { results } = await env.DB.prepare(sql).bind(...args).all();
  return json({ ok: true, applications: results });
}

async function createApplication(env, d) {
  const company = clean(d.company, 150);
  if (!company) throw new HttpError(400, 'Nama perusahaan wajib diisi');
  const source = SOURCES.includes(d.source) ? d.source : 'Lainnya';
  const status = STATUSES.includes(d.status) && d.status !== 'mengirim' ? d.status : 'draf';
  const jobUrl = clean(d.job_url, 1000);
  if (jobUrl && !/^https?:\/\//.test(jobUrl)) throw new HttpError(400, 'Link lowongan harus diawali https://');
  const now = new Date().toISOString();
  const row = await env.DB.prepare(
    `INSERT INTO applications (company, position, email, source, job_url, status, note, created_at, updated_at, sent_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
  ).bind(company, clean(d.position, 150), clean(d.email, 200), source, jobUrl, status, clean(d.note, 2000), now, now,
    status === 'terkirim' ? now : null).first();
  return json({ ok: true, application: row });
}

async function updateApplication(env, id, d) {
  const sets = [];
  const args = [];
  for (const k of ['company', 'position', 'email', 'note', 'job_url']) {
    if (d[k] !== undefined) { sets.push(`${k} = ?`); args.push(clean(d[k], k === 'note' ? 2000 : 1000)); }
  }
  if (d.source !== undefined) {
    if (!SOURCES.includes(d.source)) throw new HttpError(400, 'Sumber tidak dikenal');
    sets.push('source = ?'); args.push(d.source);
  }
  if (d.status !== undefined) {
    if (!STATUSES.includes(d.status) || d.status === 'mengirim') throw new HttpError(400, 'Status tidak dikenal');
    sets.push('status = ?'); args.push(d.status);
    if (d.status === 'terkirim') sets.push("sent_at = COALESCE(sent_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))");
  }
  if (!sets.length) throw new HttpError(400, 'Tidak ada perubahan');
  sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
  const row = await env.DB.prepare(`UPDATE applications SET ${sets.join(', ')} WHERE id = ? RETURNING *`).bind(...args, id).first();
  if (!row) throw new HttpError(404, 'Lamaran tidak ditemukan');
  return json({ ok: true, application: row });
}

function jakartaDate(d = new Date()) {
  return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function tanggalIndonesia(d = new Date()) {
  const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const [y, m, day] = jakartaDate(d).split('-').map(Number);
  return `${day} ${bulan[m - 1]} ${y}`;
}

function fill(template, vars) {
  return template.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (all, k) => (vars[k] !== undefined ? vars[k] : all));
}

function vars(settings, company, position, portfolio) {
  return {
    nama_perusahaan: company,
    posisi: position,
    tanggal: tanggalIndonesia(),
    link_portofolio: portfolio || settings.portfolio_url,
    link_cv: settings.cv_url
  };
}

async function sentToday(env) {
  // Hari dihitung menurut WIB: mulai pukul 00.00 WIB = 17.00 UTC hari sebelumnya.
  const start = new Date(Date.parse(jakartaDate() + 'T00:00:00Z') - 7 * 3600 * 1000).toISOString();
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM applications WHERE source = 'Email' AND status != 'gagal' AND send_key IS NOT NULL AND sent_at >= ?").bind(start).first();
  return row.n;
}

async function summary(env) {
  const { results } = await env.DB.prepare('SELECT status, source, COUNT(*) AS n FROM applications GROUP BY status, source').all();
  const settings = await getSettings(env);
  return {
    groups: results,
    sentToday: await sentToday(env),
    dailyLimit: Number(settings.daily_limit),
    lastGmailSync: settings.last_gmail_sync,
    appsScriptReady: !!(settings.apps_script_url && env.APPS_SCRIPT_KEY)
  };
}

function validateSendInput(d, settings) {
  const email = clean(d.email, 200).toLowerCase();
  const company = clean(d.company, 150);
  const position = clean(d.position, 150) || settings.default_position;
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) throw new HttpError(400, 'Email perusahaan tidak valid');
  if (!company) throw new HttpError(400, 'Nama perusahaan wajib diisi');
  if (/[{}]/.test(company + position)) throw new HttpError(400, 'Nama perusahaan atau posisi tidak boleh berisi { }');
  return { email, company, position };
}

async function positionPortfolio(env, position) {
  await ensurePositions(env);
  const r = await env.DB.prepare('SELECT portfolio_url FROM positions WHERE lower(name) = lower(?)').bind(position).first().catch(() => null);
  return (r && r.portfolio_url) || '';
}

async function previewEmail(env, d) {
  const settings = await getSettings(env);
  const company = clean(d.company, 150) || '{{nama_perusahaan}}';
  const position = clean(d.position, 150) || settings.default_position;
  const v = vars(settings, company, position, await positionPortfolio(env, position));
  return json({ ok: true, subject: fill(settings.email_subject, v), body: fill(settings.email_body, v), coverText: fill(settings.cover_text, v) });
}

async function sendApplication(env, d) {
  await ensurePositions(env);
  const settings = await getSettings(env);
  const { email, company, position } = validateSendInput(d, settings);
  const jobUrl = clean(d.job_url, 1000);
  if (jobUrl && !/^https?:\/\//.test(jobUrl)) throw new HttpError(400, 'Link lowongan harus diawali https://');
  if (!settings.apps_script_url || !env.APPS_SCRIPT_KEY) throw new HttpError(400, 'Apps Script belum terhubung. Atur di menu Pengaturan.');

  const v = vars(settings, company, position, await positionPortfolio(env, position));
  const subject = fill(settings.email_subject, v);
  const text = fill(settings.email_body, v);
  if (/\{\{.*?\}\}/.test(subject + text)) throw new HttpError(400, 'Template email masih punya placeholder yang tidak dikenal');

  const limit = Number(settings.daily_limit) || 20;
  if ((await sentToday(env)) >= limit) throw new HttpError(429, `Batas ${limit} email hari ini sudah tercapai`);

  const sendKey = `${email}|${company.toLowerCase()}|${position.toLowerCase()}`;
  const existing = await env.DB.prepare('SELECT * FROM applications WHERE send_key = ?').bind(sendKey).first();
  if (existing && ['terkirim', 'wawancara', 'diterima', 'ditolak'].includes(existing.status)) {
    throw new HttpError(409, `Lamaran ke ${existing.company} untuk posisi ini sudah pernah dikirim`);
  }
  if (existing && existing.status === 'mengirim' && Date.now() - Date.parse(existing.updated_at) < 120000) {
    throw new HttpError(409, 'Lamaran ini sedang dikirim, tunggu sebentar');
  }

  const now = new Date().toISOString();
  let app;
  if (existing) {
    app = await env.DB.prepare("UPDATE applications SET status = 'mengirim', error = '', updated_at = ? WHERE id = ? RETURNING *").bind(now, existing.id).first();
  } else {
    app = await env.DB.prepare(
      `INSERT INTO applications (company, position, email, source, job_url, status, send_key, created_at, updated_at)
       VALUES (?, ?, ?, 'Email', ?, 'mengirim', ?, ?, ?) RETURNING *`
    ).bind(company, position, email, jobUrl, sendKey, now, now).first();
  }

  const posRow = await env.DB.prepare('SELECT cv_url, cover_url FROM positions WHERE lower(name) = lower(?)').bind(position).first().catch(() => null);
  const docs = { cv_file_id: driveId(posRow && posRow.cv_url), template_id: driveId(posRow && posRow.cover_url) };
  let result;
  try {
    result = await callAppsScript(env, { action: 'send', id: sendKey, to: email, subject, body: text, company, position, ...docs }, settings);
  } catch (err) {
    result = { ok: false, error: err.message };
  }

  if (result.ok) {
    const row = await env.DB.prepare(
      "UPDATE applications SET status = 'terkirim', error = '', sent_at = COALESCE(sent_at, ?), updated_at = ? WHERE id = ? RETURNING *"
    ).bind(new Date().toISOString(), new Date().toISOString(), app.id).first();
    return json({ ok: true, application: row, duplicate: !!result.duplikat });
  }
  await env.DB.prepare("UPDATE applications SET status = 'gagal', error = ?, updated_at = ? WHERE id = ?").bind(clean(result.error, 500), new Date().toISOString(), app.id).run();
  throw new HttpError(502, 'Gagal mengirim: ' + (result.error || 'Apps Script tidak merespons'));
}

/* ---------- Apps Script ---------- */

async function callAppsScript(env, payload, settings) {
  settings = settings || (await getSettings(env));
  if (!settings.apps_script_url) return { ok: false, error: 'URL Apps Script belum diisi' };
  if (!env.APPS_SCRIPT_KEY) return { ok: false, error: 'Secret APPS_SCRIPT_KEY belum diatur di Cloudflare' };
  const res = await fetch(settings.apps_script_url, {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, key: env.APPS_SCRIPT_KEY }),
    redirect: 'follow'
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    const hint = /<html/i.test(text) ? ' Pastikan deploy Apps Script: Execute as Me, Who has access: Anyone.' : '';
    return { ok: false, error: `Balasan Apps Script tidak bisa dibaca (HTTP ${res.status}).${hint}` };
  }
}

/* ---------- Deteksi lamaran portal dari Gmail ---------- */

function sourceFromSender(from) {
  const f = from.toLowerCase();
  if (f.includes('linkedin')) return 'LinkedIn';
  if (f.includes('jobstreet') || f.includes('seek')) return 'Jobstreet';
  if (f.includes('glints')) return 'Glints';
  if (f.includes('indeed')) return 'Indeed';
  return null;
}

export function companyFromSubject(subject) {
  const s = subject.replace(/\s+/g, ' ').trim();
  const patterns = [
    /application was sent to (.+?)$/i,
    /applied (?:to|at) (.+?)$/i,
    /(?:lamaran|application)\b.*?\b(?:di|ke|at|to|for .+? at) (.+?)(?: (?:telah|sudah|berhasil|has|was|is)\b.*)?$/i
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m && m[1]) return m[1].replace(/[.!]+$/, '').trim().slice(0, 150);
  }
  return '';
}

async function syncGmail(env) {
  const settings = await getSettings(env);
  if (!settings.apps_script_url || !env.APPS_SCRIPT_KEY) return { found: 0, updated: 0, added: 0, skipped: true };
  const res = await callAppsScript(env, { action: 'detect', days: 3 }, settings);
  if (!res.ok) throw new HttpError(502, 'Gagal membaca Gmail: ' + res.error);

  let updated = 0;
  let added = 0;
  for (const msg of res.messages || []) {
    const id = clean(msg.id, 100);
    if (!id) continue;
    const seen = await env.DB.prepare('INSERT INTO gmail_seen (gmail_id) VALUES (?) ON CONFLICT DO NOTHING RETURNING gmail_id').bind(id).first();
    if (!seen) continue;
    const source = sourceFromSender(String(msg.from || ''));
    if (!source) continue;
    const subject = clean(msg.subject, 300);
    const sentAt = msg.date && !isNaN(Date.parse(msg.date)) ? new Date(msg.date).toISOString() : new Date().toISOString();

    // 1) Cocokkan dengan lowongan yang dibuka dari aplikasi.
    const { results: open } = await env.DB.prepare("SELECT * FROM applications WHERE status = 'dibuka' AND source = ? ORDER BY created_at DESC").bind(source).all();
    const hay = (subject + ' ' + clean(msg.snippet, 500)).toLowerCase();
    const match = open.find((a) => a.company && hay.includes(a.company.toLowerCase()));
    if (match) {
      await env.DB.prepare("UPDATE applications SET status = 'terkirim', sent_at = ?, gmail_id = ?, note = TRIM(note || ' ' || ?), updated_at = ? WHERE id = ?")
        .bind(sentAt, id, '(Terdeteksi dari Gmail)', new Date().toISOString(), match.id).run();
      updated++;
      continue;
    }
    // 2) Tidak ada yang cocok: catat sebagai lamaran baru.
    const company = companyFromSubject(subject) || subject || 'Tidak diketahui';
    await env.DB.prepare(
      `INSERT INTO applications (company, position, source, status, note, gmail_id, sent_at, created_at, updated_at)
       VALUES (?, '', ?, 'terkirim', ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`
    ).bind(company, source, 'Terdeteksi dari Gmail: ' + subject, id, sentAt, sentAt, new Date().toISOString()).run();
    added++;
  }
  const now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('last_gmail_sync', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(now).run();
  return { found: (res.messages || []).length, updated, added, lastSync: now };
}
