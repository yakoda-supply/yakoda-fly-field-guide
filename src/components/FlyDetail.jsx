import { useEffect, useRef, useState } from 'react';

const asset = path => `${import.meta.env.BASE_URL}${path}`;
const sections = ['The pattern', 'Fish it', 'Field notes', 'Pair it with'];

export default function FlyDetail({ fly, flies, onBack, onRelated }) {
  const [section, setSection] = useState('The pattern');
  const heading = useRef(null);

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
          <img src={asset(fly.image.path)} alt={fly.image.alt} width={fly.image.width} height={fly.image.height} />
          <figcaption>{fly.name}{fly.sourceTags.includes('originals') && <span>Yakoda Originals</span>}</figcaption>
        </figure>
        <article className="field-guide">
          <p className="eyebrow">Fly Field Guide</p>
          <h1 ref={heading} tabIndex={-1}>{fly.name}</h1>
          <div className="guide-controls" role="group" aria-label="Browse the Field Guide">
            {sections.filter(label => label !== 'Pair it with' || fly.pairings.length).map(label => (
              <button key={label} aria-pressed={section === label} aria-controls="guide-content" onClick={() => browse(label)}>{label}</button>
            ))}
          </div>
          <section className="guide-content" id="guide-content" aria-labelledby="guide-section-title">
            <h2 id="guide-section-title">{section === 'Fish it' ? 'How we like to fish it' : section}</h2>
            {section === 'The pattern' && fly.description.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {section === 'Fish it' && <ol className="fishing-tips">{fly.fishingTips.map((tip, index) => <li key={tip}><span className="tip-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><p>{tip}</p></li>)}</ol>}
            {section === 'Field notes' && <dl className="field-facts">{Object.entries({...fly.attributes, ...fly.options}).map(([label, values]) => <div key={label}><dt>{label === 'Color' ? 'Colors' : label === 'Size' ? 'Sizes' : label}</dt><dd>{values.map(value => <span key={value}>{value.replace(/\s*\(3-pack\)/i, '')}</span>)}</dd></div>)}</dl>}
            {section === 'Pair it with' && <ul className="pairing-list">{fly.pairings.map(pair => {
              const related = flies.find(item => item.productId === pair.productId);
              return <li key={pair.productId}>{related ? <button className="pairing-card" onClick={() => onRelated(related)}><img src={asset(related.image.path)} alt="" width={related.image.width} height={related.image.height} /><span>{related.name}<small>Explore this fly</small></span><span aria-hidden="true">↗</span></button> : <div className="pairing-unavailable"><span>{pair.name.replace(/\s*\(3-pack\)/i, '')}</span><small>Recommended pairing</small></div>}</li>;
            })}</ul>}
          </section>
        </article>
      </div>
    </>
  );
}
