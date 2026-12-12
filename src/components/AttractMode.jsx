import ArrowUpRight from './ArrowUpRight.jsx';
import { useEffect, useRef, useState } from 'react';

export default function AttractMode({ flies, duration, onExplore, header, offline }) {
  const [slide, setSlide] = useState(0);
  const explore = useRef(null);
  useEffect(() => { explore.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (flies.length < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setSlide(index => (index + 1) % flies.length);
    }, duration);
    return () => clearInterval(timer);
  }, [duration, flies.length]);

  return <main className="attract" aria-label="Yakoda Fly Field Guide slideshow">
    {header}
    <div className="attract-stage">
    <div className="attract-photography" aria-hidden="true">
      {flies.map((fly, index) => <img key={fly.id} className={index === slide ? 'is-current' : ''} src={`${import.meta.env.BASE_URL}${fly.image.path}`} alt="" />)}
      <span className="attract-product-name">{flies[slide]?.name}</span>
    </div>
    <button ref={explore} className="attract-explore" onClick={() => onExplore(flies[slide])} aria-label="Explore the Fly Field Guide">
      <span className="attract-title">Fly<br />Field Guide</span>
      <span className="attract-prompt">Tap to explore <ArrowUpRight /></span>
    </button>
    {offline}
    </div>
  </main>;
}
