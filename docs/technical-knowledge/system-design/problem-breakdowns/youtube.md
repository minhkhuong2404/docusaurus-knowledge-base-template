---
id: youtube
title: Design a Global Video Streaming Platform Like YouTube
sidebar_label: 10. YouTube (Video Streaming)
description: Staff-level system design breakdown for a large-scale video hosting, resumable S3 multipart ingestion, Temporal DAG transcoding, HLS/DASH adaptive bitrate streaming, and multi-tier CDN delivery platform like YouTube.
tags: [system-design, problem-breakdowns, large-blobs, scaling-reads, long-running-tasks, cdn, hls, dash, temporal, cassandra, s3]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# YouTube

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Handling Large Blobs', href: '/technical-knowledge/system-design/large-blobs' },
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
  ]}
  companies={['Amazon', 'Google', 'Netflix', 'Meta', 'TikTok']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is YouTube?]
YouTube is a global user-generated video platform where creators upload massive video files—often tens of gigabytes—over unreliable consumer networks, and billions of viewers stream those videos smoothly across diverse devices and fluctuating internet speeds. The system pairs direct-to-object-storage ingestion with an asynchronous transcoding DAG and edge-cached adaptive bitrate delivery.
:::

### Functional Requirements

**Core Requirements**
1. **Upload Videos:** Creators can reliably upload large video files (tens of gigabytes, up to 128 GB) with resumable recovery if the network drops mid-transfer.
2. **Watch (Stream) Videos:** Viewers can play videos on demand with fast startup and uninterrupted playback across heterogeneous devices and varying network bandwidths.

**Below the Line (Out of Scope)**
- View counts, likes, and video analytics counters (addressed briefly as a bonus deep dive)
- Full-text keyword search, personalized recommendations, and home feeds
- Comments, channel management, and creator subscriptions
- Live streaming (RTMP/WebRTC low-latency ingest)

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope bottlenecks dominate a global video platform like YouTube?"
  hint="Think about blob sizes vs. web servers, AP vs. CP trade-offs, upload reliability, and read-to-write bandwidth asymmetry."
>
  <ul>
    <li><strong>Extreme blob sizes:</strong> Raw uploads reach 10–128 GB; application servers must never proxy video bytes through request memory.</li>
    <li><strong>Read-heavy egress asymmetry:</strong> ~1M videos uploaded/day vs. 100M+ videos watched/day (global peak egress reaches hundreds of Tbps, mandating CDN edge caching).</li>
    <li><strong>Availability over strong consistency:</strong> Eventual visibility of newly published metadata or view counts is fine; playback outages are unacceptable.</li>
    <li><strong>Low-latency adaptive playback:</strong> First-frame startup under <code>&lt;1.5 s</code> (p95) and zero buffering under bandwidth swings via segmented ABR streaming.</li>
    <li><strong>Resumable ingestion:</strong> Chunked uploads must survive Wi-Fi drops and browser restarts without re-uploading gigabytes of data.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Upload volume:** **~1M videos uploaded/day** (~365M videos/year) at interview baseline, scaling at global YouTube peaks to ~500 hours/min (**720,000 hours/day**).
- **Raw & transcoded storage:** At 1–3 GB per raw hour and ~1.5 GB across transcoded renditions, daily storage grows by **~1–2 PB/day** (~2 Exabytes over 5 years at global scale).
- **Watch volume & bandwidth:** **100M+ videos watched/day** at baseline; at global scale (1B DAU, 100M peak concurrent viewers × ~2.5 Mbps average bitrate), peak egress reaches **~250 Tbps**.
- **Edge offload mandate:** **99%+ of video segment bytes** must be served by CDN edge POPs and ISP caches; origin object stores cannot absorb 250 Tbps directly.

**Core Requirements**
1. **High Availability Over Consistency (AP):** Prefer playback and upload availability over immediate global read consistency (short delays before a new upload appears in feeds are acceptable).
2. **Large Blob Handling:** Safely ingest, store, and process files spanning **10s of GBs** without exhausting API server memory, sockets, or timeouts.
3. **Low-Latency Adaptive Streaming:** Achieve **&lt;1.5 s time-to-first-frame (p95)** and smooth playback even over constrained or unstable cellular connections.
4. **Resumable Uploads:** Recover from partial network failures by uploading and tracking individual 5–10 MB chunks rather than restarting failed transfers.

