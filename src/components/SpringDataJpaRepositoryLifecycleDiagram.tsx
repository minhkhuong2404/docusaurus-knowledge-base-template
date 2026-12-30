import React, { useEffect, useState } from 'react';

type TabKey = 'hierarchy' | 'proxy' | 'flush';

interface HierarchyNode {
  id: string;
  name: string;
  subtitle: string;
  y: number;
  accent: string;
  returnType: string;
  methods: string[];
  guidance: string;
  gotcha: string;
}

const HIERARCHY_NODES: HierarchyNode[] = [
  {
    id: 'repository',
    name: 'Repository<T, ID>',
    subtitle: 'Marker interface (0 methods)',
    y: 20,
    accent: '#94a3b8',
    returnType: 'Custom only',
    methods: ['No built-in methods — explicitly declare only what you expose'],
    guidance:
      'Use when enforcing strict Interface Segregation (e.g., a read-only or append-only repository that must never expose deleteAll()).',
    gotcha:
      'Without @NoRepositoryBean on custom base interfaces, Spring attempts to instantiate a proxy for them at startup.',
  },
  {
    id: 'crud',
    name: 'CrudRepository<T, ID>',
    subtitle: 'Basic CRUD · returns Iterable<T>',
    y: 96,
    accent: '#38bdf8',
    returnType: 'Iterable<T> / Optional<T>',
    methods: ['save(S)', 'findById(ID)', 'findAll()', 'deleteById(ID)', 'count()'],
    guidance:
      'Store-agnostic CRUD contract shared across JPA, MongoDB, Redis, and JDBC modules.',
    gotcha:
      'findAll() returns Iterable<T> (requires conversion for Streams) — Spring Data 3.x added ListCrudRepository returning List<T>.',
  },
  {
    id: 'paging',
    name: 'PagingAndSortingRepository<T, ID>',
    subtitle: 'Pagination & Sort (Pageable / Sort)',
    y: 172,
    accent: '#a78bfa',
    returnType: 'Page<T> / Iterable<T>',
    methods: ['findAll(Sort)', 'findAll(Pageable)'],
    guidance:
      'Adds SQL ORDER BY and LIMIT/OFFSET pagination. Note: in Spring Data 3.x it no longer extends CrudRepository directly.',
    gotcha:
      'Page<T> fires an extra COUNT(*) query on every request — use Slice<T> for infinite scroll to skip total count.',
  },
  {
    id: 'list-paging',
    name: 'ListPagingAndSortingRepository<T, ID>',
    subtitle: 'Spring Data 3.x · returns List<T>',
    y: 248,
    accent: '#fbbf24',
    returnType: 'List<T> / Page<T>',
    methods: ['List<T> findAll(Sort)', 'Page<T> findAll(Pageable)'],
    guidance:
      'Introduced in Spring Data 3.0 to provide ergonomic Java List return types without pulling in JPA-specific flush semantics.',
    gotcha:
      'Avoid calling findAll(Sort) on unbounded tables — always cap results with Pageable in production.',
  },
  {
    id: 'jpa',
    name: 'JpaRepository<T, ID>',
    subtitle: 'JPA-specific: flush, batch delete, getReferenceById',
    y: 324,
    accent: '#34d399',
    returnType: 'List<T> / T',
    methods: ['flush()', 'saveAndFlush(S)', 'deleteAllInBatch()', 'getReferenceById(ID)'],
    guidance:
      'Full JPA + Hibernate power: combines ListCrudRepository, ListPagingAndSortingRepository, and QueryByExampleExecutor.',
    gotcha:
      'Calling saveAndFlush() in a loop destroys JDBC batching and forces an immediate DB roundtrip on every iteration.',
  },
];

interface ProxyStep {
  id: number;
  title: string;
  phase: 'Startup' | 'Runtime';
  color: string;
  detail: string;
  internals: string;
}

