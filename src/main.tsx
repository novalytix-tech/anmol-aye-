import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initI18n } from './lib/i18n';
import './index.css';

// The reception dashboard is a separate lazy chunk, so none of its code is in the site bundle.
const DashboardApp = React.lazy(() => import('./dashboard/DashboardApp'));

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find root element');
}

const isDashboard = window.location.pathname.startsWith('/dashboard');

// The public site is Hindi / Hinglish / English; the reception dashboard stays English.
const render = () =>
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      {isDashboard ? (
        <Suspense fallback={<p className="p-6 text-sm text-steel">Loading reception dashboard…</p>}>
          <DashboardApp />
        </Suspense>
      ) : (
        <App />
      )}
    </React.StrictMode>
  );

if (isDashboard) {
  document.documentElement.lang = 'en';
  render();
} else {
  void initI18n().then(render);
}