**Below the Line (Out of Scope)**
- Automated content moderation, CSAM scanning, and copyright Content ID fingerprinting
- Bot, spam, and fake-account view-fraud enforcement
- Operational monitoring, alerting, and creator monetization pipelines

---

## 2. The Set Up

### Planning the Approach

YouTube is a **blob-heavy media pipeline** with extreme read amplification, not a standard relational CRUD app. Avoid spending interview time modeling comments or channel tables and focus immediately on:
1. Keeping **video binary bytes completely off the API tier** on both upload and playback.
2. Designing the **asynchronous transcoding workflow** that turns one raw master upload into streamable, multi-bitrate segments.
3. Solving **resumability, hot metadata reads, and CDN edge delivery** at scale.

### System Interface & API Contracts

Start with the high-level contract (`POST /upload`, `GET /videos/{videoId}`), then refine it for direct-to-S3 multipart uploads and chunk-level resumability:

```http
# 1. Initiate upload & register chunk manifest (Creator -> Video Service)
POST /api/v1/videos/presigned-url
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "Staff Engineer System Design Masterclass",
  "description": "Deep dive into distributed storage and media pipelines",
  "fileSizeBytes": 10737418240,
  "mimeType": "video/mp4",
  "chunkHashes": ["sha256_part1...", "sha256_part2..."]
}
```

Response (`201 Created`):

```json
{
  "videoId": "v_88192a01",
  "uploadId": "s3_mp_991203",
  "chunkSizeBytes": 10485760,
  "presignedPartUrls": [
    "https://raw-uploads.s3.amazonaws.com/v_88192a01?partNumber=1&uploadId=s3_mp_991203&X-Amz-Signature=...",
    "https://raw-uploads.s3.amazonaws.com/v_88192a01?partNumber=2&uploadId=s3_mp_991203&X-Amz-Signature=..."
  ]
}
```

```http
# 2. Report uploaded chunk ETag for resumability (Creator -> Video Service)
PATCH /api/v1/videos/{videoId}/chunks
Content-Type: application/json

{
  "partNumber": 1,
  "eTag": "\"9b2cf535f27731c974343645a3985328\""
}

# 3. Fetch video metadata + adaptive manifest URL (Viewer -> Video Service)
GET /api/v1/videos/{videoId}
```

Example playback metadata & HLS master playlist (`200 OK`):

```json
{
  "videoId": "v_88192a01",
  "title": "Staff Engineer System Design Masterclass",
  "status": "READY",
  "durationSeconds": 2410,
  "manifestUrl": "https://cdn.example.com/videos/v_88192a01/master.m3u8",
  "thumbnailUrl": "https://cdn.example.com/videos/v_88192a01/thumb.jpg"
}
```

```http
# Master HLS manifest fetched from CDN edge
#EXTM3U
#EXT-X-VERSION:6
#EXT-X-STREAM-INF:BANDWIDTH=6000000,RESOLUTION=1920x1080,CODECS="avc1.64002a,mp4a.40.2"
1080p/media.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3000000,RESOLUTION=1280x720,CODECS="avc1.4d401f,mp4a.40.2"
720p/media.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480,CODECS="avc1.4d401e,mp4a.40.2"
480p/media.m3u8
```

### Data Flow & Core Entities

