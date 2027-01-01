---
id: google-docs
title: Design a Collaborative Document Editor Like Google Docs
sidebar_label: 27. Google Docs (Collaborative Editor)
description: Staff-level system design breakdown for a real-time collaborative text editor covering Operational Transformation (OT), CRDTs, consistent-hashed session affinity, snapshotting compaction, and multi-region collaboration.
tags: [system-design, problem-breakdowns, real-time-updates, operational-transformation, crdt, websockets, distributed-systems]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Collaborative Document Editor (Google Docs)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
    { label: 'Handling Contention', href: '/technical-knowledge/system-design/handling-contention' },
  ]}
  companies={['Google', 'Figma', 'Notion', 'Atlassian', 'Microsoft']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Collaborative Document Editor?]
A real-time collaborative document editor (such as Google Docs, Notion, Figma, or Overleaf) allows multiple geographically distributed users to view and edit the same document simultaneously. Keystrokes typed by User A must render instantaneously on User A's screen (0 ms optimistic UI) and synchronize to User B's screen in &lt;100 ms without cursor jumping, overwritten text, or divergent character states—even across concurrent edits and intermittent offline reconnections.
:::

### Functional Requirements

**Core Requirements**
1. **Multi-User Real-Time Editing:** Multiple collaborators can concurrently insert, delete, and format text in the same document.
2. **Conflict Resolution & Strong Convergence:** All connected clients must converge on the exact same character sequence and rich-text tree regardless of network latency or packet arrival order.
3. **Live Cursor & Selection Presence:** Display collaborators' live cursor positions and text selection ranges in real time with distinct user colors.
4. **Document Revision History:** Maintain verifiable edit history so users can inspect historical versions and restore prior snapshots.
5. **Offline Editing & Re-Sync:** Users can continue editing while disconnected; upon reconnecting, queued offline edits merge cleanly without corrupting the document.

**Below the Line (Out of Scope)**
- Embedded spreadsheet formula engines, video embeds, and third-party plugins
- Complex enterprise ACL/IAM permission inheritance trees (assume an auth check returns read/write capability)
- Comment threads, suggested-edits workflow, and email notification digests
- AI writing assistants and grammar/spell-check pipelines

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive the architecture of a collaborative editor?"
  hint="Think about local vs. remote latency budgets, peak keystroke ingress, per-document concurrency, and why storing raw keystrokes forever breaks cold starts."
>
  <ul>
    <li><strong>Asymmetric latency targets:</strong> <code>0 ms</code> optimistic local keystroke rendering; <code>&lt;100 ms</code> p99 remote sync across collaborators.</li>
    <li><strong>Eventual strong convergence:</strong> Every client at server version <code>V</code> must see 100% identical text and formatting.</li>
    <li><strong>Operation ingress:</strong> 10M concurrent typers at ~3 chars/sec produces <strong>~30M operation frames/sec</strong> (~1.5 GB/s at ~50 bytes/op).</li>
    <li><strong>Bounded per-doc fanout:</strong> Support up to <strong>100 simultaneous active editors</strong> per document without quadratic DOM or cursor-broadcast storms.</li>
    <li><strong>Fast cold starts:</strong> Checkpoint snapshots every 100–1,000 operations so opening a years-old doc finishes in <code>&lt;200 ms</code> instead of replaying millions of keystrokes.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Total stored documents:** **500 million** active documents.
- **Concurrent open sessions:** **5 million** documents open simultaneously.
- **Operation ingress rate:** 10 million concurrent typers averaging 3 characters/sec &rarr; **30 million operation packets/sec** peak.
- **Operation payload sizing:** `doc_id` (16 B) + `user_id` (16 B) + `client_seq` (4 B) + `server_seq` (4 B) + `op_type` (1 B) + `position` (4 B) + `char/delta` (5 B) &approx; **50 bytes/op** &rarr; **~1.5 GB/s (12 Gbps)** raw network ingress before batching/compression.
- **Snapshot & compaction sizing:** Checkpointing every **100 operations** in Redis and persisting compressed snapshots every **1,000 operations** to PostgreSQL/S3 prevents Petabyte-scale raw operation replay and keeps document load times under **200 ms**.

