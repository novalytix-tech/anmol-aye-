import React, { useState } from 'react';
import { LayoutDashboard, LockKeyhole } from 'lucide-react';
import { hasStaffSession } from '../../lib/staffSession';
import { useLang } from '../../lib/i18n';

interface StaffLoginLinkProps {
  /** nav: quiet outline button (icon-only below xl). menu: full-width row. footer: small text link. */
  variant: 'nav' | 'menu' | 'footer';
  className?: string;
}

/** Link to the reception dashboard. Says "Dashboard" when a reception session is already open. */
export const StaffLoginLink: React.FC<StaffLoginLinkProps> = ({ variant, className = '' }) => {
  const [loggedIn] = useState(hasStaffSession);
  const { t } = useLang();
  const label = loggedIn ? t('staff.dashboard') : t('staff.login');
  const Icon = loggedIn ? LayoutDashboard : LockKeyhole;

  if (variant === 'footer') {
    return (
      <a href="/dashboard" className={`inline-flex items-center gap-1 text-steel-light hover:text-white ${className}`}>
        <Icon className="w-3 h-3" aria-hidden="true" />
        {label}
      </a>
    );
  }

  if (variant === 'menu') {
    return (
      <a
        href="/dashboard"
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-charcoal-muted hover:text-navy border border-dashed border-steel/30 hover:border-teal/50 transition-colors ${className}`}
      >
        <Icon className="w-4 h-4" aria-hidden="true" />
        <span>{label}</span>
      </a>
    );
  }

  return (
    <a
      href="/dashboard"
      title={label}
      aria-label={label}
      className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg border border-steel/30 text-xs font-semibold text-charcoal-muted hover:text-navy hover:border-teal/50 hover:bg-white/60 transition-colors ${className}`}
    >
      <Icon className="w-4 h-4 xl:w-3.5 xl:h-3.5" aria-hidden="true" />
      <span className="hidden xl:inline">{label}</span>
    </a>
  );
};
