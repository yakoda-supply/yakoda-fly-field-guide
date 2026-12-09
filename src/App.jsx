import { useEffect, useRef, useState } from 'react';
import FlyDetail from './components/FlyDetail.jsx';
import AttractMode from './components/AttractMode.jsx';
import display from './config/display.json';
import { createInactivityTimer } from './lib/inactivity.js';

const asset = path => `${import.meta.env.BASE_URL}${path}`;

export default function App() {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  const [type, setType] = useState('All flies');
  const [selected, setSelected] = useState(null);
  const lastCard = useRef(null);
  const [attract, setAttract] = useState(true);
  const collectionHeading = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(asset('content/catalog.json'), { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Catalog unavailable');
        return response.json();
      })
      .then(data => {
        if (data.schemaVersion !== 1 || !Array.isArray(data.flies)) throw new Error('Invalid catalog');
        setCatalog(data);
      })
      .catch(error => { if (error.name !== 'AbortError') setError(true); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selected && lastCard.current) document.getElementById(lastCard.current)?.focus();
  }, [selected]);

  useEffect(() => {
    if (attract) return;
    const timer = createInactivityTimer(() => {
      lastCard.current = null;
      setSelected(null);
      setType('All flies');
      setAttract(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, display.inactivityTimeoutMs);
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'];
    events.forEach(event => window.addEventListener(event, timer.reset, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', timer.check);
    return () => {
      timer.stop();
      events.forEach(event => window.removeEventListener(event, timer.reset, true));
      document.removeEventListener('visibilitychange', timer.check);
    };
  }, [attract]);

  useEffect(() => {
    if (!attract) collectionHeading.current?.focus({ preventScroll: true });
  }, [attract]);

  const flies = catalog?.flies ?? [];
  const visible = flies.filter(fly => type === 'All flies' || fly.type === type);
  function open(fly) { lastCard.current = fly.id; setSelected(fly); }

  if (attract && flies.length > 0) return <AttractMode flies={flies} duration={display.slideDurationMs} onExplore={() => setAttract(false)} />;

  return (
    <main className={selected ? 'detail-view' : 'collection-view'}>
      <header className="masthead"><p className="brand">Yakoda <span>Fly Field Guide</span></p>{!selected && <p className="invitation">Touch a fly. Get to know it.</p>}</header>
      {selected ? (
        <FlyDetail key={selected.id} fly={selected} flies={flies} onBack={() => setSelected(null)} onRelated={setSelected} />
      ) : (
        <>
          <h1 className="sr-only" ref={collectionHeading} tabIndex={-1}>The fly collection</h1>
          <div className="collection-tools">
            <div className="filters" role="group" aria-label="Filter by fly type">
              {['All flies', ...new Set(flies.map(fly => fly.type))].map(label => <button key={label} aria-pressed={type === label} onClick={() => setType(label)}>{label}</button>)}
            </div>
            <p className="muted" role="status">{error ? 'The local catalog could not be loaded. Please reload to try again.' : !catalog ? 'Loading the field guide…' : `${visible.length} ${visible.length === 1 ? 'pattern' : 'patterns'}`}</p>
          </div>
          <ul className="collection">
            {visible.map(fly => <li key={fly.id}>
              <button id={fly.id} className="fly-card" onClick={() => open(fly)} aria-label={`Explore ${fly.name}`}>
                <img src={asset(fly.image.path)} alt="" width={fly.image.width} height={fly.image.height} />
                <span className="card-copy"><span className="fly-name">{fly.name}</span><span className="card-arrow" aria-hidden="true">↗</span></span>
              </button>
            </li>)}
          </ul>
          {catalog && !error && visible.length === 0 && <p>No flies in this collection yet.</p>}
        </>
      )}
    </main>
  );
}
