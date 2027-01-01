import React, { useState } from 'react';

export type OrderByTab = 'tie_break_bug' | 'priority_queue' | 'fix_keyset';

interface NonDeterministicOrderByDiagramProps {
  initialTab?: OrderByTab;
}

export default function NonDeterministicOrderByDiagram({
  initialTab = 'tie_break_bug',
}: NonDeterministicOrderByDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<OrderByTab>(initialTab);
  const [pageView, setPageView] = useState<'page1' | 'page2'>('page2');

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .orderby-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18" />
          <path d="M7 12h10" />
          <path d="M10 18h4" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          Non-Deterministic ORDER BY: Why Page 2 Duplicates &amp; Drops Rows Without a Unique Tie-Breaker
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'tie_break_bug', label: '1. Page Boundary Swap Bug', color: '#f87171' },
            { id: 'priority_queue', label: '2. Heap Size 20 vs 40 Sort', color: '#fbbf24' },
            { id: 'fix_keyset', label: '3. Tie-Breaker + Keyset Fix', color: '#34d399' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as OrderByTab)}
              style={{
                flex: 1,
                minWidth: '160px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '12px',
                background: activeTab === t.id ? `${t.color}22` : 'rgba(255,255,255,0.04)',
                color: activeTab === t.id ? t.color : '#94a3b8',
                boxShadow: activeTab === t.id ? `0 0 0 1.5px ${t.color}66` : '0 0 0 1px rgba(255,255,255,0.08)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'tie_break_bug' && (
          <div className="orderby-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button
                  onClick={() => setPageView('page1')}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    border: pageView === 'page1' ? '1.5px solid #38bdf8' : '1px solid rgba(148,163,184,0.2)',
                    background: pageView === 'page1' ? 'rgba(56,189,248,0.18)' : '#0f172a',
                    color: pageView === 'page1' ? '#38bdf8' : '#94a3b8',
                  }}
                >
                  Request 1: OFFSET 0 (Page 1)
                </button>
                <button
                  onClick={() => setPageView('page2')}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    border: pageView === 'page2' ? '1.5px solid #f87171' : '1px solid rgba(148,163,184,0.2)',
                    background: pageView === 'page2' ? 'rgba(248,113,113,0.18)' : '#0f172a',
                    color: pageView === 'page2' ? '#f87171' : '#94a3b8',
                  }}
                >
                  Request 2: OFFSET 20 (Page 2)
                </button>
              </div>
              <svg viewBox="0 0 520 200" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="ob-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                  <marker id="ob-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                </defs>
                <text x="16" y="20" fill="#94a3b8" fontSize="10.5" fontWeight="700">
                  50 tied orders (id 951..1000) sharing exact same created_at second
                </text>

                <rect x="16" y="34" width="225" height="120" rx="8" fill="#0f172a" stroke={pageView === 'page1' ? '#38bdf8' : 'rgba(148,163,184,0.25)'} strokeWidth={pageView === 'page1' ? 2 : 1} />
                <text x="128" y="54" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Positions 1..20 (Page 1)</text>
                <rect x="30" y="68" width="197" height="28" rx="4" fill={pageView === 'page1' ? 'rgba(56,189,248,0.2)' : 'rgba(248,113,113,0.16)'} stroke={pageView === 'page1' ? '#38bdf8' : '#f87171'} />
                <text x="128" y="86" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">
                  {pageView === 'page1' ? 'pos 19: Order 966 [RETURNED]' : 'pos 19: Order 999 [SKIPPED!]'}
                </text>
                <rect x="30" y="106" width="197" height="28" rx="4" fill="#1e293b" stroke="rgba(148,163,184,0.25)" />
                <text x="128" y="124" fill="#94a3b8" fontSize="10" textAnchor="middle">pos 20: Order 958</text>

                <line x1="260" y1="28" x2="260" y2="165" stroke="#fbbf24" strokeDasharray="5 4" strokeWidth="1.5" />
                <text x="260" y="182" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">Page Boundary (OFFSET 20)</text>

                <rect x="279" y="34" width="225" height="120" rx="8" fill="#0f172a" stroke={pageView === 'page2' ? '#f87171' : 'rgba(148,163,184,0.25)'} strokeWidth={pageView === 'page2' ? 2 : 1} />
                <text x="391" y="54" fill={pageView === 'page2' ? '#f87171' : '#94a3b8'} fontSize="11" fontWeight="700" textAnchor="middle">Positions 21..40 (Page 2)</text>
                <rect x="293" y="68" width="197" height="28" rx="4" fill={pageView === 'page2' ? 'rgba(248,113,113,0.24)' : '#1e293b'} stroke={pageView === 'page2' ? '#f87171' : 'rgba(148,163,184,0.25)'} />
                <text x="391" y="86" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">
                  {pageView === 'page1' ? 'pos 21: Order 999 [WAITING]' : 'pos 21: Order 966 [DUPLICATED!]'}
                </text>
                <rect x="293" y="106" width="197" height="28" rx="4" fill="#1e293b" stroke="rgba(148,163,184,0.25)" />
                <text x="391" y="124" fill="#94a3b8" fontSize="10" textAnchor="middle">pos 22..40: 19 more rows</text>

                {pageView === 'page2' && (
                  <>
                    <path d="M 230 78 C 250 56, 270 56, 288 78" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ob-red)" />
                    <path d="M 288 88 C 270 112, 250 112, 230 88" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ob-amber)" />
                  </>
                )}
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#f87171', fontWeight: 700, marginBottom: '6px' }}>1,000-Order Repro (MySQL 8.0.41)</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0' }}>
                <li>Every page returns <strong>20 rows</strong> with HTTP 200 and zero errors.</li>
                <li>Page 2 duplicates <strong>9 orders</strong> from Page 1; Order <code style={{ color: '#fbbf24' }}>966</code> appears on <strong>all 3 pages</strong>!</li>
                <li><strong>16 of 50</strong> newest orders (including Order <code style={{ color: '#f87171' }}>999</code>) vanish completely.</li>
                <li>Searching by <code style={{ color: '#38bdf8' }}>WHERE id = 999</code> succeeds because 1 row has no tie to swap.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'priority_queue' && (
          <div className="orderby-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 460 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="pq-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                </defs>
                <rect x="14" y="62" width="110" height="62" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="69" y="88" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Table Scan</text>
                <text x="69" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">1,000 orders</text>

                <path d="M 130 82 L 180 48" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pq-y)" />
                <path d="M 130 104 L 180 136" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pq-y)" />

                <rect x="192" y="20" width="252" height="58" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="318" y="42" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">Page 1: LIMIT 20 OFFSET 0</text>
                <text x="318" y="60" fill="#e2e8f0" fontSize="10" textAnchor="middle">Priority-Queue Heap Size = 20 -&gt; Permutation A</text>

                <rect x="192" y="108" width="252" height="58" rx="6" fill="#2a1a1f" stroke="#f87171" strokeWidth="1.5" />
                <text x="318" y="130" fill="#f87171" fontSize="10.5" fontWeight="700" textAnchor="middle">Page 2: LIMIT 20 OFFSET 20</text>
                <text x="318" y="148" fill="#e2e8f0" fontSize="10" textAnchor="middle">Priority-Queue Heap Size = 40 -&gt; Permutation B</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#fbbf24', fontWeight: 700, marginBottom: '6px' }}>Why Adding a Filter Exposes It</div>
              <p style={{ color: '#e2e8f0', margin: '0 0 8px 0' }}>
                A single-shop query (<code style={{ color: '#38bdf8' }}>shop_id = 7</code>) walks <code style={{ color: '#34d399' }}>idx(shop_id, created_at)</code> directly (0 dropped rows).
              </p>
              <p style={{ color: '#94a3b8', margin: 0 }}>
                Switching to <code style={{ color: '#f87171' }}>IN (7, 8, 9)</code>, sorting by <code style={{ color: '#f87171' }}>updated_at</code>, or deep <code style={{ color: '#f87171' }}>OFFSET 9000</code> forces a Filesort / Priority Queue — instantly dropping <strong>45 to 483 orders</strong> across 50 pages! On PostgreSQL, even a concurrent <code style={{ color: '#e2e8f0' }}>UPDATE</code> moves <code style={{ color: '#e2e8f0' }}>ctid</code> and breaks index tie order.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'fix_keyset' && (
          <div className="orderby-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 460 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="ks-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>
                <rect x="14" y="28" width="175" height="58" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
                <text x="101" y="50" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">ORDER BY</text>
                <text x="101" y="68" fill="#e2e8f0" fontSize="10" textAnchor="middle">created_at DESC, id DESC</text>

                <path d="M 195 57 L 258 57" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ks-g)" />

                <rect x="270" y="28" width="174" height="58" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
                <text x="357" y="50" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">Total Order Locked</text>
                <text x="357" y="68" fill="#a7f3d0" fontSize="10" textAnchor="middle">0 duplicates | 0 missing</text>

                <rect x="14" y="112" width="430" height="56" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="229" y="135" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">Batch / Sync Jobs: Keyset Cursor Eliminates Offset Drift</text>
                <text x="229" y="153" fill="#e2e8f0" fontSize="10" textAnchor="middle">WHERE (created_at, id) &lt; (:last_ts, :last_id) ORDER BY created_at DESC, id DESC</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '6px' }}>MySQL vs PG Index Cost (1M rows)</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0' }}>
                <li><strong>MySQL InnoDB:</strong> Secondary index already appends PK <code style={{ color: '#38bdf8' }}>id</code> -&gt; 0.22 ms to <strong>0.25 ms</strong> (free!).</li>
                <li><strong>Direction mismatch trap:</strong> <code style={{ color: '#f87171' }}>updated_at DESC, id ASC</code> scans 49,935 rows -&gt; <strong>119 ms</strong> (476x slower!).</li>
                <li><strong>PostgreSQL:</strong> Needs explicit <code style={{ color: '#34d399' }}>(shop_id, updated_at, id)</code> to avoid Incremental Sort (0.68 ms -&gt; <strong>0.05 ms</strong>).</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