const PROXY_STEPS: ProxyStep[] = [
  {
    id: 1,
    title: '@EnableJpaRepositories Scan',
    phase: 'Startup',
    color: '#38bdf8',
    detail: 'Spring scans base packages for interfaces extending Repository<T, ID>.',
    internals: 'JpaRepositoriesRegistrar parses metadata without requiring any concrete class implementation.',
  },
  {
    id: 2,
    title: 'JpaRepositoryFactoryBean',
    phase: 'Startup',
    color: '#a78bfa',
    detail: 'Registers a FactoryBean definition in the ApplicationContext for each repository interface.',
    internals: 'Wires the shared EntityManager proxy (SharedEntityManagerCreator) bound to the current transaction thread.',
  },
  {
    id: 3,
    title: 'JdkDynamicAopProxy Creation',
    phase: 'Startup',
    color: '#fbbf24',
    detail: 'Generates a JDK Dynamic Proxy at runtime implementing your repository interface.',
    internals: 'Wraps method invocations with TransactionInterceptor and PersistenceExceptionTranslationInterceptor.',
  },
  {
    id: 4,
    title: 'Method Routing (CRUD vs @Query)',
    phase: 'Runtime',
    color: '#34d399',
    detail: 'Built-in CRUD routes to SimpleJpaRepository; derived/@Query routes to QueryExecutor.',
    internals: 'PartTreeJpaQuery parses method names into an AST at startup; SimpleJpaQuery compiles JPQL.',
  },
  {
    id: 5,
    title: 'EntityManager -> JDBC / DB',
    phase: 'Runtime',
    color: '#2dd4bf',
    detail: 'Executes via Hibernate Session, L1 PersistenceContext, ActionQueue, and HikariCP.',
    internals: 'Defers INSERT/UPDATE/DELETE until flush or commit so Hibernate can batch writes and dirty-check.',
  },
];

