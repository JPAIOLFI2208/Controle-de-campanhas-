'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { StepShell } from '@/components/wizard/StepShell';
import { Repeater, type RepeaterFieldSchema } from '@/components/ui/Repeater';
import { useWizardStore, emptyIdformRow } from '@/store/wizardStore';
import { postWebhook } from '@/lib/api';
import type { IdformRow } from '@/types/wizard';

const SCHEMA: RepeaterFieldSchema<IdformRow>[] = [
  { name: 'idform', label: 'idform', placeholder: 'ex: form-001', maxLength: 200, tooltip: 'ID do formulário na plataforma de captura (ActiveCampaign, RD Station, etc.).' },
  { name: 'action', label: 'action', placeholder: 'ex: submit', maxLength: 200, tooltip: 'Tipo de ação associada ao formulário (ex: submit, click, view).' },
  { name: 'field_action', label: 'field_action', placeholder: 'ex: newsletter_signup', maxLength: 500, tooltip: 'Campo de ação específico mapeado neste formulário.' },
  { name: 'url_page_host', label: 'url_page_host', placeholder: 'ex: witly.com.br', maxLength: 500, tooltip: 'Domínio da página onde o formulário está (ex: witly.com.br).' },
  { name: 'url_page_path', label: 'url_page_path', placeholder: 'ex: /inscricao', maxLength: 500, tooltip: 'Caminho da URL da página com o formulário (ex: /inscricao).' },
  { name: 'field_conversion_type', label: 'field_conversion_type', placeholder: 'ex: lead', maxLength: 500, tooltip: 'Tipo de conversão deste formulário (ex: lead, inscricao, compra).' },
];

export function Step3IdForms() {
  const client = useWizardStore((s) => s.client);
  const shared = useWizardStore((s) => s.shared);
  const idforms = useWizardStore((s) => s.idforms);
  const setIdforms = useWizardStore((s) => s.setIdforms);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const markSent = useWizardStore((s) => s.markSent);
  const goStep = useWizardStore((s) => s.goStep);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!client) return;
    setSubmitting(true);
    try {
      const payload = {
        mode: 'insert' as const,
        cliente: { slug: client.slug, nome: client.name },
        field_conversion: shared.conversion,
        field_type: shared.type,
        registros: idforms.map((r) => ({ ...r, field_conversion: shared.conversion })),
      };
      const result = await postWebhook('wtl_idforms', payload);
      if (result.ok) {
        markSent('wtl_idforms', { ok: true });
        markStepStatus(3, 'done');
        toast.success('Salvo!', { description: 'wtl_idforms enviado com sucesso.' });
        goStep(4);
      } else {
        toast.error(`Erro${result.status ? ` ${result.status}` : ''}`, { description: result.message || 'Verifique o n8n.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <StepShell
      breadcrumb={shared.conversion || '—'}
      title="wtl_idforms"
      badge={{ label: 'Obrigatória', kind: 'required' }}
      description="Mapeie os formulários de captura desta campanha. Adicione um ou mais formulários com o botão abaixo."
      footerLeft={
        <button className="btn btn-back" onClick={() => goStep(2)}>
          ← Voltar
        </button>
      }
      footerRight={
        <button className="btn btn-primary" disabled={submitting} onClick={handleSubmit}>
          {submitting ? (
            <div className="spinner" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
          )}
          Salvar e Continuar
        </button>
      }
    >
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <div>
            <div className="block-title">Identificação da Campanha</div>
            <div className="block-subtitle">Auto-preenchido — compartilhado com todas as tabelas</div>
          </div>
        </div>
        <div className="field">
          <label className="f-label">
            field_conversion{' '}
            <span className="auto-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              auto
            </span>
          </label>
          <input className="f-input is-auto" type="text" readOnly value={shared.conversion} />
        </div>
      </div>
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <div>
            <div className="block-title">Formulários</div>
            <div className="block-subtitle">Adicione um registro por formulário de captura</div>
          </div>
        </div>
        <Repeater
          rows={idforms}
          onChange={setIdforms}
          schema={SCHEMA}
          createEmptyRow={emptyIdformRow}
          itemLabel={(i) => `Formulário #${i + 1}`}
        />
      </div>
    </StepShell>
  );
}