**Core Requirements**
1. **Sub-100 ms Remote Sync:** Local edits apply in **0 ms** (optimistic UI); remote edits propagate in **`&lt;100 ms` p99** within a region.
2. **Eventual Strong Convergence:** Regardless of operation arrival order or temporary partitions, all clients viewing document `D` at revision `V` converge to byte-identical state.
3. **High Per-Document Concurrency:** Support **100 concurrent active editors** (and thousands of read-only viewers) on a single hot document without lock contention or UI reflow stalls.
4. **Zero Silent Data Loss:** Acknowledged edits must survive session server crashes via durable operation logs and periodic snapshots.

**Below the Line (Out of Scope)**
- Zero-knowledge client-side end-to-end encryption (E2EE)
- Cross-document global full-text search indexing
- Billing, enterprise DLP compliance, and audit exports

---

## 2. The Set Up

### Planning the Approach

A collaborative document editor is a **stateful, low-latency coordination system** rather than a stateless CRUD app. Focus your setup on three foundations:
1. The **client-server wire protocol** (initial snapshot bootstrap, bidirectional edit operations, acknowledgments, and ephemeral presence).
2. The **end-to-end operation lifecycle** from local keystroke to server serialization and remote convergence.
3. The **concurrency algorithm choice** (Operational Transformation vs. CRDT) and how it dictates session routing and storage layout.

### System Interface & API Contracts

```http
# 1. Bootstrap document state on page open (Client -> Document API)
GET /v1/documents/{docId}/snapshot
# Response: 200 OK -> { "docId": "doc_88192a01", "version": 10042, "content": "...", "tailOps": [...] }

# 2. Fetch historical revision snapshots (Client -> Document API)
GET /v1/documents/{docId}/revisions?cursor=rev_9900&limit=20

# 3. Persistent bidirectional sync channel (Client <-> Document Session Server)
WSS /v1/documents/{docId}/ws?lastKnownVersion=10042
```

Real-time WebSocket frames flowing over `WSS /v1/documents/{docId}/ws`:

```json
// Client -> Server: Batched Edit Operation Frame
{
  "type": "OPERATION",
  "doc_id": "doc_88192a01",
  "client_op_id": "cli_9182_77",
  "base_version": 42,
  "operation": {
    "type": "INSERT",
    "position": 14,
    "text": "Hello ",
    "attributes": { "bold": true }
  }
}

// Server -> Client: Authoritative Broadcast & ACK Frame
{
  "type": "COMMITTED_OP",
  "server_version": 43,
  "client_op_id": "cli_9182_77",
  "author_id": "usr_441029",
  "transformed_op": {
    "type": "INSERT",
    "position": 15,
    "text": "Hello ",
    "attributes": { "bold": true }
  }
}

// Bidirectional Ephemeral Frame: Live Cursor Telemetry (throttled to 20–30 Hz)
{
  "type": "CURSOR_UPDATE",
  "user_id": "usr_441029",
  "cursor_position": 21,
  "selection_range": [21, 27],
  "color": "#38bdf8"
}
```

### Data Flow & Core Entities

1. **Bootstrap:** Client fetches the latest compacted snapshot (`version: V`) plus any recent uncompacted tail operations, then opens a persistent WebSocket to the document's session leader.
2. **Optimistic Local Apply:** User A types; the editor applies the delta locally at **0 ms** and queues the operation in a local pending buffer.
3. **Transform & Commit:** The Document Session Server sequences the operation against `server_version`, transforms indices if concurrent edits arrived first, persists the committed operation to the hot WAL, and returns an `ACK` with the assigned `server_version`.
4. **Broadcast & Converge:** Connected collaborators receive `COMMITTED_OP`, transform it against their own unacknowledged local buffers, and patch the DOM cleanly.
5. **Compact & Persist:** Background workers periodically fold 100–1,000 committed operations into a fresh checkpoint snapshot in Redis, PostgreSQL, and S3.

#### Concurrency Architecture Comparison: OT vs. CRDT

