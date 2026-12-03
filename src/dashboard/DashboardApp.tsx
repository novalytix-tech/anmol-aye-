import { useCallback, useEffect, useMemo, useState } from 'react';
import './dashboard.css';
import { createAdmin } from './admin';
import { DashboardPage } from './DashboardPage';
import { useRT } from './i18n';
import { LoginPage } from './LoginPage';
import { clearToken, readToken, storeToken } from './session';

/** Why the login page is shown again (a key, so it follows the language switch) */
export type LoginNotice = 'sessionExpired' | 'loggedOut' | null;

/** Reception dashboard at /dashboard (lazy-loaded from main.tsx, so none of it is in the site bundle). */
export default function DashboardApp() {
  const { t } = useRT();
  const [token, setToken] = useState<string | null>(readToken);
  const [notice, setNotice] = useState<LoginNotice>(null);

  const title = t('app.title');
  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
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
    setNotice('sessionExpired');
  }, []);

  const admin = useMemo(() => (token ? createAdmin(token, onAuthLost) : null), [token, onAuthLost]);

  const handleLogin = (tk: string) => {
    storeToken(tk);
    setNotice(null);
    setToken(tk);
  };

  const handleLogout = () => {
    const current = admin;
    clearToken();
    setToken(null);
    setNotice('loggedOut');
    current?.logout(); // end the session on the server too; the UI does not wait for it
  };

  return admin ? <DashboardPage admin={admin} onLogout={handleLogout} /> : <LoginPage notice={notice} onLogin={handleLogin} />;
}
