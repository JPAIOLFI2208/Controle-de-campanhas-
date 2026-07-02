'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { StepShell } from '@/components/wizard/StepShell';
import { FormField } from '@/components/ui/FormField';
import { TagInput } from '@/components/ui/TagInput';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { useWizardStore } from '@/store/wizardStore';
import { buildCampaignDefinitionPayload, getStep2Rules, validateStep2 } from '@/lib/rules';
import { parseDateTimeISO } from '@/lib/format';
import { postWebhook } from '@/lib/api';
import type { Step2ArrayField } from '@/types/wizard';

export function Step2CampaignDefinition() {
  const client = useWizardStore((s) => s.client);
  const shared = useWizardStore((s) => s.shared);
  const step2 = useWizardStore((s) => s.step2);
  const setStep2 = useWizardStore((s) => s.setStep2);
  const setSharedDates = useWizardStore((s) => s.setSharedDates);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const markSent = useWizardStore((s) => s.markSent);
  const goStep = useWizardStore((s) => s.goStep);
  const productCatalog = useWizardStore((s) => s.productCatalog);

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!shared.type || !client) return null;
  const rules = getStep2Rules(shared.type);
  const productSuggestions = productCatalog.map((p) => p.name);

  function updateArray(field: Step2ArrayField, tags: string[]) {
    setStep2({ [field]: tags } as Partial<typeof step2>);
  }

  async function handleSubmit() {
    if (!shared.type || !client) return;
    const validation = validateStep2(shared.type, step2);
    if (Object.keys(validation).length) {
      setErrors(validation);
      toast.error('Campos obrigatórios', {
        description: `Preencha os campos destacados para o tipo ${shared.type}.`,
      });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = buildCampaignDefinitionPayload({
        fieldType: shared.type,
        conversion: shared.conversion,
        businessUnit: shared.businessUnit,
        form: step2,
        client,
      });
      const result = await postWebhook('wtl_campaign_definition', payload);
      if (result.ok) {
        setSharedDates({
          dateStart: parseDateTimeISO(step2.date_start),
          dateEnd: rules.date_end.visible ? parseDateTimeISO(step2.date_end) : null,
        });
        markSent('wtl_campaign_definition', { ok: true });
        markStepStatus(2, 'done');
        toast.success('Salvo!', { description: 'wtl_campaign_definition enviado com sucesso.' });
        goStep(3);
      } else {
        toast.error(`Erro${result.status ? ` ${result.status}` : ''}`, {
          description: result.message || 'Verifique o n8n.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <StepShell
      breadcrumb={shared.conversion || '—'}
      title={
        <>
          wtl_campaign_definition
        </>
      }
      badge={{ label: 'Obrigatória', kind: 'required' }}
      description={
        <>
          Configuração principal da campanha. Os campos exibidos se adaptam ao tipo{' '}
          <code>{shared.type}</code> selecionado.
        </>
      }
      footerLeft={
        <button className="btn btn-back" onClick={() => goStep(1)}>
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
      {/* Identificação */}
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
          </div>
          <div>
            <div className="block-title">Identificação</div>
            <div className="block-subtitle">Campos herdados da etapa anterior</div>
          </div>
        </div>
        <div className="grid g-3">
          <div className="field sp-2">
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
          <div className="field">
            <label className="f-label">
              field_type{' '}
              <span className="auto-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
                auto
              </span>
            </label>
            <input className="f-input is-auto" type="text" readOnly value={shared.type} />
          </div>
          <FormField label="Status" tooltip="Define se a campanha está ativa no sistema. Pode ser alterado posteriormente.">
            <label className="toggle-wrap">
              <input
                type="checkbox"
                checked={step2.is_active}
                onChange={(e) => setStep2({ is_active: e.target.checked })}
              />
              <div>
                <div className="toggle-main">Campanha ativa</div>
                <div className="toggle-sub">is_active = true</div>
              </div>
            </label>
          </FormField>
        </div>
      </div>

      {/* Prazos */}
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div>
            <div className="block-title">Prazos e Tempos</div>
            <div className="block-subtitle">Janelas de tempo da campanha</div>
          </div>
        </div>
        <div className="grid g-3">
          <FormField
            label="date_start"
            htmlFor="cd_date_start"
            required={rules.date_start.required}
            hidden={!rules.date_start.visible}
            tooltip="Data e hora de início da campanha. Será sugerida automaticamente nas outras tabelas."
            error={errors.date_start ? 'Campo obrigatório para este tipo.' : undefined}
          >
            <input
              className="f-input"
              type="datetime-local"
              id="cd_date_start"
              value={step2.date_start}
              onChange={(e) => setStep2({ date_start: e.target.value })}
            />
          </FormField>
          <FormField
            label="date_end"
            htmlFor="cd_date_end"
            required={rules.date_end.required}
            hidden={!rules.date_end.visible}
            tooltip="Data e hora de encerramento. Não se aplica a campanhas Perpétuas."
            error={errors.date_end ? 'Campo obrigatório para este tipo.' : undefined}
          >
            <input
              className="f-input"
              type="datetime-local"
              id="cd_date_end"
              value={step2.date_end}
              onChange={(e) => setStep2({ date_end: e.target.value })}
            />
          </FormField>
          <FormField
            label="run_hotleads"
            hidden={!rules.run_hotleads.visible}
            tooltip="Ativa o fluxo de hot leads — contatos qualificados que recebem tratamento diferenciado durante o funil."
          >
            <label className="toggle-wrap">
              <input
                type="checkbox"
                checked={step2.run_hotleads}
                onChange={(e) => setStep2({ run_hotleads: e.target.checked })}
              />
              <div>
                <div className="toggle-main">Ativar Hot Leads</div>
                <div className="toggle-sub">run_hotleads = true</div>
              </div>
            </label>
          </FormField>
          <FormField
            label="sta_time (dias)"
            htmlFor="cd_sta_time"
            hidden={!rules.sta_time.visible}
            tooltip="Short-Term Attribution: janela de atribuição curta em dias. Para Perpétuo, padrão é 7."
          >
            <input
              className="f-input"
              type="number"
              id="cd_sta_time"
              placeholder="ex: 7"
              min={0}
              max={365}
              value={step2.sta_time}
              onChange={(e) => setStep2({ sta_time: e.target.value })}
            />
          </FormField>
          <FormField
            label="lta_time (dias)"
            htmlFor="cd_lta_time"
            hidden={!rules.lta_time.visible}
            tooltip="Long-Term Attribution: janela de atribuição longa em dias. Para Perpétuo, padrão é 30."
          >
            <input
              className="f-input"
              type="number"
              id="cd_lta_time"
              placeholder="ex: 30"
              min={0}
              max={365}
              value={step2.lta_time}
              onChange={(e) => setStep2({ lta_time: e.target.value })}
            />
          </FormField>
        </div>
      </div>

      {/* Metas */}
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div>
            <div className="block-title">Metas Financeiras</div>
            <div className="block-subtitle">Objetivos de receita, lucro e exposição</div>
          </div>
        </div>
        <div className="grid g-4">
          <FormField
            label="meta_inscritos"
            htmlFor="cd_meta_inscritos"
            required={rules.meta_inscritos.required}
            hidden={!rules.meta_inscritos.visible}
            tooltip="Meta de leads/inscritos que a campanha deve gerar."
            error={errors.meta_inscritos ? 'Campo obrigatório para este tipo.' : undefined}
          >
            <input
              className="f-input"
              type="number"
              id="cd_meta_inscritos"
              placeholder="ex: 5000"
              min={0}
              step={1}
              value={step2.meta_inscritos}
              onChange={(e) => setStep2({ meta_inscritos: e.target.value })}
            />
          </FormField>
          <FormField
            label="meta_receita"
            htmlFor="cd_meta_receita"
            required={rules.meta_receita.required}
            hidden={!rules.meta_receita.visible}
            tooltip="Meta de faturamento bruto da campanha em reais."
            error={errors.meta_receita ? 'Campo obrigatório para este tipo.' : undefined}
          >
            <CurrencyInput
              id="cd_meta_receita"
              value={step2.meta_receita}
              onChange={(v) => setStep2({ meta_receita: v })}
              hasError={errors.meta_receita}
            />
          </FormField>
          <FormField
            label="meta_lucro"
            htmlFor="cd_meta_lucro"
            hidden={!rules.meta_lucro.visible}
            tooltip="Meta de lucro líquido esperado em reais."
          >
            <CurrencyInput id="cd_meta_lucro" value={step2.meta_lucro} onChange={(v) => setStep2({ meta_lucro: v })} />
          </FormField>
          <FormField
            label="meta_exposicao"
            htmlFor="cd_meta_exposicao"
            required={rules.meta_exposicao.required}
            hidden={!rules.meta_exposicao.visible}
            tooltip="Meta de investimento em mídia paga / exposição. Para Captação Paga, é obrigatória."
            error={errors.meta_exposicao ? 'Campo obrigatório para este tipo.' : undefined}
          >
            <CurrencyInput
              id="cd_meta_exposicao"
              value={step2.meta_exposicao}
              onChange={(v) => setStep2({ meta_exposicao: v })}
              hasError={errors.meta_exposicao}
            />
          </FormField>
        </div>
      </div>

      {/* Produtos */}
      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <div>
            <div className="block-title">Gestão de Produtos</div>
            <div className="block-subtitle">
              Digite e pressione <strong>Enter</strong> para adicionar cada produto
            </div>
          </div>
        </div>
        <div className="products-grid">
          <FormField label="field_products" hidden={!rules.field_products.visible} tooltip="Produtos principais do funil desta campanha (array de texto).">
            <TagInput value={step2.field_products} onChange={(v) => updateArray('field_products', v)} placeholder="Adicionar produto…" suggestions={productSuggestions} />
            <span className="tag-hint">
              <span className="kbd">Enter</span> ou <span className="kbd">,</span> para confirmar
            </span>
          </FormField>
          <FormField label="gen_products" hidden={!rules.gen_products.visible} tooltip="Produtos de geração (topo de funil), usados na fase de captação de leads.">
            <TagInput value={step2.gen_products} onChange={(v) => updateArray('gen_products', v)} placeholder="Adicionar produto…" suggestions={productSuggestions} />
            <span className="tag-hint">
              <span className="kbd">Enter</span> ou <span className="kbd">,</span> para confirmar
            </span>
          </FormField>
          <FormField
            label="sale_products"
            required={rules.sale_products.required}
            hidden={!rules.sale_products.visible}
            tooltip="Produtos comercializados na venda principal da campanha."
            error={errors.sale_products ? 'Adicione ao menos um produto de venda.' : undefined}
          >
            <TagInput value={step2.sale_products} onChange={(v) => updateArray('sale_products', v)} placeholder="Adicionar produto…" suggestions={productSuggestions} />
            <span className="tag-hint">
              <span className="kbd">Enter</span> ou <span className="kbd">,</span> para confirmar
            </span>
          </FormField>
          <FormField label="bump_products" hidden={!rules.bump_products.visible} tooltip="Order bumps: produtos oferecidos durante o checkout para aumentar o ticket médio.">
            <TagInput value={step2.bump_products} onChange={(v) => updateArray('bump_products', v)} placeholder="Adicionar produto…" suggestions={productSuggestions} />
            <span className="tag-hint">
              <span className="kbd">Enter</span> ou <span className="kbd">,</span> para confirmar
            </span>
          </FormField>
          <FormField label="presale_products" hidden={!rules.presale_products.visible} tooltip="Produtos vendidos na pré-venda / early bird antes da abertura oficial do carrinho.">
            <TagInput value={step2.presale_products} onChange={(v) => updateArray('presale_products', v)} placeholder="Adicionar produto…" suggestions={productSuggestions} />
            <span className="tag-hint">
              <span className="kbd">Enter</span> ou <span className="kbd">,</span> para confirmar
            </span>
          </FormField>
          <FormField label="upsell_products" hidden={!rules.upsell_products.visible} tooltip="Produtos oferecidos no pós-venda como upsell.">
            <TagInput value={step2.upsell_products} onChange={(v) => updateArray('upsell_products', v)} placeholder="Adicionar produto…" suggestions={productSuggestions} />
            <span className="tag-hint">
              <span className="kbd">Enter</span> ou <span className="kbd">,</span> para confirmar
            </span>
          </FormField>
        </div>
      </div>
    </StepShell>
  );
}
