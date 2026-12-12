import { applicableFilter } from '../lib/collection-filters.js';
import { useEffect, useRef, useState } from 'react';

const groups = [
  ['Water type', 'Type of Water'],
  ['Insect type', 'Insect Imitation'],
  ['Life stage', 'Insect Life Stage'],
];

export default function ExploreBy({ flies, type, tags, onChoose }) {
  const [activeGroup, setActiveGroup] = useState(null);
  const availableGroups = groups.filter(([, label]) => label !== 'Insect Life Stage' || applicableFilter(type, { label, value: '' }));
  const toggles = useRef({});
  const root = useRef(null);
  useEffect(() => {
    if (!activeGroup) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setActiveGroup(null);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [activeGroup]);
  useEffect(() => {
    if (activeGroup === 'Insect Life Stage' && !applicableFilter(type, { label: activeGroup, value: '' })) setActiveGroup(null);
  }, [type, activeGroup]);
  function close() {
    setActiveGroup(null);
    toggles.current[activeGroup]?.focus();
  }
  return <div ref={root} className="explore-by" onKeyDown={event => {
    if (event.key === 'Escape' && activeGroup) { event.stopPropagation(); close(); }
  }}>
    <div className="explore-categories" role="group" aria-label="Choose a filter category">
      {availableGroups.map(([title, label], index) => <button key={label} className="explore-category"
        ref={element => { toggles.current[label] = element; }}
        aria-expanded={activeGroup === label} aria-controls={`explore-group-${index}`}
        onClick={() => setActiveGroup(current => current === label ? null : label)}>
        {title}<span aria-hidden="true">{activeGroup === label ? '−' : '+'}</span>
      </button>)}
    </div>
    {activeGroup && <div className="explore-options">
      {availableGroups.map(([title, label], index) => <fieldset key={label} id={`explore-group-${index}`} hidden={activeGroup !== label}>
        <legend className="sr-only">{title}</legend>
        <div>{[...new Set(flies.flatMap(fly => fly.attributes[label] ?? []))].filter(value => applicableFilter(type, { label, value })).sort((a, b) => a.localeCompare(b)).map(value => <button key={value} className="explore-option"
          aria-pressed={tags.some(tag => tag.label === label && tag.value === value)}
          onClick={() => { onChoose(label, value); }}>
          <span>{value}</span>
        </button>)}</div>
      </fieldset>)}
    </div>}
  </div>;
}