| Dimension | Operational Transformation (OT) | CRDT (Conflict-free Replicated Data Type) |
| :--- | :--- | :--- |
| **Primary Implementations** | Google Docs, Apache Wave, Etherpad | Figma, Apple Notes, Yjs, Automerge |
| **Topology** | Centralized single-leader ordering per active document | Peer-to-peer or multi-leader client-server |
| **Core Mechanism** | Shifts integer character offsets (`T(Op_A, Op_B)`) based on concurrent operations | Assigns globally unique, immutable fractional/causal IDs to every character |
| **Memory Overhead** | Minimal (~0 bytes per character once applied; tiny op log) | Higher (24–32+ bytes of causal metadata & tombstones per character) |
| **Complexity Focus** | Complex server transformation matrix & single-leader routing | Complex client data structures, garbage collection of tombstones |

#### Core Storage Entities

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `DocumentMetadata` | `doc_id`, `owner_id`, `latest_version`, `snapshot_s3_key` | PostgreSQL (sharded by `doc_id`) | Ownership, permissions pointer, and latest durable checkpoint version |
| `OperationLog` | `(doc_id, server_version)`, `author_id`, `op_payload`, `created_at` | Redis Stream (hot tail) &rarr; Cassandra / DynamoDB | Ordered delta history between checkpoints and revision audit trail |
| `DocumentSnapshot` | `(doc_id, version)`, `compressed_blob`, `checksum` | Redis (hot 100-op) &amp; S3 (durable 1,000-op) | Fast `&lt;200 ms` document cold-start hydration without full log replay |
| `SessionPresence` | `(doc_id, user_id)`, `cursor_pos`, `selection`, `ttl` | In-memory Session Server / Redis PubSub | Ephemeral live cursors &amp; active editor list (never persisted to disk) |

---

## 3. High-Level Design

Build the architecture against each Functional Requirement, moving from fragile naive designs to production-ready real-time collaboration.

### 1) Real-Time Editing Transport & Cursor Presence

<SolutionTierAccordion
  tier="bad"
  title="HTTP Short Polling Every Second"
  summary="Clients POST each keystroke and poll GET /operations every 1,000 ms for collaborator updates."
>
  <p><strong>Approach:</strong> Browser clients send individual REST <code>POST /ops</code> requests per character and poll <code>GET /ops?since=V</code> on a 1-second timer.</p>
  <p><strong>Challenges:</strong> Violates the <code>&lt;100 ms</code> sync target by an order of magnitude, generates massive HTTP header/TLS overhead at 30M ops/sec (10x–20x payload bloat), and causes jarring cursor jumps when batched updates land every second.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="HTTP POST Edits + Server-Sent Events (SSE) Push"
  summary="Unidirectional SSE stream pushes remote operations while keystrokes travel over HTTP/2 POST."
>
  <p><strong>Approach:</strong> Clients subscribe to an SSE stream for remote edits and cursor updates, while sending local edits over multiplexed HTTP/2 POST calls.</p>
  <p><strong>Challenges:</strong> Works well for read-heavy viewers, but active typers sending frequent small edits and 25 Hz cursor telemetry pay repeated HTTP request/routing overhead and lose strict single-connection TCP ordering between outbound ops and inbound ACKs.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Persistent Bidirectional WebSockets + Optimistic UI + Ephemeral Presence"
  summary="Full-duplex WebSocket per active session with 0 ms local rendering and throttled cursor telemetry."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Upgrade to a persistent <code>WSS</code> connection at the edge Gateway routed by <code>doc_id</code>. Local edits render in <strong>0 ms</strong> into the editor model while frames stream over the WebSocket. Cursor updates travel on the same socket as ephemeral, loss-tolerant frames throttled to <strong>20–30 Hz</strong>—never written to the database.</p>
  <p><strong>Challenges:</strong> Requires stateful connection management, heartbeat timeouts, graceful reconnect draining during deploys, and consistent-hashed routing so collaborators reach the same coordination leader.</p>
</SolutionTierAccordion>

### 2) Concurrent Conflict Resolution & Strong Convergence

<SolutionTierAccordion
  tier="bad"
  title="Last-Write-Wins (LWW) or Pessimistic Document Locking"
  summary="Overwrite documents on save or lock paragraphs/documents while one user types."
>
  <p><strong>Approach:</strong> Either overwrite the full document blob with the latest timestamp (LWW), or issue a distributed lock so only one user can edit at a time.</p>
  <p><strong>Challenges:</strong> LWW silently destroys collaborators' concurrent work within seconds. Pessimistic locking kills real-time collaboration—a user leaving a tab open or losing Wi-Fi freezes the entire document or paragraph for everyone else.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="CRDT Engine (Yjs / Automerge) with Causal Character IDs"
  summary="Assign globally unique Lamport/fractional IDs to every character so concurrent edits commute without a central leader."
