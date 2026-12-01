import React from 'react';
import { AlertCircle } from 'lucide-react';

export const inputClass = (error?: string) =>
  `w-full px-3 py-2 rounded-lg border text-sm text-navy bg-white focus:outline-none focus:ring-2 focus:ring-teal/30 ${
    error ? 'border-red-500' : 'border-steel-border focus:border-teal'
  }`;

export const labelClass = 'block text-xs font-semibold text-charcoal-muted uppercase tracking-wide mb-1';

export const ErrorText: React.FC<{ id?: string; children: React.ReactNode }> = ({ id, children }) => (
  <p id={id} role="alert" className="mt-1 text-xs text-red-600 flex items-start gap-1">
    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

/** A block-level error box, e.g. duplicate patient or a general failure */
export const ErrorBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
    <span>{children}</span>
  </div>
);

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: (describedBy: string | undefined, invalid: boolean) => React.ReactNode;
}

/** Label + control + error, wired with aria-describedby / aria-invalid */
export const Field: React.FC<FieldProps> = ({ id, label, error, required, hint, children }) => {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children(describedBy, !!error)}
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-steel">
          {hint}
        </p>
      )}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
};
