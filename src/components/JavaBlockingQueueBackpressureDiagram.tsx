import React, { useState } from 'react';

export type BlockingQueueTab = 'sync_vs_async' | 'bounded_ring' | 'backpressure';

interface JavaBlockingQueueBackpressureDiagramProps {
  initialTab?: BlockingQueueTab;
}

export default function JavaBlockingQueueBackpressureDiagram({
  initialTab = 'sync_vs_async',
}: JavaBlockingQueueBackpressureDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<BlockingQueueTab>(initialTab);
  const [queueCount, setQueueCount] = useState<number>(3);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .bq-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M9 6v12" />
          <path d="M15 6v12" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          Java BlockingQueue Internals: Ring Buffer, Dual Conditions, Backpressure &amp; OOM Prevention
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'sync_vs_async', label: '1. 32-Thread Lock vs Async Queue', color: '#38bdf8' },
            { id: 'bounded_ring', label: '2. Ring Buffer + 2 Conditions', color: '#34d399' },
            { id: 'backpressure', label: '3. Backpressure & OOM Math', color: '#fbbf24' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as BlockingQueueTab)}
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

        {activeTab === 'sync_vs_async' && (
          <div className="bq-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '56% 44%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 490 205" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="bq-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                  <marker id="bq-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>
                <text x="14" y="20" fill="#f87171" fontSize="11" fontWeight="700">Synchronous System.out.println (32 threads, 32,000 lines)</text>
                <rect x="14" y="32" width="110" height="48" rx="6" fill="#0f172a" stroke="#f87171" strokeWidth="1.5" />
                <text x="69" y="54" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">32 API Threads</text>
                <text x="69" y="70" fill="#94a3b8" fontSize="10" textAnchor="middle">Serialized on lock</text>
                <path d="M 130 56 L 194 56" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#bq-r)" />
                <rect x="206" y="32" width="136" height="48" rx="6" fill="#2a1a1f" stroke="#f87171" strokeWidth="1.5" />
                <text x="274" y="54" fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">PrintStream Lock</text>
                <text x="274" y="70" fill="#e2e8f0" fontSize="10" textAnchor="middle">autoFlush I/O in lock</text>
                <path d="M 348 56 L 392 56" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#bq-r)" />
                <rect x="404" y="32" width="74" height="48" rx="6" fill="#0f172a" stroke="#f87171" />
                <text x="441" y="60" fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">2,307-2,533ms</text>

                <line x1="14" y1="100" x2="476" y2="100" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />

                <text x="14" y="122" fill="#34d399" fontSize="11" fontWeight="700">Async ArrayBlockingQueue + take() / drainTo() Batching</text>
                <rect x="14" y="136" width="110" height="48" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
                <text x="69" y="158" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">32 Producers</text>
                <text x="69" y="174" fill="#a7f3d0" fontSize="10" textAnchor="middle">10-17 ms total!</text>
                <path d="M 130 160 L 182 160" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#bq-g)" />
                <rect x="194" y="136" width="126" height="48" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
                <text x="257" y="158" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">Bounded Queue</text>
                <text x="257" y="174" fill="#a7f3d0" fontSize="10" textAnchor="middle">RAM ring buffer</text>
                <path d="M 326 160 L 368 160" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#bq-g)" />
                <rect x="380" y="136" width="98" height="48" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="429" y="158" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">1 Consumer</text>
                <text x="429" y="174" fill="#94a3b8" fontSize="10" textAnchor="middle">Batch flush disk</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: '6px' }}>JDK 17 Measured Speedup (~150x)</div>
              <p style={{ color: '#e2e8f0', margin: '0 0 8px 0' }}>
                <code style={{ color: '#f87171' }}>System.out.println()</code> holds an exclusive monitor across the blocking OS <code style={{ color: '#e2e8f0' }}>write()</code> syscall because <code style={{ color: '#e2e8f0' }}>autoFlush=true</code>.
              </p>
              <p style={{ color: '#94a3b8', margin: 0 }}>
                Switching to a bounded queue + <code style={{ color: '#34d399' }}>drainTo()</code> drops producer wait time from <strong>2,307–2,533 ms</strong> to <strong>10–17 ms</strong> — without risking unbounded heap growth.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'bounded_ring' && (
          <div className="bq-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '56% 44%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '11.5px', color: '#34d399', fontWeight: 700 }}>Ring Buffer Occupancy: {queueCount} / 5 slots</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => setQueueCount((c) => Math.max(0, c - 1))}
                    style={{ padding: '3px 10px', borderRadius: '5px', border: '1px solid #38bdf8', background: 'rgba(56,189,248,0.15)', color: '#38bdf8', fontWeight: 700, cursor: 'pointer', fontSize: '11px' }}
                  >
                    take()
                  </button>
                  <button
                    onClick={() => setQueueCount((c) => Math.min(5, c + 1))}
                    style={{ padding: '3px 10px', borderRadius: '5px', border: '1px solid #34d399', background: 'rgba(52,211,153,0.15)', color: '#34d399', fontWeight: 700, cursor: 'pointer', fontSize: '11px' }}
                  >
                    put()
                  </button>
                </div>
              </div>
              <svg viewBox="0 0 470 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="rb-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="rb-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                </defs>
                {[0, 1, 2, 3, 4].map((idx) => {
                  const filled = idx < queueCount;
                  return (
                    <g key={idx}>
                      <rect x={85 + idx * 62} y={70} width="54" height="44" rx="6" fill={filled ? '#064e3b' : '#0f172a'} stroke={filled ? '#34d399' : '#475569'} strokeWidth="1.8" />
                      <text x={112 + idx * 62} y={96} fill={filled ? '#f8fafc' : '#64748b'} fontSize="11" fontWeight="700" textAnchor="middle">
                        {filled ? `item-${idx}` : 'empty'}
                      </text>
                      <text x={112 + idx * 62} y={130} fill="#94a3b8" fontSize="10" textAnchor="middle">[{idx}]</text>
                    </g>
                  );
                })}
                <rect x="20" y="12" width="195" height="36" rx="6" fill={queueCount === 5 ? 'rgba(248,113,113,0.22)' : '#0f172a'} stroke={queueCount === 5 ? '#f87171' : '#34d399'} />
                <text x="117" y="34" fill={queueCount === 5 ? '#f87171' : '#34d399'} fontSize="10" fontWeight="700" textAnchor="middle">
                  Condition notFull: {queueCount === 5 ? 'PRODUCERS BLOCKED' : 'Ready to put()'}
                </text>
                <rect x="255" y="12" width="195" height="36" rx="6" fill={queueCount === 0 ? 'rgba(251,191,36,0.22)' : '#0f172a'} stroke={queueCount === 0 ? '#fbbf24' : '#38bdf8'} />
                <text x="352" y="34" fill={queueCount === 0 ? '#fbbf24' : '#38bdf8'} fontSize="10" fontWeight="700" textAnchor="middle">
                  Condition notEmpty: {queueCount === 0 ? 'CONSUMERS BLOCKED' : 'Ready to take()'}
                </text>
                <path d="M 117 48 L 117 64" stroke="#34d399" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rb-g)" />
                <path d="M 352 64 L 352 48" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#rb-s)" />
                <text x="235" y="166" fill="#94a3b8" fontSize="10" textAnchor="middle">Single ReentrantLock protects items[], putIndex, takeIndex, count (O(1) wrap via % length)</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '6px' }}>Why 2 Conditions Beat wait()/notify()</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0' }}>
                <li><code style={{ color: '#f87171' }}>Object.notify()</code> shares 1 wait set — hung in <strong>12–19 items</strong> (4P/4C, cap=1) by waking wrong role!</li>
                <li>Separate <code style={{ color: '#34d399' }}>notFull</code> &amp; <code style={{ color: '#38bdf8' }}>notEmpty</code> let <code style={{ color: '#e2e8f0' }}>signal()</code> wake exactly 1 right thread (zero thundering herd).</li>
                <li>Always guard <code style={{ color: '#fbbf24' }}>await()</code> inside <code style={{ color: '#fbbf24' }}>while</code> (spurious wakeups + lock barging) and clear <code style={{ color: '#e2e8f0' }}>items[takeIndex] = null</code> for GC.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'backpressure' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 165" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="bp-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
              </defs>
              <rect x="14" y="28" width="215" height="106" rx="8" fill="#2a1a1f" stroke="#f87171" strokeWidth="1.5" />
              <text x="121" y="54" fill="#f87171" fontSize="11" fontWeight="700" textAnchor="middle">Unbounded Queue (OOM!)</text>
              <text x="121" y="76" fill="#e2e8f0" fontSize="10" textAnchor="middle">2,000 in - 500 out = +1,500/s</text>
              <text x="121" y="96" fill="#f87171" fontSize="10" textAnchor="middle">x 2 KB/task = 3 MB/s heap growth</text>
              <text x="121" y="116" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">4 GB heap dies in ~23 min!</text>

              <rect x="262" y="28" width="215" height="106" rx="8" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="369" y="54" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">3-Bound Sizing Formula</text>
              <text x="369" y="76" fill="#e2e8f0" fontSize="10" textAnchor="middle">Floor: (Rin - Rout) x burst_sec</text>
              <text x="369" y="96" fill="#e2e8f0" fontSize="10" textAnchor="middle">RAM Cap: cap x bytes &lt;= budget</text>
              <text x="369" y="116" fill="#38bdf8" fontSize="10" textAnchor="middle">Latency Cap: W = L / lambda</text>

              <rect x="510" y="28" width="215" height="106" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
              <text x="617" y="54" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">Non-Blocking Producers</text>
              <text x="617" y="76" fill="#e2e8f0" fontSize="10" textAnchor="middle">Kafka poll(): NEVER call put()</text>
              <text x="617" y="96" fill="#e2e8f0" fontSize="10" textAnchor="middle">Use offer() + pause()/resume()</text>
              <text x="617" y="116" fill="#a7f3d0" fontSize="10" textAnchor="middle">Event loop: offer() -&gt; 429/503</text>

              <path d="M 233 81 L 250 81" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#bp-y)" />
              <path d="M 481 81 L 498 81" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#bp-y)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
