import React, { useState } from 'react';

type DdiaTab = 'scaling' | 'storage' | 'comms';
type ScaleLevel = 'level1' | 'level2' | 'level3';
type StorageWorkload = 'btree' | 'lsm' | 'elasticsearch' | 'timeseries' | 'columnar';
type EncodingFormat = 'json' | 'protobuf' | 'avro';

interface DdiaSystemDesignLessonsDiagramProps {
  initialTab?: DdiaTab;
}

const SCALE_LEVELS: Record<
  ScaleLevel,
  {
    title: string;
    users: string;
    color: string;
    summary: string;
    solved: string[];
    newRisks: string[];
    scores: { reliability: string; scalability: string; maintainability: string };
  }
> = {
  level1: {
    title: 'Level 1: The Universal Core Diagram',
    users: '1 – 1,000 users (MVP / Baseline)',
    color: '#38bdf8',
    summary: 'Every system starts identically: User -> App Server (API) -> Single Database -> Response. Zero premature distributed complexity.',
    solved: [
      'Fastest iteration velocity; straightforward local ACID transactions',
      'Minimal operational surface area (easy for both human engineers and AI coding agents to reason about)'
    ],
    newRisks: [
      'Single Point of Failure (SPOF): if the lone app server or DB host crashes, downtime is 100%',
      'Vertical scaling (CPU/RAM) hits physical hardware and cost ceilings quickly'
    ],
    scores: { reliability: 'Low (SPOF)', scalability: 'Vertical Ceiling', maintainability: 'Highest' }
  },
  level2: {
    title: 'Level 2: Horizontal App Fleet + Load Balancer',
    users: '1K – 100K users (Growth Stage)',
    color: '#2dd4bf',
    summary: 'Add an L7 Load Balancer in front of multiple stateless App Servers. Health checks automatically drain dead nodes.',
    solved: [
      'Eliminates App tier SPOF and enables zero-downtime canary/rolling deployments',
      'Stateless HTTP servers scale horizontally on demand behind health-checked pools'
    ],
    newRisks: [
      'Sessions cannot live in local server RAM (must move to JWT or external store)',
      'Single Primary Database quickly saturates on CPU, IOPS, and HikariCP connection pools'
    ],
    scores: { reliability: 'App HA', scalability: 'Stateless Horizontal', maintainability: 'High' }
  },
  level3: {
    title: 'Level 3: Production Scale (Cache, Replicas, Shards, Search, Queues)',
    users: '100K – 10M+ users (Enterprise Scale)',
    color: '#34d399',
    summary: 'Offload reads via Redis + Read Replicas, partition writes across Shards, route search to Elasticsearch, and buffer async jobs in Kafka.',
    solved: [
      'Redis absorbs hot reads; Read Replicas offload analytical/read QPS; Shards scale write IOPS',
      'Kafka absorbs traffic bursts and isolates downstream outages from user-facing API latency'
    ],
    newRisks: [
      'Replication lag (read-after-write stale reads), cache invalidation storms, cross-shard joins/txs',
      'Exponentially higher operational burden — never jump to Level 3 for 100 users'
    ],
    scores: { reliability: 'Multi-Tier HA', scalability: '10M+ Ready', maintainability: 'Complex Ops' }
  }
};

const STORAGE_WORKLOADS: Record<
  StorageWorkload,
  {
    name: string;
    engine: string;
    color: string;
    readPath: string;
    writePath: string;
    bestFor: string;
    tradeoff: string;
  }
