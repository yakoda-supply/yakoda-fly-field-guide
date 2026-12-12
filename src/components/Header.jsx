export default function Header({ onHome, onList, count, theme, onTheme }) {
  return <header className="masthead">
    <button className="brand brand-home" onClick={onHome} aria-label="Yakoda Fly Field Guide — return to attract screen">Yakoda <span>Fly Field Guide</span></button>
    <div className="header-actions">
    <button className="theme-toggle" onClick={onTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
      {theme === 'light' ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z" /></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></svg>}
    </button>
    <button className="my-list-link" onClick={onList}>My list <span>{count}</span></button>
    </div>
  </header>;
}
