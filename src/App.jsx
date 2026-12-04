import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [exploring, setExploring] = useState(false);
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  const heading = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}content/catalog.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Catalog unavailable');
        return response.json();
      })
      .then((data) => {
        if (data.schemaVersion !== 1 || !Array.isArray(data.flies)) {
          throw new Error('Invalid catalog');
        }
        setCatalog(data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setError(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    heading.current?.focus();
  }, [exploring]);

  return (
    <main>
      <p className="brand">Yakoda</p>
      <h1 ref={heading} tabIndex={-1}>
        {exploring ? 'Explore the flies' : 'Fly Field Guide'}
      </h1>
      {exploring ? (
        <>
          <div role="status">
            {error ? <p>The local catalog could not be loaded. Please reload to try again.</p>
              : !catalog ? <p>Loading the field guide…</p>
              : catalog.flies.length === 0 ? <p>The collection is coming soon.</p>
              : <ul>{catalog.flies.map((fly) => <li key={fly.id}>{fly.name}</li>)}</ul>}
          </div>
          <button onClick={() => setExploring(false)}>Back to start</button>
        </>
      ) : (
        <>
          <p>Discover the Yakoda fly collection.</p>
          <button onClick={() => setExploring(true)}>Tap to explore</button>
        </>
      )}
    </main>
  );
}
