/* Generated at build time. Only verified, complete editions become active. */
const { version, assets } = __OFFLINE_CONFIG__;
const prefix = 'yakoda-guide-';
const cacheName = prefix + version;
const scoped = path => new URL(path, self.registration.scope).href;
const expected = new Set(assets.map(asset => scoped(asset.url)));
// Cloudflare redirects /index.html to /. Safari rejects a redirected Response
// returned by a service worker for a navigation. Keep verified bytes/headers,
// but strip the network redirect metadata before storing or serving them.
function navigationSafe(response) {
  return response.redirected ? new Response(response.body, {
    status: response.status, statusText: response.statusText, headers: response.headers,
  }) : response;
}
async function broadcast(message) {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  clients.forEach(client => client.postMessage(message));
}
async function complete() {
  const cache = await caches.open(cacheName);
  const keys = new Set((await cache.keys()).map(key => key.url));
  return [...expected].every(url => keys.has(url));
}
async function downloadEdition({ repair = false } = {}) {
  const cache = await caches.open(cacheName);
  let done = 0;
  try {
    for (let i = 0; i < assets.length; i += 6) {
      const results = await Promise.allSettled(assets.slice(i, i + 6).map(async asset => {
        const response = await fetch(new Request(scoped(asset.url), { cache: 'reload' }));
        if (!response.ok) throw new Error('Download failed');
        const bytes = await response.clone().arrayBuffer();
        const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(byte => byte.toString(16).padStart(2, '0')).join('');
        if (digest !== asset.hash) throw new Error('Edition mismatch');
        await cache.put(scoped(asset.url), navigationSafe(response));
        done++;
      }));
      const failed = results.find(result => result.status === 'rejected');
      if (failed) throw failed.reason;
      await broadcast({ type: 'OFFLINE_PROGRESS', done, total: assets.length });
    }
  } catch (error) {
    // No partial edition is promoted. A previously active cache is untouched.
    if (!repair) await caches.delete(cacheName);
    await broadcast({ type: 'OFFLINE_FAILED' });
    throw error;
  }
}
self.addEventListener('install', event => event.waitUntil((async () => {
  let needsRecovery = false;
  for (const name of await caches.keys()) {
    if (!name.startsWith(prefix) || name === cacheName) continue;
    const old = await caches.open(name);
    if ((await old.match(scoped('index.html')))?.redirected) needsRecovery = true;
  }
  await downloadEdition();
  // A broken cached navigation cannot load the UI that normally approves an
  // idle update. Recover that legacy edition once a complete replacement exists.
  if (needsRecovery) await self.skipWaiting();
})()));
let repairing;
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const name of await caches.keys()) if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  await broadcast({ type: 'OFFLINE_READY', version });
})()));
self.addEventListener('message', event => {
  if (event.data?.type === 'REPAIR_OFFLINE') {
    if (!repairing) repairing = downloadEdition({ repair: true }).then(() => broadcast({ type: 'OFFLINE_READY', version })).catch(() => {}).finally(() => { repairing = null; });
    event.waitUntil(repairing);
  }
  if (event.data?.type === 'OFFLINE_STATUS') event.waitUntil((async () => {
    event.source?.postMessage({ type: await complete() ? 'OFFLINE_READY' : 'OFFLINE_MISSING', version });
  })());
  if (event.data?.type === 'ACTIVATE_WHEN_IDLE') event.waitUntil((async () => {
    // Do not switch an edition under another open visitor session.
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (clients.length === 1 && clients[0].id === event.source?.id) await self.skipWaiting();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const target = event.request.mode === 'navigate' ? scoped('index.html') : url.href;
  if (!expected.has(target)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(target);
    if (cached) return navigationSafe(cached);
    // Cache eviction is possible; do not silently save unverified replacement files.
    return navigationSafe(await fetch(event.request));
  })());
});
