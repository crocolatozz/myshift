/**
 * Contextual Colored Inline SVG Icon Library (No Raw Emojis)
 * Every UI label, tab, role pill, modal, and toast uses a tailored inline SVG.
 */

export function iconSvg(name, size = 18) {
  const wrap = (inner) =>
    `<span class="icon-svg" aria-hidden="true" style="width:${size}px;height:${size}px;">${inner}</span>`;

  switch (name) {
    // Navigation Tabs
    case 'tab-calendar':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="4" width="18" height="17" rx="3" stroke="#3b82f6" stroke-width="1.9"/>
          <path d="M3 9.5H21" stroke="#3b82f6" stroke-width="1.9"/>
          <path d="M8 2.5V5.5M16 2.5V5.5" stroke="#60a5fa" stroke-width="1.9" stroke-linecap="round"/>
          <rect x="7" y="13" width="4" height="4" rx="1" fill="#10b981"/>
        </svg>
      `);

    case 'tab-history':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M4 12a8 8 0 1 0 2.34-5.66L4 8.7" stroke="#f59e0b" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 4.5V8.8H8.3" stroke="#f59e0b" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 7.5V12L15 13.8" stroke="#fbbf24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'tab-yearly':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="3" width="8" height="8" rx="2" stroke="#8b5cf6" stroke-width="1.9"/>
          <rect x="13" y="3" width="8" height="8" rx="2" stroke="#a78bfa" stroke-width="1.9"/>
          <rect x="3" y="13" width="8" height="8" rx="2" stroke="#a78bfa" stroke-width="1.9"/>
          <rect x="13" y="13" width="8" height="8" rx="2" fill="#8b5cf6" fill-opacity="0.22" stroke="#8b5cf6" stroke-width="1.9"/>
        </svg>
      `);

    case 'tab-settings':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="3" stroke="#14b8a6" stroke-width="1.9"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1.02 1.44 1.09H21a2 2 0 1 1 0 4h-.09c-.65.07-1.18.49-1.51 1.91Z" stroke="#64748b" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    // Header Controls
    case 'refresh':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'chevron-left':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'chevron-right':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'chevron-down':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'arrow-left':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'close':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        </svg>
      `);

    // Contextual Role Icons
    case 'role-spv':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 2.5L4.5 6v5.5c0 4.9 3.2 9.4 7.5 10.5 4.3-1.1 7.5-5.6 7.5-10.5V6L12 2.5z" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M12 8l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4L12 8z" fill="#f59e0b"/>
        </svg>
      `);

    case 'role-dcs':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="4" width="18" height="12" rx="2.5" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6" stroke-width="1.9"/>
          <path d="M6.5 11l2.5-2.5 2.5 2.5 3-3.5 3 2.5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8 20h8M12 16v4" stroke="#3b82f6" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
      `);

    case 'role-korlap':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9" fill="#8b5cf6" fill-opacity="0.16" stroke="#8b5cf6" stroke-width="1.9"/>
          <polygon points="14.8,9.2 13,13 9.2,14.8 11,11" fill="#a78bfa" stroke="#8b5cf6" stroke-width="1.3" stroke-linejoin="round"/>
        </svg>
      `);

    case 'role-lap':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M5 14a7 7 0 0 1 14 0v2H5v-2z" fill="#10b981" fill-opacity="0.18" stroke="#10b981" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M12 7v4M3 16h18" stroke="#10b981" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M8 16v1.5a4 4 0 0 0 8 0V16" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `);

    case 'role-magang':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="4" y="4" width="16" height="16" rx="4" fill="#14b8a6" fill-opacity="0.16" stroke="#14b8a6" stroke-width="1.9"/>
          <path d="M12 8v8M8 12h8" stroke="#14b8a6" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    case 'role-none':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="4" y="6" width="16" height="12" rx="3" stroke="#64748b" stroke-width="1.8" stroke-dasharray="3 2"/>
          <path d="M9 12h6" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `);

    case 'group':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="9" cy="8.5" r="3.2" fill="#3b82f6" fill-opacity="0.18" stroke="#3b82f6" stroke-width="1.8"/>
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" stroke="#3b82f6" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="16.5" cy="9.5" r="2.5" stroke="#60a5fa" stroke-width="1.7"/>
          <path d="M16 14.5a4.5 4.5 0 0 1 4.5 4.5" stroke="#60a5fa" stroke-width="1.7" stroke-linecap="round"/>
        </svg>
      `);

    // General UI Icons
    case 'user':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="8" r="4" fill="#3b82f6" fill-opacity="0.18" stroke="#3b82f6" stroke-width="1.9"/>
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="#3b82f6" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
      `);

    case 'search':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="11" cy="11" r="6.5" stroke="#64748b" stroke-width="2"/>
          <path d="M16 16l4.5 4.5" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    case 'palette':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M4 7.5A3.5 3.5 0 0 1 7.5 4h4.38a3 3 0 0 1 2.12.88l5.12 5.12a2.5 2.5 0 0 1 0 3.54l-5.58 5.58a2.5 2.5 0 0 1-3.54 0L4.88 14A3 3 0 0 1 4 11.88V7.5Z" fill="#0ea5e9" fill-opacity="0.16" stroke="#0284c7" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="8.75" cy="8.75" r="1.65" fill="#10b981"/>
        </svg>
      `);

    case 'theme':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="4.5" fill="#fbbf24" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.8"/>
          <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `);

    case 'bell':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="#10b981" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'download':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'menu-dots':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="5.5" r="2" fill="#f59e0b"/>
          <circle cx="12" cy="12" r="2" fill="#f59e0b"/>
          <circle cx="12" cy="18.5" r="2" fill="#f59e0b"/>
        </svg>
      `);

    case 'share-ios':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3v11m0-11l-3.5 3.5M12 3l3.5 3.5" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8 9H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2" stroke="#38bdf8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'device-iphone':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="6.5" y="2.5" width="11" height="19" rx="2.7" fill="#cbd5e1" fill-opacity="0.35" stroke="#64748b" stroke-width="1.8"/>
          <rect x="10" y="4.8" width="4" height="1.2" rx="0.6" fill="#64748b"/>
          <path d="M10.5 19h3" stroke="#64748b" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
      `);

    case 'device-android':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M7.5 8.5L5.8 5.6M16.5 8.5l1.7-2.9" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0v1.2a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3v-1.2Z" fill="#3ddc84" fill-opacity="0.26" stroke="#10b981" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="9.2" cy="14" r="1.15" fill="#10b981"/>
          <circle cx="14.8" cy="14" r="1.15" fill="#10b981"/>
        </svg>
      `);

    case 'plus-square':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="1.9"/>
          <path d="M12 8v8M8 12h8" stroke="#10b981" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    case 'clock':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9" stroke="#38bdf8" stroke-width="1.9"/>
          <path d="M12 7v5l3.5 2" stroke="#38bdf8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'arrow-right':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'btn-arrow-right':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'btn-arrow-left':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'btn-check':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'stats':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="4" y="13" width="4" height="7" rx="1" fill="#10b981"/>
          <rect x="10" y="8" width="4" height="12" rx="1" fill="#3b82f6"/>
          <rect x="16" y="4" width="4" height="16" rx="1" fill="#8b5cf6"/>
        </svg>
      `);

    case 'trash':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke="#ef4444" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'check':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M5 13l4 4L19 7" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    // Toast Contextual SVGs
    case 'toast-success':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#10b981" fill-opacity="0.18" stroke="#10b981" stroke-width="1.9"/>
          <path d="M8.5 12.2l2.4 2.4 4.8-5" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'toast-info':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#0ea5e9" fill-opacity="0.18" stroke="#0ea5e9" stroke-width="1.9"/>
          <path d="M12 11v5" stroke="#0ea5e9" stroke-width="2" stroke-linecap="round"/>
          <circle cx="12" cy="7.8" r="1.1" fill="#0ea5e9"/>
        </svg>
      `);

    case 'toast-warning':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3.5L2.8 19.5h18.4L12 3.5z" fill="#f59e0b" fill-opacity="0.18" stroke="#f59e0b" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M12 10v4.2" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
          <circle cx="12" cy="16.8" r="1" fill="#f59e0b"/>
        </svg>
      `);

    case 'toast-error':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#ef4444" fill-opacity="0.18" stroke="#ef4444" stroke-width="1.9"/>
          <path d="M9 9l6 6M15 9l-6 6" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    default:
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/>
        </svg>
      `);
  }
}

