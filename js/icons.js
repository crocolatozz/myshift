/**
 * Contextual Colored Inline SVG Icon Library (No Raw Emojis)
 * Every UI label, tab, role pill, modal, and toast uses a tailored inline SVG.
 */

export function iconSvg(name, size = 18) {
  const rawSize = String(size ?? 18).trim();
  const isNumericSize = typeof size === 'number' || /^\d+(?:\.\d+)?$/.test(rawSize);
  const cssSize = isNumericSize ? `${rawSize}px` : rawSize;
  const wrap = (inner) =>
    `<span class="icon-svg" aria-hidden="true" style="width:${cssSize};height:${cssSize};">${inner}</span>`;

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

    // Shift Saya: kalender dengan satu orang
    case 'tab-mine':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke-width="1.9" stroke-linecap="round">
          <path d="M21 10V7a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h4M3 9.5H21" stroke="#3b82f6"/>
          <path d="M8 2.5V5.5M16 2.5V5.5" stroke="#60a5fa"/>
          <circle cx="17" cy="14.6" r="2.3" stroke="#10b981"/>
          <path d="M12.8 21.5a4.2 4.2 0 0 1 8.4 0" stroke="#10b981"/>
        </svg>
      `);

    // Shift Bulanan: kalender penuh tanggal
    case 'tab-monthly':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="#f59e0b" stroke-width="1.9" stroke-linecap="round">
          <rect x="3" y="4" width="18" height="17" rx="3"/>
          <path d="M3 9.5H21"/>
          <path d="M8 2.5V5.5M16 2.5V5.5" stroke="#fbbf24"/>
          <path d="M7.5 13.4h.01M12 13.4h.01M16.5 13.4h.01M7.5 17.2h.01M12 17.2h.01M16.5 17.2h.01" stroke-width="2.3"/>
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

    case 'shift-P':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="4.4" fill="#facc15" stroke="#eab308" stroke-width="1.8"/>
          <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5" stroke="#eab308" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    case 'shift-S':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M6.8 16a5.2 5.2 0 0 1 10.4 0Z" fill="#fb923c" stroke="#f97316" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M12 5v2.4M4.6 8.6l1.7 1.7M19.4 8.6l-1.7 1.7M2.6 16h1.8M19.6 16h1.8M6.5 20h11" stroke="#f97316" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);

    case 'shift-M':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z" fill="#a78bfa" stroke="#8b5cf6" stroke-width="1.8" stroke-linejoin="round"/>
        </svg>
      `);

    case 'chevron-up':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M6 15l6-6 6 6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    // Rekap Lembur
    case 'overtime':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.5 11A8.7 8.7 0 1 0 11 20.6"/><path d="M12 7v5l2.6 1.6M18 15v6M15 18h6" stroke="#10b981"/>
        </svg>
      `);

    case 'wallet':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 7.5V6a2 2 0 0 0-2-2H5.5a2.5 2.5 0 0 0 0 5H19a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 17.5v-11"/><circle cx="16.5" cy="14.5" r="1.3" fill="#10b981" stroke="#10b981"/>
        </svg>
      `);

    case 'eye':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>
        </svg>
      `);

    case 'eye-closed':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2.5 7.8S6 13.8 12 13.8 21.5 7.8 21.5 7.8M12 13.8v3.4M6.9 12.3l-1.7 2.8M17.1 12.3l1.7 2.8"/>
        </svg>
      `);

    case 'info':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/>
        </svg>
      `);

    case 'lock':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>
        </svg>
      `);

    // Shift Bulanan: masuk dan keluar layar penuh, dan ke hari ini
    case 'expand':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M4 9V6a2 2 0 0 1 2-2h3M20 15v3a2 2 0 0 1-2 2h-3" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M15 4h3a2 2 0 0 1 2 2v3M9 20H6a2 2 0 0 1-2-2v-3" stroke="#10b981" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'collapse':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M9 4v3a2 2 0 0 1-2 2H4M15 20v-3a2 2 0 0 1 2-2h3" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M20 9h-3a2 2 0 0 1-2-2V4M4 15h3a2 2 0 0 1 2 2v3" stroke="#10b981" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'today':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M8 2.8v3.4M16 2.8v3.4M3.5 10h17M5.5 4.5h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="12" cy="15.2" r="2.2" fill="#10b981"/>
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

    case 'group-mono':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="9" cy="8.5" r="3.2" stroke="var(--text-primary)" stroke-width="1.8"/>
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" stroke="var(--text-primary)" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="16.5" cy="9.5" r="2.5" stroke="var(--text-muted)" stroke-width="1.7"/>
          <path d="M16 14.5a4.5 4.5 0 0 1 4.5 4.5" stroke="var(--text-muted)" stroke-width="1.7" stroke-linecap="round"/>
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

    case 'apple-logo':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">
          <path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/>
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

    case 'check':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M5 13l4 4L19 7" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);

    case 'waving-hand':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M8.4 13.6L5.5 8.9a1.45 1.45 0 0 1 2.45-1.56l1.95 3.1V4.6a1.45 1.45 0 0 1 2.9 0v5.15V3.9a1.45 1.45 0 0 1 2.9 0v6.25V5.7a1.45 1.45 0 0 1 2.9 0v7.55c0 4.05-2.95 7.25-7.05 7.25-2.65 0-4.95-1.3-6.4-3.45l-1.9-2.8a1.45 1.45 0 0 1 2.35-1.7l1.8 2.35" fill="#fbbf24" fill-opacity="0.28" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4.2 5.4c.4-1.2 1.2-2.1 2.3-2.6M19.8 5.4c-.4-1.2-1.2-2.1-2.3-2.6" stroke="#fbbf24" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
      `);

    case 'help':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 8.6a4 4 0 1 1 6 3.5c-1.3.8-2 1.4-2 2.9"/>
          <path d="M12 19.2v.1"/>
        </svg>
      `);
    case 'widget':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="#0ea5e9" fill-opacity="0.14" stroke="#0ea5e9" stroke-width="1.85"/>
          <path d="M3.5 8.5H20.5" stroke="#0ea5e9" stroke-width="1.7"/>
          <rect x="6.5" y="11" width="4.5" height="3" rx="1" fill="#10b981"/>
          <rect x="13" y="11" width="4.5" height="3" rx="1" fill="#f59e0b"/>
          <rect x="6.5" y="15.5" width="4.5" height="2.6" rx="1" fill="#8b5cf6"/>
          <rect x="13" y="15.5" width="4.5" height="2.6" rx="1" fill="#38bdf8"/>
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

export function getRoleIconName(roleCode) {
  if (!roleCode) return 'role-none';
  const norm = String(roleCode).trim().toUpperCase();
  if (norm.includes('SPV')) return 'role-spv';
  if (norm === 'KORLAP') return 'role-korlap';
  if (norm === 'MAGANG' || norm.startsWith('MGG')) return 'role-magang';
  if (norm.includes('DCS')) return 'role-dcs';
  return 'role-lap';
}