export default function SpringDataJpaRepositoryLifecycleDiagram({
  initialTab = 'hierarchy',
}: {
  initialTab?: TabKey;
}): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('jpa');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing) return;
    if (activeStep >= PROXY_STEPS.length) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStep((s) => s + 1);
    }, 1100);
    return () => clearTimeout(timer);
  }, [playing, activeStep]);

  const handleAnimate = () => {
    setActiveTab('proxy');
    setActiveStep(1);
    setPlaying(true);
  };

  const selectedNode = HIERARCHY_NODES.find((n) => n.id === selectedNodeId) || HIERARCHY_NODES[4];
  const currentStep = PROXY_STEPS.find((s) => s.id === activeStep) || PROXY_STEPS[0];

  return (
    <div
      className="interactive-diagram-container"
      style={{ fontFamily: 'var(--ifm-font-family-base)' }}
    >
      <style>{`
        .jpa-repo-split {
          display: grid;
          grid-template-columns: 58% 42%;
          gap: 16px;
          align-items: start;
        }
        @media (max-width: 768px) {
          .jpa-repo-split {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Header Bar */}
      <div className="interactive-diagram-header">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#34d399"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14a9 3 0 0 0 18 0V5" />
          <path d="M3 12a9 3 0 0 0 18 0" />
        </svg>
        <span style={{ color: '#34d399', fontWeight: 700 }}>
          Spring Data JPA — Repository Abstractions &amp; Runtime Proxy Mechanics
        </span>
        {activeTab === 'proxy' && (
          <button
            type="button"
            onClick={handleAnimate}
            disabled={playing}
            style={{
              marginLeft: 'auto',
              padding: '6px 14px',
              borderRadius: '8px',
              border: '1px solid #38bdf850',
              background: playing ? 'rgba(255,255,255,0.06)' : '#38bdf818',
              color: playing ? '#94a3b8' : '#38bdf8',
              fontWeight: 700,
              fontSize: '12px',
              cursor: playing ? 'not-allowed' : 'pointer',
            }}
          >
            {playing ? 'Animating...' : 'Animate Pipeline'}
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          { id: 'hierarchy' as const, label: '1. Interface Hierarchy', color: '#34d399' },
          { id: 'proxy' as const, label: '2. Runtime Proxy Pipeline', color: '#38bdf8' },
          { id: 'flush' as const, label: '3. save() vs saveAndFlush()', color: '#fbbf24' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveTab(tab.id);
              }}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                border: isActive ? `1.5px solid ${tab.color}` : '1px solid rgba(255,255,255,0.12)',
                background: isActive ? `${tab.color}18` : 'rgba(255,255,255,0.03)',
                color: isActive ? tab.color : '#cbd5e1',
                transition: 'all 0.18s ease',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: INTERFACE HIERARCHY */}
      {activeTab === 'hierarchy' && (
        <div className="jpa-repo-split">
          <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ padding: '10px' }}>
            <svg viewBox="0 0 460 398" className="interactive-diagram-svg">
              <defs>
                <marker id="jpa-h-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
                <marker id="jpa-h-arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94a3b8" />
                </marker>
              </defs>

              {/* Inheritance arrows (bottom-up extends) */}
              {HIERARCHY_NODES.slice(1).map((node, idx) => {
                const parent = HIERARCHY_NODES[idx];
                const selectedIdx = HIERARCHY_NODES.findIndex((n) => n.id === selectedNodeId);
                const isHighlighted = idx < selectedIdx;
                return (
                  <g key={`edge-${node.id}`}>
                    <line
                      x1="230"
                      y1={node.y - 4}
                      x2="230"
                      y2={parent.y + 56}
                      stroke={isHighlighted ? '#34d399' : '#94a3b8'}
                      strokeWidth={isHighlighted ? 2.4 : 1.6}
                      markerEnd={isHighlighted ? 'url(#jpa-h-arrow)' : 'url(#jpa-h-arrow-muted)'}
                      className="interactive-diagram-flowing-path"
                    />
                    <text
                      x="242"
                      y={parent.y + 68}
                      fill={isHighlighted ? '#34d399' : '#94a3b8'}
                      fontSize="10.5"
                      fontWeight="600"
                    >
                      extends
                    </text>
                  </g>
                );
              })}

              {/* Interface Nodes */}
              {HIERARCHY_NODES.map((node) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x="38"
                      y={node.y}
                      width="384"
                      height="52"
                      rx="10"
                      fill={isSelected ? `${node.accent}22` : 'rgba(15, 23, 42, 0.88)'}
                      stroke={isSelected ? node.accent : 'rgba(148, 163, 184, 0.32)'}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <text
                      x="54"
                      y={node.y + 22}
                      fill={isSelected ? '#ffffff' : '#e2e8f0'}
                      fontSize="12.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {node.name}
                    </text>
                    <text
                      x="54"
                      y={node.y + 40}
                      fill="#94a3b8"
                      fontSize="10.5"
                    >
                      {node.subtitle}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Inspection Details Card */}
          <div className="interactive-diagram-details-card">
            <div className="interactive-diagram-card-header">
              <span
                className="interactive-diagram-indicator-dot"
                style={{ color: selectedNode.accent }}
              />
              <h3 style={{ color: selectedNode.accent, fontSize: '1rem' }}>{selectedNode.name}</h3>
            </div>
            <div
              style={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: '999px',
                background: `${selectedNode.accent}18`,
                border: `1px solid ${selectedNode.accent}50`,
                color: selectedNode.accent,
                marginBottom: '10px',
              }}
            >
              Returns: {selectedNode.returnType}
            </div>
            <p style={{ marginBottom: '10px' }}>{selectedNode.guidance}</p>
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
              Key Methods:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
              {selectedNode.methods.map((m) => (
                <code
                  key={m}
                  style={{
                    fontSize: '11px',
                    color: '#e2e8f0',
                    background: 'rgba(255,255,255,0.07)',
                    padding: '2px 7px',
                    borderRadius: '5px',
                  }}
                >
                  {m}
                </code>
              ))}
            </div>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(248, 113, 113, 0.1)',
                border: '1px solid rgba(248, 113, 113, 0.32)',
                fontSize: '12px',
                color: '#fca5a5',
                lineHeight: 1.5,
              }}
            >
              <strong style={{ color: '#f87171' }}>Production Gotcha: </strong>
              {selectedNode.gotcha}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RUNTIME PROXY PIPELINE */}
      {activeTab === 'proxy' && (
        <div className="jpa-repo-split">
          <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ padding: '12px' }}>
            <svg viewBox="0 0 540 340" className="interactive-diagram-svg">
              <defs>
                <marker id="jpa-p-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                </marker>
                <marker id="jpa-p-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
                <marker id="jpa-p-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                </marker>
              </defs>

              {/* Phase Labels */}
              <text x="20" y="22" fill="#94a3b8" fontSize="10.5" fontWeight="700">
                STARTUP PHASE (APPLICATION CONTEXT INIT)
              </text>
              <line x1="20" y1="158" x2="520" y2="158" stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
              <text x="20" y="176" fill="#34d399" fontSize="10.5" fontWeight="700">
                RUNTIME EXECUTION (PER METHOD INVOCATION)
              </text>

              {/* Step 1 -> Step 2 -> Step 3 */}
              <g onClick={() => setActiveStep(1)} style={{ cursor: 'pointer' }}>
                <rect
                  x="20"
                  y="36"
                  width="145"
                  height="64"
                  rx="9"
                  fill={activeStep === 1 ? '#38bdf822' : 'rgba(15, 23, 42, 0.88)'}
                  stroke={activeStep >= 1 ? '#38bdf8' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={activeStep === 1 ? 2.2 : 1.3}
                />
                <text x="32" y="59" fill="#38bdf8" fontSize="11" fontWeight="700">1. Classpath Scan</text>
                <text x="32" y="77" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace">@EnableJpaRepos</text>
              </g>

              <line
                x1="170"
                y1="68"
                x2="196"
                y2="68"
                stroke="#38bdf8"
                strokeWidth="2"
                markerEnd="url(#jpa-p-sky)"
                className="interactive-diagram-flowing-path"
              />

              <g onClick={() => setActiveStep(2)} style={{ cursor: 'pointer' }}>
                <rect
                  x="202"
                  y="36"
                  width="145"
                  height="64"
                  rx="9"
                  fill={activeStep === 2 ? '#a78bfa22' : 'rgba(15, 23, 42, 0.88)'}
                  stroke={activeStep >= 2 ? '#a78bfa' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={activeStep === 2 ? 2.2 : 1.3}
                />
                <text x="214" y="59" fill="#a78bfa" fontSize="11" fontWeight="700">2. Bean Factory</text>
                <text x="214" y="77" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace">JpaRepoFactoryBean</text>
              </g>

              <line
                x1="352"
                y1="68"
                x2="378"
                y2="68"
                stroke="#fbbf24"
                strokeWidth="2"
                markerEnd="url(#jpa-p-amber)"
                className="interactive-diagram-flowing-path"
              />

              <g onClick={() => setActiveStep(3)} style={{ cursor: 'pointer' }}>
                <rect
                  x="384"
                  y="36"
                  width="138"
                  height="64"
                  rx="9"
                  fill={activeStep === 3 ? '#fbbf2422' : 'rgba(15, 23, 42, 0.88)'}
                  stroke={activeStep >= 3 ? '#fbbf24' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={activeStep === 3 ? 2.2 : 1.3}
                />
                <text x="396" y="59" fill="#fbbf24" fontSize="11" fontWeight="700">3. Dynamic Proxy</text>
                <text x="396" y="77" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace">JdkDynamicAopProxy</text>
              </g>

              {/* Proxy routes down to Step 4 fork */}
              <path
                d="M 453 105 L 453 132 L 155 132 L 155 186"
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                markerEnd="url(#jpa-p-emerald)"
                className="interactive-diagram-flowing-path"
              />
              <path
                d="M 453 105 L 453 132 L 385 132 L 385 186"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                markerEnd="url(#jpa-p-sky)"
                className="interactive-diagram-flowing-path"
              />

              {/* Step 4: Routing targets */}
              <g onClick={() => setActiveStep(4)} style={{ cursor: 'pointer' }}>
                <rect
                  x="48"
                  y="192"
                  width="210"
                  height="56"
                  rx="9"
                  fill={activeStep === 4 ? '#34d39922' : 'rgba(15, 23, 42, 0.88)'}
                  stroke={activeStep >= 4 ? '#34d399' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={activeStep === 4 ? 2.2 : 1.3}
                />
                <text x="62" y="214" fill="#34d399" fontSize="11" fontWeight="700">4a. SimpleJpaRepository</text>
                <text x="62" y="233" fill="#cbd5e1" fontSize="10.5">Built-in CRUD (save, findById)</text>

                <rect
                  x="280"
                  y="192"
                  width="210"
                  height="56"
                  rx="9"
                  fill={activeStep === 4 ? '#38bdf822' : 'rgba(15, 23, 42, 0.88)'}
                  stroke={activeStep >= 4 ? '#38bdf8' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={activeStep === 4 ? 2.2 : 1.3}
                />
                <text x="294" y="214" fill="#38bdf8" fontSize="11" fontWeight="700">4b. QueryExecutor</text>
                <text x="294" y="233" fill="#cbd5e1" fontSize="10.5">PartTreeJpaQuery / @Query</text>
              </g>

              {/* Converge to Step 5 EntityManager */}
              <path
                d="M 155 252 L 155 270 L 252 270 L 252 278"
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                markerEnd="url(#jpa-p-emerald)"
                className="interactive-diagram-flowing-path"
              />
              <path
                d="M 385 252 L 385 270 L 288 270 L 288 278"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                markerEnd="url(#jpa-p-sky)"
                className="interactive-diagram-flowing-path"
              />

              <g onClick={() => setActiveStep(5)} style={{ cursor: 'pointer' }}>
                <rect
                  x="110"
                  y="284"
                  width="320"
                  height="46"
                  rx="9"
                  fill={activeStep === 5 ? '#2dd4bf22' : 'rgba(15, 23, 42, 0.88)'}
                  stroke={activeStep === 5 ? '#2dd4bf' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={activeStep === 5 ? 2.2 : 1.3}
                />
                <text x="270" y="305" textAnchor="middle" fill="#2dd4bf" fontSize="11.5" fontWeight="700">
                  5. EntityManager (Hibernate Session) -&gt; Database
                </text>
                <text x="270" y="321" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
                  L1 Cache · Dirty Checking · ActionQueue Batching
                </text>
              </g>
            </svg>
          </div>

          <div className="interactive-diagram-details-card">
            <div className="interactive-diagram-card-header">
              <span className="interactive-diagram-indicator-dot" style={{ color: currentStep.color }} />
              <h3 style={{ color: currentStep.color, fontSize: '1rem' }}>
                Step {currentStep.id}: {currentStep.title}
              </h3>
            </div>
            <div
              style={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: `${currentStep.color}18`,
                border: `1px solid ${currentStep.color}50`,
                color: currentStep.color,
                marginBottom: '10px',
              }}
            >
              {currentStep.phase} Phase
            </div>
            <p>{currentStep.detail}</p>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                fontSize: '12px',
                color: '#cbd5e1',
                lineHeight: 1.5,
                marginBottom: '12px',
              }}
            >
              <strong style={{ color: '#ffffff' }}>Under the Hood: </strong>
              {currentStep.internals}
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {PROXY_STEPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setActiveStep(s.id);
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: activeStep === s.id ? `1px solid ${s.color}` : '1px solid rgba(255,255,255,0.12)',
                    background: activeStep === s.id ? `${s.color}22` : 'transparent',
                    color: activeStep === s.id ? s.color : '#94a3b8',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Step {s.id}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: save() vs saveAndFlush() */}
      {activeTab === 'flush' && (
        <div className="interactive-diagram-svg-wrapper interactive-diagram-grid-bg" style={{ padding: '14px' }}>
          <svg viewBox="0 0 820 270" className="interactive-diagram-svg">
            <defs>
              <marker id="jpa-f-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
              </marker>
              <marker id="jpa-f-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
              </marker>
            </defs>

            {/* Top Lane: save() */}
            <rect x="16" y="16" width="788" height="110" rx="10" fill="rgba(52, 211, 153, 0.06)" stroke="#34d39950" strokeWidth="1.4" />
            <text x="32" y="38" fill="#34d399" fontSize="12" fontWeight="700">
              RECOMMENDED: repository.save(entity) — Deferred Write-Behind Batching
            </text>

            <rect x="32" y="54" width="160" height="52" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#34d399" />
            <text x="112" y="76" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">save(e1), save(e2)</text>
            <text x="112" y="94" textAnchor="middle" fill="#94a3b8" fontSize="10.5">No SQL yet</text>

            <line x1="198" y1="80" x2="256" y2="80" stroke="#34d399" strokeWidth="2.2" markerEnd="url(#jpa-f-green)" className="interactive-diagram-flowing-path" />

            <rect x="262" y="54" width="215" height="52" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#34d399" />
            <text x="369" y="76" textAnchor="middle" fill="#34d399" fontSize="11.5" fontWeight="700">Hibernate ActionQueue</text>
            <text x="369" y="94" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">Buffers &amp; batches SQL writes</text>

            <line x1="483" y1="80" x2="560" y2="80" stroke="#34d399" strokeWidth="2.2" markerEnd="url(#jpa-f-green)" className="interactive-diagram-flowing-path" />
            <text x="521" y="72" textAnchor="middle" fill="#34d399" fontSize="10.5" fontWeight="700">TX Commit</text>

            <rect x="566" y="54" width="220" height="52" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#34d399" />
            <text x="676" y="76" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">1 Batched DB Roundtrip</text>
            <text x="676" y="94" textAnchor="middle" fill="#34d399" fontSize="10.5">Optimal latency &amp; lock hold</text>

            {/* Bottom Lane: saveAndFlush() */}
            <rect x="16" y="144" width="788" height="110" rx="10" fill="rgba(248, 113, 113, 0.06)" stroke="#f8717150" strokeWidth="1.4" />
            <text x="32" y="166" fill="#f87171" fontSize="12" fontWeight="700">
              USE WITH CAUTION: repository.saveAndFlush(entity) — Immediate SQL Flush
            </text>

            <rect x="32" y="182" width="160" height="52" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#f87171" />
            <text x="112" y="204" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">saveAndFlush(e1)</text>
            <text x="112" y="222" textAnchor="middle" fill="#fca5a5" fontSize="10.5">Forces flush() now</text>

            <line x1="198" y1="208" x2="256" y2="208" stroke="#f87171" strokeWidth="2.2" markerEnd="url(#jpa-f-red)" className="interactive-diagram-flowing-path" />

            <rect x="262" y="182" width="215" height="52" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#f87171" />
            <text x="369" y="204" textAnchor="middle" fill="#f87171" fontSize="11.5" fontWeight="700">Bypasses JDBC Batching</text>
            <text x="369" y="222" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">Dirty-checks entire L1 Cache</text>

            <line x1="483" y1="208" x2="560" y2="208" stroke="#f87171" strokeWidth="2.2" markerEnd="url(#jpa-f-red)" className="interactive-diagram-flowing-path" />
            <text x="521" y="200" textAnchor="middle" fill="#f87171" fontSize="10.5" fontWeight="700">Sync SQL</text>

            <rect x="566" y="182" width="220" height="52" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#f87171" />
            <text x="676" y="204" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">Immediate DB Roundtrip</text>
            <text x="676" y="222" textAnchor="middle" fill="#fca5a5" fontSize="10.5">Only for constraints / native SQL</text>
          </svg>
        </div>
      )}

      <p className="interactive-diagram-helper-text">
        {activeTab === 'hierarchy'
          ? 'Click any repository interface node to inspect return types, methods, and production gotchas.'
          : activeTab === 'proxy'
          ? 'Click any stage or press Animate Pipeline to trace how Spring Data generates runtime proxies.'
          : 'Compare Hibernate write-behind batching with save() against immediate SQL flushing with saveAndFlush().'}
      </p>
    </div>
  );
}
