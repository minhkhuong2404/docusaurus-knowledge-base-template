---
id: whatsapp
title: Design a Real-Time Messaging App Like WhatsApp
sidebar_label: 8. WhatsApp (Real-Time Chat)
description: Staff-level system design breakdown for a globally distributed real-time messaging platform supporting billions of users, persistent WebSockets, sharded Pub/Sub, multi-device sync, and E2EE.
tags: [system-design, problem-breakdowns, real-time-updates, websockets, redis-pubsub, dynamodb, e2ee]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a Real-Time Messaging App Like WhatsApp

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['Meta', 'OpenAI', 'Anthropic', 'Databricks', 'Discord']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Real-Time Messaging System like WhatsApp?]
WhatsApp is a global real-time messaging platform enabling billions of users to exchange 1:1 and group messages, media attachments, and delivery receipts with sub-second latency while keeping server-side message retention ephemeral once delivered.
:::

### Functional Requirements

**Core Requirements**
1. **Group & 1:1 Chats:** Users can create and participate in 1:1 conversations and group chats (scoped to **100 participants** per group in baseline design; production systems extend up to 1,024).
2. **Real-Time Send & Receive:** Users exchange text messages instantaneously while both parties are connected, with delivery status tracking (`SENT`, `DELIVERED`, `READ`).
3. **Offline Message Buffering:** Messages sent to disconnected users or sleeping devices are buffered durably for **up to 30 days** and flushed immediately upon reconnection.
4. **Media Attachments:** Users can send and receive photos, videos, voice notes, and documents.

**Below the Line (Out of Scope)**
- Real-time audio and video calling (WebRTC / TURN relays)
- WhatsApp Business APIs, catalogs, and payment flows
- User registration, SMS OTP verification, and profile management

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive a WhatsApp-scale messaging architecture?"
  hint="Consider concurrent persistent connections, write amplification for group fan-out, ephemeral storage, and silent connection drops."
>
  <ul>
    <li><strong>Global user &amp; connection scale:</strong> 1 billion total users with ~200 million daily active / concurrently connected users (scaling toward 500M peak concurrent globally).</li>
    <li><strong>Throughput &amp; fan-out writes:</strong> 200M active users × 20 messages/day ≈ <strong>4 billion messages/day</strong> (~46,000 msgs/sec average, 100K+ peak), driving <strong>~100K+ DynamoDB Inbox writes/sec</strong> once group fan-out is included.</li>
    <li><strong>Low delivery latency:</strong> End-to-end delivery under <code>&lt;500 ms</code> when both clients are online (<code>&lt;100 ms</code> intra-region).</li>
    <li><strong>Minimal server retention:</strong> Ephemeral inbox model — delete delivered records immediately on client acknowledgment, with a 30-day hard TTL for offline messages.</li>
    <li><strong>Resilience &amp; guaranteed deliverability:</strong> No dropped messages across gateway crashes, mobile radio switches, or transient Pub/Sub failures.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **User Base & Concurrency:** **1B total users**, **200M active/concurrently connected users** at peak.
- **Message Throughput:** 200M active users × 20 messages/day = **4B messages/day** (&rarr; **~46K msgs/sec average**, **~120K+ msgs/sec peak**). Including group-chat fan-out, the Inbox layer absorbs **~100K+ writes/sec**.
- **Gateway Connection Density:** With Linux kernel TCP tuning (`epoll`, reduced socket buffers), a single optimized gateway server holds **500K–2M idle WebSocket connections** &rarr; **100–400 Chat Gateway hosts** (plus regional headroom) serve 200M concurrent users.
- **Offline Inbox Storage:** Assuming ~10% of messages target offline clients (~400M/day) at ~500 bytes metadata/ciphertext each, temporary storage accumulates **~200 GB/day** (capped at 30-day TTL &rarr; ~6 TB rolling ceiling, dwarfed by media blobs).

