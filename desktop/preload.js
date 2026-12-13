'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// Jembatan sempit ke jendela portal. Tidak ada akses Node untuk halaman web.
contextBridge.exposeInMainWorld('hsansDesktop', {
  portalOpen: (url) => ipcRenderer.send('portal:open', String(url)),
  portalBounds: (b) => ipcRenderer.send('portal:bounds', { x: b.x, y: b.y, width: b.width, height: b.height }),
  portalHide: () => ipcRenderer.send('portal:hide'),
  portalBack: () => ipcRenderer.send('portal:back'),
  portalForward: () => ipcRenderer.send('portal:forward'),
  onPortalApply: (cb) => {
    ipcRenderer.removeAllListeners('portal:apply');
    ipcRenderer.on('portal:apply', (_e, info) => cb({ url: String(info.url || ''), title: String(info.title || ''), label: String(info.label || '') }));
  },
  onPortalNav: (cb) => {
    ipcRenderer.removeAllListeners('portal:nav');
    ipcRenderer.on('portal:nav', (_e, info) => cb({ url: String(info.url || ''), title: String(info.title || '') }));
  }
});