1. **Initiate & Upload:** Creator requests presigned S3 multipart URLs; Video Service writes initial `VideoMetadata` (including `chunks[]`) to Cassandra and returns signed URLs. Client uploads 5–10 MB parts straight to **Raw S3**, updating part ETags via `PATCH /chunks`.
2. **Finalize & Trigger:** Once all parts finish, client/service invokes S3 `CompleteMultipartUpload`, which emits a single `ObjectCreated:CompleteMultipartUpload` event.
3. **Transcode DAG:** A **Temporal** orchestrator splits the raw video into GOP-aligned segments, fans out parallel encoding/audio/thumbnail workers, writes segments and `.m3u8`/`.mpd` manifests to **Processed S3**, and marks the video `READY`.
4. **Stream via CDN:** Viewer loads metadata from Video Service (backed by Redis + Cassandra), fetches the master manifest from the **CDN edge**, and streams adaptive segments over HTTP.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | `userId`, `channelName`, `email`, `createdAt` | Cassandra / Relational | Creator identity and upload authorization |
| `Video` (Raw & Segmented Blobs) | `videoId`, resolution/codec prefix, segment index | Amazon S3 (Multi-Tier) | Immutable raw master + segmented media & manifests |
| `VideoMetadata` | `videoId` (PK), `creatorId`, `title`, `status`, `manifestUrl`, `chunks[]` (`hash`, `eTag`, `state`) | Cassandra (partitioned by `videoId`) + Redis LRU | Fast primary-key metadata lookup & resumable upload state |
| `VideoStream` | `videoId`, `resolution`, `codec`, `bitrateKbps`, `segmentDuration` | Cassandra | Tracks available ABR rungs and manifest paths |

---

## 3. High-Level Design

Build the architecture directly around the two core Functional Requirements, advancing from naive implementations to production-ready designs.

### 1) Creators Can Upload Large Videos

Upload ingestion relies on two foundational choices: **presigned S3 URLs** (so 10+ GB binaries stream straight from the browser/mobile client to object storage without touching application servers) and **how we store and prepare the uploaded video** for downstream playback.

<SolutionTierAccordion
  tier="bad"
  title="Store Raw Uploaded Video Directly"
  summary="Persist the creator's original file as-is in S3 and serve that single file to viewers."
>
  <p><strong>Approach:</strong> The creator uploads a raw <code>.mov</code>, <code>.mkv</code>, or high-bitrate 4K <code>.mp4</code> directly to S3 via a presigned URL, and viewers point to that raw object.</p>
  <p><strong>Challenges:</strong> Heterogeneous playback clients require different containers and codecs (e.g., older iOS devices cannot decode certain VP9/MKV profiles), and raw camera masters often exceed 20–50 Mbps—making playback impossible on mobile networks.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Transcode Into Multiple Monolithic Format Files"
  summary="S3 upload event triggers workers to encode full-length MP4/WebM files at 1080p, 720p, and 480p."
>
  <p><strong>Approach:</strong> Upon upload completion, an S3 event triggers a transcoding worker that produces multiple full-length files (e.g., <code>1080p.mp4</code>, <code>720p.mp4</code>, <code>480p.mp4</code>) across compatible codecs.</p>
  <p><strong>Challenges:</strong> Encoding an entire 2-hour movie sequentially on one machine takes hours; worse, viewers cannot switch resolutions seamlessly mid-video or download small independent cacheable units without brittle HTTP byte-range seeks on massive files.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Split Into Playable Segments Across Multiple Formats & Resolutions"
  summary="Slice the video into 2–6 second GOP-aligned segments and transcode each segment in parallel."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> After the raw file lands in S3, a distributed transcoding pipeline splits the stream along keyframe boundaries into short <strong>2–6 second playable segments</strong>, encodes every segment across multiple resolutions (4K, 1080p, 720p, 480p, 360p) and codecs (H.264, VP9, AV1), and generates <strong>primary and media manifest files</strong> (<code>.m3u8</code> / <code>.mpd</code>).</p>
  <p><strong>Trade-Offs:</strong> Increases pipeline orchestration complexity and multiplies small-object counts in S3, which we tame using a Temporal DAG workflow and CDN edge caching.</p>
</SolutionTierAccordion>

### 2) Viewers Can Watch (Stream) Videos Smoothly

<SolutionTierAccordion
  tier="bad"
  title="Download the Entire Video File Before/During Playback"
  summary="Client issues a single GET for the full video blob and waits for sufficient download progress."
>
  <p><strong>Approach:</strong> The player downloads the complete transcoded <code>.mp4</code> file from S3/CDN over a single HTTP request.</p>
  <p><strong>Challenges:</strong> A 10 GB video takes <strong>13+ minutes</strong> to transfer even on a sustained 100 Mbps link. Users burn gigabytes of mobile data on videos they abandon after 20 seconds, and any transient Wi-Fi drop loses transfer state.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Download Fixed-Resolution Segments Incrementally"
  summary="Client picks one resolution upfront (e.g., 1080p) and fetches 5-second segments sequentially."
