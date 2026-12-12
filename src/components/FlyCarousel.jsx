import SavedFlyButton from './SavedFlyButton.jsx';
import { useLayoutEffect, useRef, useState } from 'react';
import FlyCardCopy from './FlyCardCopy.jsx';

const asset = path => `${import.meta.env.BASE_URL}${path}`;
const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

export default function FlyCarousel({ flies, activeId, onFocusFly, onOpen, onAdd, isSaved }) {
  const track = useRef(null);
  const frame = useRef(null);
  const currentId = useRef(activeId);
  currentId.current = activeId;
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const looping = flies.length > 2;
  const cards = looping ? [flies[flies.length - 1], ...flies, flies[0]] : flies;
  const settleTimer = useRef(null);
  const [physicalIndex, setPhysicalIndex] = useState(() => Math.max(0, flies.findIndex(fly => fly.id === activeId)) + (looping ? 1 : 0));
  const physical = useRef(physicalIndex);
  physical.current = physicalIndex;
  const activeIndex = Math.max(0, flies.findIndex(fly => fly.id === activeId));
  const active = flies[activeIndex];
  const signature = flies.map(fly => fly.id).join('|');

  function center(index, behavior = motion()) {
    const element = track.current?.children[index];
    if (!element) return;
    track.current.scrollTo({ left: element.offsetLeft - (track.current.clientWidth - element.offsetWidth) / 2, behavior });
    physical.current = index;
    setPhysicalIndex(index);
    onFocusFly(cards[index].id);
  }

  useLayoutEffect(() => {
    center((flies.length === 2 ? 0 : activeIndex) + (looping ? 1 : 0), 'instant');
    const observer = new ResizeObserver(() => center(Math.max(0, flies.findIndex(fly => fly.id === currentId.current)) + (looping ? 1 : 0), 'instant'));
    observer.observe(track.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current); clearTimeout(settleTimer.current); };
  }, [signature]);

  function normalizePosition() {
    if (!looping || drag.current) return;
    const index = physical.current;
    const destination = index === 0 ? flies.length : index === cards.length - 1 ? 1 : index;
    if (destination !== index) {
      const hadFocus = track.current.children[index]?.contains(document.activeElement);
      center(destination, 'instant');
      if (hadFocus) track.current.children[destination]?.querySelector('.fly-card')?.focus({ preventScroll: true });
    }
  }

  function step(direction, focus = false) {
    normalizePosition();
    const index = Math.max(0, Math.min(cards.length - 1, physical.current + direction));
    center(index);
    if (focus) track.current.children[index]?.querySelector('.fly-card')?.focus({ preventScroll: true });
  }

  function syncPosition() {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(normalizePosition, 160);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const middle = track.current.scrollLeft + track.current.clientWidth / 2;
      let closest = 0;
      let distance = Infinity;
      [...track.current.children].forEach((element, index) => {
        const difference = Math.abs(element.offsetLeft + element.offsetWidth / 2 - middle);
        if (difference < distance) { distance = difference; closest = index; }
      });
      if (cards[closest]) {
        physical.current = closest;
        setPhysicalIndex(closest);
        onFocusFly(cards[closest].id);
      }
    });
  }

  return <section className="fly-discovery" aria-label="Browse flies" aria-roledescription="carousel">
    <ul ref={track} className="fly-carousel" onScroll={syncPosition}
      onKeyDown={event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          if (flies.length > 1) step(event.key === 'ArrowRight' ? 1 : -1, true);
        }
      }}
      onPointerDown={event => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        event.preventDefault();
        drag.current = { x: event.clientX, left: track.current.scrollLeft, moved: false };
        suppressClick.current = false;
      }}
      onPointerMove={event => {
        if (!drag.current) return;
        const delta = event.clientX - drag.current.x;
        if (Math.abs(delta) > 8 && !drag.current.moved) {
          drag.current.moved = true;
          track.current.setPointerCapture(event.pointerId);
          track.current.classList.add('is-dragging');
        }
        if (drag.current.moved) { event.preventDefault(); track.current.scrollLeft = drag.current.left - delta; }
      }}
      onPointerUp={() => {
        suppressClick.current = Boolean(drag.current?.moved);
        drag.current = null;
        track.current.classList.remove('is-dragging');
      }}
      onPointerCancel={() => { drag.current = null; track.current.classList.remove('is-dragging'); }}
      onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
      {cards.map((fly, index) => {
        const canonical = !looping || (index > 0 && index < cards.length - 1);
        const current = index === physicalIndex;
        return <li key={`${index}-${fly.id}`} aria-hidden={!canonical && !current ? true : undefined} className={`discovery-card${current ? ' is-current' : ''}`} style={{ '--card-turn': `${index < physicalIndex ? 12 : -12}deg` }}>
        <button id={current || (canonical && fly.id !== active?.id) ? fly.id : undefined} tabIndex={canonical || current ? 0 : -1} className="fly-card" aria-label={`Explore ${fly.name}`} aria-current={current ? 'true' : undefined} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) center(index); }}
          onClick={() => current ? onOpen(fly) : center(index)}>
          <img draggable="false" src={asset(fly.image.path)} alt="" width={fly.image.width} height={fly.image.height} />
          <FlyCardCopy fly={fly} />
        </button>
        {current && <SavedFlyButton className="discovery-add" fly={fly} saved={isSaved(fly.productId)} onAdd={onAdd} />}
      </li>;
      })}
    </ul>
    <div className="discovery-navigation">
      <button aria-label="Previous fly" disabled={flies.length < 2 || (!looping && activeIndex === 0)} onClick={() => step(-1)}>←</button>
      <p role="status" aria-live="polite"><span>{String(activeIndex + 1).padStart(2, '0')}</span><span className="discovery-count"> / {String(flies.length).padStart(2, '0')}</span><span className="sr-only"> — {active?.name}</span></p>
      <button aria-label="Next fly" disabled={flies.length < 2 || (!looping && activeIndex === flies.length - 1)} onClick={() => step(1)}>→</button>
    </div>
    <p className="discovery-hint">Swipe to browse · Tap a fly to explore</p>
  </section>;
}