>
  <p><strong>Approach:</strong> Every character carries a unique causal identifier (e.g., <code>(siteId, clock)</code> + parent reference). Insertions and deletions commute deterministically on every client regardless of arrival order, enabling peer-to-peer or multi-leader relays.</p>
  <p><strong>Challenges:</strong> Every character ever typed—including deleted characters retained as <strong>tombstones</strong>—consumes 24–32+ bytes of metadata in RAM and serialization payloads. On a 200-page document with years of edits, tombstone bloat can balloon client heap usage into hundreds of megabytes unless aggressive epoch garbage collection is coordinated.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Server-Authoritative Operational Transformation (Jupiter OT Model)"
  summary="Centralized per-document session leader orders operations and transforms concurrent character offsets."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Route all active collaborators of a document to a single authoritative <strong>Document Session Server</strong>. Each client maintains a clean 3-state pipeline (<code>synchronized</code>, <code>awaitingAck</code>, <code>buffer</code>) per the Jupiter protocol. The server assigns monotonic <code>server_version</code> numbers, applies <code>T(Op_A, Op_B)</code> to shift concurrent character indices, and broadcasts the transformed operation.</p>
  <p><strong>Challenges:</strong> Demands single-leader session affinity per active document (solved via consistent hashing + fencing leases) and careful transformation invariants for rich-text attributes and multi-character ranges.</p>
</SolutionTierAccordion>

### 3) Revision History, Checkpointing & Offline Re-Sync

<SolutionTierAccordion
  tier="bad"
  title="Replay Every Raw Keystroke from Version 0"
  summary="Store only the append-only keystroke log and reconstruct the document on every open."
>
  <p><strong>Approach:</strong> Persist every character insert/delete forever and replay from operation <code>1</code> to <code>N</code> whenever a user opens the document or views history.</p>
  <p><strong>Challenges:</strong> A 50-page document edited over three months easily accumulates <strong>10 million+ raw operations</strong>. Downloading and replaying 10M operations freezes the browser tab for minutes and melts database read IOPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Tiered Checkpointing & Background Compaction"
  summary="Snapshot every 100 ops in Redis and every 1,000 ops to PostgreSQL/S3; replay only the tiny tail."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Session Server writes an in-memory snapshot to Redis every <strong>100 operations</strong> and persists a compressed snapshot to PostgreSQL + S3 every <strong>1,000 operations</strong>. Opening a document fetches the latest snapshot plus at most 100–1,000 tail deltas—hydrating in <code>&lt;200 ms</code>. Cold raw logs older than 30 days are compacted into hourly/daily revision checkpoints.</p>
  <p><strong>Challenges:</strong> Needs atomic versioning between the snapshot pointer and the operation log tail so no operation between <code>snapshot_version</code> and <code>tail_start</code> is skipped or double-applied.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="blob-sync" title="Google Docs Real-Time Collaborative Editing & OT Architecture" />

<PatternCallout
  pattern="Real-time Updates"
  href="/technical-knowledge/system-design/real-time-updates"
  summary="Full-duplex WebSockets pinned via consistent hashing to a single-leader Document Session Server combine 0 ms optimistic local edits with deterministic sub-100 ms convergence across up to 100 active collaborators."
/>

---

## 4. Potential Deep Dives

### 1) Operational Transformation Math & The Jupiter Single-Inflight Invariant

How does OT mathematically shift character offsets to preserve user intent when two edits cross in flight?

```text
Initial Document State: "CAT"  (Indices: C=0, A=1, T=2)

User A inserts "H" at index 0  -> Expects: "HCAT"
User B inserts "S" at index 3  -> Expects: "CATS"

Concurrent operations sent against server_version = 0:
  Op_A = Insert("H", pos: 0, base_version: 0)
  Op_B = Insert("S", pos: 3, base_version: 0)

1. Server receives Op_A first:
   - base_version (0) == server_version (0). No transform needed.
   - Server applies Op_A -> state becomes "HCAT" (server_version = 1).

2. Server receives Op_B (stale base_version = 0 vs. server_version = 1):
   - Naive apply at pos=3 would yield "HCST" (CORRUPTED!).
   - Run Transformation Function T(Op_B, Op_A):
     Since Op_A inserted 1 char at pos 0 <= Op_B.pos (3), shift Op_B forward by +1.
   - Transformed Op_B' = Insert("S", pos: 3 + 1 = 4).
   - Server applies Op_B' -> Final state: "HCATS" (server_version = 2).
```

