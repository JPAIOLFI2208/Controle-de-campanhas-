'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { StepShell } from '@/components/wizard/StepShell';
import { Repeater, type RepeaterFieldSchema } from '@/components/ui/Repeater';
import { useWizardStore, emptyPrismRow } from '@/store/wizardStore';
import { postWebhook } from '@/lib/api';
import type { PrismRow } from '@/types/wizard';

const SCHEMA: RepeaterFieldSchema<PrismRow>[] = [
  { name: 'field_name', label: 'field_name', required: true, placeholder: 'ex: avatar', maxLength: 128, tooltip: 'Nome do elemento do prisma (ex: avatar, dor_principal, grande_desejo, mecanismo_unico).' },
  { name: 'field_value', label: 'field_value', required: true, span: 'sp-2', placeholder: 'ex: Empreendedor digital 30-45 anos', maxLength: 500, tooltip: 'Descrição ou valor deste elemento do prisma.' },
  { name: 'field_class', label: 'field_class', placeholder: 'ex: primario', maxLength: 500, tooltip: 'Classificação do elemento (ex: primario, secundario, complementar).' },
  { name: 'field_audience', label: 'field_audience', placeholder: 'ex: publico-frio', maxLength: 500, tooltip: 'Audiência alvo deste elemento do prisma.' },
];

export function Step6PrismDefinition() {
  const client = useWizardStore((s) => s.client);
  const shared = useWizardStore((s) => s.shared);
  const prism = useWizardStore((s) => s.prism);
  const setPrism = useWizardStore((s) => s.setPrism);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const markSent = useWizardStore((s) => s.markSent);
  const goStep = useWizardStore((s) => s.goStep);
  const [submitting, setSubmitting] = useState(false);
  const [showRowErrors, setShowRowErrors] = useState(false);

  function handleSkip() {
    markStepStatus(6, 'skipped');
    markSent('wtl_prism_definition', { ok: false, skipped: true });
    toast.warning('Tabela pulada', { description: 'Você pode voltar e preenchê-la depois.' });
    goStep(7);
  }

  async function handleSubmit() {
    const incomplete = prism.some((r) => !r.field_name || !r.field_value);
    if (incomplete) {
      setShowRowErrors(true);
      toast.error('Campo obrigatório', { description: 'Preencha field_name e field_value em todos os elementos.' });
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
        // id não é enviado — o fluxo do n8n gera via MAX(id)+1 direto no INSERT.
        registros: prism.map((r, i) => ({
          field_name: r.field_name,
          field_value: r.field_value,
          field_class: r.field_class,
          field_audience: r.field_audience,
          field_priority: i + 1,
          field_conversion: shared.conversion,
        })),
      };
      const result = await postWebhook('wtl_prism_definition', payload);
      if (result.ok) {
        markSent('wtl_prism_definition', { ok: true });
        markStepStatus(6, 'done');
        toast.success('Salvo!', { description: 'wtl_prism_definition enviado com sucesso.' });
        goStep(7);
      } else if (result.status === 501) {
        toast.warning('Webhook ainda não configurado', {
          description: result.message || 'Este webhook não existe no n8n ainda — use "Pular tabela" por enquanto.',
        });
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
      title="wtl_prism_definition"
      badge={{ label: 'Opcional', kind: 'optional' }}
      description="Definição dos elementos do prisma de posicionamento. Cada linha é um elemento com nome, valor, classe e audiência."
      footerLeft={
        <button className="btn btn-back" onClick={() => goStep(5)}>
          ← Voltar
        </button>
      }
      footerRight={
        <>
          <button className="btn btn-skip" onClick={handleSkip}>
            Pular tabela →
          </button>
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
        </>
      }
    >
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 2 19 22 19" />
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
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </div>
          <div>
            <div className="block-title">Elementos do Prisma</div>
            <div className="block-subtitle">Adicione um elemento por linha (avatar, dor, desejo, mecanismo...)</div>
          </div>
        </div>
        <Repeater
          rows={prism}
          onChange={setPrism}
          schema={SCHEMA}
          createEmptyRow={emptyPrismRow}
          itemLabel={(i) => `Elemento #${i + 1} (priority = ${i + 1})`}
          errors={
            showRowErrors
              ? (row) => ({
                  field_name: row.field_name ? undefined : 'Campo obrigatório.',
                  field_value: row.field_value ? undefined : 'Campo obrigatório.',
                })
              : undefined
          }
        />
      </div>
    </StepShell>
  );
}
