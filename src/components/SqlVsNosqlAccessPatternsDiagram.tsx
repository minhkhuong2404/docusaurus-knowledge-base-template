import React, { useState } from 'react';

export type SqlNosqlTab = 'five_families' | 'scaling_ladder' | 'eav_cdc_polyglot';

interface SqlVsNosqlAccessPatternsDiagramProps {
  initialTab?: SqlNosqlTab;
}

export default function SqlVsNosqlAccessPatternsDiagram({
  initialTab = 'five_families',
}: SqlVsNosqlAccessPatternsDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<SqlNosqlTab>(initialTab);
  const [selectedFamily, setSelectedFamily] = useState<'kv' | 'doc' | 'wide' | 'graph' | 'search'>('wide');

  const families: Record<
    'kv' | 'doc' | 'wide' | 'graph' | 'search',
    { name: string; color: string; examples: string; access: string; tradeOff: string }
  > = {
    kv: {
      name: 'Key-Value',
      color: '#38bdf8',
      examples: 'Redis, DynamoDB',
      access: 'Exact point lookup by primary key (O(1), single-digit ms).',
      tradeOff: 'Cannot filter inside opaque values without secondary indexes.',
    },
    doc: {
      name: 'Document',
      color: '#34d399',
      examples: 'MongoDB',
      access: 'Whole-aggregate read/write by _id; wildcard index attributes.$**.',
      tradeOff: 'Cross-partition $lookup and multi-doc 2PC transactions add RTT & locks.',
    },
    wide: {
      name: 'Wide-Column',
      color: '#a78bfa',
      examples: 'Cassandra, ScyllaDB, HBase',
      access: 'Sequential LSM writes + partition key + clustering time range (Discord: 50M+ msgs/day).',
      tradeOff: 'Queries must be locked down on Day 1; new access shapes require denormalized duplicate tables.',
    },
    graph: {
      name: 'Graph',
      color: '#f472b6',
      examples: 'Neo4j',
      access: 'Direct pointer hops (3 hops at 200 friends = 8M paths SQL CTE struggles to join).',
      tradeOff: 'Poor fit for large batch aggregations or wide analytical scans.',
    },
    search: {
      name: 'Search Engine',
      color: '#fbbf24',
      examples: 'OpenSearch, Elasticsearch',
      access: 'Inverted index full-text search & multi-facet filtering.',
      tradeOff: 'Derived read model only — no ACID transactions; sync from SQL via CDC.',
    },
  };

  const activeFam = families[selectedFamily];

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .sqlnosql-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          SQL vs NoSQL by Access Pattern: 5 Families, 8-Rung Scaling Ladder &amp; CDC Polyglot Persistence
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'five_families', label: '1. Five NoSQL Families', color: '#a78bfa' },
            { id: 'scaling_ladder', label: '2. 8-Rung Scaling Ladder', color: '#38bdf8' },
            { id: 'eav_cdc_polyglot', label: '3. EAV MySQL -&gt; CDC -&gt; Mongo', color: '#34d399' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as SqlNosqlTab)}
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
              {t.label.replace('&gt;', '>')}
            </button>
          ))}
        </div>

        {activeTab === 'five_families' && (
          <div className="sqlnosql-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
                {(['kv', 'doc', 'wide', 'graph', 'search'] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() => setSelectedFamily(k)}
                    style={{
                      padding: '5px 9px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                      border: selectedFamily === k ? `1.5px solid ${families[k].color}` : '1px solid rgba(148,163,184,0.2)',
                      background: selectedFamily === k ? `${families[k].color}22` : '#0f172a',
                      color: selectedFamily === k ? families[k].color : '#94a3b8',
                    }}
                  >
                    {families[k].name}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 460 185" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="sn-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={activeFam.color} />
                  </marker>
                </defs>
                <rect x="14" y="64" width="110" height="58" rx="6" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
                <text x="69" y="88" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">Access Shape</text>
                <text x="69" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">Workload First</text>

                <path d="M 130 93 L 178 93" stroke={activeFam.color} strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#sn-arr)" />

                <rect x="190" y="34" width="254" height="118" rx="8" fill="#0f172a" stroke={activeFam.color} strokeWidth="2" />
                <text x="317" y="60" fill={activeFam.color} fontSize="13" fontWeight="700" textAnchor="middle">{activeFam.name} Store</text>
                <text x="317" y="82" fill="#e2e8f0" fontSize="10.5" textAnchor="middle">{activeFam.examples}</text>
                <line x1="214" y1="96" x2="420" y2="96" stroke="rgba(148,163,184,0.2)" />
                <text x="317" y="116" fill="#94a3b8" fontSize="10" textAnchor="middle">Rule: Default to SQL unless workload</text>
                <text x="317" y="132" fill="#94a3b8" fontSize="10" textAnchor="middle">proves a specific access-pattern mismatch.</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '12px', lineHeight: 1.55 }}>
              <div style={{ color: activeFam.color, fontWeight: 700, marginBottom: '6px' }}>{activeFam.name} ({activeFam.examples})</div>
              <div style={{ marginBottom: '8px' }}><strong style={{ color: '#34d399' }}>Sweet Spot:</strong> {activeFam.access}</div>
              <div><strong style={{ color: '#f87171' }}>Day-1 Cost:</strong> {activeFam.tradeOff}</div>
            </div>
          </div>
        )}

        {activeTab === 'scaling_ladder' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 760 190" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="lad-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                <marker id="lad-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                <marker id="lad-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
              </defs>
              <text x="16" y="22" fill="#38bdf8" fontSize="11" fontWeight="700">Stage 1: Optimize SQL Reads</text>
              <text x="295" y="22" fill="#fbbf24" fontSize="11" fontWeight="700">Stage 2: Stretch 1 Primary</text>
              <text x="565" y="22" fill="#34d399" fontSize="11" fontWeight="700">Stage 3: &gt;1 Primary Writes</text>

              {[
                { x: 16, y: 40, w: 78, title: '1. Index', sub: 'EXPLAIN', c: '#38bdf8' },
                { x: 108, y: 40, w: 78, title: '2. Redis', sub: 'Hot reads', c: '#38bdf8' },
                { x: 200, y: 40, w: 78, title: '3. Replica', sub: 'Read scale', c: '#38bdf8' },
                { x: 295, y: 40, w: 78, title: '4. Bigger', sub: 'CPU/RAM', c: '#fbbf24' },
                { x: 387, y: 40, w: 78, title: '5. Partition', sub: 'Time/Tenant', c: '#fbbf24' },
                { x: 479, y: 40, w: 80, title: '6. CDC Read', sub: 'NoSQL/Search', c: '#fbbf24' },
              ].map((s) => (
                <g key={s.title}>
                  <rect x={s.x} y={s.y} width={s.w} height="68" rx="7" fill="#0f172a" stroke={s.c} strokeWidth="1.5" />
                  <text x={s.x + s.w / 2} y={s.y + 30} fill={s.c} fontSize="10.5" fontWeight="700" textAnchor="middle">{s.title}</text>
                  <text x={s.x + s.w / 2} y={s.y + 49} fill="#94a3b8" fontSize="10" textAnchor="middle">{s.sub}</text>
                </g>
              ))}
              <path d="M 96 74 L 105 74" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-sky)" />
              <path d="M 188 74 L 197 74" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-sky)" />
              <path d="M 280 74 L 292 74" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-amb)" />
              <path d="M 375 74 L 384 74" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-amb)" />
              <path d="M 467 74 L 476 74" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-amb)" />

              <rect x="578" y="34" width="166" height="46" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
              <text x="661" y="54" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">7. Sharding / Dist SQL</text>
              <text x="661" y="70" fill="#a7f3d0" fontSize="10" textAnchor="middle">Still need ACID + JOIN</text>

              <rect x="578" y="96" width="166" height="46" rx="7" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="661" y="116" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">8. Primary on NoSQL</text>
              <text x="661" y="132" fill="#ddd6fe" fontSize="10" textAnchor="middle">Key/time, no multi-row TX</text>

              <path d="M 561 62 L 574 57" stroke="#34d399" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-grn)" />
              <path d="M 561 88 L 574 114" stroke="#34d399" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lad-grn)" />

              <text x="380" y="172" fill="#94a3b8" fontSize="10" textAnchor="middle">
                1M orders/day = 12 orders/sec avg (~120 peak) — comfortably inside 1 mid-tier SQL primary!
              </text>
            </svg>
          </div>
        )}

        {activeTab === 'eav_cdc_polyglot' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 180" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="poly-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                <marker id="poly-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                <marker id="poly-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
              </defs>
              <rect x="14" y="60" width="120" height="58" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="74" y="84" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Write App</text>
              <text x="74" y="102" fill="#94a3b8" fontSize="10" textAnchor="middle">ACID updates</text>

              <rect x="174" y="60" width="140" height="58" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="244" y="84" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">MySQL (EAV SoT)</text>
              <text x="244" y="102" fill="#94a3b8" fontSize="10" textAnchor="middle">Source of Truth</text>

              <rect x="356" y="60" width="140" height="58" rx="7" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="426" y="84" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">CDC + Kafka</text>
              <text x="426" y="102" fill="#94a3b8" fontSize="10" textAnchor="middle">Binlog tail stream</text>

              <rect x="546" y="20" width="176" height="58" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
              <text x="634" y="44" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">MongoDB Read Model</text>
              <text x="634" y="62" fill="#a7f3d0" fontSize="10" textAnchor="middle">1 doc by _id + wildcard idx</text>

              <rect x="546" y="102" width="176" height="58" rx="7" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.8" />
              <text x="634" y="126" fill="#a78bfa" fontSize="11" fontWeight="700" textAnchor="middle">OpenSearch Index</text>
              <text x="634" y="144" fill="#ddd6fe" fontSize="10" textAnchor="middle">Full-text &amp; facet filters</text>

              <path d="M 140 89 L 162 89" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#poly-sky)" />
              <path d="M 320 89 L 344 89" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#poly-amb)" />
              <path d="M 502 78 L 534 54" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#poly-grn)" />
              <path d="M 502 100 L 534 128" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#poly-grn)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
