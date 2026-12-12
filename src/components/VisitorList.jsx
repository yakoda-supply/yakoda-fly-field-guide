import { productLink, listLink } from '../lib/list-link.js';
import { usePhoneView } from '../lib/use-phone-view.js';
import display from '../config/display.json';
import { listKey, variantOptions } from '../lib/fly-list.js';
import ListQr from './ListQr.jsx';
import { useEffect, useRef, useState } from 'react';

function Modal({ title, count, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    return () => { previous?.focus(); };
  }, []);
  return <dialog className="list-dialog" ref={dialog} aria-labelledby="list-dialog-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header><h2 id="list-dialog-title">{title}</h2>{count != null && <span className="list-item-count">{count} {count === 1 ? 'item' : 'items'}</span>}<button onClick={onClose} aria-label="Close dialog">✕</button></header>
    {children}
  </dialog>;
}

export function AddFlyDialog({ fly, initialOptions, onClose, onAdd, entries = [] }) {
  const [options, setOptions] = useState(() => variantOptions(fly, initialOptions));
  const alreadySaved = entries.some(entry => entry.key === listKey(fly.productId, options));
  return <Modal title={fly.name} onClose={onClose}>
    <p className="muted">{Object.keys(fly.options ?? {}).length ? 'Choose your color and size preferences.' : 'Save this recommended fly to your list.'}</p>
    <form onSubmit={event => {event.preventDefault(); onAdd(fly, options);}}>
      {Object.entries(fly.options ?? {}).map(([label, values]) => <fieldset className="list-option" key={label}>
        <legend>{label}</legend>
        <div className="list-option-pills">
          {values.map(value => <button type="button" key={value}
            aria-pressed={(options[label] ?? '') === value}
            onClick={() => setOptions(current => ({ ...current, [label]: value }))}>
            {value.replace(/\s*\(3-pack\)/i, '')}
          </button>)}
        </div>
      </fieldset>)}
      <div className="list-actions"><button type="submit" disabled={alreadySaved}>{alreadySaved ? 'Already in my list' : 'Add to my list'}</button></div>
    </form>
  </Modal>;
}

export function MyListDialog({ entries, onRemove, onClose, idleSeconds, flies = [], onAdd }) {
  const phone = usePhoneView();
  const [sharing, setSharing] = useState(false);
  const [shareNotice, setShareNotice] = useState('');
  async function shareList() {
    const url = listLink(entries, display.shareBaseUrl);
    try {
      if (navigator.share) await navigator.share({ title: 'Your Yakoda Fly List', url });
      else { await navigator.clipboard.writeText(url); setShareNotice('List link copied.'); }
    } catch (error) { if (error.name !== 'AbortError') setShareNotice('Sharing unavailable. Please try again.'); }
  }
  return <Modal title="Your List" count={entries.length} onClose={onClose}>
    {phone && entries.length > 0 && <div className="phone-list-actions"><a className="phone-open-list" href={listLink(entries, display.shareBaseUrl)} target="_blank" rel="noopener noreferrer">Open list ↗</a><button className="phone-share-list" onClick={shareList}>Share list</button>{shareNotice && <p role="status">{shareNotice}</p>}</div>}
    {!phone && entries.length > 0 && <button className="list-share-toggle" aria-expanded={sharing} onClick={() => setSharing(!sharing)}>{sharing ? 'Hide QR code' : 'Take my list · QR code'}</button>}
    {sharing && entries.length > 0 && <ListQr entries={entries} />}
    {entries.length === 0 ? <p className="list-empty-message">You haven't saved any flies to your list yet. Use '+ Add to my list' while browsing to build your list.</p> : <ul className="saved-flies">{entries.map(entry => <li key={entry.key}>
      {entry.image && <img src={`${import.meta.env.BASE_URL}${entry.image.path}`} alt="" />}
      <div><h3>{entry.name}</h3><p>{Object.entries(entry.options).map(([label,value]) => `${label}: ${value.replace(/\s*\(3-pack\)/i, '')}`).join(' · ') || 'Fly only · no variant preference'}</p>
      <div className="saved-fly-actions">
        {onAdd && flies.some(fly => String(fly.productId) === entry.productId) && <button className="saved-add-variant" onClick={() => onAdd(flies.find(fly => String(fly.productId) === entry.productId), entry.options)}><span aria-hidden="true">+</span> Add another variant</button>}
        <button className="saved-remove" onClick={event => { event.currentTarget.closest('dialog').querySelector('.list-done').focus(); onRemove(entry.key); }} aria-label={`Remove ${entry.name}${Object.values(entry.options).length ? `, ${Object.values(entry.options).join(', ')}` : ', fly only'} from my list`}><span aria-hidden="true">×</span> Remove</button>
        {productLink(flies.find(fly => String(fly.productId) === entry.productId)) && <a className="saved-product-link" href={productLink(flies.find(fly => String(fly.productId) === entry.productId))} target="_blank" rel="noopener noreferrer">View on Yakoda ↗</a>}
      </div></div>
    </li>)}</ul>}
    <button className="list-done" onClick={onClose}>Continue exploring</button>
  </Modal>;
}
