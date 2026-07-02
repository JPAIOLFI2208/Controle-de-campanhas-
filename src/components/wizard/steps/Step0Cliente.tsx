'use client';

import { useState } from 'react';
import { CLIENTS, getClientBySlug } from '@/lib/clients';
import { useWizardStore } from '@/store/wizardStore';
import { fetchProductCatalog } from '@/lib/api';

export function Step0Cliente() {
  const client = useWizardStore((s) => s.client);
  const setClient = useWizardStore((s) => s.setClient);
  const setProductCatalog = useWizardStore((s) => s.setProductCatalog);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const goStep = useWizardStore((s) => s.goStep);
  const [error, setError] = useState(false);

  function handleContinue() {
    if (!client) {
      setError(true);
      return;
    }
    setError(false);
    markStepStatus(0, 'done');
    goStep(1);
  }

  return (
    <div className="step-page is-active">
      <div className="intro-hero">
        <h2>Bem-vindo ao Controle de Campanhas</h2>
        <p>
          Configure uma nova campanha preenchendo as tabelas necessárias. O fluxo garante
          consistência entre todas as tabelas e envia cada registro diretamente para o n8n.
        </p>
        <div className="flow-pills">
          <div className="flow-pill req-pill">① Cliente</div>
          <div className="flow-pill req-pill">② Identificação</div>
          <div className="flow-pill req-pill">③ campaign_definition</div>
          <div className="flow-pill req-pill">④ idforms</div>
          <div className="flow-pill req-pill">⑤ mql_definition</div>
          <div className="flow-pill opt-pill">○ launch_goals</div>
          <div className="flow-pill opt-pill">○ prism_definition</div>
        </div>
      </div>

      <div className="client-card">
        <div className="block-header" style={{ marginBottom: 18 }}>
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div>
            <div className="block-title">Selecionar Cliente</div>
            <div className="block-subtitle">O cliente será associado a todas as tabelas desta campanha</div>
          </div>
        </div>
        <div className="field">
          <label className="f-label" htmlFor="client_name">
            Cliente <span className="req-dot" />
          </label>
          <select
            className="f-select"
            id="client_name"
            style={{ height: 48, fontSize: 14, fontWeight: 600 }}
            value={client?.slug ?? ''}
            onChange={(e) => {
              const c = getClientBySlug(e.target.value);
              if (c) {
                setClient(c);
                setError(false);
                // Busca produtos já cadastrados deste cliente para sugerir nos
                // campos de produto do campaign_definition — falha em silêncio
                // (fetchProductCatalog nunca rejeita) se o webhook não existir ainda.
                fetchProductCatalog(c.slug).then(setProductCatalog);
              }
            }}
          >
            <option value="">Selecionar cliente...</option>
            {CLIENTS.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          {error && <span className="f-err show">Selecione um cliente.</span>}
        </div>
      </div>
      <div className="form-actions">
        <div />
        <div className="form-actions-right">
          <button className="btn btn-primary" onClick={handleContinue}>
            Continuar
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
