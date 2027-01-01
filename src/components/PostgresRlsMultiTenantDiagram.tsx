import React, { useState } from 'react';

export type RlsTab = 'rls_using_check' | 'pool_set_local' | 'mysql_guard';

interface PostgresRlsMultiTenantDiagramProps {
  initialTab?: RlsTab;
}

export default function PostgresRlsMultiTenantDiagram({
  initialTab = 'rls_using_check',
}: PostgresRlsMultiTenantDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<RlsTab>(initialTab);
  const [isLocal, setIsLocal] = useState<boolean>(true);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .rls-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          Multi-Tenant Data Isolation: PostgreSQL RLS (USING / WITH CHECK / SET LOCAL) &amp; MySQL Tenant Guard
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'rls_using_check', label: '1. USING vs WITH CHECK', color: '#2dd4bf' },
            { id: 'pool_set_local', label: '2. Pool Bleed: SET vs SET LOCAL', color: '#f87171' },
            { id: 'mysql_guard', label: '3. MySQL AST Tenant Guard', color: '#fbbf24' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as RlsTab)}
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

        {activeTab === 'rls_using_check' && (
          <div className="rls-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 490 210" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="rls-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2dd4bf" />
                  </marker>
                  <marker id="rls-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>
                <rect x="14" y="34" width="128" height="44" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="78" y="54" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">SELECT / DELETE</text>
                <text x="78" y="69" fill="#94a3b8" fontSize="10" textAnchor="middle">Existing rows</text>

                <rect x="14" y="96" width="128" height="44" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
                <text x="78" y="116" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">UPDATE</text>
                <text x="78" y="131" fill="#94a3b8" fontSize="10" textAnchor="middle">Read + New row</text>

                <rect x="14" y="154" width="128" height="44" rx="6" fill="#0f172a" stroke="#f87171" strokeWidth="1.5" />
                <text x="78" y="174" fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">INSERT</text>
                <text x="78" y="189" fill="#94a3b8" fontSize="10" textAnchor="middle">New row only</text>

                <rect x="190" y="34" width="128" height="90" rx="7" fill="#064e3b" stroke="#2dd4bf" strokeWidth="1.8" />
                <text x="254" y="66" fill="#2dd4bf" fontSize="11" fontWeight="700" textAnchor="middle">USING Clause</text>
                <text x="254" y="86" fill="#e2e8f0" fontSize="10" textAnchor="middle">Mismatch = hidden</text>
                <text x="254" y="102" fill="#a7f3d0" fontSize="10" fontWeight="700" textAnchor="middle">0 rows affected</text>

                <rect x="190" y="136" width="128" height="62" rx="7" fill="#2a1a1f" stroke="#f87171" strokeWidth="1.8" />
                <text x="254" y="160" fill="#f87171" fontSize="11" fontWeight="700" textAnchor="middle">WITH CHECK</text>
                <text x="254" y="178" fill="#e2e8f0" fontSize="10" textAnchor="middle">Mismatch = ERROR!</text>

                <rect x="358" y="54" width="118" height="114" rx="7" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
                <text x="417" y="84" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">Planner Index</text>
                <text x="417" y="104" fill="#e2e8f0" fontSize="10" textAnchor="middle">tenant_id B-Tree</text>
                <text x="417" y="122" fill="#a7f3d0" fontSize="10" textAnchor="middle">STABLE fn only</text>
                <text x="417" y="140" fill="#94a3b8" fontSize="10" textAnchor="middle">200,004 rows -&gt; 2K</text>

                <path d="M 146 56 L 178 56" stroke="#2dd4bf" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rls-t)" />
                <path d="M 146 112 L 178 96" stroke="#2dd4bf" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rls-t)" />
                <path d="M 146 124 L 178 150" stroke="#f87171" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rls-r)" />
                <path d="M 146 176 L 178 176" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rls-r)" />
                <path d="M 322 79 L 346 95" stroke="#2dd4bf" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rls-t)" />
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#2dd4bf', fontWeight: 700, marginBottom: '6px' }}>3 Silent RLS Bypass Traps</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0' }}>
                <li><strong>Table Owner:</strong> Bypasses RLS unless <code style={{ color: '#fbbf24' }}>FORCE ROW LEVEL SECURITY</code> is enabled!</li>
                <li><strong>Role Separation:</strong> Keep app role <code style={{ color: '#38bdf8' }}>crm_app</code> non-owner, non-superuser, <code style={{ color: '#34d399' }}>rolbypassrls = f</code>.</li>
                <li><strong>VOLATILE Function:</strong> Wrapping <code style={{ color: '#e2e8f0' }}>current_setting</code> in default PL/pgSQL forces <code style={{ color: '#f87171' }}>Seq Scan</code> across 200K rows — mark it <code style={{ color: '#34d399' }}>STABLE</code>!</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'pool_set_local' && (
          <div className="rls-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '56% 44%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button
                  onClick={() => setIsLocal(false)}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    border: !isLocal ? '1.5px solid #f87171' : '1px solid rgba(148,163,184,0.2)',
                    background: !isLocal ? 'rgba(248,113,113,0.18)' : '#0f172a',
                    color: !isLocal ? '#f87171' : '#94a3b8',
                  }}
                >
                  Session SET (is_local=false)
                </button>
                <button
                  onClick={() => setIsLocal(true)}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    border: isLocal ? '1.5px solid #34d399' : '1px solid rgba(148,163,184,0.2)',
                    background: isLocal ? 'rgba(52,211,153,0.18)' : '#0f172a',
                    color: isLocal ? '#34d399' : '#94a3b8',
                  }}
                >
                  set_config(..., true)
                </button>
              </div>
              <svg viewBox="0 0 470 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="pool-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={isLocal ? '#34d399' : '#f87171'} />
                  </marker>
                </defs>
                <rect x="14" y="24" width="124" height="58" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="76" y="48" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">Request 1 (T1)</text>
                <text x="76" y="66" fill="#94a3b8" fontSize="10" textAnchor="middle">COMMITs TX</text>

                <rect x="172" y="24" width="126" height="58" rx="6" fill="#1e293b" stroke={isLocal ? '#34d399' : '#f87171'} strokeWidth="1.8" />
                <text x="235" y="48" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">Pooled Conn #4</text>
                <text x="235" y="66" fill={isLocal ? '#34d399' : '#f87171'} fontSize="10" fontWeight="700" textAnchor="middle">
                  {isLocal ? 'app.tenant_id = ""' : 'app.tenant_id = "1"!'}
                </text>

                <rect x="332" y="24" width="124" height="58" rx="6" fill="#0f172a" stroke={isLocal ? '#34d399' : '#f87171'} strokeWidth="1.5" />
                <text x="394" y="48" fill="#e2e8f0" fontSize="10" fontWeight="700" textAnchor="middle">Request 2 (no set)</text>
                <text x="394" y="66" fill="#94a3b8" fontSize="10" textAnchor="middle">Reuses Conn #4</text>

                <path d="M 142 53 L 160 53" stroke={isLocal ? '#34d399' : '#f87171'} strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pool-arr)" />
                <path d="M 302 53 L 320 53" stroke={isLocal ? '#34d399' : '#f87171'} strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pool-arr)" />

                <rect x="75" y="112" width="320" height="56" rx="8" fill={isLocal ? '#064e3b' : '#2a1a1f'} stroke={isLocal ? '#34d399' : '#f87171'} strokeWidth="1.8" />
                <text x="235" y="136" fill={isLocal ? '#34d399' : '#f87171'} fontSize="11" fontWeight="700" textAnchor="middle">
                  {isLocal ? 'FAIL CLOSED: 0 rows returned!' : 'DATA LEAK: Tenant 1 rows returned!'}
                </text>
                <text x="235" y="155" fill="#e2e8f0" fontSize="10" textAnchor="middle">
                  {isLocal ? 'NULLIF("", "")::bigint -> NULL (safe!)' : 'PgBouncer transaction pooling leaks across apps!'}
                </text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#f87171', fontWeight: 700, marginBottom: '6px' }}>Why NULLIF Is Mandatory</div>
              <p style={{ color: '#e2e8f0', margin: '0 0 8px 0' }}>
                After <code style={{ color: '#38bdf8' }}>COMMIT</code>, PostgreSQL resets a previously set custom GUC to empty string <code style={{ color: '#fbbf24' }}>&apos;&apos;</code> — NOT <code style={{ color: '#e2e8f0' }}>NULL</code>.
              </p>
              <p style={{ color: '#94a3b8', margin: 0 }}>
                Without <code style={{ color: '#34d399' }}>NULLIF(..., &apos;&apos;)</code>, casting <code style={{ color: '#f87171' }}>&apos;&apos;::bigint</code> throws HTTP 500 on reused pool connections while returning 0 rows on fresh connections.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'mysql_guard' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 175" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="mg-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                <marker id="mg-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                <marker id="mg-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
              </defs>
              <rect x="14" y="54" width="142" height="62" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="85" y="80" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">GORM / Hibernate</text>
              <text x="85" y="98" fill="#94a3b8" fontSize="10" textAnchor="middle">+ @TenantId / Preload</text>

              <rect x="196" y="42" width="180" height="86" rx="8" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
              <text x="286" y="68" fill="#fbbf24" fontSize="10.8" fontWeight="700" textAnchor="middle">SQL AST Tenant Guard</text>
              <text x="286" y="88" fill="#e2e8f0" fontSize="10" textAnchor="middle">sqlhooks+TiDB / JSqlParser</text>
              <text x="286" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">Top-level AND per table alias</text>

              <rect x="424" y="20" width="144" height="54" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
              <text x="496" y="44" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">PASS -&gt; MySQL</text>
              <text x="496" y="60" fill="#a7f3d0" fontSize="10" textAnchor="middle">All tables filtered</text>

              <rect x="424" y="96" width="144" height="54" rx="7" fill="#2a1a1f" stroke="#f87171" strokeWidth="1.5" />
              <text x="496" y="120" fill="#f87171" fontSize="10.2" fontWeight="700" textAnchor="middle">BLOCK (or LogOnly)</text>
              <text x="496" y="136" fill="#e2e8f0" fontSize="10" textAnchor="middle">OR / LEFT JOIN / subquery</text>

              <rect x="598" y="20" width="128" height="54" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="662" y="44" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">information_schema</text>
              <text x="662" y="60" fill="#94a3b8" fontSize="10" textAnchor="middle">Auto-loads tenant tables</text>

              <path d="M 160 85 L 184 85" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mg-y)" />
              <path d="M 380 70 L 412 52" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mg-g)" />
              <path d="M 380 100 L 412 118" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mg-r)" />
              <path d="M 594 47 L 574 47" stroke="#34d399" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mg-g)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
