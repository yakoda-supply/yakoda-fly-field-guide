import { useEffect, useState } from 'react';
import { decodeList, productLink, resolveList } from '../lib/list-link.js';
import { setOfflineIdle } from '../lib/offline.js';

export default function SharedList({ payload }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = 'light';
    setOfflineIdle(false);
    const controller = new AbortController();
    setResult(null); setError('');
    let items;
    try { items = decodeList(payload); }
    catch { setError('This list link could not be read. Please scan the code again.'); return; }
    fetch(`${import.meta.env.BASE_URL}content/catalog.json`, {signal:controller.signal})
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(catalog => setResult({entries:resolveList(items,catalog.flies),flies:catalog.flies}))
      .catch(err => { if (err.name !== 'AbortError') setError('Connect to the internet to open this list for the first time, then reload.'); });
    return () => controller.abort();
  }, [payload]);
  async function copy() {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); }
    catch { setCopied(false); }
  }
  return <main className="shared-list-view">
    <header className="shared-list-header"><span className="brand">Yakoda</span><span className="eyebrow">Fly Field Guide</span></header>
    <div className="shared-list-content">
      <h1>Stock up your box.</h1>
      {error ? <p role="alert">{error}</p> : !result ? <p role="status">Opening your list…</p> : <>
        <p className="shared-list-intro">My list · {result.entries.length} {result.entries.length === 1 ? 'selection' : 'selections'}. Keep this link to come back anytime.</p>
        <button className="shared-list-copy" onClick={copy}>{copied ? 'Link copied' : 'Copy list link'}</button>
        {result.entries.length === 0 && <p>This list is empty.</p>}
        <ul className="shared-list-items">{result.entries.map(entry => {
          const fly = result.flies.find(fly => String(fly.productId) === entry.productId);
          const url = productLink(fly);
          return <li key={entry.key}>
            {entry.image && <img src={`${import.meta.env.BASE_URL}${entry.image.path}`} alt={entry.name} width="160" height="120" />}
            <div><h2>{entry.name}</h2><p>{Object.entries(entry.options).map(([key,value])=>`${key}: ${value.replace(/\s*\([23]-pack\)/i,'')}`).join(' · ') || 'Fly only'}</p>
            {url ? <a href={url} target="_blank" rel="noopener noreferrer">View on Yakoda ↗</a> : <span className="muted">Product link unavailable</span>}</div>
          </li>;
        })}</ul>
        <p className="shared-list-footnote">Your saved preferences are shown here. Check current sizes, colors, pack quantities, and availability on the product page.</p>
      </>}
    </div>
  </main>;
}