export function inlineStepIcon(name, size = 15) {
  const wrap = (inner) =>
    `<span class="inline-step-svg" aria-hidden="true">${inner}</span>`;

  switch (name) {
    case 'step-page-menu':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="5" width="7" height="14" rx="1.8" stroke="currentColor" stroke-width="2"/>
          <path d="M13 7.5h8M13 12h8M13 16.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    case 'step-share':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3v11m0-11l-3.5 3.5M12 3l3.5 3.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8 9.5H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2h-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'step-add-home':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.8" stroke="currentColor" stroke-width="2"/>
          <path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        </svg>
      `);

    case 'step-install-dl':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M5 19.5h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        </svg>
      `);

    case 'step-dots-v':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="5.5" r="2" fill="currentColor"/>
          <circle cx="12" cy="12" r="2" fill="currentColor"/>
          <circle cx="12" cy="18.5" r="2" fill="currentColor"/>
        </svg>
      `);

    case 'step-shortcut':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" stroke-width="2"/>
          <path d="M12 7.5v7m0 0l-3-3m3 3l3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'step-myshift':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M11 20H6.5A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 3.2V6.2M12 3.2V6.2M16 3.2V6.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <rect x="7" y="9.5" width="4" height="2" rx="1" fill="#10b981"/>
          <rect x="12.5" y="9.5" width="3.5" height="2" rx="1" fill="#f59e0b"/>
          <circle cx="16.5" cy="16.5" r="4.5" stroke="currentColor" stroke-width="1.9"/>
          <path d="M16.5 14.3v2.3l1.6 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    default:
      return '';
  }
}

export function getRoleIconName(roleCode) {
  if (!roleCode) return 'role-none';
  const norm = String(roleCode).trim().toUpperCase();
  if (norm.includes('SPV')) return 'role-spv';
  if (norm === 'KORLAP') return 'role-korlap';
  if (norm === 'MAGANG' || norm.startsWith('MGG')) return 'role-magang';
  if (norm.includes('DCS')) return 'role-dcs';
  return 'role-lap';
}
