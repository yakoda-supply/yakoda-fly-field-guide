import { useEffect, useRef, useState } from 'react';

const asset = path => `${import.meta.env.BASE_URL}${path}`;

export default function App() {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  const [type, setType] = useState('All flies');
  const [selected, setSelected] = useState(null);
  const heading = useRef(null);
  const lastCard = useRef(null);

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
    if (selected) heading.current?.focus();
    else if (lastCard.current) document.getElementById(lastCard.current)?.focus();
  }, [selected]);

  const flies = catalog?.flies ?? [];
  const visible = flies.filter(fly => type === 'All flies' || fly.type === type);
  function open(fly) { lastCard.current = fly.id; setSelected(fly); }

  return (
    <main className={selected ? 'detail-view' : 'collection-view'}>
      <header className="masthead"><p className="brand">Yakoda <span>Fly Field Guide</span></p><p className="invitation">Touch a fly. Get to know it.</p></header>
      {selected ? (
        <>
          <button className="back" onClick={() => setSelected(null)}>← All flies</button>
          <div className="detail">
            <img className="detail-photo" src={asset(selected.image.path)} alt={selected.image.alt} width={selected.image.width} height={selected.image.height} />
            <article>
              <p className="eyebrow">{selected.type}</p>
              <h1 ref={heading} tabIndex={-1}>{selected.name}</h1>
              {selected.description.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              <h2>How we like to fish it</h2>
              <ul>{selected.fishingTips.map(tip => <li key={tip}>{tip}</li>)}</ul>
              <dl>{Object.entries({...selected.options, ...selected.attributes}).map(([label, values]) => <div key={label}><dt>{label}</dt><dd>{values.join(' · ')}</dd></div>)}</dl>
              {selected.pairings.length > 0 && <><h2>Pair it with</h2><ul>{selected.pairings.map(pair => {
                const related = flies.find(fly => fly.productId === pair.productId);
                return <li key={pair.productId}>{related ? <button onClick={() => setSelected(related)}>{related.name}</button> : pair.name}</li>;
              })}</ul></>}
            </article>
          </div>
        </>
      ) : (
        <>
          <h1 className="sr-only">The fly collection</h1>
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
