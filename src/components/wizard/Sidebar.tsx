'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { STEPS, SECTION_LABELS } from '@/lib/steps';
import { useWizardStore } from '@/store/wizardStore';
import type { StepKey } from '@/types/wizard';

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function Sidebar() {
  const currentStep = useWizardStore((s) => s.currentStep);
  const stepStatus = useWizardStore((s) => s.stepStatus);
  const goStep = useWizardStore((s) => s.goStep);
  const pathname = usePathname();

  const isPlanilha = pathname === '/wizard/planilha-ofertas-produtos';

  function handleNav(id: StepKey) {
    const status = stepStatus[id];
    if (status === 'done' || status === 'skipped' || id === currentStep) goStep(id);
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <svg viewBox="0 0 374 143" xmlns="http://www.w3.org/2000/svg" aria-label="Witly">
          <path fill="#FFF" d="M227.106 86.2504C226.639 85.7832 226.008 85.468 225.384 85.6256 224.759 85.6256 224.286 85.9408 223.819 86.408 220.689 90.6353 217.087 92.6729 212.387 92.6729 206.595 92.6729 203.617 88.6032 203.617 80.7736L203.617 59.0069C203.617 57.7573 203.831 59.0463 203.831 51.0928L230.551 51.0196C231.8 51.0196 232.74 50.0796 232.74 48.83L232.74 31.1386C232.74 30.041 231.8 29.101 230.551 29.101L203.623 29.101 203.623 13.4472C203.623 12.6648 203.155 12.04 202.525 11.5672 201.9 11.252 201.118 11.252 200.487 11.5672L177.629 23.3089C177.004 23.7761 176.531 24.4066 176.531 25.3466L176.531 52.9053C176.531 54.0029 176.531 50.2428 176.531 83.2784 176.531 104.572 189.838 118.819 211.447 118.819 223.661 118.819 234.778 113.809 243.233 104.882 244.015 104.099 244.015 102.692 243.233 101.904L227.106 86.2448Z" />
          <path fill="#FFF" d="M277.523 12.192 254.817 0.2927C254.034-.0225 253.252-.0225 252.627.4503 252.002.7655 251.687 1.3903 251.687 2.1727L251.687 115.532C251.687 116.629 252.627 117.569 253.725 117.569L276.583 117.569C277.681 117.569 278.621 116.629 278.621 115.532L278.621 14.072C278.621 13.132 278.154 12.5072 277.523 12.192Z" />
          <path fill="#FFF" d="M357.216 74.1991 373.658 32.0786C373.973 31.4538 373.816 30.6714 373.5 30.041 373.033 29.5738 372.403 29.101 371.778 29.101L351.582 29.101C350.799 29.101 350.017 29.7258 349.702 30.5082L335.455 67.1462C334.988 68.4014 336.677 63.4762 333.299 73.6081L316.199 30.5082C315.884 29.7258 314.944 29.101 314.161 29.101L289.423 29.101C288.798 29.101 288.173 29.5682 287.7 30.041 287.385 30.6658 287.233 31.4482 287.543 32.0786L318.389 110.837 307.114 139.961C306.799 140.743 306.956 141.368 307.272 141.998 307.739 142.623 308.369 142.938 309.152 142.938L328.723 142.938C329.663 142.938 330.445 142.471 330.761 141.531L349.234 94.5585" />
          <path fill="#FFF" d="M128.782 29.6076C128.467 28.9828 127.842 28.6676 127.059 28.6676L107.33 28.6676C106.548 28.6676 105.766 29.2924 105.45 30.0748L90.5733 70.4728 75.6964 30.0748C75.3811 29.2924 74.5987 28.6676 73.6587 28.6676L59.4122 28.6676C58.4722 28.6676 57.6898 29.2924 57.3746 30.0748L45.0868 64.7314 45.16 64.7708 43.0605 70.4728 28.3524 30.0748C28.0372 29.2924 27.2547 28.6676 26.3147 28.6676L2.04889 28.6676C1.42409 28.6676 .793664 28.9828 .326472 29.6076 .0112576 30.2324-.14072 30.8628.168865 31.4876L31.0148 115.723C31.33 116.505 32.1124 117.13 33.0524 117.13L48.7118 117.13C49.6518 117.13 50.4342 116.505 50.7494 115.723L62.1816 84.5618 65.0129 76.5801 78.5333 115.723C78.8485 116.505 79.6309 117.13 80.4133 117.13L96.0727 117.13C97.0127 117.13 97.7951 116.505 98.1103 115.723L129.097 31.4876C129.255 30.8628 129.255 30.238 128.782 29.6076Z" />
          <path fill="#FFF" d="M163.692 48.5823 149.597 41.3775C143.034 38.276 150.351 41.6533 137.968 36.0244L137.855 116.224C137.855 117.321 138.795 118.261 140.045 118.261L162.746 118.261C163.844 118.261 164.784 117.321 164.784 116.224L164.784 50.4624C164.784 49.68 164.316 49.0552 163.686 48.5823Z" />
          <path fill="#FFF" d="M167.806 16.605C167.806 25.7757 160.372 33.21 151.201 33.21 142.031 33.21 134.596 25.7757 134.596 16.605 134.596 7.43432 142.031 0 151.201 0 160.372 0 167.806 7.43432 167.806 16.605Z" />
        </svg>
      </div>

      <div className="sidebar-nav-tabs" style={{ display: 'flex', gap: '4px', padding: '10px 14px', borderBottom: '1px solid var(--s-div)' }}>
        <Link
          href="/wizard"
          className={`nav-tab ${!isPlanilha ? 'active' : ''}`}
          style={{
            flex: 1,
            textAlign: 'center',
            padding: '8px 10px',
            fontSize: '12px',
            fontWeight: 600,
            borderRadius: 'var(--r-xs)',
            color: !isPlanilha ? '#fff' : 'rgba(255,255,255,0.4)',
            background: !isPlanilha ? 'var(--brand)' : 'transparent',
            textDecoration: 'none',
            transition: 'all 0.15s',
          }}
        >
          Campanhas
        </Link>
        <Link
          href="/wizard/planilha-ofertas-produtos"
          className={`nav-tab ${isPlanilha ? 'active' : ''}`}
          style={{
            flex: 1,
            textAlign: 'center',
            padding: '8px 10px',
            fontSize: '12px',
            fontWeight: 600,
            borderRadius: 'var(--r-xs)',
            color: isPlanilha ? '#fff' : 'rgba(255,255,255,0.4)',
            background: isPlanilha ? 'var(--brand)' : 'transparent',
            textDecoration: 'none',
            transition: 'all 0.15s',
          }}
        >
          Ofertas/Produtos
        </Link>
      </div>

      {isPlanilha ? (
        <div style={{ padding: '20px 18px', color: 'rgba(255,255,255,0.6)', fontSize: '13px', lineHeight: '1.6' }}>
          <p style={{ marginBottom: '14px' }}>
            Esta ferramenta analisa a tabela de transações brutas de vendas e a compara com o cadastro oficial de produtos e ofertas (importado do Google Sheets via Fivetran).
          </p>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: 'var(--r-sm)', border: '1px solid var(--s-div)' }}>
            <span style={{ color: '#fff', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Objetivo:</span>
            Identificar transações com códigos desconhecidos para que o time de projetos possa catalogá-los na planilha correspondente.
          </div>
        </div>
      ) : (
        <nav className="sidebar-steps">
          {STEPS.map((step, index) => {
            const status = stepStatus[step.id];
            const prevSection = index > 0 ? STEPS[index - 1].section : null;
            const showLabel = step.section !== prevSection;
            const showSeparator = showLabel && index > 0;

            return (
              <div key={step.id}>
                {showSeparator && <div className="step-sep" />}
                {showLabel && <div className="step-section-label">{SECTION_LABELS[step.section]}</div>}
                <div
                  className={`step-item${status === 'current' ? ' is-current' : ''}${status === 'pending' && step.id > currentStep ? ' is-disabled' : ''}`}
                  onClick={() => handleNav(step.id)}
                >
                  <div className={`step-dot ${status}`}>
                    {status === 'done' ? <CheckIcon /> : status === 'skipped' ? '—' : step.id + 1}
                  </div>
                  <div className="step-label">
                    <div className="step-name">{step.label}</div>
                  </div>
                  {step.badge && status === 'pending' && (
                    <span className={`step-badge ${step.badge}`}>{step.badge === 'req' ? 'Req' : 'Opt'}</span>
                  )}
                  {status === 'done' && <span className="step-badge done-badge">✓</span>}
                  {status === 'skipped' && <span className="step-badge skip-badge">pulado</span>}
                </div>
              </div>
            );
          })}
        </nav>
      )}
    </aside>
  );
}
