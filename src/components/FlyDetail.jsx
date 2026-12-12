import ArrowUpRight from './ArrowUpRight.jsx';
import { useEffect, useRef, useState } from 'react';
import { collectionLabels, flyTypeTag } from '../lib/catalog-tags.js';

const asset = path => `${import.meta.env.BASE_URL}${path}`;
const sections = ['The pattern', 'How we fish it', 'Field notes', 'Pair it with'];

export default function FlyDetail({ fly, flies, onBack, onRelated, onAdd, onTag, initialSection = 'The pattern', snapshot, backLabel = 'Back to collection' }) {
  const availableSections = sections.filter(label => (
    label === 'The pattern' ? fly.description.length > 0 :
    label === 'How we fish it' ? fly.fishingTips.length > 0 :
    label === 'Field notes' ? Object.entries({...fly.attributes, ...fly.options}).some(([key, values]) => key.toLowerCase() !== 'color' && values.length > 0) :
    fly.pairings.length > 0
  ));
  const [section, setSection] = useState(() => availableSections.includes(initialSection) ? initialSection : availableSections[0]);
  const heading = useRef(null);
  const colorChoices = useRef(null);
  const [colorScroll, setColorScroll] = useState({ overflow: false, progress: 0, thumb: 28 });

  function updateColorScroll() {
    const element = colorChoices.current;
    if (!element) return;
    const distance = element.scrollWidth - element.clientWidth;
    setColorScroll({
      overflow: distance > 1,
      progress: distance > 0 ? Math.max(0, Math.min(100, element.scrollLeft / distance * 100)) : 0,
      thumb: Math.max(28, element.clientWidth * element.clientWidth / element.scrollWidth),
    });
  }

  useEffect(() => {
    const element = colorChoices.current;
    if (!element) return;
    const observer = new ResizeObserver(updateColorScroll);
    observer.observe(element);
    [...element.children].forEach(child => observer.observe(child));
    updateColorScroll();
    return () => observer.disconnect();
  }, []);
  const [preferences, setPreferences] = useState(snapshot?.preferences ?? {});
  const colors = fly.colors ?? [];
  const [colorName, setColorName] = useState(() => snapshot?.colorName ?? colors.find(color => color.image.path === fly.image.path)?.name ?? colors[0]?.name);
  const activeColor = colors.find(color => color.name === colorName);
  const photo = activeColor?.image ?? fly.image;

  function detailScrollTarget() {
    const panel = heading.current?.closest('.fly-overlay-panel');
    return panel && window.matchMedia('(min-width: 901px)').matches
      ? heading.current.closest('.field-guide')
      : panel ?? window;
  }

  function detailScrollY() {
    const target = detailScrollTarget();
    return target === window ? window.scrollY : target.scrollTop;
  }

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const scrollTarget = detailScrollTarget();
    scrollTarget.scrollTo({ top: snapshot?.scrollY ?? 0, behavior: 'instant' });
  }, []);

  function browseSourceTag(label, value, sourceTag) {
    onTag(label, value, {
      preferences: { ...preferences }, colorName, section,
      scrollY: detailScrollY(),
    }, sourceTag);
  }

  function browse(next) {
    setSection(next);
  }

  return (
    <>
      <nav className="detail-navigation" aria-label="Collection navigation">
        <button onClick={onBack}>← {backLabel}</button>
        <div className="detail-category-links">
          {collectionLabels(fly).map(tag => <button key={tag} className="eyebrow" onClick={() => browseSourceTag('Collection', tag === 'originals' ? 'Originals' : 'Essentials', tag)}>{tag}</button>)}
          {flyTypeTag(fly.type) ? <button className="eyebrow" onClick={() => browseSourceTag('Fly type', fly.type, flyTypeTag(fly.type))}>{fly.type}</button> : <span className="eyebrow">{fly.type}</span>}
        </div>
      </nav>
      <div className="fly-exhibit">
        <figure className="photo-stage">
          <div className="variant-stage">
            <img className="variant-photo" src={asset(photo.path)} alt={`${fly.name}${activeColor ? ` — ${activeColor.name}` : ' — product photograph'}`} width={photo.width} height={photo.height} />
          </div>
            {colors.length > 0 && <div className="color-overlay">
              <p className="color-label" aria-live="polite">Color <span className="sr-only">{activeColor?.name}</span></p>
              <div ref={colorChoices} className="color-choices" role="group" aria-label="Choose fly color" onScroll={updateColorScroll}>
                {colors.map(color => <button key={color.name} aria-label={color.name} aria-pressed={colorName === color.name} onClick={() => { setColorName(color.name); setPreferences(current => ({...current, Color: color.name})); }} title={color.name}>
                  <img src={asset(color.image.path)} alt="" width="64" height="48" />
                  <span>{color.name}</span>
                </button>)}
              </div>
              {colorScroll.overflow && <input className="variant-scroll" type="range" min="0" max="100" step="0.1"
                aria-label="Scroll color variants" aria-valuetext={`${Math.round(colorScroll.progress)}% scrolled`}
                value={colorScroll.progress} style={{ '--variant-thumb-width': `${colorScroll.thumb}px` }}
                onChange={event => {
                  const element = colorChoices.current;
                  element.scrollLeft = (element.scrollWidth - element.clientWidth) * Number(event.target.value) / 100;
                  updateColorScroll();
                }} />}
            </div>}
        </figure>
        <article className="field-guide">

          <h1 ref={heading} tabIndex={-1}>{fly.name}</h1>
          <button className="detail-add" onClick={() => onAdd(fly, { ...preferences, ...(colorName ? { Color: colorName } : {}) })}>+ Add to my list</button>
          {availableSections.length > 0 && <div className="guide-controls" role="group" aria-label="Browse the Field Guide">
            {availableSections.map(label => (
              <button key={label} aria-pressed={section === label} aria-controls="guide-content" onClick={() => browse(label)}>{label}</button>
            ))}
          </div>}
          {section && <section className="guide-content" id="guide-content" aria-labelledby="guide-section-title">
            <h2 id="guide-section-title">{section === 'How we fish it' ? 'How we like to fish it' : section}</h2>
            {section === 'The pattern' && fly.description.map((paragraph, index) => <p className="pattern-description" key={index}>{paragraph}</p>)}
            {section === 'How we fish it' && <ol className="fishing-tips">{fly.fishingTips.map((tip, index) => <li key={tip}><span className="tip-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><p>{tip}</p></li>)}</ol>}
            {section === 'Field notes' && <dl className="field-facts">{Object.entries({...fly.attributes, ...fly.options}).filter(([label]) => label.toLowerCase() !== 'color').map(([label, values]) => <div key={label}><dt>{label === 'Color' ? 'Colors' : label === 'Size' ? 'Sizes' : label}</dt><dd>{values.map(value => fly.options[label] ? <button className="option-choice" key={value} aria-pressed={preferences[label] === value} onClick={() => setPreferences(current => ({...current, [label]: current[label] === value ? '' : value}))}>{value.replace(/\s*\(3-pack\)/i, '')}</button> : <button className="field-tag" key={value} onClick={() => onTag(label, value, { preferences: { ...preferences }, colorName, scrollY: detailScrollY() })} aria-label={`Show flies with ${label}: ${value}`}>{value}</button>)}</dd></div>)}</dl>}
            {section === 'Pair it with' && <ul className="pairing-list">{fly.pairings.map(pair => {
              const related = flies.find(item => item.productId === pair.productId);
              return <li key={pair.productId}>{related ? <button className="pairing-card" onClick={() => onRelated(related)}><img src={asset(related.image.path)} alt="" width={related.image.width} height={related.image.height} /><span className="pairing-title">{related.name}</span><ArrowUpRight /></button> : <div className="pairing-unavailable"><span className="pairing-title">{pair.name}</span><small>Recommended pairing</small></div>}<button className="pairing-add" onClick={() => onAdd(related ?? {productId: pair.productId, name: pair.name, options: {}})} aria-label={`Add ${pair.name} to my list`}>+ Add to my list</button></li>;
            })}</ul>}
          </section>}
        </article>
      </div>
    </>
  );
}