- **Why the Jupiter Protocol Simplifies OT:** Classic decentralized OT requires satisfying **TP2** (transformation across arbitrary 3-way diamond histories, which is notoriously bug-prone). Google Docs avoids TP2 entirely by using the **client-server Jupiter protocol**:
  1. Each client has **at most one unacknowledged operation batch in flight** (`awaitingAck`).
  2. Subsequent keystrokes typed while waiting for the server `ACK` are queued and **composed** locally into a single `buffer` batch (e.g., merging 5 sequential keystrokes `"H","e","l","l","o"` into one `Insert("Hello")` op, cutting network packets by 5x–10x).
  3. On receiving a remote `COMMITTED_OP` from the server, the client transforms that incoming op against `awaitingAck` and `buffer`, updating its local offsets cleanly while preserving the invariant that server and client converge identically.
- **Tie-Breaking Same-Index Inserts:** If User A and User B both insert at `pos: 0` concurrently, `T(Op_B, Op_A)` uses a deterministic tie-breaker (such as **server arrival order** or lexicographical `user_id`) so all clients agree on `"AB..."` vs. `"BA..."`.

### 2) Document Session Affinity, Consistent Hashing & Failover

In OT, a single authoritative ordering leader must serialize edits for an active document. How do 100 collaborators reach that exact server—and survive if it crashes?

- **Two-Tier Edge + Consistent Hash Routing:**
  1. Clients connect to the nearest regional **WebSocket Edge Gateway** (terminating TLS close to the user for low TCP/TLS handshake latency).
  2. The Gateway hashes `doc_id` (`hash("doc_88192a01") % Ring`) using **Consistent Hashing with Virtual Nodes** (or queries a lightweight **Session Directory** in etcd/Redis) to forward frames over an internal persistent gRPC/TCP mesh to the owning **Document Session Server**.
- **Preventing Split-Brain Session Leaders (Fencing Tokens):**
  - Before accepting writes for `doc_123`, a Session Server acquires an ephemeral lease in **ZooKeeper / etcd** (TTL ~10 seconds, renewed every 3 seconds) that returns a monotonically increasing **fencing token** (`epoch = 47`).
  - Every operation appended to the durable Operation Log carries `epoch = 47`. If a GC-paused old leader wakes up and tries to flush stale writes with `epoch = 46`, the storage layer rejects it immediately.
- **Sub-2-Second Server Failover:**
  - If the owning Session Server crashes, its etcd lease expires (or health checks fail), clients auto-reconnect with exponential backoff + jitter (`200–1,000 ms`), and the new consistent-hash owner hydrates the latest **100-op Redis snapshot** plus the uncommitted WAL tail—resuming collaboration in **&lt;2 seconds**.

### 3) Document Compaction, Cold-Start Loading & 30 Hz Presence Throttling

- **Avoiding the 10-Million-Operation Cold Start:**
  - A 50-page document edited by a team for 3 months easily accumulates **10M+ individual keystrokes**. Replaying 10M deltas on open would stall the browser main thread for minutes.
  - **Two-stage checkpointing:** Every **100 committed operations**, the Session Server writes an updated compressed snapshot to **Redis** (`TTL: 24h`). Every **1,000 operations**, an async compaction worker persists an immutable checkpoint to **PostgreSQL + S3** and marks older fine-grained keystrokes eligible for archival compaction.
  - **Atomic boundary rule:** Snapshot metadata records exact `snapshot_version = 10,000`; the API reads `tailOps WHERE server_version > 10000`, guaranteeing zero missed or double-applied deltas and **`&lt;200 ms`** initial document load.
