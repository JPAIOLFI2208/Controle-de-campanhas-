import type { TableName } from '@/types/wizard';

/** Mapa table -> URL do webhook n8n. Server-only: lido de env vars, nunca exposto ao client. */
export const WEBHOOK_URLS: Record<TableName, string | undefined> = {
  wtl_campaign_definition: process.env.N8N_WEBHOOK_WTL_CAMPAIGN_DEFINITION,
  wtl_idforms: process.env.N8N_WEBHOOK_WTL_IDFORMS,
  wtl_mql_definition: process.env.N8N_WEBHOOK_WTL_MQL_DEFINITION,
  wtl_launch_goals: process.env.N8N_WEBHOOK_WTL_LAUNCH_GOALS,
  wtl_prism_definition: process.env.N8N_WEBHOOK_WTL_PRISM_DEFINITION,
};

export const KNOWN_TABLES = new Set<TableName>([
  'wtl_campaign_definition',
  'wtl_idforms',
  'wtl_mql_definition',
  'wtl_launch_goals',
  'wtl_prism_definition',
]);

export function isTableName(value: string): value is TableName {
  return KNOWN_TABLES.has(value as TableName);
}
