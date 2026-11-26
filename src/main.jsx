import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

// Root site deploys at the domain root — no basename needed.
// (Librarity, the Ordo Librorum club page, lives at /library/ and is
// served by its own Vercel project via the external rewrite.)
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
