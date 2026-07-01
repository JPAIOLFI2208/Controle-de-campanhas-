'use client';

import { useState } from 'react';
import { StepShell } from '@/components/wizard/StepShell';
import { Tooltip } from '@/components/ui/Tooltip';
import { useWizardStore } from '@/store/wizardStore';
import type { FieldType } from '@/types/wizard';

export function Step1Identificacao() {
  const shared = useWizardStore((s) => s.shared);
  const setShared = useWizardStore((s) => s.setShared);
  const setSharedDates = useWizardStore((s) => s.setSharedDates);
  const applyStep2Defaults = useWizardStore((s) => s.applyStep2Defaults);
  const markStepStatus = useWizardStore((s) => s.markStepStatus);
  const goStep = useWizardStore((s) => s.goStep);

  const [errors, setErrors] = useState<{ conversion?: boolean; type?: boolean }>({});

  function handleContinue() {
    const nextErrors: typeof errors = {};
    if (!shared.conversion.trim()) nextErrors.conversion = true;
    if (!shared.type) nextErrors.type = true;
    setErrors(nextErrors);
    if (nextErrors.conversion || nextErrors.type) return;

    setSharedDates({ dateStart: null, dateEnd: null });
    markStepStatus(1, 'done');
    applyStep2Defaults();
    goStep(2);
  }

  return (
    <StepShell
      breadcrumb="Identificação"
      title="Identificação da Campanha"
      description={
        <>
          O <code>field_conversion</code> e o <code>field_type</code> são compartilhados entre
          todas as tabelas e definem quais campos são relevantes em cada formulário.
        </>
      }
      footerLeft={
        <button className="btn btn-back" onClick={() => goStep(0)}>
          ← Voltar
        </button>
      }
      footerRight={
        <button className="btn btn-primary" onClick={handleContinue}>
          Continuar
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      }
    >
      <div className="shared-field-wrap">
        <div className="label-tag">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          Campo compartilhado — preencherá automaticamente todas as tabelas
        </div>
        <div className="grid g-2" style={{ marginTop: 14 }}>
          <div className="field sp-all">
            <label className="f-label" htmlFor="shared_conversion">
              field_conversion <span className="req-dot" />
              <Tooltip content="Identificador único desta campanha. Padrão do time: tipo-produto-mês-ano. Este valor será enviado para TODAS as tabelas automaticamente." />
            </label>
            <input
              className="f-input"
              type="text"
              id="shared_conversion"
              placeholder="ex: lcto-ipp-jun26"
              maxLength={500}
              autoComplete="off"
              style={{ fontFamily: 'ui-monospace,monospace', fontSize: 15, fontWeight: 600 }}
              value={shared.conversion}
              onChange={(e) => {
                setShared({ conversion: e.target.value });
                setErrors((prev) => ({ ...prev, conversion: false }));
              }}
            />
            <span className="f-hint">Padrão: tipo-produto-mês-ano</span>
            {errors.conversion && <span className="f-err show">Campo obrigatório.</span>}
          </div>
          <div className="field">
            <label className="f-label" htmlFor="shared_type">
              field_type <span className="req-dot" />
              <Tooltip content="Tipo de campanha. Determina quais campos são obrigatórios, opcionais ou ocultos em campaign_definition e influencia as outras tabelas." />
            </label>
            <select
              className="f-select"
              id="shared_type"
              value={shared.type}
              onChange={(e) => {
                setShared({ type: e.target.value as FieldType });
                setErrors((prev) => ({ ...prev, type: false }));
              }}
            >
              <option value="">Selecionar tipo...</option>
              <option value="Lançamento">Lançamento</option>
              <option value="Perpétuo">Perpétuo</option>
              <option value="Captação Paga">Captação Paga</option>
            </select>
            {errors.type && <span className="f-err show">Campo obrigatório.</span>}
          </div>
          <div className="field">
            <label className="f-label" htmlFor="shared_business_unit">
              business_unit
              <Tooltip content="Unidade de negócio responsável. Compartilhada entre todas as tabelas." />
            </label>
            <select
              className="f-select"
              id="shared_business_unit"
              value={shared.businessUnit}
              onChange={(e) => setShared({ businessUnit: e.target.value })}
            >
              <option value="">Selecionar (opcional)...</option>
              <option value="comunicacao-digital">Comunicação Digital</option>
              <option value="persuasao">Persuasão</option>
              <option value="mentoria">Mentoria</option>
              <option value="infoprodutos">Infoprodutos</option>
              <option value="eventos">Eventos</option>
              <option value="outro">Outro</option>
            </select>
          </div>
        </div>
        <p className="shared-desc">
          💡 Ao preencher <strong>date_start</strong> e <strong>date_end</strong> em{' '}
          <code>campaign_definition</code>, esses valores serão automaticamente sugeridos nas
          outras tabelas.
        </p>
      </div>
    </StepShell>
  );
}
