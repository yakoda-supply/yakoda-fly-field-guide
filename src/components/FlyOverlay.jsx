import { useLayoutEffect, useRef } from 'react';

export default function FlyOverlay({ children, header, origin, name, onClose }) {
  const dialog = useRef(null);
  const panel = useRef(null);
  const closing = useRef(false);
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function collapsedTransform() {
    const bounds = panel.current.getBoundingClientRect();
    if (!origin) return 'translateY(16px) scale(.97)';
    return `translate(${origin.left - bounds.left}px, ${origin.top - bounds.top}px) scale(${origin.width / bounds.width}, ${origin.height / bounds.height})`;
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    const masthead = panel.current.querySelector('.masthead');
    const updateHeaderHeight = () => panel.current?.style.setProperty('--detail-header-height', `${masthead.offsetHeight}px`);
    const headerObserver = new ResizeObserver(updateHeaderHeight);
    headerObserver.observe(masthead);
    updateHeaderHeight();
    document.body.style.overflow = 'hidden';
    if (!reducedMotion()) panel.current.animate([
      { transform: collapsedTransform(), opacity: .4 },
      { transform: 'none', opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    return () => {
      headerObserver.disconnect();
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  async function close() {
    if (closing.current) return;
    closing.current = true;
    if (!reducedMotion()) {
      const animation = panel.current.animate([
        { transform: 'none', opacity: 1 },
        { transform: collapsedTransform(), opacity: 0 },
      ], { duration: 240, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
      try { await animation.finished; } catch { /* Unmount can cancel an animation. */ }
    }
    onClose();
  }

  return <dialog ref={dialog} className="fly-overlay" aria-label={`${name} fly detail`}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    <div ref={panel} className="fly-overlay-panel">
      {header}
      {children(close)}
    </div>
  </dialog>;
}
