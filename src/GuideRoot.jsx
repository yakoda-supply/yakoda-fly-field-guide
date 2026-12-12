import { useEffect, useState } from 'react';
import App from './App.jsx';
import SharedList from './components/SharedList.jsx';
export default function GuideRoot() {
  const [hash,setHash] = useState(()=>location.hash);
  useEffect(()=>{const update=()=>setHash(location.hash);window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
  return hash.startsWith('#list=') ? <SharedList key={hash} payload={hash.slice(6)} /> : <App />;
}
