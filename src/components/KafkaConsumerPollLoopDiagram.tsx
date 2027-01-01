import React, { useState } from 'react';

export type PollLoopTab = 'poll_lifecycle' | 'auto_commit_myth' | 'timer_matrix';

interface KafkaConsumerPollLoopDiagramProps {
  initialTab?: PollLoopTab;
}

export default function KafkaConsumerPollLoopDiagram({
  initialTab = 'poll_lifecycle',
}: KafkaConsumerPollLoopDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<PollLoopTab>(initialTab);

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .poll-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          Kafka Consumer poll() Internals: Auto-Commit Truth, Group Leader Assignment &amp; KIP-62 Timers
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'poll_lifecycle', label: '1. 6 Steps Inside poll()', color: '#38bdf8' },
            { id: 'auto_commit_myth', label: '2. Auto-Commit: Safe vs Loss', color: '#f87171' },
            { id: 'timer_matrix', label: '3. KIP-62 Dual Timers', color: '#34d399' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as PollLoopTab)}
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

        {activeTab === 'poll_lifecycle' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 190" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="pl-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                <marker id="pl-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
                  </marker>
              </defs>
              <rect x="14" y="14" width="712" height="44" rx="7" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="370" y="34" fill="#a78bfa" fontSize="10.8" fontWeight="700" textAnchor="middle">
                Separate Heartbeat Thread (KIP-62 — NOT inside poll()!)
              </text>
              <text x="370" y="50" fill="#ddd6fe" fontSize="10" textAnchor="middle">
                Sends heartbeat every 3s -&gt; renews session.timeout.ms (45s) | Checks max.poll.interval.ms (5m) -&gt; LeaveGroup if missed!
              </text>

              {[
                { x: 14, w: 108, t: '1. Reset Timer', s: 'max.poll.interval', c: '#38bdf8' },
                { x: 136, w: 108, t: '2. Rebalance', s: 'Join / SyncGroup', c: '#a78bfa' },
                { x: 258, w: 108, t: '3. Auto Commit', s: 'Prior batch >5s', c: '#fbbf24' },
                { x: 380, w: 108, t: '4. Drain Buffer', s: 'max.poll.records', c: '#34d399' },
                { x: 502, w: 108, t: '5. Fetch Net', s: 'If buffer empty', c: '#38bdf8' },
                { x: 624, w: 102, t: '6. Prefetch', s: 'Pipeline next', c: '#34d399' },
              ].map((s) => (
                <g key={s.t}>
                  <rect x={s.x} y={96} width={s.w} height="66" rx="7" fill="#0f172a" stroke={s.c} strokeWidth="1.5" />
                  <text x={s.x + s.w / 2} y={124} fill={s.c} fontSize="10" fontWeight="700" textAnchor="middle">{s.t}</text>
                  <text x={s.x + s.w / 2} y={144} fill="#94a3b8" fontSize="10" textAnchor="middle">{s.s}</text>
                </g>
              ))}
              <path d="M 124 129 L 132 129" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pl-s)" />
              <path d="M 246 129 L 254 129" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pl-s)" />
              <path d="M 368 129 L 376 129" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pl-s)" />
              <path d="M 490 129 L 498 129" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pl-s)" />
              <path d="M 612 129 L 620 129" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pl-s)" />
              <path d="M 68 92 L 68 64" stroke="#a78bfa" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#pl-a)" />
              <text x="370" y="182" fill="#94a3b8" fontSize="10" textAnchor="middle">
                Java KafkaConsumer has NO background auto-commit thread — commit happens synchronously inside poll() step 3!
              </text>
            </svg>
          </div>
        )}

        {activeTab === 'auto_commit_myth' && (
          <div className="poll-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '56% 44%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 490 205" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="ac-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="ac-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>
                <text x="14" y="20" fill="#34d399" fontSize="11" fontWeight="700">Synchronous Loop (Auto-Commit is SAFE!)</text>
                <rect x="14" y="32" width="120" height="44" rx="6" fill="#0f172a" stroke="#34d399" />
                <text x="74" y="58" fill="#e2e8f0" fontSize="10" textAnchor="middle">poll() -&gt; 1000..1499</text>
                <path d="M 138 54 L 164 54" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-g)" />
                <rect x="176" y="32" width="130" height="44" rx="6" fill="#064e3b" stroke="#34d399" />
                <text x="241" y="58" fill="#a7f3d0" fontSize="10" textAnchor="middle">process() finishes 1499</text>
                <path d="M 310 54 L 336 54" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-g)" />
                <rect x="348" y="32" width="128" height="44" rx="6" fill="#0f172a" stroke="#34d399" />
                <text x="412" y="58" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">next poll() commits 1500</text>

                <line x1="14" y1="98" x2="476" y2="98" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />

                <text x="14" y="120" fill="#f87171" fontSize="11" fontWeight="700">Async Pool / pause()+poll() (DATA LOSS!)</text>
                <rect x="14" y="132" width="128" height="46" rx="6" fill="#0f172a" stroke="#f87171" />
                <text x="78" y="159" fill="#e2e8f0" fontSize="10" textAnchor="middle">Hand 1000..1499 to pool</text>
                <path d="M 146 155 L 172 155" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-r)" />
                <rect x="184" y="132" width="136" height="46" rx="6" fill="#2a1a1f" stroke="#f87171" />
                <text x="252" y="151" fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">poll() commits 1500!</text>
                <text x="252" y="167" fill="#e2e8f0" fontSize="10" textAnchor="middle">Pool only done to 1199</text>
                <path d="M 324 155 L 350 155" stroke="#f87171" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-r)" />
                <rect x="362" y="132" width="114" height="46" rx="6" fill="#2a1a1f" stroke="#f87171" />
                <text x="419" y="151" fill="#f87171" fontSize="10" fontWeight="700" textAnchor="middle">OOM Kill -&gt; Restart</text>
                <text x="419" y="167" fill="#fbbf24" fontSize="10" textAnchor="middle">1200..1499 LOST!</text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '11.5px', lineHeight: 1.55 }}>
              <div style={{ color: '#fbbf24', fontWeight: 700, marginBottom: '6px' }}>Java vs librdkafka Warning</div>
              <p style={{ color: '#e2e8f0', margin: '0 0 8px 0' }}>
                In <strong>Java</strong>, auto-commit only runs inside <code style={{ color: '#38bdf8' }}>poll()</code> — so it only loses messages if you hand work to a thread pool / reactive / <code style={{ color: '#f87171' }}>pause()+poll()</code> before finishing the prior batch.
              </p>
              <p style={{ color: '#94a3b8', margin: 0 }}>
                In <strong>librdkafka</strong> (Go, Python, .NET), a real background thread commits every 5s and <code style={{ color: '#f87171' }}>enable.auto.offset.store=true</code> marks offsets on delivery — so disable auto-offset-store immediately!
              </p>
            </div>
          </div>
        )}

        {activeTab === 'timer_matrix' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 165" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="tm-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
              </defs>
              <rect x="14" y="24" width="215" height="114" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="121" y="50" fill="#38bdf8" fontSize="10.8" fontWeight="700" textAnchor="middle">heartbeat.interval.ms</text>
              <text x="121" y="72" fill="#f8fafc" fontSize="14" fontWeight="700" textAnchor="middle">3s default</text>
              <text x="121" y="96" fill="#94a3b8" fontSize="10" textAnchor="middle">Rule: &lt;= 1/3 session.timeout</text>
              <text x="121" y="114" fill="#94a3b8" fontSize="10" textAnchor="middle">(3+ pings absorb brief blip)</text>

              <rect x="262" y="24" width="215" height="114" rx="8" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="369" y="50" fill="#a78bfa" fontSize="10.8" fontWeight="700" textAnchor="middle">session.timeout.ms</text>
              <text x="369" y="72" fill="#f8fafc" fontSize="14" fontWeight="700" textAnchor="middle">45s default (3.0+)</text>
              <text x="369" y="96" fill="#e2e8f0" fontSize="10" textAnchor="middle">Asks: &quot;Is process ALIVE?&quot;</text>
              <text x="369" y="114" fill="#94a3b8" fontSize="10" textAnchor="middle">kill -9, GC pause, net drop</text>

              <rect x="510" y="24" width="215" height="114" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
              <text x="617" y="50" fill="#34d399" fontSize="10.8" fontWeight="700" textAnchor="middle">max.poll.interval.ms</text>
              <text x="617" y="72" fill="#f8fafc" fontSize="14" fontWeight="700" textAnchor="middle">5 min default</text>
              <text x="617" y="96" fill="#a7f3d0" fontSize="10" textAnchor="middle">Asks: &quot;Is consumer KEEPING UP?&quot;</text>
              <text x="617" y="114" fill="#e2e8f0" fontSize="10" textAnchor="middle">Triggers client LeaveGroup</text>

              <path d="M 233 81 L 250 81" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tm-g)" />
              <path d="M 481 81 L 498 81" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tm-g)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
