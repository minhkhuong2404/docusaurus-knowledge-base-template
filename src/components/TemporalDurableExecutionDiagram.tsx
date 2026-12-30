import React, { useState, useEffect } from 'react';

type TemporalTab = 'architecture' | 'replay' | 'sticky';
type ArchNodeId = 'sdk' | 'frontend' | 'history' | 'matching' | 'persistence' | 'workers';

interface TemporalDurableExecutionDiagramProps {
  initialTab?: TemporalTab;
}

const ARCH_NODES: Record<
  ArchNodeId,
  {
    title: string;
    role: string;
    color: string;
    bullets: string[];
    invariant: string;
  }
> = {
  sdk: {
    title: 'Client SDK / API Caller',
    role: 'Workflow Starter & Signal Producer',
    color: '#38bdf8',
    bullets: [
      'Submits StartWorkflowExecution, SignalWorkflowExecution, or UpdateWorkflow calls over gRPC/HTTP2',
      'Attaches business idempotency WorkflowID (e.g., order-checkout-84921) to enforce active execution uniqueness',
      'Queries live workflow state synchronously without touching the workflow persistence DB directly'
    ],
    invariant: 'WorkflowID + RunID uniqueness prevents duplicate concurrent runs for the same entity.'
  },
  frontend: {
    title: 'Temporal Frontend Service',
    role: 'Stateless Gateway & Shard Router',
    color: '#2dd4bf',
    bullets: [
      'Stateless gRPC gateway performing authentication, namespace validation, rate limiting, and payload size guard (2 MB)',
      'Hashes (NamespaceID, WorkflowID) via consistent hashing ring to locate the owning History Shard',
      'Forwards commands cleanly to History Service or Matching Service with zero local workflow state'
    ],
    invariant: 'Scales horizontally behind an L7 gRPC load balancer with no sticky state.'
  },
  history: {
    title: 'Temporal History Service',
    role: 'Sharded State Machine & Single-Writer Engine',
    color: '#a78bfa',
    bullets: [
      'Owns N immutable consistent-hashing shards (e.g., 4,096 or 16,384 shards across cluster nodes)',
      'Single-writer owner per Workflow Execution: validates commands, advances mutable state, and appends Event History atomically',
      'Runs the Transfer Queue (pushing tasks to Matching) and Timer Queue (triggering Durable Timers cleanly)'
    ],
    invariant: 'Atomic transaction updates both Mutable State and append-only History Events together.'
  },
  matching: {
    title: 'Temporal Matching Service',
    role: 'Task Queue Broker & Long-Poll Dispatcher',
    color: '#fbbf24',
    bullets: [
      'Hosts partitioned Workflow Task Queues, Activity Task Queues, and per-worker Sticky Queues',
      'Matches incoming tasks to long-polling Workers over gRPC without fixed-interval database polling storms',
      'Supports Task Queue partitions for horizontal throughput scaling and rate-limiting dispatch to protect downstream DBs'
    ],
    invariant: 'Never executes user business code; strictly dispatches serialized task pointers to external Workers.'
  },
  persistence: {
    title: 'Persistence & Visibility Stores',
    role: 'Durable Append-Only Log + Elastic Search Index',
    color: '#f97316',
    bullets: [
      'Primary Persistence (PostgreSQL / MySQL / Cassandra): stores Events Table, Executions Mutable State, Shards, and Transfer/Timer queues',
      'Event History acts as the immutable Event-Sourcing ledger for crash replay (hard limit: 51,200 events / 50 MB)',
      'Visibility Store (OpenSearch / SQL Advanced Visibility): indexes WorkflowID, Status, and Custom Search Attributes'
    ],
    invariant: 'Conditional shard range_id check prevents split-brain writes during shard ownership handoff.'
  },
  workers: {
    title: 'External Stateless Workers',
    role: 'Your Application Fleet (Java / Go / TS / Python)',
    color: '#34d399',
    bullets: [
      'Pulls Workflow Tasks and Activity Tasks via outbound gRPC long-polling (no inbound firewall ports needed)',
      'Runs Workflow orchestration code inside a deterministic sandbox and executes side-effecting Activities externally',
      'Maintains a local LRU cache of live Workflow state to accelerate Sticky Execution without replaying from event 1'
    ],
    invariant: 'Workers hold NO authoritative durability; killing every worker pod preserves 100% of workflow progress.'
  }
};

interface ReplayStep {
  title: string;
  phase: string;
  activeWorker: 'workerA' | 'crash' | 'workerB';
  subtitle: string;
  eventsLogged: { id: number; type: string; detail: string; status: 'cached' | 'new' | 'crash' }[];
  workerMemory: string[];
  codePointer: string;
}

