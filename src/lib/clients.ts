import type { ClientInfo } from '@/types/wizard';

/**
 * Clientes ativos (master admin_wtl_customers, is_active = true).
 * value enviado ao n8n é sempre o slug, nunca o nome de exibição
 * (corrige o bug do dropdown antigo, que enviava o nome como valor).
 */
export const CLIENTS: ClientInfo[] = [
  { name: 'Academia do Jejum', slug: 'acadjejum' },
  { name: 'Aloud Idiomas', slug: 'aloud' },
  { name: 'Astrologia Luz e Sombra', slug: 'luzesombra' },
  { name: 'Creative Punch', slug: 'creativepunch' },
  { name: 'Enxoval Inteligente', slug: 'enxovalinteligente' },
  { name: 'Escola do Ultrassom', slug: 'escolaultrassom' },
  { name: 'Estudei', slug: 'estudei' },
  { name: 'Gringo Academy', slug: 'gringoacademy' },
  { name: 'Indê Investimentos', slug: 'inde' },
  { name: 'Instituto B55', slug: 'base55' },
  { name: 'Instituto Singular', slug: 'singular' },
  { name: 'Lu Rech', slug: 'lurech' },
  { name: 'Meu Planner Financeiro', slug: 'planfinanceiro' },
  { name: 'Nutrology Academy', slug: 'nutrology' },
  { name: 'Ser Mais Criativo', slug: 'smc' },
  { name: 'Tay Trainning', slug: 'taytrainning' },
  { name: 'Venda Todo Santo Dia', slug: 'vtsd' },
];

export function getClientBySlug(slug: string): ClientInfo | undefined {
  return CLIENTS.find((c) => c.slug === slug);
}
