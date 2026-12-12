import { useRef, useState, useSyncExternalStore } from 'react';
import { offlineSnapshot, subscribeOffline, retryOffline } from '../lib/offline.js';

export default function OfflineStatus() {
  const status = useSyncExternalStore(subscribeOffline, offlineSnapshot);
  const dialog = useRef(null);
  const [storage, setStorage] = useState('');
  // Native installation is optional; Safari uses Share → Add to Home Screen.
  const label = status.failed ? (status.ready ? 'Offline ready · update paused' : 'Offline download incomplete')
    : status.update ? 'Update ready' : status.downloading ? `Saving offline · ${status.progress}%`
    : status.ready ? (status.online ? 'Offline ready' : 'Offline mode') : 'Offline setup';
  if (!status.supported) return null;
  async function keepOffline() {
    const kept = await navigator.storage?.persist?.().catch(() => false);
    setStorage(kept ? 'Offline storage protected on this device.' : 'Your browser manages offline storage. Reopen the guide online periodically to keep it available.');
  }
  return <div className="offline-control">
    <button className="offline-status" onClick={() => dialog.current.showModal()}>{label}</button>
    <dialog ref={dialog} className="list-dialog offline-dialog" aria-labelledby="offline-title" onClick={event => { if (event.target === dialog.current) { const b = dialog.current.getBoundingClientRect(); if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.current.close(); } }}>
      <header><h2 id="offline-title">Your guide, offline.</h2><button aria-label="Close offline details" onClick={() => dialog.current.close()}>✕</button></header>
      <p role="status">{status.ready ? 'The catalog and every color photograph are saved on this device.' : 'Keep this page open with an internet connection until the offline download finishes.'}</p>
      {status.failed && <p>The download could not finish. Reconnect and retry; any previously saved edition remains available.</p>}
      <p>On iPad: open this address in Safari, then choose Share → Add to Home Screen and enable Open as Web App if offered. On Android: use your browser’s Install app or Add to Home screen option.</p>
      <p>Install and finish the download separately on each device. Clearing browser data removes the saved guide.</p>
      <div className="offline-actions"><button onClick={keepOffline}>Keep offline</button><button onClick={retryOffline}>Retry / check for updates</button></div>
      {storage && <p role="status">{storage}</p>}
    </dialog>
  </div>;
}