- **Preventing Cursor Broadcast Storms (100 Active Editors):**
  - If 100 users move their mouse or arrow keys at 60 events/sec, naive fanout generates `100 × 99 × 60 = 594,000` cursor messages/sec *for a single document*—thrashing browser DOM reflows!
  - **Mitigations:**
    1. **Client-side debounce + delta suppression:** Send `CURSOR_UPDATE` at most **20–30 Hz** and only when cursor/selection actually changes.
    2. **Server-side coalescing tick:** The Session Server batches all changed cursors for `doc_id` into **one combined presence frame every 50 ms** (`20 Hz`), reducing 100 individual WebSocket pushes per tick down to 1 coalesced packet per client.
    3. **Read-only viewer isolation:** Cap active cursor-emitting editors at 100; demote additional users to read-only **Observer** fanout servers fed asynchronously via Kafka/Redis PubSub so viral shared docs scale to **10,000+ viewers** without touching the OT leader.

### 4) Offline Editing Reconciliation & Multi-Region Collaboration

<SolutionTierAccordion
  tier="good"
  title="Single Home Region per Document + Edge WebSocket Termination"
  summary="Terminate WebSockets at regional edge PoPs; route edits over private backbone to the document's home region."
>
  <p><strong>Approach:</strong> Each document has a designated home region (pinned near its creator or primary team). Collaborators connect to local edge gateways, which forward frames over cloud backbone links to the home Document Session Server. Local keystrokes still render in <strong>0 ms</strong> optimistically.</p>
  <p><strong>Trade-offs:</strong> Cross-continental round-trips (e.g., Tokyo &harr; Virginia) take ~150–180 ms, slightly exceeding the <code>&lt;100 ms</code> intra-region target, but preserves strict single-leader OT ordering without cross-region consensus stalls.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Bounded Offline Buffer + Batch OT Rebase (or Hybrid CRDT for Offline-First)"
  summary="Compress offline edits locally in IndexedDB, rebase on reconnect in bounded chunks, and handle huge divergence safely."
