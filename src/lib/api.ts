import type { TableName } from '@/types/wizard';

export interface WebhookResult {
  ok: boolean;
  status?: number;
  error?: string;
  message?: string;
}

export async function postWebhook(table: TableName, payload: unknown): Promise<WebhookResult> {
  try {
    const res = await fetch(`/api/webhook/${table}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as WebhookResult;
    return data;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    return { ok: false, error: 'network', message };
  }
}