**Core Requirements**
1. **Low-Latency Delivery:** Deliver messages to online recipients in **&lt;500 ms p99** (&lt;100 ms within the same region).
2. **Guaranteed Deliverability:** Never drop an accepted message prior to explicit client `RECEIVED` acknowledgment (at-least-once delivery + client deduplication).
3. **Billion-User Scale & High Throughput:** Sustain hundreds of millions of persistent sockets and 100K+ Inbox writes/sec without single-node bottlenecks.
4. **Minimal Server Storage Duration:** Purge delivered message payloads from Inbox queues immediately upon ACK; expire undelivered records after 30 days.
5. **Component-Failure Resilience:** Recover seamlessly from Chat Gateway restarts, Redis Pub/Sub packet drops, and transient network partitions.

**Below the Line (Out of Scope)**
- Exhaustive formal verification of Signal E2EE cryptography (covered architecturally in Deep Dive 4)
- ML-based spam detection, bulk-abuse heuristics, and anti-scraping defenses

---

## 2. The Set Up

### Planning the Approach

A real-time chat system is a **stateful connection-routing problem coupled with an ephemeral durable inbox**. Rather than forcing HTTP request/response semantics onto bi-directional messaging, anchor the design around:
1. **Persistent full-duplex transport** (WebSockets over TLS behind L4 load balancers).
2. **The durability vs. fan-out split** (persist first, push over ephemeral in-memory Pub/Sub, delete on ACK).
3. **Offline catch-up & multi-device correctness** under mobile network flakiness.

### System Interface & API Contracts

Clients maintain a persistent **WebSocket over TLS** connection to a Chat Gateway node. Control actions and message packets flow as structured commands (binary-framed in production, represented below as JSON).

```json
// Client -> Server Commands
{ "cmd": "createChat", "participants": ["u_102", "u_309"], "title": "Launch Crew" }
{ "cmd": "modifyChatParticipants", "chatId": "c_881", "op": "ADD", "userId": "u_415" }
{ "cmd": "getAttachmentTarget", "mimeType": "image/webp", "byteSize": 245760 }
{
  "cmd": "sendMessage",
  "messageId": "msg_01J9X...",
  "chatId": "c_881",
  "ciphertext": "base64...",
  "attachmentUrl": "https://blobs.example/enc/obj_991",
  "clientId": "cli_iphone_1"
}
{ "cmd": "ackMessage", "clientId": "cli_iphone_1", "messageId": "msg_01J9X...", "status": "DELIVERED" }
{ "cmd": "getLastSeen", "targetUserIds": ["u_309", "u_415"] }
```

```json
// Server -> Client Events
{ "event": "chatUpdate", "chatId": "c_881", "participants": ["u_102", "u_309", "u_415"] }
{
  "event": "newMessage",
  "messageId": "msg_01J9X...",
  "chatId": "c_881",
  "senderId": "u_102",
  "ciphertext": "base64...",
  "serverSeq": 90421,
  "serverTimestamp": 1774301928000
}
{ "event": "receiptUpdate", "messageId": "msg_01J9X...", "recipientId": "u_309", "status": "DELIVERED" }
```

### Data Flow & Core Entities

1. **Connect:** Client opens a TLS WebSocket via an L4 Load Balancer to a Chat Gateway host, registering its `clientId` and subscribing to its user/client delivery channels.
2. **Persist & Fan-Out:** On `sendMessage`, the Chat Gateway writes the canonical `Message` record and fans out per-recipient `Inbox` entries to DynamoDB, then publishes lightweight notifications to online recipients.
3. **Deliver & Acknowledge:** Connected recipients receive `newMessage` down their open socket and respond with `ackMessage` (`RECEIVED` / `DELIVERED`), triggering deletion from their `Inbox` and forwarding a receipt to the sender.
4. **Offline Catch-Up:** Offline clients receive an APNS/FCM wake-up push and drain unread `Inbox` rows in sequence order upon reconnecting.