const REPLAY_STEPS: ReplayStep[] = [
  {
    title: 'Step 1: Start Workflow Execution',
    phase: 'NORMAL EXECUTION',
    activeWorker: 'workerA',
    subtitle: 'CheckoutWorkflow("order-42") starts. History Service records Event #1 and dispatches a Workflow Task to Worker A.',
    eventsLogged: [
      { id: 1, type: 'WorkflowExecutionStarted', detail: 'orderId="order-42", amount=$199', status: 'new' },
      { id: 2, type: 'WorkflowTaskScheduled', detail: 'taskQueue="checkout-tq"', status: 'new' }
    ],
    workerMemory: ['step = INIT', 'orderId = "order-42"', 'charged = false'],
    codePointer: 'Line 1: String receipt = activities.chargeCard(order);'
  },
  {
    title: 'Step 2: Charge Card Activity Succeeds',
    phase: 'SIDE EFFECT COMMITTED',
    activeWorker: 'workerA',
    subtitle: 'Worker A executes Stripe chargeCard(key="order-42-pay"). History Service durably persists the receipt TXN_991 in Event #6.',
    eventsLogged: [
      { id: 1, type: 'WorkflowExecutionStarted', detail: 'orderId="order-42", amount=$199', status: 'cached' },
      { id: 4, type: 'ActivityTaskScheduled', detail: 'chargeCard(order-42)', status: 'cached' },
      { id: 6, type: 'ActivityTaskCompleted', detail: 'result={txId: "TXN_991"}', status: 'new' }
    ],
    workerMemory: ['step = CHARGED', 'receipt = "TXN_991"', 'inventory = PENDING'],
    codePointer: 'Line 2: activities.reserveInventory(order);'
  },
  {
    title: 'Step 3: Worker A Crashes Mid-Flight (OOM / SIGKILL)',
    phase: 'PROCESS FAILURE',
    activeWorker: 'crash',
    subtitle: 'Pod running Worker A dies immediately after card charge, before reserveInventory finishes. Worker A RAM is completely wiped.',
    eventsLogged: [
      { id: 1, type: 'WorkflowExecutionStarted', detail: 'orderId="order-42"', status: 'cached' },
      { id: 6, type: 'ActivityTaskCompleted', detail: 'chargeCard -> TXN_991 (SAFE ON DISK)', status: 'cached' },
      { id: 8, type: 'ActivityTaskTimedOut', detail: 'StartToClose timeout fired -> retry scheduled', status: 'crash' }
    ],
    workerMemory: ['Worker A RAM WIPED (0 bytes retained)', 'Temporal History Service intact!'],
    codePointer: 'Paused before advancing past Event #6; Matching assigns task to Worker B.'
  },
  {
    title: 'Step 4: Worker B Fetches History & Starts Replay',
    phase: 'DETERMINISTIC REPLAY',
    activeWorker: 'workerB',
    subtitle: 'Worker B pulls History Events #1..#8 and re-runs CheckoutWorkflow from Line 1 to reconstruct local variables in RAM.',
    eventsLogged: [
      { id: 1, type: 'WorkflowExecutionStarted', detail: 'REPLAY HIT -> hydrate args', status: 'cached' },
      { id: 6, type: 'ActivityTaskCompleted', detail: 'REPLAY HIT -> return TXN_991 WITHOUT calling Stripe!', status: 'cached' }
    ],
    workerMemory: ['Replay cursor at Event #6', 'receipt = "TXN_991" (hydrated from log)'],
    codePointer: 'Line 1 intercepted: chargeCard() skipped! Cached TXN_991 returned immediately.'
  },
  {
    title: 'Step 5: Reserve Inventory + Durable Timer (Wait Delivery)',
    phase: 'RESUMED EXECUTION',
    activeWorker: 'workerB',
    subtitle: 'Replay reaches the frontier. Worker B reserves inventory, then awaits either a Delivery Signal or a 7-day Durable Timer (0 threads pinned!).',
    eventsLogged: [
      { id: 6, type: 'ActivityTaskCompleted', detail: 'chargeCard -> TXN_991', status: 'cached' },
      { id: 10, type: 'ActivityTaskCompleted', detail: 'reserveInventory -> SKU_BOOKED', status: 'new' },
      { id: 11, type: 'TimerStarted', detail: 'durable timer: 7 days (0 worker threads blocked)', status: 'new' }
    ],
    workerMemory: ['receipt = "TXN_991"', 'inventory = "SKU_BOOKED"', 'awaiting deliverySignal OR 7d timer'],
    codePointer: 'Line 3: Workflow.await(Duration.ofDays(7), () -> delivered);'
  },
  {
    title: 'Step 6: Signal Arrives -> Workflow Completes Cleanly',
    phase: 'WORKFLOW COMPLETED',
    activeWorker: 'workerB',
    subtitle: 'Carrier webhook fires Signal("delivered"). Temporal wakes workflow, cancels durable timer, records final ledger, and closes history.',
    eventsLogged: [
      { id: 12, type: 'WorkflowExecutionSignaled', detail: 'signal="delivered", carrier="UPS"', status: 'new' },
      { id: 13, type: 'TimerCanceled', detail: '7-day SLA timer canceled cleanly', status: 'new' },
      { id: 15, type: 'WorkflowExecutionCompleted', detail: 'status="SETTLED", txId="TXN_991"', status: 'new' }
    ],
    workerMemory: ['Workflow state evicted from cache', 'Order #42 100% settled with zero double charges'],
    codePointer: 'return OrderResult.settled(receipt);'
  }
];

