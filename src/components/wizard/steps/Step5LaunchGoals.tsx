'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { StepShell } from '@/components/wizard/StepShell';
import { FormField } from '@/components/ui/FormField';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { useWizardStore } from '@/store/wizardStore';
import { parseCurrencyBR, parseDateTimeISO, parseFloatOrNull, parseIntOrNull } from '@/lib/format';
import { postWebhook } from '@/lib/api';

export function Step5LaunchGoals() {
  const client = useWizardStore((s) => s.client);
  const shared = useWizardStore((s) => s.shared);
  const launchGoals = useWizardStore((s) => s.launchGoals);
  const setLaunchGoals = useWizardStore((s) => s.setLaunchGoals);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const markSent = useWizardStore((s) => s.markSent);
  const goStep = useWizardStore((s) => s.goStep);
  const [submitting, setSubmitting] = useState(false);

  function handleSkip() {
    markStepStatus(5, 'skipped');
    markSent('wtl_launch_goals', { ok: false, skipped: true });
    toast.warning('Tabela pulada', { description: 'Você pode voltar e preenchê-la depois.' });
    goStep(6);
  }

  async function handleSubmit() {
    if (!client) return;
    setSubmitting(true);
    try {
      const payload = {
        mode: 'insert' as const,
        cliente: { slug: client.slug, nome: client.name },
        field_conversion: shared.conversion,
        field_type: shared.type,
        data: parseDateTimeISO(launchGoals.data),
        utm_source: launchGoals.utm_source.trim() || null,
        utm_medium: launchGoals.utm_medium.trim() || null,
        meta_leads: parseIntOrNull(launchGoals.meta_leads),
        meta_vendas: parseIntOrNull(launchGoals.meta_vendas),
        meta_taxa_resp: parseFloatOrNull(launchGoals.meta_taxa_resp),
        meta_taxa_qual: parseFloatOrNull(launchGoals.meta_taxa_qual),
        meta_conversao: parseFloatOrNull(launchGoals.meta_conversao),
        meta_valor_invest: parseCurrencyBR(launchGoals.meta_valor_invest),
        meta_receita: parseCurrencyBR(launchGoals.meta_receita),
        meta_cpl: parseCurrencyBR(launchGoals.meta_cpl),
        meta_cpl_aceitavel: parseCurrencyBR(launchGoals.meta_cpl_aceitavel),
        meta_cpmql: parseCurrencyBR(launchGoals.meta_cpmql),
        meta_cpmql_aceitavel: parseCurrencyBR(launchGoals.meta_cpmql_aceitavel),
      };
      const result = await postWebhook('wtl_launch_goals', payload);
      if (result.ok) {
        markSent('wtl_launch_goals', { ok: true });
        markStepStatus(5, 'done');
        toast.success('Salvo!', { description: 'wtl_launch_goals enviado com sucesso.' });
        goStep(6);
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
      title="wtl_launch_goals"
      badge={{ label: 'Opcional', kind: 'optional' }}
      description="Metas financeiras e de performance do lançamento por fonte de tráfego."
      footerLeft={
        <button className="btn btn-back" onClick={() => goStep(4)}>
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
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" />
            </svg>
          </div>
          <div>
            <div className="block-title">Referência e Tráfego</div>
            <div className="block-subtitle">Identificação e UTM desta linha de metas</div>
          </div>
        </div>
        <div className="grid g-3">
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
          <FormField label="data" htmlFor="lg_data" tooltip="Data de referência desta linha de metas (ex: data de início do lançamento ou data específica de evento).">
            <input className="f-input" type="datetime-local" id="lg_data" value={launchGoals.data} onChange={(e) => setLaunchGoals({ data: e.target.value })} />
          </FormField>
          <div className="field" />
          <FormField label="utm_source" htmlFor="lg_utm_source" tooltip="Fonte de tráfego (ex: google, facebook, instagram, email). Deixe vazio para metas gerais.">
            <input className="f-input" type="text" id="lg_utm_source" placeholder="ex: facebook" value={launchGoals.utm_source} onChange={(e) => setLaunchGoals({ utm_source: e.target.value })} />
          </FormField>
          <FormField label="utm_medium" htmlFor="lg_utm_medium" tooltip="Meio de tráfego (ex: cpc, email, social, organic).">
            <input className="f-input" type="text" id="lg_utm_medium" placeholder="ex: cpc" value={launchGoals.utm_medium} onChange={(e) => setLaunchGoals({ utm_medium: e.target.value })} />
          </FormField>
        </div>
      </div>

      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <div className="block-title">Metas de Leads e Qualificação</div>
            <div className="block-subtitle">Volumes e taxas esperadas</div>
          </div>
        </div>
        <div className="grid g-4">
          <FormField label="meta_leads" htmlFor="lg_meta_leads" tooltip="Meta total de leads a captar nesta campanha/fonte.">
            <input className="f-input" type="number" id="lg_meta_leads" placeholder="ex: 5000" min={0} step={1} value={launchGoals.meta_leads} onChange={(e) => setLaunchGoals({ meta_leads: e.target.value })} />
          </FormField>
          <FormField label="meta_vendas" htmlFor="lg_meta_vendas" tooltip="Meta de número total de vendas fechadas.">
            <input className="f-input" type="number" id="lg_meta_vendas" placeholder="ex: 150" min={0} step={1} value={launchGoals.meta_vendas} onChange={(e) => setLaunchGoals({ meta_vendas: e.target.value })} />
          </FormField>
          <FormField label="meta_taxa_resp (%)" htmlFor="lg_meta_taxa_resp" tooltip="Taxa de resposta esperada: % de leads que interagem com o conteúdo.">
            <div className="pct-wrap">
              <input className="f-input" type="number" id="lg_meta_taxa_resp" placeholder="ex: 35" min={0} max={100} step={0.01} value={launchGoals.meta_taxa_resp} onChange={(e) => setLaunchGoals({ meta_taxa_resp: e.target.value })} />
              <span className="pct-suffix">%</span>
            </div>
          </FormField>
          <FormField label="meta_taxa_qual (%)" htmlFor="lg_meta_taxa_qual" tooltip="Taxa de qualificação: % de leads que atingem o critério de MQL.">
            <div className="pct-wrap">
              <input className="f-input" type="number" id="lg_meta_taxa_qual" placeholder="ex: 20" min={0} max={100} step={0.01} value={launchGoals.meta_taxa_qual} onChange={(e) => setLaunchGoals({ meta_taxa_qual: e.target.value })} />
              <span className="pct-suffix">%</span>
            </div>
          </FormField>
          <FormField label="meta_conversao (%)" htmlFor="lg_meta_conversao" tooltip="Taxa de conversão de MQL para venda (%).">
            <div className="pct-wrap">
              <input className="f-input" type="number" id="lg_meta_conversao" placeholder="ex: 5" min={0} max={100} step={0.01} value={launchGoals.meta_conversao} onChange={(e) => setLaunchGoals({ meta_conversao: e.target.value })} />
              <span className="pct-suffix">%</span>
            </div>
          </FormField>
        </div>
      </div>

      <div className="form-block">
        <div className="block-header">
          <div className="block-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div>
            <div className="block-title">Metas Financeiras e de Custo</div>
            <div className="block-subtitle">Investimento, CPL, CPMQL e receita</div>
          </div>
        </div>
        <div className="grid g-4">
          <FormField label="meta_valor_invest" htmlFor="lg_meta_valor_invest" tooltip="Valor total de investimento em mídia paga para esta fonte/campanha.">
            <CurrencyInput id="lg_meta_valor_invest" value={launchGoals.meta_valor_invest} onChange={(v) => setLaunchGoals({ meta_valor_invest: v })} />
          </FormField>
          <FormField label="meta_receita" htmlFor="lg_meta_receita" tooltip="Meta de faturamento bruto total desta campanha.">
            <CurrencyInput id="lg_meta_receita" value={launchGoals.meta_receita} onChange={(v) => setLaunchGoals({ meta_receita: v })} />
          </FormField>
          <FormField label="meta_cpl" htmlFor="lg_meta_cpl" tooltip="Custo por Lead meta — ideal para otimização de mídia.">
            <CurrencyInput id="lg_meta_cpl" value={launchGoals.meta_cpl} onChange={(v) => setLaunchGoals({ meta_cpl: v })} />
          </FormField>
          <FormField label="meta_cpl_aceitavel" htmlFor="lg_meta_cpl_aceitavel" tooltip="CPL máximo aceitável — acima disso a campanha está ineficiente.">
            <CurrencyInput id="lg_meta_cpl_aceitavel" value={launchGoals.meta_cpl_aceitavel} onChange={(v) => setLaunchGoals({ meta_cpl_aceitavel: v })} />
          </FormField>
          <FormField label="meta_cpmql" htmlFor="lg_meta_cpmql" tooltip="Custo por MQL meta.">
            <CurrencyInput id="lg_meta_cpmql" value={launchGoals.meta_cpmql} onChange={(v) => setLaunchGoals({ meta_cpmql: v })} />
          </FormField>
          <FormField label="meta_cpmql_aceitavel" htmlFor="lg_meta_cpmql_aceitavel" tooltip="CPMQL máximo aceitável — acima disso a qualificação está cara.">
            <CurrencyInput id="lg_meta_cpmql_aceitavel" value={launchGoals.meta_cpmql_aceitavel} onChange={(v) => setLaunchGoals({ meta_cpmql_aceitavel: v })} />
          </FormField>
        </div>
      </div>
    </StepShell>
  );
}
