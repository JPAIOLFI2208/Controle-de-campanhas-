import { NextRequest, NextResponse } from 'next/server';
import { ALLOWED_EMAIL_DOMAIN, auth } from '@/auth/auth';
import { isTableName, WEBHOOK_URLS } from '@/lib/webhooks';

export async function POST(request: NextRequest, { params }: { params: Promise<{ table: string }> }) {
  // 1. Sessão + domínio — defesa em profundidade além do middleware.
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || !session.user.email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  // 2. Valida a tabela contra a allowlist conhecida.
  const { table } = await params;
  if (!isTableName(table)) {
    return NextResponse.json({ ok: false, error: 'unknown_table' }, { status: 400 });
  }

  // 3. Resolve a URL do webhook (env var).
  const url = WEBHOOK_URLS[table];
  if (!url) {
    return NextResponse.json(
      { ok: false, error: 'webhook_not_configured', message: 'Este webhook ainda não foi configurado no n8n.' },
      { status: 501 },
    );
  }

  // 4. Repassa o corpo para o n8n e relay do resultado.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    if (res.ok) {
      return NextResponse.json({ ok: true, status: res.status });
    }
    return NextResponse.json({ ok: false, error: 'n8n_error', status: res.status, message: text }, { status: 502 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    return NextResponse.json({ ok: false, error: 'network', message }, { status: 502 });
  }
}
