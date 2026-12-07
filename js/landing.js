/**
 * myShift — Landing Page Controller (v0.7.1)
 * Pure Vanilla JS: renders landing page directly into index.html with OS-aware CTA & guide modals.
 */

import {
  applyLandingPreviewTheme,
  bindLandingEvents,
  detectLandingPlatform,
  renderLandingMarkup,
  resolveApkDownloadUrl,
} from './landing-view.js';

// Pastikan preview dev AI Studio bebas dari Service Worker lama yang meracuni stylesheet
const isViteDev =
  typeof document !== 'undefined' && Boolean(document.querySelector('script[src*="/@vite/client"]'));
if (isViteDev && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      if (!regs || !regs.length) return;
      return Promise.all(regs.map((r) => r.unregister())).then(() => {
        if (typeof caches !== 'undefined' && caches.keys) {
          return caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
        }
      }).finally(() => {
        try {
          if (!window.sessionStorage.getItem('myshift_sw_purged_v071')) {
            window.sessionStorage.setItem('myshift_sw_purged_v071', '1');
            window.location.reload();
          }
        } catch {
          // Abaikan sessionStorage error
        }
      });
    })
    .catch(() => {});
}

const rootEl = document.getElementById('landing-root');
const modalRootEl = document.getElementById('lp-modal-root');

if (rootEl) {
  const platform = detectLandingPlatform();
  const apkUrl = resolveApkDownloadUrl();
  rootEl.innerHTML = renderLandingMarkup({ platform, apkUrl });
  bindLandingEvents(rootEl, modalRootEl);
  applyLandingPreviewTheme('dark', rootEl);
}
