import { create } from 'zustand';
import type {
  ClientInfo,
  IdformRow,
  LaunchGoalsForm,
  MqlRow,
  PrismRow,
  ProductCatalogEntry,
  SentLogEntry,
  SharedDates,
  SharedFields,
  Step2FormValues,
  StepKey,
  StepStatus,
  TableName,
} from '@/types/wizard';
import { getStep2Rules } from '@/lib/rules';

const emptyStep2: Step2FormValues = {
  is_active: true,
  date_start: '',
  date_end: '',
  run_hotleads: false,
  sta_time: '',
  lta_time: '',
  meta_inscritos: '',
  meta_receita: '',
  meta_lucro: '',
  meta_exposicao: '',
  field_products: [],
  gen_products: [],
  sale_products: [],
  bump_products: [],
  presale_products: [],
  upsell_products: [],
};

const emptyLaunchGoals: LaunchGoalsForm = {
  data: '',
  utm_source: '',
  utm_medium: '',
  meta_leads: '',
  meta_vendas: '',
  meta_taxa_resp: '',
  meta_taxa_qual: '',
  meta_conversao: '',
  meta_valor_invest: '',
  meta_receita: '',
  meta_cpl: '',
  meta_cpl_aceitavel: '',
  meta_cpmql: '',
  meta_cpmql_aceitavel: '',
};

export const emptyIdformRow = (): IdformRow => ({
  idform: '',
  action: '',
  field_action: '',
  url_page_host: '',
  url_page_path: '',
  field_conversion_type: '',
});

export const emptyMqlRow = (): MqlRow => ({ mql_field: '', mql_value: '' });

export const emptyPrismRow = (): PrismRow => ({
  field_name: '',
  field_value: '',
  field_class: '',
  field_audience: '',
});

interface WizardState {
  currentStep: StepKey;
  stepStatus: Record<StepKey, StepStatus>;
  client: ClientInfo | null;
  shared: SharedFields;
  sharedDates: SharedDates;
  step2: Step2FormValues;
  idforms: IdformRow[];
  mql: MqlRow[];
  launchGoals: LaunchGoalsForm;
  prism: PrismRow[];
  sentLog: Partial<Record<TableName, SentLogEntry>>;
  productCatalog: ProductCatalogEntry[];

  setClient: (client: ClientInfo) => void;
  setProductCatalog: (products: ProductCatalogEntry[]) => void;
  setShared: (patch: Partial<SharedFields>) => void;
  setSharedDates: (patch: Partial<SharedDates>) => void;
  setStep2: (patch: Partial<Step2FormValues>) => void;
  applyStep2Defaults: () => void;
  setIdforms: (rows: IdformRow[]) => void;
  setMql: (rows: MqlRow[]) => void;
  setLaunchGoals: (patch: Partial<LaunchGoalsForm>) => void;
  setPrism: (rows: PrismRow[]) => void;
  goStep: (step: StepKey) => void;
  markStepStatus: (step: StepKey, status: StepStatus) => void;
  markSent: (table: TableName, entry: SentLogEntry) => void;
  resetWizard: () => void;
}

const initialStepStatus: Record<StepKey, StepStatus> = {
  0: 'current',
  1: 'pending',
  2: 'pending',
  3: 'pending',
  4: 'pending',
  5: 'pending',
  6: 'pending',
  7: 'pending',
};

export const useWizardStore = create<WizardState>((set, get) => ({
  currentStep: 0,
  stepStatus: { ...initialStepStatus },
  client: null,
  shared: { conversion: '', type: '', businessUnit: '' },
  sharedDates: { dateStart: null, dateEnd: null },
  step2: { ...emptyStep2 },
  idforms: [emptyIdformRow()],
  mql: [emptyMqlRow()],
  launchGoals: { ...emptyLaunchGoals },
  prism: [emptyPrismRow()],
  sentLog: {},
  productCatalog: [],

  setClient: (client) => set({ client, productCatalog: [] }),
  setProductCatalog: (products) => set({ productCatalog: products }),
  setShared: (patch) => set((s) => ({ shared: { ...s.shared, ...patch } })),
  setSharedDates: (patch) => set((s) => ({ sharedDates: { ...s.sharedDates, ...patch } })),
  setStep2: (patch) => set((s) => ({ step2: { ...s.step2, ...patch } })),

  applyStep2Defaults: () => {
    const { shared, step2 } = get();
    if (!shared.type) return;
    const rules = getStep2Rules(shared.type);
    const patch: Partial<Step2FormValues> = {};
    if (rules.sta_time.default !== undefined && !step2.sta_time) {
      patch.sta_time = String(rules.sta_time.default);
    }
    if (rules.lta_time.default !== undefined && !step2.lta_time) {
      patch.lta_time = String(rules.lta_time.default);
    }
    if (Object.keys(patch).length) set((s) => ({ step2: { ...s.step2, ...patch } }));
  },

  setIdforms: (rows) => set({ idforms: rows }),
  setMql: (rows) => set({ mql: rows }),
  setLaunchGoals: (patch) => set((s) => ({ launchGoals: { ...s.launchGoals, ...patch } })),
  setPrism: (rows) => set({ prism: rows }),

  goStep: (step) =>
    set((s) => {
      const nextStatus = { ...s.stepStatus };
      if (nextStatus[s.currentStep] === 'current') nextStatus[s.currentStep] = 'pending';
      if (nextStatus[step] !== 'done' && nextStatus[step] !== 'skipped') nextStatus[step] = 'current';
      return { currentStep: step, stepStatus: nextStatus };
    }),

  markStepStatus: (step, status) => set((s) => ({ stepStatus: { ...s.stepStatus, [step]: status } })),
  markSent: (table, entry) => set((s) => ({ sentLog: { ...s.sentLog, [table]: entry } })),

  resetWizard: () =>
    set({
      currentStep: 0,
      stepStatus: { ...initialStepStatus },
      client: null,
      shared: { conversion: '', type: '', businessUnit: '' },
      sharedDates: { dateStart: null, dateEnd: null },
      step2: { ...emptyStep2 },
      idforms: [emptyIdformRow()],
      mql: [emptyMqlRow()],
      launchGoals: { ...emptyLaunchGoals },
      prism: [emptyPrismRow()],
      sentLog: {},
      productCatalog: [],
    }),
}));