> = {
  btree: {
    name: 'B-Tree (PostgreSQL / MySQL InnoDB / SQLite)',
    engine: 'Page-Based In-Place Engine',
    color: '#38bdf8',
    readPath: 'Root -> Branch -> Leaf traversal across fixed 4–16 KB disk pages in O(log N) (~3–4 hops).',
    writePath: 'Append Write-Ahead Log (WAL) -> mutate target leaf page in Buffer Pool (random I/O + page splits on full pages).',
    bestFor: 'Read-heavy OLTP workloads, point lookups, range scans, and strict relational ACID updates.',
    tradeoff: 'Random-write amplification and page fragmentation slow down high-ingest write streams.'
  },
  lsm: {
    name: 'LSM-Tree (Cassandra / RocksDB / ScyllaDB)',
    engine: 'Append-Only Log-Structured Merge Tree',
    color: '#34d399',
    readPath: 'Checks MemTable -> Immutable MemTable -> Bloom Filters + multiple SSTable levels (read amplification without compaction).',
    writePath: 'Append WAL -> O(log N) RAM insert into sorted MemTable -> flush sequential immutable SSTables + background compaction.',
    bestFor: 'Write-heavy workloads: clickstreams, telemetry, event ingestion, chat logs, high-throughput time series.',
    tradeoff: 'Background compaction spikes I/O & tail latency (p99), and point reads can touch multiple SSTable files.'
  },
  elasticsearch: {
    name: 'Full-Text Search (Elasticsearch / OpenSearch)',
    engine: 'Inverted Index + DocValues',
    color: '#fbbf24',
    readPath: 'Tokenizes query terms ("distributed") and intersects inverted postings lists `[doc1, doc42, doc99]` with BM25 scoring.',
    writePath: 'Indexes documents into immutable Lucene segments; near-real-time refresh interval (default 1s).',
    bestFor: 'Keyword matching, fuzzy search, autocomplete, relevance ranking, and faceted filtering.',
    tradeoff: 'Eventual consistency (not a primary system of record); high heap/page-cache RAM appetite.'
  },
  timeseries: {
    name: 'Time-Series DB (InfluxDB / TimescaleDB / Prometheus)',
    engine: 'Time-Partitioned Chunks + Gorilla Compression',
    color: '#a78bfa',
    readPath: 'Prunes irrelevant time chunks immediately (`WHERE time > NOW() - 5m`) and scans dense sorted float arrays.',
    writePath: 'Appends timestamped metric tuples in bulk batches compressed via delta-of-delta + XOR encoding.',
    bestFor: 'Metrics, IoT sensors, APM observability dashboards, and continuous downsampling rollups.',
    tradeoff: 'Poor fit for high-cardinality arbitrary updates/deletes or relational foreign-key joins.'
  },
  columnar: {
    name: 'Columnar Analytics (ClickHouse / BigQuery / Snowflake)',
    engine: 'Column-Oriented Vectorized Store',
    color: '#f97316',
    readPath: 'Reads ONLY the 2 queried columns (`amount, country`) from disk with SIMD vectorized scans, skipping 48 unused columns.',
    writePath: 'Batches thousands of rows into compressed column blocks sorted by MergeTree primary key.',
    bestFor: 'OLAP aggregations (`SUM`, `AVG`, `COUNT` across 1B rows) and business intelligence dashboards.',
    tradeoff: 'Terrible for single-row OLTP updates/deletes (`UPDATE users SET email=... WHERE id=42`).'
  }
};

const ENCODING_FORMATS: Record<
  EncodingFormat,
  {
    name: string;
    bytes: number;
    maxBytes: number;
    color: string;
    detail: string;
    trap: string;
  }
> = {
  json: {
    name: 'JSON (Text Encoding)',
    bytes: 81,
    maxBytes: 90,
    color: '#fbbf24',
    detail: 'Human-readable with repeated field names ("userName", "favoriteNumber") on every payload. ~2.5x larger than binary.',
    trap: 'JavaScript parses numbers as 64-bit IEEE-754 floats (safe integer cap 2^53 - 1) — silently corrupting 64-bit Snowflake IDs unless serialized as Strings.'
  },
  protobuf: {
    name: 'Protocol Buffers (gRPC)',
    bytes: 33,
    maxBytes: 90,
    color: '#38bdf8',
    detail: 'Replaces string field keys with compact varint field tags (`1`, `2`, `3`). Ideal for low-latency internal service-to-service RPC.',
    trap: 'Changing a field tag number (`= 2` -> `= 5`) or reusing a deleted tag corrupts backward/forward compatibility during rolling deployments.'
  },
  avro: {
    name: 'Apache Avro (Streaming)',
    bytes: 32,
    maxBytes: 90,
    color: '#34d399',
    detail: 'Strips even field tags from payloads; relies on writer/reader schema negotiation (via Schema Registry ID header) across billions of Kafka events.',
    trap: 'Adding non-nullable fields without default values breaks Schema Registry compatibility checks when older producers are still rolling out.'
  }
};

