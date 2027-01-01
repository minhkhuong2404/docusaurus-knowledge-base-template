import React, { useState } from 'react';

export type JsonDiagramTab = 'eav_vs_json' | 'toast_zones' | 'mysql_vs_pg' | 'indexing';

interface JsonColumnsStorageDiagramProps {
  initialTab?: JsonDiagramTab;
}

export default function JsonColumnsStorageDiagram({
  initialTab = 'eav_vs_json',
}: JsonColumnsStorageDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<JsonDiagramTab>(initialTab);
  const [docSize, setDocSize] = useState<'0.2' | '3.6' | '11'>('3.6');
  const [engine, setEngine] = useState<'postgres' | 'mysql'>('postgres');

  const sizeMetrics: Record<
    '0.2' | '3.6' | '11',
    { pgBuffers: number; mysqlPages: number; zoneLabel: string; color: string; desc: string }
  > = {
    '0.2': {
      pgBuffers: 400,
      mysqlPages: 226,
      zoneLabel: 'Inline (Small)',
      color: '#34d399',
      desc: 'Document fits comfortably inline with dozens of rows per 8 KB / 16 KB page. Sequential SUM(price) scans remain fast.',
    },
    '3.6': {
      pgBuffers: 1429,
      mysqlPages: 3363,
      zoneLabel: 'Dead Zone (Bloated Inline!)',
      color: '#f87171',
      desc: 'Too big for dense rows, too small to trigger TOAST/LOB offloading! MySQL 16 KB pages hold only ~3 rows each — SUM(price) jumps ~90x (38 -> 3,363 pages).',
    },
    '11': {
      pgBuffers: 114,
      mysqlPages: 52,
      zoneLabel: 'Offloaded (TOAST / Off-Page LOB)',
      color: '#38bdf8',
      desc: 'Database moves JSON off-page and leaves only an 18-byte (PG) or 20-byte (MySQL) pointer inline. Main-table SUM(price) drops back to near baseline!',
    },
  };

  const activeMetric = sizeMetrics[docSize];

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .json-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" />
          <path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          JSON Columns Internals: EAV Locality, TOAST Dead Zones, Partial Updates & Indexing
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'eav_vs_json', label: '1. EAV vs JSON Locality', color: '#38bdf8' },
            { id: 'toast_zones', label: '2. TOAST / LOB 3 Size Zones', color: '#f87171' },
            { id: 'mysql_vs_pg', label: '3. Partial Update vs Rewrite', color: '#fbbf24' },
            { id: 'indexing', label: '4. GIN vs Expression Index', color: '#34d399' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as JsonDiagramTab)}
              style={{
                flex: 1,
                minWidth: '150px',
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

        {activeTab === 'eav_vs_json' && (
          <div className="json-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 540 245" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="json-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                  <marker id="json-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="json-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                </defs>

                <text x="16" y="22" fill="#f87171" fontSize="12" fontWeight="700">EAV on PostgreSQL Heap (30 attrs added over time)</text>
                <rect x="16" y="34" width="110" height="58" rx="6" fill="#0f172a" stroke="#f87171" strokeWidth="1.5" />
                <text x="71" y="57" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">Query</text>
                <text x="71" y="75" fill="#94a3b8" fontSize="10" textAnchor="middle">product_id = 1001</text>

                {[
                  { x: 185, y: 32, label: 'Heap Page #12', sub: 'ram=8, pin=5000' },
                  { x: 365, y: 32, label: 'Heap Page #88', sub: 'chip=Snapdragon' },
                  { x: 185, y: 80, label: 'Heap Page #204', sub: 'color=Black' },
                  { x: 365, y: 80, label: 'Heap Page #519', sub: 'is_5g=true ...' },
                ].map((b) => (
                  <g key={b.label}>
                    <rect x={b.x} y={b.y} width="150" height="36" rx="5" fill="#1e293b" stroke="rgba(248,113,113,0.65)" />
                    <text x={b.x + 75} y={b.y + 15} fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">{b.label}</text>
                    <text x={b.x + 75} y={b.y + 29} fill="#94a3b8" fontSize="10" textAnchor="middle">{b.sub}</text>
                  </g>
                ))}
                <path d="M 132 52 L 173 48" stroke="#f87171" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#json-arr-red)" />
                <path d="M 132 66 L 173 94" stroke="#f87171" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#json-arr-red)" />
                <path d="M 341 50 L 353 50" stroke="#f87171" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#json-arr-red)" />
                <path d="M 341 98 L 353 98" stroke="#f87171" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#json-arr-red)" />
                <text x="350" y="132" fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">39 x 8 KB buffers read (scattered heap inserts)</text>

                <line x1="16" y1="146" x2="520" y2="146" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />

                <text x="16" y="168" fill="#34d399" fontSize="12" fontWeight="700">Single JSONB / JSON Column (High Data Locality)</text>
                <rect x="16" y="180" width="110" height="50" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
                <text x="71" y="201" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">PK Lookup</text>
                <text x="71" y="218" fill="#94a3b8" fontSize="10" textAnchor="middle">id = 1001</text>

                <rect x="185" y="180" width="150" height="50" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="260" y="201" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">B-Tree Root -&gt; Leaf</text>
                <text x="260" y="218" fill="#94a3b8" fontSize="10" textAnchor="middle">1-2 index page hops</text>

                <rect x="380" y="180" width="140" height="50" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
                <text x="450" y="201" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">Single Data Page</text>
                <text x="450" y="218" fill="#a7f3d0" fontSize="10" textAnchor="middle">All 30 attrs in 0.8 KB</text>

                <path d="M 132 205 L 173 205" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#json-arr-sky)" />
                <path d="M 341 205 L 368 205" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#json-arr-green)" />
              </svg>
            </div>

            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '12px', lineHeight: 1.55 }}>
              <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: '8px' }}>Lab Benchmark: 20,000 Products, 30 Attrs (0.8 KB)</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', marginBottom: '10px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148,163,184,0.25)', color: '#94a3b8' }}>
                    <th style={{ textAlign: 'left', padding: '4px' }}>Layout</th>
                    <th style={{ textAlign: 'right', padding: '4px' }}>MySQL 16KB</th>
                    <th style={{ textAlign: 'right', padding: '4px' }}>PG 8KB</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td style={{ padding: '4px' }}>EAV (inserted together)</td><td style={{ textAlign: 'right', padding: '4px' }}>3.4 pages</td><td style={{ textAlign: 'right', padding: '4px' }}>11 buffers</td></tr>
                  <tr><td style={{ padding: '4px' }}>EAV (added over time)</td><td style={{ textAlign: 'right', padding: '4px' }}>3.5 pages</td><td style={{ textAlign: 'right', padding: '4px', color: '#f87171', fontWeight: 700 }}>39 buffers</td></tr>
                  <tr><td style={{ padding: '4px', color: '#34d399', fontWeight: 700 }}>Single JSON column</td><td style={{ textAlign: 'right', padding: '4px', color: '#34d399', fontWeight: 700 }}>1.2 pages</td><td style={{ textAlign: 'right', padding: '4px', color: '#34d399', fontWeight: 700 }}>3 buffers</td></tr>
                </tbody>
              </table>
              <div style={{ color: '#94a3b8' }}>
                InnoDB clusters EAV rows by <code style={{ color: '#e2e8f0' }}>(product_id, attribute_id)</code>, keeping them contiguous. PostgreSQL heap tables scatter later attribute inserts across distant pages.
              </div>
            </div>
          </div>
        )}

        {activeTab === 'toast_zones' && (
          <div className="json-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                {(['0.2', '3.6', '11'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setDocSize(sz)}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '6px',
                      border: docSize === sz ? `1.5px solid ${sizeMetrics[sz].color}` : '1px solid rgba(148,163,184,0.2)',
                      background: docSize === sz ? `${sizeMetrics[sz].color}22` : '#0f172a',
                      color: docSize === sz ? sizeMetrics[sz].color : '#94a3b8',
                      fontWeight: 700,
                      fontSize: '11px',
                      cursor: 'pointer',
                    }}
                  >
                    {sz} KB doc
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 460 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="toast-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                </defs>
                <text x="14" y="20" fill="#94a3b8" fontSize="11" fontWeight="700">Main Table Scan: SELECT SUM(price) FROM products WHERE shop_id = 7</text>

                <rect x="14" y="42" width="190" height="82" rx="8" fill="#0f172a" stroke={activeMetric.color} strokeWidth="2" />
                <text x="109" y="64" fill={activeMetric.color} fontSize="11" fontWeight="700" textAnchor="middle">Main Page (8 KB / 16 KB)</text>
                <text x="109" y="84" fill="#f8fafc" fontSize="10" textAnchor="middle">{activeMetric.zoneLabel}</text>
                <text x="109" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">
                  {docSize === '11' ? 'id | price | [18B / 20B pointer]' : docSize === '3.6' ? 'Only 2-4 rows fit per page!' : 'Dozens of compact rows fit'}
                </text>

                {docSize === '11' && (
                  <>
                    <path d="M 210 83 L 266 83" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#toast-arr)" />
                    <rect x="278" y="42" width="166" height="82" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" />
                    <text x="361" y="68" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">TOAST / Off-Page LOB</text>
                    <text x="361" y="88" fill="#e2e8f0" fontSize="10" textAnchor="middle">11 KB JSON payload</text>
                    <text x="361" y="108" fill="#34d399" fontSize="10" textAnchor="middle">SKIPPED by SUM(price)!</text>
                  </>
                )}
                {docSize !== '11' && (
                  <rect x="242" y="42" width="202" height="82" rx="8" fill="#1e293b" stroke="rgba(148,163,184,0.25)" />
                )}
                {docSize !== '11' && (
                  <>
                    <text x="343" y="72" fill="#e2e8f0" fontSize="11" fontWeight="700" textAnchor="middle">Pages Read (10K rows)</text>
                    <text x="343" y="96" fill={activeMetric.color} fontSize="12" fontWeight="700" textAnchor="middle">
                      MySQL: {activeMetric.mysqlPages.toLocaleString()} pages | PG: {activeMetric.pgBuffers.toLocaleString()} bufs
                    </text>
                  </>
                )}

                <text x="230" y="160" fill="#94a3b8" fontSize="10" textAnchor="middle">Baseline without JSON column: MySQL 38 pages | PostgreSQL 84 buffers</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '12px', lineHeight: 1.55 }}>
              <div style={{ color: activeMetric.color, fontWeight: 700, marginBottom: '6px' }}>{activeMetric.zoneLabel} ({docSize} KB)</div>
              <p style={{ color: '#e2e8f0', marginBottom: '10px' }}>{activeMetric.desc}</p>
              <div style={{ padding: '10px', borderRadius: '6px', background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.25)', fontSize: '11px', color: '#e2e8f0' }}>
                <strong>Fix:</strong> When documents average 1-8 KB and list/report queries touch the main table, split JSON into a 1:1 companion table (<code style={{ color: '#38bdf8' }}>product_attributes</code>) so list scans drop back to 38 pages / 84 buffers.
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mysql_vs_pg' && (
          <div className="json-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button
                  onClick={() => setEngine('postgres')}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    border: engine === 'postgres' ? '1.5px solid #a78bfa' : '1px solid rgba(148,163,184,0.2)',
                    background: engine === 'postgres' ? 'rgba(167,139,250,0.18)' : '#0f172a',
                    color: engine === 'postgres' ? '#a78bfa' : '#94a3b8',
                  }}
                >
                  PostgreSQL (MVCC Rewrite)
                </button>
                <button
                  onClick={() => setEngine('mysql')}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    border: engine === 'mysql' ? '1.5px solid #fbbf24' : '1px solid rgba(148,163,184,0.2)',
                    background: engine === 'mysql' ? 'rgba(251,191,36,0.18)' : '#0f172a',
                    color: engine === 'mysql' ? '#fbbf24' : '#94a3b8',
                  }}
                >
                  MySQL 8.0 (Partial Update)
                </button>
              </div>
              <svg viewBox="0 0 460 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="upd-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={engine === 'postgres' ? '#f87171' : '#34d399'} />
                  </marker>
                </defs>
                <rect x="14" y="65" width="120" height="58" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="74" y="90" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">UPDATE views</text>
                <text x="74" y="108" fill="#94a3b8" fontSize="10" textAnchor="middle">2000 -&gt; 2001 (4B)</text>

                <path d="M 140 94 L 188 94" stroke={engine === 'postgres' ? '#f87171' : '#34d399'} strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#upd-arr)" />

                {engine === 'postgres' ? (
                  <>
                    <rect x="200" y="34" width="244" height="122" rx="8" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.5" />
                    <text x="322" y="58" fill="#a78bfa" fontSize="11" fontWeight="700" textAnchor="middle">Always Full Document Rewrite</text>
                    <text x="322" y="82" fill="#e2e8f0" fontSize="10" textAnchor="middle">10 KB doc: 5,579 B WAL</text>
                    <text x="322" y="102" fill="#f87171" fontSize="10.5" fontWeight="700" textAnchor="middle">100 KB doc: 50,463 B WAL</text>
                    <text x="322" y="128" fill="#94a3b8" fontSize="10" textAnchor="middle">HOT updates disabled if ANY expression index exists!</text>
                  </>
                ) : (
                  <>
                    <rect x="200" y="34" width="244" height="122" rx="8" fill="#0b1f1a" stroke="#34d399" strokeWidth="1.5" />
                    <text x="322" y="58" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">In-Place LOB Diff (3 Conditions)</text>
                    <text x="322" y="82" fill="#e2e8f0" fontSize="10" textAnchor="middle">10 KB: 676 B redo | 21,401 B binlog*</text>
                    <text x="322" y="102" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">100 KB: 739 B redo | 218,551 B binlog*</text>
                    <text x="322" y="128" fill="#fbbf24" fontSize="10" textAnchor="middle">*Needs PARTIAL_JSON + MINIMAL (drops to 323 B)</text>
                  </>
                )}
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#fbbf24', fontWeight: 700, marginBottom: '6px' }}>3 Conditions for MySQL Partial Update</div>
              <ol style={{ margin: 0, paddingLeft: '18px', color: '#e2e8f0' }}>
                <li>Stored off-page (LOB) — not inline 4 KB row.</li>
                <li>Uses <code style={{ color: '#38bdf8' }}>JSON_SET / REPLACE / REMOVE</code> on same column (never full ORM overwrite).</li>
                <li>Existing key only, new value fits in old byte slot (&le;100 B total diff).</li>
              </ol>
              <div style={{ marginTop: '10px', color: '#94a3b8' }}>
                CDC warning: Debezium usually requires <code style={{ color: '#e2e8f0' }}>binlog_row_image=FULL</code>, preventing <code style={{ color: '#e2e8f0' }}>MINIMAL</code> binlog savings on tables with hot counters inside JSON.
              </div>
            </div>
          </div>
        )}

        {activeTab === 'indexing' && (
          <div className="json-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 460 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="idx-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="idx-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>
                <rect x="14" y="20" width="175" height="58" rx="6" fill="#0f172a" stroke="#f87171" strokeWidth="1.5" />
                <text x="101" y="42" fill="#f87171" fontSize="10.5" fontWeight="700" textAnchor="middle">attributes-&gt;&gt;&apos;sku&apos; = &apos;SKU-777&apos;</text>
                <text x="101" y="61" fill="#94a3b8" fontSize="10" textAnchor="middle">Skips GIN! Guess: 0.5% per key</text>

                <path d="M 195 49 L 258 49" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#idx-r)" />
                <rect x="270" y="20" width="174" height="58" rx="6" fill="#1e293b" stroke="#f87171" strokeWidth="1.5" />
                <text x="357" y="42" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">Wrong Nested Loop</text>
                <text x="357" y="61" fill="#f87171" fontSize="10" textAnchor="middle">104,640 buffers (est: 1 vs 24,910)</text>

                <rect x="14" y="108" width="175" height="60" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
                <text x="101" y="130" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">CREATE STATISTICS + ANALYZE</text>
                <text x="101" y="149" fill="#94a3b8" fontSize="10" textAnchor="middle">Or STORED col / @&gt; operator</text>

                <path d="M 195 138 L 258 138" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#idx-g)" />
                <rect x="270" y="108" width="174" height="60" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
                <text x="357" y="130" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">Hash Join Selected</text>
                <text x="357" y="149" fill="#a7f3d0" fontSize="10" textAnchor="middle">6,082 buffers (17x fewer reads!)</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '6px' }}>Key Index Limits</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0' }}>
                <li><strong>PostgreSQL GIN:</strong> 33 MB vs 6 MB B-Tree (on 39 MB table). Only <code style={{ color: '#34d399' }}>@&gt;, ?, @?, @@</code>. No range scans or <code style={{ color: '#e2e8f0' }}>ORDER BY</code>.</li>
                <li><strong>MySQL Expression Index:</strong> Must match <code style={{ color: '#fbbf24' }}>COLLATE utf8mb4_bin</code> of <code style={{ color: '#e2e8f0' }}>-&gt;&gt;</code> or optimizer silently ignores it.</li>
                <li><strong>MySQL Bug #113557/#118299:</strong> Composite multi-valued index drops rows with empty <code style={{ color: '#f87171' }}>[]</code> arrays!</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
