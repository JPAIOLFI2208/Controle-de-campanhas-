import type { ClientInfo, FieldRule, FieldType, Step2ArrayField, Step2FormValues, Step2RuleKey } from '@/types/wizard';
import { parseCurrencyBR, parseDateTimeISO, parseIntOrNull } from '@/lib/format';

export const ARRAY_FIELDS: Step2ArrayField[] = [
  'field_products',
  'gen_products',
  'sale_products',
  'bump_products',
  'presale_products',
  'upsell_products',
];

/**
 * Regras de campaign_definition por field_type.
 * visible: aparece e é editável. required: precisa ser preenchido.
 * default: valor pré-preenchido quando o campo existe e está vazio.
 * Fonte de verdade — se mudar, atualizar também a tabela na seção 6 do
 * doc de contexto do projeto.
 */
export const RULES: Record<FieldType, Record<Step2RuleKey, FieldRule>> = {
  Lançamento: {
    date_start: { visible: true, required: true },
    date_end: { visible: true, required: true },
    run_hotleads: { visible: true, required: false },
    sta_time: { visible: true, required: false },
    lta_time: { visible: true, required: false },
    meta_inscritos: { visible: true, required: true },
    meta_receita: { visible: true, required: true },
    meta_lucro: { visible: true, required: false },
    meta_exposicao: { visible: true, required: false },
    field_products: { visible: true, required: false },
    gen_products: { visible: true, required: false },
    sale_products: { visible: true, required: true },
    bump_products: { visible: true, required: false },
    presale_products: { visible: true, required: false },
    upsell_products: { visible: true, required: false },
  },
  Perpétuo: {
    date_start: { visible: true, required: true },
    date_end: { visible: false, required: false },
    run_hotleads: { visible: true, required: false },
    sta_time: { visible: true, required: false, default: 7 },
    lta_time: { visible: true, required: false, default: 30 },
    meta_inscritos: { visible: false, required: false },
    meta_receita: { visible: true, required: false },
    meta_lucro: { visible: true, required: false },
    meta_exposicao: { visible: true, required: false },
    field_products: { visible: true, required: false },
    gen_products: { visible: false, required: false },
    sale_products: { visible: true, required: true },
    bump_products: { visible: true, required: false },
    presale_products: { visible: false, required: false },
    upsell_products: { visible: true, required: false },
  },
  'Captação Paga': {
    date_start: { visible: true, required: true },
    date_end: { visible: true, required: true },
    run_hotleads: { visible: true, required: false },
    sta_time: { visible: false, required: false },
    lta_time: { visible: false, required: false },
    meta_inscritos: { visible: true, required: true },
    meta_receita: { visible: true, required: false },
    meta_lucro: { visible: false, required: false },
    meta_exposicao: { visible: true, required: true },
    field_products: { visible: true, required: false },
    gen_products: { visible: false, required: false },
    sale_products: { visible: false, required: false },
    bump_products: { visible: false, required: false },
    presale_products: { visible: false, required: false },
    upsell_products: { visible: false, required: false },
  },
};

export function getStep2Rules(fieldType: FieldType): Record<Step2RuleKey, FieldRule> {
  return RULES[fieldType];
}

function isArrayField(key: Step2RuleKey): key is Step2ArrayField {
  return (ARRAY_FIELDS as string[]).includes(key);
}

export interface CampaignDefinitionPayload {
  mode: 'insert';
  cliente: { slug: string; nome: string };
  field_conversion: string;
  field_type: FieldType;
  business_unit: string | null;
  is_active: boolean;
  date_start: string | null;
  date_end: string | null;
  run_hotleads: boolean;
  sta_time: number | null;
  lta_time: number | null;
  meta_inscritos: number | null;
  meta_receita: number | null;
  meta_lucro: number | null;
  meta_exposicao: number | null;
  field_products: string[];
  gen_products: string[];
  sale_products: string[];
  bump_products: string[];
  presale_products: string[];
  upsell_products: string[];
}

/**
 * Monta o payload de wtl_campaign_definition aplicando a regra
 * visible(campo) ? valor : (array ? [] : null).
 */
export function buildCampaignDefinitionPayload(params: {
  fieldType: FieldType;
  conversion: string;
  businessUnit: string;
  form: Step2FormValues;
  client: ClientInfo;
}): CampaignDefinitionPayload {
  const { fieldType, conversion, businessUnit, form, client } = params;
  const rules = getStep2Rules(fieldType);
  const visible = (k: Step2RuleKey) => rules[k].visible;
  const valueOrHidden = <T>(k: Step2RuleKey, value: T): T | null | string[] =>
    visible(k) ? value : isArrayField(k) ? [] : null;

  return {
    mode: 'insert',
    cliente: { slug: client.slug, nome: client.name },
    field_conversion: conversion,
    field_type: fieldType,
    business_unit: businessUnit || null,
    is_active: form.is_active,
    date_start: parseDateTimeISO(form.date_start),
    date_end: visible('date_end') ? parseDateTimeISO(form.date_end) : null,
    run_hotleads: form.run_hotleads,
    sta_time: valueOrHidden('sta_time', parseIntOrNull(form.sta_time)) as number | null,
    lta_time: valueOrHidden('lta_time', parseIntOrNull(form.lta_time)) as number | null,
    meta_inscritos: valueOrHidden('meta_inscritos', parseIntOrNull(form.meta_inscritos)) as number | null,
    meta_receita: valueOrHidden('meta_receita', parseCurrencyBR(form.meta_receita)) as number | null,
    meta_lucro: valueOrHidden('meta_lucro', parseCurrencyBR(form.meta_lucro)) as number | null,
    meta_exposicao: valueOrHidden('meta_exposicao', parseCurrencyBR(form.meta_exposicao)) as number | null,
    field_products: valueOrHidden('field_products', form.field_products) as string[],
    gen_products: valueOrHidden('gen_products', form.gen_products) as string[],
    sale_products: valueOrHidden('sale_products', form.sale_products) as string[],
    bump_products: valueOrHidden('bump_products', form.bump_products) as string[],
    presale_products: valueOrHidden('presale_products', form.presale_products) as string[],
    upsell_products: valueOrHidden('upsell_products', form.upsell_products) as string[],
  };
}

export function validateStep2(fieldType: FieldType, form: Step2FormValues): Record<string, boolean> {
  const rules = getStep2Rules(fieldType);
  const errors: Record<string, boolean> = {};
  if (rules.date_start.required && !form.date_start) errors.date_start = true;
  if (rules.date_end.required && !form.date_end) errors.date_end = true;
  if (rules.meta_inscritos.required && !form.meta_inscritos) errors.meta_inscritos = true;
  if (rules.meta_receita.required && !form.meta_receita) errors.meta_receita = true;
  if (rules.meta_exposicao.required && !form.meta_exposicao) errors.meta_exposicao = true;
  if (rules.sale_products.required && form.sale_products.length === 0) errors.sale_products = true;
  return errors;
}
