---
id: dropbox
title: Design a Distributed File Storage & Sync Service Like Dropbox
sidebar_label: 2. Dropbox (File Storage & Sync)
description: Staff-level system design breakdown for a cloud file storage and sync service using presigned S3 multipart uploads, Rabin content-defined chunking, server-side ETag verification, and hybrid WebSocket delta sync.
tags: [system-design, problem-breakdowns, large-blobs, s3, cdn, chunking, websocket, sync]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a Distributed File Storage & Sync Service Like Dropbox

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Easy"
  patterns={[
    { label: 'Handling Large Blobs', href: '/technical-knowledge/system-design/large-blobs' },
    { label: 'Real-Time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['Meta', 'Clio', 'Autodesk', 'Coinbase']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Distributed File Storage & Sync Service?]
A cloud file storage and synchronization service (such as Dropbox or Google Drive) lets users upload files up to tens of gigabytes, download them reliably from any location, share access securely with collaborators, and automatically synchronize local and remote edits across desktop and mobile devices.
:::

### Functional Requirements

**Core Requirements**
1. **Upload Files From Any Device:** Users can upload files (documents, photos, archives, video) up to **50 GB** from desktop, web, or mobile clients.
2. **Download Files From Any Device:** Users can retrieve any stored file or specific historical revision quickly regardless of geographic region.
3. **Share & Discover Shared Files:** Users can share files with specific collaborators and query a unified view of files shared with them.
4. **Automatic Cross-Device Sync & Offline Edits:** Local additions, edits (via delta chunking), and deletes propagate automatically to linked devices in near real-time; offline modifications reconcile cleanly on reconnect without silent data loss.

**Below the Line (Out of Scope)**
- Simultaneous character-level collaborative editing (OT / CRDT engines like Google Docs)
- In-browser document rendering or media transcoding without downloading
- Designing the underlying durable object storage engine itself (we treat S3 / GCS / Ceph as a managed primitive)

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and physical constraints govern a system handling 50 GB uploads and multi-device sync?"
  hint="Think about API Gateway payload limits, upload transfer times on home broadband, metadata vs. blob consistency, and avoiding double-hop bandwidth bills."
>
  <ul>
    <li><strong>50 GB transfer physics:</strong> At 100 Mbps, uploading 50 GB takes <strong>~1.11 hours</strong> — single HTTP requests time out, and API Gateways enforce ~10 MB payload caps.</li>
    <li><strong>Never proxy bytes through app servers:</strong> Routing 50 PB of blobs through stateless API tiers doubles ingress/egress bandwidth and saturates worker threads.</li>
    <li><strong>Strong metadata consistency, AP sync propagation:</strong> Directory trees and revision counters need ACID guarantees, while cross-device sync notifications tolerate <code>&lt;3 s</code> eventual propagation.</li>
    <li><strong>11 9s durability:</strong> Stored blobs require <code>99.999999999%</code> durability and non-destructive conflict handling (never silently overwrite concurrent edits).</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale (5-Year Horizon)**
- **Users:** 500M total registered users; **100M Daily Active Users (DAU)**.
- **File corpus:** ~200 files/user &rarr; **100B total files**; ~500 KB average file size &rarr; **50 PB raw storage** (~75 PB after 8+4 erasure coding / replication).
- **Metadata footprint:** ~1 KB per file record (path, owner, permissions, chunk manifest, version) × 100B files &rarr; **~100 TB** of transactional metadata.
- **Traffic & bandwidth:** 100M DAU × 2 sync ops/day &rarr; **~2,300 writes/sec average (10,000 QPS peak)** and **~25,000 download/sync read QPS peak**; raw ingress ≈ **1.15 GB/s (9.2 Gbps)** sustained.
- **Large-file constraint:** Max **50 GB** per file (50 GB at 100 Mbps ≈ **1.11 hours** continuous transfer; standard API Gateways cap single payloads around **10 MB**).

**Core Requirements**
1. **High Availability & Sync Responsiveness:** Prioritize availability (`AP > CP`) for sync delivery where `&lt;3 s` cross-device propagation lag is acceptable, while keeping **metadata strongly consistent** so file versions and folder hierarchies never split-brain.
2. **Resumable 50 GB Transfers:** Chunked, parallelized uploads and range-based downloads that survive dropped Wi-Fi or laptop sleep without restarting from byte zero.
3. **Zero Silent Data Loss & 11 9s Durability:** `99.999999999%` object durability, optimistic concurrency checks on commits, and non-destructive conflict copies.
4. **Low Latency & Bandwidth Efficiency:** Edge-accelerated downloads, delta sync for modified files, and conditional compression.

**Below the Line (Out of Scope)**
- Per-user billing, subscription tiers, and storage quota enforcement workflows
- Antivirus / malware scanning pipelines on uploaded chunks
- Long-term legal hold and compliance audit exports

---

## 2. The Set Up

### Planning the Approach

A file sync service has two radically different traffic profiles: **small, transactional metadata mutations** (folder renames, permissions, version pointers) and **massive, high-bandwidth binary streams** (up to 50 GB blobs). Every architectural choice flows from **decoupling the control plane (metadata) from the data plane (bytes)**:
1. Keep app servers strictly on the **control plane** (authentication, ACL checks, upload manifests, signed URL minting).
2. Send raw bytes **directly between clients and object storage / CDN** via short-lived signed URLs and multipart chunking.
3. Model sharing and change cursors so both `"Shared with me"` queries and cross-device delta pulls run in indexed `O(log N)` or `O(1)` lookups.

### System Interface & API Contracts

User identity (`userId`) is always derived from the verified JWT or session token on the server — never trusted from request bodies.

```http
# 1. Initiate upload / negotiate missing chunks + presigned part URLs
POST /v1/files/presigned-url
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "parentDirId": "dir_8f3b2a10",
  "fileName": "quarterly_deck.key",
  "mimeType": "application/octet-stream",
  "totalSize": 16777216,
  "baseVersion": 4,
  "chunks": [
    { "index": 0, "sha256": "e3b0c442...", "size": 5242880 },
    { "index": 1, "sha256": "ca978112...", "size": 5242880 },
    { "index": 2, "sha256": "4e074085...", "size": 6291456 }
  ]
}
```

Example response (`200 OK`) returning only missing chunks and S3 multipart presigned URLs:

```json
{
  "fileId": "file_d290f1ee",
  "uploadSessionId": "sess_91283019",
  "s3UploadId": "mpu_77a91c",
  "existingChunkHashes": ["e3b0c442..."],
  "missingParts": [
    {
      "partNumber": 2,
      "sha256": "ca978112...",
      "presignedUrl": "https://s3.us-east-1.amazonaws.com/bucket/..."
    },
    {
      "partNumber": 3,
      "sha256": "4e074085...",
      "presignedUrl": "https://s3.us-east-1.amazonaws.com/bucket/..."
    }
  ]
}
```

```http
# 2. Report uploaded part ETags & commit version (verified server-side via S3 ListParts)
PATCH /v1/files/{fileId}/chunks
# Body: { "uploadSessionId": "sess_91283019", "baseVersion": 4, "parts": [{ "partNumber": 2, "etag": "\"9b2cf535...\"" }] }

# 3. Request signed download URL (CDN or S3)
GET /v1/files/{fileId}/presigned-url?version=5

# 4. Share a file with collaborators
POST /v1/files/{fileId}/share
# Body: { "recipients": [{ "email": "alex@example.com", "role": "EDITOR" }] }

# 5. Pull incremental metadata changes since last cursor
GET /v1/files/changes?since=2027-01-01T00:00:00Z&cursor=chg_991024
```

### Data Flow & Core Entities

1. **Negotiate & Chunk:** Client watches local files, computes Content-Defined Chunks (CDC) and SHA-256 hashes, and calls `POST /v1/files/presigned-url`. Server records `status = uploading` and returns S3 presigned URLs only for missing chunks.
2. **Direct-to-Storage Upload:** Client streams compressed, encrypted chunks directly to S3 in parallel over HTTPS, bypassing application servers.
3. **Verify & Commit:** Client sends `PATCH /v1/files/{fileId}/chunks` with uploaded ETags (and/or S3 emits an Event Notification on `CompleteMultipartUpload`). Metadata Service verifies parts against S3 `ListParts`, checks `baseVersion` for conflicts, commits `status = uploaded`, and emits a sync event.
4. **Notify & Delta Pull:** Notification Gateway pushes a lightweight `SYNC_CHECK` poke over WebSocket/SSE to online devices; clients pull deltas via `GET /v1/files/changes?since=...` and download only missing blocks or HTTP byte ranges from CDN.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | `userId` (PK), `email`, `storageUsed`, `storageLimit` | Distributed SQL (PostgreSQL / CockroachDB) | Account identity and quota state |
| `FileMetadata` | `fileId` (PK), `ownerId`, `parentDirId`, `name`, `mimeType`, `size`, `status`, `currentVersion`, `chunks[]` | Distributed SQL (sharded by `ownerId` / `workspaceId`) | Strongly consistent hierarchy, version pointer, and ordered chunk manifest |
| `SharedFiles` | `(userId, fileId)` (Composite PK), `role`, `grantedAt` | Distributed SQL / DynamoDB (`PK: userId, SK: fileId`) | Fast `O(log N)` lookup for `"Shared with me"` and ACL enforcement |
| `FileChunk` | `chunkHash` (SHA-256 PK), `sizeBytes`, `s3ObjectKey`, `refCount` | Distributed KV / SQL + S3 | Global content-addressable chunk index and deduplication ref counts |
| `ChangeLog` | `(userId, changeSeq)` (PK), `fileId`, `eventType`, `createdAt` | Partitioned Log / SQL index | Monotonic cursor for `GET /v1/files/changes` delta pulls |

---

## 3. High-Level Design

Build the design cleanly against each Functional Requirement, progressing from naive single-server topologies to production-grade decoupled pipelines.

### 1) Users Can Upload Files From Any Device

The central bottleneck on upload is **never letting raw file bytes touch your stateless API fleet**.

<SolutionTierAccordion
  tier="bad"
  title="Upload Directly to File Server Local Disk"
  summary="Clients POST files straight to an application server that writes bytes to local EBS/NVMe volumes."
>
  <p><strong>Approach:</strong> A monolith accepts <code>POST /files</code> multipart form uploads and saves them to local server disks, recording file paths in a database.</p>
  <p><strong>Challenges:</strong> Fails horizontal scaling immediately (subsequent requests routed to other nodes cannot see local files), risks catastrophic data loss on single-node disk failure, and hits ~10 MB gateway timeouts long before a 50 GB file completes.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Upload to File Server & Proxy to Object Storage (S3)"
  summary="Application servers receive the upload stream and forward bytes onward to S3 while writing metadata."
>
  <p><strong>Approach:</strong> Stateless upload workers terminate the client HTTP stream, buffer or pipe the file to Amazon S3, and insert the <code>FileMetadata</code> row upon completion.</p>
  <p><strong>Challenges:</strong> Pays <strong>2x network bandwidth</strong> (client &rarr; API &rarr; S3), ties up expensive API server memory/sockets for up to an hour per 50 GB upload, and introduces a classic <strong>dual-write consistency gap</strong> if S3 succeeds right before the API pod crashes and fails to commit metadata.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Direct Client-to-S3 Upload via Presigned URL + S3 Event Confirmation"
  summary="API mints short-lived S3 presigned URLs; clients stream bytes straight to S3 while S3 events confirm completion."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Client requests an upload via <code>POST /v1/files/presigned-url</code>. The File Service creates a <code>FileMetadata</code> entry with <code>status = 'uploading'</code> and returns cryptographic S3 presigned URLs scoped to exact bucket keys and TTLs. The client uploads directly to S3 over HTTPS. Once S3 persists the object, <strong>S3 Event Notifications</strong> (via SQS/EventBridge) trigger a lightweight worker—paired with server-side part verification—to flip <code>status = 'uploaded'</code> atomically.</p>
  <p><strong>Challenges:</strong> Requires managing multipart upload sessions for files exceeding single-PUT limits (5 GB in S3) and cleaning up orphaned <code>uploading</code> metadata via S3 Lifecycle expiration rules.</p>
</SolutionTierAccordion>

### 2) Users Can Download Files From Any Device

<SolutionTierAccordion
  tier="bad"
  title="Proxy Downloads Through File Servers"
  summary="Clients download bytes through API servers, which fetch objects from S3 and stream them back."
>
  <p><strong>Approach:</strong> On <code>GET /v1/files/&#123;fileId&#125;</code>, the backend checks ACLs, pulls the blob from S3, and pipes it to the client.</p>
  <p><strong>Challenges:</strong> Doubles egress cost and saturates application CPU/NICs at 25,000+ download QPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Direct S3 Download via Presigned URL"
  summary="Backend verifies permissions and returns a short-TTL S3 presigned GET URL."
>
  <p><strong>Approach:</strong> File Service validates ownership or <code>SharedFiles</code> access and returns a 5-minute S3 presigned URL so the client downloads straight from S3.</p>
  <p><strong>Challenges:</strong> S3 lives in a single primary region (e.g., <code>us-east-1</code>). Users in Tokyo or Frankfurt downloading shared assets suffer high cross-ocean RTT and slow TCP slow-start throughput without edge caching.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Edge CDN (CloudFront) With Signed URLs & Cache Control"
  summary="Serve hot and shared files from regional CDN PoPs using short-lived cryptographic signed URLs."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> After checking ACLs, the File Service returns a <strong>CDN Signed URL</strong> (CloudFront / Cloudflare) backed by the S3 origin. Popular shared team assets and viral links cache at edge Points of Presence (PoPs) close to users, slashing latency and S3 egress bills. Because stored objects are version-addressed (or content-addressed by chunk hash), immutable object keys eliminate stale cache bugs; mutable aliases use <code>Cache-Control</code> headers and explicit CDN invalidation on overwrite/revoke.</p>
  <p><strong>Challenges:</strong> Signed URLs act as bearer tokens until expiration (mitigated via 5-minute TTLs and optional IP/cookie binding) and cold private files still cache-miss once to origin.</p>
</SolutionTierAccordion>

### 3) Users Can Share Files & View Shared Files

<SolutionTierAccordion
  tier="bad"
  title="Embed shareList[] Array Inside FileMetadata"
  summary="Store shared user IDs as a list column directly on every file record."
>
  <p><strong>Approach:</strong> Add <code>sharedWith: [userId1, userId2...]</code> inside <code>FileMetadata</code>.</p>
  <p><strong>Challenges:</strong> Checking access for a known <code>fileId</code> works, but rendering a user's <em>"Shared With Me"</em> tab forces a full-table scan (or unselective GIN index sweep) across <strong>100 billion file records</strong>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Maintain a Separate Inverse Cache (userId -> fileIds[])"
  summary="Keep shareList[] on FileMetadata and cache a reverse map in Redis or a secondary column."
>
  <p><strong>Approach:</strong> Continue writing <code>sharedWith[]</code> on <code>FileMetadata</code> while mirroring <code>userId &rarr; [fileId...]</code> into a Redis set or DynamoDB item.</p>
  <p><strong>Challenges:</strong> Without distributed transactions across both stores, crashes or partial failures cause <strong>permission drift</strong> — a revoked user still sees a file in their shared list (or a newly invited collaborator never receives it).</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Normalized SharedFiles Table (Single Source of Truth)"
  summary="Model file sharing as a dedicated indexed join table keyed by (userId, fileId)."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Create a normalized <code>SharedFiles</code> table with composite key <code>(userId, fileId)</code> (in SQL with a secondary index on <code>fileId</code>, or DynamoDB with <code>PK: userId, SK: fileId</code> + GSI on <code>fileId</code>). Querying <em>"Shared With Me"</em> is a single contiguous partition/range scan on <code>userId</code>; checking read/write authorization for <code>(userId, fileId)</code> is an <code>O(1)</code> point lookup; and revoking access deletes one authoritative row atomically.</p>
  <p><strong>Challenges:</strong> Sharing a top-level folder containing 100,000 nested files requires either recursive inheritance evaluation on folder ancestors or async permission propagation workers.</p>
</SolutionTierAccordion>

### 4) Automatic Cross-Device Sync & Offline Edits

Cross-device synchronization splits cleanly into two asymmetric paths:
- **Local &rarr; Remote (Client Watcher + Upload Queue):** The desktop client hooks native OS kernel file-system events (**`FSEvents`** on macOS, **`ReadDirectoryChangesW`** on Windows, **`inotify`** on Linux) and records pending mutations in a **local SQLite index** (using WAL mode). When offline, edits queue locally; upon reconnect, the transfer manager chunks, hashes, and uploads deltas with the file's `baseVersion` so concurrent remote edits never overwrite silently.
- **Remote &rarr; Local (Hybrid Push + Cursor Polling Fallback):** When Device A commits version `N`, the Metadata Service publishes `{ userId, changeSeq }` to **Redis Pub/Sub / Kafka**. Stateful WebSocket/SSE Notification Gateways holding Device B's persistent connection push a tiny `SYNC_CHECK` poke in `&lt;500 ms`. Device B then calls `GET /v1/files/changes?since=lastCursor` to pull only the changed manifests and fetch missing chunks. Periodic background polling (e.g., every 60s or on wake-from-sleep) acts as a safety net whenever WebSocket packets drop.

<SystemDesignArchitectureDiagram systemType="blob-sync" title="Dropbox Distributed File Sync & Storage Architecture" />

<PatternCallout
  pattern="Handling Large Blobs"
  href="/technical-knowledge/system-design/large-blobs"
  summary="Never proxy multi-gigabyte payloads through stateless application tiers. Split files client-side into resumable content-addressed chunks, stream bytes straight to S3 via multipart presigned URLs, verify uploaded ETags server-side, and accelerate reads with signed CDN URLs."
/>

---

## 4. Potential Deep Dives

### 1) Supporting 50 GB Files: Multipart Uploads, Chunk Verification & Resumability

A single HTTP PUT of 50 GB fails on mobile/home networks and hits S3's 5 GB single-PUT ceiling. Solve this by pairing **client-side chunking (5–10 MB parts)** with **S3 Multipart Upload**:
1. **Chunk & Fingerprint:** Client splits the file into 5–10 MB chunks and computes a SHA-256 hash per chunk (and full-file fingerprint).
2. **Initiate Multipart Upload:** Backend calls S3 `CreateMultipartUpload`, saves `s3UploadId` and expected chunk list, and returns presigned URLs only for parts not already persisted (`existingChunkHashes` are skipped!).
3. **Parallel Resumable Upload:** Client uploads parts independently (e.g., 4–8 concurrent streams). If Wi-Fi drops at 80%, the client resumes from the remaining 20% of parts recorded in its local SQLite state.
4. **Downloads:** Downloads do **not** require multipart upload APIs — clients issue parallel **HTTP `Range: bytes=start-end` requests** against the assembled S3/CDN object, giving identical pause/resume and multi-stream acceleration.

How do we verify that all chunks genuinely landed in S3 before exposing the file to other devices?

<SolutionTierAccordion
  tier="good"
  title="Trust Client PATCH /chunks Status Reports"
  summary="Client reports uploaded part statuses to the backend, which marks the file ready once all parts report complete."
>
  <p><strong>Approach:</strong> After each S3 PUT returns <code>200 OK</code>, the client calls <code>PATCH /v1/files/&#123;fileId&#125;/chunks</code> with <code>status: 'uploaded'</code>. Once all parts report complete, the backend finalizes the file.</p>
  <p><strong>Challenges:</strong> A buggy or malicious client can lie about uploaded chunks, leave corrupted or missing parts unverified, or trigger premature <code>CompleteMultipartUpload</code> calls that fail later during download.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Server-Side ETag Verification via S3 ListParts"
  summary="Client submits uploaded ETags; backend cross-checks authoritative S3 part state before committing CompleteMultipartUpload."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> When S3 completes a presigned part upload, it returns an authoritative <code>ETag</code> (MD5 of the part payload) in the response header. The client passes <code>&#123; partNumber, etag &#125;</code> to <code>PATCH /v1/files/&#123;fileId&#125;/chunks</code>. Before finalizing, the File Service queries S3 <strong><code>ListParts</code></strong> (or verifies via S3 Event Notifications), confirms every expected <code>partNumber</code> and <code>ETag</code> exists with matching byte size, invokes S3 <code>CompleteMultipartUpload</code>, and atomically marks <code>status = 'uploaded'</code>.</p>
  <p><strong>Challenges:</strong> Adds one lightweight control-plane S3 `ListParts` call per multipart completion (negligible compared to gigabytes of data transfer) and guarantees zero phantom or half-uploaded files.</p>
</SolutionTierAccordion>

### 2) Accelerating Sync: Content-Defined Chunking (Rabin Fingerprinting), Parallelism & Compression

- **Why Fixed Chunks Break Delta Sync:** Splitting a 1 GB file into fixed 4 MB slices (`[0..4MB]`, `[4..8MB]`, ...) fails catastrophically if a user prepends just **1 byte** at offset 0 — every subsequent byte shifts by 1, changing **100% of SHA-256 chunk hashes** and forcing a full 1 GB re-upload!
- **Content-Defined Chunking (CDC / Rabin Fingerprinting):** Slide a **48-byte rolling hash window** over the byte stream and declare a chunk boundary whenever `(rollingHash & 0x3FFFFF) == 0` (yielding ~4–8 MB average chunks, clamped between e.g. 2 MB min and 16 MB max). Inserting 1 byte at offset 0 alters **only Chunk 1's boundary**; Chunks 2 through N keep identical boundaries and SHA-256 hashes, cutting re-upload bandwidth by **&gt;99%**.
- **Adaptive Parallel Streams:** Upload/download multiple chunks concurrently (e.g., 4–8 streams on broadband, dropping to 1–2 on congested cellular links) to saturate available bandwidth despite per-socket TCP BDP (bandwidth-delay product) limits.
- **Compress BEFORE Encrypting (Conditional by MIME Type):** Encryption turns plaintext into high-entropy pseudorandom noise that cannot compress. Always compress **before** encryption using **Zstandard (`zstd`)** or Brotli/Gzip — and **skip compression** on already-compressed formats (`.png`, `.jpg`, `.mp4`, `.zip`) to avoid wasting client CPU for zero byte savings.

### 3) Global Deduplication, Convergent Encryption & Merge Conflicts

- **Global Chunk Deduplication:** Before uploading, `POST /v1/files/presigned-url` checks incoming SHA-256 chunk hashes against `FileChunk`. If another user already uploaded the exact same 8 MB block (e.g., an OS ISO or shared PDF), the server increments `refCount` and skips the upload entirely — saving both client bandwidth and PB-scale S3 storage.
- **Convergent Encryption Trade-Off:** Encrypting chunks with per-user keys yields distinct ciphertexts for identical plaintext, breaking cross-tenant deduplication. **Convergent encryption** derives the chunk encryption key from the plaintext hash (`K = H(plaintext)`), producing identical ciphertext for deduplication while keeping data encrypted at rest. **Security caveat (Staff-level nuance):** Convergent encryption leaks whether a known file exists in storage via a *confirmation-of-file* side-channel if an attacker hashes a target file and observes skipped uploads. High-security enterprise tiers mitigate this by scoping deduplication **per organization/tenant** (envelope encryption with a tenant KMS key) or disabling client-observable dedup responses on sensitive workspaces.
- **Non-Destructive Conflict Resolution:** Never apply naive Last-Write-Wins (LWW) on file contents! Every commit asserts `baseVersion`. If Laptop A (`baseVersion = 5`) commits version `6` while Phone B was offline, Phone B's later commit (`baseVersion = 5 != 6`) is **rejected as a direct overwrite** and saved as a separate conflict branch:
  `quarterly_deck (Alex's conflicted copy 2027-01-01).key`. Both versions sync to all devices so the user never loses work.

### 4) Securing Files in Transit, at Rest & at the Edge

- **In Transit:** Enforce TLS 1.3 across client &rarr; API, client &rarr; S3, and client &rarr; CDN hops.
- **At Rest:** S3 server-side encryption (SSE-S3 or tenant-isolated SSE-KMS keys) plus optional client-side envelope encryption.
- **Access Control & Signed URL Hygiene:** Every `GET /v1/files/{fileId}/presigned-url` checks ownership or `SharedFiles` membership before issuing a **short-TTL (~5 min)** signed URL. Because signed URLs are bearer tokens (anyone holding the leaked URL can download until expiry), high-sensitivity deployments pair CDN signed cookies with session auth or bind the CloudFront policy to the caller's CIDR/IP range.

### 5) Scaling Sync Notifications & Desktop Client Engine Internals

- **WebSocket / SSE Gateway Fan-Out:** Maintain millions of lightweight idle connections across horizontally scaled Netty/Go gateway nodes. Gateways subscribe only to shards/topics for their currently connected `userId`s via **Redis Pub/Sub** or **Kafka**. The push message carries zero file metadata — just `{ "action": "SYNC_CHECK", "latestSeq": 991025 }` — keeping notification payloads tiny and forcing clients through authorized API endpoints for delta pulls.
- **Strongly Consistent Multi-Region Metadata:** Metadata DB (`FileMetadata`, `SharedFiles`) runs on distributed ACID SQL (**CockroachDB** or **Google Spanner** using Raft quorums across zones/regions) rather than eventual-consistency NoSQL so directory moves and version increments never diverge.
- **Desktop Engine Concurrency Guards:** Local clients must throttle SHA-256 / Rabin hashing to bounded background worker pools (e.g., max 2 CPU cores) and use **SQLite WAL mode** so UI status checks never stall on background sync writes.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Delivers a clear API, data model, and working upload/download/share/sync architecture; reasons toward presigned URLs and chunking when probed.',
    bar: [
      'Separates metadata database from blob storage (S3) cleanly.',
      'Designs core REST APIs and normalized sharing schema when prompted.',
      'Recognizes why proxying large files through app servers creates a bottleneck.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves rapidly through HLD and proactively designs multipart chunking, resumability, CDN acceleration, and hybrid sync.',
    bar: [
      'Proposes direct-to-S3 presigned multipart uploads + CDN signed URLs unprompted.',
      'Explains fixed-chunk boundary shifts and uses Rabin Fingerprinting for delta sync.',
      'Handles offline conflicts via optimistic baseVersion checks and conflicted copies.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Commands real-world production subtleties across cryptography, verification invariants, local client engines, and global metadata consistency.',
    bar: [
      'Enforces server-side ETag / S3 ListParts verification instead of trusting client chunk reports.',
      'Orders compression before encryption (skipping incompressible MIME types) and weighs convergent encryption confirmation-of-file risks.',
      'Addresses signed-URL bearer-token security, multi-region Raft metadata, and desktop SQLite/CPU throttling.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Dropbox Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate Control Plane From Data Plane Immediately:** State upfront that 50 GB blobs at 100 Mbps take ~1.11 hours and API Gateways cap payloads at ~10 MB — raw bytes must flow **client &harr; S3/CDN**, while app servers only coordinate metadata, ACLs, and short-lived presigned URLs.
2. **State Your Consistency Split:** Metadata (`FileMetadata`, `SharedFiles`, version counters) requires **strong ACID consistency**; cross-device sync notifications tolerate `&lt;3 s` **eventual propagation** via push + cursor fallback.
3. **Quantify the Storage & Ingress Footprint:** Anchor on ~100M DAU, ~100B files (~50 PB raw / ~100 TB metadata), and ~9.2 Gbps sustained ingress so every chunking, deduplication, and CDN choice has clear ROI.
4. **Call Out Failure & Security Boundaries Early:** Mention dropped uploads (resumable multipart + server-side `ListParts`), concurrent offline edits (optimistic `baseVersion` + conflicted copies, never silent LWW), and short-TTL signed URLs.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not upload files to our backend service first so we can validate them and then upload to S3?"
* **Junior/Mid Answer:** *"Uploading to our API server first lets us inspect the file and handle S3 credentials cleanly on the backend."*
* **Principal Rebuttal:** *"Proxying 50 GB uploads through stateless API servers pays **2x bandwidth**, pins worker threads/sockets for over an hour per transfer, hits 10 MB API Gateway limits, and creates a dual-write consistency gap if the pod crashes before committing metadata. Instead, mint **S3 multipart presigned URLs**, stream straight from client to S3, verify parts via S3 `ListParts` / Event Notifications, and commit metadata atomically."*

#### Trap 2: "Just split every file into fixed 4 MB chunks — if a user edits a file, we only upload the changed 4 MB chunks!"
* **Junior/Mid Answer:** *"Yes, fixed 4 MB blocks let us hash each block and skip unchanged blocks during sync."*
* **Principal Rebuttal:** *"That breaks completely on **insertions or deletions near the start of a file**. Adding 1 byte at offset 0 shifts every fixed 4 MB boundary by 1 byte, invalidating **100% of downstream chunk hashes** on a 1 GB file. Use **Content-Defined Chunking (Rabin Fingerprinting)** with a 48-byte sliding window so only the edited region's chunk boundary moves and 99%+ of chunks stay identical."*

#### Trap 3: "To maximize security and savings, encrypt each chunk first, then compress it before uploading!"
* **Junior/Mid Answer:** *"Encrypting first protects plaintext immediately, and then Zstd shrinks the uploaded payload."*
* **Principal Rebuttal:** *"Proper AES/ChaCha20 ciphertext is indistinguishable from random noise — **entropy is maximal and compression ratio collapses to 0%** (or even expands with framing headers). Always **compress BEFORE encrypting**, and skip compression entirely on already-compressed MIME types like `.png`, `.mp4`, and `.zip` to save client CPU and battery."*

#### Trap 4: "Store a `sharedWith: [userId...]` array on each file document — it's simple and avoids joins!"
* **Junior/Mid Answer:** *"Embedding `sharedWith` inside `FileMetadata` keeps all file attributes in one fast document read."*
* **Principal Rebuttal:** *"That works when opening a file by ID, but **destroys the 'Shared With Me' query** — finding all files shared with User X forces scanning 100 billion file records. Keep a normalized **`SharedFiles` table** keyed by `(userId, fileId)` as the single source of truth for both ACL checks and `O(log N)` shared-folder listings."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Large file upload** | "Upload chunks to the backend server." | "**Direct-to-S3 multipart presigned URLs** (`5–10 MB` parts) + server-side **`ListParts` ETag verification**." |
| **Delta synchronization** | "Split files into fixed 4 MB blocks." | "**Rabin Fingerprinting (CDC)** with a 48-byte rolling hash to eliminate boundary-shift re-uploads." |
| **Compression & encryption** | "Encrypt and compress chunks in any order." | "**Compress (`zstd`) BEFORE encrypting**, skipping `.jpg`/`.mp4`/`.zip`, and weigh convergent-encryption file-confirmation leaks." |
| **Concurrent offline edits** | "Last write wins based on timestamp." | "Optimistic **`baseVersion` check** that preserves conflicting offline writes as non-destructive **conflicted copies**." |
| **Sync notifications** | "Poll `/files` every 5 seconds." | "**WebSocket/SSE `SYNC_CHECK` push** via Redis Pub/Sub/Kafka + cursor-based `GET /files/changes?since=` fallback." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Handling Large Blobs](/technical-knowledge/system-design/large-blobs)
- [Real-Time Updates](/technical-knowledge/system-design/real-time-updates)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [System Design Knowledge Base](/system-design)
