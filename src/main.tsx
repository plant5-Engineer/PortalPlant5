import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Self-hosted fonts (bundled by Vite, no external CDN) — PRD v1.1 NFR-01.
import '@fontsource-variable/sora/index.css'; // display
import '@fontsource-variable/inter/index.css'; // body
import '@fontsource/ibm-plex-mono/latin-400.css'; // labels & figures
import '@fontsource/ibm-plex-mono/latin-600.css';
import '@fontsource/dseg7-classic/latin-700.css'; // LCD seven-segment KPI digits

import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
