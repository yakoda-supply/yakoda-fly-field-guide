import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { listLink } from '../lib/list-link.js';
import display from '../config/display.json';
import { sharePages } from '../lib/list-share.js';

function TextListQr({ entries }) {
  const section = useRef(null);
  useEffect(() => { section.current?.scrollIntoView({ block: 'start' }); }, []);
  const pages = useMemo(() => sharePages(entries), [entries]);
  const [page, setPage] = useState(0);
  const index = Math.min(page, pages.length - 1);
  const text = pages[index];
  const code = useMemo(() => {
    try { return QRCode.create(text, { errorCorrectionLevel: 'M' }); }
    catch { return null; }
  }, [text]);
  const size = code?.modules.size;
  const path = code ? Array.from(code.modules.data).flatMap((dark, cell) => dark ? [`M${cell % size + 4},${Math.floor(cell / size) + 4}h1v1h-1z`] : []).join('') : '';
  return <section ref={section} className="list-share" aria-labelledby="list-share-title">
    <h3 id="list-share-title">Take your list with you</h3>
    <p className="muted">Scan to view the text, then copy or save it on your phone. No internet needed. If your camera doesn’t offer text scanning, take a photo of your list instead.</p>
    {code ? <svg className="list-qr" viewBox={`0 0 ${size + 8} ${size + 8}`} role="img" aria-label={`QR code for your list${pages.length > 1 ? `, part ${index + 1} of ${pages.length}` : ''}`} shapeRendering="crispEdges">
      <rect width={size + 8} height={size + 8} fill="var(--color-off-white)" /><path d={path} fill="black" />
    </svg> : <p role="status">This part is too long for a QR code. Take a photo of the text below to keep it.</p>}
    {pages.length > 1 && <div className="qr-pagination">
      <button disabled={index === 0} onClick={() => setPage(index - 1)}>Previous</button>
      <span aria-live="polite">Part {index + 1} of {pages.length}</span>
      <button disabled={index === pages.length - 1} onClick={() => setPage(index + 1)}>Next</button>
    </div>}
    {pages.length > 1 && <p className="muted">Scan and save each part to keep your whole list.</p>}
    <details><summary>View text to save</summary><pre>{text}</pre></details>
  </section>;
}


export default function ListQr({ entries }) {
  const section = useRef(null);
  useEffect(() => { section.current?.scrollIntoView({ block: 'nearest' }); }, []);
  const url = useMemo(() => { try { return listLink(entries, display.shareBaseUrl); } catch { return null; } }, [entries]);
  const code = useMemo(() => {
    try { if (!url) return null; const result = QRCode.create(url, { errorCorrectionLevel: 'M' }); return result.modules.size <= 125 ? result : null; }
    catch { return null; }
  }, [url]);
  const [asText,setAsText] = useState(false);
  if (!code || asText) return <div>
    <p>{!code ? 'This list is too long for one readable link code. Scan the text codes below to keep every selection.' : 'Text codes work without internet on the receiving phone.'}</p>
    {code && <button className="filter-clear" onClick={()=>setAsText(false)}>Use list link instead</button>}
    <TextListQr entries={entries} />
  </div>;
  const size = code.modules.size;
  const path = Array.from(code.modules.data).flatMap((dark,cell)=>dark ? [`M${cell % size + 4},${Math.floor(cell / size) + 4}h1v1h-1z`] : []).join('');
  const preview = new URL(location.href); preview.hash = new URL(url).hash;
  return <section ref={section} className="list-share" aria-labelledby="list-share-title">
    <h3 id="list-share-title">Your list. Ready to go.</h3>
    <p>Scan to open your flies, color and size choices, and product links on your phone. Internet is needed the first time you open it.</p>
    <svg className="list-qr" viewBox={`0 0 ${size+8} ${size+8}`} role="img" aria-label="Scan to open your list" shapeRendering="crispEdges">
      <rect width={size+8} height={size+8} fill="var(--color-off-white)" /><path d={path} fill="black" />
    </svg>
    <div className="list-handoff-links"><a href={url} target="_blank" rel="noopener noreferrer">Open list on this device ↗</a><button className="filter-clear" onClick={()=>setAsText(true)}>Use offline text code</button></div>
    {import.meta.env.DEV && <p className="local-share-preview"><a href={preview.href} target="_blank" rel="noopener noreferrer">Preview mobile list locally ↗</a> · Phone scanning uses the live site after this update is deployed.</p>}
  </section>;
}
