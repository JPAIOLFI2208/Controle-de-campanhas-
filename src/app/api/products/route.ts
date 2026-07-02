import { NextRequest, NextResponse } from 'next/server';
import { ALLOWED_EMAIL_DOMAIN, auth } from '@/auth/auth';

interface RawProductRow {
  field_product_code?: string | null;
  field_product_name?: string | null;
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || !session.user.email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const slug = request.nextUrl.searchParams.get('slug');
  if (!slug) {
    return NextResponse.json({ ok: false, error: 'missing_slug' }, { status: 400 });
  }

  const url = process.env.N8N_WEBHOOK_PRODUCTS_CATALOG;
  if (!url) {
    // Webhook ainda não existe no n8n — degrada graciosamente para "sem sugestões"
    // em vez de quebrar o wizard, já que este recurso é um complemento opcional.
    return NextResponse.json({ ok: true, products: [] });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ slug }),
    });
    if (!res.ok) {
      return NextResponse.json({ ok: true, products: [] });
    }
    const rows = (await res.json()) as RawProductRow[];
    const seen = new Set<string>();
    const products = rows
      .map((r) => ({ code: r.field_product_code?.trim() ?? '', name: r.field_product_name?.trim() ?? '' }))
      .filter((p) => p.name && !seen.has(p.name) && seen.add(p.name));
    return NextResponse.json({ ok: true, products });
  } catch {
    return NextResponse.json({ ok: true, products: [] });
  }
}
