import React, { useState } from 'react';

export type MultiPodTab = 'scale_1_to_2' | 'three_layer_fix' | 'processing_flow';

interface KafkaMultiPodDuplicateDiagramProps {
  initialTab?: MultiPodTab;
}

export default function KafkaMultiPodDuplicateDiagram({
  initialTab = 'scale_1_to_2',
}: KafkaMultiPodDuplicateDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<MultiPodTab>(initialTab);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .multipod-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="8" height="7" rx="1.5" />
          <rect x="2" y="13" width="8" height="7" rx="1.5" />
          <rect x="14" y="8" width="8" height="8" rx="1.5" />
          <path d="M10 7.5h4" />
          <path d="M10 16.5h4" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          Kafka Worker Scaling (1 to 2 Pods): Eliminating Duplicate Documents Without Redis Locks
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'scale_1_to_2', label: '1. 1 -&gt; 2 Pod Check-Then-Act Race', color: '#f87171' },
            { id: 'three_layer_fix', label: '2. 3-Layer Defense (No Redis Lock)', color: '#34d399' },
            { id: 'processing_flow', label: '3. Batch Dedup + Short TX Flow', color: '#38bdf8' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as MultiPodTab)}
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

        {activeTab === 'scale_1_to_2' && (
          <div className="multipod-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 490 210" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="mp-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                  <marker id="mp-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                </defs>
                <text x="72" y="22" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">Pod A (P0)</text>
                <text x="245" y="22" fill="#e2e8f0" fontSize="10.5" fontWeight="700" textAnchor="middle">Database (READ COMMITTED)</text>
                <text x="418" y="22" fill="#fbbf24" fontSize="10.5" fontWeight="700" textAnchor="middle">Pod B (P1)</text>
                <line x1="72" y1="30" x2="72" y2="195" stroke="rgba(56,189,248,0.4)" strokeDasharray="3 3" />
                <line x1="245" y1="30" x2="245" y2="195" stroke="rgba(148,163,184,0.4)" strokeDasharray="3 3" />
                <line x1="418" y1="30" x2="418" y2="195" stroke="rgba(251,191,36,0.4)" strokeDasharray="3 3" />

                <path d="M 78 56 L 233 56" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-y)" />
                <text x="155" y="49" fill="#e2e8f0" fontSize="10" textAnchor="middle">SELECT (U01, Nov 8) -&gt; none</text>

                <path d="M 412 86 L 257 86" stroke="#fbbf24" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-y)" />
                <text x="334" y="79" fill="#fbbf24" fontSize="10" textAnchor="middle">SELECT (U01, Nov 8) -&gt; none!</text>

                <path d="M 78 122 L 233 122" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-r)" />
                <text x="155" y="115" fill="#f87171" fontSize="10" textAnchor="middle">INSERT Document #1 (+50)</text>

                <path d="M 412 152 L 257 152" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-r)" />
                <text x="334" y="145" fill="#f87171" fontSize="10" textAnchor="middle">INSERT Document #2 (+70)</text>

                <rect x="115" y="170" width="260" height="26" rx="5" fill="rgba(248,113,113,0.2)" stroke="#f87171" />
                <text x="245" y="187" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">2 Documents for U01 &amp; drifted TotalAmount!</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#f87171', fontWeight: 700, marginBottom: '6px' }}>4 Causes of TotalAmount Drift</div>
              <ol style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0' }}>
                <li><strong>Split Document:</strong> Check-then-act under <code style={{ color: '#38bdf8' }}>READ COMMITTED</code> creates 2 rows.</li>
                <li><strong>Lost Update:</strong> 100+50=150 overwritten by 100+70=170 (instead of 220).</li>
                <li><strong>At-least-once Redelivery:</strong> Rebalance/restart replays uncommitted offsets.</li>
                <li><strong>Producer Duplicates:</strong> Retry/restart (default idempotence OFF in <code style={{ color: '#fbbf24' }}>librdkafka</code>!).</li>
              </ol>
              <div style={{ marginTop: '8px', color: '#94a3b8' }}>First check: verify both pods share a fixed <code style={{ color: '#e2e8f0' }}>GroupId</code> (never hostname or Guid!).</div>
            </div>
          </div>
        )}

        {activeTab === 'three_layer_fix' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 165" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="mp-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
              </defs>
              <rect x="14" y="28" width="215" height="106" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="121" y="54" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Layer 1: Partition Key</text>
              <text x="121" y="76" fill="#e2e8f0" fontSize="10" textAnchor="middle">Key = UserCode (or re-key topic)</text>
              <text x="121" y="96" fill="#94a3b8" fontSize="10" textAnchor="middle">1 user -&gt; 1 partition -&gt; 1 pod</text>
              <text x="121" y="116" fill="#fbbf24" fontSize="10" textAnchor="middle">Reduces contention (not solo fix!)</text>

              <rect x="262" y="28" width="215" height="106" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
              <text x="369" y="54" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">Layer 2: DB Unique Key</text>
              <text x="369" y="76" fill="#f8fafc" fontSize="10" textAnchor="middle">UNIQUE(UserCode, DateOfIssue)</text>
              <text x="369" y="96" fill="#a7f3d0" fontSize="10" textAnchor="middle">DATE type (never DATETIME!)</text>
              <text x="369" y="116" fill="#e2e8f0" fontSize="10" textAnchor="middle">Or DocumentKey bridge table</text>

              <rect x="510" y="28" width="215" height="106" rx="8" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.8" />
              <text x="617" y="54" fill="#a78bfa" fontSize="11" fontWeight="700" textAnchor="middle">Layer 3: Ticket Dedup</text>
              <text x="617" y="76" fill="#e2e8f0" fontSize="10" textAnchor="middle">UNIQUE(TicketNumber)</text>
              <text x="617" y="96" fill="#ddd6fe" fontSize="10" textAnchor="middle">Pre-filter batch + safety net</text>
              <text x="617" y="116" fill="#94a3b8" fontSize="10" textAnchor="middle">No Redis lock required!</text>

              <path d="M 233 81 L 250 81" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-g)" />
              <path d="M 481 81 L 498 81" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-g)" />
            </svg>
          </div>
        )}

        {activeTab === 'processing_flow' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 155" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="mp-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
              </defs>
              {[
                { x: 10, w: 120, t: '1. Poll Batch', s: 'In-app dedup', c: '#38bdf8' },
                { x: 158, w: 128, t: '2. SELECT Existing', s: 'Skip known tickets', c: '#fbbf24' },
                { x: 314, w: 126, t: '3. Compute Total', s: 'In-memory sum', c: '#a78bfa' },
                { x: 468, w: 132, t: '4. Short DB TX', s: 'INSERT + UPDATE', c: '#34d399' },
                { x: 628, w: 102, t: '5. StoreOffset', s: 'After commit!', c: '#34d399' },
              ].map((n) => (
                <g key={n.t}>
                  <rect x={n.x} y={40} width={n.w} height="66" rx="7" fill="#0f172a" stroke={n.c} strokeWidth="1.5" />
                  <text x={n.x + n.w / 2} y={68} fill={n.c} fontSize="10.2" fontWeight="700" textAnchor="middle">{n.t}</text>
                  <text x={n.x + n.w / 2} y={88} fill="#94a3b8" fontSize="10" textAnchor="middle">{n.s}</text>
                </g>
              ))}
              <path d="M 134 73 L 146 73" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-s)" />
              <path d="M 290 73 L 302 73" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-s)" />
              <path d="M 444 73 L 456 73" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-s)" />
              <path d="M 604 73 L 616 73" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#mp-s)" />
              <text x="370" y="135" fill="#94a3b8" fontSize="10" textAnchor="middle">
                Unique-key conflict -&gt; ROLLBACK &amp; retry from Step 2 | Confluent.Kafka: EnableAutoOffsetStore = false
              </text>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
