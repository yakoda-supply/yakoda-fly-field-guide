import React from 'react';
import { createRoot } from 'react-dom/client';
import GuideRoot from './GuideRoot.jsx';
import { startOffline } from './lib/offline.js';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><GuideRoot /></React.StrictMode>,
);

startOffline();
