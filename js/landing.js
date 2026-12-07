/**
 * myShift — Landing Page Controller (v0.7.0)
 * Pure Vanilla JS: renders landing page directly into index.html with OS-aware CTA & guide modals.
 */

import {
  applyLandingPreviewTheme,
  bindLandingEvents,
  detectLandingPlatform,
  renderLandingMarkup,
  resolveApkDownloadUrl,
} from './landing-view.js';

const rootEl = document.getElementById('landing-root');
const modalRootEl = document.getElementById('lp-modal-root');

if (rootEl) {
  const platform = detectLandingPlatform();
  const apkUrl = resolveApkDownloadUrl();
  rootEl.innerHTML = renderLandingMarkup({ platform, apkUrl });
  bindLandingEvents(rootEl, modalRootEl);
  applyLandingPreviewTheme('dark', rootEl);
}
