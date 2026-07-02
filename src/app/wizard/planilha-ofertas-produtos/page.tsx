'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/wizard/Sidebar';
import { CLIENTS } from '@/lib/clients';
import { toast } from 'sonner';

interface ProductReconciliation {
  product_code: string;
  product_name: string;
  conversion: string;
  transaction_count: number;
}

interface OfferReconciliation {
  offer_code: string;
  offer_name: string;
  product_code: string;
  conversion: string;
  transaction_count: number;
}

export default function PlanilhaOfertasProdutosPage() {
  const [selectedSlug, setSelectedSlug] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    missingProducts: ProductReconciliation[];
    missingOffers: OfferReconciliation[];
  } | null>(null);

  useEffect(() => {
    if (!selectedSlug) return;
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/reconciliation?slug=${encodeURIComponent(selectedSlug)}`);
        if (!res.ok) {
          throw new Error('Falha ao carregar os dados de conferência.');
        }
        const json = await res.json();
        if (cancelled) return;
        if (json.ok) {
          setData({
            missingProducts: json.missingProducts || [],
            missingOffers: json.missingOffers || [],
          });
        } else {
          toast.error('Erro na resposta', { description: json.error || 'Erro desconhecido' });
        }
      } catch (err) {
        if (!cancelled) {
          toast.error('Erro de rede', {
            description: err instanceof Error ? err.message : 'Não foi possível conectar ao servidor.',
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const clientName = CLIENTS.find((c) => c.slug === selectedSlug)?.name || '';

  return (
    <>
      <Sidebar />
      <main className="main">
        <div className="step-page is-active">
          {/* Header */}
          <div className="step-header" style={{ marginBottom: 28 }}>
            <div className="step-breadcrumb">Ferramentas / Planilha de Ofertas/Produtos</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
              <h1 className="step-title" style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--ink)' }}>
                Planilha de Ofertas/Produtos
              </h1>
              <span
                className="step-badge"
                style={{
                  background: 'var(--auto-bg)',
                  color: 'var(--brand)',
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 12,
                  fontWeight: 700,
                }}
              >
                Auditoria
              </span>
            </div>
            <p className="step-desc" style={{ marginTop: 6, color: 'var(--ink-3)', fontSize: 13.5 }}>
              Compara em tempo real as vendas brutas registradas em <code>wtl_transactions</code> contra o catálogo oficial de ofertas <code>wtl_offer_products</code> do Google Sheets (Fivetran).
            </p>
          </div>

          {/* Selecionar Cliente */}
          <div className="form-block">
            <div className="block-header" style={{ marginBottom: 18 }}>
              <div className="block-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <div className="block-title">Selecionar Cliente para Auditoria</div>
                <div className="block-subtitle">Os dados das transações do cliente serão carregados para comparação</div>
              </div>
            </div>
            <div className="field">
              <label className="f-label" htmlFor="reconcile_client">
                Cliente <span className="req-dot" />
              </label>
              <select
                className="f-select"
                id="reconcile_client"
                style={{ height: 48, fontSize: 14, fontWeight: 600 }}
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
              >
                <option value="">Selecionar cliente...</option>
                {CLIENTS.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Resultados */}
          {loading && (
            <div className="form-block" style={{ textAlign: 'center', padding: '60px 30px' }}>
              <div className="spinner" style={{ margin: '0 auto 16px', width: 32, height: 32, borderWidth: 3 }} />
              <p style={{ color: 'var(--ink-3)', fontSize: 14, fontWeight: 500 }}>Carregando dados das transações e comparando...</p>
            </div>
          )}

          {!loading && selectedSlug && data && (
            <>
              {data.missingProducts.length === 0 && data.missingOffers.length === 0 ? (
                /* Caso de Sucesso */
                <div
                  className="form-block"
                  style={{
                    textAlign: 'center',
                    padding: '48px 30px',
                    borderColor: 'var(--ok-border)',
                    background: 'var(--ok-bg)',
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      background: 'rgba(21,128,61,0.1)',
                      color: 'var(--ok)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px',
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h3 style={{ color: 'var(--ok)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                    Tudo em Ordem!
                  </h3>
                  <p style={{ color: '#2B5738', fontSize: 13.5, maxWidth: 540, margin: '0 auto', lineHeight: 1.6 }}>
                    Não foram encontradas divergências nas transações de <strong>{clientName}</strong>. Todos os produtos e ofertas recebidos nas transações correspondem corretamente ao catálogo catalogado via Google Sheets.
                  </p>
                </div>
              ) : (
                /* Divergências Encontradas */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {/* Alerta */}
                  <div
                    style={{
                      padding: '16px 20px',
                      background: 'var(--warn-bg)',
                      border: '1px solid var(--warn-border)',
                      borderRadius: 'var(--r)',
                      color: '#92400E',
                      fontSize: 13,
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0, marginTop: 1 }}>
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                    <div>
                      <span style={{ fontWeight: 700 }}>Divergências encontradas:</span> Foram identificados códigos de produtos ou ofertas presentes nas transações de compras dos clientes que não constam no cadastro oficial. O time de projetos precisa registrá-los na planilha correspondente.
                    </div>
                  </div>

                  {/* Tabela de Produtos Faltantes */}
                  <div className="form-block">
                    <div className="block-header" style={{ marginBottom: 18 }}>
                      <div
                        className="block-icon"
                        style={{
                          background: data.missingProducts.length > 0 ? 'var(--err-bg)' : 'var(--ok-bg)',
                          color: data.missingProducts.length > 0 ? 'var(--err)' : 'var(--ok)',
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                          <line x1="12" y1="22.08" x2="12" y2="12" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="block-title">Produtos Faltantes</span>
                          <span
                            style={{
                              background: data.missingProducts.length > 0 ? 'var(--err)' : 'var(--ok)',
                              color: '#fff',
                              fontSize: 10.5,
                              padding: '2px 8px',
                              borderRadius: 10,
                              fontWeight: 700,
                            }}
                          >
                            {data.missingProducts.length} pendências
                          </span>
                        </div>
                        <div className="block-subtitle">Produtos presentes nas transações, mas ausentes no Google Sheets</div>
                      </div>
                    </div>

                    {data.missingProducts.length === 0 ? (
                      <p style={{ color: 'var(--ink-3)', fontSize: 13, padding: '10px 0' }}>Nenhum produto faltante.</p>
                    ) : (
                      <div style={{ overflowX: 'auto', marginTop: 12 }}>
                        <table className="reconcile-table">
                          <thead>
                            <tr>
                              <th>Código do Produto</th>
                              <th>Nome do Produto (Transação)</th>
                              <th>Campanha (Conversion)</th>
                              <th style={{ textAlign: 'right' }}>Qtd. Transações</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.missingProducts.map((p, idx) => (
                              <tr key={idx}>
                                <td className="code-td">{p.product_code}</td>
                                <td>{p.product_name}</td>
                                <td className="code-td">{p.conversion || '—'}</td>
                                <td style={{ textAlign: 'right', fontWeight: 600 }}>{p.transaction_count}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Tabela de Ofertas Faltantes */}
                  <div className="form-block">
                    <div className="block-header" style={{ marginBottom: 18 }}>
                      <div
                        className="block-icon"
                        style={{
                          background: data.missingOffers.length > 0 ? 'var(--err-bg)' : 'var(--ok-bg)',
                          color: data.missingOffers.length > 0 ? 'var(--err)' : 'var(--ok)',
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="block-title">Ofertas Faltantes</span>
                          <span
                            style={{
                              background: data.missingOffers.length > 0 ? 'var(--err)' : 'var(--ok)',
                              color: '#fff',
                              fontSize: 10.5,
                              padding: '2px 8px',
                              borderRadius: 10,
                              fontWeight: 700,
                            }}
                          >
                            {data.missingOffers.length} pendências
                          </span>
                        </div>
                        <div className="block-subtitle">Códigos de oferta presentes nas transações, mas ausentes no Google Sheets</div>
                      </div>
                    </div>

                    {data.missingOffers.length === 0 ? (
                      <p style={{ color: 'var(--ink-3)', fontSize: 13, padding: '10px 0' }}>Nenhuma oferta faltante.</p>
                    ) : (
                      <div style={{ overflowX: 'auto', marginTop: 12 }}>
                        <table className="reconcile-table">
                          <thead>
                            <tr>
                              <th>Código da Oferta</th>
                              <th>Descrição da Oferta (Transação)</th>
                              <th>Código do Produto</th>
                              <th>Campanha (Conversion)</th>
                              <th style={{ textAlign: 'right' }}>Qtd. Transações</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.missingOffers.map((o, idx) => (
                              <tr key={idx}>
                                <td className="code-td">{o.offer_code}</td>
                                <td>{o.offer_name}</td>
                                <td className="code-td">{o.product_code || '—'}</td>
                                <td className="code-td">{o.conversion || '—'}</td>
                                <td style={{ textAlign: 'right', fontWeight: 600 }}>{o.transaction_count}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
