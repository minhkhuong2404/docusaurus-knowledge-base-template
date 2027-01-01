# Workspace Guidelines

## Google Sheets Quiz Update Policy (MANDATORY)
- **Append Only**: When adding or updating quiz questions in the Google Sheet (via Google Apps Script, Python scripts, or API endpoints), **ONLY APPEND** new questions.
- **No Overwriting**: Never clear, truncate, or overwrite existing questions or rows in the Google Sheet.
- **Deduplication**: Filter out existing Question IDs and only append genuinely new questions to the end of the respective tab.

## LeetCode Company-Wise Questions Update
To update the LeetCode companywise questions in this repository based on the Desktop cloned repository:
1. Ensure the cloned repository exists at `/Users/lukhuong/Desktop/leetcode-companywise-interview-questions`.
2. Run the automation script `scratch/update_leetcode_questions.py` inside the workspace `docusaurus-knowledge-base-template`.
   - Command: `python scratch/update_leetcode_questions.py`
   - This script automatically runs `git pull` in the cloned repository to fetch latest tags, parses the CSVs, and updates the markdown files in `docs/technical-knowledge/dsa/leetcode-companywise/`, preserving existing capitalization.
3. Verify that the build completes successfully by running `yarn build` or `yarn start`.

## Java Interview Questions Update Progress
The following files in `docs/technical-knowledge/interview-questions/java/` have been updated with senior-level explanations, design diagrams, under-the-hood details, and performance gotchas:
1. `core-java-questions.md` - Core concepts, JIT, tiered compilation, immutability, marker interfaces.
2. `java-experience-interview.md` - Substring memory leak, HashMap load factor, treeification, equals/hashCode contract.
3. `experience-java-questions.md` - ConcurrentHashMap evolution, String literals vs objects, Resilience4j circuit breaker, Saga pattern, Hibernate caching.
4. `java-multithread-questions.md` - Context switching, thread states, Callable/Runnable differences.
5. `concurrent-collection-interview.md` - ConcurrentHashMap evolution (CAS + node locks), null key/value policy.
6. `concurrent-collection-interview-2.md` - modCount, CopyOnWriteArrayList internals, sorting algorithms (TimSort/Quicksort).
7. `break-singleton-questions.md` - Reflection, serialization, cloning, multithreading attacks & prevention (Holder/DCL/Enum).
8. `java-tricky-core-questions.md` - ClassNotFoundException vs NoClassDefFoundError, stream operations (fixing overflow bug), passwords storage.
9. `java-collections-questions.md` - Collection hierarchy, Fail-Fast vs Fail-Safe, BlockingQueue, HashMap internals.
10. `java-collections-questions-p2.md` - ArrayList vs LinkedList, TreeMap/LinkedHashMap, PriorityQueue, key design, Reference types.
11. `java-collection-differences.md` - ArrayList resizing formula, Vector obsolescence, CPU cache locality/misses.
12. `java-comprehensive-interview.md` - N+1 database problem solutions, GC generational memory layout and algorithms.
13. `exception-handling-questions.md` - Layered error propagation, global exception handling, try-with-resources.
14. `java-8-optional.md` - orElse vs orElseGet performance trap, optional anti-patterns.
15. `java-runtime-exception.md` - JVM memory areas (PC, stacks, Metaspace), Classloader delegation model.
16. `java-string-basics.md` - String Constant Pool heap shift, compile-time optimization, String equals() implementation.
17. `java-string-rotation.md` - Concatenation substring check, Left/Right rotation, in-place array rotation.
18. `java-lead-interview-questions.md` - HikariCP sizing, GC logging, container heap vs off-heap context, Strangler Fig, Outbox pattern, JIT optimization timing bugs.
19. `java-8-tricky-questions.md` - Custom collector design, parallel stream commonPool hazards, virtual threads, lambda metafactory.
20. `java-time-questions.md` - SimpleDateFormat thread-safety, DST transitions, Clock mocking, TemporalAdjuster.
21. `tricky-java-interview.md` - HashMap treeification Poisson distribution math, Map vs FlatMap, Metaspace flags/leaks.
22. `spring-boot-questions.md` - Auto-configuration imports flow, BOM version resolution, programmatic web server bootstrap.
23. `spring-boot-real-time-questions.md` - Soft deletes code pattern, Spring WebFlux non-blocking controller stream examples.
24. `sql-interview-questions.md` - Window functions (DENSE_RANK), B-Tree vs Hash indexing, left-prefix rule, Execution plan analysis.

The following files in `docs/technical-knowledge/interview-questions/grokking-java/` have been rewritten:
25. `java-interview-answers-part-1.md` - Java OOP concepts (covariant return types, method hiding, interface default method Diamond problem resolution), thread vs runnable, serialization types, volatile.
26. `java-interview-answers-part-2.md` - CountDownLatch vs CyclicBarrier, DCL volatile reordering, ThreadLocal memory leak (remove() method), thread pool rejection policies, busy spin.
27. `java-interview-answers-part-3.md` - HashMap index bitwise AND logic, custom key immutability, NavigableMap APIs, synchronized collection lock requirements.
28. `java-interview-answers-part-4.md` - Decorator pattern code structure, Liskov Substitution Principle violation/fix code, generational GC promotion flow, G1 GC vs ZGC, GC log times.
29. `java-interview-answers-part-5.md` - Generics PECS wildcard logic (extends vs super), generic type erasure bytecode representation, database transaction isolation levels table, optimistic vs pessimistic SQL locks.