export default function DdiaSystemDesignLessonsDiagram({
  initialTab = 'scaling'
}: DdiaSystemDesignLessonsDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<DdiaTab>(initialTab);
  const [scaleLevel, setScaleLevel] = useState<ScaleLevel>('level3');
  const [workload, setWorkload] = useState<StorageWorkload>('lsm');
  const [encoding, setEncoding] = useState<EncodingFormat>('protobuf');
  const [activeGate, setActiveGate] = useState<number>(1);

  const levelInfo = SCALE_LEVELS[scaleLevel];
  const workloadInfo = STORAGE_WORKLOADS[workload];
  const encodingInfo = ENCODING_FORMATS[encoding];

  const rolloutGates = [
    {
      title: '1. Staging Parity',
      color: '#38bdf8',
      note: 'Replicate production topology & config shapes before live traffic sees changes.'
    },
    {
      title: '2. Canary 5% -> 20% -> 50%',
      color: '#fbbf24',
      note: 'Blasts only 5% instead of CrowdStrike’s 100% simultaneous global rollout.'
    },
    {
      title: '3. Instant One-Click Rollback',
      color: '#34d399',
      note: 'Revert binary & schema-compatible config within seconds when error rate ticks up.'
    },
    {
      title: '4. Proactive Telemetry',
      color: '#a78bfa',
      note: 'Alert on p99 latency, 5xx burn rate, and DNS/race anomalies before users tweet.'
    }
  ];

  return (
    <div className="interactive-diagram-container">
      <style>{`
        .ddia-split {
          display: grid;
          grid-template-columns: 58% 42%;
          gap: 1rem;
          align-items: start;
        }
        .ddia-even {
          display: grid;
          grid-template-columns: 50% 50%;
          gap: 1rem;
          align-items: start;
        }
        @media (max-width: 768px) {
          .ddia-split,
          .ddia-even {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Header */}
      <div className="interactive-diagram-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
          </svg>
          <span style={{ fontWeight: 700, fontSize: '1.02rem', color: '#34d399' }}>
            DDIA 11-Lesson System Design Blueprint — Interactive Explorer
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'scaling', label: '3-Level Scaling Ladder' },
              { id: 'storage', label: 'B-Tree vs LSM & Specialized DBs' },
              { id: 'comms', label: 'Wire Encoding & Safety Gates' }
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: '8px',
                  border: active ? '1px solid #34d399' : '1px solid rgba(148, 163, 184, 0.25)',
                  background: active ? 'rgba(52, 211, 153, 0.16)' : '#0c0e17',
                  color: active ? '#34d399' : '#e2e8f0',
                  fontSize: '0.8rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer'
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: SCALING LADDER */}
      {activeTab === 'scaling' && (
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
            {(['level1', 'level2', 'level3'] as const).map((lvl) => {
              const info = SCALE_LEVELS[lvl];
              const active = scaleLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setScaleLevel(lvl)}
                  style={{
                    padding: '0.35rem 0.8rem',
                    borderRadius: '8px',
                    border: active ? `1px solid ${info.color}` : '1px solid rgba(148,163,184,0.25)',
                    background: active ? 'rgba(56, 189, 248, 0.14)' : '#0c0e17',
                    color: active ? info.color : '#e2e8f0',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {info.title.split(':')[0]} ({info.users.split(' ')[0]})
                </button>
              );
            })}
          </div>

          <div className="ddia-split">
            <div style={{ background: '#0d0f1e', borderRadius: '12px', padding: '0.8rem', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 620 300" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <defs>
                  <marker id="ddia-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="ddia-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="ddia-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                  <marker id="ddia-arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
                  </marker>
                </defs>

                {/* User node */}
                <rect x="14" y="108" width="88" height="58" rx="10" fill="#0c0e17" stroke="#38bdf8" strokeWidth="1.8" />
                <text x="58" y="134" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Clients</text>
                <text x="58" y="151" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Web / Mobile</text>

                {/* Level 2+: Load Balancer */}
                {scaleLevel !== 'level1' ? (
                  <>
                    <path d="M 106 137 L 136 137" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-blue)" />
                    <rect x="142" y="102" width="96" height="70" rx="10" fill="rgba(45, 212, 191, 0.14)" stroke="#2dd4bf" strokeWidth="2" />
                    <text x="190" y="132" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">L7 Load</text>
                    <text x="190" y="148" textAnchor="middle" fill="#2dd4bf" fontSize="11.5" fontWeight="700">Balancer</text>
                    <path d="M 242 124 L 274 86" stroke="#2dd4bf" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-green)" />
                    <path d="M 242 150 L 274 186" stroke="#2dd4bf" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-green)" />
                  </>
                ) : (
                  <path d="M 106 137 L 274 137" stroke="#38bdf8" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-blue)" />
                )}

                {/* App Server(s) */}
                {scaleLevel === 'level1' ? (
                  <rect x="280" y="105" width="128" height="64" rx="10" fill="#0c0e17" stroke="#38bdf8" strokeWidth="2" />
                ) : (
                  <>
                    <rect x="280" y="54" width="122" height="54" rx="10" fill="#0c0e17" stroke="#34d399" strokeWidth="1.8" />
                    <text x="341" y="79" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">App Server #1</text>
                    <text x="341" y="96" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Stateless API</text>

                    <rect x="280" y="158" width="122" height="54" rx="10" fill="#0c0e17" stroke="#34d399" strokeWidth="1.8" />
                    <text x="341" y="183" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">App Server #2..N</text>
                    <text x="341" y="200" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Auto-Scaled Fleet</text>
                  </>
                )}

                {scaleLevel === 'level1' && (
                  <>
                    <text x="344" y="134" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Single App Server</text>
                    <text x="344" y="152" textAnchor="middle" fill="#94a3b8" fontSize="10.5">API + Business Logic</text>
                  </>
                )}

                {/* Primary DB */}
                <rect x="460" y="105" width="144" height="64" rx="10" fill="#0c0e17" stroke="#38bdf8" strokeWidth="2" />
                <text x="532" y="132" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                  {scaleLevel === 'level3' ? 'Primary DB (Shards)' : 'Single Primary DB'}
                </text>
                <text x="532" y="150" textAnchor="middle" fill="#94a3b8" fontSize="10.5">PostgreSQL / ACID</text>

                {scaleLevel === 'level1' && (
                  <path d="M 412 137 L 454 137" stroke="#38bdf8" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-blue)" />
                )}

                {scaleLevel !== 'level1' && (
                  <>
                    <path d="M 406 86 L 454 126" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-blue)" />
                    <path d="M 406 182 L 454 148" stroke="#38bdf8" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-blue)" />
                  </>
                )}

                {/* Level 3 Extras: Cache, Replicas, Search, Kafka */}
                {scaleLevel === 'level3' && (
                  <>
                    <rect x="460" y="16" width="144" height="54" rx="10" fill="rgba(251, 191, 36, 0.14)" stroke="#fbbf24" strokeWidth="1.8" />
                    <text x="532" y="40" textAnchor="middle" fill="#fbbf24" fontSize="11.5" fontWeight="700">Redis Cache Tier</text>
                    <text x="532" y="57" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">Hot Reads (Sub-ms)</text>
                    <path d="M 406 68 L 454 46" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-amber)" />

                    <rect x="460" y="196" width="144" height="44" rx="9" fill="#0c0e17" stroke="#a78bfa" strokeWidth="1.6" />
                    <text x="532" y="216" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontWeight="700">Read Replicas + Search</text>
                    <text x="532" y="231" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Elasticsearch / Followers</text>
                    <path d="M 532 172 L 532 192" stroke="#a78bfa" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-purple)" />

                    <rect x="272" y="242" width="332" height="44" rx="9" fill="rgba(52, 211, 153, 0.12)" stroke="#34d399" strokeWidth="1.8" />
                    <text x="438" y="262" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">Kafka Message Queue + Async Workers</text>
                    <text x="438" y="277" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">Buffers bursts &amp; decouples emails, uploads, CDC</text>
                    <path d="M 341 215 L 341 238" stroke="#34d399" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-arr-green)" />
                  </>
                )}
              </svg>
            </div>

            <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '1rem', border: `1px solid ${levelInfo.color}` }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: levelInfo.color }}>{levelInfo.users}</div>
              <h4 style={{ margin: '0.2rem 0 0.5rem', color: '#ffffff', fontSize: '1.02rem' }}>{levelInfo.title}</h4>
              <p style={{ margin: '0 0 0.75rem', color: '#e2e8f0', fontSize: '0.84rem', lineHeight: 1.5 }}>{levelInfo.summary}</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem', marginBottom: '0.8rem' }}>
                <div style={{ padding: '0.45rem', borderRadius: '8px', background: '#090b14', border: '1px solid rgba(148,163,184,0.2)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>RELIABILITY</div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399' }}>{levelInfo.scores.reliability}</div>
                </div>
                <div style={{ padding: '0.45rem', borderRadius: '8px', background: '#090b14', border: '1px solid rgba(148,163,184,0.2)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>SCALABILITY</div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8' }}>{levelInfo.scores.scalability}</div>
                </div>
                <div style={{ padding: '0.45rem', borderRadius: '8px', background: '#090b14', border: '1px solid rgba(148,163,184,0.2)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>MAINTAINABILITY</div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fbbf24' }}>{levelInfo.scores.maintainability}</div>
                </div>
              </div>

              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399', marginBottom: '0.25rem' }}>PROBLEMS SOLVED</div>
              <ul style={{ margin: '0 0 0.65rem', paddingLeft: '1.1rem', color: '#e2e8f0', fontSize: '0.82rem', lineHeight: 1.45 }}>
                {levelInfo.solved.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>

              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f87171', marginBottom: '0.25rem' }}>NEW TRADE-OFFS / RISKS</div>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', color: '#e2e8f0', fontSize: '0.82rem', lineHeight: 1.45 }}>
                {levelInfo.newRisks.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STORAGE ENGINES */}
      {activeTab === 'storage' && (
        <div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
            {(['btree', 'lsm', 'elasticsearch', 'timeseries', 'columnar'] as const).map((w) => {
              const info = STORAGE_WORKLOADS[w];
              const active = workload === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWorkload(w)}
                  style={{
                    padding: '0.32rem 0.7rem',
                    borderRadius: '8px',
                    border: active ? `1px solid ${info.color}` : '1px solid rgba(148,163,184,0.25)',
                    background: active ? 'rgba(56, 189, 248, 0.14)' : '#0c0e17',
                    color: active ? info.color : '#e2e8f0',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {info.name.split(' (')[0]}
                </button>
              );
            })}
          </div>

          <div className="ddia-split">
            <div style={{ background: '#0d0f1e', borderRadius: '12px', padding: '0.8rem', border: '1px solid rgba(148,163,184,0.18)' }}>
              <svg viewBox="0 0 600 260" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <defs>
                  <marker id="ddia-st-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="ddia-st-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                </defs>

                {/* B-Tree Box */}
                <rect x="16" y="16" width="272" height="228" rx="10" fill={workload === 'btree' ? 'rgba(56, 189, 248, 0.12)' : '#0c0e17'} stroke="#38bdf8" strokeWidth={workload === 'btree' ? 2.4 : 1.3} />
                <text x="152" y="40" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">B-Tree Engine (Read-Optimized)</text>

                <rect x="108" y="54" width="88" height="32" rx="6" fill="#090b14" stroke="#38bdf8" strokeWidth="1.2" />
                <text x="152" y="74" textAnchor="middle" fill="#ffffff" fontSize="10.5">Root Page (16KB)</text>

                <path d="M 134 90 L 96 118" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-st-blue)" />
                <path d="M 170 90 L 208 118" stroke="#38bdf8" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-st-blue)" />

                <rect x="34" y="122" width="102" height="32" rx="6" fill="#090b14" stroke="#38bdf8" strokeWidth="1.2" />
                <text x="85" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">Leaf [A..M]</text>
                <rect x="168" y="122" width="102" height="32" rx="6" fill="#090b14" stroke="#38bdf8" strokeWidth="1.2" />
                <text x="219" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">Leaf [N..Z] Split!</text>

                <rect x="34" y="178" width="236" height="48" rx="7" fill="#090b14" stroke="rgba(56,189,248,0.45)" strokeWidth="1.2" />
                <text x="152" y="198" textAnchor="middle" fill="#93c5fd" fontSize="10.5" fontWeight="700">WAL + Random Page Update In-Place</text>
                <text x="152" y="215" textAnchor="middle" fill="#94a3b8" fontSize="10.5">3-4 hops for 100M rows (Postgres/MySQL)</text>

                {/* LSM-Tree Box */}
                <rect x="312" y="16" width="272" height="228" rx="10" fill={workload === 'lsm' ? 'rgba(52, 211, 153, 0.12)' : '#0c0e17'} stroke="#34d399" strokeWidth={workload === 'lsm' ? 2.4 : 1.3} />
                <text x="448" y="40" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">LSM-Tree Engine (Write-Optimized)</text>

                <rect x="332" y="54" width="112" height="36" rx="6" fill="#090b14" stroke="#34d399" strokeWidth="1.2" />
                <text x="388" y="75" textAnchor="middle" fill="#ffffff" fontSize="10.5">WAL (Sequential)</text>

                <rect x="456" y="54" width="112" height="36" rx="6" fill="#090b14" stroke="#34d399" strokeWidth="1.2" />
                <text x="512" y="75" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">MemTable (RAM)</text>

                <path d="M 448 94 L 448 122" stroke="#34d399" strokeWidth="1.8" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#ddia-st-green)" />

                <rect x="332" y="126" width="236" height="44" rx="6" fill="#090b14" stroke="#34d399" strokeWidth="1.2" />
                <text x="450" y="145" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">Immutable SSTables (L0 -&gt; L1 -&gt; L2)</text>
                <text x="450" y="161" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Sorted Disk Segments + Bloom Filters</text>

                <rect x="332" y="182" width="236" height="44" rx="7" fill="#090b14" stroke="rgba(52,211,153,0.45)" strokeWidth="1.2" />
                <text x="450" y="201" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="700">Background Merge &amp; Compaction</text>
                <text x="450" y="217" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Zero random write locks on ingest</text>
              </svg>
            </div>

            <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '1rem', border: `1px solid ${workloadInfo.color}` }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: workloadInfo.color }}>{workloadInfo.engine}</div>
              <h4 style={{ margin: '0.2rem 0 0.65rem', color: '#ffffff', fontSize: '1rem' }}>{workloadInfo.name}</h4>

              <div style={{ marginBottom: '0.55rem', fontSize: '0.83rem', color: '#e2e8f0', lineHeight: 1.45 }}>
                <strong style={{ color: '#38bdf8' }}>Read Mechanics:</strong> {workloadInfo.readPath}
              </div>
              <div style={{ marginBottom: '0.55rem', fontSize: '0.83rem', color: '#e2e8f0', lineHeight: 1.45 }}>
                <strong style={{ color: '#34d399' }}>Write Mechanics:</strong> {workloadInfo.writePath}
              </div>
              <div style={{ marginBottom: '0.55rem', fontSize: '0.83rem', color: '#e2e8f0', lineHeight: 1.45 }}>
                <strong style={{ color: '#fbbf24' }}>Ideal Workload:</strong> {workloadInfo.bestFor}
              </div>
              <div style={{ padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'rgba(248, 113, 113, 0.08)', borderLeft: '3px solid #f87171', fontSize: '0.82rem', color: '#e2e8f0' }}>
                <strong style={{ color: '#f87171' }}>Production Trade-Off:</strong> {workloadInfo.tradeoff}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WIRE ENCODING & 4-GATE SAFETY */}
      {activeTab === 'comms' && (
        <div className="ddia-even">
          {/* Left: Wire Encoding Payload Bar */}
          <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '1rem', border: '1px solid rgba(56, 189, 248, 0.35)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.5rem' }}>
              LESSON 11: WIRE ENCODING SIZE (KLEPPMANN BENCHMARK)
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
              {(['json', 'protobuf', 'avro'] as const).map((fmt) => {
                const f = ENCODING_FORMATS[fmt];
                const active = encoding === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setEncoding(fmt)}
                    style={{
                      padding: '0.28rem 0.65rem',
                      borderRadius: '6px',
                      border: active ? `1px solid ${f.color}` : '1px solid rgba(148,163,184,0.25)',
                      background: active ? 'rgba(56,189,248,0.16)' : '#090b14',
                      color: active ? f.color : '#e2e8f0',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {fmt.toUpperCase()} ({f.bytes}B)
                  </button>
                );
              })}
            </div>

            {(['json', 'protobuf', 'avro'] as const).map((fmt) => {
              const f = ENCODING_FORMATS[fmt];
              const widthPct = Math.round((f.bytes / f.maxBytes) * 100);
              return (
                <div key={fmt} style={{ marginBottom: '0.55rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#e2e8f0', marginBottom: '0.2rem' }}>
                    <span>{f.name}</span>
                    <strong style={{ color: f.color }}>{f.bytes} bytes</strong>
                  </div>
                  <div style={{ width: '100%', height: '10px', borderRadius: '999px', background: '#090b14', overflow: 'hidden', border: '1px solid rgba(148,163,184,0.2)' }}>
                    <div style={{ width: `${widthPct}%`, height: '100%', background: f.color, transition: 'width 0.25s ease' }} />
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: '0.75rem', padding: '0.7rem', borderRadius: '8px', background: '#090b14', borderLeft: `3px solid ${encodingInfo.color}`, fontSize: '0.82rem', color: '#e2e8f0', lineHeight: 1.45 }}>
              <div style={{ marginBottom: '0.35rem' }}>{encodingInfo.detail}</div>
              <div style={{ color: '#fca5a5' }}>
                <strong>Gotcha:</strong> {encodingInfo.trap}
              </div>
            </div>
          </div>

          {/* Right: 4-Gate Production Safety */}
          <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '1rem', border: '1px solid rgba(52, 211, 153, 0.35)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399', marginBottom: '0.5rem' }}>
              LESSON 4: 4-GATE SAFE ROLLOUT PIPELINE
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {rolloutGates.map((g, idx) => {
                const selected = activeGate === idx;
                return (
                  <button
                    key={g.title}
                    type="button"
                    onClick={() => setActiveGate(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '8px',
                      border: selected ? `1px solid ${g.color}` : '1px solid rgba(148,163,184,0.2)',
                      background: selected ? 'rgba(52, 211, 153, 0.12)' : '#090b14',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: g.color }}>{g.title}</div>
                    <div style={{ fontSize: '0.79rem', color: '#e2e8f0', marginTop: '0.15rem' }}>{g.note}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
