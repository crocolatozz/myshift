/**
 * myShift — Landing Page Controller (v1.2.3)
 * Pure Vanilla JS: renders landing page directly into index.html with OS-aware CTA & guide modals.
 */

import {
  applyLandingPreviewTheme,
  bindLandingEvents,
  detectLandingPlatform,
  renderLandingMarkup,
} from './landing-view.js';

function isIosLandingDevice() {
  try {
    const ua = String(navigator?.userAgent || '').toLowerCase();
    return (
      /iphone|ipad|ipod/.test(ua) ||
      (navigator?.platform === 'MacIntel' && Number(navigator?.maxTouchPoints || 0) > 1)
    );
  } catch {
    return false;
  }
}

function measureLandingEnvSafeAreaBottomPx() {
  if (typeof document === 'undefined' || !document.body) return 0;
  try {
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
      'position:fixed;bottom:0;left:0;width:1px;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden;z-index:-1;';
    document.body.appendChild(probe);
    const height = probe.getBoundingClientRect().height || 0;
    probe.remove();
    return Number.isFinite(height) ? height : 0;
  } catch {
    return 0;
  }
}

function syncLandingAndroidThreeButtonSafeArea() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;
  const ua = String(navigator?.userAgent || '').toLowerCase();
  const isAndroidBrowser = /android/.test(ua) && !isIosLandingDevice();
  const envBottom = isAndroidBrowser ? measureLandingEnvSafeAreaBottomPx() : 0;
  if (isAndroidBrowser && envBottom >= 32 && envBottom <= 96) {
    const clamped = Math.round(envBottom * 100) / 100;
    root.setAttribute('data-android-nav-mode', '3button');
    root.style.setProperty('--native-nav-inset-bottom', `${clamped}px`);
  } else {
    root.removeAttribute('data-android-nav-mode');
    root.style.setProperty('--native-nav-inset-bottom', '0px');
  }
}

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
          if (!window.sessionStorage.getItem('myshift_sw_purged_v122')) {
            window.sessionStorage.setItem('myshift_sw_purged_v122', '1');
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
  rootEl.innerHTML = renderLandingMarkup({ platform });
  bindLandingEvents(rootEl, modalRootEl);
  applyLandingPreviewTheme('dark', rootEl);
  const triggerLandingSafeAreaSync = () => {
    syncLandingAndroidThreeButtonSafeArea();
  };
  triggerLandingSafeAreaSync();
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', triggerLandingSafeAreaSync, { passive: true });
    window.addEventListener('orientationchange', () => {
      triggerLandingSafeAreaSync();
      setTimeout(triggerLandingSafeAreaSync, 150);
    }, { passive: true });
    window.addEventListener('focus', () => {
      triggerLandingSafeAreaSync();
      setTimeout(triggerLandingSafeAreaSync, 150);
    });
    window.addEventListener('pageshow', () => {
      triggerLandingSafeAreaSync();
      setTimeout(triggerLandingSafeAreaSync, 150);
    });
    if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
      window.visualViewport.addEventListener('resize', triggerLandingSafeAreaSync, { passive: true });
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        triggerLandingSafeAreaSync();
        setTimeout(triggerLandingSafeAreaSync, 150);
      }
    });
  }
}
