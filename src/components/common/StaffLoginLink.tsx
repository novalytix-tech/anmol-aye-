import React, { useState } from 'react';
import { LayoutDashboard, LockKeyhole } from 'lucide-react';
import { hasStaffSession } from '../../lib/staffSession';
import { useLang } from '../../lib/i18n';
import { PersonIcon } from './WireIcons';
import { HEADER_PILL } from './pill';

interface StaffLoginLinkProps {
  /** nav: the header's Login pill. menu: full-width row. footer: small text link. */
  variant: 'nav' | 'menu' | 'footer';
  /** nav only: hide the text on narrow phones when language label is wider (e.g. Hinglish) */
  compact?: boolean;
  className?: string;
}

/** Link to the reception dashboard. Says "Dashboard" when a reception session is already open. */
export const StaffLoginLink: React.FC<StaffLoginLinkProps> = ({ variant, compact = false, className = '' }) => {
  const [loggedIn] = useState(hasStaffSession);
  const { t } = useLang();
  const label = loggedIn ? t('staff.dashboard') : t('staff.login');
  const Icon = loggedIn ? LayoutDashboard : LockKeyhole;

  if (variant === 'footer') {
    return (
      <a href="/dashboard" className={`inline-flex items-center gap-1.5 text-label font-semibold hover:text-blue transition-colors ${className}`}>
        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        {label}
      </a>
    );
  }

  if (variant === 'menu') {
    return (
      <a
        href="/dashboard"
        className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-label hover:text-blue bg-page border border-line hover:border-blue transition-colors ${className}`}
      >
        <Icon className="w-4 h-4 text-blue" aria-hidden="true" />
        <span>{label}</span>
      </a>
    );
  }

  const textClass = compact || loggedIn ? 'hidden min-[440px]:inline' : 'hidden min-[375px]:inline';
  return (
    <a href="/dashboard" title={label} aria-label={label} className={`${HEADER_PILL} ${className}`}>
      {loggedIn ? <LayoutDashboard className="w-4 h-4 text-[#0866E9]" aria-hidden="true" /> : <PersonIcon size={16} className="text-[#0866E9]" />}
      <span className={textClass}>
        {loggedIn ? t('staff.dashboard') : t('staff.loginShort')}
      </span>
    </a>
  );
};
