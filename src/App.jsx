import SavedFlyButton from './components/SavedFlyButton.jsx';
import { usePhoneView } from './lib/use-phone-view.js';
import OfflineStatus from './components/OfflineStatus.jsx';
import { setOfflineIdle } from './lib/offline.js';
import Header from './components/Header.jsx';
import FlyOverlay from './components/FlyOverlay.jsx';
import FlyCarousel from './components/FlyCarousel.jsx';
import FlyCardCopy from './components/FlyCardCopy.jsx';
import { productName } from './lib/product-name.js';
import { applicableFilter, matchesFilters, sameFilter, toggleFilter } from './lib/collection-filters.js';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ExploreBy from './components/ExploreBy.jsx';
import FilterPanel from './components/FilterPanel.jsx';
import FlyDetail from './components/FlyDetail.jsx';
import AttractMode from './components/AttractMode.jsx';
import display from './config/display.json';
import { AddFlyDialog, MyListDialog } from './components/VisitorList.jsx';
import { addToList, hasSavedVariant } from './lib/fly-list.js';
import { createInactivityTimer } from './lib/inactivity.js';

const asset = path => `${import.meta.env.BASE_URL}${path}`;

export default function App() {
  const phoneView = usePhoneView();
  const collectionRoot = useRef(null);
  const [catalog, setCatalog] = useState(null);
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => { delete document.documentElement.dataset.theme; };
  }, [theme]);
  const [error, setError] = useState(false);
  const [type, setType] = useState('All flies');
  const [collectionMode, setCollectionMode] = useState('discovery');
  const [focusedFly, setFocusedFly] = useState(null);
  const [tags, setTags] = useState([]);
  const tag = tags.find(item => item.sourceTag) ?? tags[0];
  const returnTag = tags.find(item => item.origin);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterTrigger = useRef(null);
  const focusCollection = useRef(false);
  const [selected, setSelected] = useState(null);
  const [cardOrigin, setCardOrigin] = useState(null);
  const [detailSection, setDetailSection] = useState('The pattern');
  const [detailSnapshot, setDetailSnapshot] = useState(null);
  const [detailHistory, setDetailHistory] = useState([]);
  const lastCard = useRef(null);
  const [entries, setEntries] = useState([]);
  const [adding, setAdding] = useState(null);
  const [listOpen, setListOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [attract, setAttract] = useState(true);
  const collectionHeading = useRef(null);
  useEffect(() => { setOfflineIdle(attract && !selected && !adding && !listOpen); }, [attract, selected, adding, listOpen]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(asset('content/catalog.json'), { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Catalog unavailable');
        return response.json();
      })
      .then(data => {
        if (data.schemaVersion !== 1 || !Array.isArray(data.flies)) throw new Error('Invalid catalog');
        setCatalog({ ...data, flies: data.flies.map(fly => ({ ...fly, name: productName(fly.productTitle), pairings: fly.pairings.map(pair => ({ ...pair, name: productName(pair.name) })) })) });
      })
      .catch(error => { if (error.name !== 'AbortError') setError(true); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selected && focusCollection.current) {
      collectionHeading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      focusCollection.current = false;
    } else if (!selected && lastCard.current) document.getElementById(lastCard.current)?.focus();
  }, [selected]);

  const returnToAttract = useCallback(() => {
    lastCard.current = null;
    setSelected(null);
    setFiltersOpen(false);
    setType('All flies');
    setCollectionMode('discovery');
    setFocusedFly(null);
    setTags([]);
    setDetailSnapshot(null);
    setDetailHistory([]);
    setEntries([]);
    setAdding(null);
    setListOpen(false);
    setNotice('');
    setAttract(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (attract || phoneView) return;
    const timer = createInactivityTimer(returnToAttract, display.inactivityTimeoutMs);
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'];
    events.forEach(event => window.addEventListener(event, timer.reset, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', timer.check);
    return () => {
      timer.stop();
      events.forEach(event => window.removeEventListener(event, timer.reset, true));
      document.removeEventListener('visibilitychange', timer.check);
    };
  }, [attract, phoneView, returnToAttract]);

  useEffect(() => {
    if (!attract) collectionHeading.current?.focus({ preventScroll: true });
  }, [attract]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const flies = catalog?.flies ?? [];
  const collectionTitle = ['originals', 'essentials'].includes(tag?.sourceTag)
    ? `${tags.filter(item => item.sourceTag).map(item => item.value).join(' + ')}: ${{ 'All flies': 'All Flies', 'Dry flies': 'Dry Flies' }[type] ?? type}`
    : null;
  const visible = flies.filter(fly => matchesFilters(fly, type, tags));
  const originIndex = visible.findIndex(fly => fly.id === returnTag?.origin?.id);
  if (originIndex > 0) visible.unshift(...visible.splice(originIndex, 1));
  function chooseType(value) {
    setType(value);
    setTags(current => current.filter(filter => applicableFilter(value, filter)));
  }
  function browseTag(label, value, snapshot, sourceTag) {
    setDetailHistory([]);
    if (label === 'Fly type') {
      chooseType(value);
    } else {
      setTags(current => {
        const next = { label, value, origin: selected, snapshot, sourceTag };
        if (!applicableFilter(type, next)) return current;
        return [...current.filter(item => !sameFilter(item, next) && (!next.sourceTag || !item.sourceTag)), next];
      });
    }
    setCollectionMode('grid');
    lastCard.current = null;
    focusCollection.current = true;
    setSelected(null);
  }
  const isSaved = (productId, options) => options ? hasSavedVariant(entries, productId, options) : entries.some(entry => entry.productId === String(productId));
  function requestAdd(fly, options = {}) { setListOpen(false); setAdding({ fly, options }); }
  function save(fly, options) {
    setEntries(current => addToList(current, fly, options));
    setNotice(`${fly.name} is in your list.`);
    setAdding(null);
  }
  function open(fly) { setDetailHistory([]); setFocusedFly(fly.id); setCardOrigin(selected ? null : document.getElementById(fly.id)?.getBoundingClientRect()); lastCard.current = fly.id; setDetailSection('The pattern'); setDetailSnapshot(null); setSelected(fly); }
  function openRelated(fly, snapshot) {
    setDetailHistory(current => [...current, { fly: selected, snapshot }]);
    setCardOrigin(null);
    setDetailSection('The pattern');
    setDetailSnapshot(null);
    setSelected(fly);
  }
  function backFromDetail() {
    const previous = detailHistory.at(-1);
    if (!previous) { setSelected(null); return; }
    setDetailHistory(current => current.slice(0, -1));
    setCardOrigin(null);
    setDetailSection(previous.snapshot.section);
    setDetailSnapshot(previous.snapshot);
    setSelected(previous.fly);
  }
  function clearTag() {
    const origin = returnTag?.origin;
    setTags([]);
    if (origin) {
      lastCard.current = origin.id;
      setDetailSection(returnTag.snapshot?.section ?? 'Field notes');
      setDetailSnapshot(returnTag.snapshot);
      setCardOrigin(null);
      setSelected(origin);
    } else {
      collectionHeading.current?.focus({ preventScroll: true });
    }
  }

  const activeFilterCount = tags.length;
  function choosePanelTag(next) {
    if (!applicableFilter(type, next)) return;
    setTags(current => toggleFilter(current, next));
    lastCard.current = null;
  }
  function clearFilters() {
    setTags([]);
    lastCard.current = null;
  }

  useLayoutEffect(() => {
    const root = collectionRoot.current;
    const masthead = root?.querySelector(':scope > .masthead');
    if (!masthead) return;
    const update = () => root.style.setProperty('--collection-header-height', `${masthead.offsetHeight}px`);
    const observer = new ResizeObserver(update);
    observer.observe(masthead);
    update();
    return () => observer.disconnect();
  }, [attract, catalog]);

  const header = <Header theme={theme} onTheme={() => setTheme(current => current === 'light' ? 'dark' : 'light')} onHome={returnToAttract} count={entries.length} onList={() => { setAttract(false); setListOpen(true); }} />;
  if (attract && flies.length > 0) return <AttractMode offline={<OfflineStatus />} header={header} flies={flies} duration={display.slideDurationMs} onExplore={fly => {
    setFocusedFly(fly.id);
    setCollectionMode('discovery');
    setType('All flies');
    setTags([]);
    lastCard.current = null;
    setAttract(false);
  }} />;

  return (
    <main ref={collectionRoot} className={`collection-view${collectionMode === 'discovery' ? ' focused-collection' : ''}`}>
      {header}
      <div inert={selected ? true : undefined} aria-hidden={selected ? true : undefined}>
          <div className="collection-intro">
            <div>
              <h1 ref={collectionHeading} tabIndex={-1}>{collectionTitle ?? (tag ? tag.value : 'Stock up your box.')}</h1>
            </div>
            <div className="collection-modes" role="group" aria-label="Collection view">
              <button className="collection-mode" aria-label="Grid view" aria-pressed={collectionMode === 'grid'} onClick={() => { setFiltersOpen(false); setCollectionMode('grid'); }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><rect x="1" y="1" width="5" height="5" rx=".5" /><rect x="10" y="1" width="5" height="5" rx=".5" /><rect x="1" y="10" width="5" height="5" rx=".5" /><rect x="10" y="10" width="5" height="5" rx=".5" /></svg><span className="collection-mode-label">Grid view</span>
              </button>
              <button className="collection-mode" aria-label="Focused view" aria-pressed={collectionMode === 'discovery'} onClick={() => setCollectionMode('discovery')}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5Z" /><circle cx="8" cy="8" r="2" /></svg><span className="collection-mode-label">Focused view</span>
              </button>
            </div>
          </div>
          <div className="collection-tools">
            <div className="filters" role="group" aria-label="Filter by fly type">
              {['All flies', ...new Set(flies.map(fly => fly.type))].map(label => <button key={label} aria-pressed={type === label} onClick={() => chooseType(label)}>{label}</button>)}
            </div>
            <div className="collection-toolbar-end">
          <div className="collection-browse-tools">
          <div className="collection-families" role="group" aria-label="Filter by collection">
            {['Originals', 'Essentials'].map(label => <button key={label} aria-pressed={tags.some(item => item.sourceTag === label.toLowerCase())} onClick={() => {
              choosePanelTag({label: 'Collection', value: label, sourceTag: label.toLowerCase()});
              lastCard.current = null;
            }}>{label}</button>)}
          </div>
          <ExploreBy flies={flies} type={type} tags={tags} onChoose={(label, value) => {
            choosePanelTag({ label, value });
            lastCard.current = null;
          }} />
          </div>

            <button ref={filterTrigger} className="filter-trigger" aria-haspopup="dialog" aria-controls="collection-filter-panel" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><path d="M2 5h14M2 13h14" /><circle cx="6" cy="5" r="2" fill="var(--color-background)" /><circle cx="12" cy="13" r="2" fill="var(--color-background)" /></svg>
              Filters{activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
            </button>
            <p className={`muted${catalog && !error ? ' pattern-count' : ''}`} role="status">{error ? 'The local catalog could not be loaded. Please reload to try again.' : !catalog ? 'Loading the field guide…' : `${visible.length} ${visible.length === 1 ? 'pattern' : 'patterns'}`}</p>
            </div>
          </div>
                    {activeFilterCount > 0 && <div className="focused-active-filters" aria-label="Active filters">
            {returnTag?.origin && <button className="filter-clear filter-return" onClick={clearTag}>← Return to {returnTag.origin.name}</button>}
            {tags.map(item => <button key={`${item.label}:${item.value}`} className="active-filter-chip" aria-label={`Remove ${item.label} filter: ${item.value}`} onClick={() => choosePanelTag(item)}>{item.value}<span aria-hidden="true">✕</span></button>)}
            <button className="filter-clear" onClick={clearFilters}>Clear all</button>
          </div>}
          {visible.length > 0 && (collectionMode === 'discovery' ? <FlyCarousel isSaved={isSaved} flies={visible} activeId={focusedFly} onFocusFly={setFocusedFly} onOpen={open} onAdd={requestAdd} /> : <ul className={`collection${tag ? ' collection-filtered' : ''}`}>
            {visible.map(fly => <li key={fly.id} className="collection-item">
              <button id={fly.id} className="fly-card" onClick={() => open(fly)} aria-label={`Explore ${fly.name}`}>
                <img src={asset(fly.image.path)} alt="" width={fly.image.width} height={fly.image.height} />
                <FlyCardCopy fly={fly} />
              </button>
              <SavedFlyButton className="tile-add" fly={fly} saved={isSaved(fly.productId)} onAdd={requestAdd} />
            </li>)}
          </ul>)}
          {catalog && !error && visible.length === 0 && <section className="collection-empty" aria-label="No matching patterns">
            <div className="collection-empty-panel">
              <p className="empty-title" role="status">No patterns in this mix.</p>
              <p>Try another filter, or clear your selections to keep exploring.</p>
              <button className="filter-clear" onClick={clearFilters}>Clear filters</button>
            </div>
          </section>}
      </div>
      {filtersOpen && <FilterPanel flies={flies} type={type} tags={tags} count={visible.length} anchor={filterTrigger} onChoose={choosePanelTag} onClear={clearFilters} onClose={() => setFiltersOpen(false)} />}
      {selected && <FlyOverlay key={selected.id} header={header} name={selected.name} origin={cardOrigin} onClose={backFromDetail}>
        {close => <FlyDetail isSaved={isSaved} fly={selected} flies={flies} backShortLabel={detailHistory.length ? `Back to ${detailHistory.at(-1).fly.name}` : 'All flies'} backLabel={detailHistory.length ? `Back to ${detailHistory.at(-1).fly.name}` : `Back to ${collectionTitle ?? ([tag?.value, type !== 'All flies' ? type : null].filter(Boolean).join(' / ') || 'All flies')} collection`} onBack={close} initialSection={detailSection} snapshot={detailSnapshot} onRelated={openRelated} onAdd={requestAdd} onTag={browseTag} />}
      </FlyOverlay>}
      <p className="list-notice" role="status">{notice}</p>
      {adding && <AddFlyDialog entries={entries} fly={adding.fly} initialOptions={adding.options} onClose={() => setAdding(null)} onAdd={save} />}
      {listOpen && <MyListDialog flies={flies} onAdd={requestAdd} idleSeconds={display.inactivityTimeoutMs / 1000} entries={entries} onRemove={key => setEntries(current => current.filter(entry => entry.key !== key))} onClose={() => setListOpen(false)} />}
    </main>
  );
}
