'use strict';
(function () {
  var COLORS = { terkirim: '#1f9d6b', dibuka: '#f5b014', wawancara: '#3b6ae8', diterima: '#7c5cd6', ditolak: '#d23f3f', gagal: '#a83232', draf: '#8a93a8', mengirim: '#8a93a8' };
  var LABELS = { draf: 'Draf', dibuka: 'Dibuka', mengirim: 'Mengirim', terkirim: 'Terkirim', wawancara: 'Wawancara', diterima: 'Diterima', ditolak: 'Ditolak', gagal: 'Gagal' };
  var EDITABLE = ['draf', 'dibuka', 'terkirim', 'wawancara', 'diterima', 'ditolak', 'gagal'];
  var SOURCES = ['Email', 'Jobstreet', 'LinkedIn', 'Glints', 'Indeed', 'Lainnya'];
  var PORTALS = [
    { name: 'Jobstreet', color: '#1b6ec2', home: 'https://id.jobstreet.com/', search: 'https://id.jobstreet.com/id/jobs?keywords=', host: /jobstreet|seek/ },
    { name: 'LinkedIn', color: '#0a66c2', home: 'https://www.linkedin.com/jobs/', search: 'https://www.linkedin.com/jobs/search/?location=Indonesia&keywords=', host: /linkedin/ },
    { name: 'Glints', color: '#d9342b', home: 'https://glints.com/id/', search: 'https://glints.com/id/opportunities/jobs/explore?country=ID&keyword=', host: /glints/ },
    { name: 'Indeed', color: '#2557a7', home: 'https://id.indeed.com/', search: 'https://id.indeed.com/jobs?q=', host: /indeed/ }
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
    moon: 'M21 13A9 9 0 1111 3a7 7 0 0010 10z',
    download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
    close: 'M6 6l12 12M18 6L6 18',
    doc: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7',
    info: 'M12 8h.01M11 12h1v5h1M3 12a9 9 0 1018 0 9 9 0 00-18 0'
  };
  var MENU = [
    { id: 'dashboard', label: 'Dashboard Utama' },
    { id: 'lamaran', label: 'Lamaran', count: true },
    { id: 'portal', label: 'Job Portal' },
    { id: 'background', label: 'Background Career' },
    { id: 'pengaturan', label: 'Pengaturan' },
    { id: 'saya', label: 'Saya', mobileOnly: true }
  ];
  var TABS = [
    { id: 'dashboard', label: 'Beranda', icon: 'dashboard' },
    { id: 'lamaran', label: 'Lamaran', icon: 'lamaran', badge: true },
    { id: 'portal', label: 'Portal', icon: 'portal' },
    { id: 'background', label: 'Background', icon: 'background' },
    { id: 'saya', label: 'Saya', icon: 'user' }
  ];

  /* Menu samping tiga tahap: 0 penuh, 1 ikon saja, 2 hilang (ikon garis tiga memunculkannya lagi). */
  var NAVICON = { cycle: 'M4 6h16M4 12h16M4 18h16', show: 'M4 6h16M4 12h16M4 18h16' };
  function setNav(n) {
    var sh = document.querySelector('.shell');
    sh.classList.toggle('nv-1', n === 1); sh.classList.toggle('nv-2', n === 2);
    try { localStorage.setItem('hc-nav', String(n)); } catch (e) { /* abaikan */ }
    document.getElementById('nav-show').hidden = n !== 2;
    setNav.cur = n;
    window.dispatchEvent(new Event('resize'));
  }
  (function () {
    var n = 0; try { n = Number(localStorage.getItem('hc-nav')) || 0; } catch (e) { /* abaikan */ }
    var svg = function (d, sz) { return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="' + d + '"></path></svg>'; };
    document.getElementById('nav-cycle').innerHTML = svg('M15 6l-6 6 6 6', 18);
    document.getElementById('nav-show').innerHTML = svg(NAVICON.show, 20);
    document.getElementById('nav-cycle').addEventListener('click', function () { setNav(((setNav.cur || 0) + 1) % 3); });
    document.getElementById('nav-show').addEventListener('click', function () { setNav(0); });
    setNav(n > 2 ? 0 : n);
  })();

  var state = { apps: [], settings: null, summary: null, positions: [] };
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
    var tabActive = active === 'pengaturan' ? 'saya' : active;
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
    return Promise.all([api('/api/applications'), api('/api/summary'), api('/api/settings'), api('/api/positions')]).then(function (r) {
      state.apps = r[0].applications; state.summary = r[1]; state.settings = r[2].settings; state.keySet = r[2].keySet; state.positions = r[3].positions;
      route();
    });
  }

  function route() {
    var hash = (location.hash || '#dashboard').slice(1).split('/');
    if (hash[0] === 'kirim') { hash = ['lamaran']; history.replaceState(null, '', '#lamaran'); }
    if (hash[0] === 'pengaturan' && hash[1] === 'template') hash = ['lamaran', 'template'];
    var page = MENU.some(function (m) { return m.id === hash[0]; }) ? hash[0] : 'dashboard';
    var menu = MENU.filter(function (m) { return m.id === page; })[0];
    $('#page-title').textContent = menu.label;
    document.title = menu.label + ' - Hsans Career';
    renderNav(page);
    renderQuota();
    closePreview();
    if (window.hsansDesktop && page !== 'portal') window.hsansDesktop.portalHide();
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
      '<label for="' + idp + '-position">Posisi</label><select id="' + idp + '-position">' + posOptions(pos) + '</select>' +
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
        form.reset();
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

  function posOptions(sel) {
    var names = state.positions.map(function (p) { return p.name; });
    if (!names.length) names = [state.settings.default_position];
    return names.map(function (n) { return '<option' + (n === sel ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('');
  }
  var DEF_SUBJ = 'Lamaran {{posisi}} - Hasanudin';
  var DEF_BODY = 'Yth. Tim Rekrutmen {{nama_perusahaan}},\n\nDengan hormat,\n\nSaya Hasanudin, profesional contract & vendor management berlatar hukum, ingin mengajukan lamaran untuk posisi {{posisi}} di {{nama_perusahaan}}. Surat pengantar dan CV saya lampirkan bersama email ini.\n\nPortofolio: {{link_portofolio}}\n\nTerima kasih atas waktu dan perhatian Bapak/Ibu. Saya berharap dapat berdiskusi lebih lanjut dalam sesi wawancara.\n\nHormat saya,\nHasanudin\n+62 898-4623-040\nlinkedin.com/in/s-hasanudin';
  var PLACEHOLDERS = ['{{nama_perusahaan}}', '{{posisi}}', '{{tanggal}}', '{{link_portofolio}}', '{{link_cv}}'];
  var ICON_RESET = 'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5';
  var ICON_SET = 'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4';
  ICONS.reset = ICON_RESET; ICONS.sliders = ICON_SET;

  function kpiCard(label, value, note, color) {
    return '<div class="card kpi"><span class="kpi-dot" style="background:' + color + '1f;color:' + color + '"><i class="dot" style="background:' + color + '"></i></span><div><span class="stat-label">' + label + '</span><div class="stat-value">' + value + '</div><span class="stat-note">' + note + '</span></div></div>';
  }

  PAGES.lamaran = function (sub) {
    var P = PAGES.lamaran;
    var f = P.filter || { q: '', flt: '' };
    P.filter = f;
    if (sub === 'template') P.tplOpen = true;
    var c = counts();
    var kpis = '<section class="stats">' +
      kpiCard('TOTAL', state.apps.length, 'Semua lamaran', '#2b4fc7') +
      kpiCard('TERKIRIM', c.terkirim || 0, 'Sudah masuk', COLORS.terkirim) +
      kpiCard('MENUNGGU KONFIRMASI', c.dibuka || 0, 'Dibuka dari portal', COLORS.dibuka) +
      kpiCard('WAWANCARA & DITERIMA', (c.wawancara || 0) + (c.diterima || 0), 'Tahap lanjut', COLORS.wawancara) + '</section>';
    var fltOpts = '<option value="">Semua sumber dan status</option><optgroup label="Sumber">' + SOURCES.map(function (s) { return '<option value="src:' + s + '"' + (f.flt === 'src:' + s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</optgroup><optgroup label="Status">' + EDITABLE.map(function (s) { return '<option value="st:' + s + '"' + (f.flt === 'st:' + s ? ' selected' : '') + '>' + LABELS[s] + '</option>'; }).join('') + '</optgroup>';
    var searchRow = '<section class="card searchrow"><label class="sr" for="f-q">Cari lamaran</label>' +
      '<input id="f-q" type="search" placeholder="Cari perusahaan, posisi, atau email" value="' + esc(f.q) + '">' +
      '<label class="sr" for="f-flt">Saring</label><select id="f-flt" class="flt">' + fltOpts + '</select>' +
      '<button class="icon-btn" type="button" id="f-reset" aria-label="Reset pencarian dan filter" title="Reset">' + icon('reset', 18) + '</button>' +
      '<button class="icon-btn' + (P.tplOpen ? ' on' : '') + '" type="button" id="tpl-toggle" aria-label="Pengaturan subjek dan isi email" aria-expanded="' + (P.tplOpen ? 'true' : 'false') + '" title="Subjek dan isi email">' + icon('sliders', 18) + '</button></section>';
    var tpl = '<section class="card" id="tpl" ' + (P.tplOpen ? '' : 'hidden') + '><h2>Subjek dan Isi Email</h2><span class="sub">Dipakai di setiap lamaran lewat email. Klik placeholder untuk menyisipkan.</span>' +
      '<div class="chips" style="margin:10px 0">' + PLACEHOLDERS.map(function (p) { return '<button type="button" class="chip chip-btn" data-ph="' + p + '">' + p + '</button>'; }).join('') + '</div>' +
      '<form id="tpl-form" class="form"><label for="t-subj">Subjek</label><input id="t-subj" value="' + esc(state.settings.email_subject) + '">' +
      '<label for="t-body">Isi email</label><textarea id="t-body" style="min-height:240px">' + esc(state.settings.email_body) + '</textarea>' +
      '<div class="actions"><button class="btn btn-primary" type="submit">Simpan</button><button class="btn" type="button" id="tpl-reset">Kembalikan bawaan</button><button class="btn btn-ghost" type="button" id="tpl-close">Tutup</button></div></form></section>';
    var sendForm = '<section class="card"><form id="s-form" class="sendrow" novalidate>' +
      '<div class="form"><label for="s-email">Email perusahaan</label><input id="s-email" type="email" placeholder="hrd@perusahaan.co.id" autocomplete="off"></div>' +
      '<div class="form"><label for="s-company">Nama perusahaan</label><input id="s-company" placeholder="PT ..." autocomplete="off"></div>' +
      '<div class="form"><label for="s-pos">Posisi</label><select id="s-pos">' + posOptions(state.settings.default_position) + '</select></div>' +
      '<div class="form"><label for="s-url">Link lowongan</label><input id="s-url" type="url" placeholder="https:// (opsional)" autocomplete="off"></div>' +
      '<div class="form"><label>&nbsp;</label><button class="btn btn-primary" type="submit">Kirim Lamaran</button></div></form>' +
      '<p class="msg" id="s-err" role="alert"></p><div id="s-pv" hidden></div></section>';
    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:16px">' + kpis + searchRow + tpl + sendForm +
      '<section class="card"><div class="row" style="margin-bottom:12px"><h2>Semua Lamaran</h2><span class="sub" id="cnt" style="text-align:right"></span></div><div class="table-box"><table><thead><tr><th>PERUSAHAAN</th><th>POSISI</th><th>SUMBER</th><th>STATUS</th><th>TANGGAL</th><th>EMAIL / CATATAN</th><th></th></tr></thead><tbody id="tbl"></tbody></table></div></section></div>';

    function paintTable() {
      var q = f.q.toLowerCase();
      var list = state.apps.filter(function (a) {
        var ok = true;
        if (f.flt.indexOf('src:') === 0) ok = a.source === f.flt.slice(4);
        if (f.flt.indexOf('st:') === 0) ok = a.status === f.flt.slice(3);
        return ok && (!q || (a.company + ' ' + a.position + ' ' + a.email).toLowerCase().indexOf(q) >= 0);
      });
      $('#tbl').innerHTML = appRows(list, true);
      $('#cnt').textContent = 'Menampilkan ' + list.length + ' dari ' + state.apps.length + ' lamaran';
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
    }
    paintTable();
    $('#f-q').addEventListener('input', function () { f.q = this.value; paintTable(); });
    $('#f-flt').addEventListener('change', function () { f.flt = this.value; paintTable(); });
    $('#f-reset').addEventListener('click', function () { f.q = ''; f.flt = ''; $('#f-q').value = ''; $('#f-flt').value = ''; paintTable(); });
    $('#tpl-toggle').addEventListener('click', function () { P.tplOpen = !P.tplOpen; $('#tpl').hidden = !P.tplOpen; this.classList.toggle('on', P.tplOpen); this.setAttribute('aria-expanded', P.tplOpen ? 'true' : 'false'); });
    $('#tpl-close').addEventListener('click', function () { $('#tpl-toggle').click(); });
    view.querySelectorAll('[data-ph]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = $('#t-body'), v = t.value;
        t.value = v + (v && !/\s$/.test(v) ? ' ' : '') + b.dataset.ph; t.focus();
      });
    });
    $('#tpl-reset').addEventListener('click', function () { $('#t-subj').value = DEF_SUBJ; $('#t-body').value = DEF_BODY; toast('Dikembalikan ke bawaan. Klik Simpan untuk menyimpan.'); });
    $('#tpl-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = this.querySelector('button[type=submit]');
      busy(btn, true, 'Menyimpan...');
      api('/api/settings', { method: 'PUT', body: { email_subject: $('#t-subj').value, email_body: $('#t-body').value } })
        .then(function () { toast('Template email tersimpan'); P.tplOpen = true; return reload(); })
        .catch(function (err) { toast(err.message, true); }).then(function () { busy(btn, false); });
    });

    var form = $('#s-form'), err = $('#s-err'), pv = $('#s-pv');
    function data() { return { email: $('#s-email').value.trim(), company: $('#s-company').value.trim(), position: $('#s-pos').value, job_url: $('#s-url').value.trim() }; }
    function dup(d) {
      return state.apps.some(function (a) { return a.email && a.email.toLowerCase() === d.email.toLowerCase() && a.company.toLowerCase() === d.company.toLowerCase() && (a.position || '').toLowerCase() === d.position.toLowerCase() && ['terkirim', 'wawancara', 'diterima', 'ditolak'].indexOf(a.status) >= 0; });
    }
    form.addEventListener('input', function () { err.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = data();
      err.textContent = '';
      if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(d.email)) { err.textContent = 'Email perusahaan belum benar.'; return; }
      if (!d.company) { err.textContent = 'Nama perusahaan wajib diisi.'; return; }
      if (d.job_url && !/^https?:\/\//.test(d.job_url)) { err.textContent = 'Link lowongan harus diawali https://'; return; }
      if (state.summary.sentToday >= state.summary.dailyLimit) { err.textContent = 'Batas ' + state.summary.dailyLimit + ' email hari ini sudah tercapai.'; return; }
      if (dup(d)) { err.textContent = 'Lamaran ke ' + d.company + ' untuk posisi ini sudah pernah dikirim.'; return; }
      var btn = form.querySelector('button[type=submit]');
      busy(btn, true, 'Menyiapkan...');
      api('/api/preview', { method: 'POST', body: { company: d.company, position: d.position } }).then(function (r) {
        pv.hidden = false;
        pv.innerHTML = '<div class="preview" style="margin-top:12px"><div class="preview-subject">Kepada: ' + esc(d.email) + '<br>Subjek: ' + esc(r.subject) + '</div>' + esc(r.body) + '</div>' +
          '<div class="actions"><button class="btn btn-primary" type="button" id="s-confirm">Konfirmasi Kirim</button><button class="btn" type="button" id="s-edit">Ubah data</button></div>';
        $('#s-edit').addEventListener('click', function () { pv.hidden = true; pv.innerHTML = ''; });
        $('#s-confirm').addEventListener('click', function () {
          var b2 = this;
          busy(b2, true, 'Mengirim...');
          api('/api/send', { method: 'POST', body: d }).then(function (res) {
            toast(res.duplicate ? 'Sudah pernah terkirim sebelumnya, dicatat ulang' : 'Lamaran ke ' + d.company + ' (' + d.position + ') terkirim.');
            return reload();
          }).catch(function (e2) { toast(e2.message, true); busy(b2, false); reload(); });
        });
      }).catch(function (e3) { err.textContent = e3.message; }).then(function () { busy(btn, false); });
    });
    if (sub === 'template') { var t = $('#tpl'); t.scrollIntoView({ block: 'start' }); $('#t-subj').focus({ preventScroll: true }); }
  };

  /* ---------- Job Portal: jendela di dalam aplikasi desktop; di browser biasa tab baru ---------- */
  function curPos() { return (state.positions[0] && state.positions[0].name) || state.settings.default_position; }
  function customSources() { try { return JSON.parse(localStorage.getItem('hc-sources') || '[]'); } catch (e) { return []; } }
  function allPortals() {
    return PORTALS.concat(customSources().map(function (c) {
      var host = ''; try { host = new URL(c.url).hostname.replace(/^www\./, ''); } catch (e) { /* abaikan */ }
      return { name: c.name, color: '#6b7690', home: c.url, search: '', url: c.url, custom: true, host: new RegExp(host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') || '^$') };
    }));
  }
  function portalUrl(p, kw) { return p.custom ? p.url : p.search + encodeURIComponent(kw); }

  PAGES.portal = function () {
    var D = window.hsansDesktop || null;
    var P = PAGES.portal;
    var opened = state.apps.filter(function (a) { return a.status === 'dibuka'; });
    var kw = state.settings.default_position;
    var cur = P.cur === undefined ? 0 : P.cur;
    var listHtml = '<section class="card"><div class="row"><h2 style="flex:1 1 auto">Tercatat dari Portal</h2><span class="sub">Berubah otomatis saat email konfirmasi masuk ke Gmail</span></div>' +
      (opened.length ? opened.map(function (a) {
        return '<div class="rec"><div style="flex:1 1 200px;min-width:0"><strong>' + esc(a.company) + '</strong><div class="sub">' + esc(a.source) + ' dibuka ' + fmtDate(a.created_at) + '</div></div>' +
          '<span class="badge s-dibuka">Menunggu konfirmasi</span><button class="btn btn-sm btn-soft" type="button" data-done="' + a.id + '">Sudah dilamar</button><button class="btn btn-sm" type="button" data-cancel="' + a.id + '">Batal</button></div>';
      }).join('') : '<p class="empty">Belum ada. Lowongan yang Anda catat dari portal muncul di sini.</p>') + '</section>';

    var PT = allPortals();
    if (cur >= PT.length) cur = 0;
    var body;
    if (D) {
      var tabsHtml = PT.map(function (p, i) {
        return '<button type="button" class="ptab icon' + (i === cur ? ' on' : '') + '" data-ptab="' + i + '" aria-label="' + esc(p.name) + '" title="' + esc(p.name) + '"><span class="pl" style="background:' + p.color + '">' + esc(p.name.charAt(0)) + '</span></button>';
      }).join('');
      body = '<section class="card browser"><div class="bbar"><button class="icon-btn sm ghost" type="button" id="tabs-toggle" aria-expanded="true" aria-label="Sembunyikan ikon portal" title="Sembunyikan ikon portal">' + icon('chev', 16).replace('<svg', '<svg style="transform:scaleX(-1)"') + '</button>' +
        '<span id="ptabs" class="ptabs">' + tabsHtml + '<button type="button" class="ptab icon add" id="src-add" aria-expanded="false" aria-label="Tambah sumber lamaran lain" title="Tambah sumber lamaran lain">+</button><span class="vsep" aria-hidden="true"></span></span>' +
        '<button class="icon-btn sm" type="button" id="b-back" aria-label="Kembali">' + icon('chev', 16).replace('<svg', '<svg style="transform:scaleX(-1)"') + '</button>' +
        '<button class="icon-btn sm" type="button" id="b-fwd" aria-label="Maju">' + icon('chev', 16) + '</button>' +
        '<input id="b-url" type="url" aria-label="Alamat halaman" placeholder="https://"><span class="login-ok"><i class="dot" style="background:var(--ok)"></i>Login tersimpan</span></div>' +
        '<form id="src-form" class="form srcform" hidden><div class="row"><div class="form"><label for="sn">Nama sumber</label><input id="sn" placeholder="Website PT Contoh"></div><div class="form" style="flex:2 1 280px"><label for="su">Alamat halaman karier</label><input id="su" type="url" placeholder="https://perusahaan.co.id/karier"></div></div><span class="msg" id="sm" role="alert"></span><div class="actions"><button class="btn btn-primary btn-sm" type="submit">Tambah</button><button class="btn btn-sm" type="button" id="src-cancel">Batal</button></div></form>' +
        '<div id="portal-slot" class="slot"></div>' +
        '<div class="capbar"><span id="cap-text" class="cap-text">Buka lowongan, lalu klik Lamar di portal.</span><button class="btn btn-primary btn-sm" type="button" id="cap-btn">Catat sudah dilamar</button></div>' +
        '<form id="cap-form" class="form capform" hidden><div class="row"><div class="form"><label for="c-company">Perusahaan</label><input id="c-company"></div><div class="form"><label for="c-title">Posisi di portal</label><input id="c-title"></div></div><div class="actions"><button class="btn btn-primary btn-sm" type="submit">Simpan catatan</button><button class="btn btn-sm" type="button" id="cap-cancel">Batal</button></div></form></section>';
    } else {
      body = '<section class="card"><h2>Buka Portal di Dalam Aplikasi</h2><p class="sub">Browser biasa tidak boleh menampilkan LinkedIn, Jobstreet, Glints, atau Indeed di dalam halaman web. Pakai aplikasi desktop Hsans Career (folder <b>desktop</b> di repo) agar portal tampil di sini dengan login tersimpan. Di browser ini, portal dibuka di tab baru.</p>' +
        '<form id="p-form" class="form" style="margin-top:12px" novalidate><label for="p-url">Link lowongan</label><input id="p-url" type="url" placeholder="https://id.jobstreet.com/id/job/..." required>' +
        '<div class="row"><div class="form"><label for="p-company">Perusahaan</label><input id="p-company" required></div><div class="form"><label for="p-source">Portal</label><select id="p-source">' + SOURCES.filter(function (s) { return s !== 'Email'; }).map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="actions"><button class="btn btn-primary" type="submit">Buka &amp; Catat</button>' + PORTALS.map(function (p) { return '<a class="btn btn-soft btn-sm" target="_blank" rel="noopener noreferrer" href="' + p.search + encodeURIComponent(kw) + '">Cari di ' + p.name + '</a>'; }).join('') + '</div></form></section>';
    }
    view.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px">' + body + listHtml + '</div>';

    view.querySelectorAll('[data-ptab]').forEach(function (b) {
      b.addEventListener('click', function () {
        P.cur = Number(b.dataset.ptab);
        if (D) { D.portalOpen(portalUrl(PT[P.cur], curPos())); view.querySelectorAll('[data-ptab]').forEach(function (x) { x.classList.toggle('on', x === b); }); }
        else PAGES.portal();
      });
    });
    function patch(id, status, msg) {
      api('/api/applications/' + id, { method: 'PATCH', body: { status: status } }).then(function () { toast(msg); return reload(); }).catch(function (err) { toast(err.message, true); });
    }
    view.querySelectorAll('[data-done]').forEach(function (b) { b.addEventListener('click', function () { patch(b.dataset.done, 'terkirim', 'Ditandai terkirim'); }); });
    view.querySelectorAll('[data-cancel]').forEach(function (b) { b.addEventListener('click', function () { patch(b.dataset.cancel, 'draf', 'Dipindah ke draf'); }); });

    if (!D) {
      $('#p-url').addEventListener('input', function () {
        var v = this.value.toLowerCase();
        PORTALS.forEach(function (p) { if (p.host.test(v)) $('#p-source').value = p.name; });
      });
      $('#p-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var url = $('#p-url').value.trim(), company = $('#p-company').value.trim(), position = curPos();
        if (!/^https:\/\//.test(url) || !company) { toast('Isi link lowongan (https://) dan nama perusahaan', true); return; }
        var tab = window.open(url, '_blank');
        if (tab) { try { tab.opener = null; } catch (err) { /* abaikan */ } }
        var btn = this.querySelector('button[type=submit]');
        busy(btn, true, 'Mencatat...');
        api('/api/preview', { method: 'POST', body: { company: company, position: position } })
          .then(function (r) { return copyText(r.coverText).catch(function () {}); })
          .then(function () { return api('/api/applications', { method: 'POST', body: { company: company, position: position, source: $('#p-source').value, job_url: url, status: 'dibuka' } }); })
          .then(function () { toast(tab === null ? 'Dicatat. Surat pengantar tersalin; izinkan pop-up kalau portal tidak terbuka.' : 'Dicatat dan surat pengantar tersalin. Tempel di kolom pesan portal.'); return reload(); })
          .catch(function (err) { toast(err.message, true); })
          .then(function () { busy(btn, false); });
      });
      return;
    }

    /* Mode desktop: jendela portal ditempel di atas #portal-slot. */
    var slot = $('#portal-slot'), info = { url: '', title: '' };
    function place() { if (!document.body.contains(slot)) return; var r = slot.getBoundingClientRect(); D.portalBounds({ x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }); }
    place();
    P.onResize = place;
    if (P.rz) { window.removeEventListener('resize', P.rz); window.removeEventListener('scroll', P.rz, true); }
    P.rz = function () { if (P.onResize) P.onResize(); };
    window.addEventListener('resize', P.rz); window.addEventListener('scroll', P.rz, true);
    D.onPortalNav(function (i) {
      info = i;
      var u = $('#b-url'); if (u && document.activeElement !== u) u.value = i.url;
      var t = $('#cap-text'); if (t) t.textContent = i.title ? 'Halaman: ' + i.title : 'Buka lowongan, lalu klik Lamar di portal.';
    });
    D.onPortalApply(function (i) {
      info = i;
      var urlKey = i.url.split('#')[0];
      var company = guessCompany(i.title);
      var src = 'Lainnya';
      PT.forEach(function (p) { if (p.host.test(i.url.toLowerCase())) src = p.custom ? 'Lainnya' : p.name; });
      var dupe = state.apps.some(function (a) { return a.job_url && a.job_url.split('#')[0] === urlKey; });
      if (dupe) { toast('Lowongan ini sudah tercatat.'); return; }
      if (!company) { $('#cap-btn').click(); toast('Isi nama perusahaan, lalu simpan.'); return; }
      api('/api/applications', { method: 'POST', body: { company: company, position: curPos(), source: src, job_url: /^https:\/\//.test(i.url) ? i.url : '', status: 'dibuka' } })
        .then(function () { toast('Tercatat otomatis: ' + company + ' (' + src + '). Cek perusahaan di Lamaran bila salah.'); return reload(); })
        .catch(function (err) { toast(err.message, true); });
    });
    D.portalOpen(P.last || portalUrl(PT[cur], curPos()));
    $('#tabs-toggle').addEventListener('click', function () {
      var box = $('#ptabs'), hide = !box.hidden; box.hidden = hide; this.setAttribute('aria-expanded', hide ? 'false' : 'true');
      this.setAttribute('aria-label', hide ? 'Tampilkan ikon portal' : 'Sembunyikan ikon portal');
      setTimeout(place, 0);
    });
    $('#src-add').addEventListener('click', function () { var f = $('#src-form'); f.hidden = !f.hidden; this.setAttribute('aria-expanded', f.hidden ? 'false' : 'true'); setTimeout(place, 0); if (!f.hidden) $('#sn').focus(); });
    $('#src-cancel').addEventListener('click', function () { $('#src-add').click(); });
    $('#src-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('#sn').value.trim(), u = $('#su').value.trim();
      if (!n || n.length > 40) { $('#sm').textContent = 'Nama sumber wajib diisi (maksimal 40 huruf).'; return; }
      if (!/^https:\/\//.test(u)) { $('#sm').textContent = 'Alamat harus diawali https://'; return; }
      var list = customSources(); list.push({ name: n, url: u });
      try { localStorage.setItem('hc-sources', JSON.stringify(list.slice(-8))); } catch (err) { /* abaikan */ }
      P.cur = PORTALS.length + list.length - 1; P.last = u; PAGES.portal();
    });
    $('#b-back').addEventListener('click', function () { D.portalBack(); });
    $('#b-fwd').addEventListener('click', function () { D.portalForward(); });
    $('#b-url').addEventListener('keydown', function (e) { if (e.key === 'Enter' && /^https:\/\//.test(this.value.trim())) D.portalOpen(this.value.trim()); });
    function guessCompany(title) {
      var parts = String(title || '').split(/\s[-|–·]\s|\sat\s|\sdi\s/i).map(function (x) { return x.trim(); }).filter(Boolean);
      return parts.length > 1 ? parts[1] : '';
    }
    $('#cap-btn').addEventListener('click', function () {
      $('#cap-form').hidden = false;
      $('#c-company').value = guessCompany(info.title);
      $('#c-title').value = (info.title || '').slice(0, 150);
      $('#c-company').focus();
    });
    $('#cap-cancel').addEventListener('click', function () { $('#cap-form').hidden = true; });
    $('#cap-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var company = $('#c-company').value.trim();
      if (!company) { toast('Isi nama perusahaan', true); return; }
      var src = 'Lainnya';
      PT.forEach(function (p) { if (p.host.test(info.url.toLowerCase())) src = p.custom ? 'Lainnya' : p.name; });
      api('/api/applications', { method: 'POST', body: { company: company, position: curPos(), source: src, job_url: /^https:\/\//.test(info.url) ? info.url : '', status: 'dibuka' } })
        .then(function () { P.last = info.url; toast('Tercatat: ' + company + ' (' + src + ').'); return reload(); })
        .catch(function (err) { toast(err.message, true); });
    });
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

  /* Pratinjau dokumen Drive: jendela melayang seperti di STARLITE (ikon tipe file, Unduh, salin link, tutup). */
  function driveInfo(url) {
    var m = String(url || '').match(/\/d\/([\w-]{20,})/) || String(url || '').match(/[?&]id=([\w-]{20,})/);
    if (!m) return null;
    var isDoc = /docs\.google\.com\/document/.test(url);
    return {
      id: m[1],
      preview: isDoc ? 'https://docs.google.com/document/d/' + m[1] + '/preview' : 'https://drive.google.com/file/d/' + m[1] + '/preview',
      download: isDoc ? 'https://docs.google.com/document/d/' + m[1] + '/export?format=pdf' : 'https://drive.google.com/uc?export=download&id=' + m[1]
    };
  }
  function closePreview() {
    var m = document.getElementById('pv-modal');
    if (!m) return;
    document.removeEventListener('keydown', closePreview.onKey);
    var back = closePreview.back; m.remove();
    if (back && document.body.contains(back)) back.focus();
  }
  function openPreview(p, kind, trigger) {
    var url = kind === 'cv' ? p.cv_url : p.cover_url;
    var info = driveInfo(url);
    if (!info) { toast('Link dokumen belum diisi atau tidak valid', true); return; }
    closePreview();
    closePreview.back = trigger;
    var m = document.createElement('div');
    m.id = 'pv-modal'; m.className = 'pvm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Pratinjau dokumen');
    m.innerHTML = '<div class="pvm-card"><div class="pvm-head">' +
      '<span class="pvm-ico" style="background:' + (kind === 'cv' ? '#be123c1a' : '#2b4fc71a') + ';color:' + (kind === 'cv' ? '#be123c' : '#2b4fc7') + '">' + icon('doc', 17) + '</span>' +
      '<div class="pvm-t"><p>' + (kind === 'cv' ? 'CV' : 'Surat Pengantar') + '</p><span>' + esc(p.name) + '</span></div>' +
      '<a class="pvm-dl" href="' + esc(info.download) + '" target="_blank" rel="noopener noreferrer" title="Unduh" aria-label="Unduh dokumen">' + icon('download', 14) + '<span>Unduh</span></a>' +
      '<button type="button" class="pvm-ib pvm-copy" title="Salin link dokumen" aria-label="Salin link dokumen">' + icon('link', 14) + '</button>' +
      '<button type="button" class="pvm-ib pvm-x" title="Tutup (Esc)" aria-label="Tutup pratinjau">' + icon('close', 14) + '</button></div>' +
      '<div class="pvm-body"><div class="pvm-load">Memuat dokumen…</div><iframe title="Pratinjau dokumen" src="' + esc(info.preview) + '" referrerpolicy="no-referrer-when-downgrade"></iframe></div>' +
      '<div class="pvm-foot">' + icon('info', 13) + '<span>Dokumen tidak tampil? Akun Google di browser ini mungkin belum punya akses.</span>' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Buka di tab baru</a><span>atau</span><a href="' + esc(info.download) + '" target="_blank" rel="noopener noreferrer">unduh</a></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) closePreview(); });
    m.querySelector('.pvm-x').addEventListener('click', closePreview);
    m.querySelector('.pvm-copy').addEventListener('click', function () {
      var b = this; copyText(url).then(function () { toast('Link dokumen disalin'); b.title = 'Tersalin'; }).catch(function () { toast('Gagal menyalin link', true); });
    });
    closePreview.onKey = function (e) { if (e.key === 'Escape') closePreview(); };
    document.addEventListener('keydown', closePreview.onKey);
    m.querySelector('.pvm-x').focus();
  }

  PAGES.background = function () {
    var s = state.settings, B = PAGES.background;
    var editing = B.editId === undefined ? null : B.editId;
    var cur = editing && editing !== 'new' ? state.positions.filter(function (p) { return p.id === editing; })[0] : null;
    var pfCur = B.pfId === undefined ? null : state.positions.filter(function (p) { return p.id === B.pfId; })[0];
    function pfUrl(p) { return p.portfolio_url || s.portfolio_url || ''; }
    function docCell(p, kind) {
      var url = kind === 'cv' ? p.cv_url : p.cover_url, label = kind === 'cv' ? 'CV' : 'Surat Pengantar';
      if (!url) return '<span class="sub">Belum diisi</span>';
      return '<button type="button" class="doc-btn" data-pv="' + p.id + ':' + kind + '" aria-label="Pratinjau ' + label.toLowerCase() + ' ' + esc(p.name) + '" title="Klik untuk pratinjau">' +
        '<span class="doc-ic">' + icon(kind === 'cv' ? 'doc' : 'mail', 15) + '</span><span class="doc-n">' + label + '</span></button>';
    }
    var rows = state.positions.map(function (p) {
      var u = pfUrl(p);
      var pf = '<div class="pf-icons"><a class="ibtn" href="' + esc(u || '#') + '" target="_blank" rel="noopener noreferrer" aria-label="Buka portofolio ' + esc(p.name) + '" title="' + esc(u || 'Belum ada link') + '"' + (u ? '' : ' style="opacity:.4;pointer-events:none"') + '>' + icon('link', 15) + '</a>' +
        '<button type="button" class="ibtn" data-pcopy="' + p.id + '" aria-label="Salin link portofolio ' + esc(p.name) + '" title="Salin link"' + (u ? '' : ' disabled') + '>' + icon('copy', 15) + '</button>' +
        '<button type="button" class="ibtn" data-pfedit="' + p.id + '" aria-label="Ubah link portofolio ' + esc(p.name) + '" title="Ubah link portofolio">' + icon('edit', 15) + '</button></div>';
      var ok = p.cv_url && p.cover_url;
      return '<tr><td class="company">' + esc(p.name) + '</td><td>' + docCell(p, 'cv') + '</td><td>' + docCell(p, 'cover') + '</td><td>' + pf + '</td>' +
        '<td><span class="badge ' + (ok ? 's-terkirim' : 's-dibuka') + '">' + (ok ? 'Lengkap' : 'Belum lengkap') + '</span></td>' +
        '<td><div class="actions" style="margin:0;justify-content:flex-end"><button class="btn btn-sm" type="button" data-edit="' + p.id + '">Ubah</button><button class="btn btn-sm btn-danger" type="button" data-pdel="' + p.id + '">Hapus</button></div></td></tr>';
    }).join('');
    var form = editing ? '<form id="pos-form" class="form" style="margin-top:16px"><h3 style="font-size:13.5px">' + (cur ? 'Ubah posisi' : 'Tambah posisi') + '</h3>' +
      '<label for="pf-name">Nama posisi</label><input id="pf-name" value="' + esc(cur ? cur.name : '') + '">' +
      '<label for="pf-cv">Link CV (Google Drive)</label><input id="pf-cv" type="url" placeholder="https://drive.google.com/file/d/..." value="' + esc(cur ? cur.cv_url : '') + '">' +
      '<label for="pf-cover">Link template surat pengantar (Google Docs)</label><input id="pf-cover" type="url" placeholder="https://docs.google.com/document/d/..." value="' + esc(cur ? cur.cover_url : '') + '">' +
      '<label for="pf-port">Link portofolio (opsional)</label><input id="pf-port" type="url" placeholder="https://" value="' + esc(cur ? cur.portfolio_url : '') + '">' +
      '<span class="hint">Placeholder di template surat: {{tanggal}}, {{nama_perusahaan}}, {{posisi}}, {{link_portofolio}}. Dokumen harus bisa dibuka oleh akun Google yang menjalankan Apps Script. Kalau link portofolio kosong, link bawaan dipakai.</span>' +
      '<div class="actions"><button class="btn btn-primary" type="submit">Simpan</button><button class="btn" type="button" id="pf-cancel">Batal</button></div></form>' : '';
    var pfForm = pfCur ? '<form id="pfe-form" class="form" style="margin-top:16px"><label for="pfe-url">Link portofolio · ' + esc(pfCur.name) + '</label>' +
      '<input id="pfe-url" type="url" placeholder="https://" value="' + esc(pfCur.portfolio_url || '') + '"><span class="msg" id="pfe-msg" role="alert"></span>' +
      '<div class="actions"><button class="btn btn-primary btn-sm" type="submit">Simpan link</button><button class="btn btn-sm" type="button" id="pfe-cancel">Batal</button></div></form>' : '';
    view.innerHTML = '<section class="card"><div class="row" style="margin-bottom:12px"><div style="flex:1 1 auto"><h2>Posisi dan Dokumen</h2><span class="sub">Klik CV atau surat pengantar untuk melihat pratinjaunya. Setiap posisi memakai dokumen dan link portofolionya sendiri saat lamaran dikirim.</span></div><button class="btn btn-primary btn-sm" type="button" id="pos-add" style="flex:0 0 auto">Tambah Posisi</button></div>' +
      '<div class="table-box"><table style="min-width:860px"><thead><tr><th>POSISI</th><th>CV</th><th>SURAT PENGANTAR</th><th>PORTOFOLIO</th><th>STATUS</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' + pfForm + form + '</section>';
    $('#pos-add').addEventListener('click', function () { B.editId = 'new'; B.pfId = undefined; PAGES.background(); $('#pf-name').focus(); });
    view.querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { B.editId = Number(b.dataset.edit); B.pfId = undefined; PAGES.background(); $('#pf-name').focus(); }); });
    view.querySelectorAll('[data-pv]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.dataset.pv.split(':'), pos = state.positions.filter(function (x) { return x.id === Number(parts[0]); })[0];
        if (pos) openPreview(pos, parts[1], b);
      });
    });
    view.querySelectorAll('[data-pcopy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pos = state.positions.filter(function (x) { return x.id === Number(b.dataset.pcopy); })[0];
        if (!pos || !pfUrl(pos)) return;
        copyText(pfUrl(pos)).then(function () { toast('Link portofolio disalin'); b.title = 'Tersalin'; }).catch(function () { toast('Gagal menyalin link', true); });
      });
    });
    view.querySelectorAll('[data-pfedit]').forEach(function (b) { b.addEventListener('click', function () { B.pfId = Number(b.dataset.pfedit); B.editId = undefined; PAGES.background(); $('#pfe-url').focus(); }); });
    view.querySelectorAll('[data-pdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Yakin hapus?'; return; }
        api('/api/positions/' + b.dataset.pdel, { method: 'DELETE' }).then(function () { toast('Posisi dihapus'); return reload(); }).catch(function (err) { toast(err.message, true); });
      });
    });
    if (pfCur) {
      $('#pfe-cancel').addEventListener('click', function () { B.pfId = undefined; PAGES.background(); });
      $('#pfe-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var u = $('#pfe-url').value.trim();
        if (u && !/^https:\/\/\S+\.\S+$/.test(u)) { $('#pfe-msg').textContent = 'Link harus diawali https:// dan berupa alamat yang valid.'; return; }
        var btn = this.querySelector('button[type=submit]');
        busy(btn, true, 'Menyimpan...');
        api('/api/positions/' + pfCur.id, { method: 'PUT', body: { name: pfCur.name, cv_url: pfCur.cv_url, cover_url: pfCur.cover_url, portfolio_url: u } })
          .then(function () { B.pfId = undefined; toast('Link portofolio tersimpan'); return reload(); })
          .catch(function (err) { $('#pfe-msg').textContent = err.message; busy(btn, false); });
      });
    }
    if (editing) {
      $('#pf-cancel').addEventListener('click', function () { B.editId = undefined; PAGES.background(); });
      $('#pos-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = this.querySelector('button[type=submit]');
        busy(btn, true, 'Menyimpan...');
        var body = { name: $('#pf-name').value, cv_url: $('#pf-cv').value, cover_url: $('#pf-cover').value, portfolio_url: $('#pf-port').value };
        api(cur ? '/api/positions/' + cur.id : '/api/positions', { method: cur ? 'PUT' : 'POST', body: body })
          .then(function () { B.editId = undefined; toast('Posisi tersimpan'); return reload(); })
          .catch(function (err) { toast(err.message, true); busy(btn, false); });
      });
    }
  };

  PAGES.pengaturan = function (sub) {
    var genFields = [
      { key: 'default_position', label: 'Posisi bawaan' },
      { key: 'daily_limit', label: 'Batas kirim email per hari', type: 'number', attrs: ' min="1" max="90"' },
      { key: 'apps_script_url', label: 'URL Web App Apps Script', type: 'url', hint: 'Berakhiran /exec, dari Deploy › Manage deployments.' }
    ];
    var ready = state.summary.appsScriptReady;
    view.innerHTML = '<section class="grid-2">' +
      '<div style="display:flex;flex-direction:column;gap:20px"><div class="card"><h2 style="margin-bottom:12px">Umum dan Koneksi</h2>' + settingsForm(genFields, 'gen-form') + '</div>' +
      '<div class="card"><h2>Status Koneksi</h2><div class="chips" style="margin:10px 0">' +
      '<span class="chip">URL Apps Script: ' + (state.settings.apps_script_url ? 'terisi' : 'belum diisi') + '</span>' +
      '<span class="chip">Kunci API di Cloudflare: ' + (state.keySet ? 'terpasang' : 'belum dipasang') + '</span>' +
      '<span class="chip">Sinkron Gmail terakhir: ' + (state.summary.lastGmailSync ? fmtDate(state.summary.lastGmailSync) : 'belum pernah') + '</span></div>' +
      '<button class="btn btn-soft" type="button" id="test-conn"' + (ready ? '' : ' disabled') + '>Tes koneksi</button></div></div>' +
      '<div class="card"><h2>Subjek dan Isi Email</h2><p class="sub">Diatur dari halaman Lamaran, lewat ikon pengaturan di sebelah kolom pencarian.</p><div class="actions"><a class="btn btn-soft btn-sm" href="#lamaran/template">Buka di Lamaran</a></div></div></section>';
    bindSettings('gen-form', ['default_position', 'daily_limit', 'apps_script_url']);
    $('#test-conn').addEventListener('click', function () {
      var btn = this;
      busy(btn, true, 'Menguji...');
      api('/api/test-connection', { method: 'POST', body: {} }).then(function (r) {
        toast('Terhubung. Sisa kuota Google hari ini: ' + r.quota + ' email');
      }).catch(function (err) { toast(err.message, true); }).then(function () { busy(btn, false); });
    });
  };

  PAGES.saya = function () {
    var items = [
      ['#background', 'background', 'Background Career', 'Posisi, CV, surat pengantar, portofolio'],
      ['#lamaran/template', 'mail', 'Subjek dan Isi Email', 'Template email lamaran'],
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
