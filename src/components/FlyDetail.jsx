import { useEffect, useRef, useState } from 'react';

const asset = path => `${import.meta.env.BASE_URL}${path}`;
const sections = ['The pattern', 'Fish it', 'Field notes', 'Pair it with'];

export default function FlyDetail({ fly, flies, onBack, onRelated, onAdd }) {
  const [section, setSection] = useState('The pattern');
  const heading = useRef(null);
  const [preferences, setPreferences] = useState({});
  const colors = fly.colors ?? [];
  const [colorName, setColorName] = useState(() => colors.find(color => color.image.path === fly.image.path)?.name ?? colors[0]?.name);
  const activeColor = colors.find(color => color.name === colorName);
  const photo = activeColor?.image ?? fly.image;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  function browse(next) {
    setSection(next);
  }

  return (
    <>
      <nav className="detail-navigation" aria-label="Collection navigation">
        <button onClick={onBack}>← Back to collection</button>
        <span className="eyebrow">{fly.type}</span>
      </nav>
      <div className="fly-exhibit">
        <figure className="photo-stage">
          <div className="variant-stage">
            <img className="variant-photo" src={asset(photo.path)} alt={photo.alt} width={photo.width} height={photo.height} />
            {colors.length > 0 && <div className="color-overlay">
              <p className="color-label" aria-live="polite">Color <span>{activeColor?.name}</span></p>
              <div className="color-choices" role="group" aria-label="Choose fly color">
                {colors.map(color => <button key={color.name} aria-label={color.name} aria-pressed={colorName === color.name} onClick={() => { setColorName(color.name); setPreferences(current => ({...current, Color: color.name})); }} title={color.name}>
                  <img src={asset(color.image.path)} alt="" width="64" height="48" />
                  <span>{color.name}</span>
                </button>)}
              </div>
            </div>}
          </div>
          <figcaption>{fly.name}{fly.sourceTags.includes('originals') && <span>Yakoda Originals</span>}</figcaption>
        </figure>
        <article className="field-guide">
          <p className="eyebrow">Fly Field Guide</p>
          <h1 ref={heading} tabIndex={-1}>{fly.name}</h1>
          <button className="detail-add" onClick={() => onAdd(fly, preferences)}>+ My list</button>
          <div className="guide-controls" role="group" aria-label="Browse the Field Guide">
            {sections.filter(label => label !== 'Pair it with' || fly.pairings.length).map(label => (
              <button key={label} aria-pressed={section === label} aria-controls="guide-content" onClick={() => browse(label)}>{label}</button>
            ))}
          </div>
          <section className="guide-content" id="guide-content" aria-labelledby="guide-section-title">
            <h2 id="guide-section-title">{section === 'Fish it' ? 'How we like to fish it' : section}</h2>
            {section === 'The pattern' && fly.description.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {section === 'Fish it' && <ol className="fishing-tips">{fly.fishingTips.map((tip, index) => <li key={tip}><span className="tip-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><p>{tip}</p></li>)}</ol>}
            {section === 'Field notes' && <dl className="field-facts">{Object.entries({...fly.attributes, ...fly.options}).filter(([label]) => label.toLowerCase() !== 'color').map(([label, values]) => <div key={label}><dt>{label === 'Color' ? 'Colors' : label === 'Size' ? 'Sizes' : label}</dt><dd>{values.map(value => fly.options[label] ? <button className="option-choice" key={value} aria-pressed={preferences[label] === value} onClick={() => setPreferences(current => ({...current, [label]: current[label] === value ? '' : value}))}>{value.replace(/\s*\(3-pack\)/i, '')}</button> : <span key={value}>{value}</span>)}</dd></div>)}</dl>}
            {section === 'Pair it with' && <ul className="pairing-list">{fly.pairings.map(pair => {
              const related = flies.find(item => item.productId === pair.productId);
              return <li key={pair.productId}>{related ? <button className="pairing-card" onClick={() => onRelated(related)}><img src={asset(related.image.path)} alt="" width={related.image.width} height={related.image.height} /><span>{related.name}<small>Explore this fly</small></span><span aria-hidden="true">↗</span></button> : <div className="pairing-unavailable"><span>{pair.name.replace(/\s*\(3-pack\)/i, '')}</span><small>Recommended pairing</small></div>}<button className="pairing-add" onClick={() => onAdd(related ?? {productId: pair.productId, name: pair.name.replace(/\s*\(3-pack\)/i, ''), options: {}})} aria-label={`Add ${pair.name} to my list`}>+ My list</button></li>;
            })}</ul>}
          </section>
        </article>
      </div>
    </>
  );
}
