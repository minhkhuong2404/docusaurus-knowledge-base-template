---
id: chatgpt
title: Design a Large-Scale Conversational AI Platform Like ChatGPT
sidebar_label: 31. ChatGPT (LLM Inference Gateway)
description: Staff-level system design breakdown for an enterprise conversational AI inference gateway with SSE token streaming, KV cache routing, PagedAttention, and continuous batching.
tags: [system-design, problem-breakdowns, llm-inference, streaming, sse, vllm, kv-cache, long-running-tasks]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a Large-Scale Conversational AI Platform Like ChatGPT

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Managing Long Running Tasks', href: '/technical-knowledge/system-design/long-running-tasks' },
    { label: 'Real-Time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['OpenAI', 'Anthropic', 'Google', 'Meta', 'Microsoft']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Large-Scale Conversational AI Platform (ChatGPT)?]
An enterprise conversational AI platform (e.g., ChatGPT, Claude, Google Gemini) enables hundreds of millions of users to hold low-latency, multi-turn conversations with Large Language Models (LLMs). Unlike stateless CRUD web APIs, LLM inference is **GPU-memory (HBM) bandwidth bound**, relies on **token-by-token streaming** over long-lived HTTP connections, and requires **KV (Key-Value) cache routing**, **PagedAttention**, and **continuous batching** to keep fleet economics viable.
:::

### Functional Requirements

**Core Requirements**
1. **Multi-Turn Contextual Chat:** Users send prompts and receive completions conditioned on the full preceding conversation history within the model's context window.
2. **Real-Time Token Streaming:** Generated tokens stream incrementally to the client as each autoregressive decode step completes (sub-second Time-To-First-Token, TTFT).
3. **Conversation Persistence & Session Management:** Store user conversations, auto-generated titles, token accounting, and ordered message histories across devices.
4. **Multi-Model Routing & Tiering:** Route requests across model families (e.g., frontier flagship, fast/mini, reasoning models) based on user tier, rate limits, and task routing.
5. **Inline Safety & Content Moderation:** Screen both input prompts and streaming output tokens against safety policies in real time.

**Below the Line (Out of Scope)**
- Pre-training, RLHF/DPO alignment pipelines, and weight quantization training jobs
- Multimodal audio/video WebRTC voice mode and image/video diffusion backends
- Code interpreter sandboxes, web browsing connectors, and third-party plugin execution
- Billing invoice generation and enterprise SSO provisioning

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and GPU capacity math define an LLM inference gateway like ChatGPT?"
  hint="Think about TTFT vs. inter-token latency, why autoregressive decoding is VRAM-bandwidth bound rather than compute bound, and how KV cache size limits concurrency."
>
  <ul>
    <li><strong>Latency split:</strong> Time-To-First-Token (TTFT) <code>&lt;800 ms</code> (prefill phase) and steady decode throughput of <code>30–60 tokens/sec</code> per stream (<code>16–33 ms</code> per token).</li>
    <li><strong>Peak concurrency:</strong> 100M DAU and 500M prompts/day translate to ~50,000 concurrent in-flight token streams at peak.</li>
    <li><strong>KV cache bottleneck:</strong> A 70B FP16 model needs ~140 GB just for weights, while each 4,000-token conversation consumes ~1.3 GB of KV cache VRAM — capping naive concurrency to 20–30 streams per 80 GB GPU node.</li>
    <li><strong>Fleet sizing:</strong> Serving 50,000 concurrent streams reliably requires ~2,000–3,000 H100 GPUs plus aggressive PagedAttention and prefix caching.</li>
    <li><strong>Resilience &amp; backpressure:</strong> 99.9% availability with token-bucket rate limiting and graceful priority queuing during viral spikes.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Daily Active Users (DAU):** ~100 million users.
- **Daily Prompts:** ~500 million prompts/day (~5,800 QPS average, ~20,000–30,000 QPS peak).
- **Concurrent In-Flight Streams:** ~50,000 requests actively generating tokens simultaneously at peak (assuming ~2–3 second average generation duration).
- **Model Weights Footprint (70B Parameter Dense Model in FP16/BF16):**
  - $70\text{B} \times 2\text{ bytes} \approx \mathbf{140\text{ GB VRAM}}$ just to hold model weights — requiring at least 2x NVIDIA H100 80 GB SXM GPUs (commonly deployed at Tensor Parallelism $TP = 4$ or $TP = 8$ for latency headroom).
- **KV Cache Memory Footprint (The Primary Scalability Bottleneck):**
  - For a GQA (Grouped-Query Attention) 70B-class model (80 layers, 8 KV heads, head dimension 128, FP16 = 2 bytes, factor 2 for Key + Value) at a 4,000-token context:
    $\text{KV Cache} = 2 \times 2\text{ bytes} \times 80 \times 8 \times 128 \times 4{,}000 \approx \mathbf{1.3\text{ GB VRAM per active request}}$
  - Without memory paging and prefix sharing, an 80 GB GPU node leaves only ~40 GB above weights + activations, fitting just **20–30 concurrent streams**.
  - Across **50,000 concurrent streams**, the fleet requires **~2,000 to 3,000 H100 GPUs** globally.

**Core Requirements**
1. **Low Time-To-First-Token (TTFT):** `&lt;800 ms` p95 from prompt submission to the first streamed token.
2. **Smooth Inter-Token Latency (ITL):** Sustain **30–60 tokens/sec** (`16–33 ms` per token) without visible stuttering.
3. **High GPU Utilization:** Maximize expensive HBM capacity and memory-bandwidth efficiency via **Continuous Batching** and **PagedAttention**.
4. **High Availability & Graceful Degradation:** `99.9%` uptime with per-tenant token rate limiting, sheddable tier queues, and fast failover on GPU thermal/XID faults.

**Below the Line (Out of Scope)**
- Dedicated single-tenant VPC / air-gapped on-prem cluster deployments
- Custom LoRA fine-tuning serving pipelines per enterprise customer
- Long-term data warehouse training-corpus deduplication

---

## 2. The Set Up

### Planning the Approach

Unlike read-heavy social feeds or write-heavy telemetry pipelines, ChatGPT is an **interactive stateful compute & streaming system** where every request holds expensive GPU HBM state for seconds at a time. Focus the setup on:
1. The **streaming API contract** (request submission + long-lived token stream).
2. The **end-to-end request lifecycle** from Edge Gateway &rarr; Context Assembler &rarr; Prefix-Aware Router &rarr; GPU Worker.
3. **Separating lightweight control-plane metadata** (conversations/messages in OLTP + Redis) from **ephemeral GPU VRAM state** (KV cache blocks).

### System Interface & API Contracts

```http
# 1. Submit prompt and open Server-Sent Events (SSE) token stream
POST /api/v1/chat/completions
Authorization: Bearer <jwt_token>
Content-Type: application/json
Accept: text/event-stream

{
  "conversation_id": "conv_88192a01",
  "model": "gpt-4o",
  "message": "Explain B+Tree page traversal in 3 sentences.",
  "idempotency_key": "req_9f21c04b"
}
```

Streaming response (`200 OK` over `text/event-stream`):

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache, no-transform
X-Accel-Buffering: no

id: evt_1
data: {"id":"msg_101","choices":[{"delta":{"content":"A"}}]}

id: evt_2
data: {"id":"msg_101","choices":[{"delta":{"content":" B"}}]}

id: evt_3
data: {"id":"msg_101","choices":[{"delta":{"content":"+Tree"}}]}

data: [DONE]
```

```http
# 2. Fetch paginated conversation history on reload / device switch
GET /api/v1/conversations/{conversationId}/messages?cursor={messageId}&limit=50
```

### Data Flow & Core Entities

1. **Authenticate & Rate Limit:** Edge API Gateway validates the JWT and checks both **RPM (requests/min)** and **TPM (tokens/min)** quotas in Redis.
2. **Assemble Context & Moderate:** Conversation Service loads recent turns from Redis/PostgreSQL, truncates to the model's context budget, and passes `[System, History, User Prompt]` through a fast input safety classifier.
3. **Prefix-Aware Route:** Inference Router hashes the prompt prefix blocks (`hash(prefix_blocks)`), queries the **Global KV Cache Directory** in Redis, and pins the request to a GPU worker holding warm KV blocks (or selects the least-loaded healthy worker).
4. **Stream Decode & Persist:** The GPU worker runs Prefill &rarr; Continuous Batching Decode, pushing tokens through an output guardrail and down the open SSE connection; upon completion, the full assistant message and token counts persist asynchronously to PostgreSQL and Redis.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Conversation` | `conversation_id` (PK), `user_id` (IDX), `title`, `model_name`, `system_prompt`, `updated_at` | PostgreSQL (sharded by `user_id`) | Conversation metadata & sidebar listing |
| `Message` | `message_id` (PK), `(conversation_id, created_at)`, `role`, `content`, `prompt_tokens`, `completion_tokens` | PostgreSQL + Redis hot window | Ordered multi-turn chat history |
| `KVCacheDirectory` | `prefix_block_hash`, `worker_node_id`, `vram_free_blocks`, `ttl` | Redis Cluster (ephemeral) | Maps conversation prefixes to warm GPU workers |
| `RateLimitBucket` | `(user_id, model_tier)`, `tokens_remaining`, `last_refill_ts` | Redis (Lua token bucket) | Enforces RPM and TPM fairness across tiers |

---

## 3. High-Level Design

Build the architecture against each functional requirement, upgrading from naive request handling to production inference infrastructure.

### 1) Multi-Turn Chat & Context Assembly

<SolutionTierAccordion
  tier="bad"
  title="Client Sends Full History Every Turn + Direct DB Query Per Prompt"
  summary="Trust the client payload for history or run uncached multi-table SQL joins on every prompt."
>
  <p><strong>Approach:</strong> Either accept the entire message array directly from the browser on every POST, or execute heavy uncached PostgreSQL queries to rebuild long histories synchronously before hitting the GPU.</p>
  <p><strong>Challenges:</strong> Client-supplied history allows prompt/history tampering, inflates mobile upload payloads (100+ KB per turn), and exposes token-billing spoofing. Meanwhile, uncached cold DB reads add 50–150 ms directly onto TTFT and hammer primary DB replicas at 30k QPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Server-Side Conversation Store + Redis Hot Window + Token-Budget Truncation"
  summary="Client sends only the new user prompt and conversation_id; backend assembles and caches context."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The client sends only <code>conversation_id</code> and the new message. The Context Assembler reads the active tail of the conversation from <strong>Redis</strong> (falling back to PostgreSQL partitioned by <code>user_id</code>), runs the exact model tokenizer (e.g., BPE / tiktoken) to trim oldest turns cleanly within the context limit, and keeps a deterministic prompt prefix so downstream GPU prefix caches match byte-for-byte.</p>
  <p><strong>Challenges:</strong> Requires strict cache invalidation or append-through updates when users edit or regenerate an earlier message in a branch.</p>
</SolutionTierAccordion>

### 2) Real-Time Token Streaming (Sub-Second TTFT)

<SolutionTierAccordion
  tier="good"
  title="Synchronous Full-Response HTTP or Short Polling"
  summary="Buffer the entire LLM completion before replying, or poll /status every 500 ms."
>
  <p><strong>Approach:</strong> Either wait 5–15 seconds until the GPU finishes generating 500 tokens and return one JSON response, or enqueue a job and have the client poll an endpoint until completion.</p>
  <p><strong>Challenges:</strong> Waiting for the entire generation yields terrible perceived latency (10+ second blank screen) and triggers 60-second reverse proxy / CDN timeouts on long outputs. Polling wastes HTTP connections and introduces choppy 500 ms token jumps.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="HTTP POST + Server-Sent Events (SSE) Token Streaming"
  summary="Stream each generated token immediately over standard HTTP/2 chunked SSE."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The client sends a single <code>POST /api/v1/chat/completions</code> request and holds open a <code>text/event-stream</code> response. As the GPU decode loop emits tokens every 16–33 ms, the API Gateway flushes SSE frames immediately (disabling proxy buffering via <code>X-Accel-Buffering: no</code>) until the stop token emits <code>data: [DONE]</code>.</p>
  <p><strong>Challenges:</strong> Requires careful tuning of idle timeouts, heartbeat keep-alives during long reasoning pauses, and backpressure handling if a slow mobile client stops reading TCP buffers.</p>
</SolutionTierAccordion>

### 3) KV-Cache Aware Routing, GPU Scheduling & Guardrails

<SolutionTierAccordion
  tier="bad"
  title="Round-Robin Load Balancing + Static GPU Batching"
  summary="Spread requests evenly across GPU pods and pad every batch to max sequence length."
>
  <p><strong>Approach:</strong> An L7 load balancer sends Turn 2 of a conversation to a random GPU worker. Each GPU accumulates a static batch of 16 requests, pads all sequences to 4,096 tokens, and blocks until the slowest request finishes.</p>
  <p><strong>Challenges:</strong> Round-robin destroys KV cache locality — forcing every GPU to recompute the entire conversation prefill from scratch on every turn (500–2,000 ms TTFT penalty). Static batching leaves GPU compute idle whenever short prompts finish early, wasting 60–80% of HBM and FLOPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Prefix-Aware Consistent Routing + Continuous Batching & PagedAttention"
  summary="Route multi-turn prefixes to warm KV cache blocks and schedule GPU iterations dynamically."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Inference Router computes prefix-block hashes and routes Turn <em>N</em> to the GPU worker already caching Turn <em>N-1</em>&#39;s KV tensors (falling back to least-KV-pressure workers on eviction or overload). Inside the GPU worker (vLLM / TensorRT-LLM), <strong>Continuous Batching</strong> injects newly arrived requests at every decode step while <strong>PagedAttention</strong> allocates non-contiguous fixed-size KV blocks via a virtual page table.</p>
  <p><strong>Safety &amp; Persistence:</strong> Lightweight input classifiers gate prompts before prefill; a buffered sliding-window output guardrail scans streamed tokens before flushing SSE frames; and completed responses persist asynchronously to PostgreSQL via an outbox/worker queue so DB stalls never block token streaming.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="chatgpt-gateway" title="ChatGPT Inference Gateway, KV Cache Routing & Token Streaming Architecture" />

<PatternCallout
  pattern="Managing Long Running Tasks"
  href="/technical-knowledge/system-design/long-running-tasks"
  summary="An LLM generation holds scarce GPU HBM and an open HTTP/SSE stream for seconds to minutes. Separating fast admission/guardrails from queued continuous-batching GPU execution, prefix-aware sticky routing, and asynchronous persistence prevents connection exhaustion and GPU starvation."
/>

---

## 4. Potential Deep Dives

### 1) PagedAttention & Continuous Batching (vLLM Engine Internals)

LLM inference has two physically distinct phases with opposite hardware bottlenecks:
- **Prefill Phase (Compute-Bound):** Processes all input prompt tokens (`[System + History + Prompt]`) in one parallel matrix multiplication to populate the initial KV cache and emit the first token. Saturation is bounded by Tensor Core FLOPS.
- **Decode Phase (Memory-Bandwidth Bound):** Generates output tokens sequentially one at a time. Each step reads **all model weights (140 GB) + the entire KV cache** from HBM into SRAM just to compute **one token per active request**! Increasing batch size amortizes reading those 140 GB of weights across dozens of concurrent streams — making **batch concurrency the single biggest lever on cost and throughput**.

<SolutionTierAccordion
  tier="bad"
  title="Static Batching + Contiguous VRAM Pre-Allocation"
  summary="Fixed batch boundaries and worst-case contiguous buffers waste up to 80% of VRAM."
>
  <p><strong>Mechanism:</strong> Every incoming request pre-allocates a contiguous VRAM slice sized for <code>max_seq_len</code> (e.g., 8,192 tokens) even if the request finishes at 300 tokens. All requests in a batch wait at a barrier until the longest generation finishes.</p>
  <p><strong>Failure Mode:</strong> Internal and external VRAM fragmentation wastes <strong>60–80% of GPU memory</strong>, slashing effective batch size and stalling short prompts behind 2,000-token essays.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Iteration-Level Continuous Batching + PagedAttention"
  summary="Swap completed requests every decode tick and manage KV cache in 16-token virtual pages."
  defaultOpen={true}
>
  <p><strong>Continuous Batching (Orca / vLLM):</strong> Scheduling runs at the <em>token iteration</em> level rather than the request level. The instant Request 1 emits <code>&lt;|endoftext|&gt;</code> at step 12, it exits the batch and a queued Request 3 enters on step 13 — eliminating idle GPU bubbles and lifting throughput <strong>4x–8x</strong>.</p>
  <p><strong>PagedAttention:</strong> Modeled directly on OS virtual memory paging, KV tensors are split into fixed-size physical blocks (e.g., <strong>16 tokens per block</strong>) stored non-contiguously in HBM and mapped via per-request <strong>Block Tables</strong>. Waste drops to only the partial final block (&lt;4%), tripling concurrent streams per GPU and enabling zero-copy Copy-on-Write (CoW) sharing for system prompts and beam search.</p>
</SolutionTierAccordion>

### 2) Prefix Caching & KV-Cache Aware Routing

In a 20-turn coding or document-analysis session, **90–95% of prompt tokens are identical** to Turn 19 (`System Prompt + Turns 1..19`). Recomputing prefill on 10,000+ repeated tokens every turn wastes massive Tensor Core FLOPS and pushes TTFT past 1–2 seconds.

- **Radix / Block-Hash Prefix Caching (Automatic Prompt Caching):**
  - Token sequences are chunked into aligned blocks (e.g., 16 tokens/block). Each block is keyed by a chained hash: `block_hash[i] = Hash(block_hash[i-1], tokens[i])`.
  - When Turn 2 arrives with matching leading blocks, the GPU engine hits the KV block cache in VRAM (or tiered CPU DRAM / NVMe offload) and **skips prefill computation for all cached blocks** — cutting prefill latency from **500+ ms down to ~10–30 ms**.
- **Global KV-Cache Aware Router:**
  - Stateless round-robin breaks prefix reuse across a 2,000-GPU fleet.
  - Instead, the **Inference Router** uses **Consistent Hashing over the leading prefix hash** (bounded by a load-aware threshold, e.g., **Power-of-Two Choices / Bounded-Load Consistent Hashing**) backed by periodic worker KV-index heartbeats in Redis.
  - **Hotspot Guardrail:** If a popular shared system prompt or viral GPT hits a single node's queue depth ceiling, the router spills overflow to a secondary replica node (accepting a one-time cold prefill to replicate the hot prefix rather than queueing endlessly on one GPU).

### 3) SSE vs. WebSockets, Edge Backpressure & Mid-Stream Failures

Why do OpenAI, Anthropic, and Google standardize on **HTTP Server-Sent Events (SSE)** over WebSockets for token streaming?

| Feature | Server-Sent Events (SSE) | WebSockets |
| :--- | :--- | :--- |
| **Transport & Multiplexing** | Standard HTTP/1.1 or HTTP/2 (single TCP connection multiplexes multiple streams) | Stateful `ws://` TCP upgrade per socket |
| **Directionality Fit** | Unidirectional (`Server -> Client`) — matches 1 prompt &rarr; N streamed tokens | Full duplex — unnecessary during token generation |
| **Proxy & Firewall Traversal** | **Native HTTP**: Passes cleanly through enterprise proxies, CDNs, and ALBs | Frequently blocked, stripped, or aggressively timed out by corporate proxies |
| **Reconnect & Resume** | Built-in `Last-Event-ID` semantics for resuming dropped streams | Requires custom heartbeat, sequence numbers, and reconnect state machine |

**Handling Slow Clients & Mid-Stream Disconnects:**
- **Cancellation Propagation:** If a user clicks **"Stop Generating"** or closes the browser tab, the API Gateway detects the TCP FIN/RST or `DELETE /abort` and immediately sends a cancellation RPC to the GPU worker. The worker evicts the sequence on the very next decode tick, freeing its KV cache blocks instantly instead of wasting GPU cycles on orphaned tokens.
- **Disconnect Resilience:** Buffer emitted tokens in a short-lived Redis stream (`TTL = 5 min`) keyed by `request_id` so a flaky mobile handoff (Wi-Fi &rarr; 5G) can reconnect with `Last-Event-ID` without restarting GPU inference.

### 4) Speculative Decoding, Model Parallelism & Multi-Cluster Resilience

To scale beyond single-node limits and reduce inter-token latency for frontier models:
- **Tensor Parallelism ($TP$) vs. Pipeline Parallelism ($PP$):**
  - **Tensor Parallelism ($TP = 4$ or $8$):** Splits individual attention heads and MLP weight matrices across GPUs connected by **NVLink (900 GB/s)** inside a single 8-GPU server. Minimizes per-token latency via fast `AllReduce` collectives.
  - **Pipeline Parallelism ($PP$):** Splits transformer layers across separate nodes over InfiniBand/RoCE when a model exceeds a single node's 640 GB HBM (e.g., 400B+ MoE models). Avoided inside single-node deployments because inter-node bubbles hurt latency.
- **Prefill / Decode Disaggregation:**
  - Mixing heavy 30,000-token prefills with active decode batches causes **chunked-prefill jitter** (inter-token latency spikes from 20 ms to 250 ms).
  - At large scale, clusters separate into dedicated **Prefill Pools** (compute-optimized) and **Decode Pools** (HBM-bandwidth optimized), transferring computed KV blocks over **RDMA / InfiniBand** in `&lt;10 ms`.
- **Speculative Decoding:**
  - A tiny **Draft Model** (e.g., 1B–3B parameters, or EAGLE/Medusa heads) proposes 4–6 candidate tokens cheaply; the **Target 70B Model** verifies all 6 tokens in **one single parallel forward pass** (same cost as 1 decode step!). Accepted prefixes yield **2x–3x faster token generation** with mathematically identical output distributions.
- **GPU Fault Handling & Preemption:**
  - Hardware ECC memory errors and XID GPU crashes happen daily in 3,000-GPU fleets. Workers emit health heartbeats every 1–2 seconds; if a node stalls or trips thermal throttling, the router drains it immediately and replays in-flight requests from the last streamed offset onto a healthy replica.

### Architectural Trade-Off Matrix

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Streaming Protocol** | WebSockets | HTTP Server-Sent Events (SSE) | **SSE over HTTP/2**: Clean HTTP semantics, CDN/firewall compatibility, multiplexed streams, and simple cancellation. |
| **GPU Scheduling** | Static Batching | Continuous Batching + PagedAttention | **Continuous Batching + PagedAttention**: 4x–8x throughput via iteration-level scheduling and &lt;4% VRAM waste. |
| **Routing Strategy** | Round-Robin L7 LB | Bounded-Load Prefix-Aware Routing | **Prefix-Aware Routing**: 80–90%+ KV cache reuse cuts multi-turn TTFT from 500+ ms to ~20 ms without hotspot meltdowns. |
| **Cluster Topology** | Co-located Prefill & Decode | Disaggregated Prefill + Decode (at scale) | **Chunked Prefill** first for simplicity; **Disaggregated Pools over RDMA** when long-context prefills destabilize ITL SLAs. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Designs the end-to-end chat flow, streaming transport, and conversation persistence cleanly.',
    bar: [
      'Chooses Server-Sent Events (SSE) over polling and explains why token streaming is needed.',
      'Models Conversation and Message tables and truncates history to fit context limits.',
      'Includes rate limiting (RPM/TPM) and basic input/output safety moderation.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Identifies VRAM and KV cache as the true bottlenecks and designs GPU-aware routing and scheduling.',
    bar: [
      'Computes model weights vs. per-request KV cache footprint and GPU concurrency bounds.',
      'Explains Continuous Batching and PagedAttention (block tables, eliminating fragmentation).',
      'Designs Prefix-Aware Routing for multi-turn KV reuse plus client-abort cancellation propagation.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Connects hardware physics, cluster topology, and production reliability into a cohesive platform.',
    bar: [
      'Contrasts Tensor Parallelism (NVLink) vs. Pipeline Parallelism and Prefill/Decode disaggregation.',
      'Evaluates Speculative Decoding and tiered KV cache offloading (HBM -> CPU DRAM -> NVMe).',
      'Addresses bounded-load consistent hashing for hot prefixes, GPU XID failures, and cost/token economics.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace ChatGPT (LLM Inference Gateway) Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on Hardware Physics First:** State explicitly that LLM serving is **not** a stateless CPU API — **Prefill is Tensor-Core compute bound** (drives TTFT), while **Decode is HBM memory-bandwidth bound** (drives inter-token latency and cost per token).
2. **Quantify the KV Cache Bottleneck Immediately:** Show the math (`~140 GB` FP16 weights for 70B + `~1.3 GB` KV cache per 4k-token stream) to prove why naive deployment caps out at 20–30 concurrent streams per 80 GB GPU.
3. **Separate Control Plane from GPU Data Plane:** Keep auth, TPM rate limiting, conversation history, and async DB writes off the GPU worker hot path; bind clients to SSE streams through the Gateway.
4. **Close with Day-2 Fleet Reliability:** Cover bounded-load prefix routing (preventing hot-node overload), fast client-abort propagation (freeing VRAM immediately), and graceful failover on GPU XID/ECC faults.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We can just put ChatGPT behind an NGINX round-robin load balancer and scale stateless GPU containers."
* **Junior/Mid Answer:** *"Yes, round-robin distributes load evenly across all GPU pods so none get overloaded."*
* **Principal Rebuttal:** *"Round-robin **destroys prefix/KV cache locality**. In a 20-turn conversation, 95% of tokens are prior history. Scattering Turn 2 to a random GPU forces a full cold prefill of thousands of tokens, multiplying compute cost and spiking TTFT. Use **bounded-load consistent hashing on the prefix block hash** so follow-up turns hit warm KV blocks in VRAM while shedding overflow when a single node saturates."*

#### Trap 2: "Just use WebSockets because ChatGPT is an interactive real-time chat app."
* **Junior/Mid Answer:** *"Chat apps always use WebSockets for real-time bi-directional messaging."*
* **Principal Rebuttal:** *"During LLM generation, data flows strictly one way: client sends 1 prompt, server streams hundreds of tokens. **SSE over HTTP/2** gives multiplexing, native proxy/CDN traversal without `Upgrade` rejections, and simple `Last-Event-ID` resume — while avoiding stateful WebSocket connection storms across L7 gateways."*

#### Trap 3: "To serve more users on one GPU, just increase the static batch size to 64 requests."
* **Junior/Mid Answer:** *"Larger static batches maximize GPU utilization and reduce cost per request."*
* **Principal Rebuttal:** *"Static batching actually **worsens both tail latency and VRAM utilization**. One 2,000-token generation holds 63 finished 50-token requests hostage, and pre-allocating contiguous worst-case buffers wastes 60–80% of VRAM. You need **iteration-level Continuous Batching** plus **PagedAttention** (16-token virtual KV blocks) so finished streams exit every tick and VRAM fragmentation drops below 4%."*

#### Trap 4: "Once the user closes their browser tab, let the GPU finish generating so we can save the answer."
* **Junior/Mid Answer:** *"Finishing generation guarantees the database always has a complete response."*
* **Principal Rebuttal:** *"In LLM serving, orphaned generations burn the scarcest resource in the data center: **GPU HBM and memory bandwidth**. Propagate TCP disconnects and explicit 'Stop Generating' signals immediately from the API Gateway to the GPU worker so the scheduler aborts the sequence on the next decode step and reclaims its KV blocks, persisting only the partial streamed prefix."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Core Bottleneck** | "LLMs need lots of GPU compute." | "Prefill is **compute-bound** (TTFT); Decode is **HBM bandwidth-bound** (ITL) and constrained by **KV cache VRAM**." |
| **GPU Batching** | "Batch incoming prompts together." | "**Iteration-level Continuous Batching** + **PagedAttention** (16-token non-contiguous KV pages) for 4x–8x throughput." |
| **Load Balancing** | "Use round-robin or least-connections." | "**Bounded-load Prefix-Aware Routing** keyed by chained prefix block hashes for 90%+ KV cache reuse." |
| **Streaming Protocol** | "Use WebSockets for chat." | "**SSE over HTTP/2** (`text/event-stream`, `X-Accel-Buffering: no`) with cancel propagation and `Last-Event-ID` resume." |
| **Scaling Frontier Models** | "Add more GPUs behind a queue." | "**Tensor Parallelism** inside NVLink nodes, **Prefill/Decode disaggregation** over RDMA, and **Speculative Decoding**." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Managing Long Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Real-Time Updates](/technical-knowledge/system-design/real-time-updates)
- [Rate Limiting Algorithms](/technical-knowledge/system-design/rate-limiting-algorithms)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [System Design Knowledge Base](/system-design)
