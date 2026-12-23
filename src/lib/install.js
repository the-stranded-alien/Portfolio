import { useSyncExternalStore } from 'react';

// Installing the site as an app. Chrome and Edge hand over a prompt to show
// later; Safari and Firefox have none, so those get written steps instead.
let prompt = null;
let installed = false;
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener());

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

// iPads introduce themselves as Macs, but only iPads have a touch screen.
// Every iPad browser runs on Safari's engine, whose full screen mode closes on
// any downward swipe and gives pages no way to stop it (WebKit bug 227387).
export const isAppleTouch = ({ userAgent = '', maxTouchPoints = 0 }) => /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

// Which steps to show when there is no prompt
export const installSteps = ({ userAgent = '', maxTouchPoints = 0 }) => {
  if (isAppleTouch({ userAgent, maxTouchPoints })) return 'Tap the Share button, then “Add to Home Screen”.';
  if (/Android/.test(userAgent)) return 'Open the browser menu, then choose “Install app” or “Add to Home screen”.';
  if (/Macintosh/.test(userAgent) && /Safari/.test(userAgent) && !/Chrom|Edg|Firefox/.test(userAgent)) return 'In the menu bar, choose File, then “Add to Dock”.';
  if (/Firefox/.test(userAgent)) return 'Firefox can’t install sites as apps. Open this page in Chrome, Edge or Safari.';
  return 'Open the browser menu and choose “Install”. If it isn’t there, the app may already be installed.';
};

const snapshot = () => {
  if (installed || standalone()) return 'installed';
  return prompt ? 'ready' : 'manual';
};

export const useInstallState = () => useSyncExternalStore((listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
}, snapshot);

export const promptInstall = async () => {
  const event = prompt;
  if (!event) return;
  prompt = null; // each prompt works once
  await event.prompt();
  await event.userChoice;
  tell();
};

export const setUpApp = () => {
  window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); prompt = event; tell(); });
  window.addEventListener('appinstalled', () => { installed = true; prompt = null; tell(); });
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
    // After loading, so saving files for offline never slows the first visit
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
};
