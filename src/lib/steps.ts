import type { StepKey } from '@/types/wizard';

export interface StepMeta {
  id: StepKey;
  label: string;
  section: 'setup' | 'required' | 'optional' | 'done';
  badge?: 'req' | 'opt';
}

export const STEPS: StepMeta[] = [
  { id: 0, label: 'Cliente', section: 'setup' },
  { id: 1, label: 'Identificação', section: 'setup' },
  { id: 2, label: 'campaign_definition', section: 'required', badge: 'req' },
  { id: 3, label: 'idforms', section: 'required', badge: 'req' },
  { id: 4, label: 'mql_definition', section: 'required', badge: 'req' },
  { id: 5, label: 'launch_goals', section: 'optional', badge: 'opt' },
  { id: 6, label: 'prism_definition', section: 'optional', badge: 'opt' },
  { id: 7, label: 'Conclusão', section: 'done' },
];

export const SECTION_LABELS: Record<StepMeta['section'], string> = {
  setup: 'Configuração',
  required: 'Obrigatórias',
  optional: 'Opcionais',
  done: 'Finalização',
};
