import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/manrope';
import './styles/tokens.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/game.css';
import './styles/pages.css';
import App from './App.jsx';
import { initStorage } from './core/storage.js';
import { initProtection } from './core/protect.js';

try { initStorage(); } catch (e) { console.error('[storage]', e); }
try { initProtection(); } catch (e) { console.error('[protect]', e); }

window.addEventListener('unhandledrejection', (e) => { console.error('[promise]', e.reason); e.preventDefault(); });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
