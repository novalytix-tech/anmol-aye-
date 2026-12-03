import React, { useState } from 'react';
import { Eye, EyeOff, Info, Loader2, Lock } from 'lucide-react';
import { login } from '../lib/api';
import { DoctorBrand } from '../components/common/DoctorBrand';
import { ErrorText } from './components/FormFields';
import { LangSwitch } from './components/LangSwitch';
import type { LoginNotice } from './DashboardApp';
import { useRT } from './i18n';
import type { ApiError } from '../types';

interface LoginPageProps {
  /** Why the login page is shown again (session expired, logged out) */
  notice: LoginNotice;
  onLogin: (token: string) => void;
}

type LoginError = { kind: 'empty' } | { kind: 'api'; res: ApiError };

export const LoginPage: React.FC<LoginPageProps> = ({ notice, onLogin }) => {
  const { t, errorText } = useRT();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [checking, setChecking] = useState(false);
  // Kept as data, so the message follows a language switch
  const [error, setError] = useState<LoginError | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    if (!password) {
      setError({ kind: 'empty' });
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
    setError({ kind: 'api', res });
    if (res.code === 'BAD_PASSWORD') setPassword('');
  };

  const errorMessage = !error
    ? null
    : error.kind === 'empty'
    ? t('login.empty')
    : error.res.code === 'BAD_PASSWORD'
    ? t('login.wrong')
    : errorText(error.res);

  return (
    <main className="min-h-screen flex items-center justify-center px-3 py-6 sm:px-6 sm:py-10 bg-[radial-gradient(90%_60%_at_50%_0%,#EAF3FF,transparent_70%)]">
      <div className="w-full max-w-[420px] bg-white border border-[#D7E4F5] rounded-2xl shadow-[0_12px_40px_rgba(16,43,96,0.10)] p-5 sm:p-7">
        {/* Language first: the receptionist can switch before reading anything else */}
        <div className="flex justify-end mb-4">
          <LangSwitch />
        </div>

        {/* Reception works for both clinics */}
        <DoctorBrand variant="plain" />

        <h1 className="mt-5 font-display font-extrabold text-[22px] sm:text-2xl text-navy leading-tight">{t('login.title')}</h1>
        <p className="text-sm text-body mt-1 leading-snug">{t('login.subtitle')}</p>

        {notice && (
          <p role="status" className="mt-4 p-3 rounded-lg bg-[#EAF3FF] border border-[#C5DAF7] text-sm text-navy flex items-start gap-2">
            <Info className="w-4 h-4 text-blue shrink-0 mt-0.5" aria-hidden="true" />
            {t(`app.${notice}`)}
          </p>
        )}

        {/* Enter submits (native form); the password manager can save it under the fixed username */}
        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          <input type="text" name="username" autoComplete="username" value="reception" readOnly hidden />
          <div>
            <label htmlFor="password" className="block text-[13px] font-semibold text-navy mb-1.5">
              {t('login.password')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t('login.passwordPlaceholder')}
                aria-invalid={!!error}
                aria-describedby={error ? 'password-error' : undefined}
                className={`w-full h-12 pl-9 pr-12 rounded-xl border bg-white text-[15px] text-ink placeholder:text-[#8A99AE] focus:outline-none focus:ring-2 focus:ring-blue/30 ${
                  error ? 'border-red-500' : 'border-[#D7E4F5] focus:border-blue'
                }`}
              />
              <button
                type="button"
                onClick={() => setShow(s => !s)}
                aria-label={show ? t('login.hide') : t('login.show')}
                title={show ? t('login.hide') : t('login.show')}
                aria-pressed={show}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded-lg text-muted hover:text-ink hover:bg-page focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
              >
                {show ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
            {errorMessage && <ErrorText id="password-error">{errorMessage}</ErrorText>}
          </div>
          <button type="submit" disabled={checking} className="btn-primary w-full !h-12 !rounded-xl !text-[15px]">
            {checking && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {checking ? t('login.checking') : t('login.submit')}
          </button>
        </form>
      </div>
    </main>
  );
};
