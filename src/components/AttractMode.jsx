import ArrowUpRight from './ArrowUpRight.jsx';
import { useEffect, useRef, useState } from 'react';

export default function AttractMode({ flies, duration, onExplore, header, offline }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const explore = useRef(null);
  useEffect(() => { explore.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (paused || flies.length < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setSlide(index => (index + 1) % flies.length);
    }, duration);
    return () => clearInterval(timer);
  }, [duration, flies.length, paused]);

  return <main className="attract" aria-label="Yakoda Fly Field Guide slideshow">
    {header}
    <div className="attract-stage">
    <div className="attract-photography" aria-hidden="true">
      {flies.map((fly, index) => <img key={fly.id} className={index === slide ? 'is-current' : ''} src={`${import.meta.env.BASE_URL}${fly.image.path}`} alt="" />)}
    </div>
    <button ref={explore} className="attract-explore" onClick={() => onExplore(flies[slide])} aria-label="Explore the Fly Field Guide">
      <span className="attract-title">Fly<br />Field Guide</span>
      <span className="attract-prompt">Tap to explore <ArrowUpRight /></span>
    </button>
    {offline}
    {flies.length > 1 && <button className="attract-pause" aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'} onClick={() => setPaused(value => !value)}>{paused ? 'Play' : 'Pause'}</button>}
    </div>
  </main>;
}
