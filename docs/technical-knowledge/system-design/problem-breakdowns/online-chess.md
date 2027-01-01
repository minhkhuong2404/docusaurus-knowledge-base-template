---
id: online-chess
title: Design a Real-Time Multiplayer Chess Platform Like Chess.com
sidebar_label: 30. Online Chess
description: Staff-level system design breakdown for a real-time multiplayer chess platform with Glicko-2 matchmaking, authoritative bitboard validation, RTT lag-compensated clocks, and hierarchical spectator fan-out.
tags: [system-design, problem-breakdowns, real-time-updates, websockets, multiplayer, redis, kafka]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Online Chess Platform

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
    { label: 'Handling Contention', href: '/technical-knowledge/system-design/handling-contention' },
  ]}
  companies={['Chess.com', 'Roblox', 'Meta', 'Discord', 'Valve']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is an Online Chess Platform?]
An online multiplayer chess platform (such as Chess.com or Lichess) matches millions of players globally by skill rating, maintains persistent low-latency WebSocket connections for fast time controls (Bullet 1m, Blitz 3m, Rapid 10m), enforces chess rules and millisecond-accurate clocks on an authoritative server, and streams live grandmaster matches to hundreds of thousands of concurrent spectators.
:::

### Functional Requirements

**Core Requirements**
1. **Real-Time Rating Matchmaking:** Pair two players with compatible Glicko-2 / Elo ratings (initial target `±50` points) and identical time controls within 5 seconds.
2. **Authoritative Move Validation & State Sync:** Validate every move server-side against legal chess rules and broadcast accepted moves to both players in real time.
3. **High-Precision Lag-Compensated Chess Clocks:** Track remaining clock time per player at millisecond granularity while compensating fairly for transient network transit latency.
4. **Game Termination, Reconnects & Rating Updates:** Handle checkmate, stalemate, resignation, draw agreements, and timeouts; enforce a 30-second disconnect grace window; and update Glicko-2 ratings atomically on game completion.
5. **Live Spectator Broadcasting:** Allow up to 200,000+ viewers to watch marquee grandmaster games concurrently without degrading move latency for the two active players.

**Below the Line (Out of Scope)**
- Turn-based correspondence chess (multi-day async games), puzzle rush, and bots/AI sparring opponents
- In-game video/voice chat and rich social club forums
- Post-game interactive engine analysis UI and automated tournament bracket scheduling

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive the architecture of an Online Chess Platform?"
  hint="Think about peak move QPS, zero client trust, clock fairness under mobile jitter, and spectator fan-out isolation."
>
  <ul>
    <li><strong>Peak active scale:</strong> 10M Daily Active Players, <strong>1M concurrent active games</strong>, and up to <strong>500,000 live spectators</strong>.</li>
    <li><strong>Move ingress QPS:</strong> ~500,000 moves/sec peak across Bullet/Blitz games (1 move every ~2 seconds per active game).</li>
    <li><strong>Move &amp; clock sync latency:</strong> <code>&lt;50 ms</code> p95 end-to-end delivery over persistent WebSockets.</li>
    <li><strong>Zero client trust:</strong> Clients cannot validate legality, mutate clocks, or declare outcomes — the server is strictly authoritative.</li>
    <li><strong>5-year PGN storage:</strong> 10M games/day × 365 × 5 ≈ 18B games (~500 bytes PGN each) ≈ <strong>9 TB</strong> raw game history.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Daily Active Players (DAU):** 10 million players (~10 million completed games/day).
- **Concurrent Active Games:** **1 million active games** at peak (~2 million connected active player sockets + ~500,000 spectator sockets).
- **Move Ingress Throughput:** Assuming an average cadence of 1 move every 2 seconds across Bullet/Blitz matches, `1,000,000 / 2` = **500,000 moves/sec peak**.
- **Spectator Fan-Out Spike:** A single World Championship match can attract **200,000+ concurrent spectators** to one board.
- **5-Year Game Storage:** `10M games/day × 365 × 5` ≈ **18 billion games**. At ~40 moves (~500 bytes compact PGN per game), raw archive storage is **~9 TB** (and ~3–4 TB after Zstandard compression).