>
  <p><strong>Approach:</strong> While offline, the client composes consecutive keystrokes into minimal coalesced operations inside browser <strong>IndexedDB</strong> (e.g., turning 2,000 typed characters into a handful of paragraph inserts rather than 2,000 single-char ops). On reconnect, if <code>server_version - base_version</code> is small (<code>&lt;5,000</code>), the Session Server transforms and merges the coalesced offline batch smoothly. If the user was offline for days and diverged massively, surface an explicit conflict-resolution diff or fallback to a structural block-level CRDT (like Notion/Figma's tree CRDT) for offline-first workloads.</p>
  <p><strong>Trade-offs:</strong> Local op composition shrinks reconnect transformation storms by 100x; pure OT still requires careful handling when a deleted section is edited offline for days.</p>
</SolutionTierAccordion>

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Identifies concurrent typing races and designs a clean WebSocket + storage architecture.',
    bar: [
      'Chooses WebSockets over polling and explains 0 ms optimistic local rendering.',
      'Models documents, operations, and snapshots cleanly in storage.',
      'Recognizes why Last-Write-Wins and document locks fail for real-time editing.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives OT/CRDT trade-offs, session routing affinity, and storage compaction proactively.',
    bar: [
      'Walks through OT index transformation T(Op_A, Op_B) and the Jupiter single-inflight buffer.',
      'Justifies OT vs. CRDT using character metadata/tombstone overhead vs. centralized leader constraints.',
      'Designs consistent hashing session affinity and 100/1,000-op checkpointing for sub-200 ms cold starts.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates production failure modes, split-brain safety, viral read fanout, and offline/multi-region realities.',
    bar: [
      'Protects single-leader OT with etcd/ZooKeeper leases + monotonic fencing tokens during GC pauses.',
      'Isolates read-only viewers from the OT leader and coalesces cursor telemetry at 20–30 Hz.',
      'Handles offline IndexedDB op composition, massive divergence edge cases, and multi-region latency budgets.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Collaborative Document Editor Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate Latency Perception from Consistency Truth:** Frame the dual latency budget upfront—**0 ms local optimistic apply** (so typing never feels laggy) paired with **`&lt;100 ms` remote convergence** and **Eventual Strong Convergence** (every client at version `V` must see identical bytes).
2. **Anchor on the Concurrency Model First:** Explicitly compare **OT (single-leader server, ~0 B per-char overhead)** vs. **CRDT (leaderless/P2P, ~24–32 B per-char tombstone overhead)** so the interviewer sees why routing, state, and storage follow directly from this choice.
3. **Call Out Scale & Hot-Document Boundaries:** 30M ops/sec global ingress is horizontally shardable by `doc_id`, whereas **single-document hotness** (100 active editors + thousands of viewers) requires coalesced presence ticks and decoupled observer fanout.
4. **Close With Storage & Day-2 Lifecycle:** Never store or replay raw keystrokes forever—pair a hot Redis WAL with **100/1,000-op tiered checkpoint snapshots** so cold opens stay `&lt;200 ms`.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just store paragraphs in PostgreSQL and use optimistic locking (`UPDATE ... WHERE version = 42`)?"
* **Junior/Mid Answer:** *"Yes, optimistic locking prevents lost updates—if version 42 fails, the client just retries with version 43."*
* **Principal Rebuttal:** *"At 3 keystrokes/sec across 20 typers, optimistic lock retries create an **infinite retry storm** and force every losing client to throw away or manually re-merge concurrent edits inside the same paragraph. Real-time collaboration requires **intention-preserving transformation (OT)** or **commutative IDs (CRDT)** so concurrent operations at version 42 both succeed and merge deterministically without blocking."*

#### Trap 2: "CRDTs don't need a central server, so why doesn't Google Docs just replace OT with a CRDT?"
* **Junior/Mid Answer:** *"OT is just legacy; modern systems should always use CRDTs because they work without coordination."*
* **Principal Rebuttal:** *"CRDTs trade centralized coordination for **per-character causal metadata and tombstone memory bloat**. A text CRDT stores 24–32+ bytes of ID/parent pointers per character—including every deleted character until a global epoch garbage-collection barrier runs. For massive rich-text documents backed by reliable cloud servers, **Jupiter OT** keeps memory near 0 bytes per character and keeps complex transformation logic safely versioned on the server."*

#### Trap 3: "Put stateless WebSocket servers behind a round-robin load balancer and store document state in Redis."
* **Junior/Mid Answer:** *"Keeping the document servers stateless lets any server handle any keystroke using Redis transactions."*
* **Principal Rebuttal:** *"Round-robin routing forces every single keystroke to acquire a distributed Redis lock, deserialize the document/history, run OT, and cross-broadcast via Pub/Sub—adding latency and risking race conditions at 30M ops/sec. Pinning each active document via **consistent hashing** to a stateful **single-leader Session Server** (guarded by an etcd lease + fencing token) lets transformations run in L1/RAM in microseconds and batch-flush asynchronously to Redis/S3."*

#### Trap 4: "Every time a user moves their cursor or types a letter offline for 3 days, just replay everything identically over the WebSocket."
* **Junior/Mid Answer:** *"Yes, keeping one uniform pipeline for cursors and offline edits simplifies the client."*
* **Principal Rebuttal:** *"Two production disasters happen immediately: (1) unthrottled cursor frames from 100 editors trigger **hundreds of thousands of broadcasts/sec** and freeze mobile browsers with DOM reflows—coalesce presence into **20 Hz server ticks** and never persist it; (2) replaying 50,000 uncompacted offline keystrokes against a server that advanced 100,000 versions triggers $O(N \times M)$ OT transform spikes—always **compose offline operations locally in IndexedDB** before rebasing."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Concurrency control** | *"Use database locks or last-write-wins."* | *"Use **Jupiter OT** (single-inflight buffer + `T(Op_A, Op_B)`) or **CRDTs**, trading leader affinity vs. tombstone RAM."* |
| **WebSocket routing** | *"Put WebSocket servers behind round-robin LB."* | *"Use **consistent hashing by `doc_id`** to a single-leader Session Server guarded by **etcd fencing tokens**."* |
| **History & cold starts** | *"Save every keystroke in a DB table and load them."* | *"Write **100-op Redis** and **1,000-op S3/Postgres checkpoints**; load snapshot + tiny WAL tail in `&lt;200 ms`."* |
| **100+ users & cursors** | *"Broadcast every cursor change to all connected users."* | *"Throttle/coalesce presence at **20–30 Hz** and offload read-only viewers to separate **Observer fanout nodes**."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Real-time Updates](/technical-knowledge/system-design/real-time-updates)
- [Handling Contention](/technical-knowledge/system-design/handling-contention)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Large Blobs & File Sync](/technical-knowledge/system-design/large-blobs)
- [System Design Knowledge Base](/system-design)