| Entity | Key Schema | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Users` | PK: `userId` | DynamoDB / KV Store | Phone/E.164 identity, E2EE public identity keys, `lastSeenAt` |
| `Clients` | PK: `userId`, SK: `clientId` | DynamoDB | Linked devices per user (capped at ~3–4), push tokens (APNS/FCM) |
| `Chats` | PK: `chatId` | DynamoDB | Group title, metadata, `createdAt` (2–100 participants) |
| `ChatParticipants` | PK: `chatId`, SK: `participantId` (GSI: `participantId` / `chatId`) | DynamoDB | Fast lookup of members in a chat and all chats a user belongs to |
| `Messages` | PK: `chatId`, SK: `messageId` (ULID/Snowflake) | DynamoDB | Canonical message envelope & media reference (30-day TTL) |
| `Inbox` | PK: `clientId`, SK: `messageId` | DynamoDB (30-day TTL) | Per-device undelivered queue; deleted immediately on client ACK |

---

## 3. High-Level Design

Build the architecture directly around the core functional requirements, iterating from naive designs to production-ready separation of concerns.

### 1) Create & Manage Group Chats

When a user issues `createChat` or `modifyChatParticipants` (`ADD` / `REMOVE`), the Chat Gateway validates membership (enforcing the 100-participant limit) and updates `Chats` and `ChatParticipants` in DynamoDB.
- **Dual Access Patterns via GSI:** Querying all members of a chat uses the base key `(chatId, participantId)`. Querying all chats a user belongs to on login uses a **Global Secondary Index (GSI)** keyed by `(participantId, chatId)`.
- **Membership Broadcast:** After persisting the update, the gateway emits a `chatUpdate` event to every participant so local client caches stay synchronized.

### 2) Send, Receive & Buffer Offline Messages

<SolutionTierAccordion
  tier="bad"
  title="HTTP Short Polling Against a Relational Database"
  summary="Clients poll GET /messages every 2 seconds; messages live permanently in PostgreSQL."
>
  <p><strong>Approach:</strong> Mobile clients fire periodic HTTP requests to check for new rows in a centralized SQL <code>messages</code> table.</p>
  <p><strong>Challenges:</strong> At 200M active users polling every 2 seconds, the backend absorbs <strong>100M QPS of empty reads</strong>, saturating load balancers, connection pools, and B+Tree indexes while draining mobile battery and violating the <code>&lt;500 ms</code> delivery SLA.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Single-Server WebSockets + Shared DynamoDB Polling"
  summary="Keep WebSockets open to a gateway tier, but still rely on DB polling for cross-server delivery."
>
  <p><strong>Approach:</strong> Clients hold WebSocket connections to Chat Gateways. Senders write to DynamoDB <code>Messages</code> and <code>Inbox</code>; each gateway polls DynamoDB for its connected users.</p>
  <p><strong>Challenges:</strong> Eliminates client-to-server HTTP overhead, but gateway-to-DB polling still burns millions of wasted DynamoDB RCUs/sec and forces trade-offs between read cost and delivery latency.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="L4 TLS WebSockets + Durable Inbox Write + In-Memory Push & ACK Purge"
  summary="Persist to DynamoDB first, push immediately over sharded Pub/Sub, and delete Inbox rows on client ACK."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Clients maintain persistent WebSockets over TLS behind an L4 Load Balancer. When User A sends a message:</p>
  <ol>
    <li><strong>Persist First:</strong> Gateway writes to <code>Messages</code> and inserts one <code>Inbox</code> item per recipient device (<code>clientId</code>) with a 30-day TTL.</li>
    <li><strong>Immediate Push:</strong> Gateway publishes the event via Sharded Redis Pub/Sub (Deep Dive 1) to recipient gateways, which push <code>newMessage</code> down open sockets in <code>&lt;100 ms</code>.</li>
    <li><strong>ACK &amp; Ephemeral Cleanup:</strong> Recipient replies with <code>ackMessage</code>; the gateway deletes the <code>Inbox</code> row and relays a <code>DELIVERED</code> receipt back to User A.</li>
    <li><strong>Offline Fallback:</strong> If no active socket exists, the gateway triggers an APNS/FCM wake-up push; when the device reconnects, it drains its <code>Inbox</code> partition and ACKs each item.</li>
  </ol>
</SolutionTierAccordion>

### 3) Send & Receive Media Attachments

<SolutionTierAccordion
  tier="bad"
  title="Store Media Blobs Directly Inside the Database"
  summary="Base64-encode photos and videos inside the Messages table."
>
  <p><strong>Approach:</strong> Embed binary media inside DynamoDB items alongside text payloads.</p>
  <p><strong>Challenges:</strong> DynamoDB caps items at 400 KB, write/storage costs explode per MB, and pushing multi-megabyte media over WebSocket control frames blocks small text packets (head-of-line blocking) and exhausts gateway memory.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Proxy Uploads Through Chat Gateways to Object Storage"
  summary="Clients upload bytes to the Chat Server, which streams them to S3 and returns a URL."
>
  <p><strong>Approach:</strong> Clients send media over an HTTPS endpoint on the Chat Gateway, which forwards the stream to S3 (30-day lifecycle policy) and hands recipients pre-signed download URLs.</p>
  <p><strong>Challenges:</strong> Doubles network ingress/egress traffic through the stateful Chat Gateway tier, risking bandwidth saturation and socket latency spikes for concurrent text chatters.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Direct Client Upload via Pre-Signed URLs (Out-of-Band Blob Plane)"
  summary="Chat Gateway issues a short-lived pre-signed S3 PUT URL; clients upload encrypted blobs directly."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Decouple heavy binary payloads from the real-time WebSocket control plane:</p>
  <ol>
    <li>Sender calls <code>getAttachmentTarget</code>; Chat Gateway validates quota/MIME type and returns a short-lived <strong>pre-signed S3 PUT URL</strong> + opaque <code>mediaKey</code>.</li>
    <li>Sender encrypts the file locally with a random symmetric key <code>K</code> and uploads the ciphertext directly to S3 over HTTP/2.</li>
    <li>Sender sends a tiny WebSocket <code>sendMessage</code> packet containing <code>mediaKey</code>, thumbnail preview, and encrypted key <code>K</code>.</li>
    <li>Recipients fetch a short-lived pre-signed GET URL (with optional CDN edge caching — helpful even at &le;100-member group sizes for large videos) and decrypt locally.</li>
  </ol>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="realtime-chat" title="WhatsApp Distributed WebSocket & Ephemeral Messaging Architecture" />

<PatternCallout
  pattern="Real-time Updates"
  href="/technical-knowledge/system-design/real-time-updates"
  summary="Persistent TLS WebSockets behind L4 load balancers eliminate HTTP polling overhead, while decoupling durable Inbox persistence from sharded Pub/Sub delivery keeps online latency under 100 ms without risking offline message loss."
/>

---

## 4. Potential Deep Dives

### 1) Scaling to Billions of Users & 200M Concurrent Connections

How does the sender's Chat Gateway locate and reach a recipient connected to a completely different gateway host?

<SolutionTierAccordion
  tier="bad"
  title="Naive L4 Load-Balanced Servers Without Cross-Node Routing"
  summary="Each Chat Gateway manages only its own local sockets."
>
  <p><strong>Approach:</strong> Round-robin L4 load balancing distributes 200M sockets across 400 servers; Gateway A looks up User B in its local in-memory socket map.</p>
  <p><strong>Challenges:</strong> With 400 servers, 99.75% of recipients live on a <em>different</em> host — cross-server delivery fails completely.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="bad"
  title="Dedicated Kafka Topic per User"
  summary="Provision 1 billion Kafka topics so every user owns a durable mailbox topic."
>
  <p><strong>Approach:</strong> Map each <code>userId</code> to a dedicated Kafka topic consumed by their active Chat Gateway.</p>
  <p><strong>Challenges:</strong> Each Kafka topic/partition carries ~50 KB+ of controller metadata, open file handles, and page-cache buffers. At 1B users, metadata alone exceeds <strong>50 TB of cluster overhead</strong>, collapsing ZooKeeper/KRaft controllers and rebalance times.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Consistent Hashing Chat Ring + Direct Server-to-Server RPC"
  summary="Route users deterministically to a Chat Gateway via ZooKeeper/Etcd ring membership."
>
  <p><strong>Approach:</strong> A coordination service (ZooKeeper/Etcd) maintains a consistent hash ring mapping <code>userId</code> to a primary Chat Gateway; Gateway A opens direct gRPC/TCP streams to Gateway B.</p>
  <p><strong>Challenges:</strong> Creates an <code>N²</code> internal mesh across hundreds of servers, couples connection placement tightly to hash topology, and triggers <strong>thundering-herd reconnect storms</strong> whenever a node joins or crashes.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Sharded Redis Pub/Sub Offload + Kernel epoll Tuning"
  summary="Gateways stay stateless across users; sharded Redis Pub/Sub routes live notifications in &lt;2 ms."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Keep L4 load balancing uniform across stateless Chat Gateways and offload cross-host routing to a <strong>Sharded Redis Pub/Sub</strong> cluster partitioned by <code>hash(userId)</code>:</p>
  <ul>
    <li>When User B connects to Gateway 2, Gateway 2 runs <code>SUBSCRIBE user:B</code> on the Redis shard owning User B.</li>
    <li>After Gateway 1 writes to DynamoDB <code>Messages</code> + <code>Inbox</code>, it executes <code>PUBLISH user:B payload</code> (an in-memory fire-and-forget hop costing single-digit milliseconds — Canva benchmarked 100K updates/sec at ~27% CPU on a single Redis node).</li>
    <li><strong>Adaptive Group Channels:</strong> For groups larger than <strong>25 participants</strong>, gateways also support per-chat channels (<code>chat:&#123;chatId&#125;</code>) or chunked batching to avoid repeating 100 separate Redis <code>PUBLISH</code> calls per message.</li>
    <li><strong>Linux Kernel Socket Density:</strong> Tune <code>ulimit -n 1048576</code> (1M+ file descriptors), shrink idle TCP buffers (<code>net.ipv4.tcp_rmem="4096 87380 4194304"</code>) from ~50 KB to ~8 KB/socket, and use Erlang/Netty non-blocking <code>epoll</code> event loops so a single 64 GB host sustains <strong>500K–1M+ persistent sockets</strong>.</li>
  </ul>
</SolutionTierAccordion>

### 2) Multi-Device Synchronization (`Clients`) & Per-Client Inbox

Modern users run WhatsApp across a phone, desktop app, and tablet simultaneously. If `Inbox` were keyed solely by `userId`, the phone ACK'ing a message would **delete it before the sleeping laptop ever woke up**.
- **Bounded `Clients` Registry:** Store linked devices in `Clients(userId, clientId)` capped at **~3–4 active devices** per user to bound write amplification.
- **Per-Client `Inbox` Partitioning:** Key `Inbox` by `(clientId, messageId)`. Sending one message to a user with 3 devices inserts 3 lightweight `Inbox` rows; each device independently drains and deletes only its own partition upon ACK.
- **Single Pub/Sub Channel per `userId`:** Gateways holding sockets for a user's phone and desktop both subscribe to `user:{userId}` (filtering or routing per `clientId`), keeping Redis Pub/Sub subscription cardinality proportional to users rather than devices.
- **Forward-Only Receipt Merging:** Message states advance monotonically (`SENT` &rarr; `DELIVERED` &rarr; `READ`); concurrent ACKs from multiple devices merge safely via conditional update (`MAX(status)`).

### 3) Detecting Silent WebSocket Drops & Recovering Pub/Sub Losses

Mobile networks drop TCP connections silently (switching from Wi-Fi to 5G or entering an elevator) without sending a `FIN` or `RST` packet, and Redis Pub/Sub is strictly **at-most-once** (if a gateway blinks or drops a packet, Redis never replays it).

<SolutionTierAccordion
  tier="bad"
  title="Rely on OS TCP Keepalive Timeouts"
  summary="Wait for kernel TCP probes to declare dead sockets."
>
  <p><strong>Approach:</strong> Leave WebSocket liveness detection to default OS TCP keepalive settings.</p>
  <p><strong>Challenges:</strong> Kernel defaults wait up to <strong>2 hours</strong> (or several minutes even when tuned) before marking a half-open socket dead, causing Redis Pub/Sub to push messages into a black hole while thinking the user is online.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Send-Path ACK Timeout + Periodic 60s Client Polling"
  summary="Detect dead sockets only when pushing messages, backed by periodic Inbox polling."
>
  <p><strong>Approach:</strong> Wait 500–2,000 ms for a client ACK on outbound pushes before closing the socket, and have clients poll <code>Inbox</code> every 60 seconds.</p>
  <p><strong>Challenges:</strong> Idle sockets stay zombie-open until the next message arrives; meanwhile, 200M users polling every 30–60s adds <strong>~3.3M–6.6M QPS</strong> of continuous read load.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Application Heartbeats + Piggybacked Global Per-User Sequence"
  summary="Detect dead sockets within 15–30s and catch Pub/Sub drops on the very next heartbeat with zero extra RPCs."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Combine two lightweight invariants:</p>
  <ol>
    <li><strong>Application-Level Ping/Pong Heartbeats:</strong> Client sends a tiny 10-byte <code>PING</code> every <strong>15–25 seconds</strong> (~8M–13M tiny pings/sec across 200M sockets, trivial for <code>epoll</code> gateways). If no <code>PONG</code> or activity arrives within a 5s grace window, the gateway terminates the zombie socket and tears down its Redis subscription.</li>
    <li><strong>Piggybacked Per-User Sequence (Zero Extra QPS):</strong> Whenever the gateway writes to a user's <code>Inbox</code>, it atomically increments a per-user monotonic counter in Redis (<code>INCR seq:&#123;userId&#125;</code>) and attaches <code>userSeq</code> to the Pub/Sub message. The gateway includes the latest <code>serverUserSeq</code> in every heartbeat <code>PONG</code>. If the client sees <code>serverUserSeq &gt; localLastSeq</code>, it immediately runs <code>GET /inbox?after=localLastSeq</code> to heal any lost Pub/Sub push within one heartbeat cycle.</li>
    <li><strong>Client Deduplication + Polling Backstop:</strong> Clients deduplicate replayed messages by <code>messageId</code> (yielding effectively-once UI rendering) and retain a coarse 5-minute polling backstop for edge cases.</li>
  </ol>
</SolutionTierAccordion>

### 4) Message Ordering & End-to-End Encryption (Signal Protocol)

- **Pragmatic Out-of-Order Handling:** Avoid heavyweight stream reordering (e.g., Flink watermarks) on the hot chat path. **NTP-synchronize** all Chat Gateways and stamp every accepted message with an authoritative `serverTimestamp` alongside a monotonic ULID/Snowflake `messageId`; clients sort conversations deterministically by `(serverTimestamp, messageId)`.
- **Signal Protocol E2EE (X3DH + Double Ratchet):** Each device registers Curve25519 identity and pre-keys in `Users`/`Clients`. Initiating a chat derives a shared root key via **X3DH**, and every subsequent message advances a KDF **Double Ratchet** — guaranteeing **Forward Secrecy** (a compromised device key today cannot decrypt historical traffic) and **Post-Compromise Security**.
- **Hybrid Group Media Fan-Out:** To send a 10 MB video to a 100-person group without uploading 1 GB over cellular data, the sender encrypts the file **once** with a random 32-byte key `K`, uploads the single ciphertext blob to S3 via pre-signed URL, and encrypts only the 32-byte key `K` per participant device — cutting mobile upload bandwidth by **&gt;99%**.

### 5) Scaling "Last Seen" & Online Presence Without Write Meltdowns

<SolutionTierAccordion
  tier="bad"
  title="Persist Last-Seen Timestamps to DynamoDB on Every Heartbeat"
  summary="Update Users.lastSeenAt every 15 seconds while a user stays connected."
>
  <p><strong>Approach:</strong> Every incoming heartbeat writes <code>lastSeenAt = NOW()</code> to DynamoDB.</p>
  <p><strong>Challenges:</strong> Generates <strong>~10M+ DynamoDB writes/sec</strong> purely for presence metadata, burning massive WCU spend while still lagging real-time disconnect states.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Disconnect-Only DB Writes + Live Pub/Sub Probe + Subscribe-on-Open"
  summary="Write LastSeen only on disconnect; check live presence via Pub/Sub and subscribe only while a chat window is open."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Eliminate idle presence writes and contact-list broadcast storms:</p>
  <ol>
    <li><strong>Disconnect-Only Persistence:</strong> Write <code>lastSeenAt</code> to DynamoDB <em>only</em> when a client disconnects (using a conditional timestamp check so an older socket's slow disconnect never overwrites a newer reconnect's timestamp).</li>
    <li><strong>On-Demand <code>getLastSeen</code> Merge:</strong> When User A queries User B's status, the server checks whether User B currently has an active subscriber on Redis Pub/Sub (<code>PUBSUB NUMSUB user:B &gt; 0</code> &rarr; <code>ONLINE</code>) and otherwise returns the DynamoDB <code>lastSeenAt</code> timestamp.</li>
    <li><strong>Subscribe-on-Open Fan-Out Control:</strong> Never broadcast presence to all 500 address-book contacts. User A only sends <code>SUBSCRIBE_PRESENCE: UserB</code> when actually viewing User B's chat screen, and unsubscribes on exit — reducing presence fan-out traffic by <strong>&gt;99%</strong>.</li>
  </ol>
</SolutionTierAccordion>

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Designs clear WebSocket APIs, core entities, and functional 1:1/group delivery with offline queuing.',
    bar: [
      'Chooses persistent WebSockets over HTTP polling for sub-second bi-directional delivery.',
      'Models Users, Chats, Messages, and an offline Inbox store deleted after delivery.',
      'Proposes pre-signed S3 URLs for media uploads rather than storing blobs in the DB.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves quickly through HLD and drives deep scaling, fault-tolerance, and socket-management solutions.',
    bar: [
      'Solves cross-gateway routing using sharded Redis Pub/Sub (and explains why per-user Kafka topics fail).',
      'Handles multi-device sync via per-client Inbox partitioning and sequence-based gap recovery.',
      'Explains Linux epoll socket scaling, application heartbeats, and subscribe-on-open presence.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Proactively drills 2–3 levels deep into failure cascades, kernel limits, cell architecture, and E2EE trade-offs.',
    bar: [
      'Mitigates gateway crash thundering herds (jittered exponential backoff + cell-based regionalization).',
      'Analyzes adaptive per-chat Pub/Sub channels, DynamoDB hot-partition avoidance, and graceful shedding.',
      'Articulates Signal Double Ratchet key distribution across multi-device groups without server plaintext access.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace WhatsApp Messaging Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate Control Plane, Durable Inbox, and Media Plane:** Anchor immediately on three independent paths — **TLS WebSockets** for lightweight control frames, **DynamoDB `Inbox`** for 30-day offline durability, and **pre-signed S3 URLs** for out-of-band media bytes.
2. **Do the Concurrency & Write-Amplification Math Upfront:** 200M concurrent users across 100–400 kernel-tuned gateways (~500K–2M sockets/host); 4B msgs/day (~46K/sec avg) amplifying to 100K+ `Inbox` writes/sec across groups and multi-device clients.
3. **Design Around Ephemeral Server State:** Persist to `Inbox` *before* pushing over at-most-once Redis Pub/Sub, then purge `Inbox` immediately upon client `RECEIVED` ACK.
4. **Plan for Mobile Flakiness & Gateway Crashes:** Pair 15–25s heartbeats with piggybacked per-user monotonic sequences and jittered client reconnect backoff so a single gateway reboot never melts the auth/session tier.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not give every user their own Kafka topic so Kafka acts as both the router and the 30-day offline mailbox?"
* **Junior/Mid Answer:** *"Great idea — Kafka handles durable queues natively, so 1 billion user topics removes DynamoDB completely."*
* **Principal Rebuttal:** *"Every Kafka topic/partition carries **~50 KB+ of broker metadata, file descriptors, and page-cache overhead**. Multiply that by 1 billion users and you need **~50 TB of cluster metadata**, crushing KRaft/ZooKeeper controllers and making partition rebalances impossible. Instead, use **DynamoDB keyed by `(clientId, messageId)`** for cheap serverless 30-day offline storage, and **sharded Redis Pub/Sub** strictly as an ephemeral in-memory routing hop for online users."*

#### Trap 2: "If a user sends a message to a 100-person group, shouldn't the sender encrypt and upload 100 copies so the server never sees plaintext?"
* **Junior/Mid Answer:** *"Yes, strict E2EE means the client must encrypt the full payload separately for every recipient."*
* **Principal Rebuttal:** *"Encrypting a 10 MB video 100 times forces **1 GB of mobile cellular upload** and drains the battery. Production E2EE messengers use **hybrid media encryption**: encrypt the video **once** with a fresh random 32-byte symmetric key `K`, upload that single ciphertext blob to S3, and use Signal Double Ratchet (or Sender Keys) to encrypt only the tiny 32-byte `K` per recipient device — preserving zero-knowledge E2EE while cutting upload bandwidth by **&gt;99%**."*

#### Trap 3: "Redis Pub/Sub is fire-and-forget. Doesn't that violate our guaranteed deliverability requirement?"
* **Junior/Mid Answer:** *"Yes, we must replace Redis Pub/Sub with an acknowledged message broker like RabbitMQ or Kafka per user."*
* **Principal Rebuttal:** *"Redis Pub/Sub only delivers the **real-time nudge** — durability is already guaranteed because the gateway writes to DynamoDB `Messages` and `Inbox` **before** calling `PUBLISH`. If a Pub/Sub packet drops, the server piggybacks the user's latest monotonic `userSeq` onto the next 20s heartbeat `PONG`; the client detects `serverUserSeq > localLastSeq`, fetches missing rows from `Inbox`, and deduplicates by `messageId`."*

#### Trap 4: "What happens when a single Chat Gateway holding 1 million WebSockets crashes unexpectedly?"
* **Junior/Mid Answer:** *"The L4 load balancer routes everyone to healthy servers and they reconnect right away."*
* **Principal Rebuttal:** *"If 1 million mobile clients simultaneously reconnect within 100 ms, they trigger a **thundering herd** of TLS handshakes, JWT validations, `Inbox` catch-up reads, and Redis `SUBSCRIBE` bursts that cascade-kill the remaining gateways. Production clients enforce **exponential backoff with full jitter** (e.g., randomized 1–30s reconnect windows), edge gateways shed non-critical `PRESENCE`/`TYPING` traffic first, and `Inbox` syncs use paginated cursors."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Cross-gateway routing** | "Store `userId -> serverIp` in Redis and call servers directly, or use 1 Kafka topic per user." | "Avoid `N²` RPC meshes and 50 TB Kafka metadata explosions; **sharded Redis Pub/Sub** by `userId` (plus adaptive `chatId` channels for &gt;25 members)." |
| **Multi-device offline sync** | "Delete the message from the DB as soon as the user reads it on their phone." | "Key `Inbox` by **`(clientId, messageId)`** (capped ~3–4 devices) so sleeping tablets sync independently without re-reading shared `Messages`." |
| **Silent socket & Pub/Sub drops** | "TCP keepalives detect disconnects; Redis Pub/Sub won't drop messages." | "TCP takes minutes/hours; use **15–25s app heartbeats + piggybacked `userSeq`** to detect dead sockets and heal Pub/Sub gaps with zero extra polling QPS." |
| **Online / Last Seen presence** | "Write `lastSeen` to DB on every heartbeat and push status to all contacts." | "**Disconnect-only** conditional DB writes + `PUBSUB NUMSUB` live check + **subscribe-on-open** cuts DB writes and fan-out by **&gt;99%**." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Real-Time Updates & Persistent Connections](/technical-knowledge/system-design/real-time-updates)
- [Sharding & Partitioning Strategies](/technical-knowledge/system-design/sharding-partitioning)
- [Large Blobs & Pre-Signed Media Pipelines](/technical-knowledge/system-design/large-blobs)
- [Rate Limiting Algorithms](/technical-knowledge/system-design/rate-limiting-algorithms)
- [System Design Knowledge Base](/system-design)
