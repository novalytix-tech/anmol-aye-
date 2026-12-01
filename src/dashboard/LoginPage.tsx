import React, { useState } from 'react';
import { Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { BranchLogo } from '../components/common/BranchLogo';
import { login } from '../lib/api';
import { ErrorText } from './components/FormFields';

interface LoginPageProps {
  /** e.g. "Session expired, please log in again." */
  notice: string | null;
  onLogin: (token: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ notice, onLogin }) => {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    if (!password) {
      setError('Please enter the reception password.');
      return;
    }
    setChecking(true);
    setError(null);
    const res = await login(password);
    setChecking(false);
    if (res.ok) {
      onLogin(res.token);
      return;
    }
    setError(res.code === 'BAD_PASSWORD' ? 'That password is not correct. Please try again.' : res.error);
    if (res.code === 'BAD_PASSWORD') setPassword('');
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm glass-strong rounded-2xl p-6 sm:p-7">
        {/* Reception works for both clinics */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-5">
          <BranchLogo branch="yashoda" className="h-7 sm:h-8" />
          <span className="w-px h-7 bg-warm-border" aria-hidden="true" />
          <BranchLogo branch="kidwai" className="h-7 sm:h-8" />
        </div>
        <h1 className="font-display font-extrabold text-2xl text-navy">Reception login</h1>
        <p className="text-sm text-charcoal-muted mt-1">Yashoda Nagar · Hemlata Clinic, Kidwai Nagar</p>

        {notice && (
          <p role="status" className="mt-4 p-3 rounded-lg bg-teal-subtle border border-teal/30 text-sm text-navy flex items-start gap-2">
            <Info className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
            {notice}
          </p>
        )}

        <form onSubmit={submit} noValidate className="mt-5 space-y-3">
          {/* Fixed username so password managers can save and fill the reception password */}
          <input type="text" name="username" autoComplete="username" value="reception" readOnly hidden />
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-charcoal-muted uppercase tracking-wide mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                value={password}
                onChange={e => setPassword(e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? 'password-error' : undefined}
                className={`w-full pl-3 pr-11 py-2.5 rounded-lg border bg-white text-navy focus:outline-none focus:ring-2 focus:ring-teal/30 ${
                  error ? 'border-red-500' : 'border-steel-border focus:border-teal'
                }`}
              />
              <button
                type="button"
                onClick={() => setShow(s => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                aria-pressed={show}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-steel hover:text-navy"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && <ErrorText id="password-error">{error}</ErrorText>}
          </div>
          <button type="submit" disabled={checking} className="btn-primary w-full !py-2.5">
            {checking && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {checking ? 'Checking…' : 'Log in'}
          </button>
        </form>
      </div>
    </main>
  );
};
