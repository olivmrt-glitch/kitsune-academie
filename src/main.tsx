import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { hydrateFromDisk } from './utils/diskSync';
import './index.css';

const rootEl = document.getElementById('root') as HTMLElement;
const root = ReactDOM.createRoot(rootEl);

// Hydratation prioritaire depuis le coffre-fort disque local (/api/storage)
// avant le premier rendu métier (timeout max 1500 ms, fallback navigateur transparent)
hydrateFromDisk().finally(() => {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