interface OrchestratorOption {
  id: 'temporal' | 'kafka' | 'stepfn' | 'dbpoller';
  name: string;
  color: string;
  latency: string;
  stateModel: string;
  pros: string[];
  cons: string[];
}

const COMPARISON_OPTIONS: OrchestratorOption[] = [
  {
    id: 'temporal',
    name: 'Temporal (Durable Execution)',
    color: '#34d399',
    latency: '10–40ms step overhead (faster with Sticky Queue)',
    stateModel: 'Write-code-as-state via Append-Only Event History & Deterministic Replay',
    pros: [
      'Write multi-step flows, retries, loops, and timeouts in standard Java/Go/TS code instead of JSON/YAML DSL',
      'Out-of-the-box Signals, Queries, Durable Timers (days/years), Heartbeats, and rich execution History UI'
    ],
    cons: [
      'Strict Determinism rules inside Workflows (unsafe clocks/random/HTTP inside workflow code breaks replay)',
      'Requires operating Temporal Server services + Backing Persistence DB + Visibility Store (or paying Temporal Cloud)'
    ]
  },
  {
    id: 'kafka',
    name: 'Kafka + Choreographed Consumers',
    color: '#38bdf8',
    latency: '2–15ms per hop (high streaming throughput)',
    stateModel: 'Decentralized implicit state spread across service DBs + Outbox tables',
    pros: [
      'High throughput event streaming and loose domain coupling for simple 2–3 step pub/sub fan-out',
      'Low per-message broker overhead when every downstream consumer acts independently'
    ],
    cons: [
      'Zero centralized view of "Where is Order #42 right now?"; compensating 6-step Sagas becomes brittle',
      'Long-dated delayed timers (e.g., wait 7 days then escalate) require custom scheduler DBs anyway'
    ]
  },
  {
    id: 'stepfn',
    name: 'AWS Step Functions',
    color: '#fbbf24',
    latency: '25–80ms per state transition (Standard Workflows)',
    stateModel: 'Managed Amazon States Language (ASL) JSON state machine',
    pros: [
      'Zero server cluster operations on AWS; native IAM integration with Lambda, SQS, and ECS',
      'Visual state graph execution history out of the box'
    ],
    cons: [
      'Locked into AWS and verbose ASL JSON configuration instead of unit-testable application code',
      '25,000 history event cap, 256 KB state payload cap, and per-state-transition billing becomes costly at scale'
    ]
  },
  {
    id: 'dbpoller',
    name: 'Custom DB State Machine + Cron Poller',
    color: '#f97316',
    latency: '500ms–60s polling interval lag',
    stateModel: 'Relational status column + `FOR UPDATE SKIP LOCKED` scheduler table',
    pros: [
      'Zero new infrastructure dependencies beyond your existing PostgreSQL/MySQL database',
      'Simple to bootstrap for 1–2 background jobs with low concurrency'
    ],
    cons: [
      'Polling tax, vacuum/undo bloat, and lock contention spikes under burst load',
      'Re-implementing exponential backoff, heartbeats, cancellation, child workflows, and version migration bugs by hand'
    ]
  }
];

