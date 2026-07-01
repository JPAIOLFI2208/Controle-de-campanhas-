'use client';

import { useWizardStore } from '@/store/wizardStore';
import type { TableName } from '@/types/wizard';

const ITEMS: { key: TableName; label: string; req: boolean }[] = [
  { key: 'wtl_campaign_definition', label: 'wtl_campaign_definition', req: true },
  { key: 'wtl_idforms', label: 'wtl_idforms', req: true },
  { key: 'wtl_mql_definition', label: 'wtl_mql_definition', req: true },
  { key: 'wtl_launch_goals', label: 'wtl_launch_goals', req: false },
  { key: 'wtl_prism_definition', label: 'wtl_prism_definition', req: false },
];

function StatusIcon({ cls }: { cls: 'ok' | 'skip' | 'pending' }) {
  if (cls === 'ok') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    );
  }
  if (cls === 'skip') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7B6897" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export function Step7Conclusion() {
  const shared = useWizardStore((s) => s.shared);
  const sentLog = useWizardStore((s) => s.sentLog);
  const resetWizard = useWizardStore((s) => s.resetWizard);

  return (
    <div className="step-page is-active">
      <div className="step-header">
        <h1 className="step-title" style={{ color: 'var(--ok)' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          Campanha criada com sucesso!
        </h1>
        <p className="step-desc">
          Resumo do que foi enviado ao n8n para a campanha <strong>{shared.conversion || '—'}</strong>.
        </p>
      </div>
      <div>
        {ITEMS.map((item) => {
          const entry = sentLog[item.key];
          const ok = entry?.ok;
          const skip = entry?.skipped;
          const cls = ok ? 'ok' : skip ? 'skip' : 'pending';
          const status = ok ? 'Enviado ao n8n' : skip ? 'Pulado — preencher depois' : 'Não enviado';
          return (
            <div className="summary-card" key={item.key}>
              <div className={`summary-icon ${cls}`}>
                <StatusIcon cls={cls} />
              </div>
              <div>
                <div className="summary-name">
                  {item.label} {!item.req && <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>(opcional)</span>}
                </div>
                <div className="summary-status">{status}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="form-actions" style={{ marginTop: 24 }}>
        <div />
        <div className="form-actions-right">
          <button className="btn btn-ghost" onClick={resetWizard}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 .49-3.68" />
            </svg>
            Nova campanha
          </button>
        </div>
      </div>
    </div>
  );
}
