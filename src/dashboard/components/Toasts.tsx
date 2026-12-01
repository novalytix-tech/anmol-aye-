import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastInput } from '../admin';

export interface Toast extends ToastInput {
  id: number;
}

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const TONE = {
  success: 'border-emerald-200 bg-white text-navy',
  error: 'border-red-300 bg-red-50 text-red-800',
  info: 'border-teal/30 bg-white text-navy',
};

/** Toast stack. The region is always mounted so screen readers announce new toasts. */
export const Toasts: React.FC<{ toasts: Toast[]; onDismiss: (id: number) => void }> = ({ toasts, onDismiss }) => (
  <div
    aria-live="polite"
    aria-relevant="additions"
    className="fixed z-[60] bottom-3 inset-x-3 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-96 flex flex-col gap-2 print:hidden"
  >
    {toasts.map(t => {
      const Icon = ICON[t.kind];
      return (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 p-3 rounded-xl border shadow-elevated text-sm ${TONE[t.kind]}`}
        >
          <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${t.kind === 'success' ? 'text-emerald-600' : t.kind === 'error' ? 'text-red-600' : 'text-teal'}`} aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p>{t.message}</p>
            {t.action && (
              <a href={t.action.href} target="_blank" rel="noopener noreferrer" className="inline-block mt-1 font-semibold text-teal underline underline-offset-2">
                {t.action.label}
              </a>
            )}
          </div>
          <button type="button" onClick={() => onDismiss(t.id)} aria-label="Dismiss notification" className="p-1 -m-1 rounded text-steel hover:text-navy">
            <X className="w-4 h-4" />
          </button>
        </div>
      );
    })}
  </div>
);