export default function TemporalDurableExecutionDiagram({
  initialTab = 'architecture'
}: TemporalDurableExecutionDiagramProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TemporalTab>(initialTab);
  const [selectedNode, setSelectedNode] = useState<ArchNodeId>('history');
  const [replayIndex, setReplayIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [stickyMode, setStickyMode] = useState<'cache_hit' | 'worker_dead'>('cache_hit');
  const [selectedOption, setSelectedOption] = useState<OrchestratorOption['id']>('temporal');

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= REPLAY_STEPS.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const currentNode = ARCH_NODES[selectedNode];
  const currentReplay = REPLAY_STEPS[replayIndex];
  const currentOption = COMPARISON_OPTIONS.find((o) => o.id === selectedOption) || COMPARISON_OPTIONS[0];

  return (
    <div className="interactive-diagram-container">
      <style>{`
        .tde-split-grid {
          display: grid;
          grid-template-columns: 58% 42%;
          gap: 1rem;
          align-items: start;
        }
        .tde-equal-grid {
          display: grid;
          grid-template-columns: 50% 50%;
          gap: 1rem;
          align-items: start;
        }
        @media (max-width: 768px) {
          .tde-split-grid,
          .tde-equal-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Header */}
      <div className="interactive-diagram-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="7" height="7" rx="1.5" />
            <rect x="15" y="3" width="7" height="7" rx="1.5" />
            <rect x="8.5" y="14" width="7" height="7" rx="1.5" />
            <path d="M9 6.5h6M12 10v4" />
          </svg>
          <span style={{ fontWeight: 700, fontSize: '1.02rem', color: '#38bdf8' }}>
            Temporal Durable Execution — Engine &amp; Crash Replay Telemetry
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'architecture', label: 'Cluster Architecture' },
              { id: 'replay', label: 'Crash Replay Flow' },
              { id: 'sticky', label: 'Sticky Queue & Trade-Offs' }
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsPlaying(false);
                }}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: '8px',
                  border: active ? '1px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.25)',
                  background: active ? 'rgba(56, 189, 248, 0.16)' : '#0c0e17',
                  color: active ? '#38bdf8' : '#e2e8f0',
                  fontSize: '0.8rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ARCHITECTURE */}
      {activeTab === 'architecture' && (
        <div className="tde-split-grid">
          <div style={{ background: '#0d0f1e', borderRadius: '12px', padding: '0.75rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Click any Temporal subsystem node to inspect internal guarantees</span>
              <span style={{ color: '#34d399', fontWeight: 600 }}>gRPC / Protobuf</span>
            </div>

            <svg viewBox="0 0 640 370" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <marker id="tde-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                </marker>
                <marker id="tde-arrow-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
                </marker>
                <marker id="tde-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                </marker>
                <marker id="tde-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
                <marker id="tde-arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f97316" />
                </marker>
              </defs>

              {/* Cluster boundary box */}
              <rect x="175" y="16" width="305" height="334" rx="12" fill="rgba(167, 139, 250, 0.04)" stroke="rgba(167, 139, 250, 0.35)" strokeDasharray="6 4" />
              <text x="190" y="34" fill="#a78bfa" fontSize="11" fontWeight="700">TEMPORAL SERVER CLUSTER</text>

              {/* Edges with flowing animation */}
              {/* SDK -> Frontend */}
              <path d="M 142 84 L 188 84" stroke="#38bdf8" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-blue)" />
              <text x="150" y="75" fill="#94a3b8" fontSize="10.5">Start/Signal</text>

              {/* Frontend -> History */}
              <path d="M 272 114 L 272 146" stroke="#a78bfa" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-purple)" />
              <text x="279" y="134" fill="#c4b5fd" fontSize="10.5">Shard Hash</text>

              {/* Frontend -> Matching (Long Poll Relay) */}
              <path d="M 332 104 L 388 150" stroke="#fbbf24" strokeWidth="2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-amber)" />

              {/* History -> Matching (Transfer Queue) */}
              <path d="M 326 190 L 344 190" stroke="#fbbf24" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-amber)" />

              {/* History -> Persistence */}
              <path d="M 260 232 L 260 264" stroke="#f97316" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-orange)" />
              <text x="196" y="253" fill="#fdba74" fontSize="10.5">Append TX</text>

              {/* Workers <-> Matching Long Poll */}
              <path d="M 464 176 L 500 176" stroke="#34d399" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-green)" />
              <path d="M 500 202 L 464 202" stroke="#34d399" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-arrow-green)" />
              <text x="466" y="166" fill="#6ee7b7" fontSize="10.5">Tasks</text>
              <text x="466" y="218" fill="#6ee7b7" fontSize="10.5">Long-Poll</text>

              {/* Nodes */}
              {/* 1. Client SDK */}
              <g onClick={() => setSelectedNode('sdk')} style={{ cursor: 'pointer' }}>
                <rect x="14" y="54" width="124" height="60" rx="10" fill={selectedNode === 'sdk' ? 'rgba(56, 189, 248, 0.2)' : '#0c0e17'} stroke="#38bdf8" strokeWidth={selectedNode === 'sdk' ? 2.5 : 1.5} />
                <text x="76" y="80" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Client SDK</text>
                <text x="76" y="98" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Start / Signal API</text>
              </g>

              {/* 2. Frontend Service */}
              <g onClick={() => setSelectedNode('frontend')} style={{ cursor: 'pointer' }}>
                <rect x="196" y="54" width="260" height="54" rx="10" fill={selectedNode === 'frontend' ? 'rgba(45, 212, 191, 0.2)' : '#0c0e17'} stroke="#2dd4bf" strokeWidth={selectedNode === 'frontend' ? 2.5 : 1.5} />
                <text x="326" y="77" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Frontend Service (Stateless)</text>
                <text x="326" y="95" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Auth, Rate Limit, Payload Check (2MB), Routing</text>
              </g>

              {/* 3. History Service */}
              <g onClick={() => setSelectedNode('history')} style={{ cursor: 'pointer' }}>
                <rect x="196" y="152" width="124" height="74" rx="10" fill={selectedNode === 'history' ? 'rgba(167, 139, 250, 0.22)' : '#0c0e17'} stroke="#a78bfa" strokeWidth={selectedNode === 'history' ? 2.5 : 1.5} />
                <text x="258" y="177" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">History Service</text>
                <text x="258" y="195" textAnchor="middle" fill="#c4b5fd" fontSize="10.5">Sharded State</text>
                <text x="258" y="211" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Timers + History</text>
              </g>

              {/* 4. Matching Service */}
              <g onClick={() => setSelectedNode('matching')} style={{ cursor: 'pointer' }}>
                <rect x="350" y="152" width="110" height="74" rx="10" fill={selectedNode === 'matching' ? 'rgba(251, 191, 36, 0.2)' : '#0c0e17'} stroke="#fbbf24" strokeWidth={selectedNode === 'matching' ? 2.5 : 1.5} />
                <text x="405" y="177" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Matching</text>
                <text x="405" y="195" textAnchor="middle" fill="#fde68a" fontSize="10.5">Task Queues</text>
                <text x="405" y="211" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Normal + Sticky</text>
              </g>

              {/* 5. Persistence & Visibility */}
              <g onClick={() => setSelectedNode('persistence')} style={{ cursor: 'pointer' }}>
                <rect x="196" y="270" width="264" height="64" rx="10" fill={selectedNode === 'persistence' ? 'rgba(249, 115, 22, 0.2)' : '#0c0e17'} stroke="#f97316" strokeWidth={selectedNode === 'persistence' ? 2.5 : 1.5} />
                <text x="328" y="295" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Persistence DB + Visibility Store</text>
                <text x="328" y="314" textAnchor="middle" fill="#fdba74" fontSize="10.5">Postgres / Cassandra Event Log + OpenSearch</text>
              </g>

              {/* 6. External Stateless Workers */}
              <g onClick={() => setSelectedNode('workers')} style={{ cursor: 'pointer' }}>
                <rect x="506" y="130" width="120" height="120" rx="10" fill={selectedNode === 'workers' ? 'rgba(52, 211, 153, 0.2)' : '#0c0e17'} stroke="#34d399" strokeWidth={selectedNode === 'workers' ? 2.5 : 1.5} />
                <text x="566" y="160" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Worker Fleet</text>
                <text x="566" y="179" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">Your App Pods</text>
                <text x="566" y="201" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Workflow Replay</text>
                <text x="566" y="218" textAnchor="middle" fill="#94a3b8" fontSize="10.5">+ Activities (I/O)</text>
                <text x="566" y="235" textAnchor="middle" fill="#34d399" fontSize="10.5">LRU Stickiness</text>
              </g>
            </svg>
          </div>

          {/* Right Inspector Card */}
          <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '1rem', border: `1px solid ${currentNode.color}` }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: currentNode.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {currentNode.role}
            </div>
            <h4 style={{ margin: '0.25rem 0 0.75rem', color: '#ffffff', fontSize: '1.05rem' }}>{currentNode.title}</h4>
            <ul style={{ margin: 0, paddingLeft: '1.15rem', color: '#e2e8f0', fontSize: '0.86rem', lineHeight: 1.55 }}>
              {currentNode.bullets.map((b, i) => (
                <li key={i} style={{ marginBottom: '0.45rem' }}>
                  {b}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: '0.85rem', padding: '0.65rem 0.75rem', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.08)', borderLeft: `3px solid ${currentNode.color}` }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: currentNode.color, marginBottom: '0.2rem' }}>KEY PHYSICAL INVARIANT</div>
              <div style={{ fontSize: '0.83rem', color: '#e2e8f0', lineHeight: 1.45 }}>{currentNode.invariant}</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CRASH RECOVERY & REPLAY */}
      {activeTab === 'replay' && (
        <div>
          {/* Controls bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {REPLAY_STEPS.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => {
                    setReplayIndex(idx);
                    setIsPlaying(false);
                  }}
                  style={{
                    padding: '0.3rem 0.6rem',
                    borderRadius: '6px',
                    border: idx === replayIndex ? '1px solid #34d399' : '1px solid rgba(148, 163, 184, 0.25)',
                    background: idx === replayIndex ? 'rgba(52, 211, 153, 0.18)' : '#0c0e17',
                    color: idx === replayIndex ? '#34d399' : '#94a3b8',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setReplayIndex((p) => Math.max(0, p - 1));
                }}
                disabled={replayIndex === 0}
                style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid rgba(148, 163, 184, 0.3)', background: '#0c0e17', color: '#e2e8f0', fontSize: '0.78rem', cursor: 'pointer' }}
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  if (replayIndex >= REPLAY_STEPS.length - 1) setReplayIndex(0);
                  setIsPlaying((p) => !p);
                }}
                style={{ padding: '0.3rem 0.8rem', borderRadius: '6px', border: '1px solid #38bdf8', background: 'rgba(56, 189, 248, 0.16)', color: '#38bdf8', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
              >
                {isPlaying ? 'Pause' : 'Auto Replay'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setReplayIndex((p) => Math.min(REPLAY_STEPS.length - 1, p + 1));
                }}
                disabled={replayIndex === REPLAY_STEPS.length - 1}
                style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid rgba(148, 163, 184, 0.3)', background: '#0c0e17', color: '#e2e8f0', fontSize: '0.78rem', cursor: 'pointer' }}
              >
                Next
              </button>
            </div>
          </div>

          <div className="tde-split-grid">
            {/* Replay Sequence SVG */}
            <div style={{ background: '#0d0f1e', borderRadius: '12px', padding: '0.75rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#34d399', marginBottom: '0.2rem' }}>{currentReplay.title}</div>
              <div style={{ fontSize: '0.82rem', color: '#e2e8f0', marginBottom: '0.6rem', lineHeight: 1.45 }}>{currentReplay.subtitle}</div>

              <svg viewBox="0 0 600 265" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <defs>
                  <marker id="tde-rep-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                  </marker>
                  <marker id="tde-rep-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="tde-rep-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
                  </marker>
                </defs>

                {/* Worker A */}
                <rect
                  x="18"
                  y="24"
                  width="154"
                  height="78"
                  rx="10"
                  fill={currentReplay.activeWorker === 'crash' ? 'rgba(248, 113, 113, 0.16)' : '#0c0e17'}
                  stroke={currentReplay.activeWorker === 'crash' ? '#f87171' : currentReplay.activeWorker === 'workerA' ? '#38bdf8' : '#475569'}
                  strokeWidth={currentReplay.activeWorker === 'workerA' || currentReplay.activeWorker === 'crash' ? 2.5 : 1.2}
                />
                <text x="95" y="49" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                  Worker A {currentReplay.activeWorker === 'crash' ? '(CRASHED)' : ''}
                </text>
                <text x="95" y="69" textAnchor="middle" fill={currentReplay.activeWorker === 'crash' ? '#fca5a5' : '#94a3b8'} fontSize="10.5">
                  {replayIndex < 2 ? 'Executes chargeCard' : 'OOMKilled after charge'}
                </text>
                <text x="95" y="88" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Local RAM Volatile</text>

                {/* Temporal History Ledger */}
                <rect x="220" y="20" width="160" height="86" rx="10" fill="rgba(167, 139, 250, 0.14)" stroke="#a78bfa" strokeWidth="2.2" />
                <text x="300" y="47" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Temporal Server</text>
                <text x="300" y="66" textAnchor="middle" fill="#c4b5fd" fontSize="10.5">Append-Only Event Log</text>
                <text x="300" y="85" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">Events #1 .. #{currentReplay.eventsLogged[currentReplay.eventsLogged.length - 1].id}</text>

                {/* Worker B */}
                <rect
                  x="428"
                  y="24"
                  width="154"
                  height="78"
                  rx="10"
                  fill={currentReplay.activeWorker === 'workerB' ? 'rgba(52, 211, 153, 0.14)' : '#0c0e17'}
                  stroke={currentReplay.activeWorker === 'workerB' ? '#34d399' : '#475569'}
                  strokeWidth={currentReplay.activeWorker === 'workerB' ? 2.5 : 1.2}
                />
                <text x="505" y="49" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Worker B (Standby)</text>
                <text x="505" y="69" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">
                  {replayIndex >= 3 ? 'Replays Log -> Cache Hit!' : 'Polling Task Queue'}
                </text>
                <text x="505" y="88" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Skips Re-Charging Stripe</text>

                {/* Stripe / Inventory External Box */}
                <rect x="190" y="166" width="220" height="72" rx="10" fill="#0c0e17" stroke="#fbbf24" strokeWidth="1.6" />
                <text x="300" y="191" textAnchor="middle" fill="#fbbf24" fontSize="11.5" fontWeight="700">External Dependencies</text>
                <text x="300" y="210" textAnchor="middle" fill="#e2e8f0" fontSize="10.5">Stripe Payment API (key=order-42-pay)</text>
                <text x="300" y="227" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Inventory DB + Carrier Delivery Webhook</text>

                {/* Dynamic Flow Arrows */}
                {replayIndex <= 1 && (
                  <>
                    <path d="M 176 62 L 214 62" stroke="#38bdf8" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-rep-blue)" />
                    <path d="M 104 106 L 194 176" stroke="#fbbf24" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-rep-amber)" />
                  </>
                )}
                {replayIndex === 2 && (
                  <path d="M 384 62 L 422 62" stroke="#fbbf24" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-rep-amber)" />
                )}
                {replayIndex >= 3 && (
                  <>
                    <path d="M 384 62 L 422 62" stroke="#34d399" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-rep-green)" />
                    <path d="M 492 106 L 406 176" stroke={replayIndex === 3 ? '#94a3b8' : '#34d399'} strokeWidth="2.2" strokeDasharray={replayIndex === 3 ? '5 4' : undefined} fill="none" className={replayIndex === 3 ? undefined : 'interactive-diagram-flowing-path'} markerEnd="url(#tde-rep-green)" />
                  </>
                )}
              </svg>

              <div style={{ marginTop: '0.5rem', padding: '0.55rem 0.75rem', borderRadius: '8px', background: '#090b14', border: '1px solid rgba(56, 189, 248, 0.25)', fontFamily: 'monospace', fontSize: '0.8rem', color: '#38bdf8' }}>
                ▶ Execution Pointer: {currentReplay.codePointer}
              </div>
            </div>

            {/* Right Event History & Worker Memory Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '0.9rem', border: '1px solid rgba(167, 139, 250, 0.35)' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#a78bfa', marginBottom: '0.5rem' }}>
                  IMMUTABLE EVENT HISTORY ({currentReplay.phase})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {currentReplay.eventsLogged.map((ev) => {
                    const evColor = ev.status === 'crash' ? '#f87171' : ev.status === 'new' ? '#34d399' : '#38bdf8';
                    return (
                      <div key={ev.id} style={{ padding: '0.45rem 0.6rem', borderRadius: '6px', background: '#090b14', borderLeft: `3px solid ${evColor}`, fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: evColor, fontWeight: 700 }}>
                          <span>#{ev.id} {ev.type}</span>
                          <span>{ev.status.toUpperCase()}</span>
                        </div>
                        <div style={{ color: '#e2e8f0', marginTop: '0.15rem' }}>{ev.detail}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '0.9rem', border: '1px solid rgba(52, 211, 153, 0.35)' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#34d399', marginBottom: '0.45rem' }}>
                  RECONSTRUCTED WORKER LOCAL STATE (IN-RAM)
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.1rem', color: '#e2e8f0', fontSize: '0.82rem', lineHeight: 1.5 }}>
                  {currentReplay.workerMemory.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STICKY EXECUTION & ORCHESTRATOR COMPARISON */}
      {activeTab === 'sticky' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="tde-equal-grid">
            {/* Sticky Queue Diagram */}
            <div style={{ background: '#0d0f1e', borderRadius: '12px', padding: '0.85rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fbbf24' }}>Sticky Execution vs Cold Fallback</span>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button
                    type="button"
                    onClick={() => setStickyMode('cache_hit')}
                    style={{
                      padding: '0.25rem 0.55rem',
                      borderRadius: '6px',
                      border: stickyMode === 'cache_hit' ? '1px solid #34d399' : '1px solid rgba(148,163,184,0.25)',
                      background: stickyMode === 'cache_hit' ? 'rgba(52,211,153,0.16)' : '#0c0e17',
                      color: stickyMode === 'cache_hit' ? '#34d399' : '#94a3b8',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    Sticky Cache Hit (O(1))
                  </button>
                  <button
                    type="button"
                    onClick={() => setStickyMode('worker_dead')}
                    style={{
                      padding: '0.25rem 0.55rem',
                      borderRadius: '6px',
                      border: stickyMode === 'worker_dead' ? '1px solid #f87171' : '1px solid rgba(148,163,184,0.25)',
                      background: stickyMode === 'worker_dead' ? 'rgba(248,113,113,0.16)' : '#0c0e17',
                      color: stickyMode === 'worker_dead' ? '#f87171' : '#94a3b8',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    5s Timeout Fallback
                  </button>
                </div>
              </div>

              <svg viewBox="0 0 540 220" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <defs>
                  <marker id="tde-st-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                  </marker>
                  <marker id="tde-st-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f87171" />
                  </marker>
                </defs>

                <rect x="14" y="64" width="136" height="84" rx="10" fill="#0c0e17" stroke="#a78bfa" strokeWidth="1.8" />
                <text x="82" y="92" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">History Service</text>
                <text x="82" y="111" textAnchor="middle" fill="#c4b5fd" fontSize="10.5">StickyToStartTimeout</text>
                <text x="82" y="128" textAnchor="middle" fill="#94a3b8" fontSize="10.5">= 5 seconds</text>

                <rect x="200" y="20" width="144" height="68" rx="10" fill={stickyMode === 'cache_hit' ? 'rgba(52, 211, 153, 0.14)' : '#0c0e17'} stroke="#34d399" strokeWidth={stickyMode === 'cache_hit' ? 2.2 : 1.2} />
                <text x="272" y="45" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">Worker-1 Sticky Queue</text>
                <text x="272" y="63" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">Delta events only (#11..12)</text>

                <rect x="200" y="126" width="144" height="68" rx="10" fill={stickyMode === 'worker_dead' ? 'rgba(248, 113, 113, 0.14)' : '#0c0e17'} stroke={stickyMode === 'worker_dead' ? '#f87171' : '#fbbf24'} strokeWidth={stickyMode === 'worker_dead' ? 2.2 : 1.2} />
                <text x="272" y="151" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">Shared Normal Queue</text>
                <text x="272" y="169" textAnchor="middle" fill="#fde68a" fontSize="10.5">Full Event History #1..12</text>

                <rect x="386" y="20" width="136" height="68" rx="10" fill="#0c0e17" stroke={stickyMode === 'worker_dead' ? '#f87171' : '#34d399'} strokeWidth="1.6" />
                <text x="454" y="45" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">Worker 1 {stickyMode === 'worker_dead' ? '(DEAD)' : ''}</text>
                <text x="454" y="63" textAnchor="middle" fill="#94a3b8" fontSize="10.5">LRU Workflow Cache</text>

                <rect x="386" y="126" width="136" height="68" rx="10" fill="#0c0e17" stroke="#38bdf8" strokeWidth="1.6" />
                <text x="454" y="151" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">Worker 2</text>
                <text x="454" y="169" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Cold Replay &amp; Resume</text>

                {stickyMode === 'cache_hit' ? (
                  <>
                    <path d="M 154 88 L 194 56" stroke="#34d399" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-st-green)" />
                    <path d="M 348 54 L 380 54" stroke="#34d399" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-st-green)" />
                  </>
                ) : (
                  <>
                    <path d="M 154 122 L 194 156" stroke="#f87171" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-st-red)" />
                    <path d="M 348 160 L 380 160" stroke="#f87171" strokeWidth="2.2" fill="none" className="interactive-diagram-flowing-path" markerEnd="url(#tde-st-red)" />
                  </>
                )}
              </svg>
              <div style={{ fontSize: '0.8rem', color: '#e2e8f0', lineHeight: 1.45, marginTop: '0.35rem' }}>
                {stickyMode === 'cache_hit'
                  ? 'Hot Path: Worker 1 keeps execution coroutine cached in RAM; Matching sends only the newest delta events (~1ms resume).'
                  : 'Fault Path: Worker 1 stops polling; after 5s ScheduleToStartTimeout, History reschedules full history onto Shared Queue for Worker 2.'}
              </div>
            </div>

            {/* Interactive Orchestrator Trade-off Selector */}
            <div style={{ background: '#0c0e17', borderRadius: '12px', padding: '0.85rem', border: `1px solid ${currentOption.color}` }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.5rem' }}>
                ARCHITECTURAL TRADE-OFF INSPECTOR
              </div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                {COMPARISON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOption(opt.id)}
                    style={{
                      padding: '0.28rem 0.6rem',
                      borderRadius: '6px',
                      border: selectedOption === opt.id ? `1px solid ${opt.color}` : '1px solid rgba(148,163,184,0.25)',
                      background: selectedOption === opt.id ? 'rgba(56, 189, 248, 0.14)' : '#090b14',
                      color: selectedOption === opt.id ? opt.color : '#e2e8f0',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {opt.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              <div style={{ fontSize: '0.96rem', fontWeight: 700, color: currentOption.color }}>{currentOption.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0.2rem 0 0.6rem' }}>
                <strong style={{ color: '#e2e8f0' }}>Latency:</strong> {currentOption.latency}
                <br />
                <strong style={{ color: '#e2e8f0' }}>State Model:</strong> {currentOption.stateModel}
              </div>

              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399', marginBottom: '0.2rem' }}>PROS</div>
              <ul style={{ margin: '0 0 0.55rem', paddingLeft: '1.1rem', color: '#e2e8f0', fontSize: '0.8rem', lineHeight: 1.45 }}>
                {currentOption.pros.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>

              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f97316', marginBottom: '0.2rem' }}>CONS &amp; TRADE-OFFS</div>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', color: '#e2e8f0', fontSize: '0.8rem', lineHeight: 1.45 }}>
                {currentOption.cons.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
