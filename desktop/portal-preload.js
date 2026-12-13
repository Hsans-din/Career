'use strict';
// Berjalan di dalam halaman portal. Hanya MENDENGARKAN klik; tidak menekan atau mengisi apa pun.
const { ipcRenderer } = require('electron');

const APPLY = /\b(lamar(?:\s+sekarang|\s+cepat)?|kirim\s+lamaran|easy\s+apply|quick\s+apply|apply(?:\s+now|\s+on\s+company\s+site)?|submit\s+application|apply\s+with)\b/i;

document.addEventListener('click', (ev) => {
  try {
    const el = ev.target && ev.target.closest && ev.target.closest('button, a, [role="button"], input[type="submit"]');
    if (!el) return;
    const label = String(el.getAttribute('aria-label') || el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (label && label.length <= 40 && APPLY.test(label)) ipcRenderer.send('portal:apply-click', { label });
  } catch (e) { /* abaikan */ }
}, true);
