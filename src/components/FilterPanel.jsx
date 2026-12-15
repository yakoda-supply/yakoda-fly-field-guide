import { usePhoneView } from '../lib/use-phone-view.js';
import { applicableFilter } from '../lib/collection-filters.js';
import { useLayoutEffect, useRef } from 'react';

const groups = [
  ['Water type', 'Type of Water'],
  ['Insect type', 'Insect Imitation'],
  ['Life stage', 'Insect Life Stage'],
];

export default function FilterPanel({ flies, type, tags, count, anchor, onChoose, onClear, onClose }) {
  const dialog = useRef(null);
  const phone = usePhoneView();
  const availableGroups = groups.filter(([, label]) => label !== 'Insect Life Stage' || applicableFilter(type, { label, value: '' }));
  useLayoutEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    function place() {
      const bottom = anchor.current?.getBoundingClientRect().bottom ?? 180;
      element.style.setProperty('--filter-top', `${Math.max(16, Math.min(bottom + 8, window.innerHeight - 320))}px`);
    }
    place();
    element.showModal();
    document.body.style.overflow = 'hidden';
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('resize', place);
      element.close();
      document.body.style.overflow = overflow;
      anchor.current?.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={dialog} id="collection-filter-panel" className="filter-panel" aria-labelledby="filter-panel-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === dialog.current) {
      const bounds = dialog.current.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    } }}>
    <header className="filter-panel-header"><h2 id="filter-panel-title">Filters</h2><button onClick={onClose} aria-label="Close filters">✕</button></header>
    <div className="filter-panel-body">

      {availableGroups.map(([title, label]) => <details className="filter-section" key={label} open={!phone}><summary>{title}</summary><fieldset><legend className="sr-only">{title}</legend><div className="filter-panel-options">
        {[...new Set(flies.flatMap(fly => fly.attributes[label] ?? []))].filter(value => applicableFilter(type, { label, value })).sort((a, b) => a.localeCompare(b)).map(value => <button key={value} className="explore-option"
          aria-pressed={tags.some(tag => tag.label === label && tag.value === value)}
          onClick={() => onChoose({ label, value })}><span>{value}</span></button>)}
      </div></fieldset></details>)}
      <details className="filter-section" open={!phone}><summary>Collection</summary><fieldset><legend className="sr-only">Collection</legend><div className="filter-panel-options">
        {['Originals', 'Essentials'].map(label => <button key={label} className="explore-option" aria-pressed={tags.some(tag => tag.sourceTag === label.toLowerCase())}
          onClick={() => onChoose({ label: 'Collection', value: label, sourceTag: label.toLowerCase() })}><span>{label}</span></button>)}
      </div></fieldset></details>
    </div>
    <footer className="filter-panel-footer"><button className="filter-clear" onClick={onClear}>Clear all</button><button className="filter-results" onClick={onClose}>Show {count} {count === 1 ? 'pattern' : 'patterns'} <span aria-hidden="true">→</span></button></footer>
  </dialog>;
}
