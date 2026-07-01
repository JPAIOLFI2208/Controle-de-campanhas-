import type { ReactNode } from 'react';

interface StepShellProps {
  breadcrumb: string;
  title: ReactNode;
  badge?: { label: string; kind: 'required' | 'optional' };
  description?: ReactNode;
  children: ReactNode;
  footerLeft?: ReactNode;
  footerRight: ReactNode;
}

export function StepShell({ breadcrumb, title, badge, description, children, footerLeft, footerRight }: StepShellProps) {
  return (
    <div className="step-page is-active">
      <div className="step-header">
        <div className="step-breadcrumb">
          <span>Portal</span>
          <span className="step-breadcrumb-sep">›</span>
          <span>{breadcrumb}</span>
        </div>
        <h1 className="step-title">
          {title}
          {badge && <span className={`table-badge ${badge.kind}`}>{badge.label}</span>}
        </h1>
        {description && <p className="step-desc">{description}</p>}
      </div>
      {children}
      <div className="form-actions">
        <div>{footerLeft}</div>
        <div className="form-actions-right">{footerRight}</div>
      </div>
    </div>
  );
}
