/**
 * myShift — Browser Landing Page Interaction Script (v0.4.8)
 * Pure Vanilla JS: binds theme switcher on landing.html without affecting PWA flow.
 */

import { applyLandingTheme, bindLandingEvents } from './landing-view.js';

const rootEl = document.getElementById('landing-root') || document.body;
bindLandingEvents(rootEl);
applyLandingTheme('dark', rootEl);
