import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initI18n } from './lib/i18n';
import { initGa } from './lib/ga';
import './index.css';

// The reception dashboard is a separate lazy chunk, so none of its code is in the site bundle.
// Its texts (Hindi, Hinglish, English) start first, so the first paint is already in the chosen language.
const DashboardApp = React.lazy(() =>
  import('./dashboard/i18n')
    .then(m => m.initReceptionI18n())
    .then(() => import('./dashboard/DashboardApp'))
);

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find root element');
}

const isDashboard = window.location.pathname.startsWith('/dashboard');

// Both the public site and the reception dashboard are Hindi / Hinglish / English (separate saved choices).
const render = () =>
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      {isDashboard ? (
        <Suspense
          fallback={
            <div role="status" className="min-h-screen grid place-items-center">
              <span className="w-8 h-8 rounded-full border-2 border-blue/30 border-t-blue animate-spin" aria-hidden="true" />
              <span className="sr-only">Loading…</span>
            </div>
          }
        >
          <DashboardApp />
        </Suspense>
      ) : (
        <App />
      )}
    </React.StrictMode>
  );

if (isDashboard) {
  render();
} else {
  // Google Analytics 4 for the public site only, and only when VITE_GA_ID is set
  initGa();
  void initI18n().then(render);
}
