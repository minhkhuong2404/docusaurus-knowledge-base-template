---
id: leetcode
title: Design an Online Coding Judge Platform Like LeetCode
sidebar_label: 7. LeetCode (Online Judge)
description: Staff-level system design breakdown for a secure, sandboxed online coding judge platform handling concurrent code execution, cross-language test harnesses, contest bursts, and live leaderboards.
tags: [system-design, problem-breakdowns, long-running-tasks, sandboxing, containers, redis, sqs, kafka]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design LeetCode (Online Coding Judge)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[{ label: 'Managing Long Running Tasks', href: '/technical-knowledge/system-design/long-running-tasks' }]}
  companies={['Meta', 'Whatnot', 'LinkedIn', 'Amazon', 'Google']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is an Online Coding Judge Platform?]
An online coding judge (such as LeetCode, Codeforces, or HackerRank) lets developers browse algorithmic problems, write solutions in multiple programming languages, execute untrusted code against hidden test suites inside hardened sandboxes, receive deterministic verdicts and performance percentiles, and compete on live timed contest leaderboards.
:::

### Functional Requirements

**Core Requirements**
1. **Browse Problem Catalog:** Users view a paginated, filterable list of coding problems (difficulty, topic tags, completion status).
2. **View Problem & Code in Multiple Languages:** Users read problem statements, constraints, and sample examples, and write code in multiple languages (Python, Java, C++, Go, Rust, JavaScript) initialized from language-specific starter stubs.
3. **Submit Code & Receive Instant Verdicts:** Users run sample tests interactively or submit full solutions and receive deterministic verdicts (`Accepted`, `Wrong Answer`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `Runtime Error`, `Compile Error`) along with runtime and memory percentiles.
4. **Live Coding Contests & Leaderboards:** Support timed competitions (e.g., 90-minute contests with 4–10 problems) displaying near-real-time rankings and time penalties for tens of thousands of participants.

**Below the Line (Out of Scope)**
- User authentication, OAuth flows, and profile customization
- Paid subscriptions, billing, and editorial paywalls
- Discussion forums, community solution blogs, and social feeds
- Personal study streaks, badges, and learning analytics

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale realities separate an Online Judge from a typical CRUD web application?"
  hint="Think about untrusted code execution, spiky contest concurrency, strict latency SLAs, and consistency vs. availability."
>
  <ul>
    <li><strong>Modest baseline, extreme contest bursts:</strong> Only ~4,000 problems and a few hundred thousand to 2M daily users, yet weekly contests concentrate <strong>100,000 users</strong> into synchronized submission bursts.</li>
    <li><strong>Hostile multitenancy:</strong> Every submission is arbitrary, untrusted code — a single kernel escape, fork bomb, or metadata-service probe compromises the entire cluster.</li>
    <li><strong>Strict evaluation SLA:</strong> Interactive "Run Code" checks should finish in <code>&lt;2 s</code> and full submissions in <code>&lt;5 s</code>.</li>
    <li><strong>Availability over strict consistency:</strong> Dropping submissions during a contest spike is unacceptable; a 2–5 second delay on leaderboard propagation is completely acceptable.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Problem Catalog & Baseline Traffic:** ~4,000 problems; ~2M Daily Active Users (or a few hundred thousand baseline users) generating ~5M submissions/day (~60 submissions/sec average).