>
  <p><strong>Approach:</strong> The player reads a static playlist for 1080p and downloads segments one by one (<code>seg_001.ts</code>, <code>seg_002.ts</code>, ...) just ahead of the playhead.</p>
  <p><strong>Challenges:</strong> Startup latency is fast and abandoned videos waste minimal bandwidth, but if a viewer enters an elevator or congested cell tower, the player stalls and buffers endlessly because it stays locked to 1080p.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Adaptive Bitrate Streaming (HLS / MPEG-DASH) Over CDN"
  summary="Client reads master & media manifests and dynamically switches segment bitrate as bandwidth fluctuates."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The player fetches the <strong>master manifest</strong> (listing available resolution/bitrate rungs) and the active <strong>media manifest</strong> (listing segment URLs) from the CDN. After downloading each 4–5 second segment, the player measures actual throughput (e.g., downloading a 5s chunk in 0.8s means 6x headroom) and buffer occupancy; if bandwidth drops, it seamlessly requests the next segment from the 480p rung with zero playback stall.</p>
  <p><strong>Trade-Offs:</strong> Requires closed-GOP keyframe alignment across every resolution ladder and an ABR-capable player (<code>hls.js</code>, ExoPlayer, AVPlayer).</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="video-pipeline" title="YouTube Video Ingestion, Transcoding DAG & CDN Delivery Architecture" />

<PatternCallout
  pattern="Handling Large Blobs"
  href="/technical-knowledge/system-design/large-blobs"
  summary="Never route gigabyte media payloads through stateless API servers. Pair presigned S3 multipart uploads for ingress with segmented CDN edge caching for egress so application servers only orchestrate lightweight metadata and manifest URLs."
/>

---

## 4. Potential Deep Dives

### 1) Distributed Post-Processing DAG for Adaptive Bitrate (Temporal)

Transcoding a 2-hour 4K video sequentially on one box takes hours and fails catastrophically on spot-instance preemption. Production systems model post-processing as a **Directed Acyclic Graph (DAG)** orchestrated by a durable workflow engine such as **Temporal** (rather than brittle point-to-point SQS chains):

- **Why Temporal over raw queues:** A DAG has strict fan-out / fan-in dependencies—you cannot compile the master `.m3u8` manifest until *every* segment across *every* target resolution succeeds. Temporal persists workflow execution state, handles deterministic retries on transient `ffmpeg` worker crashes, enforces activity timeouts/heartbeats, and runs clean compensation if a permanent encoding error requires marking the video `FAILED`.
- **Step-by-Step DAG Execution:**
  1. **Probe & Split (`ffmpeg`):** Validate container headers and demux/split the raw master cleanly on keyframe boundaries into N uniform chunks (e.g., 5s each).
  2. **Parallel Fan-Out:** Dispatch stateless CPU/GPU workers concurrently for:
     - **Video segment transcoding:** Encode each chunk across resolution rungs (1080p, 720p, 480p, 360p; plus 4K for eligible uploads) and codecs.
     - **Audio extraction & loudness normalization:** Separate stereo/AAC tracks (LUFS normalization).
     - **Auxiliary tasks:** Speech-to-text captions, sprite-sheet thumbnails, and safety/Content ID audio-visual fingerprinting.
  3. **Fan-In Manifest Builder:** Once all required rungs finish, generate the media playlists (`1080p/media.m3u8`) and master playlist (`master.m3u8`) and write them to Processed S3.
  4. **Publish:** Update `VideoMetadata.status = READY` and `manifestUrl` in Cassandra.
- **Pass S3 URLs, Never Bytes:** Temporal payloads and worker messages carry only lightweight S3 URIs (`s3://raw/...`, `s3://segments/...`), never raw video buffers.
- **Optional Latency Optimization (Pipelined Uploads):** Instead of waiting for the entire 50 GB file to finish uploading before starting transcoding, clients can upload pre-aligned chunks and trigger per-chunk transcoding immediately—reducing time-to-publish for long uploads at the cost of complex client-side boundary handling.

