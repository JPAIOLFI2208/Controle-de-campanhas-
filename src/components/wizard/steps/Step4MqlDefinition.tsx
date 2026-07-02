'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { StepShell } from '@/components/wizard/StepShell';
import { Repeater, type RepeaterFieldSchema } from '@/components/ui/Repeater';
import { useWizardStore, emptyMqlRow } from '@/store/wizardStore';
import { postWebhook } from '@/lib/api';
import type { MqlRow } from '@/types/wizard';

const SCHEMA: RepeaterFieldSchema<MqlRow>[] = [
  { name: 'mql_field', label: 'mql_field', required: true, placeholder: 'ex: cargo', maxLength: 128, tooltip: 'Nome do campo que define o critério de qualificação (ex: cargo, empresa_tamanho, interesse).' },
  { name: 'mql_value', label: 'mql_value', required: true, placeholder: 'ex: Diretor', maxLength: 500, tooltip: 'Valor do campo que qualifica o lead como MQL (ex: Diretor, 50+, marketing).' },
];

export function Step4MqlDefinition() {
  const client = useWizardStore((s) => s.client);
  const shared = useWizardStore((s) => s.shared);
  const mql = useWizardStore((s) => s.mql);
  const setMql = useWizardStore((s) => s.setMql);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const markSent = useWizardStore((s) => s.markSent);
  const goStep = useWizardStore((s) => s.goStep);
  const [submitting, setSubmitting] = useState(false);
  const [showRowErrors, setShowRowErrors] = useState(false);

  async function handleSubmit() {
    const incomplete = mql.some((r) => !r.mql_field || !r.mql_value);
    if (incomplete) {
      setShowRowErrors(true);
      toast.error('Campo obrigatório', { description: 'Preencha mql_field e mql_value em todos os critérios.' });
      return;
    }
    if (!client) return;
    setShowRowErrors(false);
    setSubmitting(true);
    try {
      const payload = {
        mode: 'insert' as const,
        cliente: { slug: client.slug, nome: client.name },
        field_conversion: shared.conversion,
        field_type: shared.type,
        // id não é enviado — o fluxo do n8n gera via MAX(id)+1 direto no INSERT,
        // resolvendo o bug antigo de ids duplicados (doc de contexto D1).
        registros: mql.map((r) => ({ mql_field: r.mql_field, mql_value: r.mql_value, field_conversion: shared.conversion })),
      };
      const result = await postWebhook('wtl_mql_definition', payload);
      if (result.ok) {
        markSent('wtl_mql_definition', { ok: true });
        markStepStatus(4, 'done');
        toast.success('Salvo!', { description: 'wtl_mql_definition enviado com sucesso.' });
        goStep(5);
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
      title="wtl_mql_definition"
      badge={{ label: 'Obrigatória', kind: 'required' }}
      description="Defina os critérios de qualificação de MQL. Cada linha é um par campo → valor que qualifica um lead."
      footerLeft={
        <button className="btn btn-back" onClick={() => goStep(3)}>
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
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
          </div>
          <div>
            <div className="block-title">Identificação</div>
            <div className="block-subtitle">Auto-preenchido</div>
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
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div>
            <div className="block-title">Critérios de Qualificação</div>
            <div className="block-subtitle">Pares mql_field → mql_value que definem um MQL</div>
          </div>
        </div>
        <Repeater
          rows={mql}
          onChange={setMql}
          schema={SCHEMA}
          createEmptyRow={emptyMqlRow}
          itemLabel={(i) => `Critério #${i + 1}`}
          gridClass="g-2"
          errors={
            showRowErrors
              ? (row) => ({
                  mql_field: row.mql_field ? undefined : 'Campo obrigatório.',
                  mql_value: row.mql_value ? undefined : 'Campo obrigatório.',
                })
              : undefined
          }
        />
      </div>
    </StepShell>
  );
}
