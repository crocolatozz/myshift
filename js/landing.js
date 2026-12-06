/**
 * myShift — Browser Landing Page Interaction Script (v0.4.8)
 * Pure Vanilla JS: preview theme toggle without affecting PWA main app flow.
 */

const themeButtons = document.querySelectorAll('[data-lp-set-theme]');

function applyLandingTheme(mode) {
  const resolved = mode === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-lp-theme', resolved);
  themeButtons.forEach((btn) => {
    const active = btn.getAttribute('data-lp-set-theme') === resolved;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.getAttribute('data-lp-set-theme');
    applyLandingTheme(mode);
  });
});

applyLandingTheme('dark');
