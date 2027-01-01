import React, { useState } from 'react';

export type EodTab = 'dual_write_bugs' | 'state_machine' | 'redesigned_pipeline';

interface EodStatementPipelineDiagramProps {
  initialTab?: EodTab;
}

export default function EodStatementPipelineDiagram({
  initialTab = 'dual_write_bugs',
}: EodStatementPipelineDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<EodTab>(initialTab);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .eod-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v4" />
          <path d="M12 18v4" />
          <path d="m4.93 4.93 2.83 2.83" />
          <path d="m16.24 16.24 2.83 2.83" />
          <path d="M2 12h4" />
          <path d="M18 12h4" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          EOD Statement Pipeline Redesign: Eliminating 5 Dual-Write Bugs with Single-Source PostgreSQL State
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'dual_write_bugs', label: '1. Broken Design (5 Dual Writes)', color: '#f87171' },
            { id: 'state_machine', label: '2. Rebalance 2-of-3 PDF Bug', color: '#fbbf24' },
            { id: 'redesigned_pipeline', label: '3. Redesigned DB State Machine', color: '#34d399' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as EodTab)}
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

        {activeTab === 'dual_write_bugs' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 205" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="eod-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
              </defs>
              {[
                { x: 12, y: 66, w: 108, t: 'Dispatcher', s: 'Stored Proc + insert', c: '#38bdf8' },
                { x: 158, y: 66, w: 112, t: 'Kafka Worker', s: '1 msg = 1 sub-acct', c: '#f87171' },
                { x: 308, y: 66, w: 120, t: 'PDF Worker (3t)', s: 'Counter 3 tables', c: '#f87171' },
                { x: 466, y: 66, w: 114, t: 'Async Email Row', s: 'After commit', c: '#f87171' },
                { x: 616, y: 66, w: 112, t: 'Email Service', s: 'Send + mark SENT', c: '#fbbf24' },
              ].map((n) => (
                <g key={n.t}>
                  <rect x={n.x} y={n.y} width={n.w} height="62" rx="7" fill="#0f172a" stroke={n.c} strokeWidth="1.5" />
                  <text x={n.x + n.w / 2} y={n.y + 27} fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">{n.t}</text>
                  <text x={n.x + n.w / 2} y={n.y + 45} fill="#94a3b8" fontSize="10" textAnchor="middle">{n.s}</text>
                </g>
              ))}
              <path d="M 124 97 L 146 97" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#eod-r)" />
              <path d="M 274 97 L 296 97" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#eod-r)" />
              <path d="M 432 97 L 454 97" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#eod-r)" />
              <path d="M 584 97 L 604 97" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#eod-r)" />

              {[
                { x: 138, l: 'DW1/DW4', d: 'Dispatch / Retry gap' },
                { x: 288, l: 'DW2', d: 'DB fail + ACK finally' },
                { x: 446, l: 'DW3', d: 'Crash -> email_id NULL' },
                { x: 598, l: 'DW5', d: 'Stuck SENDING' },
              ].map((b) => (
                <g key={b.l}>
                  <rect x={b.x - 42} y={145} width="84" height="36" rx="5" fill="rgba(248,113,113,0.16)" stroke="#f87171" />
                  <text x={b.x} y={160} fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">{b.l}</text>
                  <text x={b.x} y={173} fill="#e2e8f0" fontSize="10" textAnchor="middle">{b.d}</text>
                </g>
              ))}
              <text x="370" y="34" fill="#f87171" fontSize="11.5" fontWeight="700" textAnchor="middle">
                Over-splitting by sub-account + Kafka everywhere = 5 Dual-Write Gaps &amp; 3-Tier Counter Drift
              </text>
            </svg>
          </div>
        )}

        {activeTab === 'state_machine' && (
          <div className="eod-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 490 210" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="sm-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                  <marker id="sm-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>
                <text x="72" y="22" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">Worker 1</text>
                <text x="245" y="22" fill="#e2e8f0" fontSize="10.5" fontWeight="700" textAnchor="middle">customer_task (total=3)</text>
                <text x="418" y="22" fill="#fbbf24" fontSize="10.5" fontWeight="700" textAnchor="middle">Worker 2 (Rebalance)</text>

                <line x1="72" y1="30" x2="72" y2="195" stroke="rgba(56,189,248,0.4)" strokeDasharray="3 3" />
                <line x1="245" y1="30" x2="245" y2="195" stroke="rgba(148,163,184,0.4)" strokeDasharray="3 3" />
                <line x1="418" y1="30" x2="418" y2="195" stroke="rgba(251,191,36,0.4)" strokeDasharray="3 3" />

                <path d="M 412 58 L 257 58" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#sm-y)" />
                <text x="334" y="51" fill="#fbbf24" fontSize="10" textAnchor="middle">SELECT sub A -&gt; PROCESSING</text>

                <path d="M 78 92 L 233 92" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#sm-y)" />
                <text x="155" y="85" fill="#e2e8f0" fontSize="10" textAnchor="middle">A=DONE, completed=1</text>

                <path d="M 412 126 L 257 126" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#sm-r)" />
                <text x="334" y="119" fill="#f87171" fontSize="10" textAnchor="middle">A=DONE again! completed=2</text>

                <path d="M 78 160 L 233 160" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#sm-r)" />
                <text x="155" y="153" fill="#f87171" fontSize="10" textAnchor="middle">B=DONE, completed=3 == total!</text>

                <rect x="135" y="172" width="220" height="24" rx="4" fill="rgba(248,113,113,0.2)" stroke="#f87171" />
                <text x="245" y="188" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">Email sent with 2 PDFs (C missing!)</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#fbbf24', fontWeight: 700, marginBottom: '6px' }}>Why the App-Level Check Failed</div>
              <p style={{ color: '#e2e8f0', margin: '0 0 8px 0' }}>
                <code style={{ color: '#f87171' }}>if (sub == COMPLETED) return;</code> used a plain <code style={{ color: '#e2e8f0' }}>SELECT</code>, letting Worker 2 read stale <code style={{ color: '#e2e8f0' }}>PROCESSING</code> before Worker 1 committed.
              </p>
              <p style={{ color: '#34d399', margin: 0 }}>
                <strong>Fix:</strong> Atomic conditional <code style={{ color: '#34d399' }}>UPDATE ... WHERE id = :id AND status = &apos;PROCESSING&apos; AND locked_by = :token</code> — duplicate returns 0 rows!
              </p>
            </div>
          </div>
        )}

        {activeTab === 'redesigned_pipeline' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 205" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="red-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                <marker id="red-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
              </defs>
              <rect x="14" y="42" width="154" height="72" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="91" y="68" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">1. Cronjob (10 min)</text>
              <text x="91" y="86" fill="#e2e8f0" fontSize="10" textAnchor="middle">pg_try_advisory_xact_lock</text>
              <text x="91" y="102" fill="#94a3b8" fontSize="10" textAnchor="middle">1 TX: batch + SP + jobs</text>

              <rect x="208" y="34" width="166" height="88" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
              <text x="291" y="60" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">PostgreSQL (SoT)</text>
              <text x="291" y="79" fill="#f8fafc" fontSize="10" textAnchor="middle">batch_job (UNIQUE date)</text>
              <text x="291" y="95" fill="#f8fafc" fontSize="10" textAnchor="middle">customer_task (1 job=1 cust)</text>
              <text x="291" y="111" fill="#a7f3d0" fontSize="10" textAnchor="middle">email (inserted w/ PDF_DONE)</text>

              <rect x="414" y="20" width="148" height="58" rx="8" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
              <text x="488" y="44" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">2. PDF Worker</text>
              <text x="488" y="62" fill="#94a3b8" fontSize="10" textAnchor="middle">SKIP LOCKED + .tmp move</text>

              <rect x="414" y="96" width="148" height="58" rx="8" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="488" y="120" fill="#fbbf24" fontSize="10.5" fontWeight="700" textAnchor="middle">3. Email Worker</text>
              <text x="488" y="138" fill="#94a3b8" fontSize="10" textAnchor="middle">All dates + heartbeat</text>

              <rect x="598" y="96" width="128" height="58" rx="8" fill="#1e293b" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="662" y="120" fill="#a78bfa" fontSize="10.5" fontWeight="700" textAnchor="middle">Mail Provider</text>
              <text x="662" y="138" fill="#94a3b8" fontSize="10" textAnchor="middle">At-least-once</text>

              <rect x="208" y="148" width="166" height="40" rx="6" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="291" y="166" fill="#a78bfa" fontSize="10" fontWeight="700" textAnchor="middle">Reaper (every 30s)</text>
              <text x="291" y="180" fill="#94a3b8" fontSize="10" textAnchor="middle">Stale &gt;90s -&gt; PENDING/FAILED</text>

              <path d="M 174 78 L 196 78" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#red-s)" />
              <path d="M 380 58 L 402 49" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#red-g)" />
              <path d="M 380 100 L 402 122" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#red-g)" />
              <path d="M 568 125 L 586 125" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#red-g)" />
              <path d="M 291 144 L 291 130" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#red-s)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
