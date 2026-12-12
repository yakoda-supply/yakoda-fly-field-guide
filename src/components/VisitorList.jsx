import ListQr from './ListQr.jsx';
import { useEffect, useRef, useState } from 'react';

function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    return () => { previous?.focus(); };
  }, []);
  return <dialog className="list-dialog" ref={dialog} aria-labelledby="list-dialog-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header><h2 id="list-dialog-title">{title}</h2><button onClick={onClose} aria-label="Close dialog">✕</button></header>
    {children}
  </dialog>;
}

export function AddFlyDialog({ fly, initialOptions, onClose, onAdd }) {
  const [options, setOptions] = useState(() => {
    return Object.fromEntries(Object.entries(fly.options ?? {}).filter(([, values]) => values.length > 0)
      .map(([label, values]) => [label, values.includes(initialOptions?.[label]) ? initialOptions[label] : values[0]]));
  });
  return <Modal title={`Add ${fly.name}`} onClose={onClose}>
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
      <div className="list-actions"><button type="submit">Add to my list</button></div>
    </form>
  </Modal>;
}

export function MyListDialog({ entries, onRemove, onClose, idleSeconds }) {
  const [sharing, setSharing] = useState(false);
  return <Modal title={`My list · ${entries.length}`} onClose={onClose}>
    <p className="muted">Your picks for this visit. This list clears after {idleSeconds} seconds of inactivity or when the display reloads.</p>
    {entries.length > 0 && <button className="list-share-toggle" aria-expanded={sharing} onClick={() => setSharing(!sharing)}>{sharing ? 'Hide QR code' : 'Take my list · QR code'}</button>}
    {sharing && entries.length > 0 && <ListQr entries={entries} />}
    {entries.length === 0 ? <p>No flies saved yet. Use “+ My list” while exploring.</p> : <ul className="saved-flies">{entries.map(entry => <li key={entry.key}>
      {entry.image && <img src={`${import.meta.env.BASE_URL}${entry.image.path}`} alt="" />}
      <div><h3>{entry.name}</h3><p>{Object.entries(entry.options).map(([label,value]) => `${label}: ${value.replace(/\s*\(3-pack\)/i, '')}`).join(' · ') || 'Fly only · no variant preference'}</p></div>
      <button onClick={event => { event.currentTarget.closest('dialog').querySelector('.list-done').focus(); onRemove(entry.key); }} aria-label={`Remove ${entry.name}${Object.values(entry.options).length ? `, ${Object.values(entry.options).join(', ')}` : ', fly only'} from my list`}>Remove</button>
    </li>)}</ul>}
    <button className="list-done" onClick={onClose}>Continue exploring</button>
  </Modal>;
}
