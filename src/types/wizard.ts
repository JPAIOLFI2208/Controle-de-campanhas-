export type FieldType = 'Lançamento' | 'Perpétuo' | 'Captação Paga';

export type StepStatus = 'pending' | 'current' | 'done' | 'skipped';

export type TableName =
  | 'wtl_campaign_definition'
  | 'wtl_idforms'
  | 'wtl_mql_definition'
  | 'wtl_launch_goals'
  | 'wtl_prism_definition';

export const STEP_KEYS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export type StepKey = (typeof STEP_KEYS)[number];

export interface ClientInfo {
  name: string;
  slug: string;
}

export interface ProductCatalogEntry {
  code: string;
  name: string;
}

export interface SharedFields {
  conversion: string;
  type: FieldType | '';
  businessUnit: string;
}

export interface SharedDates {
  dateStart: string | null;
  dateEnd: string | null;
}

export type Step2ArrayField =
  | 'field_products'
  | 'gen_products'
  | 'sale_products'
  | 'bump_products'
  | 'presale_products'
  | 'upsell_products';

export interface Step2FormValues {
  is_active: boolean;
  date_start: string; // datetime-local raw value
  date_end: string;
  run_hotleads: boolean;
  sta_time: string; // raw input value
  lta_time: string;
  meta_inscritos: string;
  meta_receita: string; // pt-BR formatted string
  meta_lucro: string;
  meta_exposicao: string;
  field_products: string[];
  gen_products: string[];
  sale_products: string[];
  bump_products: string[];
  presale_products: string[];
  upsell_products: string[];
}

export interface FieldRule {
  visible: boolean;
  required: boolean;
  default?: number;
}

export type Step2RuleKey =
  | 'date_start'
  | 'date_end'
  | 'run_hotleads'
  | 'sta_time'
  | 'lta_time'
  | 'meta_inscritos'
  | 'meta_receita'
  | 'meta_lucro'
  | 'meta_exposicao'
  | Step2ArrayField;

export type IdformRow = {
  idform: string;
  action: string;
  field_action: string;
  url_page_host: string;
  url_page_path: string;
  field_conversion_type: string;
};

export type MqlRow = {
  mql_field: string;
  mql_value: string;
};

export type PrismRow = {
  field_name: string;
  field_value: string;
  field_class: string;
  field_audience: string;
};

export interface LaunchGoalsForm {
  data: string;
  utm_source: string;
  utm_medium: string;
  meta_leads: string;
  meta_vendas: string;
  meta_taxa_resp: string;
  meta_taxa_qual: string;
  meta_conversao: string;
  meta_valor_invest: string;
  meta_receita: string;
  meta_cpl: string;
  meta_cpl_aceitavel: string;
  meta_cpmql: string;
  meta_cpmql_aceitavel: string;
}

export interface SentLogEntry {
  ok: boolean;
  skipped?: boolean;
}
