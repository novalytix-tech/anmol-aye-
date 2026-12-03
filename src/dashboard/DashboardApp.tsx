import { useCallback, useEffect, useMemo, useState } from 'react';
import './dashboard.css';
import { createAdmin } from './admin';
import { DashboardPage } from './DashboardPage';
import { LoginPage } from './LoginPage';
import { clearToken, readToken, storeToken } from './session';

/** Reception dashboard at /dashboard (lazy-loaded from main.tsx, so none of it is in the site bundle). */
export default function DashboardApp() {
  const [token, setToken] = useState<string | null>(readToken);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Reception | Dr. Deepa Tewari';
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex';
  }, []);

  // Any admin response with code "AUTH" lands here.
  const onAuthLost = useCallback(() => {
    clearToken();
    setToken(null);
    setNotice('Session expired, please log in again.');
  }, []);

  const admin = useMemo(() => (token ? createAdmin(token, onAuthLost) : null), [token, onAuthLost]);

  const handleLogin = (t: string) => {
    storeToken(t);
    setNotice(null);
    setToken(t);
  };

  const handleLogout = () => {
    const current = admin;
    clearToken();
    setToken(null);
    setNotice('You have been logged out.');
    current?.logout(); // end the session on the server too; the UI does not wait for it
  };

  return admin ? <DashboardPage admin={admin} onLogout={handleLogout} /> : <LoginPage notice={notice} onLogin={handleLogin} />;
}
