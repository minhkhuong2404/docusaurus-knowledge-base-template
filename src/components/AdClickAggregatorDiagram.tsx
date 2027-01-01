import React, { useState } from 'react';

export type AdClickTab = 'evolution' | 'scaling_salting' | 'lambda_reconciliation' | 'hmac_dedup' | 'final_design';

interface AdClickAggregatorDiagramProps {
  initialTab?: AdClickTab;
}

export default function AdClickAggregatorDiagram({
  initialTab = 'evolution',
}: AdClickAggregatorDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<AdClickTab>(initialTab);
  const [evoTier, setEvoTier] = useState<'bad' | 'good' | 'great'>('great');

  return (
    <div className="interactive-diagram-container" style={{ fontFamily: 'var(--ifm-font-family-base)' }}>
      <style>{`
        @media (max-width: 768px) {
          .adclick-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <div className="interactive-diagram-header">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          Ad Click Aggregator: Pipeline Evolution, Hot-Shard Salting, Lambda Reconciliation &amp; HMAC Dedup
        </span>
      </div>

      <div style={{ padding: '16px', background: '#0b0f19', color: '#e2e8f0' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { id: 'evolution', label: '1. Bad / Good / Great', color: '#38bdf8' },
            { id: 'scaling_salting', label: '2. Scaling & Key Salting', color: '#fbbf24' },
            { id: 'lambda_reconciliation', label: '3. Lambda Reconciliation', color: '#a78bfa' },
            { id: 'hmac_dedup', label: '4. HMAC Impression Dedup', color: '#f472b6' },
            { id: 'final_design', label: '5. Final Architecture', color: '#34d399' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as AdClickTab)}
              style={{
                flex: 1,
                minWidth: '140px',
                padding: '8px 10px',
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

        {activeTab === 'evolution' && (
          <div className="adclick-grid-responsive" style={{ display: 'grid', gridTemplateColumns: '58% 42%', gap: '16px', alignItems: 'start' }}>
            <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                {(['bad', 'good', 'great'] as const).map((tier) => {
                  const col = tier === 'bad' ? '#f87171' : tier === 'good' ? '#fbbf24' : '#34d399';
                  const lbl = tier === 'bad' ? 'Bad: Same DB' : tier === 'good' ? 'Good: Batch Spark' : 'Great: Flink Stream';
                  return (
                    <button
                      key={tier}
                      onClick={() => setEvoTier(tier)}
                      style={{
                        flex: 1,
                        padding: '6px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: evoTier === tier ? `1.5px solid ${col}` : '1px solid rgba(148,163,184,0.2)',
                        background: evoTier === tier ? `${col}22` : '#0f172a',
                        color: evoTier === tier ? col : '#94a3b8',
                      }}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>

              <svg viewBox="0 0 520 190" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <marker id="ac-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                  <marker id="ac-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                  <marker id="ac-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="ac-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                </defs>

                <rect x="12" y="64" width="102" height="58" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="63" y="88" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Click Svc</text>
                <text x="63" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">10k req/s</text>

                {evoTier === 'bad' ? (
                  <>
                    <path d="M 120 93 L 194 93" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-red)" />
                    <rect x="206" y="56" width="150" height="74" rx="8" fill="#2a1a1f" stroke="#f87171" strokeWidth="1.8" />
                    <text x="281" y="83" fill="#f87171" fontSize="11" fontWeight="700" textAnchor="middle">Single SQL DB</text>
                    <text x="281" y="101" fill="#e2e8f0" fontSize="10" textAnchor="middle">Raw ClickEvents</text>
                    <text x="281" y="117" fill="#fca5a5" fontSize="10" textAnchor="middle">GROUP BY at read</text>
                    <path d="M 362 93 L 402 93" stroke="#f87171" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-red)" />
                    <rect x="414" y="64" width="94" height="58" rx="6" fill="#0f172a" stroke="#f87171" strokeWidth="1.5" />
                    <text x="461" y="88" fill="#f8fafc" fontSize="10" fontWeight="700" textAnchor="middle">Advertiser</text>
                    <text x="461" y="106" fill="#f87171" fontSize="10" textAnchor="middle">Timeout!</text>
                  </>
                ) : null}

                {evoTier === 'good' ? (
                  <>
                    <path d="M 120 93 L 146 93" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-amber)" />
                    <rect x="158" y="64" width="102" height="58" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
                    <text x="209" y="88" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">Cassandra</text>
                    <text x="209" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">LSM writes</text>
                    <path d="M 266 93 L 288 93" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-amber)" />
                    <rect x="300" y="64" width="98" height="58" rx="6" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
                    <text x="349" y="88" fill="#fde68a" fontSize="11" fontWeight="700" textAnchor="middle">Spark 5m</text>
                    <text x="349" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">~300MB batch</text>
                    <path d="M 404 93 L 424 93" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-sky)" />
                    <rect x="436" y="64" width="74" height="58" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                    <text x="473" y="88" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">OLAP</text>
                    <text x="473" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">&lt;1s read</text>
                  </>
                ) : null}

                {evoTier === 'great' ? (
                  <>
                    <path d="M 120 93 L 146 93" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-green)" />
                    <rect x="158" y="64" width="96" height="58" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
                    <text x="206" y="88" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">Kafka</text>
                    <text x="206" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">Key: adId</text>
                    <path d="M 260 93 L 284 93" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-green)" />
                    <rect x="296" y="64" width="104" height="58" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
                    <text x="348" y="88" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">Flink 1m</text>
                    <text x="348" y="106" fill="#a7f3d0" fontSize="10" textAnchor="middle">Watermarks</text>
                    <path d="M 406 93 L 426 93" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ac-sky)" />
                    <rect x="438" y="64" width="72" height="58" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                    <text x="474" y="88" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">OLAP</text>
                    <text x="474" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">ClickHouse</text>
                  </>
                ) : null}

                <text x="260" y="164" fill="#94a3b8" fontSize="10" textAnchor="middle">
                  10M active ads | 10k clicks/sec peak (~100M/day) | 1-min event-time tumbling windows
                </text>
              </svg>
            </div>
            <div style={{ background: '#0c0e17', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)', fontSize: '12px', lineHeight: 1.55 }}>
              <div style={{ color: evoTier === 'bad' ? '#f87171' : evoTier === 'good' ? '#fbbf24' : '#34d399', fontWeight: 700, marginBottom: '6px' }}>
                {evoTier === 'bad'
                  ? 'Why Same-DB Fails Immediately'
                  : evoTier === 'good'
                    ? 'Batch Separation Trade-Off'
                    : 'Why Stream Processing Wins'}
              </div>
              <p style={{ color: '#e2e8f0', margin: 0 }}>
                {evoTier === 'bad'
                  ? '10k raw writes/sec plus ad-hoc GROUP BY scans lock buffer pools and blow past the sub-second query SLA.'
                  : evoTier === 'good'
                    ? 'Cassandra absorbs burst LSM writes; Spark aggregates ~300 MB every 5 min into columnar OLAP. Great simplicity, but 5+ min dashboard lag.'
                    : 'Kafka decouples burst ingestion while Flink maintains in-memory 1-min event-time windows with watermarks and periodic flushes into ClickHouse/Pinot.'}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'scaling_salting' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 195" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="ss-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                </marker>
                <marker id="ss-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
              </defs>
              <rect x="14" y="60" width="136" height="68" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="82" y="88" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Hot Ad Clicks</text>
              <text x="82" y="108" fill="#e2e8f0" fontSize="10" textAnchor="middle">Salt: ad42:0..N</text>

              <rect x="200" y="18" width="138" height="44" rx="6" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="269" y="44" fill="#fde68a" fontSize="10" fontWeight="700" textAnchor="middle">Partition 0 (ad42:0)</text>
              <rect x="200" y="74" width="138" height="44" rx="6" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="269" y="100" fill="#fde68a" fontSize="10" fontWeight="700" textAnchor="middle">Partition 1 (ad42:1)</text>
              <rect x="200" y="130" width="138" height="44" rx="6" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="269" y="156" fill="#fde68a" fontSize="10" fontWeight="700" textAnchor="middle">Partition N (ad42:N)</text>

              <rect x="390" y="56" width="144" height="76" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
              <text x="462" y="84" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">Parallel Flink</text>
              <text x="462" y="102" fill="#a7f3d0" fontSize="10" textAnchor="middle">Strip :salt suffix</text>
              <text x="462" y="118" fill="#a7f3d0" fontSize="10" textAnchor="middle">Sum 1-min counts</text>

              <rect x="582" y="56" width="144" height="76" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="654" y="84" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">ClickHouse OLAP</text>
              <text x="654" y="102" fill="#e2e8f0" fontSize="10" textAnchor="middle">Shard: AdvertiserId</text>
              <text x="654" y="118" fill="#94a3b8" fontSize="10" textAnchor="middle">SummingMergeTree</text>

              <path d="M 156 80 L 188 42" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-amb)" />
              <path d="M 156 94 L 188 94" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-amb)" />
              <path d="M 156 108 L 188 150" stroke="#fbbf24" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-amb)" />
              <path d="M 344 42 L 378 78" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-grn)" />
              <path d="M 344 96 L 378 96" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-grn)" />
              <path d="M 344 150 L 378 112" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-grn)" />
              <path d="M 540 94 L 570 94" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ss-grn)" />
            </svg>
          </div>
        )}

        {activeTab === 'lambda_reconciliation' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 195" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="lr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                </marker>
                <marker id="lr-pur" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
                </marker>
                <marker id="lr-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
              </defs>
              <rect x="14" y="64" width="132" height="62" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="80" y="90" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Kafka Stream</text>
              <text x="80" y="109" fill="#94a3b8" fontSize="10" textAnchor="middle">7-day retention</text>

              <rect x="210" y="20" width="160" height="58" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.6" />
              <text x="290" y="44" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">Speed Layer: Flink</text>
              <text x="290" y="62" fill="#a7f3d0" fontSize="10" textAnchor="middle">1m window; replay &gt; S3 ckpt</text>

              <rect x="210" y="114" width="160" height="58" rx="7" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.6" />
              <text x="290" y="138" fill="#a78bfa" fontSize="11" fontWeight="700" textAnchor="middle">S3 Raw Archive</text>
              <text x="290" y="156" fill="#ddd6fe" fontSize="10" textAnchor="middle">Parquet via Connect Sink</text>

              <rect x="414" y="114" width="136" height="58" rx="7" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.6" />
              <text x="482" y="138" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">Daily Spark Job</text>
              <text x="482" y="156" fill="#ddd6fe" fontSize="10" textAnchor="middle">Reconcile &amp; overwrite</text>

              <rect x="594" y="64" width="132" height="62" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="660" y="90" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">OLAP Serving</text>
              <text x="660" y="109" fill="#e2e8f0" fontSize="10" textAnchor="middle">Audited accuracy</text>

              <path d="M 152 80 L 198 52" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lr-grn)" />
              <path d="M 152 110 L 198 140" stroke="#a78bfa" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lr-pur)" />
              <path d="M 376 143 L 402 143" stroke="#a78bfa" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lr-pur)" />
              <path d="M 376 49 L 582 82" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lr-grn)" />
              <path d="M 556 140 L 584 112" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#lr-sky)" />
            </svg>
          </div>
        )}

        {activeTab === 'hmac_dedup' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 190" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="hd-pnk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f472b6" />
                </marker>
                <marker id="hd-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
                <marker id="hd-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                </marker>
              </defs>
              <rect x="14" y="60" width="144" height="64" rx="7" fill="#0f172a" stroke="#f472b6" strokeWidth="1.6" />
              <text x="86" y="86" fill="#f472b6" fontSize="11" fontWeight="700" textAnchor="middle">Ad Placement Svc</text>
              <text x="86" y="105" fill="#e2e8f0" fontSize="10" textAnchor="middle">Mint impressionId + HMAC</text>

              <rect x="206" y="60" width="150" height="64" rx="7" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="281" y="86" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Click Processor</text>
              <text x="281" y="105" fill="#e2e8f0" fontSize="10" textAnchor="middle">Verify HMAC(impId, adId)</text>

              <rect x="404" y="20" width="150" height="54" rx="7" fill="#064e3b" stroke="#34d399" strokeWidth="1.6" />
              <text x="479" y="43" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">1. Write Kafka FIRST</text>
              <text x="479" y="60" fill="#a7f3d0" fontSize="10" textAnchor="middle">Never lose billable click</text>

              <rect x="404" y="112" width="150" height="54" rx="7" fill="#2a1a28" stroke="#f472b6" strokeWidth="1.6" />
              <text x="479" y="135" fill="#f472b6" fontSize="11" fontWeight="700" textAnchor="middle">2. SET Redis NX TTL</text>
              <text x="479" y="152" fill="#e2e8f0" fontSize="10" textAnchor="middle">100M x 16B = ~1.6 GB/day</text>

              <rect x="598" y="60" width="128" height="64" rx="7" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
              <text x="662" y="86" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle">HTTP 302</text>
              <text x="662" y="105" fill="#a7f3d0" fontSize="10" textAnchor="middle">Redirect target URL</text>

              <path d="M 164 92 L 194 92" stroke="#f472b6" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#hd-pnk)" />
              <path d="M 362 78 L 392 50" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#hd-grn)" />
              <path d="M 362 106 L 392 136" stroke="#f472b6" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#hd-pnk)" />
              <path d="M 560 52 L 588 80" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#hd-sky)" />
            </svg>
          </div>
        )}

        {activeTab === 'final_design' && (
          <div style={{ background: '#0d0f1e', padding: '14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.18)' }}>
            <svg viewBox="0 0 740 205" style={{ width: '100%', height: 'auto' }}>
              <defs>
                <marker id="fd-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                </marker>
                <marker id="fd-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
                <marker id="fd-pur" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
                </marker>
              </defs>
              <rect x="12" y="64" width="110" height="62" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="67" y="88" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">Click Svc</text>
              <text x="67" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">302 + HMAC</text>

              <rect x="150" y="138" width="110" height="44" rx="6" fill="#2a1a28" stroke="#f472b6" strokeWidth="1.5" />
              <text x="205" y="164" fill="#f472b6" fontSize="10" fontWeight="700" textAnchor="middle">Redis Dedup</text>

              <rect x="150" y="64" width="110" height="62" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="205" y="88" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">Kafka (Salted)</text>
              <text x="205" y="106" fill="#94a3b8" fontSize="10" textAnchor="middle">7d retention</text>

              <rect x="292" y="20" width="126" height="54" rx="6" fill="#064e3b" stroke="#34d399" strokeWidth="1.6" />
              <text x="355" y="43" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">Flink (1m Win)</text>
              <text x="355" y="60" fill="#a7f3d0" fontSize="10" textAnchor="middle">Strip salt</text>

              <rect x="292" y="114" width="126" height="54" rx="6" fill="#1e1b2e" stroke="#a78bfa" strokeWidth="1.6" />
              <text x="355" y="137" fill="#a78bfa" fontSize="10" fontWeight="700" textAnchor="middle">S3 + Spark</text>
              <text x="355" y="154" fill="#ddd6fe" fontSize="10" textAnchor="middle">Daily reconcile</text>

              <rect x="454" y="64" width="128" height="62" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="518" y="88" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">OLAP + Rollups</text>
              <text x="518" y="106" fill="#e2e8f0" fontSize="10" textAnchor="middle">1m / 1d / 1w</text>

              <rect x="614" y="64" width="114" height="62" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
              <text x="671" y="88" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">Query API</text>
              <text x="671" y="106" fill="#a7f3d0" fontSize="10" textAnchor="middle">&lt;50 ms SLA</text>

              <path d="M 126 95 L 138 95" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-sky)" />
              <path d="M 106 128 L 142 152" stroke="#38bdf8" strokeWidth="1.6" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-sky)" />
              <path d="M 264 80 L 280 54" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-grn)" />
              <path d="M 264 110 L 280 138" stroke="#a78bfa" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-pur)" />
              <path d="M 422 48 L 444 76" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-grn)" />
              <path d="M 422 140 L 444 112" stroke="#a78bfa" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-pur)" />
              <path d="M 586 95 L 602 95" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#fd-grn)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