## MANDATORY: Always Apply senior-architect-review Skill for Technical Knowledge

**Whenever adding, creating, modifying, or auditing ANY technical documentation, guide, interview question, code snippet, or architecture article in this knowledge base, you MUST ALWAYS apply the `senior-architect-review` skill (`.agents/skills/senior-architect-review/SKILL.md`) and adhere strictly to the review rubric at:**
[`.agents/skills/senior-architect-review/references/REVIEW_GUIDELINES.md`](file:///Users/lukhuong/Desktop/docusaurus-knowledge-base-template/.agents/skills/senior-architect-review/references/REVIEW_GUIDELINES.md)

### Principal Engineering Review Standards
1. **Under-the-Hood Mechanics**: Reject surface-level trivia or hand-waving explanations. Must explain physical engine truth: B+Tree page traversal, LSM compaction, JVM bytecode (`invokedynamic`), JMM memory barriers (`LoadLoad`, `StoreStore`, `StoreLoad`), and OS syscall boundaries (Ring 3 vs Ring 0).
2. **Production Gotchas & Edge Cases**: Explicitly cover race conditions, memory leaks (`ThreadLocal` in thread pools, carrier thread pinning in Virtual Threads), split-brain scenarios, and connection pool sizing (HikariCP formula).
3. **Distributed Systems Realism**: Apply CAP/PACELC trade-offs accurately. Require idempotency keys, transactional outbox patterns, and saga compensation flows for distributed mutations.
4. **Code Precision**: Code blocks must be compilable, modern (Java 17/21 LTS), memory-safe, using proper `try-with-resources`, bounded thread pools, and no resource leaks.
5. **Architectural Trade-Off Matrix**: Present honest pros, cons, and performance implications (latency vs throughput, consistency vs availability).
6. **Visual Model Integration**: Accompany key architectures and protocol flows with interactive React SVG diagrams following `design-diagrams`.
7. **Workspace Registration**: Always register new pages in `sidebars.ts` and link them in the parent topic category index.

## MANDATORY: Always Apply senior-interview-playbook Skill for Every Knowledge Added

**Whenever adding, creating, expanding, or updating ANY technical knowledge page, system design guide, concept deep dive, or interview article in this website (`docs/technical-knowledge/`), you MUST ALWAYS apply the `senior-interview-playbook` skill (`.agents/skills/senior-interview-playbook/SKILL.md`) and adhere strictly to the playbook guidelines at:**
[`.agents/skills/senior-interview-playbook/references/INTERVIEW_PLAYBOOK_GUIDELINES.md`](file:///Users/lukhuong/Desktop/docusaurus-knowledge-base-template/.agents/skills/senior-interview-playbook/references/INTERVIEW_PLAYBOOK_GUIDELINES.md)

### Required Senior/Staff Interview Playbook Components:
1. **Dedicated Section Header**: Every technical page added or updated must include `## 🧠 Senior/Staff Interview Playbook: How to Ace [Topic] Interviews`.
2. **The Senior Framing Strategy**: Explain how a Senior/Staff/Principal Engineer frames the problem in the first 60 seconds (non-negotiable physical invariants, back-of-the-envelope capacity math / Little's Law, proactive failure-boundary identification, and Day-2 operational observability/reconciliation).
3. **Classic Interviewer Traps & Principal Rebuttals (3–5 Traps Minimum)**: Document deceptive follow-up questions interviewers ask (`#### Trap N: "..."`), contrasting the surface-level `* **Junior/Mid Answer:**` against an authoritative `* **Principal Rebuttal:**` backed by under-the-hood engine mechanics and production code/patterns.
4. **Mid-Level vs. Principal Candidate Cheat Sheet**: Include a Markdown comparison table (`| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |`) showing concrete phrasing upgrades.

## MANDATORY: Light Theme Design System & UI Specifications (Always Follow)

**Whenever designing, modifying, or auditing ANY component, page, arcade game, sidebar, navigation, or interactive diagram in this knowledge base, you MUST ALWAYS adhere strictly to the Light Theme Design System (`.agents/skills/light-theme-design/SKILL.md`) and the detailed reference rubric at:**
[`.agents/skills/light-theme-design/references/LIGHT_THEME_GUIDELINES.md`](file:///Users/lukhuong/Desktop/docusaurus-knowledge-base-template/.agents/skills/light-theme-design/references/LIGHT_THEME_GUIDELINES.md)

### Core Light Theme Invariants:
1. **Palette Tokens**:
   - **Page Background**: `#F2F4F7` (clean modern grey-white)
   - **Card Mint Surfaces / Accents**: `#F7FDF9`
   - **Sub-Cards / Neutral Chips / Unselected Badges ("Toasts")**: `#F2F2F2`
   - **Defined Borders & Inactive Dividers**: `#98A2B3` (darker background grey) and `#D9D9D9` (whiter grey)
   - **Primary Text**: `#0f172a` / `#1e293b` (NEVER pure white or pale pastels on light surfaces)
   - **Secondary Text**: `#334155` / `#475569`
2. **Zero White Text in Light Mode**:
   - Hardcoded white text (`#ffffff`, `rgba(255, 255, 255, ...)`, `#f8fafc`) in content cards, Career Hub, arcade arenas, or navigation MUST be overridden in `[data-theme="light"]` to `#0f172a` / `#1e293b`.
   - Title inline code blocks (e.g. `git commit`) must have dark monospace text and `#F2F2F2` background with `#D9D9D9` border, never disappearing into the white surface.
   - Hover states must keep text dark (`#0f172a` / `#1e293b`) on light backgrounds, never inverting to white.
3. **Left Menu Bar (Sidebar) Consistency**:
   - **All Topics Headings**: Must be pure solid black (`#000000`) and bold (`700`) with no other colors across idle, hover, or active-child states.
   - **Active Topics & Pages**: Must have the exact same gradient effect and highlight as dark mode: theme-adaptive background (`var(--sidebar-active-bg)`), colored border (`var(--sidebar-active-border)`), neon glow shadow (`var(--neon-glow-color)`), vertical gradient left bar (`::before`), and animated shimmer sweep (`::after`).
   - Avatar hover border: subtle and thin (`rgba(0, 0, 0, 0.15)`), never bold.
   - Career Hub `#` sections: must have light borders (`1px solid #D9D9D9` or `#98A2B3`).
4. **Badges, Chips, Pills & "Toasts"**:
   - Never faint or washed-out white pastels on white surfaces.
   - **Neutral / Unsolved**: `#F2F2F2` bg, `#98A2B3` border, `#1e293b` / `#334155` text.
   - **Easy / Solved / P3**: `#dcfce7` bg, `#86efac` border, `#166534` / `#15803d` dark green text.
   - **Medium / Mid / P2**: `#fef3c7` bg, `#fcd34d` border, `#92400e` dark amber text.
   - **Hard / Senior / P0**: `#fee2e2` bg, `#fca5a5` border, `#991b1b` dark crimson text.
   - **Company / Info / Blue**: `#e0e7ff` / `#e0f2fe` bg, `#c7d2fe` / `#7dd3fc` border, `#3730a3` / `#0369a1` dark text.
   - **Purple / Lesson Doc / All Levels**: `#f3e8ff` bg, `#d8b4fe` border, `#6b21a8` dark purple text.
5. **Arcade Start Game Buttons (Radiant Lighter Gradients)**:
   - Never end gradients with `#1e1b4b` or dark navy/black.
   - Use luminous, radiant gradients:
     - Violet/Purple: `linear-gradient(135deg, #9333ea 0%, #c084fc 100%)`
     - Amber/Orange: `linear-gradient(135deg, #f59e0b 0%, #fb923c 100%)`
     - Sky Blue/Cyan: `linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)`
     - Emerald/Mint: `linear-gradient(135deg, #10b981 0%, #34d399 100%)`

## MANDATORY: Automated Testing & Code Style Policy (Always Add/Update Tests for Any Feature)
- **Always Add/Update Tests**: Whenever adding, modifying, or refactoring ANY feature in this website (arcade games, gamification mechanics, HUD/leaderboard, quiz services, data schemas, interactive diagrams, or utility functions), you **MUST ALWAYS** add or update corresponding tests in `tests/`.
- **Zero Undeclared Runtime Identifiers**: Ensure all modified/new components are audited for AST scope safety so undeclared variable bugs can never reach production.
- **Checkstyle & Code Style Verification**: Run `yarn lint` (`node scripts/checkstyle.js --quiet`) to ensure 0 syntax errors, 0 undeclared variables, and clean code style across all JavaScript and TypeScript files. Use `yarn lint:fix` to auto-format.
- **Fast Local Verification**: Always run `yarn test` and `yarn lint` to verify code correctness and style invariants quickly (~1s) before declaring completion.
- **CI/CD Deployment Guard**: Both checkstyle and test suites are strictly enforced in GitHub Actions (`.github/workflows/deploy.yml`). Any error will immediately halt CI and block GitHub Pages deployment.

## Build Verification Guidelines
- Do not run `yarn build` automatically to verify changes unless explicitly requested by the user, as the build process is very slow and compiles the entire website.
- Run `node scripts/checkstyle.js --quiet` (Babel AST + style check across all `.js/.ts/.tsx` files) and `node scripts/run_tests.js` (unit, AST, diagram readability, and cross-reference suites) directly before declaring completion.
- Note: `tsc` is not installed locally in `node_modules/.bin` (so `npx tsc --noEmit` fails offline), and `yarn` hits `EPERM` on `~/.yarnrc` inside sandboxed runs — invoke `node scripts/...` directly. When verifying a full production build on request, run `DOCUSAURUS_IGNORE_SSG_WARNINGS=true ./node_modules/.bin/docusaurus build`.

## MANDATORY: MDX 3, Route & Compile-Safety Invariants

Every `.md` / `.mdx` page added or edited must satisfy these MDX 3 and Docusaurus routing rules to prevent build/compile failures:

1. **Escape `<digit` in prose**: Write `&lt;1 ms`, `&lt;2%`, `&lt;100 MB` (or wrap in backticks `` `<1 ms` ``). Bare `<digit` crashes MDX 3 with `Unexpected character '<digit>' before name`.
2. **Wrap generics and brace expressions**: Keep angle-bracket generics (`List<String>`, `BlockingQueue<E>`) and template braces (`{foo}`, `${key}`) inside backticks or fenced code blocks so MDX 3 never parses them as JSX tags or JS expressions.
3. **Zero HTML comments**: Omit `<!-- ... -->` completely — MDX 3 rejects `<!--` (`Unexpected character '!'`).
4. **Balanced fences & escaped currency**: Pair every triple-backtick code fence, and escape literal dollar signs in prose (`\$100`) so KaTeX never swallows prose between two `$` characters.
5. **Exact Docusaurus internal routes**:
   - `index.md` / `index.mdx` files resolve to `/<dir>` (e.g., `docs/technical-knowledge/database/index.md` → `/technical-knowledge/database`), even when frontmatter defines a custom `id:`.
   - Files with frontmatter `slug:` resolve to their `slug:` path (e.g., `docs/technical-knowledge/system-design/intro.md` → `/system-design`).
   - Under `## 🔗 Related Knowledge & Canonical Deep Dives`, use exact verified absolute internal routes (no `../`, no `.md` suffix).

## Diagram Styling & Animation Guidelines
- Prefer custom interactive React SVG components (like [CircuitBreakerDiagram.tsx](file:///Users/lukhuong/Desktop/docusaurus-knowledge-base-template/src/components/CircuitBreakerDiagram.tsx)) for core system architectures, state machines, and key visual assets.
- Standard flowchart Mermaid diagrams automatically inherit the dynamic moving arrow effect (background solid conduit + flowing dashed overlay). Ensure that custom styles do not disrupt this global flow animation.
- Always use SVG 2 `context-fill` / `context-stroke` properties on arrowhead markers to ensure they inherit parent hover transitions.

## MANDATORY: Always Apply design-diagrams Skill for Interactive Diagrams

**Whenever creating, modifying, or auditing ANY interactive diagram in this knowledge base, you MUST ALWAYS apply the `design-diagrams` skill (`.agents/skills/design-diagrams/SKILL.md`) and adhere strictly to the full design specification at:**
[`.agents/skills/design-diagrams/references/DESIGNS.md`](file:///Users/lukhuong/Desktop/docusaurus-knowledge-base-template/.agents/skills/design-diagrams/references/DESIGNS.md)

### When to create an interactive diagram

Replace static content (ASCII art, ```` ```mermaid ``` ```` blocks, plain markdown tables, or text-only stub containers) with a functional React component whenever the section covers:
- A protocol handshake or multi-step sequence flow
- A system architecture with interconnected nodes/services
- A comparison table with more than 4 rows
- A reference list users need to search or filter (headers, status codes, config options, troubleshooting tools)
- A production checklist or audit criteria

### Mandatory implementation rules

1. **File location**: Always create in `src/components/<ConceptName>Diagram.tsx`.
2. **Outer wrapper**: Always use `className="interactive-diagram-container"` — never a bare `<div>`.
3. **Header bar**: Always include a header with an `<svg>` icon (never emoji) and a descriptive title. Use the `.interactive-diagram-header` CSS class pattern from DESIGNS.md. Style the icon with a distinct accent color from the palette, the title text with the primary theme color (e.g. `#34d399` or `#38bdf8`), and match any action buttons to this theme scheme.
4. **No Superficial Stubs**: Components must contain genuine visual representations (SVG node graphs with directed edges, stateful sequence flows with directional arrows/timers, rich tabbed card panels, or live filtering lists). Text-only single-line tab placeholders are forbidden.
5. **Color tokens**: Use only the curated hex palette from DESIGNS.md Section 3 (`#38bdf8`, `#34d399`, `#fbbf24`, `#f97316`, `#f87171`, `#a78bfa`, `#8b5cf6`, `#2dd4bf`, `#f472b6`). Never use plain CSS color names (`red`, `blue`, etc.).
6. **CSS variables for text**: Always use `var(--ifm-color-content)` and `var(--ifm-color-content-secondary)` for body text — this handles light/dark mode automatically.
7. **No emoji in JSX headers**: Use inline `<svg>` icons from the icon library in DESIGNS.md Section 6.
8. **Ternary safety**: Always resolve all branches in nested ternaries. Dangling ternaries cause Rspack build failures.
9. **SVG markers & readability invariants**: Use the canonical `6x6` arrowhead marker geometry on every `<marker>` (`viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"` with `<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="..." />`). Use `fill="context-fill"` or color-matched marker IDs (including dynamic JSX fills when colors toggle). Keep every SVG `<text>` at `fontSize >= 10` (never `<= 9.5px`) with crisp light/accent fills (`#f8fafc`, `#e2e8f0`, `#94a3b8`, or curated palette hex — never dim slate `#475569`, `#334155`, `#1e293b`, `#64748b`).
10. **Responsive Grid Columns**: In multi-column (split pane) layouts, avoid flexible fractional columns like `1.2fr 1fr` which shift when text content wraps. Use fixed percentage grids (e.g., `55% 45%`, `58% 42%`, `50% 50%`, `align-items: start`) and embed an inline `<style>` media query block to wrap columns to `1fr` on screens smaller than `768px` (`@media (max-width: 768px)`).
11. **Node & Lifeline Spacing**: For both sequence diagrams and state/flow charts, add gap offsets to arrow coordinates (e.g. `+6px` start, `-12px` target) so that path lines and arrowhead tips float cleanly and do not overlap or touch vertical sequence lifelines or block nodes.
12. **AST & Readability Validation**: Always verify new components with `node scripts/checkstyle.js --quiet` and `node --test tests/diagram-readability-invariants.test.js` before declaring completion (do not rely on `npx tsc --noEmit`, which is not installed locally).
13. **Descendant Heading Placement**: Always place interactive diagram component tags directly under the specific descendant section heading (`## ...` or `### ...`) that describes the topic, NOT loosely under the main top-level H1 page title (`# ...`). Remove old static ASCII blocks under that descendant section.
    - *Example*: In `kafka-exactly-once.md` (`docs/technical-knowledge/kafka/advanced/exactly-once.md`), place `<KafkaExactlyOnceDiagram initialTab="steps" />` under `## How the Transaction Coordinator Works` and `<KafkaExactlyOnceDiagram initialTab="zombie" />` under `## Zombie Producer Fencing`. In `consumer-lag.md`, place `<KafkaConsumerLagPoisonDiagram initialScenario="normal" />` under `## Part 1: Consumer Lag Mechanics` and `<KafkaConsumerLagPoisonDiagram initialScenario="poison" />` under `## Part 2: Poison Messages & Dead Letter Queues (DLQ)`.
14. **No Monospace Schema Inspectors**: **NEVER** generate Monospace Schema Inspector diagrams. All schemas, wire protocols, byte layouts, message formats, and system flows must be rendered as genuine visual interactive diagrams with moving/flowing arrows (`.interactive-diagram-flowing-path` or animated step-by-step directional arrows).
15. **Dark Telemetry Canvas Invariant (Keep Same Color in Both Themes)**: All interactive diagrams (`.interactive-diagram-container`) are **cyber telemetry instruments**. They **MUST apply for dark theme and keep the exact same dark theme colors in light theme** (enforced by `src/css/diagrams.css`). The container is dark `#090b14` / `#0b0f19`, inner SVG canvas is `#0d0f1e`, detail cards are `#0c0e17`, and text is `#ffffff` / `#e2e8f0` / `#94a3b8`. **NEVER** use light theme page tokens (`#F7FDF9`, `#D9D9D9`, `#0f172a` text, `#F2F2F2`) inside interactive diagrams.

### Choose the right archetype (full templates in DESIGNS.md Section 5)

| Content Type | Archetype |
|---|---|
| Protocol handshake / sequence / request-response / payload flow | **A — Animated Flow (with Moving Arrows)** |
| Architecture with nodes and directed edges / message topologies | **B — SVG Node Graph (with Flowing Arrows)** |
| Feature comparison / protocol evolution / tabs | **C — Tabbed Explorer** |
| Lookup reference (headers, status codes, options, tools) | **D — Searchable List** |
| Pre-launch audit / review criteria | **E — Interactive Checklist** |

### Integration into markdown

```markdown
import MyDiagram from '@site/src/components/MyDiagram';

<MyDiagram />
```

- Imports go immediately after the frontmatter `---` block.
- Replace the static block (ASCII, code block, or table) entirely with the JSX tag.
- Verify with `node scripts/checkstyle.js --quiet` and `node scripts/run_tests.js` (and `DOCUSAURUS_IGNORE_SSG_WARNINGS=true ./node_modules/.bin/docusaurus build` when requested).

### Existing component index

Before creating a new component, check whether one already exists for the concept:

| Component | What it shows |
|---|---|
| `HttpWhatIsDiagram` | HTTP request-response flow, stateless concept |
| `HttpIntroDiagram` | HTTP request anatomy (method / headers / body) |
| `HttpMethodDecisionDiagram` | Flowchart for choosing GET/POST/PUT/PATCH/DELETE |
| `HttpStatusCodesDiagram` | Interactive 2xx/3xx/4xx/5xx explorer with confusion pairs |
| `HttpHeadersDiagram` | Searchable request/response/security header reference |
| `HttpCachingDiagram` | Cache-Control directives + ETag flow |
| `HttpEvolutionDiagram` | HTTP/1.1 → HTTP/2 → HTTP/3 comparison |
| `QuicStackDiagram` | QUIC vs TCP/TLS protocol stack |
| `TlsHandshakeDiagram` | TLS 1.3 handshake animated sequence |
| `CertChainDiagram` | Certificate chain of trust (Root → Intermediate → Leaf) |
| `CorsDiagram` | CORS preflight flow (browser → server) |
| `ProductionChecklistDiagram` | HTTP production readiness checklist with progress |
| `CircuitBreakerDiagram` | Circuit breaker state machine (Closed/Open/Half-Open) |
| `CollectionsHierarchyDiagram` | Java Collections Framework class hierarchy |
| `AQSArchitectureDiagram` | AbstractQueuedSynchronizer internals |
| `LockDecisionTreeDiagram` | Decision tree for choosing the right Java lock |
| `ConcurrencyCoordinationDiagram` | CountDownLatch / CyclicBarrier / Semaphore visualised |
| `TokenInvalidationFlowDiagram` | Refresh token rotation, single-device & multi-device session invalidation |
| `AccountHackedResponseDiagram` | Animated incident response timeline + 3 access-token revocation methods tabbed explorer |
| `PasswordInvalidationDiagram` | Tabbed Single-Device vs Multi-Device password update invalidation with comparison table |
| `KafkaArchitectureOverviewDiagram` | Kafka cluster topology (producers, brokers, partitions, consumer groups) |
| `KafkaTopicPartitionDiagram` | Topic partition allocation, segment files, append-only log structure |
| `KafkaPartitionOffsetDiagram` | Offset committing, high watermark, log end offset (LEO) visualization |
| `KafkaBrokerStorageDiagram` | Broker log segment files (.log, .index, .timeindex), zero-copy sendfile |
| `KraftVsZookeeperDiagram` | KRaft metadata quorum vs legacy ZooKeeper architecture comparison |
| `KafkaProducerInternalsDiagram` | Producer record pipeline: Serializer → Partitioner → RecordAccumulator → Sender thread |
| `KafkaProducerAcksDiagram` | Interactive comparison of acks=0, acks=1, acks=all (all in-sync replicas) |
| `KafkaProducerIdempotencyDiagram` | Idempotent producer sequence numbers, Producer ID (PID), deduplication |
| `KafkaProducerTransactionsDiagram` | Multi-topic atomic transactions, Transaction Coordinator, 2PC commit markers |
| `KafkaHashKeyPartitioningDiagram` | Key hash murmur2 partitioning calculation and target partition routing |
| `KafkaConsumerOverviewDiagram` | Consumer pull loop, poll() execution, and heartbeat background thread |
| `KafkaConsumerGroupRebalanceDiagram` | 5-phase rebalance protocol sequence animation |
| `KafkaConsumerLagPoisonDiagram` | Consumer lag monitor dashboard with poison pill alert states |
| `KafkaParallelConsumerDiagram` | Parallel consumer threading model comparison |
| `KafkaZeroCopyDiagram` | Linux sendfile() vs Traditional I/O, Scatter-Gather DMA, OS Page Cache, and kTLS |
| `KafkaStreamsTopologyDiagram` | DSL DAG flow, Naming shift trap, and sub-topology reorder storm |
| `KafkaStreamsStateStoreDiagram` | 3-tier storage architecture, RocksDB LSM write/read paths, and .checkpoint file |
| `KafkaStreamsFailoverRecoveryDiagram` | Crash failover timeline, standby replica warm promotion vs cold changelog restore |
| `KafkaStreamsExactlyOnceDiagram` | Exactly-Once V2 transactional loop, 2PC commit marker vs abort flow, zombie epoch fencing |
| `KafkaStreamsTopologyMigrationRunbookDiagram` | 4 production migration strategies (Blue-Green, Cold Reset, Microservices, Dummy Stub) |
| `KafkaStreamsRebalanceStormDurationDiagram` | Live storm outage and MTTR calculation simulator |
| `KafkaStreamsTopologyResilienceDiagram` | K8s liveness/readiness probe decoupling, StreamsUncaughtExceptionHandler, multi-client isolation |
| `NetworkIndexOverviewDiagram` | TCP/IP 5-layer protocol stack explorer with interactive layer inspection |
| `NetworkPacketEncapsulationDiagram` | 4-stage packet encapsulation visualizer (+TCP, +IP, +Ethernet frame) |
| `NetworkPerformanceOptimizationDiagram` | Latency hierarchy, TCP kernel tuning, HTTP/2 multiplexing, bandwidth optimization |
| `NetworkSecurityProtocolsDiagram` | Security protocol deep dive (TLS 1.3, mTLS, OAuth2/JWT, WAF/Firewall) |
| `NetworkSegmentationDiagram` | Defense-in-depth SVG network security zones (DMZ, App, DB, Firewalls) |
| `NetworkTroubleshootingToolsDiagram` | Searchable diagnostic tools reference (ping, traceroute, dig, curl, ss, tcpdump, openssl, nmap) |
| `NetworkingInterviewScenariosDiagram` | 4 scenario deep-dives (URL typing flow, TCP vs UDP, HTTPS handshake, API debugging) |
| `OsOverviewDiagram` | Ring 3 to Ring 0 Linux kernel subsystem architecture node graph |
| `OsProcessesThreadsDiagram` | Virtual memory address space layout + 1:1 vs M:N (Virtual Threads) thread models |
| `OsCpuSchedulingDiagram` | Interactive Gantt chart for Linux CFS, Round Robin, and SJF scheduling |
| `OsMemoryManagementDiagram` | 7-step virtual address translation, TLB lookup, page fault handler, page replacement |
| `OsVirtualMemoryDiagram` | Demand paging, Copy-on-Write (fork), swap eviction, transparent huge pages |
| `OsSyncDeadlockDiagram` | Animated Deadlock and Race Condition sequence flows + sync primitives |
| `OsFileSystemsIoDiagram` | VFS layer, file descriptor table, and buffered vs O_DIRECT vs mmap I/O modes |
| `OsLinuxSyscallsDiagram` | 6-step SYSCALL/SYSRET lifecycle animation + filterable syscalls reference |
| `OsIpcNetworkingDiagram` | Tabbed IPC explorer (Pipes, Shared Memory, UDS, Signals, POSIX Message Queues) |
| `OsInterviewScenariosDiagram` | Senior OS interview scenarios (Process vs Thread, Page Fault, Mutex vs Semaphore, fork()) |
| `BehavioralOverviewDiagram` | Big 8 behavioral themes, company evaluation frameworks, and interview scoring rubric |
| `StarMethodDiagram` | Animated 4-step STAR sequence flow with timing percentages, power words panel, and STAR-L variant toggle |
| `StoryBankDiagram` | Story portfolio checklist with 10 story types, theme coverage matrix, and practice schedule tracker |
| `BehavioralQuestionsDiagram` | Searchable reference of 50 behavioral questions by category with expandable signal and tips |
| `AmazonLPDiagram` | Searchable explorer of all 16 Amazon Leadership Principles with definition, questions, and story strategy |
| `CompanyBehavioralDiagram` | 3-tab company comparison (Google Googleyness / Meta Impact / Microsoft Growth Mindset) |
| `ConflictFailureDiagram` | Animated safe storytelling flow for conflict/failure questions with 5 golden rules |
| `CommonMistakesDiagram` | 10 interview-killing mistakes as tabbed cards with diagnosis, bad examples, and fixes |
| `QuestionsToAskDiagram` | Searchable reference of smart questions to ask filterable by interviewer type and category |
| `BankingPaymentLifecycleDiagram` | Interactive 10-step payment lifecycle, ISO 20022 message inspector, failure simulator |
| `Iso20022MigrationDiagram` | SWIFT MT103 vs pacs.008 mapping, truncation risk calculator, migration timeline |
| `BankingClearingSettlementDiagram` | DNS vs RTGS settlement engine & multilateral netting calculator |
| `BankingSanctionsScreeningDiagram` | Real-time Jaro-Winkler fuzzy match simulator & compliance disposition workflow |
| `BankingCardPaymentFlowDiagram` | 4-Party Model topology, Auth vs Settlement, MDR fee calculator & Chargeback lifecycle |
| `BankingOpenBankingCdrDiagram` | CDR FAPI / OAuth 2.0 PKCE consent flow, state machine & payload inspector |
| `BankingRolesGovernanceDiagram` | Three Lines of Defence (3LoD APRA CPS 230) & Agile Payment Pod NFRs |
| `BankingFraudExceptionsDiagram` | Real-time payment fraud scoring matrix & exception handling state machine |
| `BankingBatchReconciliationDiagram` | BECS ABA file format breakdown, 3-way reconciliation & intraday liquidity |
| `BankingReversalRecallDiagram` | Return (pacs.004) vs Reversal (pain.007/pacs.007) vs Recall (camt.056) sequence & reason codes |
| `BankingRailsNppRtgsSwiftDiagram` | Global payment rails switcher (NPP vs SWIFT gpi vs RTGS vs BPAY) & MT/MX mapping |
| `BankingCorePostingAccountingDiagram` | Core Banking Ledger posting simulator (Booked vs Available) & Double-Entry matrix |
| `BankingHubRoutingProcessingDiagram` | Enterprise Payment Hub 6-stage pipeline & Confirmation of Payee (CoP) engine |
| `BankingAmlRegulatoryTestingDiagram` | AML/CTF transaction monitoring, KYC risk rating & synthetic test suite |
| `VmDockerK8sComparisonDiagram` | VMs vs Docker vs Kubernetes stack switcher, CPU protection rings & cgroups sandbox |
| `DockerArchitectureDiagram` | Docker Engine pipeline (CLI ➔ dockerd ➔ containerd ➔ runc), Multi-stage layer builder |
| `KubernetesArchitectureDiagram` | Control Plane & Worker Node topology graph + Pod Lifecycle & Probe state machine |
| `KubernetesWorkloadsNetworkingDiagram` | Workload controllers (Deployment, StatefulSet), K8s Service router & CSI storage |
| `GitOpsArgoCdPipelineDiagram` | GitOps Pull vs Push CI/CD, ArgoCD reconciliation loop, Canary rollouts & CRD operator |
| `DevOpsObservabilityIacDiagram` | 3 Pillars of Observability, Terraform State DAG engine & Declarative vs Procedural IaC |
| `TestingPyramidDoublesDiagram` | Test Pyramid (Unit vs Integration vs E2E) & Test Doubles taxonomy (Stub vs Mock vs Spy) |
| `SpringTestAnnotationsDiagram` | 3-Layer Testing Architecture (JUnit ➔ Mockito ➔ Spring) & Sliced Context decision guide |
| `WireMockResilienceDiagram` | Real HTTP server stubbing, Mockito vs WireMock comparison & fault injection simulator |
| `BlackboxSystemTestingDiagram` | Black-box vs system boundaries, test oracle design, test environment lifecycle |
| `DistributedTestingCoverageDiagram` | End-to-end distributed test coverage, synthetic transactions, chaos injection & trace correlation |
| `ContractTestingPactFlowDiagram` | Consumer-driven contract testing (Pact), broker verification, provider pipeline validation |
| `TransactionalOutboxDiagram` | Dual-write problem prevention, Debezium CDC / Polling publisher, idempotency guarantees |
| `SagaChoreographyVsOrchestrationDiagram` | Event-driven choreography vs central orchestrator, saga state machines & compensation |
| `SagaCompensationLifecycleDiagram` | Forward vs backward recovery, pivot transactions, and idempotent retry strategies |
| `RedisLuaDistributedLockDiagram` | Redlock algorithm, atomic release script, clock drift, watchdog token renewal |
| `WTinyLfuArchitectureDiagram` | Caffeine Cache admission window, Bloom filter frequency sketch & TinyLFU eviction |
| `VirtualThreadLifecycleDiagram` | Carrier worker threads, continuation yield/unmount, pinning gotchas (`synchronized` vs `ReentrantLock`) |
| `SeniorArchitectureDeepDiveDiagram` | Principal engineer architectural evaluation rubric, non-functional trade-off matrices |
| `SeniorDevCodingLawsDiagram` | Practical application of Conway, Hyrum, Postel, and Gall laws in system architecture |
| `JsonColumnsStorageDiagram` | EAV vs JSON locality, TOAST/LOB 3 size zones, MySQL partial updates vs PG MVCC rewrite, GIN vs B-Tree |
| `NonDeterministicOrderByDiagram` | Non-deterministic ORDER BY page-boundary swap, priority-queue heap sort, tie-breaker + keyset fix |
| `SqlVsNosqlAccessPatternsDiagram` | 5 NoSQL families by access pattern, 8-rung scaling ladder, MySQL EAV → CDC → MongoDB/OpenSearch |
| `PostgresRlsMultiTenantDiagram` | PostgreSQL RLS `USING`/`WITH CHECK`, `SET LOCAL` pool bleed, MySQL AST tenant guard (GORM/Hibernate) |
| `EodStatementPipelineDiagram` | 5 dual-write bugs in EOD statement pipeline, 2-of-3 PDF rebalance race, PG `SKIP LOCKED` state machine |
| `JavaBlockingQueueBackpressureDiagram` | 32-thread `println` contention vs async queue, ring buffer + dual `Condition`s, 3-bound backpressure |
| `KafkaMultiPodDuplicateDiagram` | Scaling Kafka workers 1→2 pods check-then-act race, 3-layer DB fix without Redis locks, short-TX flow |
| `KafkaConsumerPollLoopDiagram` | 6 steps inside `poll()`, Java vs `librdkafka` auto-commit truth, KIP-62 dual timer matrix |
| `AdClickAggregatorDiagram` | Bad/Good/Great evolution, hot-shard key salting, Lambda reconciliation, HMAC impression dedup & final design |

## MANDATORY: Register Every New Page in sidebars.ts

**Whenever you create a new documentation page (`.md` or `.mdx` file), you MUST also register it in [`sidebars.ts`](file:///Users/lukhuong/Desktop/docusaurus-knowledge-base-template/sidebars.ts).**

### Rule Summary

- **Location**: `sidebars.ts` at the workspace root.
- **Registration Format**: Add the doc ID (relative path from `docs/` without the `.md` extension, with `/` separators) as a string entry under the correct category.
- **Find the Right Category**: Match the directory of the new file to the nearest existing category in `sidebars.ts`. For example, a file at `docs/technical-knowledge/security/my-page.md` should be added under the `🔐 Core Security` category items array.

### How to Find the Right Place

1. Identify the folder of the new file (e.g., `docs/technical-knowledge/security/`).
2. Grep `sidebars.ts` for any existing entry from that folder to locate the category block.
3. Add the new doc ID immediately after the closest thematically related sibling entry.

### Example

New file: `docs/technical-knowledge/security/refresh-token-security-invalidation.md`
Doc ID: `'technical-knowledge/security/refresh-token-security-invalidation'`

```ts
// In sidebars.ts, under the 🔐 Core Security category:
items: [
  'technical-knowledge/security/authentication-authorization',
  'technical-knowledge/security/cookies-vs-sessions-vs-jwt',
  'technical-knowledge/security/refresh-token-security-invalidation',  // ← Added here
  'technical-knowledge/security/web-vulnerabilities',
],
```

### Failure to Register = Build Warning + Page Unreachable

Pages not registered in `sidebars.ts` will not appear in the left navigation and may generate Docusaurus build warnings. **Always update `sidebars.ts` as part of any page creation task.**
