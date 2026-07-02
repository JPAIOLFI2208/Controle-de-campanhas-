import { NextRequest, NextResponse } from 'next/server';
import { ALLOWED_EMAIL_DOMAIN, auth } from '@/auth/auth';

interface RawReconciliationData {
  missingProducts: {
    product_code: string;
    product_name: string;
    conversion: string;
    transaction_count: number;
  }[];
  missingOffers: {
    offer_code: string;
    offer_name: string;
    product_code: string;
    conversion: string;
    transaction_count: number;
  }[];
}

export async function GET(request: NextRequest) {
  // 1. Sessão + domínio — defesa em profundidade.
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || !session.user.email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  // 2. Valida o slug do cliente.
  const slug = request.nextUrl.searchParams.get('slug');
  if (!slug) {
    return NextResponse.json({ ok: false, error: 'missing_slug' }, { status: 400 });
  }

  const url = process.env.N8N_WEBHOOK_RECONCILIATION;
  if (!url) {
    // Webhook ainda não configurado — retorna mock data coerente para o cliente selecionado.
    const mockReconciliation: Record<string, RawReconciliationData> = {
      nutrology: {
        missingProducts: [
          {
            product_code: 'prod-nutro-99',
            product_name: 'Curso de Férias Nutrologia',
            conversion: 'lcto-nutro-jan26',
            transaction_count: 14,
          },
          {
            product_code: 'prod-nutro-88',
            product_name: 'Suplementação Esportiva Avançada',
            conversion: 'perp-nutro-mar26',
            transaction_count: 3,
          },
        ],
        missingOffers: [
          {
            offer_code: 'off-nutro-997',
            offer_name: 'Oferta Especial Nutrologia Master (Boleto)',
            product_code: 'prod-nutro-01',
            conversion: 'lcto-nutro-jan26',
            transaction_count: 37,
          },
          {
            offer_code: 'off-nutro-998',
            offer_name: 'Oferta Relâmpago Fórmula Mente',
            product_code: 'prod-nutro-02',
            conversion: 'perp-nutro-mar26',
            transaction_count: 18,
          },
        ],
      },
      vtsd: {
        missingProducts: [
          {
            product_code: 'prod-vtsd-99',
            product_name: 'Método VTSD Expresso',
            conversion: 'lcto-vtsd-jun26',
            transaction_count: 22,
          },
        ],
        missingOffers: [
          {
            offer_code: 'off-vtsd-888',
            offer_name: 'Oferta Black Friday VTSD Presencial',
            product_code: 'prod-vtsd-02',
            conversion: 'lcto-vtsd-jun26',
            transaction_count: 11,
          },
        ],
      },
    };

    const data = mockReconciliation[slug] || {
      missingProducts: [
        {
          product_code: 'prod-gen-99',
          product_name: 'Mentoria VIP Anual',
          conversion: 'lcto-ipp-jun26',
          transaction_count: 8,
        },
      ],
      missingOffers: [
        {
          offer_code: 'off-gen-999',
          offer_name: 'Oferta Lote 1 - Mentoria VIP',
          product_code: 'prod-gen-99',
          conversion: 'lcto-ipp-jun26',
          transaction_count: 8,
        },
      ],
    };

    return NextResponse.json({ ok: true, ...data });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ slug }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: 'n8n_error', status: res.status, message: 'Erro na requisição ao n8n.' },
        { status: 502 },
      );
    }

    const data = await res.json();
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    return NextResponse.json({ ok: false, error: 'network', message }, { status: 502 });
  }
}