### 2) Resumable Multipart Uploads Over Unreliable Networks

Uploading a 30 GB file in one HTTP `PUT` guarantees repeated failures on unstable connections. Solve this cleanly by combining **S3 Multipart Upload** with **client-side chunk metadata**:

1. **Client-Side Chunking & Hashing:** The browser/mobile uploader splits the file into **5–10 MB parts** (respecting S3's 5 MB minimum part floor and 10,000-part ceiling) and computes a SHA-256/MD5 fingerprint for each chunk.
2. **Session Registration (`POST /presigned-url`):** The Video Service initiates an S3 Multipart Upload (`CreateMultipartUpload` &rarr; `uploadId`), persists `chunks[]` with `status = NotUploaded` inside `VideoMetadata` in Cassandra, and returns presigned `UploadPart` URLs.
3. **Parallel Direct-to-S3 Part Transfers:** The client uploads 4–8 parts concurrently to S3. On each part completion, S3 returns an `ETag`; the client relays `(partNumber, eTag)` to `PATCH /videos/{id}/chunks`, which updates the chunk entry to `Uploaded`.
4. **Crash & Network Recovery:** If Wi-Fi drops or the user reopens the tab hours later, the client calls `GET /videos/{id}` (or resumes from local state reconciled against `VideoMetadata.chunks[]`), identifies only the `NotUploaded` part numbers, requests fresh presigned URLs if expired, and resumes without re-sending completed gigabytes.
5. **Atomic Finalization:** Once every part has an `ETag`, the Video Service invokes S3 `CompleteMultipartUpload(uploadId, parts[])`. S3 stitches the object server-side with zero byte copying through our servers and fires **one single `ObjectCreated:CompleteMultipartUpload` event**—guaranteeing the Temporal DAG triggers once, only after the full master file is intact.

### 3) Scaling to 1M Uploads & 100M+ Watches/Day (CDN, Cassandra & Hot Metadata)

Walk every layer of the read and write paths to verify zero single points of failure:

- **Stateless API Tier:** Video Service instances sit behind L4/L7 load balancers and auto-scale horizontally on CPU and request rate.
- **Metadata Store (Cassandra + Partitioned Redis LRU):**
  - `VideoMetadata` is partitioned by `videoId` in **Apache Cassandra**, providing horizontal write scaling and leaderless multi-AZ availability (`LOCAL_QUORUM` writes, `LOCAL_ONE` or `LOCAL_QUORUM` reads).
  - Viral videos exhibit extreme read skew—one trending upload can receive millions of metadata lookups/minute. Place a **partitioned Redis LRU cache** (sharded by `videoId`) in front of Cassandra; use request coalescing (singleflight) on cache misses so a viral spike never stampedes Cassandra.
- **Processing Worker Pool:** Buffer Temporal task queues and autoscale stateless encoding workers elastically (e.g., Kubernetes Karpenter / spot GPU-CPU nodes), separating **priority queues** (short/creator-tier uploads vs. massive 4K backfills) so 10-hour uploads don't starve short clips.
- **Multi-Tier CDN & ISP Edge Caching:**

<SolutionTierAccordion
  tier="bad"
  title="Serve Segments Directly From Regional S3"
  summary="Players fetch .m3u8 playlists and .ts segments straight from one S3 bucket."
>
  <p><strong>Approach:</strong> Return direct S3 segment URLs in the master manifest.</p>
  <p><strong>Challenges:</strong> Cross-continental RTT destroys the <code>&lt;1.5 s</code> startup budget, S3 egress fees at 100M+ watches/day explode into millions of dollars per month, and concurrent viral traffic hits S3 prefix request-rate ceilings.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="CDN Edge POPs + Origin Shield + ISP Edge Appliances"
  summary="Exploit Zipf video popularity so 99%+ of segment bytes never leave local edge caches."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Video popularity follows a steep <strong>95/5 Zipf distribution</strong>—roughly 5% of videos drive 90%+ of global bytes. Serve manifests and segments through edge POPs (CloudFront / Fastly / custom ISP appliances like <strong>Google Global Cache</strong> or Netflix Open Connect) backed by a <strong>Regional Origin Shield</strong> that collapses cache misses before hitting S3.</p>
  <p><strong>Long-Tail Storage Cost Control:</strong> Retain hot/popular renditions on standard S3 + CDN edge; automatically lifecycle cold raw masters with zero views in 6 months to <strong>S3 Glacier / Coldline</strong> while keeping lightweight compressed playback formats accessible.</p>
</SolutionTierAccordion>

### 4) Keyframe (IDR) Alignment & Codec Economics

ABR fails visually if segments across 1080p, 720p, and 480p are not encoded with **strictly aligned closed-GOP keyframes**:
- Every resolution rung **must begin each segment with an IDR (Instantaneous Decoder Refresh) frame** at exact timestamps (e.g., `t = 0s, 5s, 10s`). Otherwise, switching from `1080p/seg_003.ts` to `480p/seg_004.ts` causes missing reference frames, visual macroblocking, or audio/video desync.
- **Codec trade-off at scale:**
  - **H.264 (AVC):** Universal hardware decoding on every legacy phone and smart TV, fast encode speed, highest bitrate. Always generate for compatibility.
  - **VP9 / AV1:** Deliver **30–50% lower bitrates** at equivalent perceptual quality (huge CDN egress savings), but **AV1 encoding costs 5–10x more CPU/GPU cycles**. Only trigger expensive VP9/AV1 transcoding lazily once a video crosses a view-velocity threshold—avoiding wasted compute on the 80% of uploads that receive &lt;100 views.

### 5) Bonus Deep Dive: Viral View Counting & Playback Position

- **Why `UPDATE videos SET view_count = view_count + 1` fails:** A viral video receiving 100,000 views/sec serializes on one primary-key row lock in MySQL/Postgres, collapsing throughput and causing connection-pool exhaustion.
- **Production view pipeline:** Clients emit a view beacon after watching ≥30 s; events land in **Apache Kafka** (`{videoId, userId, ip, watchDuration, ts}`); **Apache Flink** deduplicates repeat `(userId/ip, videoId)` views inside a 24-hour stateful RocksDB window, sums valid views over 1-minute tumbling windows, and flushes batch increments (`view_count + 1420`) asynchronously to Cassandra/Redis.
- **Playback resume:** Persist `(userId, videoId) -> lastPositionSec` via throttled `PATCH /progress` heartbeats every 15–30 seconds into a write-optimized KV store (Cassandra/DynamoDB with TTL for anonymous sessions).

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Follows prompts cleanly to build a complete end-to-end upload, transcoding, and CDN playback flow.',
    bar: [
      'Defines clear Video/VideoMetadata schemas and presigned direct-to-S3 upload APIs.',
      'Converges on multipart chunking, segmented streaming, and CDN caching rather than single-file transfers.',
      'Demonstrates solid clarity on at least one deep dive (e.g., transcoding pipeline or S3 multipart upload).',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves quickly through HLD and proactively leads deep dives on pipeline reliability and streaming mechanics.',
    bar: [
      'Explains HLS/DASH manifest hierarchy and client-side ABR switching mechanics accurately.',
      'Models post-processing as a DAG (Temporal) with parallel chunk workers passing S3 URLs.',
      'Designs resumable uploads using client chunk hashes, S3 ETags, and CompleteMultipartUpload.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Drives the interview proactively with production-grounded trade-offs across compute, storage, and edge cost.',
    bar: [
      'Balances encode CPU cost vs. CDN egress savings (lazy AV1/VP9 encoding on high-velocity videos).',
      'Explains closed-GOP IDR keyframe alignment, Zipf caching tiers, and ISP edge appliances (GGC).',
      'Weighs pipelined chunk-by-chunk transcoding vs. complete-first DAG simplicity and viral metadata protection.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace YouTube Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate Control Plane From Data Plane Immediately:** State upfront that 10–128 GB binaries must flow straight between clients, S3, and CDN edge caches—never through stateless API servers.
2. **Anchor on Asymmetric Scale Math:** ~1M uploads/day vs. 100M+ watches/day (global peak ~250 Tbps egress) makes CDN/ISP edge offload and Zipf-aware tiered storage non-negotiable.
3. **Commit to AP Over CP:** A slight delay before a newly uploaded video or view counter appears globally is fine; playback stalls (>1.5 s startup or mid-stream rebuffering) are unacceptable.
4. **Call Out Compute vs. Egress Economics:** Transcoding every long-tail upload into expensive codecs like AV1 wastes millions in CPU—tier encoding richness by predicted or observed watch velocity.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't the client upload the video to our API server, and our server streams it to S3?"
* **Junior/Mid Answer:** *"Yes, proxying through the backend lets us authenticate the user and scan the file before saving it to S3."*
* **Principal Rebuttal:** *"Proxying 10–128 GB files through API pods exhausts NIC bandwidth, memory buffers, and HTTP worker threads—turning one slow mobile uploader into a cluster-wide bottleneck. Issue short-lived **presigned S3 Multipart URLs** after auth: the client pushes 5–10 MB parts straight to S3, and security/Content-ID scans run asynchronously in the post-upload Temporal DAG."*

#### Trap 2: "Once the upload completes, we just run one `ffmpeg` job on a beefy EC2 instance to generate 1080p, 720p, and 480p."
* **Junior/Mid Answer:** *"Yes, a single large worker simplifies orchestration and avoids coordinating multiple jobs."*
* **Principal Rebuttal:** *"A single worker encoding a 2-hour 4K video sequentially across multiple codecs takes hours, and a single spot preemption restarts everything from zero. Split the master on **IDR keyframe boundaries** and execute a **Temporal DAG** fanning out parallel segment transcoders across spot nodes—cutting 2-hour latency down to a few minutes with per-segment retry isolation."*

#### Trap 3: "Why bother with S3 and manifests—can't we just store 1080p MP4s on S3 and let clients use HTTP `Range` requests?"
* **Junior/Mid Answer:** *"HTTP Range requests let the player fetch small byte chunks incrementally without changing file formats."*
* **Principal Rebuttal:** *"Byte-range seeking on a single monolithic MP4 locks the viewer into one bitrate—when their cell signal drops, playback stalls. Worse, `moov` atom headers and variable-bitrate byte offsets require messy index lookups per seek. **HLS/DASH segmented streaming** with closed-GOP alignment lets the client switch cleanly between 1080p and 480p at exact 5-second boundaries and gives CDN POPs uniform, cacheable immutable segment URLs."*

#### Trap 4: "Should we encode every uploaded video into AV1 right away to cut CDN egress by 40%?"
* **Junior/Mid Answer:** *"Yes, 40% bandwidth savings on billions of views pays for itself immediately."*
* **Principal Rebuttal:** *"On UGC platforms, **80%+ of videos get &lt;100 views** while AV1 encoding consumes **5–10x more compute** than H.264. Encoding AV1 eagerly for zero-view home videos burns massive CPU for negligible egress gain. Always generate universal **H.264** on upload, and trigger **VP9/AV1** lazily inside the DAG only once watch velocity crosses the break-even threshold between encode cost and CDN egress savings."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Video upload path** | "POST video file to upload service, then save to S3." | "Direct-to-S3 **Multipart Upload** via presigned URLs + chunk SHA-256 hashes + ETag tracking in Cassandra." |
| **Transcoding execution** | "Put upload event on SQS and run `ffmpeg` worker." | "**Temporal DAG** orchestrating keyframe split, parallel chunk workers (passing S3 URLs, not bytes), and manifest fan-in." |
| **Adaptive playback** | "Use HLS so the player can change quality." | "Explain **closed-GOP IDR keyframe alignment** across 2–6s segments so bitrate switches avoid decoder corruption." |
| **Global egress & cost** | "Put CloudFront in front of S3." | "**Zipf 95/5 caching** (Edge POPs + Regional Origin Shield + ISP appliances), lazy AV1 encoding, and Glacier cold tiering." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Handling Large Blobs](/technical-knowledge/system-design/large-blobs)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Long-Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [System Design Knowledge Base](/system-design)