**Core Requirements**
1. **Ultra-Low Move & Clock Latency:** Deliver validated moves and synchronized clock snapshots in **`&lt;50 ms` p95** inside the same region.
2. **Zero Client Trust (Authoritative State):** Reject illegal moves, sequence-number replays, and forged client timestamps on the server.
3. **Lag-Fair Clock Accounting:** Prevent players on high-latency mobile links from losing clock time purely to network transit delay (bounded by a strict lag-credit cap).
4. **Fault Isolation Between Players and Spectators:** A 200k-viewer thundering herd must never introduce GC pauses, socket saturation, or CPU spikes on the active Game Session Server.
5. **Graceful Failover & Reconnects:** Allow players 30 seconds to reconnect after transient mobile drops without losing game state on pod crashes.

**Below the Line (Out of Scope)**
- Hard multi-region active-active write consensus for a single game (one active game is pinned to a single authoritative region/node)
- Live audio commentary streaming and video transcoding

---

## 2. The Set Up

### Planning the Approach

An online chess platform is a **stateful, latency-sensitive, turn-based real-time system** with an asymmetric read fan-out problem. Organize the design around:
1. **The Wire Protocol & API Contracts:** Matchmaking REST/WS entry points and compact bidirectional WebSocket move/clock frames.
2. **Stateful Hot-Path vs. Durable Cold-Path Separation:** Active boards and timers live in RAM on partitioned Game Session Servers; completed PGNs and ratings persist asynchronously to durable databases.
3. **Contention & Fairness Controls:** Per-game single-writer turn serialization, RTT lag compensation, and decoupled spectator distribution trees.

### System Interface & API Contracts

```http
# 1. Enter matchmaking queue (Client -> Matchmaking Service)
POST /v1/matchmaking/queue
Authorization: Bearer <jwt>
Content-Type: application/json
{
  "timeControl": "180+2",
  "rated": true,
  "regionHint": "us-east"
}
# Response: 202 Accepted -> { "ticketId": "mm_99410a", "wsEndpoint": "wss://ws.chess.example/lobby" }
```

Persistent bidirectional WebSocket frames on the active **Game Session Server** (`wss://game-us-east-14.chess.example/v1/games/{gameId}`):

```json
// 2. Client -> Server: Submit move with monotonic ply sequence and client send timestamp
{
  "type": "MAKE_MOVE",
  "gameId": "gm_88192a01",
  "ply": 1,
  "move": "e2e4",
  "clientSendTimeMs": 1774301980120
}

// 3. Server -> Both Players & Spectator Stream: Authoritative move ack + synchronized clocks
{
  "type": "MOVE_MADE",
  "gameId": "gm_88192a01",
  "ply": 1,
  "move": "e2e4",
  "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  "whiteTimeLeftMs": 178240,
  "blackTimeLeftMs": 180000,
  "turn": "BLACK",
  "serverTimeMs": 1774301980145
}
```

### Data Flow & Core Entities

1. **Queue & Pair:** Player submits a `timeControl` preference; Matchmaker reads rating pools in Redis Sorted Sets and pairs two players within an expanding rating window.
2. **Allocate Session:** Matchmaker assigns a regional **Game Session Server** equidistant between both players, initializes the board and clocks in memory, and notifies both clients via `MATCH_FOUND`.
3. **Play & Sync:** Both clients hold persistent WebSockets to the assigned Game Session Server. Each `MAKE_MOVE` frame is validated against an in-memory **bitboard engine**, lag-compensated, persisted to a lightweight recovery snapshot/WAL, and broadcast as `MOVE_MADE`.
4. **Spectate & Persist:** Verified moves are published asynchronously to a spectator Pub/Sub relay tree; upon termination, a `GameCompleted` event triggers durable PGN storage, Glicko-2 rating updates, and async anti-cheat evaluation.

