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
    // Webhook ainda não existe no n8n — retorna mock data para homologação e teste
    const mockProducts: Record<string, { code: string; name: string }[]> = {
      nutrology: [
        { code: 'prod-nutro-01', name: 'Curso de Nutrologia Master' },
        { code: 'prod-nutro-02', name: 'Fórmula da Mente Saudável' },
        { code: 'prod-nutro-03', name: 'Workshop de Emagrecimento Científico' },
        { code: 'prod-nutro-04', name: 'Mentoria Black Nutrology' },
        { code: 'prod-nutro-05', name: 'Nutrology Pocket Guide' },
      ],
      vtsd: [
        { code: 'prod-vtsd-01', name: 'Venda Todo Santo Dia - Curso' },
        { code: 'prod-vtsd-02', name: 'Imersão VTSD Presencial' },
        { code: 'prod-vtsd-03', name: 'Comunidade VTSD Black' },
        { code: 'prod-vtsd-04', name: 'Mentoria Escala 10x' },
      ],
      planfinanceiro: [
        { code: 'prod-plan-01', name: 'Meu Planner Financeiro 2026' },
        { code: 'prod-plan-02', name: 'Curso Dominando Suas Finanças' },
        { code: 'prod-plan-03', name: 'Planilha de Gastos Automática' },
      ],
    };
    const products = mockProducts[slug] || [
      { code: 'prod-gen-01', name: 'Curso Geral de Marketing Digital' },
      { code: 'prod-gen-02', name: 'Comunidade Witly VIP' },
      { code: 'prod-gen-03', name: 'Mentoria Business Elite' },
      { code: 'prod-gen-04', name: 'Ebook: O Guia do Lançamento' },
    ];
    return NextResponse.json({ ok: true, products });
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
