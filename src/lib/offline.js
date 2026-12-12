let state = { supported: false, ready: false, downloading: false, progress: 0, failed: false, update: false, online: true };
const listeners = new Set();
let registration, idle = false, started = false, reloading = false;
function publish(next) { state = { ...state, ...next }; listeners.forEach(listener => listener()); }
export const offlineSnapshot = () => state;
export function subscribeOffline(listener) { listeners.add(listener); return () => listeners.delete(listener); }
function activateIfIdle() { if (idle) registration?.waiting?.postMessage({ type: 'ACTIVATE_WHEN_IDLE' }); }
export function setOfflineIdle(value) { idle = value; activateIfIdle(); }
export async function retryOffline() {
  if (!registration) return;
  publish({ failed: false });
  try { await registration.update(); registration.active?.postMessage({ type: state.ready ? 'OFFLINE_STATUS' : 'REPAIR_OFFLINE' }); }
  catch { publish({ failed: true }); }
}
export function startOffline() {
  if (started || !import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) return;
  started = true;
  let controlled = Boolean(navigator.serviceWorker.controller);
  publish({ supported: true, downloading: true, online: navigator.onLine });
  navigator.serviceWorker.addEventListener('message', ({ data }) => {
    if (data?.type === 'OFFLINE_PROGRESS') publish({ downloading: true, progress: Math.round(data.done / data.total * 100), failed: false });
    if (data?.type === 'OFFLINE_READY') publish({ ready: true, downloading: false, update: Boolean(registration?.waiting), failed: false });
    if (data?.type === 'OFFLINE_FAILED') publish({ failed: true, downloading: false });
    if (data?.type === 'OFFLINE_MISSING') publish({ ready: false, downloading: false, failed: true });
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled && !reloading) { reloading = true; location.reload(); }
    else { controlled = true; navigator.serviceWorker.controller?.postMessage({ type: 'OFFLINE_STATUS' }); }
  });
  function watch(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') {
        publish({ downloading: false, update: Boolean(navigator.serviceWorker.controller && registration?.waiting) });
        activateIfIdle();
      }
      if (worker.state === 'redundant') publish({ downloading: false, failed: true });
    });
  }
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' }).then(value => {
    registration = value;
    watch(value.installing);
    value.active?.postMessage({ type: 'OFFLINE_STATUS' });
    if (value.waiting) { publish({ update: true, downloading: false }); activateIfIdle(); }
    value.addEventListener('updatefound', () => { publish({ downloading: true, progress: 0 }); watch(value.installing); });
  }).catch(() => publish({ failed: true, downloading: false }));
  window.addEventListener('online', () => { publish({ online: true }); retryOffline(); });
  window.addEventListener('offline', () => publish({ online: false }));
  // Periodic checks help an unattended display receive published editions.
  setInterval(() => { if (!document.hidden) { retryOffline(); activateIfIdle(); } }, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { registration?.active?.postMessage({ type: 'OFFLINE_STATUS' }); activateIfIdle(); }
  });
}