| Entity | Key Columns / Fields | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Player` | `player_id`, `username`, `bullet_rating`, `blitz_rating`, `rapid_rating`, `rating_deviation` | PostgreSQL (sharded by `player_id`) | Authoritative player profile & Glicko-2 ratings |
| `MatchmakingPool` | Key: `mm:{region}:{timeControl}`, Score: `rating`, Member: `player_id` | Redis Cluster (Sorted Sets) | Sub-millisecond range queries for skill pairing |
| `ActiveGameSession` | `game_id`, `white_id`, `black_id`, `bitboard_state`, `clocks_ms`, `ply`, `last_tick_ms` | Game Server RAM + Redis WAL | Microsecond move validation & timer execution |
| `ChessGameArchive` | `game_id`, `white_id`, `black_id`, `time_control`, `status`, `winner_id`, `pgn_zstd`, `started_at` | PostgreSQL / Cassandra + Object Store | 18B-game durable history & opening analytics |

---

## 3. High-Level Design

Build the architecture against each core functional requirement, contrasting fragile approaches against production-grade designs.

### 1) Real-Time Rating Matchmaking

<SolutionTierAccordion
  tier="bad"
  title="Relational SQL Polling Table (ORDER BY ABS(rating - target))"
  summary="Store queued players in PostgreSQL and run range-scan queries every second per waiting user."
>
  <p><strong>Approach:</strong> Insert waiting players into a <code>match_queue</code> SQL table and run periodic <code>SELECT ... WHERE time_control = ? ORDER BY ABS(rating - ?) FOR UPDATE SKIP LOCKED</code> queries.</p>
  <p><strong>Challenges:</strong> At tens of thousands of concurrent queue entries across Bullet/Blitz pools, <code>ABS(rating - ?)</code> defeats B+Tree index ordering, triggering full partition scans, row-lock contention, and stale double-matches under concurrency.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Redis Sorted Sets Partitioned by Time Control + Expanding Window Workers"
  summary="Score waiting players by rating in ZSETs and claim pairs atomically via Lua scripts."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Partition matchmaking queues by <code>(region_cluster, time_control)</code> using <strong>Redis Sorted Sets (<code>ZSET</code>)</strong> where the score is the player's Glicko-2 rating. Matchmaker workers run an atomic <strong>Lua script</strong> (<code>ZRANGEBYSCORE</code> + <code>ZREM</code> in one single-threaded Redis round-trip) so two workers can never match the same player twice:</p>
  <ul>
    <li><strong>0–2s wait:</strong> Search within <code>±50</code> rating points.</li>
    <li><strong>Every +2s elapsed:</strong> Widen search window by <code>±25</code> points (capped at <code>±300</code>) and prefer balancing recent White/Black color streaks.</li>
    <li><strong>Session handoff:</strong> Once popped atomically, the worker reserves a Game Session Server slot and pushes a <code>MATCH_FOUND</code> WebSocket event containing the signed session token and server endpoint.</li>
  </ul>
</SolutionTierAccordion>

### 2) Authoritative Move Validation & Clock Synchronization

<SolutionTierAccordion
  tier="bad"
  title="Client-Validated Moves + Stateless REST DB Round-Trips"
  summary="Let the browser validate rules/clocks or write every move synchronously to PostgreSQL via HTTP POST."
>
  <p><strong>Approach:</strong> Option A trusts the client to enforce legal moves and countdown timers; Option B sends every move as a stateless HTTP <code>POST /move</code> that loads FEN state from PostgreSQL, acquires a row lock, updates the DB, and notifies the opponent.</p>
  <p><strong>Challenges:</strong> Client authority is trivially exploited via browser DevTools or modified clients (illegal moves, frozen clocks). Meanwhile, stateless DB round-trips add 15–40 ms of disk/network serialization per move — blowing the <code>&lt;50 ms</code> SLA at 500,000 moves/sec and turning 1-minute Bullet games into unplayable lag-fests.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Redis-Backed Stateless Game Workers"
  summary="Hold game state in Redis and let any stateless WebSocket gateway process moves via optimistic locks."
>
  <p><strong>Approach:</strong> WebSocket gateways connect to any worker; each move runs a Redis Lua script to fetch the board state, validate legality, update clocks, and publish the result back over Redis Pub/Sub.</p>
  <p><strong>Challenges:</strong> Every single move incurs multiple cross-AZ network hops (Client &rarr; Gateway &rarr; Worker &rarr; Redis &rarr; Gateway &rarr; Opponent) plus serialization overhead, making active millisecond timeout timers unreliable without a dedicated owner scheduling timeouts in memory.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Stateful Authoritative Game Session Servers (Pinned Actor per Game)"
  summary="Route both players to a single regional Game Session Server holding bitboards and timers in RAM."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Each active game is pinned to one <strong>Game Session Server</strong> (written in C++, Rust, or low-GC Java/Go) using an in-memory single-writer actor/event-loop model:</p>
  <ul>
    <li><strong>Sticky WebSocket routing:</strong> Consistent hashing or explicit session directory maps <code>gameId</code> to its owning Game Session Server.</li>
    <li><strong>Zero-lock RAM validation:</strong> The server validates the move via 64-bit <strong>bitboards</strong> in <code>&lt;1 µs</code>, applies RTT lag compensation, appends the increment (e.g., +2s), checks for checkmate/draw, and broadcasts <code>MOVE_MADE</code> immediately.</li>
    <li><strong>Asynchronous durability:</strong> Simultaneously writes a lightweight move delta to a Redis WAL/stream so a standby node can recover the board if the host crashes, without blocking the hot <code>&lt;50 ms</code> player broadcast path.</li>
  </ul>
</SolutionTierAccordion>

### 3) Live Spectator Broadcasting & Disconnect Reconnection

- **Spectator Isolation:** Active Game Session Servers **only** maintain WebSocket connections for the two players. Verified moves are emitted asynchronously to a regional Pub/Sub topic (`game:stream:{gameId}`), where a separate **Spectator Relay Fleet** fans out updates to 200,000+ viewers.
- **Disconnect Grace Period:** When a player's WebSocket closes abnormally, the server marks the player `DISCONNECTED`, broadcasts an advisory notice to the opponent, and starts a **30-second grace timer** (while their main chess clock continues ticking if it is their turn). Reconnecting with a valid session JWT within 30 seconds restores full board + clock state seamlessly; failing to return triggers an automatic abandonment forfeit.

<SystemDesignArchitectureDiagram systemType="realtime-chat" title="Chess.com Matchmaking, Move Engine & Clock Sync Topology" />

<PatternCallout
  pattern="Real-time Updates"
  href="/technical-knowledge/system-design/real-time-updates"
  summary="Persistent WebSockets pinned to stateful Game Session Servers deliver sub-50ms bidirectional turn updates, while a decoupled Pub/Sub relay tier absorbs massive one-to-many spectator fan-out."
/>

---

## 4. Potential Deep Dives

### 1) Network Lag Compensation & Server-Authoritative Chess Clocks

In fast time controls (1-minute Bullet with 0s increment), losing 150 ms per move to cellular RTT costs a player **6+ seconds over a 40-move game** — deciding matches by ISP routing rather than chess skill.

<SolutionTierAccordion
  tier="bad"
  title="Deduct Raw Server Arrival Time (Uncompensated Clock)"
  summary="Stop the active player's clock only when the TCP/WebSocket frame reaches the server."
>
  <p><strong>Approach:</strong> Suppose Player A has <code>500 ms</code> remaining, decides on a move in <code>300 ms</code>, and sends it over a <code>150 ms</code> one-way network link. The server receives the packet at <code>450 ms</code> and subtracts the full <code>450 ms</code>.</p>
  <p><strong>Challenges:</strong> Even worse, if the player has <code>200 ms</code> left and thinks for <code>100 ms</code> over a <code>150 ms</code> link, the server's timeout wheel fires at <code>t = 200 ms</code> while the move is still in flight — causing an unfair flag/forfeit despite the player moving in time.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Bounded RTT Half-Trip Lag Compensation + Timeout Grace Buffer"
  summary="Continuously calibrate RTT/clock skew via WebSocket ping/pong and credit verified transit delay up to a hard cap."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Game Session Server continuously measures each player's <strong>Round-Trip Time (RTT)</strong> and clock offset using lightweight application-level <code>PING</code>/<code>PONG</code> heartbeats every 2–5 seconds (exponentially weighted moving average, discarding outliers):</p>
  <ol>
    <li><strong>Estimate One-Way Latency (OWL):</strong> <code>OWL = RTT / 2</code>.</li>
    <li><strong>Compute Actual Thinking Time:</strong> Using server-observed elapsed turn time <code>ΔT_server = T_recv - T_turn_start</code> and client-reported move duration <code>ΔT_client</code>, calculate implied transit lag <code>L_claimed = ΔT_server - ΔT_client</code>.</li>
    <li><strong>Apply Bounded Lag Credit:</strong> Credit back <code>L_credited = min(L_claimed, OWL + jitter_margin, MAX_LAG_CAP)</code> where <code>MAX_LAG_CAP</code> is typically <strong>250–500 ms</strong> (prevents "lag-switch" cheating where an attacker freezes their own client clock or delays packets artificially).</li>
    <li><strong>Grace Timeout Scheduling:</strong> The server delays declaring a flag by <code>min(OWL, MAX_LAG_CAP)</code> past zero so a legitimate move already in flight when the clock hit <code>00:00.0</code> is still accepted if its compensated timestamp proves it left before expiry.</li>
  </ol>
</SolutionTierAccordion>

### 2) Sub-Microsecond Move Validation with Bitboard Engines

How does a single Game Session Server host **10,000+ concurrent games** (~5,000 moves/sec per host) without saturating CPU cores or triggering GC pauses?

- **64-Bit Bitboard Representation:** Because a chessboard has exactly 64 squares, the entire state of any piece type maps cleanly into a single 64-bit unsigned integer (`uint64_t` / `long`), where bit `i` (`0..63`) indicates presence on square `i`:
  - 12 bitboards for pieces (`white_pawns`, `white_knights`, ..., `black_kings`) + occupancy masks (`white_occ`, `black_occ`, `all_occ`) + castling/en-passant/half-move metadata ≈ **~160 bytes per board state**.
  - **10,000 active games fit in ~1.6 MB of RAM** — small enough to stay hot inside **L2/L3 CPU cache**!
- **Branchless Bitwise Validation:** Legal sliding-piece attacks (rooks, bishops, queens) use precomputed **Magic Bitboards** (two array lookups + one 64-bit multiply/shift), while knights/kings are single table lookups:
  - `attack_mask = knight_attacks[sq] & ~friendly_occ`
  - Checking legality, king pin constraints, and checkmate completes in **`&lt;1 microsecond` (`&lt;1 µs`)** — roughly 1,000x faster than naive 8×8 object-oriented board loops.
- **Single-Writer Partitioned Event Loop:** Pinning each `gameId` deterministically to a worker thread/actor eliminates mutex contention and false sharing across CPU cores (`pthread` / `epoll` or Netty-style event loop).

### 3) Scaling Grandmaster Spectator Fan-Out (200,000+ Concurrent Viewers)

When Magnus Carlsen plays Hikaru Nakamura, 200,000+ spectators subscribe to a single `gameId`. If the Game Session Server pushes `MOVE_MADE` directly over 200,000 WebSocket descriptors, kernel socket buffer exhaustion, TLS encryption CPU, and head-of-line slow consumers will freeze the active players' clocks.

- **Two-Tier Hierarchical Relay Tree:**
  1. **Tier 0 (Authoritative Game Server):** Talks **only** to White and Black (2 WebSockets). Emits each validated `MOVE_MADE` payload once to a regional **Redis Pub/Sub** or **Kafka** topic (`game:stream:{gameId}`).
  2. **Tier 1 (Regional Fan-Out Aggregators / Edge Relays):** Stateless WebSocket Edge Relays subscribe selectively (only if at least 1 local spectator is watching `gameId`). Each relay node holds ~5,000–10,000 spectator connections, deserializes the move **once**, serializes the outbound WebSocket frame buffer **once**, and writes the shared frame buffer across all subscribed sockets (`sendmsg` / zero-copy broadcast).
  3. **Backpressure Isolation:** If a spectator's mobile connection stalls, the Edge Relay drops stale intermediate frames or disconnects that spectator without ever applying backpressure to Tier 0. Game Session Server CPU remains **`&lt;1%`** regardless of whether 0 or 250,000 spectators are watching.

### 4) Multi-Region Equidistant Session Placement & Host Failover

Because chess is turn-based yet lag-sensitive, placing a game server in `us-east` for a match between a player in Tokyo (160 ms RTT) and London (75 ms RTT) creates structural asymmetry even with lag compensation.

- **Latency-Aware Session Placement:** Clients measure RTT to regional edge PoPs (`us-east`, `eu-central`, `ap-northeast`, `sa-east`) at lobby login and attach a compact latency vector to matchmaking requests. When pairing two cross-continent players, the Matchmaker selects the region minimizing `max(RTT_A, RTT_B)` and `|RTT_A - RTT_B|` (for example, `us-west` for Tokyo + New York).
- **Host Crash Recovery (Warm Standby via Redis WAL):** Every accepted move synchronously (or pipelined within 1–2 ms) appends `{ply, move, white_ms, black_ms, server_ts}` to a short-TTL Redis Stream / Hash (`game:wal:{gameId}`). If a Game Session Server crashes mid-game:
  1. Both clients' WebSocket connections drop and hit the load balancer's reconnect path.
  2. A deterministic standby node claims ownership of `gameId` via an atomic Redis lease (`SET lock:game:{gameId} node_id NX PX 10000`), replays the bitboard + clock state from `game:wal:{gameId}`, pauses clocks for the brief failover window (~2–3 seconds), and resumes play transparently.

### 5) PGN Persistence, Opening Explorer & Anti-Cheat Pipelines

- **Zero-Blocking Post-Game Pipeline:** On checkmate/resign/timeout, the Game Session Server emits a `GameCompleted` event to **Apache Kafka** and tears down in-memory timers. Downstream consumers handle:
  1. **Atomic Rating & Archive Writer:** Updates both players' Glicko-2 ratings and inserts the Zstandard-compressed PGN into the primary database inside an idempotent transaction keyed by `gameId`.
  2. **Opening Explorer Indexing (Zobrist Hashing):** Computers hash each of the first 15–20 plies with a 64-bit **Zobrist hash** (position fingerprint independent of move-order transpositions) and increment White-win / Draw / Black-win counters in an OLAP/KV store (`ClickHouse` or `RocksDB`) for instant opening-book lookups.
  3. **Asynchronous Anti-Cheat Scoring:** A dedicated engine cluster evaluates high-suspicion or high-rated games against Stockfish/Leela centipawn loss distributions and **move-timing variance** (humans think longer on complex tactical branches; engine-assisted cheaters exhibit unnaturally uniform 1.5–2.5s move times regardless of position complexity). Flagged accounts are queued for manual/automated rating clawbacks without slowing live gameplay.

### Architectural Trade-Off Matrix

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Game State Ownership** | Stateless workers + DB/Redis per move | Stateful Game Session Server (pinned actor) | **Pinned Stateful Actor:** Keeps bitboard validation (`&lt;1 µs`) and millisecond timeout wheels in RAM; avoids cross-AZ lock round-trips per move. |
| **Clock Authority** | Client-reported elapsed clock | Server clock + bounded RTT lag compensation | **Server + Bounded RTT Credit:** Prevents forged client timestamps while protecting honest high-ping players up to a 250–500 ms cap. |
| **Spectator Distribution** | Direct sockets on Game Server | Tiered Pub/Sub &rarr; Regional Edge Relays | **Tiered Relay Tree:** Guarantees 200k spectator spikes never contend with active player sockets or server CPU. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Establishes core real-time WebSocket connectivity, basic schemas, and server-side validation.',
    bar: [
      'Chooses persistent WebSockets over HTTP polling for sub-second bidirectional moves.',
      'Models Player, Game, and Move entities cleanly and enforces server-side move validation.',
      'Proposes a basic rating-bucketed matchmaking queue in Redis or a queue service.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives stateful session routing, clock fairness, and spectator isolation proactively.',
    bar: [
      'Designs pinned Game Session Servers with in-memory bitboards for sub-microsecond validation.',
      'Details RTT half-trip lag compensation with a hard cap to prevent lag-switch exploits.',
      'Decouples 200k+ grandmaster spectators via a hierarchical Pub/Sub Edge Relay tree.',
      'Handles disconnect 30-second grace periods and atomic Lua matchmaking claims.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Addresses multi-region fairness, crash recovery without split-brain, and Day-2 integrity.',
    bar: [
      'Architects equidistant regional session placement using client PoP latency vectors.',
      'Designs warm-standby failover via Redis WAL + atomic lease ownership without losing clocks.',
      'Details async Kafka pipelines for Zobrist opening explorers and Bayesian/timing anti-cheat.',
      'Quantifies 5-year PGN storage (~9 TB raw) and L2/L3 cache locality of bitboard actors.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Online Chess Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Authoritative Invariant:** Never trust the client for move legality, turn order, or elapsed time — every active game has **exactly one authoritative single-writer server** holding the board and clock in RAM.
2. **Do the Capacity Math Upfront:** 1M concurrent games at ~1 move every 2s = **500k moves/sec peak**; 10M games/day × 5 years = **18B games (~9 TB PGN)**; marquee GM matches drive **200k+ asymmetric read spectators** on a single board.
3. **Separate Latency-Critical Play from Fan-Out & Persistence:** Keep the 2-player WebSocket path strictly in RAM (`&lt;50 ms` p95); push spectator broadcasts to Edge Relays and PGN/rating/anti-cheat writes to async Kafka consumers.
4. **Address Fairness & Failure Boundaries:** Protect high-ping mobile players via **capped RTT lag compensation** and survive host crashes via a lightweight **Redis WAL + atomic lease failover**.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not keep the architecture completely stateless by storing the FEN string in PostgreSQL or Redis and letting any server handle each move?"
* **Junior/Mid Answer:** *"Stateless servers are easier to autoscale behind a round-robin load balancer, and Redis is fast enough for every move."*
* **Principal Rebuttal:** *"Stateless workers suffer from **timer ownership and cross-node contention**. Who fires the exact millisecond timeout flag if the losing player stops sending moves? Polling a DB for 1M concurrent expiring clocks doesn't scale. Pinning each active game as an in-memory actor on a **Game Session Server** keeps bitboards in L2/L3 cache (`&lt;1 µs` validation), runs a native local timer wheel for instant timeouts, and writes an async WAL delta to Redis solely for crash recovery."*

#### Trap 2: "Just trust the client's `thinkingTimeMs` field so mobile players never lose time due to lag!"
* **Junior/Mid Answer:** *"Yes, having the client measure how long the player took before clicking is the fairest way to ignore network lag."*
* **Principal Rebuttal:** *"Trusting an unverified client delta allows trivial **clock freezing** — a cheater pauses the JS event loop or intercepts the JSON packet to claim `thinkingTimeMs = 50` after thinking for 40 seconds! Always treat the **server clock as authoritative**, measure true `RTT` continuously via WebSocket ping/pong, and credit back **at most `min(claimed_lag, RTT/2 + margin, 250–500 ms)`**."*

#### Trap 3: "During a World Championship match, 200,000 viewers connect to the game's WebSocket URL. Can't our Go/Netty Game Server just handle 200k sockets?"
* **Junior/Mid Answer:** *"Modern async servers easily hold 200k idle WebSockets, so one beefy node can broadcast to all viewers."*
* **Principal Rebuttal:** *"Holding 200k idle sockets is different from **fanning out 200k TLS-encrypted frames simultaneously every 1–2 seconds** under Bullet/Blitz bursts — slow consumer TCP buffers and kernel write contention will stall the same event loop ticking the players' clocks! Isolate active gameplay: Tier 0 serves **only the 2 players** and publishes moves once to Redis Pub/Sub / Kafka, while regional **Spectator Edge Relays** fan out shared serialized buffers to 5k–10k viewers each."*

#### Trap 4: "How do you guarantee two Matchmaker workers don't pair the same waiting player into two different games?"
* **Junior/Mid Answer:** *"Put a mutex in the Matchmaker service or check if the player is still in the Redis Sorted Set before creating the game."*
* **Principal Rebuttal:** *"Checking `ZRANGEBYSCORE` and then calling `ZREM` from an application worker is a classic **check-then-act race condition** under multi-worker concurrency. Execute the candidate search, rating-compatibility check, and `ZREM` of **both** players inside a **single atomic Redis Lua script** (or `ZMPOP`-style atomic claim), keyed by `(region, time_control)`."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Game server state** | "Store board state in SQL/Redis on every move." | "Pin active games to **stateful bitboard actors** in RAM (`~160 B/game`, `&lt;1 µs` validation) + async Redis WAL." |
| **Matchmaking concurrency** | "Poll SQL or read Redis ZSET and delete in app code." | "Partition Redis ZSETs by `(region, timeControl)` and claim pairs atomically in one **Lua script**." |
| **Clock lag fairness** | "Use client timestamps or ignore network delay." | "Measure live `RTT/2` via WebSocket ping/pong and apply **bounded lag credit** (capped at 250–500 ms)." |
| **Grandmaster spectators** | "Push updates to all viewers from the game server." | "Keep Tier 0 strictly to **2 player sockets**; offload 200k+ viewers to a **hierarchical Pub/Sub Edge Relay tree**." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Real-time Updates](/technical-knowledge/system-design/real-time-updates)
- [Handling Contention](/technical-knowledge/system-design/handling-contention)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [System Design Knowledge Base](/system-design)
