'use strict';
/**
 * Hsans Career - aplikasi desktop.
 * Memuat aplikasi web Career Hsans, dan menampilkan job portal (LinkedIn, Jobstreet, Glints, Indeed)
 * di dalam jendela yang sama lewat WebContentsView. Login portal disimpan di partisi 'persist:portal'
 * (terpisah dari aplikasi), jadi cukup masuk sekali. Aplikasi ini TIDAK menekan tombol Lamar:
 * Anda yang melamar, lalu mencatatnya dengan satu klik.
 */
const path = require('path');
const { app, BrowserWindow, WebContentsView, ipcMain, shell } = require('electron');

const APP_URL = process.env.HSANS_URL || 'https://career-hsans.hsans-din.workers.dev/';
const APP_ORIGIN = new URL(APP_URL).origin;

let win = null;
let portal = null;

function sameApp(url) {
  try { return new URL(url).origin === APP_ORIGIN; } catch (e) { return false; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1000, minHeight: 640,
    title: 'Hsans Career', backgroundColor: '#f4f6fb',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  win.loadURL(APP_URL);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!sameApp(url)) { e.preventDefault(); if (/^https:/.test(url)) shell.openExternal(url); } });
  win.on('closed', () => { win = null; portal = null; });
}

function sendNav() {
  if (!win || !portal) return;
  const wc = portal.webContents;
  win.webContents.send('portal:nav', { url: wc.getURL(), title: wc.getTitle(), canBack: wc.navigationHistory.canGoBack(), canForward: wc.navigationHistory.canGoForward() });
}

function ensurePortal() {
  if (portal) return portal;
  portal = new WebContentsView({ webPreferences: { partition: 'persist:portal', preload: path.join(__dirname, 'portal-preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  win.contentView.addChildView(portal);
  const wc = portal.webContents;
  ['did-navigate', 'did-navigate-in-page', 'page-title-updated', 'did-stop-loading'].forEach((ev) => wc.on(ev, sendNav));
  // Tautan yang ingin membuka jendela baru (mis. tombol Lamar) tetap dibuka di jendela portal ini.
  wc.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) wc.loadURL(url); return { action: 'deny' }; });
  return portal;
}

// Hanya halaman aplikasi Career Hsans yang boleh mengendalikan jendela portal.
function trusted(e) {
  return win && e.sender === win.webContents && sameApp(e.senderFrame.url);
}

ipcMain.on('portal:open', (e, url) => {
  if (!trusted(e) || typeof url !== 'string' || !/^https:\/\//.test(url)) return;
  const p = ensurePortal();
  p.setVisible(true);
  if (p.webContents.getURL() !== url) p.webContents.loadURL(url).catch(() => {});
});
ipcMain.on('portal:bounds', (e, b) => {
  if (!trusted(e) || !portal || !b) return;
  const n = (v) => Math.max(0, Math.round(Number(v) || 0));
  portal.setBounds({ x: n(b.x), y: n(b.y), width: n(b.width), height: n(b.height) });
});
// Klik tombol Lamar di halaman portal (dikirim oleh portal-preload.js, hanya dari jendela portal).
ipcMain.on('portal:apply-click', (e, info) => {
  if (!win || !portal || e.sender !== portal.webContents) return;
  const wc = portal.webContents;
  win.webContents.send('portal:apply', { url: wc.getURL(), title: wc.getTitle(), label: String((info && info.label) || '').slice(0, 80) });
});
ipcMain.on('portal:hide', (e) => { if (trusted(e) && portal) portal.setVisible(false); });
ipcMain.on('portal:back', (e) => { if (trusted(e) && portal && portal.webContents.navigationHistory.canGoBack()) portal.webContents.navigationHistory.goBack(); });
ipcMain.on('portal:forward', (e) => { if (trusted(e) && portal && portal.webContents.navigationHistory.canGoForward()) portal.webContents.navigationHistory.goForward(); });

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
