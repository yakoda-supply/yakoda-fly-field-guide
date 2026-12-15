import { usePhoneView } from '../lib/use-phone-view.js';
import { variantOptions } from '../lib/fly-list.js';
import SavedFlyButton from './SavedFlyButton.jsx';
import { colorSwipeStep, createColorWheelGesture } from '../lib/color-swipe.js';
import ArrowUpRight from './ArrowUpRight.jsx';
import { useEffect, useRef, useState } from 'react';
import { collectionLabels, flyTypeTag } from '../lib/catalog-tags.js';

const asset = path => `${import.meta.env.BASE_URL}${path}`;
const sections = ['The pattern', 'How we fish it', 'Field notes', 'Pair it with'];

export default function FlyDetail({ fly, flies, onBack, onRelated, onAdd, onTag, isSaved, initialSection = 'The pattern', snapshot, backShortLabel = 'All flies', backLabel = 'Back to collection' }) {
  const phone = usePhoneView();
  const availableSections = sections.filter(label => (
    label === 'The pattern' ? fly.description.length > 0 :
    label === 'How we fish it' ? fly.fishingTips.length > 0 :
    label === 'Field notes' ? Object.entries({...fly.attributes, ...fly.options}).some(([key, values]) => key.toLowerCase() !== 'color' && values.length > 0) :
    fly.pairings.length > 0
  ));
  const [section, setSection] = useState(() => availableSections.includes(initialSection) ? initialSection : availableSections[0]);
  const heading = useRef(null);
  const colorChoices = useRef(null);
  const colorGesture = useRef(null);
  const variantStage = useRef(null);
  const wheelGesture = useRef(null);
  if (!wheelGesture.current) wheelGesture.current = createColorWheelGesture();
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
  const selectedVariant = variantOptions(fly, { ...preferences, ...(colorName ? { Color: colorName } : {}) });

  function chooseColor(name) {
    setColorName(name);
    setPreferences(current => ({ ...current, Color: name }));
  }

  function startColorSwipe(event) {
    if (!event.isPrimary || colors.length < 2 || event.button !== 0) {
      colorGesture.current = null;
      return;
    }
    colorGesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endColorSwipe(event) {
    const start = colorGesture.current;
    colorGesture.current = null;
    if (!start || start.id !== event.pointerId) return;
    const step = colorSwipeStep(event.clientX - start.x, event.clientY - start.y);
    if (!step) return;
    stepColor(step);
  }

  function stepColor(step) {
    const index = colors.findIndex(color => color.name === colorName);
    const next = Math.max(0, Math.min(colors.length - 1, index + step));
    if (next !== index) chooseColor(colors[next].name);
  }

  useEffect(() => {
    const element = variantStage.current;
    if (colors.length < 2 || !element) return;
    function onWheel(event) {
      // Leave vertical scrolling and pinch-to-zoom to the browser.
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1;
      const step = wheelGesture.current(event.deltaX * unit, event.timeStamp);
      if (step) stepColor(step);
    }
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [colorName, colors]);

  useEffect(() => {
    const choices = colorChoices.current;
    const selected = choices?.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    const bounds = choices.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    if (item.left < bounds.left) choices.scrollLeft -= bounds.left - item.left;
    else if (item.right > bounds.right) choices.scrollLeft += item.right - bounds.right;
  }, [colorName]);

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
        <button onClick={onBack}><span className="detail-back-full">← {backLabel}</span><span className="detail-back-phone">← {backShortLabel}</span></button>
        <div className="detail-category-links">
          {collectionLabels(fly).map(tag => <button key={tag} className="eyebrow" onClick={() => browseSourceTag('Collection', tag === 'originals' ? 'Originals' : 'Essentials', tag)}>{tag}</button>)}
          {flyTypeTag(fly.type) ? <button className="eyebrow" onClick={() => browseSourceTag('Fly type', fly.type, flyTypeTag(fly.type))}>{fly.type}</button> : <span className="eyebrow">{fly.type}</span>}
        </div>
      </nav>
      <div className="fly-exhibit">
        <figure className="photo-stage">
          <div ref={variantStage} className={`variant-stage${colors.length > 1 ? ' variant-swipe' : ''}`}
            onPointerDown={startColorSwipe} onPointerUp={endColorSwipe}
            onPointerCancel={() => { colorGesture.current = null; }}
            onLostPointerCapture={() => { colorGesture.current = null; }}>
            <img draggable={false} className="variant-photo" src={asset(photo.path)} alt={`${fly.name}${activeColor ? ` — ${activeColor.name}` : ' — product photograph'}`} width={photo.width} height={photo.height} />
            {phone && <SavedFlyButton className="detail-image-add" fly={fly} saved={isSaved(fly.productId, selectedVariant)} onAdd={onAdd} options={selectedVariant} />}
          </div>
            {colors.length > 0 && <div className="color-overlay">
              <p className="color-label" aria-live="polite">Color <span className="sr-only">{activeColor?.name}</span></p>
              <div ref={colorChoices} className="color-choices" role="group" aria-label="Choose fly color" onScroll={updateColorScroll}>
                {colors.map(color => <button key={color.name} aria-label={color.name} aria-pressed={colorName === color.name} onClick={() => chooseColor(color.name)} title={color.name}>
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
          {!phone && <SavedFlyButton className="detail-add" fly={fly} saved={isSaved(fly.productId, selectedVariant)} onAdd={onAdd} options={selectedVariant} />}
          {availableSections.length > 0 && <div className="guide-controls" role="group" aria-label="Browse the Field Guide">
            {availableSections.map(label => (
              <button key={label} aria-pressed={section === label} aria-controls="guide-content" onClick={() => browse(label)}>{label}</button>
            ))}
          </div>}
          {section && <section className="guide-content" id="guide-content" aria-label={section}>
            {section === 'The pattern' && fly.description.map((paragraph, index) => <p className="pattern-description" key={index}>{paragraph}</p>)}
            {section === 'How we fish it' && <ol className="fishing-tips">{fly.fishingTips.map((tip, index) => <li key={tip}><span className="tip-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><p>{tip}</p></li>)}</ol>}
            {section === 'Field notes' && <dl className="field-facts">{Object.entries({...fly.attributes, ...fly.options}).filter(([label]) => label.toLowerCase() !== 'color').map(([label, values]) => <div key={label}><dt>{label === 'Color' ? 'Colors' : label === 'Size' ? 'Sizes' : label}</dt><dd>{values.map(value => fly.options[label] ? <button className="option-choice" key={value} aria-pressed={preferences[label] === value} onClick={() => setPreferences(current => ({...current, [label]: current[label] === value ? '' : value}))}>{value.replace(/\s*\(3-pack\)/i, '')}</button> : <button className="field-tag" key={value} onClick={() => onTag(label, value, { preferences: { ...preferences }, colorName, scrollY: detailScrollY() })} aria-label={`Show flies with ${label}: ${value}`}>{value}</button>)}</dd></div>)}</dl>}
            {section === 'Pair it with' && <ul className="pairing-list">{fly.pairings.map(pair => {
              const related = flies.find(item => item.productId === pair.productId);
              return <li key={pair.productId}>{related ? <button className="pairing-card" onClick={() => onRelated(related, { preferences: { ...preferences }, colorName, section, scrollY: detailScrollY() })}><img src={asset(related.image.path)} alt="" width={related.image.width} height={related.image.height} /><span className="pairing-title">{related.name}</span><ArrowUpRight /></button> : <div className="pairing-unavailable"><span className="pairing-title">{pair.name}</span><small>Recommended pairing</small></div>}<SavedFlyButton className="pairing-add" fly={related ?? {productId: pair.productId, name: pair.name, options: {}}} saved={isSaved(pair.productId)} onAdd={onAdd} /></li>;
            })}</ul>}
          </section>}
        </article>
      </div>
    </>
  );
}
