import type { ReactNode } from 'react';
import { Tooltip } from '@/components/ui/Tooltip';

interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  tooltip?: string;
  error?: string;
  hidden?: boolean;
  span?: 'sp-2' | 'sp-3' | 'sp-all';
  hint?: string;
  children: ReactNode;
}

export function FormField({ label, htmlFor, required, tooltip, error, hidden, span, hint, children }: FormFieldProps) {
  return (
    <div className={`field ${hidden ? 'is-hidden' : 'is-visible'} ${span ?? ''}`}>
      {label && (
        <label className="f-label" htmlFor={htmlFor}>
          {label} {required && <span className="req-dot" />}
          {tooltip && <Tooltip content={tooltip} />}
        </label>
      )}
      {children}
      {hint && !error && <span className="f-hint">{hint}</span>}
      {error && <span className="f-err show">{error}</span>}
    </div>
  );
}