- **Weekly Contest Spike:** **100,000 concurrent contestants** over a 90-minute window (4–10 problems) producing **5,000–10,000 concurrent submissions** during opening and closing surges.
- **Compute Sizing (Little's Law):**
  - At **10,000 concurrent submissions** executing ~100 test cases averaging 100 ms each (10 s total work per submission), peak throughput demands `10,000 × 10 s / 60 s` ≈ **1,667 vCPUs/minute**; or at 5,000 submissions/sec with a 1.5 s average sandbox duration, `5,000 × 1.5` = **7,500 concurrent sandboxes** (~470 16-core worker nodes).
- **Test-Suite Storage:** ~4,000 problems × up to 50 MB of compressed inputs/expected outputs ≈ **~200 GB** total (fits easily in S3 + local worker NVMe caches).

**Core Requirements**
1. **Strict Security Isolation:** Untrusted user code must run with zero access to the host kernel, private VPC network, host filesystem, or neighboring sandboxes.
2. **Low-Latency Feedback:** Return sample "Run Code" results in **`&lt;2 s`** and full submission verdicts in **`&lt;5 s`**.
3. **High Availability During Contest Spikes:** Queue and absorb **100,000-user contest bursts** without dropping submissions or stalling the API tier (availability prioritized over strict global consistency).
4. **Deterministic Benchmarking:** Enforce uniform CPU quotas, memory caps, and isolated cores so noisy neighbors do not distort runtime percentiles.

**Below the Line (Out of Scope)**
- Active-active multi-region disaster failover
- Compliance auditing, automated backups, and CI/CD deployment pipelines
- Internal problem-authoring and plagiarism-detection workflows

---

## 2. The Set Up

### Planning the Approach

Unlike read-heavy social feeds, an Online Coding Judge is a **compute-bound, untrusted-execution pipeline**. Avoid spending excessive time on standard CRUD profile tables and focus immediately on:
1. Clean **API boundaries** separating synchronous metadata reads from asynchronous code execution (`202 Accepted` + status check).
2. The **end-to-end execution flow** from Monaco Editor submission to isolated worker verdict and leaderboard update.
3. The **sandboxing, burst-scaling, and cross-language test-harness trade-offs** that govern production reliability.

### System Interface & API Contracts

```http
# 1. Paginated problem catalog
GET /v1/problems?page=1&limit=100
# Response: 200 OK -> { "items": [ { "problemId": 1, "title": "Two Sum", "difficulty": "EASY" } ], "nextPage": 2 }

# 2. Problem detail with language-specific starter stub
GET /v1/problems/{problemId}?language=python3

# 3. Submit solution (or run sample tests) asynchronously
POST /v1/problems/{problemId}/submit
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "language": "cpp",
  "code": "#include <vector>\nclass Solution { public: std::vector<int> twoSum(...) { ... } };"
}
```

Example submission acknowledgement (`202 Accepted`) and verdict check (`GET /v1/check/{submissionId}`):

```json
// POST /v1/problems/1/submit -> 202 Accepted
{
  "submissionId": "sub_90184b2a102",
  "status": "QUEUED",
  "pollUrl": "/v1/check/sub_90184b2a102"
}

// GET /v1/check/sub_90184b2a102 -> 200 OK
{
  "submissionId": "sub_90184b2a102",
  "status": "COMPLETED",
  "verdict": "ACCEPTED",
  "passedTestcases": 64,
  "totalTestcases": 64,
  "runtimeMs": 4,
  "runtimePercentile": 92.4,
  "memoryKb": 10400,
  "memoryPercentile": 84.1
}
```

Live contest leaderboard endpoint (with server-assigned submission timestamps so clients cannot spoof solve times):

```http
GET /v1/competitions/{competitionId}/leaderboard?top=100
```

### Data Flow & Core Entities

1. **Browse & Author:** User fetches paginated problem metadata and loads a problem's statement plus language-specific `codeStub` into the browser's **Monaco Editor**.
2. **Submit & Enqueue:** API Server authenticates the JWT/session, attaches a trusted server timestamp, persists a `QUEUED` `Submission` record, and pushes an execution job to a priority queue.
3. **Compile & Judge in Isolation:** A stateless Judge Worker pulls the job, loads cached problem test cases from local NVMe/`tmpfs`, and executes the user's code inside a hardened sandbox (`Container` / `gVisor` / `Firecracker MicroVM`) via a language-specific test harness.
4. **Persist Verdict & Rank:** The worker records the final verdict, runtime, and memory metrics, notifies the client on the next `GET /v1/check/{submissionId}` poll (or SSE stream), and on `ACCEPTED` during a contest updates the Redis Sorted Set leaderboard.

| Entity | Key Columns / Attributes | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Problem` | `problemId`, `title`, `difficulty`, `timeLimitMs`, `memoryLimitMb`, `codeStubs`, `testCases` (nested metadata + S3 URI) | DynamoDB / PostgreSQL + S3 | Catalog, starter stubs, and canonical JSON test suites |
| `Submission` | `submissionId`, `userId`, `problemId`, `language`, `code`, `status`, `verdict`, `runtimeMs`, `memoryKb`, `failedTestcase`, `createdAt` | PostgreSQL / DynamoDB | Authoritative submission state, audit trail, and user history |
| `Leaderboard` | `(competitionId, userId)`, `compositeScore`, `solvedCount`, `penaltySeconds` | Redis Sorted Set (`ZSET`) + PostgreSQL | Sub-millisecond top-N ranking and durable contest archive |

---

## 3. High-Level Design

Build the architecture directly against the Functional Requirements, progressing from naive single-process execution to hardened, queue-buffered sandbox pools.

### 1) View Problem Catalog & Multi-Language Editor

Keep the read path lightweight and cache-friendly:
- **Problem Service + CDN / Redis Cache:** With only ~4,000 problems and infrequent edits, caching `GET /v1/problems` pages and `GET /v1/problems/{problemId}` payloads at the CDN/Redis layer serves `>99%` of browsing reads in `&lt;20 ms` with zero primary database pressure.
- **Monaco Editor Frontend:** Embedded in the browser to provide syntax highlighting, autocomplete, and language switching backed by the `codeStubs` map returned for the selected `language`.

### 2) Submit Code & Execute Untrusted Solutions Safely

The core architectural decision is **where and how arbitrary user code executes**.

<SolutionTierAccordion
  tier="bad"
  title="Execute User Code Inside the API Server Process"
  summary="Spawn subprocesses or invoke eval() directly on the web application host."
>
  <p><strong>Approach:</strong> The API server writes submitted code to disk, shells out to <code>g++</code> or <code>python3</code> locally, and returns stdout inline.</p>
  <p><strong>Challenges:</strong> Catastrophic security and availability failure. Untrusted code gains direct access to the host filesystem, environment secrets, and internal VPC metadata endpoints (<code>169.254.169.254</code>); a single <code>while(1) fork();</code> or infinite allocation crashes the entire API fleet for every user.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Dedicated Full Virtual Machines (VMs) per Execution"
  summary="Boot heavyweight guest OS VMs via a traditional hypervisor for strong isolation."
>
  <p><strong>Approach:</strong> Provision a separate full VM per submission or small tenant group so every run executes inside an independent guest kernel.</p>
  <p><strong>Challenges:</strong> Full guest OS images consume hundreds of megabytes of RAM and take seconds to boot and tear down — blowing past the <code>&lt;5 s</code> verdict budget and inflating compute costs by an order of magnitude during 100,000-user contest spikes.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Serverless Functions (AWS Lambda)"
  summary="Offload untrusted execution to managed ephemeral FaaS workers."
>
  <p><strong>Approach:</strong> API Gateway routes each submission to a language-specific Lambda function that compiles and runs the test suite on demand.</p>
  <p><strong>Challenges:</strong> Cold-start spikes for compiled runtimes (Java/C++) threaten the <code>&lt;5 s</code> SLA, custom compiler flags and multi-language harnesses hit package-size ceilings, and noisy multi-tenant CPU throttling undermines deterministic runtime percentile measurements.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Pre-Warmed Hardened Container / MicroVM Pool (Chosen)"
  summary="Pull jobs asynchronously into dedicated worker nodes running pre-warmed, kernel-hardened sandboxes."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The API Server persists the submission as <code>QUEUED</code>, publishes a job onto a priority queue (SQS / Kafka), and immediately returns <code>HTTP 202 Accepted</code>. Stateless <strong>Judge Workers</strong> pull jobs when capacity is available and execute them inside <strong>pre-warmed, hardened sandboxes</strong> — either locked-down language containers (<code>cgroups v2</code> + <code>seccomp-bpf</code> + read-only FS + disabled networking) or lightweight virtualization layers like <strong>gVisor (<code>runsc</code>)</strong> / <strong>Firecracker MicroVMs</strong> (~5 ms boot, ~5 MB RAM overhead).</p>
  <p><strong>Why It Wins:</strong> Eliminates cold starts, isolates failures completely from the API tier, scales elastically on queue depth, and enforces strict CPU, memory, and syscall boundaries per submission.</p>
</SolutionTierAccordion>

### 3) View Live Competition Leaderboards

When a contest submission achieves `ACCEPTED`, the Judge Worker (or Results Service) emits a score update to the **Leaderboard Service**, which executes an atomic `ZADD` on a Redis Sorted Set (`competition:leaderboard:{id}`). Contestants fetch `GET /v1/competitions/{competitionId}/leaderboard?top=100` on a lightweight 5-second poll, keeping the contest database completely isolated from leaderboard read fan-out.

<SystemDesignArchitectureDiagram systemType="execution-sandbox" title="LeetCode Distributed Judge & Sandboxed Execution Pipeline" />

<PatternCallout
  pattern="Managing Long Running Tasks"
  href="/technical-knowledge/system-design/long-running-tasks"
  summary="Untrusted compilation and multi-test execution cannot safely block HTTP request threads. Decoupling synchronous ingestion (202 Accepted) from pre-warmed sandbox workers via priority queues, visibility-timeout retries, and lightweight polling keeps the platform resilient under 100,000-user contest spikes."
/>

---

## 4. Potential Deep Dives

### 1) Code Isolation, Kernel Security & Deterministic Benchmarking

Standard `docker run` (`runc`) containers **share the host Linux kernel**. A malicious user submitting a kernel privilege-escalation exploit (`Dirty COW`, `cgroup` escape) or compiler DoS (recursive C++ template metaprogramming exhausting compiler RAM) can compromise the worker host and read neighboring users' submissions or hidden contest test cases.

| Isolation Technology | Kernel Boundary | Startup Overhead | Security & Determinism Profile |
| :--- | :--- | :--- | :--- |
| **Standard Docker (`runc`)** | Shared Host Kernel | ~50 ms (reusable warm pool: ~0 ms) | **Risky alone:** Requires aggressive `seccomp-bpf`, `cgroups v2`, and non-root namespaces; vulnerable to zero-day host kernel CVEs. |
| **gVisor (`runsc`)** | User-space Go kernel intercepting syscalls | ~150 ms | **High Security:** Re-implements 300+ Linux syscalls in user space; zero direct host kernel attack surface. |
| **Firecracker MicroVM** | Dedicated lightweight KVM microVM | ~5 ms (~5 MB RAM) | **Maximum Security:** Hardware-level virtualization boundary (AWS Lambda architecture); ideal for untrusted multitenancy. |

Apply five mandatory sandbox controls inside every Judge Worker:
1. **Filesystem Isolation:** Mount the container root filesystem read-only (`ro`), provide only a tiny RAM-backed `/tmp` (`tmpfs` capped at 10 MB) for compiled binaries, and wipe it cleanly between runs.
2. **Resource Limits via `cgroups v2`:** Enforce hard `cpu.max` (e.g., 1 core), `memory.max` (e.g., 256 MB — kernel `OOMKilled` maps deterministically to `Memory Limit Exceeded`), and `pids.max = 32` (instantaneous fork-bomb neutralization).
3. **Process Timeout Watchdog:** Enforce a strict **5-second** wall-clock and CPU-time ceiling; on expiry, send `SIGKILL` to the process group and report `Time Limit Exceeded`.
4. **Disabled Networking:** Run every sandbox with `--net=none` and enforce VPC Security Groups / NACLs on worker subnets blocking outbound internet and `169.254.169.254` instance metadata queries.
5. **Syscall Filtering (`seccomp-bpf`):** Whitelist only the minimal syscalls needed for algorithm execution (`read`, `write`, `mmap`, `brk`, `exit_group`); deny `ptrace`, `socket`, `mount`, and `chroot`.

**Deterministic Runtime Percentiles:** To prevent noisy neighbors from skewing *"beats 94.2% of C++ submissions"*, pin each sandbox to dedicated physical CPU cores (`cpuset.cpus` via `taskset` with hyper-threading disabled to avoid L1/L2 cache thrashing). Record execution latencies in a per-`(problemId, language)` Redis hash histogram (`HINCRBY` across 1 ms–4 ms buckets) and compute percentiles in `O(buckets)` time.

### 2) Efficient Live Competition Leaderboards (100k Users, 90 Minutes)

During a 90-minute contest with 10 problems and 100,000 participants, thousands of users refresh the leaderboard simultaneously while solve scores update continuously.

<SolutionTierAccordion
  tier="bad"
  title="Direct Relational Database Polling"
  summary="Query and sort 100,000 participant rows on PostgreSQL every 5 seconds."
>
  <p><strong>Approach:</strong> Each client polls <code>GET /leaderboard</code> every 5 s, triggering <code>SELECT user_id, SUM(points), MAX(time) ... GROUP BY user_id ORDER BY ... LIMIT 100</code>.</p>
  <p><strong>Challenges:</strong> 20,000 QPS of repeated full-table aggregations and sorts saturates database CPU and I/O immediately, stalling contest submissions that write to the same cluster.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Cached Database Query with 30-Second Refresh"
  summary="Materialize top-N rankings in Redis or CDN for 30 seconds before recomputing."
>
  <p><strong>Approach:</strong> Recompute the sorted ranking in SQL once every 30 seconds and serve cached JSON to polling clients.</p>
  <p><strong>Challenges:</strong> Introduces up to 30 seconds of stale rankings during intense final-minute finishes and risks cache-stampede / lock contention when the refresh worker overlaps heavy write bursts.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Redis Sorted Set (ZSET) + 5-Second Polling (Chosen)"
  summary="Maintain O(log N) live rankings in a Redis Sorted Set and serve top-N pages via cheap short-interval polling."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Encode solved count and tie-breaking finish time penalty into a single deterministic 64-bit IEEE float/integer composite score (e.g., <code>solvedCount * 1_000_000_000 - penaltySeconds</code>). Whenever a contestant passes a problem, the server updates Redis atomically via <code>ZADD competition:leaderboard:&#123;id&#125; &#123;score&#125; &#123;userId&#125;</code>. Clients poll <code>GET /v1/competitions/&#123;id&#125;/leaderboard?top=100</code> every <strong>5 seconds</strong> (or progressive 2 s / 10 s intervals), which executes <code>ZRANGE competition:leaderboard:&#123;id&#125; 0 99 REV WITHSCORES</code> in sub-millisecond <code>O(log N + 100)</code> time.</p>
  <p><strong>Why Polling Beats WebSockets Here:</strong> Maintaining 100,000 stateful WebSocket connections and broadcasting every rank shift creates high fan-out complexity for data that users comfortably view at 5-second freshness.</p>
</SolutionTierAccordion>

### 3) Scaling to 100,000-User Contest Spikes

At peak contest bursts (~10,000 concurrent submissions running 100 test cases at 100 ms each ≈ **1,667 vCPUs/minute**), compute demand spikes 50x–100x over baseline within seconds.

<SolutionTierAccordion
  tier="bad"
  title="Vertical Scaling of Judge Hosts"
  summary="Upgrade single judge servers to larger CPU/RAM instances."
>
  <p><strong>Challenges:</strong> Hits single-machine vCPU ceilings far below 1,667–7,500 concurrent sandboxes, creates single points of failure, and wastes expensive reserved hardware 95% of the week.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Dynamic Horizontal Scaling Without a Queue"
  summary="Auto-scale ECS/Kubernetes worker pods directly behind an internal load balancer."
>
  <p><strong>Challenges:</strong> New compute nodes take 30–90 seconds to boot; synchronous requests time out during opening contest surges, and any worker OOM or crash permanently loses the in-flight submission.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Priority Queue (SQS / Kafka) + Auto-Scaled Pull Workers (Chosen)"
  summary="Buffer spiky bursts in prioritized queues and have workers pull jobs only when sandbox slots are free."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Route submissions into three prioritized queues — <strong>High Priority</strong> (active live contests), <strong>Normal Priority</strong> (daily practice), and <strong>Low Priority</strong> (interactive Run Code) — and pre-warm auto-scaling groups 10 minutes before scheduled contests. Workers pull messages only when a sandbox slot opens, providing natural backpressure and automatic retry if a worker crashes before acknowledging the message.</p>
  <p><strong>Client Status Retrieval:</strong> Returning <code>202 Accepted</code> immediately keeps API threads free; clients poll <code>GET /v1/check/&#123;submissionId&#125;</code> every <strong>1 second</strong> (with optional Server-Sent Events for active editor tabs), avoiding heavyweight bidirectional WebSocket infrastructure.</p>
</SolutionTierAccordion>

### 4) Cross-Language Test Case Execution & NVMe Pre-Warming

Maintaining separate test scripts in Python, Java, C++, Go, and Rust for 4,000 problems (`4,000 × 15 = 60,000` test suites) is an operational nightmare.
- **Canonical Language-Agnostic JSON Test Suites:** Store a single JSON test definition per problem using portable encodings (e.g., BFS level-order arrays `[3, 9, 20, null, null, 15, 7]` for binary trees, arrays for linked lists).
- **Per-Language Container Test Harness:** Each language sandbox image ships a thin, pre-compiled driver wrapper that reads the JSON test suite, deserializes inputs into native structures (`TreeNode*`, `ListNode`), invokes the candidate's function, serializes the return value, and compares against expected output via deterministic byte/deep-equality diffing.
- **Zero-S3-Latency Pre-Warming:** Fetching a 50 MB test archive from S3 on every submission would saturate worker NICs at 5,000 QPS. Package test suites as compressed S3 blobs, cache them on each worker's **local NVMe SSD / `tmpfs` LRU cache**, and **pre-warm the 4–10 active contest problems** across all workers before contest start so runtime execution hits zero remote storage latency.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Establishes clean APIs, data models, and functional HLD, recognizing that untrusted code must not run on the API server.',
    bar: [
      'Defines Problem, Submission, and Leaderboard entities and REST endpoints.',
      'Proposes asynchronous queue-based execution rather than blocking web threads.',
      'Recognizes the need for VMs, containers, or serverless sandboxes to isolate user code.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves rapidly through HLD and drives deep engineering trade-offs on sandboxing, burst scaling, and test harnesses.',
    bar: [
      'Compares Docker (runc) vs. gVisor vs. Firecracker MicroVMs vs. Lambda with clear cold-start and kernel-escape trade-offs.',
      'Details concrete sandbox hardening (cgroups v2, seccomp-bpf, read-only FS, disabled networking, 5s timeout).',
      'Solves contest leaderboards with Redis Sorted Sets (ZSET) and designs language-agnostic JSON test harnesses.',
    ],
  }}
  staff={{
    ratio: 'Pragmatic & anti-over-engineering',
    summary: 'Right-sizes the architecture to modest baseline scale while protecting contest spikes and deterministic execution.',
    bar: [
      'Deliberately rejects WebSockets where simple 1s–5s polling meets UX without stateful connection fan-out.',
      'Addresses noisy-neighbor benchmarking skew via CPU core pinning (cpuset) and pre-warmed NVMe/tmpfs test caches.',
      'Quantifies contest burst compute via Little’s Law and prioritizes queue isolation between contests and practice.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Online Coding Judge Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Lead With the Security Boundary:** State upfront that executing arbitrary untrusted user code is the defining hazard of the system — web APIs must never touch execution hosts directly.
2. **Anchor on Spiky vs. Baseline Scale:** Contrast modest baseline catalog scale (~4,000 problems) against concentrated **100,000-user contest spikes** (`1,667+ vCPUs/min` or `7,500` concurrent sandboxes) that require asynchronous queue buffering and pre-warmed capacity.
3. **Prioritize Availability Over Strict Consistency:** Make clear that dropping a contest submission is fatal, whereas 2–5 second eventual consistency on leaderboards and acceptance counters is completely acceptable.
4. **Stay Pragmatic (Avoid Over-Engineering):** Favor simple 1s–5s HTTP polling and a single canonical JSON test format over complex stateful WebSocket meshes or per-language test maintenance.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Docker containers already isolate processes — why not just spawn `docker run` per submission?"
* **Junior/Mid Answer:** *"Yes, Docker gives each submission its own container so users cannot affect each other or the server."*
* **Principal Rebuttal:** *"Standard `runc` Docker containers share the host Linux kernel. A kernel privilege-escalation exploit (`Dirty COW`, `cgroup` escape) or compiler resource bomb compromises the entire host and leaks hidden contest test cases. In production, you either lock down containers aggressively (`seccomp-bpf` allowlist, `cgroups v2` with `pids.max`, read-only root FS, `--net=none`) or use user-space/hardware boundaries like **gVisor (`runsc`)** or **Firecracker MicroVMs** (~5 ms boot, isolated guest kernel)."*

#### Trap 2: "Should we open WebSockets for every user so submission verdicts and contest leaderboards push instantaneously?"
* **Junior/Mid Answer:** *"Yes, WebSockets give real-time updates for both code verdicts and the live leaderboard."*
* **Principal Rebuttal:** *"For 100,000 concurrent contest users, maintaining stateful WebSocket connections and fanning out every rank mutation wastes infrastructure for marginal UX gain. Using stateless `GET /v1/check/{id}` 1-second polling (or lightweight SSE during active execution) and **5-second polling against a Redis Sorted Set (`ZRANGE ... REV`)** delivers smooth updates with zero stateful connection management."*

#### Trap 3: "How do you store and run test cases across 15 programming languages without writing 60,000 test files?"
* **Junior/Mid Answer:** *"Each problem stores separate input/output test scripts for C++, Java, and Python in S3, and workers download them before running."*
* **Principal Rebuttal:** *"Two traps here: duplicating test logic per language causes drift, and downloading 50 MB test suites from S3 at 5,000 submissions/sec saturates worker network bandwidth. Store **one canonical language-agnostic JSON test suite** per problem (using BFS arrays for trees, etc.), pair it with a thin **per-language test harness** inside each sandbox image, and **pre-warm contest test suites onto local worker NVMe/`tmpfs` caches** before the contest starts."*

#### Trap 4: "How can LeetCode honestly claim 'Your runtime beats 94.2% of C++ submissions' on shared cloud VMs?"
* **Junior/Mid Answer:** *"Just measure `endTime - startTime` around the container execution and sort all previous submission runtimes in SQL."*
* **Principal Rebuttal:** *"Wall-clock timing on multi-tenant hosts suffers wildly from noisy neighbors, hyper-threading L1/L2 cache contention, and cold-start jitter. Pin each sandbox to dedicated physical cores (`cpuset.cpus` via `taskset`, hyper-threading off), measure execution inside the harness excluding container startup, and aggregate counts into per-`(problemId, language)` **Redis bucket histograms (`HINCRBY`)** rather than sorting millions of rows."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Untrusted code execution** | *"Run submitted code inside a Docker container."* | *"Use Firecracker MicroVMs or gVisor (or hardened pools with `cgroups v2`, `seccomp-bpf`, `ro` root FS, and `--net=none`) to defeat kernel escapes and fork bombs."* |
| **Contest burst handling** | *"Auto-scale the servers when CPU goes up."* | *"Buffer spikes with priority queues (Contest > Practice > Run Code), pull-based workers for backpressure, and pre-warmed capacity 10 minutes pre-contest."* |
| **Live leaderboard** | *"Cache a SQL `GROUP BY` query in Redis."* | *"Use a Redis Sorted Set (`ZADD` with composite score `solved * 10^9 - penalty`, `ZRANGE ... REV`) + 5s polling — `O(log N)` updates without WebSocket fan-out."* |
| **Multi-language tests** | *"Write test wrappers per language in the database."* | *"Canonical JSON test suites + per-language deserializing harness images, pre-warmed on worker NVMe/`tmpfs` for zero S3 fetch latency."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Managing Long Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Message Queues](/technical-knowledge/system-design/message-queues)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [System Design Knowledge Base](/system-design)
