'use strict';
(function () {
  var COLORS = { terkirim: '#1f9d6b', dibuka: '#f5b014', wawancara: '#3b6ae8', diterima: '#7c5cd6', ditolak: '#d23f3f', gagal: '#a83232', draf: '#8a93a8', mengirim: '#8a93a8' };
  var LABELS = { draf: 'Draf', dibuka: 'Dibuka', mengirim: 'Mengirim', terkirim: 'Terkirim', wawancara: 'Wawancara', diterima: 'Diterima', ditolak: 'Ditolak', gagal: 'Gagal' };
  var EDITABLE = ['draf', 'dibuka', 'terkirim', 'wawancara', 'diterima', 'ditolak', 'gagal'];
  var SOURCES = ['Email', 'Jobstreet', 'LinkedIn', 'Glints', 'Indeed', 'Lainnya'];
  var PORTALS = [
    { name: 'Jobstreet', home: 'https://id.jobstreet.com/', search: 'https://id.jobstreet.com/id/jobs?keywords=', host: /jobstreet|seek/ },
    { name: 'LinkedIn', home: 'https://www.linkedin.com/jobs/', search: 'https://www.linkedin.com/jobs/search/?location=Indonesia&keywords=', host: /linkedin/ },
    { name: 'Glints', home: 'https://glints.com/id/', search: 'https://glints.com/id/opportunities/jobs/explore?country=ID&keyword=', host: /glints/ },
    { name: 'Indeed', home: 'https://id.indeed.com/', search: 'https://id.indeed.com/jobs?q=', host: /indeed/ }
  ];
  var ICONS = {
    dashboard: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
    kirim: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
    lamaran: 'M9 11l3 3 8-8M20 12v8H4V4h11',
    portal: 'M3 7h18v13H3zM8 7V4h8v3',
    background: 'M6 2h9l5 5v15H6zM9 13h7M9 17h7',
    pengaturan: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
    mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
    chev: 'M9 6l6 6-6 6',
    logout: 'M15 3h4v18h-4M10 17l5-5-5-5M15 12H3',
    sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
    moon: 'M21 13A9 9 0 1111 3a7 7 0 0010 10z'
  };
  var MENU = [
    { id: 'dashboard', label: 'Dashboard Utama' },
    { id: 'kirim', label: 'Kirim Lamaran' },
    { id: 'lamaran', label: 'Lamaran Saya', count: true, extra: { href: '#pengaturan/template', label: 'Template email di Pengaturan', icon: 'mail' } },
    { id: 'portal', label: 'Job Portal' },
    { id: 'background', label: 'Background Career' },
    { id: 'pengaturan', label: 'Pengaturan' },
    { id: 'saya', label: 'Saya', mobileOnly: true }
  ];
  var TABS = [
    { id: 'dashboard', label: 'Beranda', icon: 'dashboard' },
    { id: 'kirim', label: 'Kirim', icon: 'kirim' },
    { id: 'lamaran', label: 'Lamaran', icon: 'lamaran', badge: true },
    { id: 'portal', label: 'Portal', icon: 'portal' },
    { id: 'saya', label: 'Saya', icon: 'user' }
  ];

  var state = { apps: [], settings: null, summary: null };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var view = $('#view');

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function icon(name, size) {
    return '<svg width="' + (size || 17) + '" height="' + (size || 17) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[name] + '"></path></svg>';
  }
  function toast(text, isErr) {
    var t = $('#toast');
    t.textContent = text;
    t.className = 'toast show' + (isErr ? ' err' : '');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.className = 'toast'; }, isErr ? 6000 : 3500);
  }
  function api(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', headers: {}, credentials: 'same-origin' };
    if (opts.body !== undefined) { init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    return fetch(path, init).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: 'Server tidak merespons dengan benar' }; }).then(function (data) {
        if (res.status === 401 && path !== '/api/login') { showLogin(); }
        if (!res.ok || data.ok === false) { var e = new Error(data.error || ('Gagal (' + res.status + ')')); e.status = res.status; throw e; }
        return data;
      });
    });
  }
  function fmtDate(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }) + ' ' +
      d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  }
  function badge(status) { return '<span class="badge s-' + esc(status) + '">' + esc(LABELS[status] || status) + '</span>'; }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } finally { ta.remove(); }
    return Promise.resolve();
  }
  function busy(btn, on, text) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.textContent; btn.textContent = text || 'Memproses...'; btn.disabled = true; }
    else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; }
  }

  /* ---------- Tema ---------- */
  function paintThemeBtn() {
    var dark = document.documentElement.classList.contains('dark');
    $('#theme').innerHTML = icon(dark ? 'moon' : 'sun', 18);
  }
  $('#theme').addEventListener('click', function () {
    var dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('hc-theme', dark ? 'dark' : 'light'); } catch (e) { /* abaikan */ }
    paintThemeBtn();
  });
  paintThemeBtn();

  /* ---------- Login ---------- */
  function showLogin(msg) {
    $('#app').hidden = true; $('#tabbar').hidden = true; $('#login').hidden = false;
    $('#login-msg').textContent = msg || '';
    $('#password').focus();
  }
  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('#login-form button');
    busy(btn, true, 'Masuk...');
    api('/api/login', { method: 'POST', body: { password: $('#password').value } })
      .then(function () { $('#password').value = ''; start(); })
      .catch(function (err) { $('#login-msg').textContent = err.message; })
      .then(function () { busy(btn, false); });
  });
  $('#logout').addEventListener('click', function () {
    api('/api/logout', { method: 'POST', body: {} }).then(function () { showLogin(); });
  });

  /* ---------- Navigasi ---------- */
  function renderNav(active) {
    var count = state.apps.length;
    var tabActive = ['background', 'pengaturan'].indexOf(active) >= 0 ? 'saya' : active;
    var opened = state.apps.filter(function (a) { return a.status === 'dibuka'; }).length;
    $('#tabbar').innerHTML = TABS.map(function (t) {
      return '<a class="tab' + (t.id === tabActive ? ' active' : '') + '" href="#' + t.id + '"' + (t.id === tabActive ? ' aria-current="page"' : '') + '>' + icon(t.icon, 22) + t.label +
        (t.badge && opened ? '<span class="tab-badge" aria-label="' + opened + ' menunggu konfirmasi">' + opened + '</span>' : '') + '</a>';
    }).join('');
    $('#nav').innerHTML = MENU.filter(function (m) { return !m.mobileOnly; }).map(function (m) {
      var a = '<a class="nav-link' + (m.id === active ? ' active' : '') + (m.extra ? ' has-extra' : '') + '" href="#' + m.id + '"' + (m.id === active ? ' aria-current="page"' : '') + '>' +
        icon(m.id === 'pengaturan' ? 'pengaturan' : m.id) + '<span>' + m.label + '</span>' + (m.count ? '<span class="nav-count">' + count + '</span>' : '') + '</a>';
      var extra = m.extra ? '<a class="nav-extra" href="' + m.extra.href + '" aria-label="' + m.extra.label + '" title="Template email">' + icon(m.extra.icon) + '</a>' : '';
      return '<div class="nav-row">' + a + extra + '</div>';
    }).join('');
  }
  function renderQuota() {
    var s = state.summary;
    if (!s) return;
    $('#quota').textContent = 'Kuota email hari ini: ' + s.sentToday + ' / ' + s.dailyLimit;
  }
  $('#sync').addEventListener('click', function () {
    var btn = this;
    busy(btn, true, 'Menyinkronkan...');
    api('/api/sync-gmail', { method: 'POST', body: {} }).then(function (r) {
      if (r.skipped) toast('Apps Script belum terhubung. Atur di Pengaturan.', true);
      else toast('Gmail dicek: ' + r.updated + ' diperbarui, ' + r.added + ' lamaran baru');
      return reload();
    }).catch(function (e) { toast(e.message, true); }).then(function () { busy(btn, false); });
  });

  function reload() {
    return Promise.all([api('/api/applications'), api('/api/summary'), api('/api/settings')]).then(function (r) {
      state.apps = r[0].applications; state.summary = r[1]; state.settings = r[2].settings; state.keySet = r[2].keySet;
      route();
    });
  }

  function route() {
    var hash = (location.hash || '#dashboard').slice(1).split('/');
    var page = MENU.some(function (m) { return m.id === hash[0]; }) ? hash[0] : 'dashboard';
    var menu = MENU.filter(function (m) { return m.id === page; })[0];
    $('#page-title').textContent = menu.label;
    document.title = menu.label + ' - Hsans Career';
    renderNav(page);
    renderQuota();
    PAGES[page](hash[1]);
  }
  window.addEventListener('hashchange', route);

  /* ---------- Halaman ---------- */
  function counts() {
    var c = {};
    state.apps.forEach(function (a) { c[a.status] = (c[a.status] || 0) + 1; });
    return c;
  }

  function donut(c, total) {
    var order = ['terkirim', 'dibuka', 'wawancara', 'diterima', 'ditolak', 'draf', 'gagal'];
    var r = 80, circ = 2 * Math.PI * r, off = 0, parts = '';
    order.forEach(function (k) {
      if (!c[k]) return;
      var len = c[k] / total * circ;
      parts += '<circle cx="100" cy="100" r="80" stroke="' + COLORS[k] + '" stroke-dasharray="' + Math.max(len - 2, 0.5).toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"></circle>';
      off += len;
    });
    var label = order.filter(function (k) { return c[k]; }).map(function (k) { return LABELS[k] + ' ' + c[k]; }).join(', ') || 'Belum ada data';
    return '<svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="' + esc(label) + '">' +
      '<circle cx="100" cy="100" r="80" fill="none" stroke="var(--soft)" stroke-width="30"></circle>' +
      '<g transform="rotate(-90 100 100)" fill="none" stroke-width="30">' + parts + '</g>' +
      '<text x="100" y="104" text-anchor="middle" font-size="30" font-weight="800" fill="currentColor">' + total + '</text>' +
      '<text x="100" y="122" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">TOTAL</text></svg>';
  }

  function appRows(list, withActions) {
    if (!list.length) return '<tr><td colspan="' + (withActions ? 7 : 5) + '" class="empty">Belum ada lamaran.</td></tr>';
    return list.map(function (a) {
      var status = withActions && a.status !== 'mengirim'
        ? '<select data-status="' + a.id + '" aria-label="Status lamaran ' + esc(a.company) + '">' + EDITABLE.map(function (s) { return '<option value="' + s + '"' + (s === a.status ? ' selected' : '') + '>' + LABELS[s] + '</option>'; }).join('') + '</select>'
        : badge(a.status);
      var company = a.job_url ? '<a href="' + esc(a.job_url) + '" target="_blank" rel="noopener noreferrer">' + esc(a.company) + '</a>' : esc(a.company);
      var extra = withActions
        ? '<td>' + esc(a.email || '-') + (a.error ? '<div class="msg">' + esc(a.error) + '</div>' : '') + (a.note ? '<div class="sub">' + esc(a.note) + '</div>' : '') + '</td>' +
          '<td><button class="btn btn-sm btn-danger" type="button" data-del="' + a.id + '" aria-label="Hapus lamaran ' + esc(a.company) + '">Hapus</button></td>'
        : '';
      return '<tr><td class="company">' + company + '</td><td>' + esc(a.position || '-') + '</td><td>' + esc(a.source) + '</td><td>' + status + '</td><td>' + fmtDate(a.sent_at || a.created_at) + '</td>' + extra + '</tr>';
    }).join('');
  }

  function quickSendForm(idp) {
    var pos = state.settings.default_position;
    return '<form class="form" id="' + idp + '-form" novalidate>' +
      '<label for="' + idp + '-email">Email perusahaan</label><input id="' + idp + '-email" type="email" placeholder="hrd@perusahaan.co.id" required autocomplete="off">' +
      '<label for="' + idp + '-company">Nama perusahaan</label><input id="' + idp + '-company" type="text" placeholder="PT ..." required autocomplete="off">' +
      '<label for="' + idp + '-position">Posisi</label><input id="' + idp + '-position" type="text" value="' + esc(pos) + '">' +
      '<span class="hint">Lampiran: surat pengantar (PDF) dan CV, dibuat otomatis.</span>' +
      '<div class="actions"><button class="btn btn-primary" type="submit">Kirim Lamaran</button></div></form>';
  }
  function bindSend(idp, after) {
    var form = $('#' + idp + '-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      var data = { email: $('#' + idp + '-email').value, company: $('#' + idp + '-company').value, position: $('#' + idp + '-position').value };
      if (!data.email || !data.company) { toast('Isi email dan nama perusahaan dulu', true); return; }
      busy(btn, true, 'Mengirim...');
      api('/api/send', { method: 'POST', body: data }).then(function (r) {
        toast(r.duplicate ? 'Sudah pernah terkirim sebelumnya, dicatat ulang' : 'Lamaran ke ' + data.company + ' terkirim');
        form.reset(); $('#' + idp + '-position').value = state.settings.default_position;
        return reload().then(after);
      }).catch(function (err) { toast(err.message, true); reload(); }).then(function () { busy(btn, false); });
    });
  }

  var PAGES = {};

  PAGES.dashboard = function () {
    var c = counts(), total = state.apps.length;
    var stats = [
      ['TOTAL LAMARAN', total, 'var(--accent)', 'Semua sumber'],
      ['TERKIRIM', c.terkirim || 0, COLORS.terkirim, 'Sudah masuk ke perusahaan'],
      ['DIBUKA', c.dibuka || 0, COLORS.dibuka, 'Lowongan dibuka, belum dilamar'],
      ['WAWANCARA', c.wawancara || 0, COLORS.wawancara, 'Lanjut ke tahap wawancara'],
      ['DITOLAK', c.ditolak || 0, COLORS.ditolak, 'Tidak lanjut'],
      ['DITERIMA', c.diterima || 0, COLORS.diterima, 'Tawaran kerja']
    ];
    var statHtml = stats.map(function (s) {
      var pct = total ? Math.round(s[1] / total * 100) : 0;
      return '<div class="card stat"><span class="stat-label">' + s[0] + '<i class="dot" style="background:' + s[2] + '"></i></span><span class="stat-value">' + s[1] + '</span>' +
        '<span class="bar"><span style="width:' + (s[0] === 'TOTAL LAMARAN' ? (total ? 100 : 0) : pct) + '%;background:' + s[2] + '"></span></span><span class="stat-note">' + (s[0] === 'TOTAL LAMARAN' ? s[3] : pct + '% · ' + s[3]) + '</span></div>';
    }).join('');

    var bySrc = {}, max = 1;
    SOURCES.forEach(function (s) { bySrc[s] = {}; });
    state.apps.forEach(function (a) { var b = bySrc[a.source] || (bySrc[a.source] = {}); b[a.status] = (b[a.status] || 0) + 1; });
    SOURCES.forEach(function (s) { var t = 0; for (var k in bySrc[s]) t += bySrc[s][k]; bySrc[s].__t = t; if (t > max) max = t; });
    var bars = SOURCES.filter(function (s) { return s !== 'Lainnya' || bySrc[s].__t; }).map(function (s) {
      var parts = Object.keys(LABELS).filter(function (k) { return bySrc[s][k]; }).map(function (k) {
        return '<span style="width:' + (bySrc[s][k] / max * 100).toFixed(1) + '%;background:' + COLORS[k] + '" title="' + LABELS[k] + ': ' + bySrc[s][k] + '"></span>';
      }).join('');
      return '<div class="hbar"><span class="hbar-label">' + s + '</span><span class="hbar-track">' + parts + '</span><span class="hbar-total">' + bySrc[s].__t + '</span></div>';
    }).join('');

    var legendKeys = ['terkirim', 'dibuka', 'wawancara', 'diterima', 'ditolak', 'draf', 'gagal'];
    var legend = legendKeys.map(function (k) { return '<span><i style="background:' + COLORS[k] + '"></i>' + LABELS[k] + '</span>'; }).join('');
    var setupNote = state.summary.appsScriptReady ? '' :
      '<div class="card"><h2>Satu langkah lagi</h2><p class="sub">Apps Script belum terhubung, jadi email belum bisa dikirim. Buka <a href="#pengaturan">Pengaturan</a> untuk menghubungkannya.</p></div>';

    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:20px">' + setupNote +
      '<section class="stats">' + statHtml + '</section>' +
      '<section class="grid-2"><div class="card donut-wrap"><div style="align-self:flex-start"><h2>Komposisi Status Lamaran</h2><span class="sub">' + total + ' lamaran tercatat</span></div>' + donut(c, total) + '<div class="legend">' + legend + '</div></div>' +
      '<div class="card"><h2>Status Lamaran per Sumber</h2><span class="sub">Email dan job portal, dipecah per status</span><div class="hbars">' + bars + '</div></div></section>' +
      '<section class="grid-2"><div class="card"><h2 style="margin-bottom:12px">Lamaran Terbaru</h2><div class="table-box"><table class="compact"><thead><tr><th>PERUSAHAAN</th><th>POSISI</th><th>SUMBER</th><th>STATUS</th><th>TANGGAL</th></tr></thead><tbody>' +
      appRows(state.apps.slice(0, 6), false) + '</tbody></table></div><div class="actions"><a class="btn btn-soft btn-sm" href="#lamaran">Lihat semua</a></div></div>' +
      '<div class="card"><h2 style="margin-bottom:12px">Kirim Lamaran Cepat</h2>' + quickSendForm('q') + '</div></section></div>';
    bindSend('q', function () {});
  };

  PAGES.kirim = function () {
    view.innerHTML = '<section class="grid-2"><div class="card"><h2 style="margin-bottom:12px">Kirim Lamaran lewat Email</h2>' + quickSendForm('k') + '</div>' +
      '<div class="card"><h2>Pratinjau Email</h2><span class="sub">Terisi otomatis dari template di Pengaturan</span><div style="margin-top:12px" class="preview" id="pv"><div class="preview-subject" id="pv-subject"></div><div id="pv-body"></div></div></div></section>';
    var timer;
    function preview() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        api('/api/preview', { method: 'POST', body: { company: $('#k-company').value, position: $('#k-position').value } }).then(function (r) {
          $('#pv-subject').textContent = 'Subjek: ' + r.subject;
          $('#pv-body').textContent = r.body;
        }).catch(function (e) { $('#pv-body').textContent = e.message; });
      }, 300);
    }
    $('#k-company').addEventListener('input', preview);
    $('#k-position').addEventListener('input', preview);
    preview();
    bindSend('k', function () { location.hash = '#lamaran'; });
  };

  PAGES.lamaran = function () {
    var f = PAGES.lamaran.filter || { q: '', status: '', source: '' };
    PAGES.lamaran.filter = f;
    var list = state.apps.filter(function (a) {
      var q = f.q.toLowerCase();
      return (!f.status || a.status === f.status) && (!f.source || a.source === f.source) &&
        (!q || (a.company + ' ' + a.position + ' ' + a.email).toLowerCase().indexOf(q) >= 0);
    });
    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:20px"><div class="card"><div class="row">' +
      '<div class="form"><label for="f-q">Cari</label><input id="f-q" type="search" placeholder="Perusahaan, posisi, atau email" value="' + esc(f.q) + '"></div>' +
      '<div class="form"><label for="f-status">Status</label><select id="f-status"><option value="">Semua status</option>' + EDITABLE.map(function (s) { return '<option value="' + s + '"' + (f.status === s ? ' selected' : '') + '>' + LABELS[s] + '</option>'; }).join('') + '</select></div>' +
      '<div class="form"><label for="f-source">Sumber</label><select id="f-source"><option value="">Semua sumber</option>' + SOURCES.map(function (s) { return '<option' + (f.source === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '</div></div><div class="card"><div class="row" style="margin-bottom:12px"><h2>' + list.length + ' lamaran</h2><div class="actions" style="justify-content:flex-end;margin:0"><a class="btn btn-soft btn-sm" href="#pengaturan/template">' + icon('mail', 15) + 'Template email</a><button class="btn btn-sm" type="button" id="add-toggle">Tambah manual</button></div></div>' +
      '<form id="add-form" class="form" hidden style="margin-bottom:16px"><div class="row">' +
      '<div class="form"><label for="a-company">Perusahaan</label><input id="a-company" required></div>' +
      '<div class="form"><label for="a-position">Posisi</label><input id="a-position" value="' + esc(state.settings.default_position) + '"></div>' +
      '<div class="form"><label for="a-source">Sumber</label><select id="a-source">' + SOURCES.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="form"><label for="a-status">Status</label><select id="a-status">' + EDITABLE.map(function (s) { return '<option value="' + s + '"' + (s === 'terkirim' ? ' selected' : '') + '>' + LABELS[s] + '</option>'; }).join('') + '</select></div>' +
      '</div><div class="actions"><button class="btn btn-primary" type="submit">Simpan</button></div></form>' +
      '<div class="table-box"><table><thead><tr><th>PERUSAHAAN</th><th>POSISI</th><th>SUMBER</th><th>STATUS</th><th>TANGGAL</th><th>EMAIL / CATATAN</th><th></th></tr></thead><tbody>' + appRows(list, true) + '</tbody></table></div></div></div>';

    $('#f-q').addEventListener('input', function () { f.q = this.value; var pos = this.selectionStart; PAGES.lamaran(); var el = $('#f-q'); el.focus(); el.setSelectionRange(pos, pos); });
    $('#f-status').addEventListener('change', function () { f.status = this.value; PAGES.lamaran(); });
    $('#f-source').addEventListener('change', function () { f.source = this.value; PAGES.lamaran(); });
    $('#add-toggle').addEventListener('click', function () { var fm = $('#add-form'); fm.hidden = !fm.hidden; if (!fm.hidden) $('#a-company').focus(); });
    $('#add-form').addEventListener('submit', function (e) {
      e.preventDefault();
      api('/api/applications', { method: 'POST', body: { company: $('#a-company').value, position: $('#a-position').value, source: $('#a-source').value, status: $('#a-status').value } })
        .then(function () { toast('Lamaran dicatat'); return reload(); }).catch(function (err) { toast(err.message, true); });
    });
    view.querySelectorAll('[data-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        api('/api/applications/' + sel.dataset.status, { method: 'PATCH', body: { status: sel.value } })
          .then(function () { toast('Status diperbarui'); return reload(); }).catch(function (err) { toast(err.message, true); });
      });
    });
    view.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.dataset.confirm !== '1') { btn.dataset.confirm = '1'; btn.textContent = 'Yakin hapus?'; return; }
        api('/api/applications/' + btn.dataset.del, { method: 'DELETE' }).then(function () { toast('Lamaran dihapus'); return reload(); }).catch(function (err) { toast(err.message, true); });
      });
    });
  };

  PAGES.portal = function () {
    var opened = state.apps.filter(function (a) { return a.status === 'dibuka'; });
    var kw = state.settings.default_position;
    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:20px">' +
      '<section class="grid-2"><div class="card"><h2>Lamar Lowongan dari Portal</h2><span class="sub">Tempel link lowongan. Surat pengantar tersalin otomatis, portal terbuka di tab baru, dan lamarannya dicatat.</span>' +
      '<form id="p-form" class="form" style="margin-top:12px" novalidate>' +
      '<label for="p-url">Link lowongan</label><input id="p-url" type="url" placeholder="https://id.jobstreet.com/id/job/..." required>' +
      '<div class="row"><div class="form"><label for="p-company">Perusahaan</label><input id="p-company" required></div>' +
      '<div class="form"><label for="p-source">Portal</label><select id="p-source">' + SOURCES.filter(function (s) { return s !== 'Email'; }).map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div></div>' +
      '<label for="p-position">Posisi</label><input id="p-position" value="' + esc(kw) + '">' +
      '<div class="actions"><button class="btn btn-primary" type="submit">Buka &amp; Catat</button></div></form></div>' +
      '<div class="card"><h2>Menunggu Konfirmasi</h2><span class="sub">Lowongan yang sudah dibuka. Status berubah sendiri saat email konfirmasi portal masuk ke Gmail, atau tandai manual.</span>' +
      '<div class="table-box" style="margin-top:12px"><table style="min-width:420px"><thead><tr><th>PERUSAHAAN</th><th>PORTAL</th><th>DIBUKA</th><th></th></tr></thead><tbody>' +
      (opened.length ? opened.map(function (a) {
        return '<tr><td class="company">' + (a.job_url ? '<a href="' + esc(a.job_url) + '" target="_blank" rel="noopener noreferrer">' + esc(a.company) + '</a>' : esc(a.company)) + '</td><td>' + esc(a.source) + '</td><td>' + fmtDate(a.created_at) + '</td>' +
          '<td><div class="actions" style="margin:0"><button class="btn btn-sm btn-soft" type="button" data-done="' + a.id + '">Sudah dilamar</button><button class="btn btn-sm" type="button" data-cancel="' + a.id + '">Batal</button></div></td></tr>';
      }).join('') : '<tr><td colspan="4" class="empty">Tidak ada lowongan yang menunggu.</td></tr>') +
      '</tbody></table></div></div></section>' +
      '<section class="portals">' + PORTALS.map(function (p) {
        return '<div class="card portal"><span class="portal-name">' + p.name + '</span><span class="sub">Login sekali di browser ini, sesi tersimpan.</span>' +
          '<div class="actions"><a class="btn btn-sm btn-soft" target="_blank" rel="noopener noreferrer" href="' + p.search + encodeURIComponent(kw) + '">Cari lowongan</a><a class="btn btn-sm" target="_blank" rel="noopener noreferrer" href="' + p.home + '">Beranda</a></div></div>';
      }).join('') + '</section></div>';

    $('#p-url').addEventListener('input', function () {
      var v = this.value.toLowerCase();
      PORTALS.forEach(function (p) { if (p.host.test(v)) $('#p-source').value = p.name; });
    });
    $('#p-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var url = $('#p-url').value.trim(), company = $('#p-company').value.trim(), position = $('#p-position').value.trim();
      if (!/^https:\/\//.test(url) || !company) { toast('Isi link lowongan (https://) dan nama perusahaan', true); return; }
      // Buka tab langsung saat klik supaya tidak diblokir browser.
      var tab = window.open(url, '_blank');
      if (tab) { try { tab.opener = null; } catch (err) { /* abaikan */ } }
      var btn = this.querySelector('button');
      busy(btn, true, 'Mencatat...');
      api('/api/preview', { method: 'POST', body: { company: company, position: position } })
        .then(function (r) { return copyText(r.coverText).catch(function () {}); })
        .then(function () { return api('/api/applications', { method: 'POST', body: { company: company, position: position, source: $('#p-source').value, job_url: url, status: 'dibuka' } }); })
        .then(function () { toast(tab === null ? 'Dicatat. Surat pengantar tersalin; izinkan pop-up kalau portal tidak terbuka.' : 'Dicatat dan surat pengantar tersalin. Tempel di kolom pesan portal.'); return reload(); })
        .catch(function (err) { toast(err.message, true); })
        .then(function () { busy(btn, false); });
    });
    function patch(id, status, msg) {
      api('/api/applications/' + id, { method: 'PATCH', body: { status: status } }).then(function () { toast(msg); return reload(); }).catch(function (err) { toast(err.message, true); });
    }
    view.querySelectorAll('[data-done]').forEach(function (b) { b.addEventListener('click', function () { patch(b.dataset.done, 'terkirim', 'Ditandai terkirim'); }); });
    view.querySelectorAll('[data-cancel]').forEach(function (b) { b.addEventListener('click', function () { patch(b.dataset.cancel, 'draf', 'Dipindah ke draf'); }); });
  };

  function settingsForm(fields, id) {
    return '<form id="' + id + '" class="form">' + fields.map(function (f) {
      var v = esc(state.settings[f.key]);
      var input = f.type === 'textarea' ? '<textarea id="s-' + f.key + '" style="min-height:' + (f.h || 180) + 'px">' + v + '</textarea>'
        : '<input id="s-' + f.key + '" type="' + (f.type || 'text') + '" value="' + v + '"' + (f.attrs || '') + '>';
      return '<label for="s-' + f.key + '">' + f.label + '</label>' + input + (f.hint ? '<span class="hint">' + f.hint + '</span>' : '');
    }).join('') + '<div class="actions"><button class="btn btn-primary" type="submit">Simpan</button></div></form>';
  }
  function bindSettings(id, keys) {
    $('#' + id).addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {}, btn = this.querySelector('button[type=submit]');
      keys.forEach(function (k) { data[k] = $('#s-' + k).value; });
      busy(btn, true, 'Menyimpan...');
      api('/api/settings', { method: 'PUT', body: data }).then(function () { toast('Tersimpan'); return reload(); })
        .catch(function (err) { toast(err.message, true); }).then(function () { busy(btn, false); });
    });
  }
  function openLink(url, label) { return url ? '<a class="btn btn-sm btn-soft" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>' : ''; }

  PAGES.background = function () {
    var s = state.settings;
    var fields = [
      { key: 'cv_url', label: 'Link CV (Google Drive)', type: 'url' },
      { key: 'portfolio_url', label: 'Link portofolio', type: 'url', hint: 'Mengisi {{link_portofolio}} di email dan surat.' },
      { key: 'cover_doc_url', label: 'Link template surat pengantar (Google Docs)', type: 'url', hint: 'Surat PDF untuk email dibuat dari dokumen ini oleh Apps Script.' },
      { key: 'cover_text', label: 'Surat pengantar untuk job portal (teks)', type: 'textarea', h: 300, hint: 'Disalin otomatis saat membuka lowongan di Job Portal. Placeholder: {{nama_perusahaan}}, {{posisi}}, {{tanggal}}, {{link_portofolio}}.' }
    ];
    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:20px"><section class="portals">' +
      '<div class="card portal"><span class="portal-name">Curriculum Vitae</span><span class="sub">Dilampirkan sebagai PDF di setiap email.</span><div class="actions">' + openLink(s.cv_url, 'Buka CV') + '</div></div>' +
      '<div class="card portal"><span class="portal-name">Surat Pengantar</span><span class="sub">Template Google Docs dengan tanggal, perusahaan, dan posisi otomatis.</span><div class="actions">' + openLink(s.cover_doc_url, 'Buka template') + '</div></div>' +
      '<div class="card portal"><span class="portal-name">Portofolio</span><span class="sub">Ditautkan di email dan surat pengantar.</span><div class="actions">' + openLink(s.portfolio_url, 'Buka portofolio') + '</div></div>' +
      '</section><div class="card"><h2 style="margin-bottom:12px">Ubah Link dan Teks</h2>' + settingsForm(fields, 'bg-form') + '</div></div>';
    bindSettings('bg-form', fields.map(function (f) { return f.key; }));
  };

  PAGES.pengaturan = function (sub) {
    var tplFields = [
      { key: 'email_subject', label: 'Subjek email' },
      { key: 'email_body', label: 'Isi email', type: 'textarea', h: 300, hint: 'Placeholder: {{nama_perusahaan}}, {{posisi}}, {{tanggal}}, {{link_portofolio}}, {{link_cv}}.' }
    ];
    var genFields = [
      { key: 'default_position', label: 'Posisi bawaan' },
      { key: 'daily_limit', label: 'Batas kirim email per hari', type: 'number', attrs: ' min="1" max="90"' },
      { key: 'apps_script_url', label: 'URL Web App Apps Script', type: 'url', hint: 'Berakhiran /exec, dari Deploy › Manage deployments.' }
    ];
    var ready = state.summary.appsScriptReady;
    view.innerHTML = '<section class="grid-2"><div class="card" id="template"><h2 style="margin-bottom:12px">Template Email</h2>' + settingsForm(tplFields, 'tpl-form') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:20px"><div class="card"><h2 style="margin-bottom:12px">Umum dan Koneksi</h2>' + settingsForm(genFields, 'gen-form') + '</div>' +
      '<div class="card"><h2>Status Koneksi</h2><div class="chips" style="margin:10px 0">' +
      '<span class="chip">URL Apps Script: ' + (state.settings.apps_script_url ? 'terisi' : 'belum diisi') + '</span>' +
      '<span class="chip">Kunci API di Cloudflare: ' + (state.keySet ? 'terpasang' : 'belum dipasang') + '</span>' +
      '<span class="chip">Sinkron Gmail terakhir: ' + (state.summary.lastGmailSync ? fmtDate(state.summary.lastGmailSync) : 'belum pernah') + '</span></div>' +
      '<button class="btn btn-soft" type="button" id="test-conn"' + (ready ? '' : ' disabled') + '>Tes koneksi</button></div></div></section>';
    bindSettings('tpl-form', ['email_subject', 'email_body']);
    bindSettings('gen-form', ['default_position', 'daily_limit', 'apps_script_url']);
    $('#test-conn').addEventListener('click', function () {
      var btn = this;
      busy(btn, true, 'Menguji...');
      api('/api/test-connection', { method: 'POST', body: {} }).then(function (r) {
        toast('Terhubung. Sisa kuota Google hari ini: ' + r.quota + ' email');
      }).catch(function (err) { toast(err.message, true); }).then(function () { busy(btn, false); });
    });
    if (sub === 'template') { var t = $('#template'); t.scrollIntoView({ block: 'start' }); $('#s-email_subject').focus({ preventScroll: true }); }
  };

  PAGES.saya = function () {
    var items = [
      ['#background', 'background', 'Background Career', 'CV, surat pengantar, portofolio'],
      ['#pengaturan/template', 'mail', 'Template Email', 'Subjek dan isi email lamaran'],
      ['#pengaturan', 'pengaturan', 'Pengaturan', 'Apps Script, batas harian, posisi bawaan']
    ];
    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px"><div class="card profile"><span class="avatar" aria-hidden="true">H</span><div><h2 style="font-size:16px">Hasanudin</h2><span class="sub">' + esc(state.settings.default_position) + '</span></div></div>' +
      '<div class="card menu-list">' + items.map(function (i) {
        return '<a class="menu-item" href="' + i[0] + '">' + icon(i[1], 20) + '<span>' + i[2] + '<br><small class="sub" style="font-weight:500">' + i[3] + '</small></span><i class="chev">' + icon('chev', 18) + '</i></a>';
      }).join('') + '<button class="menu-item btn-danger" type="button" id="logout2">' + icon('logout', 20) + '<span>Keluar</span></button></div></div>';
    $('#logout2').addEventListener('click', function () { $('#logout').click(); });
  };

  function start() {
    api('/api/session').then(function (s) {
      if (!s.loggedIn) { showLogin(s.passwordSet ? '' : 'Kata sandi aplikasi belum diatur di Cloudflare.'); return; }
      $('#login').hidden = true; $('#app').hidden = false; $('#tabbar').hidden = false;
      view.innerHTML = '<p class="empty">Memuat...</p>';
      return reload();
    }).catch(function (e) { showLogin(e.message); });
  }
  start();
})();
