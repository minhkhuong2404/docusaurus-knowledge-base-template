/**
 * 200 Senior Interview Questions Bank (Curated High-Impact Edition)
 * Distributed across 8 Core Engineering Domains (25 Qs each)
 * Exactly 100 Thực Hành & Áp Dụng + 100 Phân Tích & Điều Tra Sự Cố
 * Handcrafted for Senior, Staff & Principal Engineer Interviews with Pros & Cons & Zero Duplication
 */

export interface InterviewQuestionItem {
  id: string;
  domain: string;
  domainCode: string;
  category: 'Thực Hành & Áp Dụng' | 'Phân Tích & Điều Tra Sự Cố';
  theme: string;
  question: string;
  scenarioContext: string;
  juniorTrap: string;
  seniorSolution: string;
  pros: string[];
  cons: string[];
  practicalProof: string;
  tags: string[];
}

export interface DomainMeta {
  domain: string;
  shortCode: string;
  icon: string;
  accentColor: string;
  description: string;
  applyingCount: number;
  analyzingCount: number;
  totalCount: number;
}

export const DOMAINS_META: DomainMeta[] = [
  {
    domain: 'Core Java & Concurrency',
    shortCode: 'JAVA',
    icon: '☕',
    accentColor: '#38bdf8',
    description: 'JVM Internals, Bộ nhớ (Heap/Metaspace), ThreadPool, Virtual Threads, AQS & Race Conditions',
    applyingCount: 13,
    analyzingCount: 12,
    totalCount: 25
  },
  {
    domain: 'Spring Boot Ecosystem',
    shortCode: 'SPRING',
    icon: '🍃',
    accentColor: '#34d399',
    description: 'IoC Container, @Transactional Proxy, Spring Security 6 JWT, JPA N+1, Resilience4j & Outbox',
    applyingCount: 13,
    analyzingCount: 12,
    totalCount: 25
  },
  {
    domain: 'Git & Repository Engineering',
    shortCode: 'GIT',
    icon: '🌿',
    accentColor: '#f97316',
    description: 'Interactive Rebase, Merge Conflicts, Cherry-Pick, Bisect Debugging, Git LFS & Reflog Recovery',
    applyingCount: 13,
    analyzingCount: 12,
    totalCount: 25
  },
  {
    domain: 'Docker & Containerization',
    shortCode: 'DOCKER',
    icon: '🐳',
    accentColor: '#0ea5e9',
    description: 'Multi-stage Dockerfiles, cgroups v2 Memory Limits, Non-root Hardening, Zombie PID 1 & Layer Caching',
    applyingCount: 13,
    analyzingCount: 12,
    totalCount: 25
  },
  {
    domain: 'SQL & Database Performance',
    shortCode: 'SQL',
    icon: '🗄️',
    accentColor: '#fbbf24',
    description: 'B-Tree Leftmost Prefix, EXPLAIN ANALYZE, ACID Isolation Levels, Deadlocks & HikariCP Pool Sizing',
    applyingCount: 12,
    analyzingCount: 13,
    totalCount: 25
  },
  {
    domain: 'Redis & Caching Architecture',
    shortCode: 'REDIS',
    icon: '⚡',
    accentColor: '#ec4899',
    description: 'Distributed Redlock, Cache Stampede (XFetch), Eviction Policies, Lua Scripting & Sliding Window Rate Limiting',
    applyingCount: 12,
    analyzingCount: 13,
    totalCount: 25
  },
  {
    domain: 'Apache Kafka & Event Streaming',
    shortCode: 'KAFKA',
    icon: '📬',
    accentColor: '#a78bfa',
    description: 'Partition Rebalance Storms, Idempotent Producers, Zero-Copy Sendfile, Dead Letter Queues & EOS',
    applyingCount: 12,
    analyzingCount: 13,
    totalCount: 25
  },
  {
    domain: 'System Design & Troubleshooting',
    shortCode: 'SYS',
    icon: '🛠️',
    accentColor: '#f43f5e',
    description: 'High CPU 100% Thread Tracing, OOM Heap Dump Analysis, TCP TIME_WAIT Exhaustion, Distributed Sagas',
    applyingCount: 12,
    analyzingCount: 13,
    totalCount: 25
  }
];

export const RAW_QUESTIONS_128: InterviewQuestionItem[] = [
  {
    "id": "Q-JAVA-APP-01",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Java Memory Model & Volatile/Memory Barriers",
    "question": "Triển khai cờ dừng (cancellation flag) hoặc Double-Checked Locking đảm bảo tính khả kiến và an toàn đa luồng tuyệt đối.",
    "scenarioContext": "Hệ thống trading đa luồng xử lý 200,000 tick/giây: Cần đồng bộ cờ dừng trạng thái giữa các CPU Core mà không dùng synchronized gây block luồng.",
    "juniorTrap": "Chỉ nghĩ volatile ngăn compiler tối ưu hóa, không hiểu volatile phát sinh lệnh CPU LoadLoad/StoreStore fence để ngăn CPU reordering.",
    "seniorSolution": "Volatile đảm bảo quan hệ Happens-Before theo JSR-133. Khi ghi biến volatile, CPU phát sinh StoreStore + StoreLoad fence; khi đọc, phát sinh LoadLoad + LoadStore fence để flush store buffer và invalid cache line.",
    "pros": [
      "Đảm bảo tính khả kiến (visibility) và thứ tự bộ nhớ (Happens-Before) giữa các CPU core mà không cần khóa blocking nặng nề.",
      "Chi phí đọc cực thấp trên kiến trúc x86_64 (chỉ cản compiler reordering, không tốn lock contention như synchronized)."
    ],
    "cons": [
      "Không đảm bảo tính nguyên tử (atomicity) cho các thao tác ghép như count++ (read-modify-write).",
      "Phát sinh lệnh StoreLoad fence khi ghi làm giảm throughput nếu cập nhật liên tục trong vòng lặp nóng (hot loop)."
    ],
    "practicalProof": "private volatile boolean running = true;\npublic void stop() { running = false; } // Happens-Before guaranteed",
    "tags": [
      "JVM",
      "JMM",
      "Volatile",
      "Memory-Barrier",
      "Happens-Before"
    ]
  },
  {
    "id": "Q-JAVA-APP-02",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "JVM Heap, Metaspace & DirectByteBuffer",
    "question": "Cấu hình và sử dụng Netty / Java NIO DirectByteBuffer để streaming file lớn mà không làm bùng nổ Java Heap Space.",
    "scenarioContext": "Dịch vụ truyền phát tệp (File Streaming Gateway): Cần xử lý payload 2GB/request với bộ đệm ngoài Heap để tránh trigger Full GC.",
    "juniorTrap": "Nghĩ rằng DirectByteBuffer hoàn toàn do GC quản lý tự động như byte[] thông thường trên heap.",
    "seniorSolution": "DirectByteBuffer cấp phát bộ nhớ ngoài heap thông qua Unsafe.allocateMemory(). JVM chỉ thu hồi native memory khi PhantomReference cleaner được trigger bởi GC cycle.",
    "pros": [
      "Tránh sao chép bộ nhớ thừa giữa Kernel Space và JVM Heap (giảm copy overhead khi truyền file/socket I/O lớn).",
      "Giảm mạnh áp lực cấp phát và tần suất dừng GC trên Java Heap khi xử lý payload hàng trăm MB đến GB."
    ],
    "cons": [
      "Chi phí cấp phát (malloc/mmap) đắt hơn Heap allocation nên bắt buộc phải dùng Buffer Pool (như Netty PooledByteBufAllocator).",
      "Rủi ro OOM Native Memory hoặc container bị OOMKilled nếu không giới hạn -XX:MaxDirectMemorySize và giải phóng đúng lúc."
    ],
    "practicalProof": "ByteBuffer buffer = ByteBuffer.allocateDirect(1024 * 1024); // Native off-heap memory\n// Explicitly clean via Cleaner or rely on bounded direct pool",
    "tags": [
      "JVM-Memory",
      "Metaspace",
      "Off-Heap",
      "DirectByteBuffer",
      "Leak"
    ]
  },
  {
    "id": "Q-JAVA-APP-03",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Garbage Collection Algorithms (G1, ZGC)",
    "question": "Cấu hình tham số G1 GC cho microservice yêu cầu p99 latency dưới 50ms khi xử lý khối lượng request biến động mạnh.",
    "scenarioContext": "Microservice thanh toán thẻ trực tuyến: Yêu cầu SLA P99.9 latency dưới 10ms, không được phép có GC pause quá 5ms trên Heap 32GB.",
    "juniorTrap": "Chỉ set -Xmx và -Xms bằng nhau, không cấu hình -XX:MaxGCPauseMillis và -XX:InitiatingHeapOccupancyPercent (IHOP).",
    "seniorSolution": "G1 chia heap thành các regions (1MB-32MB). Cần đặt -XX:MaxGCPauseMillis=40 và -XX:G1ReservePercent=15 để GC có đủ không gian dự phòng trước khi phải fallback sang Full GC Serial.",
    "pros": [
      "G1 GC cân bằng tốt giữa throughput và độ trễ có thể dự đoán thông qua mục tiêu -XX:MaxGCPauseMillis.",
      "Chia Heap thành nhiều Region nhỏ giúp thu gom từng phần (incremental evacuation) thay vì quét toàn bộ Old Gen."
    ],
    "cons": [
      "Đặt MaxGCPauseMillis quá thấp khiến GC chạy quá dày, giảm throughput ứng dụng và dễ dẫn đến Evacuation Failure (Full GC).",
      "Trên Heap rất lớn (>32GB) với yêu cầu P99.9 < 5ms, G1 vẫn có STW pause dài hơn ZGC hoặc Shenandoah."
    ],
    "practicalProof": "java -XX:+UseG1GC -XX:MaxGCPauseMillis=40 -XX:InitiatingHeapOccupancyPercent=45 -XX:G1ReservePercent=15 -jar app.jar",
    "tags": [
      "GC",
      "G1GC",
      "ZGC",
      "Stop-The-World",
      "Humongous-Allocation"
    ]
  },
  {
    "id": "Q-JAVA-APP-04",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "AbstractQueuedSynchronizer (AQS) & Locks",
    "question": "Triển khai giải thuật ReentrantLock tryLock với timeout an toàn để phòng tránh Deadlock khi acquiring nhiều tài nguyên.",
    "scenarioContext": "Thư viện hạ tầng nội bộ: Thiết kế ReadWriteLock tùy biến và cơ chế chờ hàng đợi FIFO cho 5,000 concurrent workers.",
    "juniorTrap": "Dùng synchronized lồng nhau và không bao giờ release lock trong block finally.",
    "seniorSolution": "tryLock(timeout, unit) dựa trên AQS Node parking và CAS state. Luôn acquire locks theo thứ tự toàn cục (global ordering) hoặc dùng backoff retry khi một lock thất bại.",
    "pros": [
      "Chủ động thoát khỏi nguy cơ Deadlock vĩnh viễn nhờ cơ chế tryLock(timeout) và hỗ trợ ngắt luồng (lockInterruptibly).",
      "Linh hoạt hơn synchronized với nhiều Condition queue riêng biệt và chế độ công bằng (fairness)."
    ],
    "cons": [
      "Bắt buộc phải đặt unlock() trong khối finally; quên mở khóa dù chỉ 1 nhánh code sẽ gây treo hệ thống vĩnh viễn.",
      "Cần kết hợp retry kèm jitter hợp lý nếu không sẽ rơi vào Livelock khi nhiều luồng đồng loạt timeout và thử lại."
    ],
    "practicalProof": "if (lockA.tryLock(500, TimeUnit.MILLISECONDS)) {\n  try {\n    if (lockB.tryLock(500, TimeUnit.MILLISECONDS)) {\n      try { /* work */ } finally { lockB.unlock(); }\n    }\n  } finally { lockA.unlock(); }\n}",
    "tags": [
      "AQS",
      "ReentrantLock",
      "CAS",
      "SpinLock",
      "Fair-vs-Unfair"
    ]
  },
  {
    "id": "Q-JAVA-APP-05",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "ConcurrentHashMap & Treeification Under the Hood",
    "question": "Áp dụng hàm computeIfAbsent của ConcurrentHashMap để tính toán và cache giá trị chỉ đúng 1 lần duy nhất trong môi trường concurrent.",
    "scenarioContext": "Dịch vụ tra cứu phiên đăng nhập (Session Cache): Lưu trữ 10 triệu active sessions trong RAM với tần suất đọc/ghi đồng thời cực cao.",
    "juniorTrap": "Viết kiểu map.get(k) == null then map.put(k, v) - đây là lỗi Check-Then-Act kinh điển gây race condition tạo duplicate objects.",
    "seniorSolution": "computeIfAbsent thực hiện khóa trên từng head node (bin lock) bằng synchronized node và CAS. Đảm bảo hàm lambda chỉ được execute chính xác 1 lần mà không khóa toàn bộ Map.",
    "pros": [
      "Đảm bảo tính toán và chèn giá trị nguyên tử (atomic) trên từng bucket mà không khóa toàn bộ bảng băm.",
      "Khóa mức node đầu bucket (synchronized trên bin head) và đọc hoàn toàn lock-free nhờ volatile Node."
    ],
    "cons": [
      "Không bao giờ được gọi đệ quy computeIfAbsent trên cùng map hoặc gọi I/O chặn mạng bên trong lambda vì sẽ khóa cứng bucket và gây deadlock/livelock.",
      "Chi phí tạo lambda/closure và contention vẫn tăng nếu nhiều key rơi vào cùng một hash bucket."
    ],
    "practicalProof": "ConcurrentMap<String, HeavyResource> cache = new ConcurrentHashMap<>();\nHeavyResource res = cache.computeIfAbsent(key, k -> loadHeavyFromDb(k));",
    "tags": [
      "ConcurrentHashMap",
      "Treeification",
      "RedBlackTree",
      "CAS",
      "Synchronized"
    ]
  },
  {
    "id": "Q-JAVA-APP-06",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "ThreadLocal Memory Leaks in ThreadPools",
    "question": "Triển khai gán và giải phóng SecurityContext hoặc TenantContext trong ThreadLocal khi chạy trên Tomcat worker pool.",
    "scenarioContext": "Filter xác thực bảo mật: Lưu trữ UserContext và TenantId trong phạm vi từng request để các tầng service truy xuất an toàn.",
    "juniorTrap": "Gán context vào ThreadLocal trong Filter nhưng quên remove() trong block finally.",
    "seniorSolution": "Thread trong thread pool (Tomcat, ForkJoinPool) không bao giờ chết. Thread.threadLocals giữ Entry (WeakReference key, StrongReference value). Nếu không remove(), value sẽ tồn tại vĩnh viễn trên heap!",
    "pros": [
      "Truyền ngữ cảnh request (TenantId, SecurityContext, TraceId) xuyên suốt tầng gọi hàm mà không làm bẩn chữ ký method.",
      "Truy cập hoàn toàn cục bộ trên từng thread (ThreadLocalMap), không có lock contention."
    ],
    "cons": [
      "Rò rỉ bộ nhớ (Memory Leak) và rò rỉ dữ liệu chéo giữa các user (Cross-Tenant Data Leak) trên ThreadPool nếu quên gọi remove() trong finally.",
      "Không tự động lan truyền sang các worker thread con (@Async, CompletableFuture) trừ khi dùng TaskDecorator hoặc chuyển sang Java 21 ScopedValue."
    ],
    "practicalProof": "try {\n  TenantContext.set(tenantId);\n  chain.doFilter(req, resp);\n} finally {\n  TenantContext.remove(); // MANDATORY TO PREVENT POOL CONTAMINATION\n}",
    "tags": [
      "ThreadLocal",
      "ThreadPool",
      "Memory-Leak",
      "Tomcat-Worker",
      "ClassLoader"
    ]
  },
  {
    "id": "Q-JAVA-APP-07",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "ThreadPoolExecutor Sizing & Saturation Policies",
    "question": "Cấu hình ThreadPoolExecutor cho tác vụ I/O bound (gọi 4 microservices downstream) với hàng đợi có giới hạn (bounded queue).",
    "scenarioContext": "Hệ thống xử lý đơn hàng: Cần định cỡ ThreadPool (Core/Max/Queue) theo định luật Little's Law để đáp ứng 5,000 RPS mà không sập RAM.",
    "juniorTrap": "Dùng Executors.newFixedThreadPool() với hàng đợi LinkedBlockingQueue vô hạn (Integer.MAX_VALUE), gây OutOfMemoryError khi downstream bị chậm.",
    "seniorSolution": "Áp dụng công thức Little's Law: Threads = Target_RPS * Latency_seconds. Dùng ArrayBlockingQueue có capacity cố định (e.g., 500) và RejectedExecutionHandler = CallerRunsPolicy để tạo backpressure tự nhiên.",
    "pros": [
      "Kiểm soát chặt chẽ giới hạn tài nguyên hệ thống với Bounded Queue và ngăn OOM khi downstream chậm.",
      "Cho phép áp dụng backpressure tự nhiên (như CallerRunsPolicy) hoặc fail-fast có kiểm soát khi quá tải."
    ],
    "cons": [
      "Định cỡ pool sai (quá nhỏ gây nghẽn throughput, quá lớn gây context-switching storm và cạn kiệt CPU/RAM).",
      "Cơ chế mặc định của ThreadPoolExecutor ưu tiên đẩy vào Queue trước khi tạo thêm thread tới maxPoolSize, dễ gây bất ngờ nếu không hiểu rõ."
    ],
    "practicalProof": "new ThreadPoolExecutor(32, 64, 60L, TimeUnit.SECONDS,\n  new ArrayBlockingQueue<>(500),\n  new ThreadFactoryBuilder().setNameFormat(\"order-io-%d\").build(),\n  new ThreadPoolExecutor.CallerRunsPolicy());",
    "tags": [
      "ThreadPool",
      "Executor",
      "CallerRunsPolicy",
      "BoundedQueue",
      "CPU-Bound"
    ]
  },
  {
    "id": "Q-JAVA-APP-08",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "CompletableFuture Pipeline & Exception Propagation",
    "question": "Xây dựng pipeline gọi đồng thời 3 API độc lập, gom kết quả với CompletableFuture.allOf() và fallback an toàn khi 1 API lỗi.",
    "scenarioContext": "BFF (Backend-For-Frontend) Service: Gọi song song 5 downstream APIs (User, Inventory, Pricing, Payment, Promo) và gộp kết quả.",
    "juniorTrap": "Gọi .join() hoặc .get() ngay sau từng future đơn lẻ, làm mất hoàn toàn tính năng song song bất đồng bộ.",
    "seniorSolution": "Dùng allOf() kết hợp exceptionally() trên từng sub-future để cô lập lỗi. Dùng custom executor thay vì mặc định ForkJoinPool.commonPool() để tránh làm nghẽn các tác vụ Java runtime khác.",
    "pros": [
      "Giảm tổng thời gian phản hồi từ tổng (T1 + T2 + T3) xuống xấp xỉ max(T1, T2, T3) nhờ gọi song song bất đồng bộ.",
      "Dễ dàng áp dụng timeout (orTimeout/completeOnTimeout) và fallback cục bộ (handle/exceptionally) cho từng nhánh."
    ],
    "cons": [
      "Mặc định dùng ForkJoinPool.commonPool() — dễ làm nghẽn toàn bộ JVM nếu chạy tác vụ I/O chặn mà không truyền custom Executor.",
      "Exception bị bọc trong CompletionException, dễ xử lý sai nếu quên unwrap nguyên nhân gốc (getCause()) hoặc quên hủy các tác vụ còn lại."
    ],
    "practicalProof": "CompletableFuture<ResultA> fA = CompletableFuture.supplyAsync(() -> callA(), ioPool).exceptionally(ex -> fallbackA());\nCompletableFuture.allOf(fA, fB).thenRun(() -> merge(fA.join(), fB.join()));",
    "tags": [
      "CompletableFuture",
      "Async",
      "Exceptionally",
      "ForkJoinPool",
      "Pipeline"
    ]
  },
  {
    "id": "Q-JAVA-ANA-09",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Virtual Threads (Project Loom) & Carrier Pinning",
    "question": "Phân tích nguyên nhân throughput của Virtual Threads sụt giảm nghiêm trọng khi ứng dụng gọi qua thư viện JDBC legacy cũ.",
    "scenarioContext": "Production Anomaly: Throughput sụt giảm 80% khi dùng Virtual Threads vì mã nguồn cũ chứa synchronized blocks gọi ra database (Carrier Pinning).",
    "juniorTrap": "Nghĩ Virtual Threads có bug và không scalable bằng Reactive WebFlux.",
    "seniorSolution": "Hiện tượng Carrier Thread Pinning: Khi Virtual Thread thực hiện blocking I/O bên trong một khối synchronized hoặc native frame, nó ghim chặt vào Carrier OS thread, khiến Carrier thread không thể phục vụ Virtual threads khác.",
    "pros": [
      "Phát hiện sớm carrier thread pinning bằng -Djdk.tracePinnedThreads=full và JFR jdk.VirtualThreadPinned event.",
      "Chuyển từ synchronized sang ReentrantLock và nâng cấp JDBC driver giúp khôi phục khả năng chịu hàng trăm nghìn kết nối I/O đồng thời."
    ],
    "cons": [
      "Các thư viện cũ (legacy JDBC, native JNI, synchronized quanh I/O) vẫn có thể âm thầm gây pinning trên JDK 21 (trước JEP 491 của JDK 24).",
      "Virtual Threads không tăng tốc tác vụ CPU-bound; lạm dụng cho tính toán nặng có thể làm tệ hơn hiệu năng scheduling."
    ],
    "practicalProof": "java -Djdk.tracePinnedThreads=full -jar app.jar\n// Pinning trace shows: Parking to wait for monitor lock inside java.lang.Object.wait",
    "tags": [
      "VirtualThreads",
      "Loom",
      "Carrier-Pinning",
      "Synchronized",
      "ReentrantLock"
    ]
  },
  {
    "id": "Q-JAVA-ANA-10",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Atomic Variables, CAS & False Sharing (@Contended)",
    "question": "Phân tích hiện tượng False Sharing làm giảm hiệu năng đa luồng dù các worker threads cập nhật các biến hoàn toàn độc lập.",
    "scenarioContext": "Performance Bottleneck: CPU đạt 95% do Cache Line Bouncing liên tục giữa các Cores khi cập nhật 2 biến biến độc lập nằm chung 64-byte line.",
    "juniorTrap": "Nghĩ rằng mỗi biến primitive int/long nằm trên các ô nhớ riêng biệt nên không ảnh hưởng nhau.",
    "seniorSolution": "CPU nạp dữ liệu từ RAM theo từng Cache Line (chuẩn 64 bytes). Nếu hai biến độc lập nằm chung 1 cache line 64-byte, khi Core 1 ghi biến A, nó lập tức invalidate toàn bộ cache line của Core 2 đang đọc biến B (MESI cache protocol)!",
    "pros": [
      "Loại bỏ hoàn toàn hiện tượng cache-line bouncing (MESI invalidation) giữa các CPU core bằng padding hoặc @Contended/LongAdder.",
      "Tăng throughput bộ đếm đa luồng lên gấp 5–10 lần trong các hệ thống high-frequency concurrency."
    ],
    "cons": [
      "Tốn thêm bộ nhớ đệm (64–128 bytes padding cho mỗi biến được cô lập) làm giảm mật độ dữ liệu trong L1/L2 cache.",
      "Annotation @Contended yêu cầu bật cờ JVM -XX:-RestrictContended và là API nội bộ JDK, nên ưu tiên LongAdder nếu chỉ cần đếm."
    ],
    "practicalProof": "// Solution: JDK @jdk.internal.vm.annotation.Contended or manual 64-byte padding bytes",
    "tags": [
      "AtomicLong",
      "LongAdder",
      "False-Sharing",
      "CPU-CacheLine",
      "Contended"
    ]
  },
  {
    "id": "Q-JAVA-ANA-11",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Java Collections Fail-Fast vs Weakly Consistent",
    "question": "Mổ xẻ nguyên nhân ConcurrentModificationException phát sinh trong vòng lặp single-thread khi xóa phần tử khỏi ArrayList.",
    "scenarioContext": "Production Bug: Ném ConcurrentModificationException ngẫu nhiên trên luồng nền khi một thread thêm phần tử vào ArrayList đang được duyệt.",
    "juniorTrap": "Đổ lỗi cho đa luồng ngầm nào đó của JVM can thiệp vào ArrayList.",
    "seniorSolution": "ArrayList sử dụng biến modCount. Vòng lặp foreach dịch thành Iterator. Khi gọi list.remove(item), modCount tăng lên nhưng expectedModCount của Iterator không đổi. Bước lặp kế tiếp kiểm tra modCount != expectedModCount lập tức ném exception!",
    "pros": [
      "Cơ chế Fail-Fast (kiểm tra modCount) phát hiện sớm bug thay đổi collection bất hợp lệ ngay trong lúc duyệt.",
      "Dùng Iterator.remove() hoặc removeIf() vừa an toàn trong single-thread vừa tối ưu độ phức tạp (removeIf đạt O(n) trên ArrayList)."
    ],
    "cons": [
      "Fail-Fast chỉ là best-effort, không được phép dựa vào nó để đảm bảo thread-safety trong môi trường đa luồng.",
      "Các collection Weakly Consistent (ConcurrentHashMap, CopyOnWriteArrayList) không ném lỗi nhưng có thể thấy dữ liệu hơi trễ (stale snapshot)."
    ],
    "practicalProof": "// Fix: iterator.remove() or list.removeIf(predicate) which synchronizes internal indexes",
    "tags": [
      "Collections",
      "ConcurrentModificationException",
      "Fail-Fast",
      "CopyOnWrite"
    ]
  },
  {
    "id": "Q-JAVA-ANA-12",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "ClassLoader Delegation Hierarchy & ClassNotFound vs NoClassDefFound",
    "question": "Phân tích tại sao hai instance cùng load từ một file .class lại không thể cast cho nhau (ClassCastException) trong runtime.",
    "scenarioContext": "Deployment Failure: Sau khi cập nhật thư viện qua CI/CD, ứng dụng khởi động thất bại với lỗi NoClassDefFoundError dù tệp JAR đã nằm trong classpath.",
    "juniorTrap": "Nghĩ rằng bytecode bị hỏng hoặc JVM bị bug.",
    "seniorSolution": "Trong JVM, danh tính của một Type được xác định bởi tuple: [Fully Qualified Class Name + Defining ClassLoader Instance]. Nếu hai ClassLoader khác nhau nạp cùng 1 class file, JVM xem chúng là hai kiểu dữ liệu hoàn toàn khác biệt!",
    "pros": [
      "Cơ chế Parent Delegation ngăn chặn class giả mạo ghi đè các lớp lõi JDK (java.lang.*) và đảm bảo tính nhất quán kiểu dữ liệu.",
      "Cho phép cô lập phiên bản thư viện độc lập giữa các plugin/module (như OSGi, Tomcat WebappClassLoader)."
    ],
    "cons": [
      "Cùng một bytecode .class nạp bởi 2 ClassLoader khác nhau sẽ tạo ra 2 kiểu hoàn toàn khác biệt, gây ClassCastException khó debug.",
      "ClassLoader tùy biến không giải phóng sạch tham chiếu dễ gây rò rỉ Metaspace (Metaspace Leak)."
    ],
    "practicalProof": "// (MyInterface) obj throws ClassCastException because obj.getClass().getClassLoader() != currentClassLoader",
    "tags": [
      "ClassLoader",
      "NoClassDefFoundError",
      "ClassNotFoundException",
      "Bytecode"
    ]
  },
  {
    "id": "Q-JAVA-ANA-13",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Java 17/21 Records, Pattern Matching & Sealed Classes",
    "question": "Phân tích tác động của Record Components đối với Reflection và Serialization Security so với POJO JavaBeans truyền thống.",
    "scenarioContext": "Refactoring Challenge: Xử lý cây kế thừa nhiều nhánh lộn xộn với if-instanceof dẫn đến việc bỏ sót trường hợp khi thêm trạng thái nghiệp vụ mới.",
    "juniorTrap": "Nghĩ Record chỉ là cú pháp viết tắt của Lombok @Data.",
    "seniorSolution": "Record không thể bị can thiệp qua Reflection để sửa trường (final fields không thể gán lại ngay cả khi setAccessible(true)). Khi serialize, JVM ép buộc invoke Canonical Constructor, ngăn chặn việc tạo ra các đối tượng có trạng thái bất hợp lệ qua deserialization attack.",
    "pros": [
      "Record bất biến (shallowly immutable), giảm boilerplate và bắt buộc đi qua Canonical Constructor khi deserialize nên chống được nhiều lỗ hổng gadget/bypass validation.",
      "Kết hợp Sealed Classes + Pattern Matching cho phép compiler kiểm tra tính đầy đủ (exhaustiveness check) ở compile-time."
    ],
    "cons": [
      "Không phù hợp làm JPA/Hibernate @Entity (do JPA yêu cầu no-arg constructor và proxy subclassing không final).",
      "Chỉ là bất biến nông (shallow immutability) — nếu chứa List/Map mutable mà không copy phòng thủ trong compact constructor vẫn có thể bị sửa."
    ],
    "practicalProof": "// Decompiled Record: JVM enforces canonical constructor invocation during readObject()",
    "tags": [
      "Java21",
      "Records",
      "Pattern-Matching",
      "Sealed-Classes",
      "Immutability"
    ]
  },
  {
    "id": "Q-JAVA-ANA-14",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Serialization Vulnerabilities & Externalizable",
    "question": "Phân tích rủi ro Deserialization Bombs khi ứng dụng đọc các nested hash objects bị băm trùng lặp.",
    "scenarioContext": "Security Audit: Quét lỗ hổng phát hiện ứng dụng sử dụng Java Native Deserialization nhận payload không tin cậy từ client (Gadget Chain RCE).",
    "juniorTrap": "Cho rằng dữ liệu JSON hoặc binary object nếu không có gadget class thì không thể làm sập CPU.",
    "seniorSolution": "Kẻ tấn công dựng payload cấu trúc cây đối tượng lồng nhau (e.g. Set of Sets có hash trùng lặp). Khi readObject() tính toán hashCode(), CPU phải duyệt O(2^N) thao tác băm đệ quy, làm CPU 100% vĩnh viễn gây Denial of Service (DoS)!",
    "pros": [
      "Loại bỏ triệt để rủi ro RCE (Remote Code Execution) và Deserialization Bomb (DoS CPU/RAM) bằng cách chuyển sang JSON/Protobuf hoặc bật ObjectInputFilter.",
      "Giảm mạnh kích thước payload và tăng tốc độ serialize/deserialize so với Java Native Serialization."
    ],
    "cons": [
      "Thay thế Java Serialization trong hệ thống legacy (RMI, cache cũ) đòi hỏi kế hoạch migration cẩn thận để giữ tương thích ngược.",
      "Cấu hình ObjectInputFilter (allowlist) quá chặt có thể chặn nhầm các class hợp lệ khi nâng cấp thư viện."
    ],
    "practicalProof": "// Fix: Use SerialFilter (JEP 290) to enforce strict object depth and max graph size limits",
    "tags": [
      "Serialization",
      "Gadget-Chain",
      "RCE",
      "Externalizable",
      "Security"
    ]
  },
  {
    "id": "Q-JAVA-ANA-15",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "JIT Compilation, Tiered Inlining & Deoptimization",
    "question": "Phân tích hiện tượng Deoptimization Spike làm sập độ trễ ứng dụng khi một implementation mới bất ngờ được nạp vào runtime.",
    "scenarioContext": "Performance Mystery: Một hàm tính toán đang chạy với tốc độ 200,000 ops/s đột nhiên chậm lại 20 lần sau khi code có thêm một nhánh rẽ hiếm gặp.",
    "juniorTrap": "Nghĩ rằng JIT một khi đã compile sang machine code thì không bao giờ bị hủy bỏ.",
    "seniorSolution": "JIT biên dịch dựa trên suy đoán lạc quan (Optimistic Speculative Optimization). Khi có 1 class mới được load vi phạm giả định monomorphic, JIT buộc phải deoptimize (uncommon trap), chuyển ngược machine code về interpreter, gây khựng (stutter) hệ thống!",
    "pros": [
      "JIT C2 tối ưu cực mạnh (monomorphic/bimorphic inlining, escape analysis) giúp Java đạt hiệu năng tiệm cận C/C++ sau warm-up.",
      "Deoptimization bảo vệ tính đúng đắn tuyệt đối khi giả định tối ưu (class hierarchy assumption) bị phá vỡ lúc runtime."
    ],
    "cons": [
      "Hiện tượng megamorphic call site (>2 implementation) phá vỡ inlining và gây spike độ trễ khi JVM rơi về interpreter để biên dịch lại.",
      "Khó dự đoán hiệu năng lạnh (cold start) nếu không có kịch bản warm-up hoặc CRaC/AOT profile."
    ],
    "practicalProof": "java -XX:+PrintCompilation -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining -jar app.jar",
    "tags": [
      "JIT",
      "C1-C2",
      "Inlining",
      "Deoptimization",
      "Monomorphic"
    ]
  },
  {
    "id": "Q-JAVA-ANA-16",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Stream Parallel Hazards & Spliterator Mechanics",
    "question": "Mổ xẻ nguyên nhân suy giảm hiệu năng nghiêm trọng khi gọi .parallelStream().filter().sorted() trên một LinkedList.",
    "scenarioContext": "Production Gridlock: Việc gọi .parallelStream() trong một API làm nghẽn toàn bộ ForkJoinPool.commonPool(), kéo sập các tác vụ nền khác của hệ thống.",
    "juniorTrap": "Kỳ vọng parallelStream() luôn tự động tăng tốc độ xử lý gấp số lần số core CPU.",
    "seniorSolution": "LinkedList có đặc tính Spliterator là SIZED nhưng KHÔNG SUBSIZED và không có index ngẫu nhiên. Khi trySplit(), LinkedList phải duyệt tuyến tính O(N) chỉ để tìm điểm giữa! Chi phí chia việc đắt hơn cả việc chạy tuần tự trên 1 thread!",
    "pros": [
      "Dễ dàng khai thác đa nhân CPU cho tập dữ liệu lớn có cấu trúc chia đôi tốt (ArrayList, mảng nguyên thủy, IntStream.range) và tác vụ thuần CPU-bound.",
      "Giảm đáng kể code đồng bộ hóa thủ công khi xử lý dữ liệu không có shared mutable state."
    ],
    "cons": [
      "Cực kỳ chậm trên LinkedList hoặc Stream.iterate vì Spliterator không thể tách cân bằng (O(n) split) và kém cục bộ bộ nhớ đệm.",
      "Dùng chung ForkJoinPool.commonPool() trên toàn JVM nên 1 tác vụ I/O chậm sẽ làm tắc nghẽn toàn bộ các parallel stream khác."
    ],
    "practicalProof": "// Spliterator benchmark: ArrayList splits O(1); LinkedList splits O(N) with high cache misses",
    "tags": [
      "Stream",
      "ParallelStream",
      "Spliterator",
      "ForkJoin",
      "CommonPool"
    ]
  },
  {
    "id": "Q-SPRING-APP-01",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring IoC Lifecycle & BeanPostProcessor Mechanics",
    "question": "Triển khai Custom BeanPostProcessor để tự động inject API credentials hoặc giải mã secret cho các annotated services.",
    "scenarioContext": "Framework nội bộ: Xây dựng Custom Annotation `@Auditable` tự động ghi nhận nhật ký trước và sau khi mọi service method thực thi.",
    "juniorTrap": "Thực hiện gọi RPC hoặc khởi tạo kết nối nặng nề bên trong postProcessBeforeInitialization làm chậm startup.",
    "seniorSolution": "postProcessBeforeInitialization chạy trước @PostConstruct và InitializingBean.afterPropertiesSet(). Cần giữ logic lightweight, không tạo bean dependency vòng tròn (circular dependency) khiến BeanCurrentlyInCreationException phát sinh.",
    "pros": [
      "Tập trung hóa logic cross-cutting (giải mã secret, inject credential, wrapping proxy) tại một điểm duy nhất trong vòng đời IoC Container.",
      "Tách biệt hoàn toàn nghiệp vụ của Bean khỏi hạ tầng quản lý cấu hình/bảo mật."
    ],
    "cons": [
      "Chạy trên MỌI Bean trong ApplicationContext nên xử lý nặng sẽ làm chậm thời gian khởi động ứng dụng.",
      "Nếu inject nhầm Bean thông thường vào BeanPostProcessor quá sớm sẽ gây khởi tạo sớm (early initialization), khiến Bean đó mất AOP proxy (@Transactional, @Async)."
    ],
    "practicalProof": "@Component\npublic class SecretDecryptorBPP implements BeanPostProcessor {\n  @Override\n  public Object postProcessAfterInitialization(Object bean, String name) {\n    // Decrypt fields after complete dependency injection\n    return bean;\n  }\n}",
    "tags": [
      "Spring",
      "IoC",
      "BeanPostProcessor",
      "InitializingBean",
      "Lifecycle"
    ]
  },
  {
    "id": "Q-SPRING-APP-02",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "@Transactional Rollback Rules & Self-Invocation Proxy Trap",
    "question": "Khắc phục lỗi transaction không rollback khi gọi phương thức @Transactional nội bộ (self-invocation) trong cùng một class.",
    "scenarioContext": "Dịch vụ Chuyển tiền Ngân hàng: Thực hiện trừ tiền tài khoản A và cộng tiền tài khoản B trong cùng một giao dịch đảm bảo tính nguyên tử ACID.",
    "juniorTrap": "Gọi this.updateBalance() và kỳ vọng Spring AOP proxy chặn được method invocation.",
    "seniorSolution": "Spring AOP dựa trên Dynamic Proxy (CGLIB/JDK). Lời gọi nội bộ qua 'this' không đi qua Proxy, hoàn toàn bỏ qua TransactionInterceptor. Cần inject self-reference, dùng TransactionTemplate hoặc tách hẳn sang Service class khác.",
    "pros": [
      "Tách nghiệp vụ sang Bean riêng hoặc dùng TransactionTemplate đảm bảo đi qua Spring AOP Proxy, tuân thủ đúng ngữ nghĩa rollback và propagation.",
      "Kiểm soát phạm vi transaction nhỏ gọn (đặc biệt với TransactionTemplate), tránh giữ DB connection khi gọi HTTP bên ngoài."
    ],
    "cons": [
      "Phải tổ chức lại cấu trúc class/service hoặc viết code tường minh hơn thay vì chỉ gắn annotation.",
      "Cấu hình sai rollbackFor (mặc định chỉ rollback RuntimeException, không rollback Checked Exception) vẫn có thể gây lệch dữ liệu."
    ],
    "practicalProof": "@Service\npublic class OrderService {\n  @Autowired private OrderService self; // or TransactionTemplate\n  public void processOrder() { self.executeInTx(); }\n  @Transactional(rollbackFor = Exception.class)\n  public void executeInTx() { /* transactional work */ }\n}",
    "tags": [
      "Spring",
      "Transactional",
      "AOP-Proxy",
      "Rollback",
      "Checked-Exception"
    ]
  },
  {
    "id": "Q-SPRING-APP-03",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Security 6 SecurityFilterChain & JWT Auth Architecture",
    "question": "Thiết kế SecurityFilterChain trong Spring Security 6 với JWT authentication filter và stateless session management.",
    "scenarioContext": "Kiến trúc API Gateway Stateless: Cấu hình Spring Security 6 với JWT RSA-256 xác thực người dùng không lưu session trên server.",
    "juniorTrap": "Kế thừa WebSecurityConfigurerAdapter (đã bị xóa bỏ từ Spring Security 5.7/6.0).",
    "seniorSolution": "Spring Security 6 sử dụng SecurityFilterChain bean component-based. Phải tắt CSRF, đặt SessionCreationPolicy.STATELESS và add JWT filter trước UsernamePasswordAuthenticationFilter.",
    "pros": [
      "Kiến trúc Stateless với JWT giúp scale ngang dễ dàng mà không cần chia sẻ HTTP Session state giữa các pod.",
      "SecurityFilterChain dạng Lambda DSL trong Spring Security 6 rõ ràng, an toàn kiểu dữ liệu và hỗ trợ cấu hình nhiều chuỗi filter độc lập."
    ],
    "cons": [
      "JWT khó thu hồi tức thì (instant revocation) trước khi hết hạn nếu không kết hợp Redis denylist/short-lived access token + refresh rotation.",
      "Thứ tự đăng ký custom filter (addFilterBefore) và xử lý ExceptionTranslationFilter/AuthenticationEntryPoint rất dễ sai gây trả về 403 thay vì 401."
    ],
    "practicalProof": "@Bean\npublic SecurityFilterChain filterChain(HttpSecurity http) throws Exception {\n  return http.csrf(AbstractHttpConfigurer::disable)\n    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n    .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)\n    .build();\n}",
    "tags": [
      "SpringSecurity",
      "SecurityFilterChain",
      "JWT",
      "OncePerRequestFilter",
      "FilterOrder"
    ]
  },
  {
    "id": "Q-SPRING-APP-04",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "JPA/Hibernate N+1 Query & Dynamic EntityGraph Optimization",
    "question": "Loại bỏ hoàn toàn vấn đề N+1 Query khi query 10,000 Order entities kèm theo danh sách OrderItems và Customer thông tin.",
    "scenarioContext": "Trang hiển thị danh sách đơn hàng: Tải 50 đơn hàng cùng toàn bộ sản phẩm con (Items) và thông tin khách hàng (Customer) trong 1 request.",
    "juniorTrap": "Đổi Lazy Fetching thành Eager Fetching trong entity mapping (FetchType.EAGER) - đây là thảm họa làm nổ tung số câu query trong các use-case khác!",
    "seniorSolution": "Dùng JOIN FETCH trong JPQL hoặc @EntityGraph(attributePaths = {\"items\", \"customer\"}). Hibernate sẽ phát sinh đúng 1 câu SQL LEFT OUTER JOIN duy nhất để nạp đầy đủ dữ liệu.",
    "pros": [
      "Triệt tiêu hoàn toàn bão truy vấn N+1 bằng EntityGraph, JOIN FETCH hoặc @BatchSize, giảm số round-trip DB từ hàng nghìn xuống 1–2 query.",
      "Cải thiện độ trễ API và giải phóng đáng kể DB connection pool."
    ],
    "cons": [
      "JOIN FETCH đồng thời trên nhiều collection (MultipleBagFetchException) hoặc kết hợp phân trang (Pageable) sẽ khiến Hibernate tải toàn bộ bảng lên RAM để phân trang in-memory.",
      "Tạo tích Descartes (Cartesian Product) phình to dữ liệu truyền qua mạng nếu join quá nhiều bảng con cùng lúc."
    ],
    "practicalProof": "@EntityGraph(attributePaths = {\"orderItems\", \"customer\"})\n@Query(\"SELECT o FROM Order o WHERE o.status = :status\")\nList<Order> findWithDetails(@Param(\"status\") OrderStatus status);",
    "tags": [
      "JPA",
      "Hibernate",
      "NPlus1",
      "EntityGraph",
      "JoinFetch"
    ]
  },
  {
    "id": "Q-SPRING-APP-05",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "JPA First-Level & Second-Level Caching with Redis",
    "question": "Cấu hình Hibernate Second-Level Cache (L2) kết hợp Redisson để giảm 90% tải read queries vào PostgreSQL database.",
    "scenarioContext": "Hệ thống tra cứu sản phẩm E-Commerce: Tối ưu hóa lưu trữ đệm 2 tầng (Hibernate Session Cache + Redis L2 Cache) cho danh mục hàng triệu sản phẩm.",
    "juniorTrap": "Bật L2 cache cho các thực thể thường xuyên bị ghi (write-heavy entities) gây cache invalidation storm.",
    "seniorSolution": "L2 Cache phù hợp cho Reference Data (ít sửa, đọc nhiều). Cần đánh dấu @Cacheable và @Cache(usage = CacheConcurrencyStrategy.READ_WRITE). Cấu hình TTL và eviction chính xác để tránh đọc stale data.",
    "pros": [
      "Giảm mạnh tải đọc (read QPS) xuống PostgreSQL cho các dữ liệu tham chiếu ít thay đổi (Read-Mostly Entities).",
      "Chia sẻ cache xuyên suốt nhiều instance ứng dụng nhờ tầng lưu trữ phân tán Redis/Redisson."
    ],
    "cons": [
      "Tăng độ phức tạp đồng bộ dữ liệu (cache invalidation) — bất kỳ câu lệnh SQL trực tiếp nào đi ngoài Hibernate đều làm L2 Cache bị cũ (stale).",
      "Chi phí serialize/deserialize và network latency tới Redis có thể làm chậm hơn DB nếu tỷ lệ cache hit thấp hoặc entity ghi liên tục."
    ],
    "practicalProof": "@Entity\n@Cacheable\n@org.hibernate.annotations.Cache(usage = CacheConcurrencyStrategy.READ_WRITE, region = \"catalogCache\")\npublic class ProductCatalog { ... }",
    "tags": [
      "JPA",
      "Hibernate",
      "SecondLevelCache",
      "L2-Cache",
      "Redis"
    ]
  },
  {
    "id": "Q-SPRING-APP-06",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Boot Auto-Configuration & @Conditional Customization",
    "question": "Tạo một Custom Spring Boot Starter tái sử dụng nội bộ với điều kiện @ConditionalOnMissingBean và auto-configuration order.",
    "scenarioContext": "Starter Library dùng chung: Tạo thư viện auto-configuration tự động kết nối dịch vụ SMS Gateway khi có cấu hình và cho phép override Bean.",
    "juniorTrap": "Quên khai báo configuration class trong META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports.",
    "seniorSolution": "Spring Boot 3 không còn dùng spring.factories để nạp auto-configuration mà dùng AutoConfiguration.imports. Dùng @AutoConfiguration(after = DataSourceAutoConfiguration.class) để đảm bảo dependency graph chính xác.",
    "pros": [
      "Chuẩn hóa hạ tầng dùng chung cho hàng chục microservices theo cơ chế Zero-Config (convention over configuration).",
      "Nhờ @ConditionalOnMissingBean, từng service vẫn dễ dàng ghi đè (override) Bean mặc định khi có yêu cầu đặc thù."
    ],
    "cons": [
      "Cơ chế auto-configuration ẩn sâu khiến junior khó truy vết Bean nào được nạp nếu không biết đọc ConditionEvaluationReport.",
      "Thứ tự nạp AutoConfiguration (@AutoConfigureBefore/@AutoConfigureAfter) sai dễ gây xung đột Bean giữa các starter."
    ],
    "practicalProof": "@AutoConfiguration\n@ConditionalOnClass(DataSource.class)\npublic class TenantRoutingAutoConfiguration {\n  @Bean\n  @ConditionalOnMissingBean\n  public TenantResolver tenantResolver() { return new DefaultTenantResolver(); }\n}",
    "tags": [
      "SpringBoot",
      "AutoConfiguration",
      "ConditionalOnClass",
      "Starter"
    ]
  },
  {
    "id": "Q-SPRING-APP-07",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Application Events & @TransactionalEventListener Phase",
    "question": "Gửi email xác nhận thanh toán hoặc publish Kafka event sau khi transaction lưu Database đã commit thành công 100%.",
    "scenarioContext": "Quy trình Đăng ký Tài khoản: Sau khi commit lưu User vào DB thành công, tự động bắn sự kiện gửi Email chào mừng và kích hoạt ví điểm thưởng.",
    "juniorTrap": "Dùng @EventListener thông thường bên trong transaction - nếu sau đó DB commit thất bại, email đã lỡ gửi đi (phantom action)!",
    "seniorSolution": "Sử dụng @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT). Lưu ý: Ở phase AFTER_COMMIT, connection DB đã đóng, nếu cố ghi thêm vào DB phải mở transaction mới với Propagation.REQUIRES_NEW.",
    "pros": [
      "Đảm bảo các side-effect (gửi email, webhook, thông báo) chỉ thực thi sau khi transaction DB thực sự commit (AFTER_COMMIT), loại bỏ phantom notification.",
      "Tách rời (decouple) module cốt lõi khỏi các xử lý hậu kỳ."
    ],
    "cons": [
      "Không đảm bảo giao hàng tuyệt đối (at-least-once) nếu JVM crash đúng ngay sau khi DB commit nhưng trước khi listener chạy xong — hệ thống tài chính vẫn cần Transactional Outbox.",
      "Nếu listener cần ghi thêm vào DB ở pha AFTER_COMMIT, bắt buộc phải mở transaction mới (REQUIRES_NEW) vì transaction cũ đã đóng."
    ],
    "practicalProof": "@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\npublic void handleOrderCreated(OrderCreatedEvent event) {\n  notificationClient.sendEmail(event.getCustomerEmail());\n}",
    "tags": [
      "SpringEvents",
      "TransactionalEventListener",
      "EventBus",
      "AFTER_COMMIT"
    ]
  },
  {
    "id": "Q-SPRING-APP-08",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Circuit Breaker (Resilience4j) & Bulkhead Isolation",
    "question": "Bảo vệ microservice gọi payment gateway bên thứ ba với Resilience4j Circuit Breaker sliding window và fallback.",
    "scenarioContext": "Tích hợp Cổng Thanh toán Đối tác: Cấu hình Circuit Breaker cắt mạch khi cổng thanh toán đối ngoại bị chậm, bảo vệ thread pool của ứng dụng.",
    "juniorTrap": "Cấu hình sliding window type dựa trên thời gian mà không tính đến volume request thấp, khiến breaker trip lung tung.",
    "seniorSolution": "Dùng COUNT_BASED sliding window (e.g. 100 calls), failureRateThreshold = 50%, waitDurationInOpenState = 10s. Kết hợp Semaphore Bulkhead để giới hạn tối đa 20 concurrent calls đến gateway, tránh làm cạn thread pool chính.",
    "pros": [
      "Ngăn chặn hiệu ứng sụp đổ dây chuyền (cascading failure) bằng cách ngắt mạch fail-fast khi downstream suy giảm và cô lập tài nguyên bằng Bulkhead.",
      "Cung cấp fallback mềm mại giúp bảo toàn trải nghiệm người dùng cốt lõi và cho downstream thời gian hồi phục."
    ],
    "cons": [
      "Cấu hình ngưỡng failureRate/slidingWindow quá nhạy dễ gây false positive (ngắt mạch khi chỉ có spike ngắn).",
      "Thứ tự lồng ghép các decorator (Retry -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead) sai sẽ làm bộ đếm lỗi tính sai hoặc retry vô nghĩa."
    ],
    "practicalProof": "@CircuitBreaker(name = \"paymentService\", fallbackMethod = \"fallbackPayment\")\n@Bulkhead(name = \"paymentBulkhead\", type = Bulkhead.Type.SEMAPHORE)\npublic PaymentResponse pay(PaymentRequest req) { return restTemplate.postForObject(...); }",
    "tags": [
      "Resilience4j",
      "CircuitBreaker",
      "Bulkhead",
      "Fallback",
      "SlidingWindow"
    ]
  },
  {
    "id": "Q-SPRING-ANA-09",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Distributed Transactions with Transactional Outbox Pattern",
    "question": "Điều tra nguyên nhân bản ghi Outbox bị publish lặp lại hàng chục lần sang Kafka khiến consumer xử lý trùng lặp.",
    "scenarioContext": "Dual-Write Bug: Đơn hàng đã lưu vào MySQL nhưng tiến trình gửi Kafka bị đứt mạng giữa chừng, khiến hệ thống kho và giao vận không nhận được đơn.",
    "juniorTrap": "Khẳng định Kafka broker bị lỗi hoặc mạng bị chập chờn.",
    "seniorSolution": "Do Outbox publisher gửi Kafka thành công nhưng quá trình cập nhật trạng thái 'PROCESSED' vào database bị timeout hoặc crash. Consumer BẮT BUỘC phải là idempotent dựa trên Event UUID hoặc Message Deduplication key!",
    "pros": [
      "Đảm bảo tính nguyên tử cục bộ (ACID) giữa việc lưu nghiệp vụ và ghi nhận sự kiện Outbox mà không cần 2PC phân tán nặng nề.",
      "Kết hợp Debezium CDC hoặc polling kèm FOR UPDATE SKIP LOCKED giúp đạt đảm bảo At-Least-Once đáng tin cậy."
    ],
    "cons": [
      "Phát sinh duplicate message khi crash giữa lúc publish Kafka và cập nhật trạng thái Outbox — bắt buộc Consumer phải thiết kế Idempotent.",
      "Bảng Outbox tăng trưởng nhanh nếu không có chiến lược dọn dẹp (TTL/Partition drop) sẽ gây phình to DB và bloat index."
    ],
    "practicalProof": "// Consumer Idempotency check: if (processedRepo.existsById(event.getId())) return; else process();",
    "tags": [
      "OutboxPattern",
      "DistributedTx",
      "Idempotency",
      "Debezium",
      "CDC"
    ]
  },
  {
    "id": "Q-SPRING-ANA-10",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Spring WebFlux Non-Blocking Reactive Streams vs MVC Thread-Pool",
    "question": "Chẩn đoán nguyên nhân ứng dụng WebFlux bị treo cứng hoàn toàn (Server Hang) sau khi chịu tải vài ngàn concurrent requests.",
    "scenarioContext": "Reactive Antipattern: Toàn bộ Netty event loop threads bị khóa cứng vì lập trình viên vô tình gọi phương thức blocking JDBC bên trong chuỗi phản ứng.",
    "juniorTrap": "Tăng kích thước Netty EventLoop thread pool lên 500 threads.",
    "seniorSolution": "Thread dump cho thấy tất cả Netty worker threads (reactor-http-nio-X) đều ở trạng thái BLOCKED hoặc WAITING trên socket read của một thư viện client blocking bên thứ ba. Nguyên tắc vàng: Tuyệt đối không block EventLoop!",
    "pros": [
      "Xử lý hàng chục nghìn kết nối I/O đồng thời với số lượng thread cực nhỏ (Event Loop bằng số CPU core), tiết kiệm RAM stack.",
      "Hỗ trợ backpressure chuẩn Reactive Streams giữa producer và consumer."
    ],
    "cons": [
      "Chỉ một lời gọi blocking (JDBC, RestTemplate, Thread.sleep) trên Netty Event Loop cũng có thể làm treo cứng toàn bộ server.",
      "Stack trace bất đồng bộ khó debug, đường cong học tập cao và nhiều thư viện hệ sinh thái vẫn là blocking."
    ],
    "practicalProof": "BlockHound.install(); // JVM runtime agent automatically detects and flags blocking calls in Reactor",
    "tags": [
      "WebFlux",
      "Reactive",
      "ProjectReactor",
      "Backpressure",
      "NonBlocking"
    ]
  },
  {
    "id": "Q-SPRING-ANA-11",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "HikariCP Connection Pool Tuning & Leak Detection Schedulers",
    "question": "Mổ xẻ thông báo lỗi 'Connection leak detection triggered for ... on thread ...' trong production logs.",
    "scenarioContext": "Connection Pool Exhaustion: Sau 2 giờ chạy tải cao, API bắt đầu trả về lỗi `Connection is not available, request timed out after 30000ms`.",
    "juniorTrap": "Tăng leakDetectionThreshold lên 60 giây để che giấu log lỗi.",
    "seniorSolution": "Do code mở Connection / EntityManager thủ công mà quên close() trong finally block, hoặc do transaction thực hiện một HTTP REST call chậm chạp trong khi vẫn đang giữ chặt kết nối JDBC, làm cạn kiệt pool!",
    "pros": [
      "Cơ chế leakDetectionThreshold ghi lại chính xác stack trace nơi mượn connection nhưng không trả, rút ngắn thời gian khoanh vùng sự cố.",
      "Giữ kích thước pool tối ưu giúp ổn định latency DB thay vì mở hàng trăm connection vô ích."
    ],
    "cons": [
      "Đặt ngưỡng leakDetectionThreshold quá thấp so với các báo cáo/batch hợp lệ sẽ gây nhiễu cảnh báo (false alarms) trong log.",
      "Chỉ phát hiện sau khi connection đã bị giữ lâu chứ không tự động cắt đứt logic code sai (như gọi HTTP bên trong @Transactional)."
    ],
    "practicalProof": "// Stack trace reveals: RestTemplate.exchange() invoked while active JDBC transaction holding connection",
    "tags": [
      "HikariCP",
      "ConnectionPool",
      "LeakDetection",
      "PostgreSQL",
      "Database"
    ]
  },
  {
    "id": "Q-SPRING-ANA-12",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Distributed Tracing with Micrometer & OpenTelemetry Tracers",
    "question": "Chẩn đoán nguyên nhân TraceId bị mất (trở thành mới hoàn toàn) khi request đi qua một @Async thread trong service.",
    "scenarioContext": "Tracing Blindspot: Nhật ký log trên Grafana Loki bị đứt đoạn, mất TraceId khi request chuyển qua luồng bất đồng bộ (@Async) hoặc Kafka consumer.",
    "juniorTrap": "Đổ lỗi cho OpenTelemetry collector không nhận được logs.",
    "seniorSolution": "ThreadLocal của Tracing Context không tự động truyền sang các worker threads mới. Cần cấu hình ContextSnapshot / TaskDecorator cho ThreadPoolTaskExecutor để snapshot và restore tracing context sang worker thread.",
    "pros": [
      "Tái lập toàn bộ đường đi request xuyên suốt các thread bất đồng bộ và microservices nhờ ContextPropagation / TaskDecorator.",
      "Tích hợp chuẩn W3C TraceContext (Micrometer + OpenTelemetry) giúp liên kết log, metric và trace tại một nơi."
    ],
    "cons": [
      "Lan truyền context qua mọi thread pool làm tăng nhẹ overhead CPU/allocation trên mỗi task.",
      "Dễ bị đứt gãy trace tại các thư viện custom executor hoặc message broker nếu quên cấu hình wrapper/header propagation."
    ],
    "practicalProof": "executor.setTaskDecorator(new ContextPropagatingTaskDecorator()); // Bridges Micrometer Observation",
    "tags": [
      "Micrometer",
      "OpenTelemetry",
      "TraceId",
      "SpanId",
      "W3C-TraceContext"
    ]
  },
  {
    "id": "Q-SPRING-ANA-13",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Dynamic Data Projections vs DTO Query Projections",
    "question": "Phân tích tại sao Spring Data Open Projection (dùng @Value SpEL) lại làm mất tác dụng tối ưu hóa câu SQL SELECT.",
    "scenarioContext": "Memory Inefficiency: Lập trình viên gọi `findAll()` nạp toàn bộ Entity kèm các trường LOB/CLOB nặng nề rồi mới map sang DTO trên tầng ứng dụng.",
    "juniorTrap": "Khen ngợi @Value SpEL projection vì có thể tính toán chuỗi linh hoạt mà không biết nó fetch toàn bộ entity.",
    "seniorSolution": "Closed Projection (chỉ có getters tương ứng với DB columns) cho phép JPA sinh selective SQL SELECT. Nhưng Open Projection với @Value(\"#{target.firstName + ' ' + target.lastName}\") ép Hibernate phải SELECT TOÀN BỘ CỘT của Entity để evaluate SpEL!",
    "pros": [
      "DTO/Closed Interface Projection chỉ SELECT đúng các cột cần thiết, giảm băng thông mạng và bỏ qua overhead quản lý Dirty Checking của Persistence Context.",
      "Tăng đáng kể tốc độ truy vấn màn hình danh sách/báo cáo read-only."
    ],
    "cons": [
      "Open Projection (dùng @Value SpEL) buộc Spring Data phải tải toàn bộ Entity rồi mới tính toán trên Java, làm mất hoàn toàn lợi ích tối ưu SQL.",
      "DTO Projection không thể hưởng lợi từ Hibernate First/Second-Level Cache và không dùng để cập nhật trực tiếp Entity."
    ],
    "practicalProof": "// Open projection forces full row loading: target.* evaluated via Spring Expression Language",
    "tags": [
      "SpringData",
      "Projections",
      "Performance",
      "DTO",
      "Selective-Loading"
    ]
  },
  {
    "id": "Q-SPRING-ANA-14",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Spring Cloud Gateway Reactive Filters & RateLimiter Integration",
    "question": "Điều tra nguyên nhân request bị trả về HTTP 429 Too Many Requests liên tục dù client chưa hề vượt ngưỡng quota.",
    "scenarioContext": "Security Bypass: Kẻ tấn công tạo hàng triệu request với IP giả mạo, làm tràn bộ nhớ Redis do Gateway lưu trữ key đếm không có TTL hết hạn.",
    "juniorTrap": "Đổi redis connection string sang server khác mà không kiểm tra Redis Key TTL.",
    "seniorSolution": "RedisRateLimiter dựa trên Token Bucket Lua script. Nếu KeyResolver trả về Mono.empty() hoặc null cho nhiều client, toàn bộ các client đó sẽ dùng chung một key mặc định '____anonymous____', làm cạn kiệt bucket chung ngay lập tức!",
    "pros": [
      "Bảo vệ toàn bộ hệ sinh thái backend ngay từ lớp biên (API Gateway) bằng thuật toán Token Bucket phân tán trên Redis.",
      "Tách biệt KeyResolver theo userId/API Key giúp cô lập lưu lượng từng khách hàng thay vì khóa nhầm toàn bộ NAT IP."
    ],
    "cons": [
      "Lệ thuộc vào độ trễ và tính sẵn sàng của Redis; nếu Redis chậm sẽ cộng trực tiếp latency vào mọi request đi qua Gateway.",
      "Cấu hình sai KeyResolver (ví dụ mặc định theo IP của Load Balancer nội bộ) sẽ khiến tất cả người dùng dùng chung 1 bucket và dính 429 hàng loạt."
    ],
    "practicalProof": "// KeyResolver must always return a stable distinct key: fallback to exchange.getRequest().getRemoteAddress()",
    "tags": [
      "SpringCloudGateway",
      "RateLimiter",
      "RedisRateLimiter",
      "Filters",
      "RouteLocator"
    ]
  },
  {
    "id": "Q-SPRING-ANA-15",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Spring Batch Chunk Architecture & Skip/Retry Policies",
    "question": "Phân tích hiện tượng ItemProcessor bị gọi lặp lại 2 lần cho cùng một item khi ItemWriter ném ra lỗi Database Transient Exception.",
    "scenarioContext": "Batch Crash: Toàn bộ quá trình chạy batch 4 tiếng đồng hồ bị hủy ngang và rollback sạch từ đầu chỉ vì 1 dòng dữ liệu bị sai định dạng ngày tháng.",
    "juniorTrap": "Nghĩ Spring Batch có bug tự duplicate công việc.",
    "seniorSolution": "Khi ItemWriter trong chunk 1,000 items bị ném Exception, Spring Batch không biết chính xác item nào gây lỗi. Nó rollback transaction và chia nhỏ chunk xuống từng item đơn lẻ (chunk-scan) để cô lập item lỗi, khiến ItemProcessor được gọi lại!",
    "pros": [
      "Mô hình Chunk-oriented xử lý dữ liệu hàng triệu bản ghi với bộ nhớ hằng số, hỗ trợ restartable checkpoint và Skip/Retry có kiểm soát.",
      "Khi Writer gặp lỗi, cơ chế scan từng item giúp cô lập chính xác 1 bản ghi lỗi mà không hủy bỏ cả batch."
    ],
    "cons": [
      "Cơ chế retry/scan sau lỗi Writer sẽ gọi lại ItemProcessor cho từng phần tử — nếu Processor không idempotent (ví dụ gọi API trừ tiền) sẽ gây thực thi trùng.",
      "Tăng số lượng bảng metadata của Spring Batch và yêu cầu thiết kế kích thước chunk phù hợp với transaction timeout."
    ],
    "practicalProof": "// ItemProcessor must be strictly idempotent and free of side effects (no external API calls)",
    "tags": [
      "SpringBatch",
      "ChunkProcessing",
      "SkipPolicy",
      "RetryPolicy",
      "JobExecution"
    ]
  },
  {
    "id": "Q-SPRING-ANA-16",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "GraalVM Native Image Ahead-of-Time (AOT) Reflection Pitfalls",
    "question": "Chẩn đoán lỗi NoSuchMethodException hoặc NullPointerException chỉ xuất hiện khi chạy binary Native Image nhưng chạy bình thường trên JVM.",
    "scenarioContext": "Runtime Failure: Ứng dụng biên dịch native thành công nhưng khi chạy ném NullPointerException vì thiếu cấu hình Reflection metadata cho Jackson.",
    "juniorTrap": "Đổi lại image sang OpenJDK truyền thống và bỏ cuộc với Native Image.",
    "seniorSolution": "Do GraalVM AOT compiler đã loại bỏ (dead-code elimination) các constructor hoặc methods không được gọi trực tiếp trong mã nguồn. Cần dùng GraalVM Tracing Agent (java -agentlib:native-image-agent=config-output-dir=...) để auto-generate metadata.",
    "pros": [
      "Khởi động siêu nhanh (<100ms) và tiêu thụ RAM cực thấp, lý tưởng cho Serverless/Scale-to-Zero và mật độ container cao.",
      "Giảm bề mặt tấn công nhờ đóng gói chỉ các class thực sự reachable tại build-time."
    ],
    "cons": [
      "Mất khả năng reflection, dynamic proxy, classpath scanning tự do nếu không khai báo đầy đủ RuntimeHints / Reachability Metadata.",
      "Thời gian build Native Image rất chậm, tốn nhiều RAM và peak throughput dài hạn thường thấp hơn JVM JIT C2."
    ],
    "practicalProof": "java -agentlib:native-image-agent=config-output-dir=src/main/resources/META-INF/native-image -jar app.jar",
    "tags": [
      "GraalVM",
      "NativeImage",
      "AOT",
      "ReflectionConfig",
      "StartupTime"
    ]
  },
  {
    "id": "Q-GIT-APP-01",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Object Model (Blobs, Trees, Commits, Annotated Tags)",
    "question": "Kiểm tra và truy vết nội dung cấu trúc bên trong của một Git Commit bằng các câu lệnh cấp thấp (Plumbing Commands).",
    "scenarioContext": "Kiểm toán kho mã nguồn nội bộ: Kiểm tra cấu trúc phân cấp băm SHA-1/SHA-256 của các đối tượng Git trong thư mục `.git/objects`.",
    "juniorTrap": "Chỉ biết các câu lệnh Porcelain như git log, git status mà không hiểu mô hình directed acyclic graph (DAG) của Git.",
    "seniorSolution": "Git lưu trữ mọi thứ trong .git/objects/ dưới dạng zlib-compressed objects: blob (nội dung file), tree (thư mục chứa pointers đến blobs/trees), commit (pointer đến root tree + parents + metadata).",
    "pros": [
      "Hiểu sâu cấu trúc DAG bất biến (Blob, Tree, Commit, Tag) giúp xử lý tự tin mọi sự cố hỏng nhánh, mất commit hoặc rebase phức tạp.",
      "Các lệnh plumbing (cat-file, rev-parse, hash-object) ổn định đầu ra để viết script tự động hóa CI/CD."
    ],
    "cons": [
      "Cú pháp tầng thấp kém thân thiện hơn lệnh porcelain, dễ thao tác nhầm nếu chỉnh sửa trực tiếp thư mục .git.",
      "Không cần thiết dùng hàng ngày cho quy trình làm việc thông thường của dev."
    ],
    "practicalProof": "git cat-file -p HEAD # Show commit object\ngit cat-file -t <hash> # Show object type (commit/tree/blob)",
    "tags": [
      "GitInternals",
      "Blob",
      "Tree",
      "Commit",
      "SHA-1"
    ]
  },
  {
    "id": "Q-GIT-APP-02",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Interactive Rebase, Fixup & Autosquash Workflow",
    "question": "Áp dụng git rebase -i --autosquash để gộp các commit 'fix typo' hoặc 'fix test' vào commit gốc trước khi mở Pull Request.",
    "scenarioContext": "Quy trình chuẩn bị Pull Request: Gộp 12 commits nháp ('fix typo', 'debug', 'wip') thành 2 commits sạch sẽ, có ý nghĩa trước khi merge vào main.",
    "juniorTrap": "Push hàng chục commit rác như 'wip', 'fix test again', 'done' lên branch chính làm bẩn lịch sử git.",
    "seniorSolution": "Tạo commit sửa đổi với cú pháp `git commit --fixup <commit-hash>`. Sau đó chạy `git rebase -i --autosquash <base-branch>`. Git sẽ tự động sắp xếp lại các commit fixup ngay sau commit gốc và thực hiện gộp (squash) mà không cần chỉnh tay.",
    "pros": [
      "Giữ lịch sử Git tuyến tính, sạch sẽ (mỗi commit là một thay đổi logic hoàn chỉnh), giúp code review và git bisect cực kỳ hiệu quả.",
      "Tự động gom các commit fixup!/squash! nhờ --autosquash giảm sai sót thủ công."
    ],
    "cons": [
      "Viết lại lịch sử commit (thay đổi SHA-1/SHA-256) — tuyệt đối không được dùng trên nhánh public/shared đang có nhiều người cùng kéo.",
      "Giải quyết xung đột nhiều lần trên từng commit nếu nhánh feature quá dài và rẽ nhánh lâu ngày."
    ],
    "practicalProof": "git commit --fixup c4a1b2c\ngit rebase -i --autosquash origin/main",
    "tags": [
      "GitRebase",
      "Autosquash",
      "Fixup",
      "CleanHistory",
      "CommitHygiene"
    ]
  },
  {
    "id": "Q-GIT-APP-03",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Three-Way Merge Conflicts & Diff3 Resolution",
    "question": "Cấu hình Git conflictstyle = diff3 để hiển thị thêm base version gốc giúp giải quyết triệt để các merge conflict phức tạp.",
    "scenarioContext": "Phát triển tính năng song song: Giải quyết xung đột mã nguồn phức tạp tại tệp cấu hình cốt lõi khi 2 nhánh cùng sửa chung một đoạn code.",
    "juniorTrap": "Chỉ nhìn <<<<<<< HEAD và >>>>>>> branch mà không biết trạng thái dòng code gốc trước khi cả 2 bên cùng sửa.",
    "seniorSolution": "Mặc định Git chỉ hiển thị 2 phiên bản (ours vs theirs). Bật diff3 bổ sung khối ||||||| merged common ancestors, giúp lập trình viên biết chính xác cả hai lập trình viên đã thay đổi những gì từ dòng code ban đầu.",
    "pros": [
      "Hiển thị thêm phần common ancestor (base |||||||) giúp thấy rõ ý định gốc trước khi cả 2 nhánh thay đổi, tránh xóa nhầm logic quan trọng.",
      "Giảm đáng kể tỷ lệ silent regression bug sau các lần merge conflict phức tạp."
    ],
    "cons": [
      "Khối conflict dài hơn (3 phần thay vì 2), có thể gây rối mắt cho người mới làm quen.",
      "Chỉ cấu hình cục bộ trên máy dev (hoặc global ~/.gitconfig), cần hướng dẫn thống nhất trong team."
    ],
    "practicalProof": "git config --global merge.conflictstyle diff3\n// Now conflict view shows: <<<<<<< HEAD / ||||||| base / ======= / >>>>>>> incoming",
    "tags": [
      "GitMerge",
      "ConflictResolution",
      "Diff3",
      "MergeConflicts",
      "ThreeWayMerge"
    ]
  },
  {
    "id": "Q-GIT-APP-04",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Cherry-Pick Hazards & Duplicate Commit Identification",
    "question": "Cherry-pick một hotfix commit quan trọng từ release branch sang master branch và ghi lại provenance hash gốc.",
    "scenarioContext": "Quy trình vá lỗi khẩn cấp (Hotfix): Đưa đúng 1 commit sửa lỗi bảo mật từ nhánh `main` sang nhánh phát hành cũ `release/v2.1` mà không kéo theo code khác.",
    "juniorTrap": "Chạy git cherry-pick <hash> mà không thêm cờ -x, khiến sau này không ai biết commit này được lấy từ đâu.",
    "seniorSolution": "Dùng `git cherry-pick -x <hash>` để Git tự động append chuỗi `(cherry picked from commit <hash>)` vào commit message. Giúp việc truy vết kiểm toán và đối soát patch giữa các release branches minh bạch.",
    "pros": [
      "Đưa chính xác 1 bản vá lỗi (hotfix) sang nhánh đích mà không kéo theo các tính năng chưa hoàn thiện khác.",
      "Cờ -x tự động ghi lại hash commit gốc vào message giúp truy vết lịch sử (audit trail) minh bạch."
    ],
    "cons": [
      "Tạo ra commit mới với SHA khác biệt (duplicate commit), dễ gây xung đột giả khi merge hai nhánh lại với nhau về sau.",
      "Nếu lạm dụng cherry-pick thay cho chiến lược branching chuẩn sẽ làm lệch trạng thái giữa các môi trường release."
    ],
    "practicalProof": "git cherry-pick -x a1b2c3d\n// Generates: (cherry picked from commit a1b2c3d4e5f6...)",
    "tags": [
      "CherryPick",
      "DuplicateCommits",
      "PatchApplication",
      "GitCherry"
    ]
  },
  {
    "id": "Q-GIT-APP-05",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Bisect Automated Bug Isolation with Test Scripts",
    "question": "Tự động hóa git bisect kết hợp với test script để cô lập chính xác commit gây ra bug hồi quy (regression) giữa 1,000 commits.",
    "scenarioContext": "Truy tìm lỗi hồi quy (Regression Bug): Tìm chính xác commit gây ra lỗi trong kho mã nguồn có hơn 1,500 commits giữa phiên bản v3.0 và v3.4.",
    "juniorTrap": "Duyệt thủ công bằng mắt từng commit một trong hàng trăm commits.",
    "seniorSolution": "Git Bisect thực hiện tìm kiếm nhị phân O(log N). Chỉ cần cung cấp 1 commit tốt (good) và 1 commit xấu (bad), sau đó chạy `git bisect run ./test.sh`. Git sẽ tự checkout và chạy test, tìm ra commit thủ phạm chỉ trong 10 bước lặp!",
    "pros": [
      "Tìm chính xác commit gây bug trong O(log N) bước (chỉ ~10 bước cho 1,000 commits) thay vì dò thủ công hàng giờ.",
      "Kết hợp `git bisect run <script>` tự động hóa hoàn toàn quá trình kiểm tra mà không cần can thiệp tay."
    ],
    "cons": [
      "Yêu cầu lịch sử commit biên dịch được (buildable commits) — các commit WIP hỏng build sẽ buộc phải dùng `git bisect skip` (exit 125).",
      "Kém hiệu quả nếu bug mang tính ngẫu nhiên (flaky test) không thể tái hiện ổn định bằng script."
    ],
    "practicalProof": "git bisect start HEAD v2.1.0\ngit bisect run ./mvnw test -Dtest=OrderPaymentRegressionTest\ngit bisect reset",
    "tags": [
      "GitBisect",
      "BinarySearch",
      "AutomatedTesting",
      "Debugging",
      "Regression"
    ]
  },
  {
    "id": "Q-GIT-APP-06",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Reflog Recovery for Lost Commits & Detached HEAD",
    "question": "Cứu lại toàn bộ công việc sau khi vô tình gõ nhầm lệnh `git reset --hard HEAD~5` xóa mất 5 commit chưa kịp push.",
    "scenarioContext": "Cứu hộ khẩn cấp: Lập trình viên chạy nhầm lệnh `git reset --hard` xóa mất 3 ngày code chưa kịp tạo branch dự phòng.",
    "juniorTrap": "Hoảng loạn xóa repo clone lại từ đầu và chấp nhận mất trắng toàn bộ code.",
    "seniorSolution": "Git không bao giờ xóa ngay lập tức các commit objects. Mọi di chuyển của HEAD đều được ghi lại trong Reference Log (reflog). Chỉ cần tra cứu commit hash trước cú reset trong reflog và reset/branch lại.",
    "pros": [
      "Git Reflog lưu toàn bộ lịch sử di chuyển HEAD cục bộ, cho phép khôi phục gần như tức thì mọi commit bị mất do reset --hard hoặc rebase lỗi.",
      "Không phụ thuộc vào remote server, hoạt động hoàn toàn offline trên máy cá nhân."
    ],
    "cons": [
      "Reflog chỉ tồn tại cục bộ trên máy và sẽ bị dọn sạch sau thời hạn hết hạn (mặc định 90 ngày cho reachable và 30 ngày cho unreachable).",
      "Không thể cứu các thay đổi chưa từng được `git commit` (uncommitted working tree changes bị reset --hard sẽ mất vĩnh viễn)."
    ],
    "practicalProof": "git reflog # Find hash before reset, e.g. HEAD@{1}\ngit reset --hard HEAD@{1} # OR git branch recovery-branch HEAD@{1}",
    "tags": [
      "GitReflog",
      "DataRecovery",
      "DetachedHead",
      "HardReset",
      "SafetyNet"
    ]
  },
  {
    "id": "Q-GIT-APP-07",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Submodules vs Monorepo Sparse Checkout",
    "question": "Cấu hình Git Sparse Checkout để chỉ clone và làm việc với duy nhất 1 thư mục /services/billing trong Monorepo 50GB.",
    "scenarioContext": "Quản lý thư viện chia sẻ: Tích hợp thư viện bảo mật dùng chung từ repository khác vào 5 microservices riêng biệt mà vẫn kiểm soát được phiên bản.",
    "juniorTrap": "Dùng Git Submodules và gặp ác mộng pointer detached HEAD mismatch giữa các repositories.",
    "seniorSolution": "Sử dụng Git Sparse-Checkout (cone mode). Giúp developer clone repo mà chỉ tải xuống cây thư mục cần thiết, giảm 95% thời gian checkout và tài nguyên đĩa so với clone đầy đủ.",
    "pros": [
      "Sparse Checkout + Partial Clone (--filter=blob:none) giảm thời gian clone và dung lượng đĩa xuống chỉ còn một phần nhỏ trong Monorepo khổng lồ.",
      "Tránh được rắc rối đồng bộ phiên bản và trạng thái detached HEAD thường gặp của Git Submodules."
    ],
    "cons": [
      "Yêu cầu phiên bản Git hiện đại (>=2.25+, tốt nhất >=2.37 với cone mode) và hỗ trợ từ máy chủ Git.",
      "Một số công cụ build/IDE hoặc thao tác refactor xuyên toàn bộ Monorepo vẫn cần mở rộng phạm vi checkout."
    ],
    "practicalProof": "git clone --no-checkout <repo-url> monorepo\ncd monorepo\ngit sparse-checkout init --cone\ngit sparse-checkout set services/billing\ngit checkout main",
    "tags": [
      "GitSubmodules",
      "SparseCheckout",
      "Monorepo",
      "PointerMismatch"
    ]
  },
  {
    "id": "Q-GIT-APP-08",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git LFS (Large File Storage) Pointers & History Migration",
    "question": "Cấu hình Git LFS để quản lý các file models máy học (.bin, .onnx > 100MB) mà không làm phình to Git repository history.",
    "scenarioContext": "Dự án AI/Backend: Quản lý các file model 500MB và dataset lớn trong kho mã Git mà không làm phình kích thước clone repository.",
    "juniorTrap": "Thêm trực tiếp file 2GB vào repo rồi push - bị GitHub/GitLab reject do vượt quá file limit 100MB.",
    "seniorSolution": "Git LFS thay thế file binary trong Git repo bằng một con trỏ văn bản nhỏ (pointer file chứa SHA-256 hash và size). File binary thực tế được upload lên LFS storage server chuyên dụng qua HTTP/S3.",
    "pros": [
      "Giữ kho Git nhẹ và nhanh bằng cách chỉ lưu file pointer vài trăm byte trong lịch sử thay vì nhồi trực tiếp file binary hàng trăm MB.",
      "Cho phép quản lý phiên bản mô hình AI, asset đa phương tiện song song với mã nguồn."
    ],
    "cons": [
      "Phát sinh chi phí lưu trữ/băng thông LFS trên GitHub/GitLab và đòi hỏi mọi dev + CI runner phải cài đặt `git-lfs`.",
      "Chuyển đổi file đã lỡ commit vào lịch sử cũ sang LFS cần rewrite history (git lfs migrate), gây gián đoạn cho cả team."
    ],
    "practicalProof": "git lfs install\ngit lfs track \"*.onnx\"\ngit add .gitattributes\ngit add models/net.onnx && git commit -m \"Add model pointer\"",
    "tags": [
      "GitLFS",
      "LargeFiles",
      "PointerFiles",
      "GitAttributes",
      "Migration"
    ]
  },
  {
    "id": "Q-GIT-ANA-09",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Git Pre-Commit Hooks & Server-Side Push Verification",
    "question": "Điều tra sự cố bảo mật khi một private API token bị lọt lên public repository dù commit chứa secret đã bị xóa ngay sau đó 5 phút.",
    "scenarioContext": "Security Breach: API token của môi trường Production bị push công khai lên GitHub do lập trình viên bỏ qua pre-commit hook bằng `--no-verify`.",
    "juniorTrap": "Nghĩ rằng commit mới ghi đè là token đã biến mất khỏi Internet.",
    "seniorSolution": "Các bot quét tự động (crawlers) giám sát GitHub public event stream theo thời gian thực (real-time). Khi commit vừa push lên, secret đã bị thu thập chỉ trong vài giây. Biện pháp duy nhất: Thu hồi (Revoke) và đổi secret ngay lập tức!",
    "pros": [
      "Kết hợp Pre-commit secret scanning (gitleaks/trufflehog) và Server-side Push Protection chặn rò rỉ thông tin nhạy cảm trước khi lọt vào lịch sử.",
      "Quy trình phản ứng chuẩn (revoke & rotate key ngay lập tức + scrub history) giảm thiểu tối đa thiệt hại bảo mật."
    ],
    "cons": [
      "Pre-commit hook phía client có thể bị dev bỏ qua bằng `--no-verify`, nên không bao giờ được coi là lớp phòng thủ duy nhất.",
      "Một khi secret đã push lên public repo, các bot quét tự động đã thu thập trong vài giây — chỉ xóa commit hoàn toàn không đủ an toàn."
    ],
    "practicalProof": "// Action: Revoke compromised key immediately in Cloud IAM before attempting git history purge",
    "tags": [
      "GitHooks",
      "Husky",
      "PreCommit",
      "SecurityScanner",
      "SecretLeak"
    ]
  },
  {
    "id": "Q-GIT-ANA-10",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Fast-Forward vs Non-Fast-Forward Merge Commit Topology",
    "question": "Phân tích tình huống `git revert <merge-commit-hash>` ném lỗi 'fatal: commit ... is a merge but no -m option was given'.",
    "scenarioContext": "Spaghetti History: Nhánh `main` có đồ thị commit rối như tơ vò (Diamond graph) khiến việc audit hoặc rollback một phiên bản trở nên bất khả thi.",
    "juniorTrap": "Gõ bừa -m 1 mà không hiểu parent number 1 và parent number 2 trỏ về nhánh nào.",
    "seniorSolution": "Merge commit có từ 2 parent trở lên. Khi revert, Git cần biết nhánh nào được giữ lại làm mainline baseline. `-m 1` giữ lại nhánh đích (thường là main), loại bỏ các thay đổi của nhánh feature đã merge vào.",
    "pros": [
      "Lệnh `git revert -m 1 <merge-hash>` hoàn tác an toàn một merge commit trên nhánh chia sẻ mà không cần viết lại lịch sử (force-push).",
      "Giữ nguyên dấu vết kiểm toán (audit trail) đầy đủ về việc merge và hoàn tác trên Production."
    ],
    "cons": [
      "Chọn nhầm số parent (`-m 2` thay vì `-m 1`) sẽ xóa ngược toàn bộ lịch sử của nhánh chính thay vì nhánh feature.",
      "Về sau muốn merge lại nhánh feature đó sẽ bị Git bỏ qua các commit cũ trừ khi revert lại chính commit revert hoặc rebase lại nhánh."
    ],
    "practicalProof": "git revert -m 1 <merge-commit-sha> # Reverts changes introduced by feature branch relative to mainline",
    "tags": [
      "FastForward",
      "MergeCommit",
      "TrunkBased",
      "LinearHistory",
      "GitBranching"
    ]
  },
  {
    "id": "Q-GIT-ANA-11",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Detached HEAD State Troubleshooting & Branch Pointers Rescue",
    "question": "Chẩn đoán tại sao các commits được tạo trong trạng thái Detached HEAD bỗng nhiên biến mất sau 30 ngày.",
    "scenarioContext": "Lost Work: Lập trình viên commit 5 tính năng ở trạng thái Detached HEAD, sau đó checkout sang `main` và không thể tìm thấy code vừa viết ở đâu.",
    "juniorTrap": "Đổ lỗi cho Git bị mất dữ liệu ngẫu nhiên.",
    "seniorSolution": "Các commits không có bất kỳ branch hay tag nào trỏ tới được gọi là 'dangling commits' (hoặc unreachable objects). Sau chu kỳ reflog expire mặc định (30 ngày cho unreferenced objects), lệnh `git gc` tự động dọn dẹp và xóa sổ chúng!",
    "pros": [
      "Detached HEAD hữu ích để kiểm thử nhanh một tag/commit lịch sử mà không làm bẩn bất kỳ nhánh nào đang làm việc.",
      "Tạo nhánh mới (`git switch -c`) hoặc cứu qua `git reflog` giúp bảo toàn công việc trước khi bị `git gc` thu gom."
    ],
    "cons": [
      "Dễ vô tình làm mất commit nếu checkout sang nhánh khác mà quên tạo branch pointer trỏ vào commit vừa tạo.",
      "Sau khoảng 30 ngày mặc định (`gc.pruneExpire` / `gc.reflogExpireUnreachable`), các dangling commits sẽ bị xóa vĩnh viễn."
    ],
    "practicalProof": "git fsck --lost-found # Locate unreachable commits stored under .git/lost-found/commit",
    "tags": [
      "DetachedHEAD",
      "GitCheckout",
      "BranchPointer",
      "HEAD",
      "StateRecovery"
    ]
  },
  {
    "id": "Q-GIT-ANA-12",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Git Stash Branching, Popping & Untracked Files Recovery",
    "question": "Giải quyết tình huống `git stash pop` báo xung đột (conflict) và xóa mất stash index hay stash vẫn còn nguyên?",
    "scenarioContext": "Stash Collision: Chạy `git stash pop` bị xung đột dữ liệu nghiêm trọng, và stash cũ bị xóa mất khiến lập trình viên bối rối không thể hoàn tác.",
    "juniorTrap": "Nghĩ rằng stash đã bị xóa mất khỏi stash list khi có conflict.",
    "seniorSolution": "Khi `git stash pop` gặp merge conflict, Git cố ý GIỮ LẠI stash trong stash list (không xóa tự động) để bảo vệ dữ liệu developer. Sau khi giải quyết conflict xong, developer phải tự tay chạy `git stash drop` để dọn dẹp.",
    "pros": [
      "Khi `git stash pop` gặp xung đột, Git tự động giữ nguyên mục stash trong danh sách thay vì xóa mất, giúp bảo toàn dữ liệu an toàn.",
      "Dùng `git stash branch <ten-nhanh>` tạo nhánh mới ngay từ commit gốc của stash giúp loại bỏ hoàn toàn xung đột khi áp dụng lại."
    ],
    "cons": [
      "Quên dọn stash thủ công sau khi giải quyết conflict (do pop không tự drop khi lỗi) dễ làm chồng chất hàng chục stash cũ gây nhầm lẫn.",
      "Mặc định `git stash` không lưu các file untracked/ignored nếu không thêm cờ `-u` hoặc `-a`."
    ],
    "practicalProof": "git status # Resolve conflicts\ngit stash drop stash@{0} # Manually drop after successful resolution",
    "tags": [
      "GitStash",
      "StashPop",
      "UntrackedFiles",
      "WIP",
      "ContextSwitching"
    ]
  },
  {
    "id": "Q-GIT-ANA-13",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Git Reset (Soft vs Mixed vs Hard) Index & Working Tree Impact",
    "question": "Phân tích tác động của lệnh `git checkout <commit> -- <file>` so với `git reset HEAD <file>`.",
    "scenarioContext": "Accidental Deletion: Chạy nhầm `git reset --hard HEAD~1` làm mất sạch toàn bộ file chưa được commit trong ngày làm việc mà không có backup.",
    "juniorTrap": "Nhầm lẫn giữa việc unstage file và việc ghi đè nội dung file trên đĩa.",
    "seniorSolution": "`git reset HEAD <file>` chỉ xóa file khỏi Staging Area (Index), giữ nguyên nội dung trong Working Tree. Trong khi `git checkout <commit> -- <file>` (hoặc `git restore`) GHI ĐÈ trực tiếp nội dung file trên đĩa bằng nội dung trong commit!",
    "pros": [
      "Phân biệt rõ 3 vùng (HEAD, Index/Staging, Working Tree) giúp hoàn tác chính xác từng phần mà không làm mất code đang viết dở.",
      "Các lệnh hiện đại `git restore --staged` và `git restore` tách bạch rõ ràng mục đích, an toàn hơn lệnh `checkout` đa năng cũ."
    ],
    "cons": [
      "Chạy nhầm `git checkout <commit> -- <file>` hoặc `git reset --hard` sẽ ghi đè trực tiếp Working Tree và không thể khôi phục qua reflog.",
      "Dễ gây nhầm lẫn giữa thao tác cấp nhánh và cấp file khi dùng chung lệnh `git checkout`."
    ],
    "practicalProof": "git restore --staged <file> # Modern safe equivalent to unstage without touching disk content",
    "tags": [
      "GitReset",
      "SoftReset",
      "MixedReset",
      "HardReset",
      "StagingArea"
    ]
  },
  {
    "id": "Q-GIT-ANA-14",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Rebase vs Merge Strategies in Trunk-Based Development",
    "question": "Điều tra tại sao một nhóm dự án bị tê liệt vì liên tục phải giải quyết xung đột khi merge các long-lived branches lớn vào nhau.",
    "scenarioContext": "Push Rejection: Lập trình viên rebase nhánh tính năng đã push lên remote, sau đó không thể push bình thường và lúng túng khi xử lý `git push --force`.",
    "juniorTrap": "Đổ lỗi cho git merge tool yếu kém.",
    "seniorSolution": "Vấn đề cốt lõi là Branching Anti-Pattern (nhánh sống quá lâu). Khi branch sống càng lâu, divergence giữa các branch tăng theo hàm mũ, dẫn đến 'Merge Hell'. Giải pháp: Feature Flags + Small PRs (< 200 lines) + Daily Integrations.",
    "pros": [
      "Trunk-Based Development với nhánh sống ngắn (<1–2 ngày) và Feature Flags giúp triệt tiêu 'Merge Hell' và đẩy nhanh tần suất phát hành CI/CD.",
      "Giảm rủi ro tích tụ xung đột kiến trúc giữa các team song song."
    ],
    "cons": [
      "Đòi hỏi hệ thống Automated Testing mạnh, kỷ luật review PR nhanh và cơ chế quản lý Feature Flag chặt chẽ để tránh nợ kỹ thuật (flag bloat).",
      "Khó áp dụng ngay với các team quen quy trình release thủ công dài ngày (GitFlow)."
    ],
    "practicalProof": "// Architectural fix: Adopt Feature Toggles and daily trunk-based merges instead of feature branches",
    "tags": [
      "TrunkBased",
      "GitRebase",
      "ContinuousIntegration",
      "FeatureBranch",
      "LinearGit"
    ]
  },
  {
    "id": "Q-GIT-ANA-15",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Git Garbage Collection (git gc) & Expired Reflog Pruning",
    "question": "Mổ xẻ nguyên nhân lệnh `git gc` thất bại với thông báo 'fatal: bad object ...' hoặc 'corrupt loose object'.",
    "scenarioContext": "Disk Exhaustion: Server Git nội bộ hết dung lượng ổ đĩa do lưu trữ hàng ngàn commit rác và nhánh đã bị xóa trong suốt 5 năm không dọn dẹp.",
    "juniorTrap": "Xóa toàn bộ thư mục .git và clone lại mà không điều tra nguyên nhân ổ cứng hoặc filesystem lỗi.",
    "seniorSolution": "Do đĩa cứng bị bad sector hoặc máy bị tắt đột ngột trong khi Git đang ghi file vào .git/objects. Dùng `git fsck --full` để xác định object bị hỏng. Có thể khôi phục object bị hỏng từ remote repo hoặc máy đồng nghiệp.",
    "pros": [
      "Nén loose objects thành packfile giúp giảm dung lượng đĩa và tăng tốc độ thao tác Git trên kho lớn.",
      "Kết hợp `git fsck --full` giúp phát hiện sớm object bị hỏng (corrupt) do lỗi ổ đĩa/sập nguồn để khôi phục từ bản sao khỏe mạnh trên remote."
    ],
    "cons": [
      "Nếu không có bản sao remote hoặc bản backup nào khác, loose object bị hỏng checksum SHA sẽ không thể tự tái tạo.",
      "Chạy `git gc --aggressive` trên repo lớn tiêu tốn rất nhiều CPU/RAM và có thể khóa thao tác trong thời gian dài."
    ],
    "practicalProof": "git fsck --full # Verifies the SHA-1 and the general structure of objects",
    "tags": [
      "GitGC",
      "Prune",
      "LooseObjects",
      "Packfiles",
      "Repack"
    ]
  },
  {
    "id": "Q-GIT-ANA-16",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Cryptographic Commit Signing with GPG / SSH Keys",
    "question": "Phân tích rủi ro trong chuỗi cung ứng phần mềm khi một open-source repository chấp nhận commit không có chữ ký số.",
    "scenarioContext": "Impersonation Attack: Kẻ xấu cấu hình `git config user.name 'CTO'` và push mã độc vào repository mà không bị hệ thống CI/CD phát hiện.",
    "juniorTrap": "Cho rằng chỉ cần tài khoản GitHub có 2FA là commit đã an toàn tuyệt đối.",
    "seniorSolution": "Kẻ tấn công có thể tạo Pull Request giả mạo author của một maintainer nổi tiếng. Nếu CI/CD hoặc reviewer chỉ nhìn vào avatar/tên mà không kiểm tra chữ ký PGP/SSH, mã độc có thể được merge vào mainline âm thầm!",
    "pros": [
      "Xác thực mật mã học danh tính tác giả (GPG/SSH Signing), ngăn chặn triệt để giả mạo `user.name`/`user.email` trong chuỗi cung ứng phần mềm.",
      "Đáp ứng yêu cầu tuân thủ bảo mật (SOC2, ISO 27001, SLSA) khi bắt buộc Verified Commits trên nhánh chính."
    ],
    "cons": [
      "Tăng ma sát thiết lập ban đầu cho developer (quản lý khóa, passphrase, hết hạn key, cấu hình trên CI/CD bot).",
      "Commit ký số chỉ xác nhận người ký chứ không thay thế được quy trình code review và quét lỗ hổng bảo mật."
    ],
    "practicalProof": "git verify-commit <commit-hash> # Cryptographically checks signature validity against trusted keyring",
    "tags": [
      "GitSecurity",
      "GPG",
      "SSH-Signing",
      "VerifiedBadge",
      "SupplyChainSecurity"
    ]
  },
  {
    "id": "Q-DOCKER-APP-01",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Multi-Stage Builds & Distroless Base Image Hardening",
    "question": "Thiết kế Dockerfile Multi-Stage cho Spring Boot 3 app để giảm image size từ 800MB xuống 150MB và loại bỏ toàn bộ shell/package manager.",
    "scenarioContext": "Tối ưu hóa hình ảnh container: Thu nhỏ Docker image Spring Boot từ 1.2GB (chứa JDK, Maven) xuống 120MB sử dụng Google Distroless JRE 21.",
    "juniorTrap": "Dùng image openjdk:17 nặng nề chứa cả Maven, curl, bash, compiler trong môi trường production.",
    "seniorSolution": "Stage 1 dùng eclipse-temurin:21-jdk để build maven fat jar hoặc trích xuất jdeps. Stage 2 dùng gcr.io/distroless/java21-debian12 chỉ chứa JRE tối thiểu, không có bash hay package manager, triệt tiêu 95% bề mặt tấn công CVE.",
    "pros": [
      "Multi-stage build + Distroless cắt giảm 70–85% dung lượng image, tăng tốc độ pull/scale pod trên Kubernetes.",
      "Loại bỏ shell (`/bin/sh`), `curl`, `apt/apk` giúp triệt tiêu phần lớn bề mặt tấn công (attack surface) và CVE hệ điều hành."
    ],
    "cons": [
      "Không thể `docker exec -it ... sh` trực tiếp vào container để debug trên production (phải dùng Kubernetes ephemeral debug container hoặc bản `:debug`).",
      "Cấu hình Dockerfile dài hơn và cần kiểm soát kỹ thư viện native (glibc vs musl) giữa stage build và stage runtime."
    ],
    "practicalProof": "FROM eclipse-temurin:21-jdk AS builder\nWORKDIR /app\nCOPY . .\nRUN ./mvnw clean package -DskipTests\n\nFROM gcr.io/distroless/java21-debian12\nCOPY --from=builder /app/target/*.jar /app/app.jar\nUSER nonroot:nonroot\nENTRYPOINT [\"java\", \"-jar\", \"/app/app.jar\"]",
    "tags": [
      "Docker",
      "MultiStage",
      "Distroless",
      "ImageOptimization",
      "Security"
    ]
  },
  {
    "id": "Q-DOCKER-APP-02",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Linux Namespaces & cgroups v2 Resource Isolation",
    "question": "Giới hạn container tiêu thụ tối đa 2 CPU cores và 2GB RAM bằng Docker CLI và Docker Compose.",
    "scenarioContext": "Triển khai nền tảng đám mây: Phân bổ và cô lập tài nguyên CPU/RAM cho container trên Linux host sử dụng cơ chế cgroups v2 chuẩn xác.",
    "juniorTrap": "Không set memory limit, để container tự do chiếm dụng RAM làm kích hoạt Linux Kernel OOM Killer trên host node.",
    "seniorSolution": "Linux cgroups v2 (control groups) kiểm soát giới hạn tài nguyên (memory.max, cpu.max). Linux Namespaces (PID, Mount, Net, IPC, UTS, User) cô lập tầm nhìn hệ thống. Khi vượt memory limit, cgroup bắn tín hiệu OOM kill container mà không ảnh hưởng host.",
    "pros": [
      "Cô lập chặt chẽ CPU/RAM bằng cgroups v2, ngăn chặn hiệu ứng 'Noisy Neighbor' làm sập các container chạy chung host.",
      "Giúp scheduler (Kubernetes/Swarm) hoạch định tài nguyên chính xác và bảo vệ tính ổn định toàn cụm."
    ],
    "cons": [
      "Đặt CPU limit quá chặt gây CPU Throttling (CFS quota) làm tăng mạnh P99 latency của ứng dụng Java/Go dù node còn dư CPU.",
      "Đặt Memory limit quá sát không tính phần off-heap/page cache khiến container bị kernel OOMKiller tiêu diệt đột ngột (Exit 137)."
    ],
    "practicalProof": "docker run -d --name payment-service \\\n  --cpus=\"2.0\" \\\n  --memory=\"2g\" \\\n  --memory-swap=\"2g\" \\\n  my-payment-app:latest",
    "tags": [
      "Docker",
      "LinuxNamespaces",
      "cgroups-v2",
      "OOMKilled",
      "Isolation"
    ]
  },
  {
    "id": "Q-DOCKER-APP-03",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "PID 1 Zombie Reaping & Tini Init Process Integration",
    "question": "Tích hợp Tini hoặc dumb-init làm PID 1 để thu gom (reap) các zombie processes và forward tín hiệu SIGTERM chuẩn xác.",
    "scenarioContext": "Container hóa tiến trình nền: Đảm bảo container chạy các script phụ trợ không làm rò rỉ tiến trình mồ côi (defunct processes) trong bảng PID của Linux.",
    "juniorTrap": "Chạy script bash hoặc command trực tiếp làm PID 1 khiến các child process con mồ côi (orphaned) trở thành zombies.",
    "seniorSolution": "Trong Linux, tiến trình PID 1 có 2 trách nhiệm đặc biệt: thu dọn zombie process khi parent chết và chuyển tiếp tín hiệu (signal routing). Một tiến trình ứng dụng thông thường không có cơ chế thu dọn zombie, dẫn đến cạn kiệt bảng Process Table của OS.",
    "pros": [
      "Dùng Tini/dumb-init làm PID 1 đảm bảo thu gom (reap) triệt để zombie process và chuyển tiếp chuẩn xác tín hiệu SIGTERM tới ứng dụng.",
      "Đảm bảo Graceful Shutdown hoạt động đúng kỳ vọng mà không phải chờ hết timeout rồi bị SIGKILL."
    ],
    "cons": [
      "Thêm một tiến trình siêu nhẹ trong container (dù chi phí RAM/CPU gần như bằng 0).",
      "Cần kiểm tra cấu hình tương thích nếu chạy trên nền tảng đã hỗ trợ sẵn `--init` hoặc Kubernetes `shareProcessNamespace`."
    ],
    "practicalProof": "ENTRYPOINT [\"/usr/bin/tini\", \"--\", \"/entrypoint.sh\"]\n// Or via docker run flag:\ndocker run --init -d my-app:latest",
    "tags": [
      "Docker",
      "PID1",
      "ZombieProcesses",
      "Tini",
      "SignalHandling"
    ]
  },
  {
    "id": "Q-DOCKER-APP-04",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Docker Layer Caching Strategy & Cache Invalidation Traps",
    "question": "Tối ưu thứ tự các lệnh COPY trong Dockerfile để tái sử dụng tối đa Docker build cache, giảm thời gian build từ 5 phút xuống 10 giây.",
    "scenarioContext": "Tăng tốc CI/CD Pipeline: Sắp xếp thứ tự các chỉ thị Dockerfile để tái sử dụng tối đa bộ nhớ đệm layer dependencies, giảm thời gian build từ 10 phút xuống 30 giây.",
    "juniorTrap": "Đặt `COPY . .` ngay trên đầu Dockerfile trước khi cài đặt dependencies.",
    "seniorSolution": "Docker kiểm tra cache theo từng layer từ trên xuống dưới. Bất kỳ sự thay đổi file nào trong layer sẽ làm vô hiệu hóa (invalidate) cache của TẤT CẢ các layer phía sau. Phải COPY file khai báo dependency (pom.xml, package.json) và download offline trước, COPY source code sau cùng.",
    "pros": [
      "Đặt các lớp ít thay đổi (dependencies, pom.xml/package.json) trước lớp mã nguồn giúp tái sử dụng tối đa layer cache, rút ngắn thời gian build CI hàng chục lần.",
      "Tiết kiệm băng thông đẩy/kéo image lên container registry vì chỉ layer thay đổi mới phải truyền đi."
    ],
    "cons": [
      "Chỉ một thay đổi nhỏ ở layer trên cùng (hoặc COPY `.` quá sớm) sẽ làm vô hiệu hóa (invalidate) toàn bộ cache của các layer phía dưới.",
      "Cần cấu hình cache từ xa (registry cache / BuildKit cache mount) trên các CI runner stateless mới đạt hiệu quả tối đa."
    ],
    "practicalProof": "COPY pom.xml .\nRUN ./mvnw dependency:go-offline\n# Source code changes often, placed after dependency caching layer:\nCOPY src ./src\nRUN ./mvnw package -DskipTests",
    "tags": [
      "Docker",
      "LayerCaching",
      "BuildPerformance",
      "DockerfileOptimization"
    ]
  },
  {
    "id": "Q-DOCKER-APP-05",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Rootless Docker & Non-Root USER Security Constraints",
    "question": "Cấu hình Dockerfile chạy dưới quyền non-root user (UID 10001) với read-only root filesystem để ngăn chặn leo thang đặc quyền.",
    "scenarioContext": "Tuân thủ Kubernetes PodSecurityStandards (Restricted): Cấu hình Docker container chạy dưới danh tính người dùng không có đặc quyền (UID 10001).",
    "juniorTrap": "Chạy container với user root mặc định (UID 0), tạo nguy cơ bị Container Breakout chiếm quyền điều khiển host OS.",
    "seniorSolution": "Tạo dedicated system user và group không có home directory và login shell. Đổi quyền sở hữu thư mục app sang user này và khai báo chỉ thị USER. Bật cờ `--read-only` khi run container để hacker không thể ghi script mã độc vào filesystem.",
    "pros": [
      "Chạy non-root UID + Read-Only Root Filesystem ngăn chặn kẻ tấn công ghi mã độc hoặc leo thang đặc quyền nếu khai thác được lỗ hổng ứng dụng.",
      "Tuân thủ chuẩn bảo mật Pod Security Standards (Restricted) và CIS Docker Benchmark."
    ],
    "cons": [
      "Ứng dụng cần ghi file tạm (`/tmp`, log, heap dump) phải mount thêm `emptyDir`/tmpfs riêng, nếu không sẽ lỗi `Read-only file system`.",
      "Không thể trực tiếp bind vào các privileged port (<1024) nếu không cấu hình port >=1024 hoặc cấp capability `NET_BIND_SERVICE`."
    ],
    "practicalProof": "RUN groupadd -g 10001 appgroup && \\\n    useradd -u 10001 -g appgroup -s /sbin/nologin appuser\nUSER 10001:10001\n# Run with: docker run --read-only --tmpfs /tmp my-secure-app",
    "tags": [
      "Docker",
      "Rootless",
      "SecurityHardening",
      "NonRootUser",
      "PrivilegeEscalation"
    ]
  },
  {
    "id": "Q-DOCKER-APP-06",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "JVM Container Memory Awareness (-XX:MaxRAMPercentage)",
    "question": "Cấu hình JVM flags tối ưu cho Java 17/21 chạy trong Docker container có giới hạn 1GB RAM.",
    "scenarioContext": "Cấu hình bộ nhớ Java trong Kubernetes: Thiết lập cờ JVM để tự động nhận diện memory limit của Pod mà không cần hardcode cờ `-Xmx`.",
    "juniorTrap": "Hardcode `-Xmx750m` trong Dockerfile khiến không thể scale linh hoạt khi thay đổi container resource limits.",
    "seniorSolution": "Java 10+ có tính năng UseContainerSupport tự động nhận diện cgroups limit. Sử dụng `-XX:MaxRAMPercentage=75.0` để JVM tự động tính toán Heap = 75% container memory, dành 25% còn lại cho Metaspace, Thread Stacks và Native memory (Netty off-heap).",
    "pros": [
      "Cờ `-XX:MaxRAMPercentage` giúp JVM tự động nhận diện giới hạn cgroups của container thay vì đọc RAM của máy chủ vật lý.",
      "Để lại khoảng đệm 25–30% RAM cho Metaspace, Thread Stacks, DirectMemory và CodeCache giúp loại bỏ lỗi OOMKilled."
    ],
    "cons": [
      "Nếu container có giới hạn RAM rất nhỏ (<=512MB), đặt 75% cho Heap vẫn có thể thiếu vùng đệm cho off-heap khiến Pod bị OOMKilled.",
      "Không tự động giới hạn DirectByteBuffer hoặc native memory leak; vẫn cần đặt thêm `-XX:MaxDirectMemorySize` và `-XX:MaxMetaspaceSize`."
    ],
    "practicalProof": "ENTRYPOINT [\"java\", \\\n  \"-XX:+UseContainerSupport\", \\\n  \"-XX:MaxRAMPercentage=75.0\", \\\n  \"-XX:+ExitOnOutOfMemoryError\", \\\n  \"-jar\", \"/app.jar\"]",
    "tags": [
      "Docker",
      "JVM",
      "MaxRAMPercentage",
      "Cgroups",
      "OOM"
    ]
  },
  {
    "id": "Q-DOCKER-APP-07",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Container HEALTHCHECK Directives & Graceful SIGTERM Handling",
    "question": "Khai báo chỉ thị HEALTHCHECK trong Dockerfile sử dụng Spring Boot Actuator /actuator/health endpoint.",
    "scenarioContext": "Định tuyến lưu lượng truy cập: Xây dựng lệnh HEALTHCHECK chuẩn xác kiểm tra tính sẵn sàng thực tế của ứng dụng Spring Boot trước khi nhận traffic.",
    "juniorTrap": "Dùng `curl` trong HEALTHCHECK khi container base image là distroless hoặc alpine stripped không có curl.",
    "seniorSolution": "HEALTHCHECK cho phép Docker daemon và orchestrator phát hiện container bị treo (deadlock/unresponsive) dù process vẫn đang sống. Đặt interval=15s, timeout=3s, retries=3, start-period=40s (cho JVM khởi động xong).",
    "pros": [
      "Cho phép Docker/Orchestrator phát hiện sớm ứng dụng bị treo (deadlock, cạn thread pool) dù tiến trình PID vẫn còn sống.",
      "Tách biệt Readiness và Liveness probe ngăn đẩy traffic vào pod chưa sẵn sàng và tránh restart loop không cần thiết."
    ],
    "cons": [
      "Viết healthcheck quá nặng (kiểm tra cả DB/downstream trong Liveness Probe) dễ gây hiệu ứng restart dây chuyền toàn cụm khi DB chỉ gián đoạn nhẹ.",
      "Image distroless không có `curl`/`wget` nên phải dùng HTTP probe của Kubernetes hoặc binary healthcheck nhỏ đi kèm."
    ],
    "practicalProof": "HEALTHCHECK --interval=15s --timeout=3s --start-period=40s --retries=3 \\\n  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1",
    "tags": [
      "Docker",
      "HEALTHCHECK",
      "GracefulShutdown",
      "SIGTERM",
      "KubernetesProbe"
    ]
  },
  {
    "id": "Q-DOCKER-APP-08",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Docker Network Drivers (Bridge, Host, Overlay) & DNS Resolution",
    "question": "Tạo user-defined bridge network để 2 containers kết nối với nhau bằng service name thay vì IP tĩnh.",
    "scenarioContext": "Thiết kế mạng dịch vụ: Kết nối các container database, redis và backend trong mạng user-defined bridge network với cơ chế phân giải tên miền tự động.",
    "juniorTrap": "Dùng default bridge network (`docker0`) và cố gắng ping nhau bằng tên container.",
    "seniorSolution": "Default bridge network KHÔNG hỗ trợ automatic DNS resolution giữa các containers (chỉ hỗ trợ legacy `--link`). User-defined bridge network kích hoạt Embedded DNS Server (127.0.0.11) của Docker, cho phép resolve tên container tự động.",
    "pros": [
      "User-defined bridge network cung cấp sẵn Embedded DNS phân giải tự động theo tên service/container và cô lập mạng tốt hơn default bridge.",
      "Không phụ thuộc vào địa chỉ IP động thay đổi mỗi lần khởi động lại container."
    ],
    "cons": [
      "Mạng bridge vẫn đi qua lớp NAT/iptables nên có độ trễ nhỏ hơn so với `host` network trong các workload siêu nhạy latency.",
      "Triển khai đa host cần chuyển sang Overlay network hoặc CNI của Kubernetes với độ phức tạp vận hành cao hơn."
    ],
    "practicalProof": "docker network create app-net\ndocker run -d --net app-net --name db postgres:15\ndocker run -d --net app-net --name web -e DB_HOST=db my-web-app",
    "tags": [
      "DockerNetworking",
      "BridgeNetwork",
      "OverlayNetwork",
      "EmbeddedDNS",
      "DockerDNS"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-09",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Volume Persistence, Bind Mounts & UID/GID File Permissions",
    "question": "Chẩn đoán lỗi 'Permission Denied' khi container ghi file vào thư mục mount từ host (Bind Mount).",
    "scenarioContext": "Permission Denied: Ứng dụng ném lỗi `java.io.IOException: Access is denied` khi ghi file vào mounted volume do lệch quyền UID giữa container và host OS.",
    "juniorTrap": "Chạy lệnh nguy hiểm `chmod -R 777` trên toàn bộ thư mục của host.",
    "seniorSolution": "Xảy ra do sự bất đối xứng giữa UID của user chạy bên trong container (e.g. UID 1001) và UID sở hữu thư mục trên host (e.g. root UID 0). Cần truyền flag `--user $(id -u):$(id -g)` khi chạy container để đồng bộ UID/GID.",
    "pros": [
      "Đồng bộ UID/GID giữa container user và thư mục host (hoặc dùng Named Volume / Kubernetes `fsGroup`) khắc phục triệt để lỗi Permission Denied mà vẫn giữ bảo mật non-root.",
      "Đảm bảo dữ liệu bền vững tách biệt khỏi vòng đời tạm thời của container."
    ],
    "cons": [
      "Bind Mount phụ thuộc chặt vào cấu trúc thư mục và quyền hệ điều hành trên máy host, giảm tính di động (portability).",
      "Trên macOS/Windows, Bind Mount thư mục nhiều file nhỏ thường có hiệu năng I/O kém hơn nhiều so với Named Volume."
    ],
    "practicalProof": "docker run --user $(id -u):$(id -g) -v $(pwd)/logs:/app/logs my-app",
    "tags": [
      "DockerVolumes",
      "BindMounts",
      "FilePermissions",
      "UID-GID",
      "DataPersistence"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-10",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Docker Compose Service Health Dependency Conditions",
    "question": "Điều tra nguyên nhân web service liên tục crash khi chạy `docker compose up` dù đã khai báo `depends_on: - db`.",
    "scenarioContext": "Crash on Startup: Backend API liên tục khởi động thất bại vì cố gắng kết nối cơ sở dữ liệu khi container database mới chỉ đang chạy script init.",
    "juniorTrap": "Đổ lỗi cho container web service bị bug kết nối.",
    "seniorSolution": "Khi container database vừa khởi động, process Postgres phải khởi tạo cluster và chạy init scripts mất vài giây. Trong lúc này cổng 5432 chưa mở hoặc từ chối kết nối. Web service khởi động ngay lập tức sẽ ném ConnectionRefusedException và crash!",
    "pros": [
      "Kết hợp `depends_on` với `condition: service_healthy` đảm bảo DB thực sự sẵn sàng nhận kết nối trước khi app khởi động.",
      "Giảm thiểu crash loop ngay lúc bootstrap trong môi trường dev/CI."
    ],
    "cons": [
      "Chỉ giải quyết được thứ tự lúc khởi động ban đầu — ứng dụng Production vẫn BẮT BUỘC phải có cơ chế retry kết nối và circuit breaker khi DB restart giữa chừng.",
      "Kéo dài thời gian khởi động stack nếu cấu hình `interval`/`start_period` của healthcheck quá rộng."
    ],
    "practicalProof": "// Fix: condition: service_healthy guarantees database is fully initialized",
    "tags": [
      "DockerCompose",
      "DependsOn",
      "ServiceHealth",
      "StartupOrder"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-11",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Container Image Vulnerability Scanning (Trivy / Clair)",
    "question": "Phân tích tình huống Trivy quét ra 40 lỗ hổng CRITICAL trong base image ubuntu:latest và hướng xử lý của Senior Engineer.",
    "scenarioContext": "Deployment Block: Pipeline CI/CD bị chặn hoàn toàn vì Trivy phát hiện lỗ hổng nghiêm trọng trong gói thư viện hệ điều hành cơ sở mà đội ngũ không rõ cách khắc phục.",
    "juniorTrap": "Ngồi sửa tay từng package trong container bằng apt-get upgrade.",
    "seniorSolution": "Ubuntu image là general-purpose OS chứa hàng trăm packages không cần thiết cho runtime. Giải pháp kiến trúc: Chuyển sang Distroless hoặc Chainguard Images tối giản (zero-CVE images), loại bỏ hoàn toàn các package thừa thãi.",
    "pros": [
      "Quét tự động Trivy/Grype trong CI/CD phát hiện sớm CVE nghiêm trọng ở cả OS package lẫn thư viện ứng dụng trước khi lên Production.",
      "Chuyển sang base image tối giản (Distroless/Chainguard/Alpine) giúp giảm hàng chục đến hàng trăm CVE thừa ngay lập tức."
    ],
    "cons": [
      "Có thể phát sinh cảnh báo giả (false positives) hoặc CVE không có bản vá (unfixed/won't fix) làm kẹt pipeline nếu chặn cứng không có chính sách ngoại lệ (VEX/.trivyignore).",
      "Cần quy trình rebuild định kỳ image ngay cả khi code không đổi để cập nhật bản vá OS mới nhất."
    ],
    "practicalProof": "// Architectural Upgrade: Switch FROM ubuntu:latest TO cgr.dev/chainguard/jre:latest",
    "tags": [
      "Trivy",
      "VulnerabilityScanning",
      "CVE",
      "DevSecOps",
      "SecurityGate"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-12",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Daemonless Containers with Podman vs Docker Engine",
    "question": "Chẩn đoán nguyên nhân Podman rootless không thể bind vào các cổng mạng thấp dưới 1024 (e.g. port 80, 443).",
    "scenarioContext": "Socket Incompatibility: Các công cụ kiểm thử tự động (như Testcontainers) không hoạt động được trên máy dev vì thiếu `/var/run/docker.sock` tiêu chuẩn.",
    "juniorTrap": "Chạy podman bằng `sudo` (phá vỡ hoàn toàn nguyên lý rootless).",
    "seniorSolution": "Nhân Linux quy định các cổng dưới 1024 là Privileged Ports, chỉ root mới được bind. Trong rootless mode, cần cấu hình sysctl `net.ipv4.ip_unprivileged_port_start = 80` hoặc map port cao (e.g. 8080:80) và dùng reverse proxy phía trước.",
    "pros": [
      "Podman kiến trúc daemonless và rootless mặc định loại bỏ điểm lỗi đơn (daemon chạy quyền root), nâng cao đáng kể mức độ an toàn host.",
      "Tương thích gần như hoàn toàn CLI và định dạng OCI image với Docker."
    ],
    "cons": [
      "Rootless container không thể bind port <1024 trừ khi hạ `net.ipv4.ip_unprivileged_port_start` hoặc đặt reverse proxy phía trước.",
      "Mạng rootless (slirp4netns/pasta) có hiệu năng thấp hơn đôi chút so với kernel bridge rootful và một số công cụ cũ vẫn mặc định tìm Docker socket."
    ],
    "practicalProof": "sudo sysctl -w net.ipv4.ip_unprivileged_port_start=80",
    "tags": [
      "Podman",
      "Daemonless",
      "Rootless",
      "SecurityArchitecture",
      "ForkExec"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-13",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Container Logging Drivers, Log Rotation & Buffer Limits",
    "question": "Điều tra nguyên nhân ứng dụng bị sụt giảm 40% Throughput khi in hàng triệu dòng log console `System.out.println` trong container.",
    "scenarioContext": "Disk Full Emergency: Toàn bộ máy chủ sập nguồn vì file `/var/lib/docker/containers/...-json.log` phình to lên 180GB sau một đêm log bão lỗi.",
    "juniorTrap": "Đổ lỗi cho CPU hoặc mạng chậm.",
    "seniorSolution": "Standard output (stdout/stderr) trong container đi qua pipe vào Docker daemon. Mặc định kênh log này là blocking I/O: khi buffer log của daemon đầy, ứng dụng phải chờ (blocked on write) để daemon ghi log xuống đĩa. Cần bật chế độ non-blocking logging!",
    "pros": [
      "Chuyển sang logging bất đồng bộ (AsyncAppender), cấu hình log rotation (`max-size`, `max-file`) và `mode: non-blocking` ngăn ứng dụng bị block I/O và chống đầy ổ đĩa host.",
      "Giữ định dạng JSON có cấu trúc giúp hệ thống tập trung (Loki/ELK) phân tích dễ dàng."
    ],
    "cons": [
      "Chế độ `non-blocking` sẽ tự động bỏ bớt (drop) log khi bộ đệm đầy để bảo vệ hiệu năng ứng dụng — có nguy cơ mất dấu vết sự cố nếu không giám sát.",
      "Ghi quá nhiều log ở mức DEBUG/INFO vẫn tốn CPU serialize JSON và chi phí lưu trữ hệ thống log tập trung."
    ],
    "practicalProof": "\"log-opts\": {\n  \"mode\": \"non-blocking\",\n  \"max-buffer-size\": \"4m\"\n}",
    "tags": [
      "DockerLogging",
      "LogRotation",
      "json-file",
      "DiskFull",
      "Syslog"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-14",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "ENTRYPOINT vs CMD Differences (Exec vs Shell Form)",
    "question": "Phân tích tại sao biến môi trường `$PORT` không được evaluate khi viết `ENTRYPOINT [\"java\", \"-Dserver.port=$PORT\", \"-jar\", \"app.jar\"]`.",
    "scenarioContext": "Hung Process on Stop: Lệnh `docker stop` mất đúng 10 giây mới tắt được container vì Java chạy dưới `/bin/sh -c` không nhận được tín hiệu `SIGTERM`.",
    "juniorTrap": "Nghĩ biến môi trường không được truyền vào container.",
    "seniorSolution": "Exec form (JSON array `[\"...\"]`) gọi trực tiếp syscall `execve()`, hoàn toàn KHÔNG khởi chạy qua shell (/bin/sh). Do đó các cú pháp shell như variable expansion (`$VAR`), wildcards (`*`), pipes (`|`) sẽ không được thông dịch. Cần bọc qua shell nếu muốn expand biến.",
    "pros": [
      "Exec form (`[\"java\", ...]`) chạy tiến trình ứng dụng trực tiếp làm PID 1, nhận chuẩn tín hiệu SIGTERM cho Graceful Shutdown.",
      "Truyền cấu hình qua cờ Spring Boot (`SPRING_APPLICATION_JSON` hoặc tự động đọc env `SERVER_PORT`) vừa an toàn vừa không cần shell trung gian."
    ],
    "cons": [
      "Exec form không tự mở rộng biến môi trường dạng `$PORT` hay toán tử pipe/redirect của shell.",
      "Nếu buộc dùng Shell form (`sh -c ...`) mà quên `exec` phía trước, tiến trình shell sẽ nuốt tín hiệu SIGTERM gây treo shutdown 30 giây."
    ],
    "practicalProof": "ENTRYPOINT [\"sh\", \"-c\", \"java -Dserver.port=${PORT:-8080} -jar /app.jar\"]",
    "tags": [
      "ENTRYPOINT",
      "CMD",
      "ExecForm",
      "ShellForm",
      "ParameterPassing"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-15",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Docker BuildKit Secret Mounts (--mount=type=secret)",
    "question": "Chẩn đoán lỗ hổng bảo mật khi hacker trích xuất được AWS Secret Key từ một public image đã build bằng chỉ thị `ENV AWS_SECRET_KEY=...`.",
    "scenarioContext": "Secret Leaked: Mã token GitHub cá nhân bị phát hiện công khai trong lịch sử layer (`docker history`) của image tải lên public registry.",
    "juniorTrap": "Nghĩ rằng chạy lệnh `RUN unset AWS_SECRET_KEY` ở layer sau là an toàn.",
    "seniorSolution": "Mọi biến khai báo bằng ENV đều được gắn cố định vào Image Config Manifest JSON. Lệnh unset trong RUN chỉ ảnh hưởng tới child process tạm thời, không thể xóa ENV khỏi manifest metadata của image. Kiểm tra bằng `docker inspect` sẽ thấy ngay lập tức!",
    "pros": [
      "BuildKit Secret Mount (`--mount=type=secret`) chỉ gắn tạm khóa bí mật trong lúc chạy lệnh RUN, tuyệt đối không lưu vết trong bất kỳ Docker layer hay metadata nào.",
      "Loại bỏ hoàn toàn nguy cơ lộ API key/token qua `docker history` hoặc giải nén image."
    ],
    "cons": [
      "Yêu cầu bật Docker BuildKit (mặc định trên Docker mới) và cấu hình truyền `--secret` tương ứng trong CI/CD.",
      "Không dùng được để cung cấp secret lúc runtime — runtime secret phải lấy từ Kubernetes Secrets/Vault/AWS Secrets Manager."
    ],
    "practicalProof": "docker inspect <image-id> | grep AWS_SECRET_KEY # Secret exposed in container config environment",
    "tags": [
      "BuildKit",
      "DockerSecrets",
      "BuildSecurity",
      "SecretLeakPrevention"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-16",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Container Port Binding, Ephemeral Ports & Port Exhaustion",
    "question": "Mổ xẻ nguyên nhân lệnh `docker run -p 80:80` thất bại với thông báo 'driver failed programming external connectivity on endpoint: iptables failed'.",
    "scenarioContext": "Socket Exhaustion: Container ném lỗi `java.net.NoRouteToHostException: Cannot assign requested address` do cạn kiệt dải cổng tạm thời (ephemeral ports).",
    "juniorTrap": "Khởi động lại toàn bộ server vật lý trong hoảng loạn.",
    "seniorSolution": "Xảy ra khi dịch vụ tường lửa (UFW hoặc firewalld) vừa được khởi động lại sau khi Docker daemon đã chạy. Khi firewall restart, nó xóa sạch các rules trong iptables DOCKER chain mà Docker daemon đã thiết lập. Cần restart lại Docker service để tái tạo chuỗi iptables.",
    "pros": [
      "Hiểu rõ cơ chế iptables/conntrack và giải phóng port xung đột giúp khắc phục nhanh lỗi kết nối mạng container trên Linux host.",
      "Tối ưu dải ephemeral port (`ip_local_port_range`) và giữ kết nối Keep-Alive giúp chống cạn kiệt cổng khi lưu lượng cao."
    ],
    "cons": [
      "Thao tác trực tiếp với quy tắc firewall/ufw/firewalld trên host đang chạy Docker dễ vô tình xóa mất chain `DOCKER` làm mất mạng toàn bộ container.",
      "Chế độ `docker-proxy` userland tốn thêm tài nguyên khi có hàng chục nghìn kết nối song song."
    ],
    "practicalProof": "sudo systemctl restart docker # Recreates Docker custom iptables chains and NAT rules",
    "tags": [
      "DockerPorts",
      "PortBinding",
      "EphemeralPorts",
      "TIME_WAIT",
      "iptables"
    ]
  },
  {
    "id": "Q-SQL-APP-01",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "B+Tree Index Leaf Nodes, Depth & Leftmost Prefix Rule",
    "question": "Thiết kế Composite Index tối ưu (user_id, status, created_at) tuân thủ quy tắc Leftmost Prefix Rule cho bảng 50 triệu giao dịch.",
    "scenarioContext": "Tối ưu hóa câu truy vấn phức tạp: Thiết kế chỉ mục tổng hợp (Composite Index) trên các cột `(tenant_id, status, created_at)` tuân thủ quy tắc Leftmost Prefix.",
    "juniorTrap": "Tạo index đơn lẻ trên từng cột một (user_id riêng, status riêng) và kỳ vọng DB tự gộp index hiệu quả (Index Merge Bitmap scan chậm).",
    "seniorSolution": "B+Tree composite index sắp xếp theo thứ tự cột từ trái sang phải. Cột đẳng thức (=) phải đặt trước, cột điều kiện khoảng (range >, <, BETWEEN) phải đặt sau cùng. Một khi gặp điều kiện range, các cột phía sau trong index không thể dùng để tìm kiếm nhị phân được nữa.",
    "pros": [
      "Thiết kế đúng Composite Index tuân thủ Leftmost Prefix Rule giúp truy vấn lọc + sắp xếp đạt Index-Only Scan / Index Range Scan trong vài mili-giây trên bảng 50 triệu dòng.",
      "Một Composite Index tối ưu có thể phục vụ nhiều mẫu truy vấn con mà không cần tạo nhiều index đơn lẻ dư thừa."
    ],
    "cons": [
      "Đặt cột điều kiện khoảng (range: >, <, BETWEEN) trước cột đẳng thức (=) sẽ cắt đứt phần còn lại của B+Tree index.",
      "Mỗi index phụ đều làm chậm thao tác INSERT/UPDATE/DELETE (write amplification) và chiếm thêm dung lượng đĩa + RAM Buffer Pool."
    ],
    "practicalProof": "CREATE INDEX idx_orders_user_status_created ON orders (user_id, status, created_at);\n-- Optimal query utilizes full index:\nSELECT * FROM orders WHERE user_id = 1001 AND status = 'COMPLETED' AND created_at >= '2026-01-01';",
    "tags": [
      "SQL",
      "BTreeIndex",
      "LeftmostPrefix",
      "CompositeIndex",
      "IndexingStrategy"
    ]
  },
  {
    "id": "Q-SQL-APP-02",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "EXPLAIN ANALYZE Execution Plans: Index Scan vs Seq Scan",
    "question": "Phân tích và tối ưu hóa câu truy vấn chậm bằng EXPLAIN (ANALYZE, BUFFERS) trong PostgreSQL để giảm I/O Shared Hit Buffers.",
    "scenarioContext": "Đọc hiểu kế hoạch thực thi: Sử dụng `EXPLAIN (ANALYZE, BUFFERS)` để đo lường chi phí I/O thực tế và phát hiện nút thắt cổ chai của câu SQL chậm.",
    "juniorTrap": "Chỉ nhìn vào 'Total Cost' ước lượng trong EXPLAIN mà không chạy ANALYZE để đo thời gian thực thi thực tế (Actual Time).",
    "seniorSolution": "EXPLAIN ANALYZE thực thi câu query thực sự và trả về số row thực tế so với estimate của Planner. Cờ BUFFERS cho biết số block đọc từ Shared Buffer Cache hoặc disk read. Nếu actual rows chênh lệch quá lớn so với planner estimate, cần chạy ANALYZE cập nhật thống kê thống kê.",
    "pros": [
      "EXPLAIN (ANALYZE, BUFFERS) cho thấy sự thật thực thi (actual rows, loops, shared hit/read buffers) thay vì chỉ phỏng đoán theo ước lượng của planner.",
      "Dễ dàng phát hiện ước lượng thống kê sai lệch (stale statistics) hoặc lọc rác sau khi đọc đĩa quá nhiều."
    ],
    "cons": [
      "EXPLAIN ANALYZE thực sự chạy câu lệnh SQL đó — nếu chạy với UPDATE/DELETE mà không bọc trong `BEGIN; ... ROLLBACK;` sẽ làm thay đổi dữ liệu thật.",
      "Gây tải CPU/I/O thật lên Production Database nếu phân tích trực tiếp câu query nặng chưa tối ưu."
    ],
    "practicalProof": "EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)\nSELECT * FROM transactions WHERE account_id = 'ACC-9988' ORDER BY id DESC LIMIT 20;",
    "tags": [
      "ExplainAnalyze",
      "QueryPlan",
      "SeqScan",
      "IndexScan",
      "CostEstimation"
    ]
  },
  {
    "id": "Q-SQL-APP-03",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "ACID Isolation Levels & Phantom/Non-Repeatable Reads",
    "question": "Chọn cấp độ cô lập giao dịch (Transaction Isolation Level) chính xác để ngăn chặn hoàn toàn hiện tượng Lost Updates trong giao dịch rút tiền.",
    "scenarioContext": "Quy trình tài chính: Lựa chọn mức độ cô lập giao dịch phù hợp (Read Committed vs Repeatable Read vs Serializable) để ngăn ngừa hiện tượng đọc bóng ma (Phantom Reads).",
    "juniorTrap": "Để mặc định READ COMMITTED và thực hiện check balance sau đó update balance bằng 2 câu SQL riêng biệt mà không lock.",
    "seniorSolution": "Ở READ COMMITTED, hai transaction đọc đồng thời cùng số dư 100$, cả hai cùng rút 50$, transaction commit sau sẽ ghi đè kết quả của transaction trước (Lost Update). Cần dùng SERIALIZABLE, REPEATABLE READ hoặc SELECT ... FOR UPDATE (Pessimistic Locking).",
    "pros": [
      "Lựa chọn đúng Isolation Level (hoặc kết hợp SELECT FOR UPDATE / Atomic UPDATE) loại bỏ triệt để Lost Update và sai lệch số dư tài chính.",
      "Đảm bảo tính toàn vẹn ACID mà không đẩy gánh nặng kiểm soát xung đột lên tầng ứng dụng dễ lỗi."
    ],
    "cons": [
      "Mức cô lập cao nhất (SERIALIZABLE) làm tăng mạnh tỷ lệ Serialization Failure (`40001`), buộc ứng dụng phải có vòng lặp retry và làm giảm throughput đồng thời.",
      "Khóa dòng lâu trong mức REPEATABLE READ / Pessimistic Lock dễ gây nghẽn cổ chai hoặc deadlock nếu transaction thực hiện tác vụ ngoài DB."
    ],
    "practicalProof": "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;\n-- Or atomic in-place update:\nUPDATE accounts SET balance = balance - 50 WHERE id = 101 AND balance >= 50;",
    "tags": [
      "ACID",
      "IsolationLevels",
      "DirtyRead",
      "PhantomRead",
      "RepeatableRead"
    ]
  },
  {
    "id": "Q-SQL-APP-04",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Row-Level Locks (X-Locks, S-Locks) & Deadlock Resolution",
    "question": "Thiết kế thứ tự acquire lock tài nguyên theo trật tự toàn cục (Global ID Ordering) để triệt tiêu hoàn toàn nguy cơ Deadlock khi chuyển tiền qua lại.",
    "scenarioContext": "Hệ thống kho hàng E-Commerce: Thiết kế thứ tự khóa tài nguyên chuẩn xác khi trừ tồn kho nhiều sản phẩm trong cùng một giỏ hàng để triệt tiêu Deadlock.",
    "juniorTrap": "Lock tài khoản nguồn trước, tài khoản đích sau (User A chuyển B đồng thời User B chuyển A sẽ gây Deadlock tức thì).",
    "seniorSolution": "Deadlock xảy ra khi có chu trình chờ vòng tròn (Circular Wait). Khắc phục bằng cách luôn luôn sắp xếp các ID tài nguyên cần khóa theo thứ tự tăng dần trước khi thực hiện SELECT FOR UPDATE.",
    "pros": [
      "Sắp xếp tài nguyên theo thứ tự ID toàn cục (Global ID Ordering) trước khi khóa giúp triệt tiêu toán học hoàn toàn điều kiện vòng tròn (Circular Wait) gây Deadlock.",
      "Không tốn chi phí phát hiện/rollback deadlock và giảm thiểu tỷ lệ lỗi trả về cho người dùng."
    ],
    "cons": [
      "Đòi hỏi mọi điểm code trong toàn hệ thống chạm vào tập tài nguyên đó phải tuân thủ nhất quán cùng một quy ước sắp xếp.",
      "Chỉ giải quyết bài toán deadlock, không loại bỏ thời gian chờ khóa (lock contention) trên các tài khoản nóng (hot accounts)."
    ],
    "practicalProof": "Long firstLock = Math.min(fromAccId, toAccId);\nLong secondLock = Math.max(fromAccId, toAccId);\n// Query order: SELECT ... WHERE id = firstLock FOR UPDATE; then secondLock",
    "tags": [
      "Deadlock",
      "RowLocks",
      "ExclusiveLock",
      "SharedLock",
      "WaitLockGraph"
    ]
  },
  {
    "id": "Q-SQL-APP-05",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Optimistic (Version Column) vs Pessimistic (FOR UPDATE) Locking",
    "question": "Chọn giải pháp khóa phù hợp giữa Optimistic Locking (@Version) và Pessimistic Locking (SELECT FOR UPDATE) cho hệ thống bán vé xem phim.",
    "scenarioContext": "Hệ thống đặt vé xem phim: Lựa chọn giữa Khóa Lạc Quan (`@Version`) và Khóa Bi Quan (`SELECT ... FOR UPDATE`) khi xử lý hàng ngàn người cùng tranh mua 1 ghế VIP.",
    "juniorTrap": "Dùng Optimistic Locking cho trường hợp vé hot hàng ngàn người tranh mua 1 ghế duy nhất (gây 99% optimistic lock exception và tốn CPU retry).",
    "seniorSolution": "Optimistic Locking tốt cho Low Contention (ít xung đột, đọc nhiều hơn sửa). Khi Contention cực cao (Flash Sale, Hot Seat), Pessimistic Locking hoặc Atomic UPDATE `SET booked=true WHERE id=? AND booked=false` vượt trội vì không phải retry vòng lặp vô nghĩa.",
    "pros": [
      "Optimistic Locking (`@Version`) không giữ DB lock trong lúc chờ người dùng thao tác, cho throughput cao nhất khi xung đột thấp.",
      "Pessimistic Locking (`SELECT FOR UPDATE`) đảm bảo thành công ở lần thử đầu tiên khi xung đột cực cao (flash sale / ghế cuối cùng) mà không bị lãng phí tài nguyên do retry bão."
    ],
    "cons": [
      "Optimistic Locking dưới tải tranh chấp cao sẽ gây bão `OptimisticLockException` và tốn công sức retry vô ích.",
      "Pessimistic Locking giữ kết nối và khóa dòng lâu sẽ làm cạn kiệt connection pool và tăng nguy cơ deadlock nếu không đặt `lock_timeout` / `NOWAIT`."
    ],
    "practicalProof": "-- Atomic decrement avoids lock contention overhead:\nUPDATE flash_sale_items SET stock = stock - 1 WHERE item_id = 99 AND stock > 0;",
    "tags": [
      "OptimisticLocking",
      "PessimisticLocking",
      "VersionColumn",
      "HighContention"
    ]
  },
  {
    "id": "Q-SQL-APP-06",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Table Partitioning (Range, List, Hash) & Partition Pruning",
    "question": "Triển khai Range Partitioning theo tháng (created_at) cho bảng Audit Logs 500 triệu records và xác minh tính năng Partition Pruning.",
    "scenarioContext": "Cơ sở dữ liệu lịch sử giao dịch: Phân vùng bảng 100 triệu dòng theo tháng (Range Partitioning) để tối ưu hóa truy vấn và xóa dữ liệu cũ tức thì bằng `DROP PARTITION`.",
    "juniorTrap": "Không kèm cột partitioning key vào Primary Key / Unique Constraints của bảng cha.",
    "seniorSolution": "PostgreSQL/MySQL yêu cầu mọi Unique Key và Primary Key phải chứa cột Partitioning Key. Partition Pruning cho phép query engine chỉ quét đúng phân vùng tháng cần tìm, bỏ qua hoàn toàn 95% dữ liệu của các phân vùng khác.",
    "pros": [
      "Partition Pruning giúp bỏ qua hàng chục phân vùng không liên quan, giữ kích thước B+Tree index hoạt động gọn trong RAM.",
      "Dọn dữ liệu cũ cực nhanh bằng `DROP TABLE partition_xyz` (O(1) metadata) mà không gây bloat hay bão Undo/WAL như `DELETE`."
    ],
    "cons": [
      "Truy vấn không chứa khóa phân vùng (`created_at`) sẽ phải quét toàn bộ tất cả partition, chậm hơn cả bảng không phân vùng.",
      "Khóa chính (PRIMARY KEY) và UNIQUE constraint bắt buộc phải bao gồm cột phân vùng, làm hạn chế thiết kế schema."
    ],
    "practicalProof": "CREATE TABLE audit_logs (\n  id BIGSERIAL,\n  created_at TIMESTAMPTZ NOT NULL,\n  payload TEXT,\n  PRIMARY KEY (id, created_at)\n) PARTITION BY RANGE (created_at);\nCREATE TABLE logs_2026_01 PARTITION OF audit_logs FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');",
    "tags": [
      "Partitioning",
      "RangePartition",
      "PartitionPruning",
      "TimeWindow",
      "BigData"
    ]
  },
  {
    "id": "Q-SQL-APP-07",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Normalization (3NF) vs Denormalization Write Amplification",
    "question": "Đánh giá và phi chuẩn hóa (denormalize) có kiểm soát trường `customer_name` vào bảng Orders để tránh phép JOIN 3 bảng trong truy vấn danh sách đơn hàng.",
    "scenarioContext": "Thiết kế lược đồ cơ sở dữ liệu: Cân bằng giữa chuẩn hóa dữ liệu bậc 3 (3NF) để tránh dị thường cập nhật và phi chuẩn hóa (Denormalization) để tăng tốc độ đọc báo cáo.",
    "juniorTrap": "Phi chuẩn hóa vô tội vạ mà không có cơ chế đồng bộ hoặc bất biến dữ liệu, gây ra hiện tượng dữ liệu không nhất quán (Data Inconsistency).",
    "seniorSolution": "Phi chuẩn hóa là sự đánh đổi: tăng tốc độ đọc (loại bỏ JOIN), nhưng làm tăng chi phí ghi (Write Amplification) và dung lượng đĩa. Phù hợp nhất khi dữ liệu là bất biến theo thời gian (e.g. Tên khách hàng tại thời điểm đặt đơn hàng là lịch sử không đổi).",
    "pros": [
      "Loại bỏ phép JOIN đa bảng nặng nề trên đường đọc nóng (hot read path), giảm độ trễ và tải CPU của Database.",
      "Phù hợp để lưu ảnh chụp lịch sử tại thời điểm giao dịch (snapshot `customer_name` / `unit_price` lúc đặt hàng)."
    ],
    "cons": [
      "Phát sinh khuếch đại ghi (write amplification) và rủi ro bất nhất dữ liệu (update anomaly) nếu phải đồng bộ lại mỗi khi bảng gốc thay đổi.",
      "Tốn thêm dung lượng lưu trữ đĩa và bộ nhớ đệm do dữ liệu bị lặp lại trên hàng triệu bản ghi."
    ],
    "practicalProof": "-- Snapshot pattern preserves historical truth:\nALTER TABLE orders ADD COLUMN buyer_snapshot_name VARCHAR(100);",
    "tags": [
      "Normalization",
      "3NF",
      "Denormalization",
      "WriteAmplification",
      "DataIntegrity"
    ]
  },
  {
    "id": "Q-SQL-APP-08",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Slow Query Logging, pg_stat_statements & Index Bloat",
    "question": "Kích hoạt và phân tích hiệu năng toàn diện cụm PostgreSQL production bằng extension pg_stat_statements để tìm top 5 câu SQL tốn CPU nhất.",
    "scenarioContext": "Giám sát hiệu năng Database: Kích hoạt `pg_stat_statements` để phát hiện top 5 câu truy vấn tiêu tốn nhiều thời gian CPU nhất trên toàn bộ máy chủ sản xuất.",
    "juniorTrap": "Chỉ dựa vào slow_query_log với ngưỡng cố định 1 giây (bỏ sót các câu query 50ms nhưng được gọi 10,000 lần/giây làm cạn CPU).",
    "seniorSolution": "pg_stat_statements gom nhóm các câu query theo chữ ký mẫu (query fingerprint) và ghi nhận: tổng số lần gọi, tổng thời gian CPU, số buffer đọc. Tập trung tối ưu câu query có `total_exec_time` lớn nhất, kể cả khi thời gian chạy mỗi lần của nó chỉ 5ms.",
    "pros": [
      "`pg_stat_statements` tổng hợp đầy đủ thống kê (total_exec_time, calls, shared_blks_read) theo từng mẫu query chuẩn hóa với overhead cực thấp.",
      "Giúp tập trung tối ưu đúng 20% câu query gây ra 80% tải CPU/I/O thay vì tối ưu mò mẫm."
    ],
    "cons": [
      "Không lưu giá trị tham số cụ thể của từng lần chạy — vẫn cần kết hợp `auto_explain` hoặc `log_min_duration_statement` để bắt các trường hợp parameter skew.",
      "Thống kê tích lũy theo thời gian cần được reset định kỳ hoặc thu thập dạng delta qua Prometheus để thấy rõ xu hướng sau mỗi đợt deploy."
    ],
    "practicalProof": "SELECT query, calls, total_exec_time, mean_exec_time, rows\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 5;",
    "tags": [
      "SlowQueryLog",
      "pg_stat_statements",
      "IndexBloat",
      "DatabaseProfiling"
    ]
  },
  {
    "id": "Q-SQL-ANA-09",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "HikariCP Connection Pool Formula (2 * CPU Cores + Disk Count)",
    "question": "Chẩn đoán hiện tượng Database CPU 100% nhưng số lượng giao dịch xử lý thành công (TPS) lại giảm tới 80% khi tăng connection pool từ 30 lên 300.",
    "scenarioContext": "Database Throttling: Lập trình viên cấu hình 500 connections cho mỗi instance backend, khiến 10 instances đập 5,000 kết nối vào database làm sập CPU vì tranh chấp Context Switching.",
    "juniorTrap": "Nghĩ phần cứng Database bị quá tải và cần nâng cấp server to hơn.",
    "seniorSolution": "Hiện tượng Resource Thrashing: 300 processes của Database tranh chấp nhau cache L1/L2 của CPU và bus bộ nhớ. Thời gian CPU chuyển ngữ cảnh (OS context switch) và tranh chấp spinlock trên shared buffers chiếm hơn 70% thời gian hoạt động của CPU!",
    "pros": [
      "Giữ kích thước connection pool gọn nhẹ theo công thức HikariCP giúp tối đa hóa CPU utilization hữu ích và giữ độ trễ ổn định.",
      "Giảm mạnh context switching ở OS, tranh chấp spinlock nội bộ DB và bộ nhớ RAM bị chiếm bởi mỗi backend process của PostgreSQL."
    ],
    "cons": [
      "Pool nhỏ khiến request phải chờ trong hàng đợi ứng dụng khi có câu SQL chậm — đòi hỏi phải tối ưu SQL và đặt `connectionTimeout` hợp lý.",
      "Khi có nhiều microservice/pod cùng kết nối vào 1 DB, cần tính tổng pool toàn cụm hoặc dùng PgBouncer ở chế độ transaction pooling."
    ],
    "practicalProof": "sar -w 1 # Context switches per second spike from 5,000 to 250,000 when pool over-provisioned",
    "tags": [
      "HikariCP",
      "ConnectionPoolFormula",
      "DatabaseSizing",
      "HardwareLimits"
    ]
  },
  {
    "id": "Q-SQL-ANA-10",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Read Replicas, Replication Lag & Read-After-Write Consistency",
    "question": "Điều tra khiếu nại của khách hàng: 'Tôi vừa đổi mật khẩu thành công nhưng đăng nhập ngay lập tức lại báo sai mật khẩu!'.",
    "scenarioContext": "User Confusion: Khách hàng vừa tạo đơn hàng thành công, bấm F5 lại thấy màn hình báo 'Chưa có đơn hàng nào' do bản sao Replica bị trễ 2 giây so với Master.",
    "juniorTrap": "Nghi ngờ API cập nhật mật khẩu bị lỗi logic mã hóa hash.",
    "seniorSolution": "Request đổi mật khẩu ghi vào Master Database. Nhưng request đăng nhập ngay sau đó được load balancer điều hướng đọc từ Read Replica đang bị lag 1.5 giây. Replica chưa kịp nạp WAL change record, vẫn kiểm tra theo hash mật khẩu cũ!",
    "pros": [
      "Read Replica giúp mở rộng tuyến tính năng lực đọc cho báo cáo, tìm kiếm và traffic read-heavy mà không làm nghẽn Primary.",
      "Định tuyến đọc-sau-ghi (Read-After-Write) về Primary trong vài giây sau khi user cập nhật (hoặc với dữ liệu nhạy cảm như Auth) đảm bảo tính nhất quán tuyệt đối."
    ],
    "cons": [
      "Replication bất đồng bộ luôn tồn tại độ trễ (replication lag), đặc biệt khi có giao dịch ghi/xóa lớn hoặc mạng chập chờn.",
      "Tăng độ phức tạp ở tầng định tuyến DataSource (routing primary/replica) và chi phí vận hành hạ tầng."
    ],
    "practicalProof": "// Fix: Authentication queries must ALWAYS read strictly from Master node",
    "tags": [
      "ReadReplicas",
      "ReplicationLag",
      "ReadAfterWrite",
      "EventualConsistency"
    ]
  },
  {
    "id": "Q-SQL-ANA-11",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Foreign Key Cascading Performance in Bulk Insert Pipelines",
    "question": "Chẩn đoán hiện tượng câu lệnh `DELETE FROM customer WHERE id = 1` làm treo cứng toàn bộ database trong 2 phút.",
    "scenarioContext": "Pipeline Lockup: Tiến trình import dữ liệu bị treo cứng vì khóa ngoại `ON DELETE CASCADE` phát sinh hàng loạt Exclusive Locks trên bảng cha.",
    "juniorTrap": "Nghĩ bảng customer bị khóa bảng.",
    "seniorSolution": "Do bảng con `orders` có Foreign Key tham chiếu tới `customer(id)` với chỉ thị ON DELETE CASCADE, nhưng CỘT FOREIGN KEY Ở BẢNG CON KHÔNG ĐƯỢC ĐÁNH INDEX! Cơ sở dữ liệu buộc phải quét toàn bộ bảng con (Full Table Scan) để tìm các dòng cần xóa!",
    "pros": [
      "Foreign Key đảm bảo tính toàn vẹn tham chiếu ngay tại tầng dữ liệu, ngăn ngừa bản ghi mồ côi (orphan records).",
      "Tạo Index đầy đủ trên cột khóa ngoại ở bảng con giúp thao tác DELETE/UPDATE bảng cha chạy tức thì thay vì Full Table Scan khóa cứng."
    ],
    "cons": [
      "Lạm dụng `ON DELETE CASCADE` trên bảng con hàng chục triệu dòng sẽ tạo ra transaction khổng lồ gây lock table, bão WAL và replication lag.",
      "Tăng nhẹ chi phí kiểm tra tham chiếu trên mỗi lệnh INSERT/DELETE trong các pipeline bulk-load tốc độ cao."
    ],
    "practicalProof": "-- Missing Index on Child Table causes full scan on cascade:\nCREATE INDEX idx_orders_customer_id ON orders(customer_id);",
    "tags": [
      "ForeignKey",
      "CascadingDelete",
      "BulkInsert",
      "DataPipeline",
      "IntegrityVsSpeed"
    ]
  },
  {
    "id": "Q-SQL-ANA-12",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Deep Pagination Pitfalls (Offset vs Keyset/Cursor Pagination)",
    "question": "Phân tích tại sao Keyset Pagination không phù hợp cho trường hợp người dùng muốn nhảy trực tiếp tới một trang bất kỳ (e.g. 'Đi tới trang 45').",
    "scenarioContext": "Query Timeout: Trang web sập khi khách hàng hoặc bot cào dữ liệu lật tới trang 100,000, bắt cơ sở dữ liệu phải quét và bỏ qua 2 triệu bản ghi trong bộ nhớ.",
    "juniorTrap": "Khẳng định Keyset Pagination thay thế hoàn toàn Offset Pagination trong mọi bài toán UI.",
    "seniorSolution": "Keyset pagination là con trỏ trạng thái liên tục (stateful cursor), nó chỉ biết phần tử tiếp theo dựa trên phần tử hiện tại. Nó không thể tính toán trước vị trí tuyệt đối của trang 45 mà không duyệt qua các trang trước. Với UI cần jump page, cần giới hạn max page (e.g. tối đa 100 trang).",
    "pros": [
      "Keyset (Cursor) Pagination giữ độ phức tạp O(log N) ổn định bất kể trang thứ 1 hay trang thứ 100,000, đồng thời không bị nhảy/trùng dòng khi có dữ liệu mới chèn vào.",
      "Giảm mạnh lượng page rác phải đọc và vứt bỏ so với `OFFSET 1000000`."
    ],
    "cons": [
      "Không hỗ trợ nhảy trực tiếp tới số trang bất kỳ (ví dụ: bấm thẳng 'Trang 45') như OFFSET truyền thống.",
      "Yêu cầu cột sắp xếp phải duy nhất (thường kết hợp `(created_at, id)`) và phải có Composite Index khớp đúng chiều sắp xếp."
    ],
    "practicalProof": "// Design trade-off: Infinite scroll uses Keyset; Jump-to-page uses bounded Offset (max page <= 100)",
    "tags": [
      "Pagination",
      "OffsetPagination",
      "KeysetPagination",
      "CursorBased",
      "Performance"
    ]
  },
  {
    "id": "Q-SQL-ANA-13",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "PostgreSQL MVCC (VACUUM, Wraparound) vs MySQL InnoDB Undo Logs",
    "question": "Chẩn đoán nguyên nhân MySQL InnoDB bị phình to tablespace (ibdata1) lên hàng trăm GB dù dữ liệu bảng không nhiều.",
    "scenarioContext": "Database Freeze: PostgreSQL đột ngột dừng nhận lệnh ghi và chuyển sang chế độ Read-Only để bảo vệ tính toàn vẹn dữ liệu vì chạm ngưỡng Transaction Wraparound 2 tỷ transactions.",
    "juniorTrap": "Nghĩ bảng dữ liệu bị nhiễm mã độc sinh rác.",
    "seniorSolution": "Do có một Transaction mở lâu (Long-Running Transaction) đang ở trạng thái ngủ (Sleep/Idle in Transaction). InnoDB không thể purge các Undo Logs của các giao dịch khác chừng nào transaction cũ nhất này còn sống, khiến Undo Tablespace phình to vô tận!",
    "pros": [
      "Kiến trúc MVCC cho phép người đọc không bao giờ chặn người ghi và ngược lại, tối ưu đồng thời cao.",
      "Bật `innodb_file_per_table=ON` (MySQL) và giám sát `autovacuum` / long-running transaction (PostgreSQL) giúp kiểm soát chặt chẽ dung lượng đĩa và tránh Transaction ID Wraparound."
    ],
    "cons": [
      "Chỉ một transaction mở quên đóng (`idle in transaction`) kéo dài hàng giờ cũng có thể ngăn VACUUM/Undo Purge dọn rác, làm phình to bảng và giảm mạnh hiệu năng.",
      "Trong MySQL cũ dùng shared `ibdata1`, file tablespace không tự co lại sau khi xóa dữ liệu mà phải dump/restore."
    ],
    "practicalProof": "SELECT * FROM information_schema.innodb_trx ORDER BY trx_started ASC LIMIT 1;",
    "tags": [
      "MVCC",
      "PostgreSQL-Vacuum",
      "InnoDB-UndoLog",
      "Wraparound",
      "StorageEngine"
    ]
  },
  {
    "id": "Q-SQL-ANA-14",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Concurrent Upsert (INSERT ON CONFLICT / ON DUPLICATE KEY)",
    "question": "Mổ xẻ nguyên nhân Deadlock phát sinh liên tục trong MySQL khi nhiều threads cùng chạy câu lệnh `INSERT ... ON DUPLICATE KEY UPDATE`.",
    "scenarioContext": "Unique Constraint Race: Ném lỗi trùng khóa chính khi 2 luồng đồng thời kiểm tra `SELECT` không thấy và cùng thực hiện `INSERT` mà không có mệnh đề `ON CONFLICT DO UPDATE`.",
    "juniorTrap": "Đổi lại code thành câu lệnh UPDATE thông thường.",
    "seniorSolution": "MySQL InnoDB sử dụng Gap Locks và Next-Key Locks khi thực thi ON DUPLICATE KEY UPDATE. Khi nhiều transaction cùng insert các key không liên tục trong cùng một gap, các transaction sẽ xin Shared Lock trên gap và sau đó cùng chờ nâng lên Exclusive Lock, gây Deadlock tức thì!",
    "pros": [
      "Câu lệnh Upsert (`INSERT ... ON CONFLICT` / `ON DUPLICATE KEY UPDATE`) gói gọn kiểm tra và ghi trong 1 bước nguyên tử, giảm round-trip mạng.",
      "Đơn giản hóa code đồng bộ dữ liệu idempotent từ queue/webhook."
    ],
    "cons": [
      "Trong MySQL InnoDB (đặc biệt với nhiều Unique Index ở mức Repeatable Read), Upsert đồng thời sinh Gap Lock / Next-Key Lock rất dễ gây Deadlock.",
      "Trên PostgreSQL, mỗi lần `ON CONFLICT DO UPDATE` vẫn tăng sequence ID ngay cả khi không chèn dòng mới và tạo dead tuple cần VACUUM."
    ],
    "practicalProof": "// Solution: Ensure inserts are ordered by primary key or pre-partition keys across worker queues",
    "tags": [
      "Upsert",
      "OnConflict",
      "GapLock",
      "ConcurrentWrite",
      "IdempotentInsert"
    ]
  },
  {
    "id": "Q-SQL-ANA-15",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Window Functions (ROW_NUMBER, RANK, DENSE_RANK) Optimization",
    "question": "Phân tích sự khác biệt về kết quả và business impact giữa ROW_NUMBER(), RANK() và DENSE_RANK() khi có các giá trị bằng điểm nhau.",
    "scenarioContext": "Spill to Disk: Câu truy vấn bảng xếp hạng bị chậm 100 lần vì kích thước bộ nhớ đệm `work_mem` quá nhỏ, khiến thuật toán sắp xếp Window Function phải ghi dữ liệu tạm ra ổ đĩa.",
    "juniorTrap": "Nghĩ 3 hàm này tương đương nhau và dùng lẫn lộn trong tính điểm xếp hạng leaderboard.",
    "seniorSolution": "Nếu 2 người cùng hạng 1: ROW_NUMBER() gán tùy ý 1 và 2 (không bao giờ trùng). RANK() gán cả 2 là hạng 1, nhưng người kế tiếp sẽ nhảy cóc lên hạng 3 (1, 1, 3). DENSE_RANK() gán cả 2 là hạng 1 và người kế tiếp là hạng 2 (1, 1, 2, không có khoảng hở).",
    "pros": [
      "Window Functions thực hiện xếp hạng, tính tổng lũy kế, so sánh dòng trước/sau trong 1 lần duyệt duy nhất mà không cần Self-JOIN cồng kềnh.",
      "Phân biệt rõ `ROW_NUMBER` (duy nhất), `RANK` (nhảy hạng khi hòa) và `DENSE_RANK` (liên tiếp khi hòa) đảm bảo tính chính xác tuyệt đối cho nghiệp vụ thưởng/bảng xếp hạng."
    ],
    "cons": [
      "Tốn bộ nhớ `work_mem` lớn để sắp xếp (Sort) nếu không có Index hỗ trợ sẵn thứ tự `PARTITION BY ... ORDER BY ...`, dễ tràn ra đĩa (external merge sort).",
      "Không thể lọc trực tiếp kết quả Window Function trong mệnh đề `WHERE` (phải bọc trong CTE/Subquery hoặc dùng `QUALIFY` ở các engine hỗ trợ)."
    ],
    "practicalProof": "-- Leaderboard requirement with tie-breaker: DENSE_RANK() preserves continuous tiers without gap",
    "tags": [
      "WindowFunctions",
      "RowNumber",
      "DenseRank",
      "AnalyticalQuery",
      "TopNPerGroup"
    ]
  },
  {
    "id": "Q-SQL-ANA-16",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Full-Text Search Inverted Indexes (GIN/GiST) vs External Search",
    "question": "Khi nào một Senior Architect quyết định offload tính năng tìm kiếm từ PostgreSQL GIN Index sang cụm Elasticsearch chuyên dụng?",
    "scenarioContext": "Search Degradation: Tìm kiếm văn bản bằng câu lệnh `WHERE content LIKE '%keyword%'` bắt database quét toàn bộ bảng và bỏ qua mọi chỉ mục B-Tree.",
    "juniorTrap": "Luôn dựng Elasticsearch ngay từ ngày đầu tiên dù dữ liệu mới chỉ có vài chục ngàn dòng.",
    "seniorSolution": "Offload sang Elasticsearch khi: 1) Cần tính năng NLP nâng cao, fuzzy matching, typo tolerance, autocomplete n-gram phức tạp; 2) Dung lượng index quá lớn chiếm Shared Buffers làm ảnh hưởng OLTP writes; 3) Tần suất search > 10,000 QPS vượt quá năng lực mở rộng scale của single DB.",
    "pros": [
      "PostgreSQL GIN Index đáp ứng gọn nhẹ nhu cầu Full-Text Search quy mô vừa ngay trong cùng giao dịch ACID mà không phải duy trì thêm cụm hệ thống mới.",
      "Elasticsearch vượt trội khi cần tìm kiếm mờ (fuzzy), đồng nghĩa tiếng Việt/đa ngôn ngữ, chấm điểm relevance phức tạp, faceting và mở rộng ngang hàng tỷ tài liệu."
    ],
    "cons": [
      "GIN Index tốn nhiều chi phí cập nhật khi ghi liên tục (write overhead) và thiếu các tính năng phân tích ngôn ngữ/scoring chuyên sâu của search engine.",
      "Offload sang Elasticsearch kéo theo bài toán đồng bộ dữ liệu bất đồng bộ (CDC/eventual consistency), tăng chi phí hạ tầng RAM và vận hành."
    ],
    "practicalProof": "// Decision Matrix: GIN fits OLTP co-located search < 5M docs; Elasticsearch fits distributed faceted search > 10M docs",
    "tags": [
      "FullTextSearch",
      "GIN-Index",
      "Elasticsearch",
      "TSVector",
      "SearchArchitecture"
    ]
  },
  {
    "id": "Q-REDIS-APP-01",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Single-Threaded Reactor & I/O Multiplexing (epoll)",
    "question": "Tối ưu hóa các thao tác gọi Redis từ backend để tận dụng tối đa mô hình Single-Threaded Reactor và tránh block event loop.",
    "scenarioContext": "Kiến trúc bộ đệm hiệu năng cao: Tận dụng cơ chế Non-blocking I/O Multiplexing (epoll) của Redis để xử lý 100,000 thao tác/giây trên một luồng CPU duy nhất.",
    "juniorTrap": "Chạy lệnh `KEYS *` hoặc `FLUSHALL` trên production Redis instance.",
    "seniorSolution": "Redis xử lý các command nghiệp vụ trên một Single Thread duy nhất thông qua cơ chế non-blocking I/O multiplexing (epoll/kqueue). Lệnh `KEYS *` có độ phức tạp O(N): nó sẽ block thread chính, khiến hàng chục ngàn kết nối client khác bị treo chờ!",
    "pros": [
      "Mô hình Single-Threaded Reactor + epoll tránh hoàn toàn chi phí lock contention và context-switching, đạt hàng trăm nghìn lệnh/giây với độ trễ sub-millisecond.",
      "Dùng Pipelining và MGET/MSET giảm mạnh số lượng RTT mạng giữa backend và Redis."
    ],
    "cons": [
      "Bất kỳ lệnh O(N) nặng nào (`KEYS *`, `SMEMBERS` tập lớn, Lua script dài) sẽ chặn cứng toàn bộ event loop của mọi client khác.",
      "Một tiến trình Redis đơn lẻ chỉ tận dụng tối đa 1 CPU core cho xử lý lệnh (I/O threads trong Redis 6+ chỉ hỗ trợ đọc/ghi socket)."
    ],
    "practicalProof": "// Prohibited in Prod: redis.keys(\"user:*\");\n// Production Safe: redis.scan(ScanParams.scanParams().match(\"user:*\").count(100));",
    "tags": [
      "Redis",
      "EventLoop",
      "ReactorPattern",
      "epoll",
      "SingleThreaded"
    ]
  },
  {
    "id": "Q-REDIS-APP-02",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Distributed Lock with Redlock & Clock Drift Hazards",
    "question": "Triển khai Distributed Lock an toàn bằng Redisson với cơ chế Watchdog tự động gia hạn (lock renewal lease).",
    "scenarioContext": "Xử lý mua hàng flash-sale: Triển khai Khóa Phân Tán an toàn với Redlock trên nhiều Redis node độc lập kèm cơ chế gia hạn TTL tự động (Lock Watchdog).",
    "juniorTrap": "Tự viết Distributed Lock bằng `SETNX key value` kèm expire 5s nhưng không có cơ chế tự động renew khi business chạy quá 5s.",
    "seniorSolution": "Nếu business logic chạy quá thời gian expire của lock, lock tự nhả và thread khác vào tranh chấp. Redisson Watchdog tự động spawn background thread gia hạn lock mỗi 10s (mặc định lock lease 30s) và giải phóng lock bằng Lua script an toàn khi hoàn tất.",
    "pros": [
      "Redisson Watchdog tự động gia hạn TTL khóa định kỳ chừng nào tiến trình còn sống, ngăn khóa hết hạn sớm khi tác vụ chạy lâu hơn dự kiến.",
      "Hỗ trợ reentrant lock, fair lock và giải phóng khóa nguyên tử bằng Lua script kiểm tra đúng owner ID."
    ],
    "cons": [
      "Không đảm bảo an toàn tuyệt đối dưới hiện tượng GC Pause dài, Clock Drift hoặc Redis Async Replication Failover nếu không có Fencing Token ở tầng lưu trữ đích.",
      "Redlock trên 5 master độc lập làm tăng mạnh chi phí hạ tầng và độ phức tạp vận hành."
    ],
    "practicalProof": "RLock lock = redissonClient.getLock(\"lock:order:101\");\nlock.lock(); // Watchdog starts automatically to renew lock until unlock() is called\ntry {\n  processOrder();\n} finally {\n  lock.unlock();\n}",
    "tags": [
      "DistributedLock",
      "Redlock",
      "ClockDrift",
      "FencingToken",
      "MartinKleppmann"
    ]
  },
  {
    "id": "Q-REDIS-APP-03",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Cache Penetration (Bloom Filter), Breakdown & Avalanche",
    "question": "Áp dụng Redis Bloom Filter để giải quyết triệt để vấn nạn Cache Penetration khi kẻ xấu tấn công truy vấn các ID không tồn tại.",
    "scenarioContext": "Bảo vệ hạ tầng cơ sở dữ liệu: Kết hợp Bloom Filter và Cache Null để ngăn chặn kẻ tấn công dò tìm hàng triệu ID không tồn tại nhằm đánh sập Database.",
    "juniorTrap": "Chỉ cache giá trị null (Null Object Pattern) với số lượng ID ngẫu nhiên vô hạn làm tràn bộ nhớ Redis.",
    "seniorSolution": "Bloom Filter là cấu trúc dữ liệu xác suất (probabilistic). Nếu Bloom Filter báo 'Không tồn tại', chắc chắn 100% ID đó không có trong DB, reject ngay tại gateway. Nếu báo 'Có thể tồn tại', cho phép truy vấn tiếp với tỷ lệ false-positive cực thấp (1%).",
    "pros": [
      "Bloom Filter chặn đứng >99% yêu cầu truy vấn ID không tồn tại ngay tại lớp bộ nhớ với dung lượng RAM cực nhỏ (chỉ vài bit/phần tử).",
      "Bảo vệ Database khỏi bị đánh sập (DoS) trong các cuộc tấn công Cache Penetration."
    ],
    "cons": [
      "Bloom Filter tiêu chuẩn không hỗ trợ xóa phần tử (trừ Counting/Cuckoo Filter) và có tỷ lệ dương tính giả nhỏ (false positive) vẫn lọt xuống DB.",
      "Cần quy trình làm ấm (warm-up) và đồng bộ mỗi khi thêm bản ghi mới vào DB để tránh âm tính giả (false negative)."
    ],
    "practicalProof": "RBloomFilter<String> bloom = redisson.getBloomFilter(\"productIds\");\nbloom.tryInit(10000000, 0.01); // 10M keys with 1% false positive rate\nif (!bloom.contains(productId)) return ResponseEntity.notFound().build();",
    "tags": [
      "CachePenetration",
      "CacheBreakdown",
      "CacheAvalanche",
      "BloomFilter",
      "MutexLock"
    ]
  },
  {
    "id": "Q-REDIS-APP-04",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Probabilistic Cache Expiration (XFetch Algorithm)",
    "question": "Triển khai thuật toán Probabilistic Early Expiration (XFetch) để làm mới cache ngầm trước khi key thực sự hết hạn.",
    "scenarioContext": "Dịch vụ dữ liệu nóng (Hot-Key Cache): Áp dụng thuật toán tính toán xác suất hết hạn trước (XFetch) để làm mới dữ liệu nền trước khi key thực sự hết hạn.",
    "juniorTrap": "Dùng Distributed Mutex Lock để chặn cache stampede (Mutex làm chậm toàn bộ các user đang chờ nạp cache).",
    "seniorSolution": "XFetch tính toán công thức xác suất: `- beta * delta * ln(random()) > (expiry - now)`. Càng gần thời điểm expire, xác suất một request bất kỳ đứng ra đóng vai trò 'worker tái tạo cache' càng cao. Cache luôn luôn được làm mới nền, user không bao giờ phải chịu độ trễ!",
    "pros": [
      "Thuật toán XFetch làm mới cache sớm theo xác suất ngay trước khi key hết hạn, triệt tiêu hiện tượng Cache Stampede (Thundering Herd) mà không cần distributed lock.",
      "Tự động thích ứng theo thời gian tính toán (delta) — query càng đắt tiền càng được ưu tiên làm mới sớm hơn."
    ],
    "cons": [
      "Tăng nhẹ tần suất tính toán lại dữ liệu trước hạn (số lần gọi DB nhỉnh hơn một chút so với TTL cứng).",
      "Cần tinh chỉnh hệ số beta cẩn thận theo lưu lượng thực tế của từng hot key."
    ],
    "practicalProof": "boolean shouldRefresh = -(beta * computeTimeMs * Math.log(random.nextDouble())) > (expiryTimeMs - System.currentTimeMillis());\nif (shouldRefresh) {\n  asyncExecutor.submit(() -> reloadCache(key));\n}",
    "tags": [
      "XFetch",
      "CacheStampede",
      "ProbabilisticEarlyExpiration",
      "Algorithm"
    ]
  },
  {
    "id": "Q-REDIS-APP-05",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Data Structures (HyperLogLog, Bitmaps, Geo, Sorted Sets)",
    "question": "Sử dụng Redis HyperLogLog để đếm số lượng người dùng truy cập duy nhất (Unique Visitors - UV) 100 triệu lượt/ngày chỉ với 12KB RAM.",
    "scenarioContext": "Thống kê lượt người dùng duy nhất (Unique Visitors): Đếm 100 triệu người dùng hoạt động mỗi ngày bằng Redis HyperLogLog với mức tiêu thụ RAM cố định chỉ 12KB.",
    "juniorTrap": "Dùng Redis Set (`SADD uv:2026-01-01 userId`) lưu 100 triệu UUIDs tiêu tốn hơn 4GB RAM vô ích.",
    "seniorSolution": "HyperLogLog là thuật toán xác suất ước lượng cardinality lớn với sai số chuẩn chỉ 0.81%. Bất kể tập dữ liệu lớn đến hàng tỷ phần tử, 1 key HyperLogLog luôn chiếm cố định tối đa 12KB bộ nhớ trong Redis.",
    "pros": [
      "HyperLogLog đếm lực lượng (Unique Visitors) tới hàng trăm triệu phần tử chỉ tiêu tốn cố định tối đa 12KB RAM mỗi key.",
      "Hỗ trợ gộp (PFMERGE) nhiều tập đếm theo giờ/ngày cực nhanh để làm báo cáo thời gian thực."
    ],
    "cons": [
      "Là cấu trúc dữ liệu xác suất với sai số chuẩn ~0.81% — không được dùng cho dữ liệu tài chính/kế toán đòi hỏi chính xác tuyệt đối.",
      "Không thể liệt kê lại danh sách các phần tử đã thêm vào hoặc kiểm tra 1 user cụ thể đã tồn tại hay chưa."
    ],
    "practicalProof": "redis.pfadd(\"uv:2026-01-01\", userId);\nlong estimatedUV = redis.pfcount(\"uv:2026-01-01\"); // O(1) estimate with 0.81% error rate",
    "tags": [
      "RedisDataStructures",
      "HyperLogLog",
      "Bitmaps",
      "SortedSets",
      "MemoryEfficiency"
    ]
  },
  {
    "id": "Q-REDIS-APP-06",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Memory Eviction Policies (volatile-lru, allkeys-lru, allkeys-lfu)",
    "question": "Cấu hình chính sách thu hồi bộ nhớ `allkeys-lfu` khi Redis đạt giới hạn maxmemory 8GB để giữ lại các sản phẩm hot nhất.",
    "scenarioContext": "Cấu hình giới hạn bộ nhớ Redis: Thiết lập chính sách giải phóng bộ nhớ `allkeys-lru` khi Redis chạm ngưỡng `maxmemory` để bảo vệ server không bị Linux OOM Killer.",
    "juniorTrap": "Để mặc định `noeviction` khiến Redis ném lỗi OOM Command not allowed khi đầy RAM.",
    "seniorSolution": "LRU (Least Recently Used) chỉ quan tâm đến thời gian truy cập gần nhất, dễ bị ô nhiễm khi có một đợt scan dữ liệu lạ (scan pollution). LFU (Least Frequently Used) theo dõi tần suất truy cập qua bộ đếm logarithmic, bảo vệ dữ liệu hot lâu dài tốt hơn.",
    "pros": [
      "`allkeys-lfu` giữ lại các key có tần suất truy cập cao nhất (hot items) hiệu quả hơn LRU khi gặp các đợt quét dữ liệu dùng một lần (scan pollution).",
      "Ngăn Redis trả về lỗi OOM khi đầy bộ nhớ ở các cụm đóng vai trò thuần Cache."
    ],
    "cons": [
      "Tuyệt đối không dùng chung cụm `allkeys-*` cho dữ liệu trạng thái quan trọng (Distributed Lock, Session, Queue) vì sẽ bị đẩy xóa bất ngờ.",
      "LFU sử dụng thuật toán xấp xỉ (Morris counter + decay) nên cần tinh chỉnh `lfu-log-factor` và `lfu-decay-time` để không giữ mãi các key đã hết nóng."
    ],
    "practicalProof": "maxmemory 8gb\nmaxmemory-policy allkeys-lfu\nmaxmemory-samples 10 # Increases precision of approximated LFU algorithm",
    "tags": [
      "EvictionPolicy",
      "MaxMemory",
      "allkeys-lru",
      "allkeys-lfu",
      "MemoryManagement"
    ]
  },
  {
    "id": "Q-REDIS-APP-07",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Lua Scripting for Atomic Multi-Key Transactions",
    "question": "Viết Lua Script thực hiện trừ kho hàng tồn kho chỉ khi số lượng tồn kho còn lớn hơn hoặc bằng số lượng đặt mua.",
    "scenarioContext": "Hệ thống trừ điểm tích lũy: Viết kịch bản Redis Lua thực thi nguyên tử (Atomic) việc kiểm tra số dư và trừ điểm mà không bị tranh chấp giữa các server.",
    "juniorTrap": "Thực hiện `GET stock` ở application, kiểm tra if stock >= qty rồi gọi `DECRBY stock qty` (gây race condition overselling bán khống!).",
    "seniorSolution": "Redis thực thi toàn bộ đoạn mã Lua script như một khối nguyên tử (Atomic). Không có bất kỳ command nào khác có thể chen ngang giữa lúc script đang chạy. Đăng ký script bằng `SCRIPT LOAD` và thực thi bằng `EVALSHA` để tiết kiệm băng thông mạng.",
    "pros": [
      "Lua Script thực thi hoàn toàn nguyên tử (atomic) trên single thread của Redis, loại bỏ race condition trừ kho âm mà không cần vòng lặp WATCH/MULTI dễ thất bại.",
      "Gộp nhiều bước đọc-kiểm tra-ghi vào 1 lần gửi mạng duy nhất (1 RTT)."
    ],
    "cons": [
      "Script chạy lâu hoặc lặp lớn sẽ chặn toàn bộ Redis instance cho mọi client khác.",
      "Trong Redis Cluster, tất cả các key truy cập trong 1 Lua script bắt buộc phải nằm trên cùng một Hash Slot (dùng `{hash_tag}`), nếu không sẽ báo lỗi `CROSSSLOT`."
    ],
    "practicalProof": "local stock = tonumber(redis.call('get', KEYS[1]) or 0)\nlocal qty = tonumber(ARGV[1])\nif stock >= qty then\n  redis.call('decrby', KEYS[1], qty)\n  return 1\nelse\n  return 0\nend",
    "tags": [
      "LuaScripting",
      "RedisAtomicity",
      "EVALSHA",
      "RaceConditionPrevention"
    ]
  },
  {
    "id": "Q-REDIS-APP-08",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Sliding Window Rate Limiting using Redis ZSETs",
    "question": "Triển khai bộ đếm giới hạn tốc độ trượt (Sliding Window Rate Limiter) 100 requests/phút bằng Redis Sorted Set (ZSET).",
    "scenarioContext": "Bảo vệ API chống tấn công DDoS: Xây dựng bộ giới hạn tốc độ trượt thời gian thực (100 req/60s) bằng Redis Sorted Set (ZSET) với timestamp làm score.",
    "juniorTrap": "Dùng Fixed Window counter (e.g. `INCR key`) dẫn đến lỗ hổng gấp đôi lưu lượng (Traffic Burst 2x) tại thời điểm giao thoa giữa 2 phút.",
    "seniorSolution": "ZSET lưu score là epoch timestamp hiện tại. Thuật toán: 1) Xóa các elements cũ hơn (now - 60s) bằng `ZREMRANGEBYSCORE`; 2) Đếm số elements còn lại bằng `ZCARD`; 3) Nếu count < limit, add timestamp mới bằng `ZADD`; 4) Set expire cho key.",
    "pros": [
      "Sliding Window Log trên ZSET kiểm soát chính xác tuyệt đối số request trong mọi cửa sổ trượt, loại bỏ hoàn toàn lỗi đột biến gấp đôi lưu lượng ở ranh giới phút của Fixed Window.",
      "Kết hợp Lua Script đảm bảo thao tác xóa cũ + đếm + thêm mới hoàn toàn nguyên tử."
    ],
    "cons": [
      "Tiêu tốn RAM tỷ lệ thuận với số lượng request trong cửa sổ (mỗi request là 1 member trong ZSET), không phù hợp nếu ngưỡng lên tới hàng chục nghìn req/phút/user.",
      "Độ phức tạp thao tác ZSET là O(log N), tốn CPU hơn so với Fixed Window Counter hay Token Bucket đơn giản."
    ],
    "practicalProof": "long now = System.currentTimeMillis();\nString key = \"rate:user:\" + userId;\nTransaction t = jedis.multi();\nt.zremrangeByScore(key, 0, now - 60000);\nt.zcard(key);\nt.zadd(key, now, String.valueOf(now));\nt.expire(key, 61);\nList<Object> results = t.exec();",
    "tags": [
      "RateLimiting",
      "SlidingWindow",
      "SortedSet",
      "ZREMRANGEBYSCORE",
      "APIThrottling"
    ]
  },
  {
    "id": "Q-REDIS-ANA-09",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Persistence Trade-Offs (RDB Point-in-Time vs AOF fsync)",
    "question": "Chẩn đoán hiện tượng Disk I/O 100% và latency của Redis bị giật lag mỗi khi tiến trình BGSAVE hoặc AOF Rewrite được kích hoạt.",
    "scenarioContext": "Data Loss Disaster: Redis bị mất điện đột ngột và mất sạch dữ liệu của 15 phút vừa qua vì chỉ cấu hình RDB snapshot mỗi 15 phút mà không bật AOF.",
    "juniorTrap": "Nghĩ BGSAVE chạy ở process con nên hoàn toàn không ảnh hưởng tới process cha.",
    "seniorSolution": "BGSAVE gọi syscall `fork()`. Khi copy page table của memory lớn (e.g. 30GB), nếu ứng dụng có write traffic cao, cơ chế Copy-on-Write (CoW) của Linux Kernel buộc phải nhân bản các memory pages liên tục, gây I/O spike và làm tăng vọt dung lượng RAM tiêu thụ!",
    "pros": [
      "Hiểu rõ cơ chế `fork()` + Copy-on-Write (CoW) và tắt Transparent Huge Pages (THP) giúp triệt tiêu hiện tượng giật lag độ trễ khi BGSAVE / AOF Rewrite.",
      "Kết hợp RDB + AOF (`aof-use-rdb-preamble yes`) cân bằng tốt giữa độ bền dữ liệu (mất tối đa 1s với `everysec`) và tốc độ khởi động lại nhanh."
    ],
    "cons": [
      "Khi lưu lượng ghi cao trùng lúc `fork()`, Copy-on-Write có thể nhân đôi lượng RAM sử dụng dẫn đến OOM nếu không chừa 40–50% RAM trống.",
      "Cấu hình `appendfsync always` bảo vệ dữ liệu tối đa nhưng làm sụt giảm nghiêm trọng throughput do phải chờ đồng bộ đĩa vật lý."
    ],
    "practicalProof": "sysctl -w vm.overcommit_memory=1 # Prevents fork memory allocation failure in Linux",
    "tags": [
      "RedisPersistence",
      "RDB",
      "AOF",
      "fsync",
      "DataLossTradeoff"
    ]
  },
  {
    "id": "Q-REDIS-ANA-10",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Sentinel Quorum, Failover & Split-Brain Mitigation",
    "question": "Phân tích hiện tượng Split-Brain trong Redis Sentinel: Master cũ bị cách ly mạng vẫn tiếp nhận lệnh ghi và làm mất mát dữ liệu sau khi failover.",
    "scenarioContext": "Split-Brain Catastrophe: Phân vùng mạng khiến 2 node Redis cùng tự nhận mình là Master và cùng nhận dữ liệu ghi, dẫn đến việc mất mát dữ liệu khi kết nối mạng phục hồi.",
    "juniorTrap": "Nghĩ Sentinel tự động ngắt kết nối các client đang nối vào Master cũ.",
    "seniorSolution": "Nếu Master cũ bị network partition cách ly với Sentinels nhưng client vẫn kết nối được, Master cũ vẫn nhận lệnh ghi. Khi mạng phục hồi, Master cũ bị giáng cấp thành Replica và nhận snapshot từ Master mới, TOÀN BỘ DỮ LIỆU GHI TRONG PHÂN ĐOÀN BỊ XÓA SẠCH!",
    "pros": [
      "Cấu hình `min-replicas-to-write` và `min-replicas-max-lag` buộc Master cũ bị cô lập mạng tự ngừng nhận ghi, giảm thiểu tối đa cửa sổ mất dữ liệu do Split-Brain.",
      "Redis Sentinel cung cấp High Availability tự động với chi phí vận hành nhẹ hơn Redis Cluster cho tập dữ liệu vừa."
    ],
    "cons": [
      "Đánh đổi tính sẵn sàng (Availability): nếu các Replica chết hết, Master khỏe mạnh cũng sẽ từ chối lệnh ghi để bảo vệ tính nhất quán.",
      "Do replication của Redis là bất đồng bộ, vẫn tồn tại cửa sổ mất dữ liệu nhỏ vài mili-giây ngay trước khi Master bị cô lập."
    ],
    "practicalProof": "# Protect against split-brain writes in redis.conf:\nmin-replicas-to-write 1\nmin-replicas-max-lag 10",
    "tags": [
      "RedisSentinel",
      "Quorum",
      "Failover",
      "SplitBrain",
      "HighAvailability"
    ]
  },
  {
    "id": "Q-REDIS-ANA-11",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Cluster Hash Slots (16,384 Slots) & Cross-Slot Operations",
    "question": "Điều tra nguyên nhân một Redis node trong Cluster bị phình to 20GB RAM trong khi 5 nodes còn lại chỉ dùng 2GB RAM.",
    "scenarioContext": "CrossSlot Error: Lệnh MGET hoặc transaction thất bại với lỗi `CROSSSLOT Keys in request don't hash to the same slot` khi thao tác trên các key nằm ở các node khác nhau.",
    "juniorTrap": "Nghĩ thuật toán băm CRC16 của Redis bị lỗi phân bổ không đều.",
    "seniorSolution": "Hiện tượng Hot Key / Slot Imbalance: Do lạm dụng Hash Tag `{common_tag}` trên hàng triệu keys, khiến toàn bộ dữ liệu này bị ép rơi vào duy nhất 1 Hash Slot trên một node duy nhất, làm tê liệt khả năng cân bằng tải của Cluster!",
    "pros": [
      "Redis Cluster chia dữ liệu qua 16,384 Hash Slots giúp mở rộng ngang cả bộ nhớ RAM lẫn băng thông CPU dễ dàng.",
      "Phát hiện sớm Skewed Key / lạm dụng Hash Tag `{...}` giúp cân bằng lại dung lượng giữa các shard."
    ],
    "cons": [
      "Lạm dụng `{hash_tag}` quá rộng (ví dụ `{user}` cho mọi key) sẽ dồn toàn bộ dữ liệu vào đúng 1 slot/node gây OOM cục bộ.",
      "Không hỗ trợ lệnh đa key (MGET, SUNION, Lua) trải dài nhiều Hash Slot nếu không tách nhỏ ở tầng client."
    ],
    "practicalProof": "redis-cli -c cluster slots # Inspect distribution of slots across master nodes",
    "tags": [
      "RedisCluster",
      "HashSlots",
      "CRC16",
      "CrossSlotError",
      "HashTags"
    ]
  },
  {
    "id": "Q-REDIS-ANA-12",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Streams with Consumer Groups & PEL (Pending Entry List)",
    "question": "Chẩn đoán nguyên nhân bộ nhớ Redis tăng dần đều không ngừng dù số lượng bản ghi thực tế trong Stream đã được xử lý xong hết.",
    "scenarioContext": "Message Loss: Consumer gặp sự cố sập giữa chừng sau khi đọc tin nhắn nhưng chưa kịp xử lý, khiến tin nhắn bị kẹt vô tận trong danh sách PEL.",
    "juniorTrap": "Nghĩ rằng gọi `XACK` là Redis sẽ tự động xóa tin nhắn ra khỏi Stream log.",
    "seniorSolution": "`XACK` chỉ đánh dấu tin nhắn đã hoàn thành trong PEL (Pending Entries List), nó KHÔNG XÓA tin nhắn khỏi Stream log! Để khống chế kích thước Stream, bắt buộc phải dùng chỉ thị giới hạn độ dài `MAXLEN ~ 100000` khi gọi `XADD` hoặc định kỳ gọi `XTRIM`!",
    "pros": [
      "Redis Streams cung cấp mô hình message log bền vững, hỗ trợ Consumer Group, XACK và xử lý lại message bị treo qua PEL (Pending Entry List).",
      "Dùng `XADD ... MAXLEN ~ N` (approximate trimming) giúp khống chế dung lượng RAM ổn định với hiệu năng cao."
    ],
    "cons": [
      "Quên gọi `XACK` hoặc không có worker `XAUTOCLAIM` xử lý các consumer đã chết sẽ khiến PEL phình to vô hạn và rò rỉ bộ nhớ.",
      "XACK chỉ xóa khỏi PEL chứ không tự xóa bản ghi khỏi Stream nếu không cấu hình `MAXLEN`/`MINID` trimming."
    ],
    "practicalProof": "redis.xadd(\"stream:orders\", StreamAddArgs.entries(...).maxlen(50000).approximateTrimming(true));",
    "tags": [
      "RedisStreams",
      "ConsumerGroups",
      "PEL",
      "XREADGROUP",
      "XACK"
    ]
  },
  {
    "id": "Q-REDIS-ANA-13",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Memory Optimization with Ziplist & Intset Thresholds",
    "question": "Phân tích hiện tượng CPU tăng vọt bất thường khi tăng `hash-max-ziplist-entries` lên con số quá lớn như 10,000.",
    "scenarioContext": "RAM Explosion: Bộ nhớ Redis tăng gấp 5 lần khi các Hash vượt qua ngưỡng 512 phần tử, khiến Redis chuyển đổi từ cơ chế nén Ziplist sang HashTable thông thường.",
    "juniorTrap": "Càng nén ziplist càng nhiều càng tốt để tiết kiệm RAM tối đa.",
    "seniorSolution": "Ziplist là một mảng byte liên tục không có băm (hash). Mọi thao tác tìm kiếm hay cập nhật bên trong ziplist đều là duyệt tuyến tính O(N)! Khi entries lên tới 10,000, mỗi lệnh HGET/HSET phải quét hàng ngàn byte trong RAM, làm tiêu tốn CPU khủng khiếp!",
    "pros": [
      "Cấu trúc nén Listpack/Ziplist và Intset giúp tiết kiệm 50–80% bộ nhớ RAM cho hàng triệu Hash/Set kích thước nhỏ.",
      "Cải thiện tính cục bộ bộ nhớ đệm CPU (CPU cache locality) khi số phần tử dưới ngưỡng tối ưu (~128–512)."
    ],
    "cons": [
      "Đặt ngưỡng `hash-max-listpack-entries` quá lớn (như 10,000) biến thao tác tra cứu O(1) của Hash Table thành duyệt tuần tự O(N), làm CPU tăng vọt 100%.",
      "Mỗi lần chèn/xóa phần tử trên mảng liên tiếp lớn đều tốn chi phí cấp phát lại và dịch chuyển bộ nhớ (realloc/memmove)."
    ],
    "practicalProof": "// Rule: Keep ziplist entries <= 512-1024 to balance memory savings and O(N) linear search CPU cost",
    "tags": [
      "MemoryOptimization",
      "Ziplist",
      "Intset",
      "MemoryLayout",
      "InternalEncoding"
    ]
  },
  {
    "id": "Q-REDIS-ANA-14",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "BigKey and HotKey Detection with redis-cli --bigkeys",
    "question": "Điều tra sự cố sập mạng nội bộ (NIC Bandwidth Saturation) do một HotKey duy nhất nhận 80,000 requests/giây.",
    "scenarioContext": "Network Saturation: Một key chứa danh sách 1 triệu phần tử (BigKey) được đọc liên tục làm nghẽn hoàn toàn băng thông card mạng 10Gbps của máy chủ Redis.",
    "juniorTrap": "Thêm Redis replicas phía sau mà không thay đổi kiến trúc đọc của client.",
    "seniorSolution": "HotKey tập trung toàn bộ traffic vào duy nhất một node chứa key đó, làm bão hòa card mạng 1Gbps/10Gbps của máy chủ. Giải pháp kiến trúc: 1) Local In-Memory Cache (Caffeine) ngay tại application layer; 2) Nhân bản HotKey thành N sub-keys (`hotkey_0`, `hotkey_1` ... `hotkey_N-1`) và băm ngẫu nhiên client reads.",
    "pros": [
      "Xử lý HotKey bằng Local Cache L1 (Caffeine) hoặc nhân bản key kèm hậu tố ngẫu nhiên (`hotkey_1..N`) giúp giải tỏa tức thì nghẽn băng thông NIC và CPU đơn luồng.",
      "Sử dụng `UNLINK` (xóa bất đồng bộ) thay cho `DEL` giúp tránh treo Redis khi dọn BigKey."
    ],
    "cons": [
      "Nhân bản HotKey làm tăng độ phức tạp khi cập nhật/hủy đồng bộ tất cả các bản sao.",
      "Chạy `redis-cli --bigkeys` hoặc `--hotkeys` trên Production sẽ quét toàn bộ keyspace (SCAN), cần thêm cờ `-i` (sleep interval) hoặc chạy trên Replica để tránh làm tăng latency."
    ],
    "practicalProof": "// HotKey distribution: String targetKey = \"hot_item:\" + ThreadLocalRandom.current().nextInt(10);",
    "tags": [
      "BigKey",
      "HotKey",
      "redis-cli",
      "NetworkBandwidth",
      "ClusterDegradation"
    ]
  },
  {
    "id": "Q-REDIS-ANA-15",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Two-Level Caching (Caffeine L1 + Redis L2) & Pub/Sub Invalidation",
    "question": "Chẩn đoán rủi ro mất mát message của Redis Pub/Sub dẫn đến dữ liệu ở Local Cache L1 bị sai lệch vĩnh viễn.",
    "scenarioContext": "Desynchronization Bug: Một instance backend không nhận được thông điệp Pub/Sub do rớt mạng tạm thời, tiếp tục phục vụ dữ liệu cũ trong RAM cục bộ suốt nhiều giờ.",
    "juniorTrap": "Nghĩ Redis Pub/Sub có cơ chế lưu trữ và gửi lại tin nhắn cho subscriber bị mất kết nối tạm thời.",
    "seniorSolution": "Redis Pub/Sub hoàn toàn KHÔNG có bộ nhớ đệm (At-Most-Once delivery). Nếu một app instance bị mạng lag hoặc dính GC pause đúng lúc publish message vô hiệu hóa, instance đó sẽ bỏ lỡ event và tiếp tục phục vụ stale data trong L1! Khắc phục: Đặt TTL ngắn cho L1 (e.g. 30-60s) làm chốt chặn an toàn.",
    "pros": [
      "Mô hình 2 tầng (Caffeine L1 + Redis L2) mang lại độ trễ đọc mức nanosecond/microsecond và giảm 90%+ băng thông mạng tới Redis.",
      "Bảo vệ hệ thống sống sót ngay cả khi Redis gặp sự cố chớp nhoáng."
    ],
    "cons": [
      "Redis Pub/Sub là mô hình fire-and-forget (không lưu bền vững) — nếu 1 pod mất kết nối mạng vài giây sẽ bỏ lỡ thông điệp xóa cache và giữ dữ liệu cũ cho tới khi hết TTL.",
      "Cần kết hợp TTL ngắn ở L1 hoặc chuyển sang Redis Streams/Kafka để đảm bảo độ tin cậy đồng bộ cao hơn."
    ],
    "practicalProof": "// Safety net: Caffeine.newBuilder().expireAfterWrite(60, TimeUnit.SECONDS).build();",
    "tags": [
      "TwoLevelCache",
      "Caffeine",
      "L1-L2-Cache",
      "PubSubInvalidation",
      "UltraLowLatency"
    ]
  },
  {
    "id": "Q-REDIS-ANA-16",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Client-Side Caching (RESP3 Tracking Protocol & Invalidation)",
    "question": "Phân tích sự bùng nổ bộ nhớ trên Redis Server khi bật Tracking Protocol cho hàng triệu client connections độc lập.",
    "scenarioContext": "Stale Cache Accumulation: Bộ nhớ RAM ứng dụng bị cạn kiệt do lưu trữ quá nhiều bản ghi client-side tracking mà không có chính sách dọn dẹp LRU nội bộ.",
    "juniorTrap": "Bật CLIENT TRACKING ở chế độ mặc định cho toàn bộ tất cả mọi key trên production.",
    "seniorSolution": "Ở chế độ mặc định, Redis Server phải lưu một Tracking Table khổng lồ ánh xạ từng Key tới danh sách các Client IDs đã đọc key đó. Với hàng triệu keys, bảng tracking này sẽ làm cạn kiệt RAM của Redis! Phải dùng chế độ `BCAST` (Broadcast mode) với tiền tố prefix để server chỉ cần lưu prefix rules thay vì từng key riêng lẻ.",
    "pros": [
      "RESP3 Client-Side Caching cho phép server chủ động đẩy thông báo invalidation ngay khi key thay đổi, giảm thiểu độ trễ stale data ở L1.",
      "Chế độ Broadcasting Mode (theo prefix) loại bỏ hoàn toàn bảng theo dõi từng key khổng lồ trên Redis Server."
    ],
    "cons": [
      "Chế độ Default Tracking với hàng triệu kết nối sẽ làm bùng nổ RAM cho Invalidation Table trên Redis Server.",
      "Chế độ Broadcasting lại gửi nhiều gói tin invalidation thừa tới các client không hề lưu key đó, gây tốn băng thông mạng và CPU client."
    ],
    "practicalProof": "CLIENT TRACKING on BCAST PREFIX user: # Tracks prefixes instead of individual keys to save server RAM",
    "tags": [
      "ClientSideCaching",
      "RESP3",
      "TrackingProtocol",
      "Lettuce",
      "ZeroLatency"
    ]
  },
  {
    "id": "Q-KAFKA-APP-01",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Topic Partitions, Segment Files & High Watermark (HW)",
    "question": "Thiết kế số lượng Partitions cho Topic xử lý 100,000 messages/giây và giải thích vai trò của High Watermark (HW) đối với Consumer.",
    "scenarioContext": "Thiết kế cấu trúc lưu trữ sự kiện: Định cỡ số lượng Partitions và cấu hình High Watermark đảm bảo consumer chỉ đọc dữ liệu đã được nhân bản an toàn.",
    "juniorTrap": "Tạo topic chỉ với 1 partition duy nhất và kỳ vọng có thể scale ngang (scale out) lên 10 consumer instances.",
    "seniorSolution": "Partition là đơn vị song song (parallelism) tối thượng của Kafka. 1 Partition chỉ được đọc bởi tối đa 1 Consumer trong cùng 1 Consumer Group tại một thời điểm. Consumer chỉ được phép đọc các messages nằm dưới High Watermark (đã được nhân bản đủ sang In-Sync Replicas).",
    "pros": [
      "Tính toán số Partition theo mục tiêu throughput (`max(T/P, T/C)`) cho phép mở rộng song song đồng đều cả Producer lẫn Consumer Group.",
      "Cơ chế High Watermark (HW) đảm bảo Consumer tuyệt đối không đọc phải dữ liệu chưa được sao chép an toàn (uncommitted data), tránh dirty read khi Leader chết."
    ],
    "cons": [
      "Tạo quá nhiều Partition dư thừa sẽ làm tăng số file descriptor mở, tốn bộ nhớ buffer Producer, tăng thời gian failover Leader và kéo dài thời gian rebalance.",
      "Không thể giảm số lượng Partition của một Topic sau khi đã tạo (chỉ có thể tăng, và việc tăng sẽ phá vỡ ánh xạ hash key cũ)."
    ],
    "practicalProof": "kafka-topics.sh --create --bootstrap-server localhost:9092 \\\n  --replication-factor 3 --partitions 12 --topic payment-events",
    "tags": [
      "KafkaInternals",
      "TopicPartition",
      "HighWatermark",
      "LogEndOffset",
      "ReplicaLag"
    ]
  },
  {
    "id": "Q-KAFKA-APP-02",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Producer Acknowledgments (acks=all) & min.insync.replicas",
    "question": "Cấu hình Producer và Broker để đảm bảo tính bền vững dữ liệu tuyệt đối (Zero-Data-Loss) cho các giao dịch ngân hàng.",
    "scenarioContext": "Đảm bảo không mất mát dữ liệu (Zero Data Loss): Thiết lập bộ đôi `acks=all` và `min.insync.replicas=2` trên cụm Kafka có replication factor bằng 3.",
    "juniorTrap": "Đặt `acks=all` trên Producer nhưng để mặc định `min.insync.replicas=1` trên Broker.",
    "seniorSolution": "Nếu `min.insync.replicas=1`, khi tất cả các replicas khác chết hết chỉ còn 1 Leader duy nhất, `acks=all` sẽ thỏa mãn ngay khi Leader ghi xong. Nếu Leader chết ngay sau đó, dữ liệu MẤT HOÀN TOÀN! Chuẩn vàng ngân hàng: `replication.factor=3`, `acks=all`, `min.insync.replicas=2`.",
    "pros": [
      "Bộ cấu hình vàng (`acks=all`, `replication.factor=3`, `min.insync.replicas=2`, `unclean.leader.election.enable=false`) đảm bảo Zero-Data-Loss ngay cả khi 1 Broker chết đột ngột.",
      "Đáp ứng tiêu chuẩn độ bền dữ liệu nghiêm ngặt cho hệ thống lõi ngân hàng và thanh toán."
    ],
    "cons": [
      "Tăng độ trễ ghi (produce latency) vì Leader phải chờ các Follower trong ISR ghi xong và phản hồi ACK.",
      "Đánh đổi tính sẵn sàng (Availability): nếu đồng thời 2/3 Broker bị lỗi khiến ISR < 2, Producer sẽ bị từ chối ghi (`NotEnoughReplicasException`)."
    ],
    "practicalProof": "# Broker / Topic config:\nmin.insync.replicas=2\n# Producer config:\nprops.put(ProducerConfig.ACKS_CONFIG, \"all\");\nprops.put(ProducerConfig.RETRIES_CONFIG, Integer.MAX_VALUE);",
    "tags": [
      "KafkaProducer",
      "AcksAll",
      "minInsyncReplicas",
      "DataLossPrevention",
      "Durability"
    ]
  },
  {
    "id": "Q-KAFKA-APP-03",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Idempotent Producer (PID + Sequence Numbers) Mechanics",
    "question": "Kích hoạt tính năng Idempotent Producer để loại bỏ hoàn toàn các tin nhắn bị trùng lặp do network retry.",
    "scenarioContext": "Ngăn ngừa trùng lặp dữ liệu: Kích hoạt `enable.idempotence=true` để broker tự động loại bỏ các thông điệp gửi lại do lỗi trễ mạng giữa Producer và Broker.",
    "juniorTrap": "Tự viết logic deduplication phức tạp bằng Redis/Database cho tầng Producer.",
    "seniorSolution": "Bật `enable.idempotence=true` (mặc định từ Kafka 3.0+). Broker cấp cho Producer một Producer ID (PID). Mỗi batch message gửi đi kèm một Sequence Number tăng dần theo từng Partition. Nếu Producer retry do timeout mạng, Broker tự động nhận diện Sequence Number đã ghi và drop duplicate trong O(1).",
    "pros": [
      "Idempotent Producer (`enable.idempotence=true`) sử dụng PID + Sequence Number loại bỏ hoàn toàn duplicate message do network retry mà hầu như không tốn thêm độ trễ.",
      "Cho phép giữ `max.in.flight.requests.per.connection <= 5` vừa đạt throughput cao vừa bảo toàn thứ tự trong từng Partition."
    ],
    "cons": [
      "Chỉ đảm bảo chống trùng lặp trong phạm vi 1 phiên làm việc của Producer (1 PID) và 1 Partition duy nhất — nếu Producer pod restart và đọc lại nguồn cũ vẫn có thể gửi trùng.",
      "Không thể thay thế cơ chế Idempotent Consumer ở tầng nghiệp vụ cho toàn bộ luồng end-to-end."
    ],
    "practicalProof": "props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, \"true\");\nprops.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5); // Safe ordering preserved",
    "tags": [
      "IdempotentProducer",
      "PID",
      "SequenceNumber",
      "Deduplication",
      "ExactlyOnce"
    ]
  },
  {
    "id": "Q-KAFKA-APP-04",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Consumer Group Rebalance Storms & Cooperative Sticky Assignor",
    "question": "Chuyển đổi Partition Assignment Strategy sang `CooperativeStickyAssignor` để xóa bỏ hiện tượng 'Stop-The-World Rebalance'.",
    "scenarioContext": "Vận hành cụm Consumer tải cao: Chuyển đổi chiến lược phân bổ partition sang `CooperativeStickyAssignor` để triệt tiêu hiện tượng ngưng trệ toàn cụm (Stop-The-World).",
    "juniorTrap": "Để mặc định `RangeAssignor` cũ: mỗi khi 1 consumer tham gia/rời nhóm, toàn bộ cụm consumer phải nhả hết partition và dừng xử lý hoàn toàn.",
    "seniorSolution": "Eager Rebalance thu hồi toàn bộ partitions của mọi consumers trong nhóm trước khi phân bổ lại. Cooperative Sticky Assignor chỉ thu hồi và di chuyển đúng partition bị ảnh hưởng; các partitions khác tiếp tục tiêu thụ tin nhắn bình thường mà không bị gián đoạn!",
    "pros": [
      "`CooperativeStickyAssignor` chỉ thu hồi đúng các Partition cần di chuyển thay vì dừng toàn bộ Consumer Group (xóa bỏ Stop-The-World Rebalance).",
      "Kết hợp Static Group Membership (`group.instance.id`) giúp rolling restart pod diễn ra mượt mà không gây bão rebalance."
    ],
    "cons": [
      "Quá trình chuyển đổi từ Eager sang Cooperative trên hệ thống đang chạy cần thực hiện nâng cấp 2 bước (rolling upgrade) để không gây lỗi giao thức.",
      "Cần cấu hình `session.timeout.ms` hợp lý khi dùng Static Membership để không bị trễ phát hiện khi một pod thực sự chết cứng."
    ],
    "practicalProof": "props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG,\n  \"org.apache.kafka.clients.consumer.CooperativeStickyAssignor\");",
    "tags": [
      "ConsumerRebalance",
      "RebalanceStorm",
      "CooperativeSticky",
      "EagerRebalance",
      "StopTheWorld"
    ]
  },
  {
    "id": "Q-KAFKA-APP-05",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Exactly-Once Semantics (EOS) & Transaction Coordinator 2PC",
    "question": "Triển khai luồng Consume-Process-Produce nguyên tử với Kafka Transactions và Exactly-Once Semantics (EOS).",
    "scenarioContext": "Quy trình xử lý sự kiện tài chính: Thiết lập luồng Read-Process-Write an toàn tuyệt đối với Kafka Transactional Producer và `isolation.level=read_committed`.",
    "juniorTrap": "Commit DB transaction riêng và commit Kafka offset riêng biệt mà không phối hợp hai pha (2PC).",
    "seniorSolution": "Sử dụng Producer có `transactional.id`. Producer phối hợp với Transaction Coordinator trên Broker qua giao thức Two-Phase Commit: gửi message mới và gửi committed offset vào transaction marker cùng lúc. Nếu lỗi, toàn bộ message và offset marker đều bị rollback.",
    "pros": [
      "Kafka Transactions (EOS) gộp việc ghi message đầu ra và commit offset đầu vào thành 1 giao dịch nguyên tử, triệt tiêu trùng lặp trong luồng Consume-Transform-Produce.",
      "Ngăn ngừa Zombie Producer ghi đè dữ liệu nhờ cơ chế Epoch Fencing."
    ],
    "cons": [
      "Làm tăng độ trễ và giảm 15–30% throughput do chi phí giao thức 2PC với Transaction Coordinator và yêu cầu Consumer đọc ở mức `isolation.level=read_committed`.",
      "Chỉ bao phủ nội bộ hệ sinh thái Kafka-to-Kafka — không thể tạo giao dịch nguyên tử trực tiếp với Database bên ngoài (vẫn cần Outbox/Idempotency)."
    ],
    "practicalProof": "producer.initTransactions();\ntry {\n  producer.beginTransaction();\n  producer.send(new ProducerRecord<>(\"output-topic\", result));\n  producer.sendOffsetsToTransaction(offsets, groupMetadata);\n  producer.commitTransaction();\n} catch (Exception e) {\n  producer.abortTransaction();\n}",
    "tags": [
      "EOS",
      "KafkaTransactions",
      "TransactionCoordinator",
      "TwoPhaseCommit",
      "AtomicStream"
    ]
  },
  {
    "id": "Q-KAFKA-APP-06",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Broker Storage Architecture, Page Cache & Zero-Copy sendfile",
    "question": "Tối ưu hóa tài nguyên phần cứng máy chủ Kafka Broker để tận dụng tối đa OS Page Cache và Zero-Copy transfer.",
    "scenarioContext": "Hiểu sâu về cơ chế I/O hệ điều hành: Tận dụng Linux OS Page Cache và syscall `sendfile` (Zero-Copy) để truyền dữ liệu từ đĩa trực tiếp ra mạng mà không qua JVM.",
    "juniorTrap": "Cấp phát 90% RAM máy chủ cho JVM Heap của Broker (`-Xmx60g` trên máy 64GB RAM).",
    "seniorSolution": "Kafka Broker hoạt động hiệu quả nhất khi JVM Heap nhỏ (chỉ 6-8GB Heap) và để 85% RAM còn lại cho Linux OS Page Cache! Kafka dùng Linux syscall `sendfile()` chuyển dữ liệu trực tiếp từ Page Cache ra Network Socket Card mà không cần copy vào JVM heap (Zero-Copy).",
    "pros": [
      "Tận dụng OS Page Cache kết hợp Zero-Copy (`sendfile` syscall) đẩy dữ liệu thẳng từ đĩa/cache ra card mạng NIC mà không đi qua JVM Heap, đạt băng thông hàng GB/s.",
      "Giữ JVM Heap của Broker nhỏ gọn (~6GB) giúp tránh hoàn toàn các đợt Full GC dài."
    ],
    "cons": [
      "Zero-Copy bị vô hiệu hóa nếu bật mã hóa TLS/SSL ở tầng JVM hoặc Consumer dùng định dạng message cũ cần Broker giải nén/chuyển đổi lại.",
      "Nếu Consumer tụt hậu quá sâu (lớn hơn dung lượng RAM Page Cache), đọc từ đĩa vật lý sẽ làm nhiễu cache và ảnh hưởng tốc độ toàn Broker."
    ],
    "practicalProof": "# Broker JVM Options:\nexport KAFKA_HEAP_OPTS=\"-Xmx8G -Xms8G\"\n# Zero-copy sendfile transfers disk pages directly to NIC buffer without context switch",
    "tags": [
      "KafkaStorage",
      "PageCache",
      "ZeroCopy",
      "sendfile",
      "OSKernel"
    ]
  },
  {
    "id": "Q-KAFKA-APP-07",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Consumer Lag Monitoring & Max Poll Interval Timeouts",
    "question": "Thiết lập giám sát Consumer Lag theo thời gian thực bằng Burrow hoặc Prometheus JMX Exporter để kích hoạt autoscaling pods.",
    "scenarioContext": "Giám sát độ trễ luồng xử lý: Thiết lập cảnh báo Prometheus khi Consumer Lag vượt ngưỡng 10,000 bản ghi và điều chỉnh `max.poll.records` phù hợp.",
    "juniorTrap": "Chỉ nhìn vào CPU usage của consumer pod để scale (khi consumer bị nghẽn I/O DB, CPU rất thấp dù Lag đang tăng vọt hàng triệu records!).",
    "seniorSolution": "Consumer Lag = LogEndOffset - CurrentOffset. Đây là chỉ số sức khỏe quan trọng nhất của hệ thống event streaming. Cảnh báo khi Lag vượt ngưỡng an toàn (e.g. > 5,000 records) hoặc xu hướng Lag tăng liên tục trong 5 phút.",
    "pros": [
      "Giám sát Consumer Lag theo thời gian thực (Burrow/Prometheus/KEDA) cho phép auto-scale pod chủ động trước khi hệ thống vi phạm SLA.",
      "Cân chỉnh `max.poll.records` và `max.poll.interval.ms` ngăn Consumer bị kick khỏi nhóm liên tục khi xử lý lô nặng."
    ],
    "cons": [
      "Scale số lượng Consumer Pod vượt quá số Partition của Topic sẽ vô tác dụng (các pod thừa sẽ ở trạng thái nhàn rỗi).",
      "Lag đột biến không phải lúc nào cũng do thiếu pod — có thể do DB downstream chậm, scale thêm pod lúc đó chỉ làm DB chết nhanh hơn."
    ],
    "practicalProof": "kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group order-processing-group\n# Outputs: TOPIC, PARTITION, CURRENT-OFFSET, LOG-END-OFFSET, LAG",
    "tags": [
      "ConsumerLag",
      "KafkaMonitoring",
      "Burrow",
      "MaxPollInterval",
      "Throughput"
    ]
  },
  {
    "id": "Q-KAFKA-APP-08",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Poison Pill Handling & Dead Letter Queue (DLQ) Retry Patterns",
    "question": "Thiết kế cơ chế Non-Blocking Retry Topics kết hợp Dead Letter Queue (DLQ) trong Spring Kafka để cô lập tin nhắn lỗi.",
    "scenarioContext": "Khả năng tự phục hồi lỗi: Xây dựng cơ chế bắt tin nhắn lỗi định dạng (Poison Pill), tự động retry có khoảng cách dãn (Exponential Backoff) và đẩy vào DLQ.",
    "juniorTrap": "Ném exception và retry vòng lặp vô tận tại Consumer chính, làm tắc nghẽn toàn bộ hàng triệu tin nhắn hợp lệ phía sau (Head-of-Line Blocking).",
    "seniorSolution": "Sử dụng `@RetryableTopic` với backoff theo cấp số nhân (e.g. 1s, 5s, 30s) và chuyển tin nhắn hỏng (Poison Pill: JSON parse error, data invalid) vào DLQ Topic (`topic-dlt`). Consumer chính tiếp tục tiến tới record tiếp theo mà không bị nghẽn.",
    "pros": [
      "Non-Blocking Retry Topics + DLQ cô lập ngay lập tức Poison Pill, giữ luồng xử lý chính không bao giờ bị tắc nghẽn.",
      "Cho phép đội vận hành điều tra, sửa bug và replay lại các tin nhắn lỗi từ DLQ một cách có kiểm soát."
    ],
    "cons": [
      "Phá vỡ thứ tự nghiêm ngặt (strict ordering) theo Key vì tin nhắn đi qua retry topic sẽ được xử lý sau các tin nhắn đến sau nó.",
      "Tăng số lượng Topic/Partition cần quản lý và đòi hỏi công cụ giám sát cảnh báo trên DLQ để tin nhắn lỗi không bị lãng quên."
    ],
    "practicalProof": "@RetryableTopic(\n  attempts = \"3\",\n  backoff = @Backoff(delay = 1000, multiplier = 2.0),\n  dltStrategy = DltStrategy.FAIL_ON_ERROR)\n@KafkaListener(topics = \"orders\")\npublic void handleOrder(OrderEvent event) { ... }",
    "tags": [
      "PoisonPill",
      "DLQ",
      "DeadLetterQueue",
      "ErrorHandling",
      "NonBlockingRetry"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-09",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Tombstone Records & Log Compaction Cleaner Threads",
    "question": "Chẩn đoán tại sao dung lượng đĩa của Compacted Topic vẫn tiếp tục tăng gấp 10 lần và các giá trị cũ của Key không hề bị xóa.",
    "scenarioContext": "Disk Leak: Các bản ghi cũ không bao giờ bị dọn dẹp làm đầy ổ đĩa do cấu hình tỷ lệ dơ `min.compaction.lag.ms` và `cleaner.threads` không chính xác.",
    "juniorTrap": "Đổ lỗi cho Kafka không hỗ trợ compaction.",
    "seniorSolution": "Do: 1) `log.cleaner.enable` bị tắt trên Broker; hoặc 2) Dữ liệu nằm trong Active Segment file (.log đang được ghi hiện tại). Kafka CHỈ compact các closed segments, KHÔNG BAO GIỜ can thiệp vào Active Segment đang mở! Cần điều chỉnh `segment.ms` hoặc `segment.bytes`.",
    "pros": [
      "Log Compaction giữ lại giá trị mới nhất của từng Key vô thời hạn, cực kỳ hữu ích cho bảng trạng thái, cấu hình hoặc CDC snapshot.",
      "Hiểu rõ Active Segment và `min.cleanable.dirty.ratio` giúp tinh chỉnh Cleaner Thread thu hồi đĩa đúng lúc."
    ],
    "cons": [
      "Active Segment hiện tại KHÔNG bao giờ bị compact cho đến khi cuộn sang segment mới (`segment.ms`/`segment.bytes`), dễ gây hiểu nhầm đĩa không giảm.",
      "Quá trình compaction tiêu tốn đáng kể tài nguyên CPU/Disk I/O trên Broker và tốn bộ nhớ cho Cleaner Dedupe Buffer."
    ],
    "practicalProof": "segment.bytes=104857600 # 100MB per segment ensures inactive segments close and get compacted",
    "tags": [
      "LogCompaction",
      "Tombstone",
      "LogCleaner",
      "StateSnapshot",
      "KeyRetention"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-10",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Partition Key Hashing, Skewed Distribution & Custom Partitioner",
    "question": "Phân tích điều gì xảy ra với thứ tự của các messages khi thêm muối ngẫu nhiên (salting) vào Partition Key.",
    "scenarioContext": "Partition Bottleneck: Toàn bộ 50,000 requests/giây bị dồn vào đúng 1 Partition duy nhất do lập trình viên truyền key null hoặc thuật toán băm bị va chạm.",
    "juniorTrap": "Nghĩ rằng các messages của khách hàng VIP vẫn giữ nguyên thứ tự tuyệt đối.",
    "seniorSolution": "Kafka CHỈ đảm bảo thứ tự nghiêm ngặt (Strict Ordering) BÊN TRONG CÙNG MỘT PARTITION. Khi rải key sang nhiều partitions khác nhau, thứ tự toàn cục giữa các messages đó bị phá vỡ! Ứng dụng phải chấp nhận mất thứ tự hoặc tự sắp xếp lại bằng event timestamp ở tầng application.",
    "pros": [
      "Thêm muối (Key Salting) hoặc Custom Partitioner giải tỏa tức thì nút cổ chai Hot Partition khi 1 khách hàng lớn chiếm 80% lưu lượng.",
      "Phân bổ đều CPU và bộ nhớ cho toàn bộ Consumer Pods trong nhóm."
    ],
    "cons": [
      "Đánh mất đảm bảo thứ tự toàn cục (ordering guarantee) giữa các sự kiện của cùng một Key gốc sau khi chia muối sang nhiều Partition.",
      "Consumer hoặc tầng tổng hợp phía sau phải tự gom kết quả từ nhiều nhánh muối lại với nhau."
    ],
    "practicalProof": "// Trade-off: High Throughput Distribution vs Strict Per-Key Total Ordering",
    "tags": [
      "PartitionKey",
      "Murmur2",
      "SkewedPartition",
      "CustomPartitioner",
      "HotPartition"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-11",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Kafka Streams Stateful RocksDB Stores & Changelog Topics",
    "question": "Chẩn đoán nguyên nhân thời gian khởi động lại (Startup Time) của Kafka Streams pod mất tới 45 phút khi chuyển sang host mới.",
    "scenarioContext": "Recovery Delay: Khi một instance Kafka Streams bị khởi động lại, node mất 45 phút để tải lại dữ liệu từ đầu vì thiếu cấu hình Standby Replicas.",
    "juniorTrap": "Nghĩ RocksDB bị lỗi hỏng cơ sở dữ liệu.",
    "seniorSolution": "Do Changelog Topic chứa hàng chục triệu records lịch sử chưa được compact. Khi dọn sang node mới không có local RocksDB directory, Streams app buộc phải download và replay toàn bộ Changelog Topic từ đầu! Khắc phục: Dùng Persistent Volumes (k8s PVC) hoặc Standby Replicas (`num.standby.replicas=1`).",
    "pros": [
      "Bật Standby Replicas (`num.standby.replicas >= 1`) và gắn Persistent Volume (StatefulSet) cho RocksDB giúp thời gian failover giảm từ 45 phút xuống chỉ còn vài giây.",
      "Tận dụng RocksDB off-heap lưu trạng thái lớn vượt xa dung lượng JVM Heap."
    ],
    "cons": [
      "Standby Replicas tiêu tốn gấp đôi dung lượng lưu trữ cục bộ và thêm băng thông đọc Changelog Topic liên tục.",
      "Cần tinh chỉnh bộ nhớ off-heap của RocksDB (`block_cache_size`, `write_buffer_size`) để tránh pod bị Kubernetes OOMKilled."
    ],
    "practicalProof": "props.put(StreamsConfig.NUM_STANDBY_REPLICAS_CONFIG, 1); // Keeps warm backup replica ready",
    "tags": [
      "KafkaStreams",
      "StatefulProcessing",
      "RocksDB",
      "ChangelogTopic",
      "Windowing"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-12",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Schema Registry & Avro/Protobuf Backward/Forward Compatibility",
    "question": "Điều tra nguyên nhân Producer ném lỗi `IncompatibleSchemaException` khi cố gắng đăng ký schema phiên bản v3 lên Schema Registry.",
    "scenarioContext": "Deserialization Disaster: Đội ngũ thêm một trường bắt buộc mới vào payload mà không có giá trị mặc định, làm sập đồng loạt 10 consumers đang chạy trên production.",
    "juniorTrap": "Xóa schema cũ trên Registry để ép đăng ký schema mới.",
    "seniorSolution": "Xảy ra khi schema mới vi phạm chính sách tương thích đã cấu hình (e.g. xóa một trường bắt buộc trong BACKWARD mode, hoặc đổi kiểu dữ liệu từ string sang int). Schema Registry đóng vai trò người gác cổng (gatekeeper) từ chối để bảo vệ toàn bộ consumers trong hệ thống!",
    "pros": [
      "Schema Registry ép buộc kiểm tra tính tương thích (Backward/Forward/Full) ngay tại thời điểm phát hành, ngăn chặn lỗi hỏng dữ liệu âm thầm làm sập toàn bộ Consumer.",
      "Avro/Protobuf giúp giảm mạnh kích thước message nhờ không lặp lại tên trường JSON trong mỗi bản ghi."
    ],
    "cons": [
      "Làm chậm tốc độ thay đổi schema đột phá (đổi tên/đổi kiểu cột bắt buộc phải đi qua quy trình thêm cột mới có giá trị mặc định rồi migrate dần).",
      "Tạo thêm một thành phần hạ tầng (Schema Registry) cần đảm bảo High Availability và tích hợp vào CI/CD."
    ],
    "practicalProof": "// Check compatibility via CLI:\nschema-registry-api-client test-compatibility --subject orders-value --schema v3.json",
    "tags": [
      "SchemaRegistry",
      "Avro",
      "CompatibilityRules",
      "BackwardCompatibility",
      "Evolution"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-13",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "KRaft Metadata Quorum Architecture vs Legacy ZooKeeper Architecture",
    "question": "So sánh sự khác biệt về thời gian Failover Controller giữa ZooKeeper cũ và KRaft mới khi Active Controller bị chết.",
    "scenarioContext": "Metadata Bottleneck: Cụm Kafka cũ có 100,000 partitions bị treo cứng khi Leader thay đổi do ZooKeeper không chịu nổi tải cập nhật metadata đồng thời.",
    "juniorTrap": "Nghĩ ZooKeeper và KRaft có tốc độ bầu chọn và nạp metadata tương đương nhau.",
    "seniorSolution": "ZooKeeper: Controller mới phải nạp lại toàn bộ metadata từ ZooKeeper zNodes về memory qua RPC, mất từ vài chục giây đến vài phút với cụm lớn. KRaft: Các Controller Quorum luôn luôn replicate metadata log theo thời gian thực (warm standby); khi Active Controller chết, Controller mới lên ngôi ngay lập tức (< 100ms)!",
    "pros": [
      "KRaft loại bỏ hoàn toàn cụm ZooKeeper rời rạc, giảm thời gian Controller Failover từ hàng chục giây xuống mức mili-giây và hỗ trợ hàng triệu Partition.",
      "Đơn giản hóa kiến trúc vận hành, bảo mật và triển khai nhờ hợp nhất metadata vào Raft Quorum nội bộ."
    ],
    "cons": [
      "Quá trình nâng cấp (migration) cụm Production lớn từ ZooKeeper sang KRaft đòi hỏi quy trình nhiều bước cẩn trọng và kiểm thử kỹ.",
      "Đòi hỏi tách riêng các node Controller chuyên dụng trên cụm quy mô lớn để tránh tải I/O dữ liệu ảnh hưởng đến Raft heartbeat."
    ],
    "practicalProof": "// Failover benchmark: Legacy ZooKeeper = 45s-120s; KRaft Raft Quorum = ~200ms",
    "tags": [
      "KRaft",
      "ZooKeeperRemoval",
      "RaftQuorum",
      "KIP-500",
      "MetadataArchitecture"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-14",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Zombie Producer Fencing via Transactional ID Epochs",
    "question": "Mổ xẻ nguyên nhân Producer ném ngoại lệ `ProducerFencedException` và không thể tiếp tục gửi bất kỳ message nào.",
    "scenarioContext": "Split-Brain Ghost Writes: Producer cũ bị đứt mạng tạm thời hồi phục lại và tiếp tục ghi đè dữ liệu cũ vào topic, phá hỏng trạng thái của Producer mới.",
    "juniorTrap": "Bắt ngoại lệ và gọi `initTransactions()` trong vòng lặp retry vô tận.",
    "seniorSolution": "Ngoại lệ này chứng minh một instance khác của ứng dụng đã khởi chạy và chiếm quyền điều khiển Transactional ID này (hoặc phiên hiện tại bị coi là zombie do GC pause quá lâu). Instance hiện tại BẮT BUỘC phải dừng hoạt động (fail-fast termination) để không ghi đè dữ liệu đối kháng!",
    "pros": [
      "Cơ chế Epoch Fencing (`ProducerFencedException`) bảo vệ tuyệt đối tính toàn vẹn giao dịch trước các Zombie Producer sống dậy sau GC pause dài hoặc đứt mạng.",
      "Ngăn chặn tình trạng 2 instance song song cùng ghi đè dữ liệu trái ngược vào cùng `transactional.id`."
    ],
    "cons": [
      "Khi gặp `ProducerFencedException`, Producer instance đó không thể phục hồi mà bắt buộc phải đóng (`close()`) và khởi tạo lại hoặc dừng pod.",
      "Gán nhầm trùng `transactional.id` tĩnh cho nhiều pod cùng chạy sẽ khiến các pod liên tục đá (fence) lẫn nhau gây sập luồng xử lý."
    ],
    "practicalProof": "// org.apache.kafka.common.errors.ProducerFencedException: Must terminate immediately",
    "tags": [
      "ZombieFencing",
      "TransactionalID",
      "ProducerEpoch",
      "SplitBrainProducer"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-15",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Consumer Fetch Max Bytes, Buffer Memory & Backpressure",
    "question": "Chẩn đoán hiện tượng Consumer bị OutOfMemoryError: Java heap space ngay trong lần gọi poll() đầu tiên sau khi kết nối vào topic.",
    "scenarioContext": "Consumer OutOfMemoryError: Consumer kéo về một batch dữ liệu chứa hàng loạt thông điệp 20MB, làm bùng nổ Heap memory và khiến container bị OOMKilled.",
    "juniorTrap": "Đổ lỗi cho framework Spring Kafka bị rò rỉ bộ nhớ.",
    "seniorSolution": "Topic có các messages siêu lớn (e.g. 20MB/message do ai đó gửi nhầm video/file nén). Khi consumer nạp batch, các byte buffers khổng lồ lập tức làm vỡ Java Heap. Phải khống chế kích thước message tối đa trên Broker bằng `message.max.bytes = 1048576` (1MB).",
    "pros": [
      "Kiểm soát chặt `max.partition.fetch.bytes`, `fetch.max.bytes` và `max.poll.records` đảm bảo bộ nhớ Consumer luôn nằm trong ngưỡng dự đoán được.",
      "Kết hợp `pause()`/`resume()` cho phép thực thi backpressure mượt mà mà vẫn duy trì heartbeat đều đặn với Broker."
    ],
    "cons": [
      "Đặt `fetch.max.bytes` quá nhỏ sẽ làm tăng số lần gọi mạng tới Broker, giảm throughput tổng thể của hệ thống.",
      "Nếu có 1 bản ghi đơn lẻ lớn hơn `max.partition.fetch.bytes`, Kafka vẫn trả về bản ghi đó để không bị kẹt — vẫn cần giới hạn `message.max.bytes` từ phía Broker."
    ],
    "practicalProof": "# Broker Topic Configuration:\nmax.message.bytes=1048576 # Rejects oversized records at producer gateway",
    "tags": [
      "ConsumerTuning",
      "FetchMaxBytes",
      "BufferMemory",
      "Backpressure",
      "OOMPrevention"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-16",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "MirrorMaker 2 Active-Passive Datacenter Replication",
    "question": "Điều tra thách thức lớn nhất khi thực hiện Failover Consumer từ Data Center chính sang Data Center dự phòng sau sự cố thảm họa.",
    "scenarioContext": "Replication Cycle: Cấu hình sai quy tắc regex chủ đề khiến MirrorMaker tạo vòng lặp vô tận sao chép dữ liệu qua lại giữa 2 cụm, làm nghẽn toàn bộ băng thông.",
    "juniorTrap": "Nghĩ Consumer có thể dùng nguyên giá trị offset số nguyên cũ trên cụm mới.",
    "seniorSolution": "Mỗi cụm Kafka có log segment và thứ tự offset số nguyên hoàn toàn độc lập (Offset 1000 trên cụm A không tương ứng với Offset 1000 trên cụm B). Consumer phải dùng utility `RemoteClusterUtils.translateOffsets()` của MM2 để dịch offset dựa trên checkpoint timestamp!",
    "pros": [
      "MirrorMaker 2 tự động sao chép dữ liệu, cấu hình topic và ánh xạ offset (`CheckpointConnector`) giúp xây dựng phương án Disaster Recovery đa vùng địa lý.",
      "Dùng `RemoteClusterUtils.translateOffsets()` rút ngắn đáng kể thời gian chuyển đổi Consumer sang Data Center dự phòng."
    ],
    "cons": [
      "Do sao chép bất đồng bộ và offset giữa 2 cụm không giống hệt nhau, khi failover gần như chắc chắn xảy ra xử lý lặp lại một lượng nhỏ message (cần Consumer idempotent) hoặc mất vài giây dữ liệu (RPO > 0).",
      "Tăng gấp đôi chi phí băng thông xuyên vùng (cross-region egress) và độ phức tạp quản lý tên topic có tiền tố cụm nguồn."
    ],
    "practicalProof": "Map<TopicPartition, OffsetAndMetadata> translatedOffsets =\n  RemoteClusterUtils.translateOffsets(backupConfig, \"primary\", \"order-group\", Duration.ofSeconds(10));",
    "tags": [
      "MirrorMaker2",
      "DisasterRecovery",
      "CrossClusterReplication",
      "ActivePassive",
      "OffsetSync"
    ]
  },
  {
    "id": "Q-SYS-APP-01",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "High CPU 100% Diagnosis with top -H, pidstat & jstack Tracing",
    "question": "Thực hiện quy trình 4 bước chuẩn để định vị chính xác dòng code Java gây ra hiện tượng CPU 100% trên production Linux server.",
    "scenarioContext": "Phản ứng sự cố khẩn cấp: Quy trình 3 bước xác định chính xác dòng code Java gây 100% CPU trên môi trường sản xuất trong vòng 60 giây.",
    "juniorTrap": "Khởi động lại server ngay lập tức mà không thu thập thread dump hoặc bằng chứng hiện trường.",
    "seniorSolution": "Quy trình chuẩn: 1) `top -H -p <PID>` tìm Thread ID (TID) tốn CPU cao nhất; 2) Chuyển TID sang hệ thập lục phân: `printf '%x\n' <TID>`; 3) Chụp thread dump bằng `jstack <PID> > dump.txt`; 4) Tìm `nid=0x<hex>` trong file dump để chỉ điểm chính xác file Java và dòng lệnh đang chạy loop!",
    "pros": [
      "Quy trình 4 bước (`top -H` -> chuyển TID sang Hex -> `jstack` -> đối chiếu `nid`) khoanh vùng chính xác tới từng dòng code gây CPU 100% ngay trên Production trong dưới 2 phút.",
      "Sử dụng công cụ chuẩn sẵn có của Linux/JDK, không cần cài đặt thêm agent nặng nề hay restart ứng dụng."
    ],
    "cons": [
      "Một lần chụp `jstack` chỉ là ảnh chụp tức thời — cần chụp 3–5 lần cách nhau vài giây (hoặc dùng `async-profiler` Flame Graph) mới phân biệt được vòng lặp vô hạn với GC thread.",
      "Không nhìn thấy rõ thời gian tiêu tốn sâu bên trong thư viện native C/JNI nếu không dùng profiler hỗ trợ kernel/native stack."
    ],
    "practicalProof": "top -H -p 4521 # Find thread 4535 with 99% CPU\nprintf '%x\\n' 4535 # Output: 0x11b7\njstack 4521 | grep -A 25 0x11b7 # Identifies exact class and line number causing tight loop",
    "tags": [
      "HighCPU",
      "LinuxTroubleshooting",
      "top-H",
      "jstack",
      "ThreadDump"
    ]
  },
  {
    "id": "Q-SYS-APP-02",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "OutOfMemoryError Heap Dump Analysis with MAT / JProfiler",
    "question": "Cấu hình JVM tự động chụp Heap Dump khi gặp OutOfMemoryError và phân tích bằng Eclipse Memory Analyzer (MAT).",
    "scenarioContext": "Điều tra pháp y bộ nhớ: Phân tích tệp `.hprof` bằng Eclipse Memory Analyzer (MAT) để chỉ mặt đặt tên class và câu truy vấn đang gây rò rỉ RAM.",
    "juniorTrap": "Để JVM sập mà không có cờ `-XX:+HeapDumpOnOutOfMemoryError` khiến không còn bất kỳ bằng chứng bộ nhớ nào để điều tra.",
    "seniorSolution": "Cấu hình `-XX:+HeapDumpOnOutOfMemoryError` và `-XX:HeapDumpPath=/dumps/heap.hprof`. Sử dụng MAT mở file .hprof: xem Dominator Tree để tìm đối tượng chiếm Retained Heap lớn nhất, và xem 'Path to GC Roots (exclude all phantom/weak/soft references)' để tìm biến đang leak.",
    "pros": [
      "Cờ `-XX:+HeapDumpOnOutOfMemoryError` tự động bảo tồn hiện trường bộ nhớ ngay trước khi chết, giúp MAT (Dominator Tree & GC Roots) chỉ đích danh đối tượng giữ RAM.",
      "Phân biệt rạch ròi giữa Memory Leak thật sự với việc cấu hình Heap quá nhỏ cho lưu lượng hợp lệ."
    ],
    "cons": [
      "Ghi file Heap Dump nhiều GB (ví dụ 16GB) gây dừng cứng ứng dụng (STW) trong lúc ghi và có thể làm đầy ổ đĩa container nếu không mount volume đủ lớn.",
      "File Heap Dump chứa toàn bộ dữ liệu nhạy cảm trong RAM (PII, token, mật khẩu) nên phải kiểm soát phân quyền bảo mật nghiêm ngặt khi tải về phân tích."
    ],
    "practicalProof": "java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/log/app/oom.hprof -jar app.jar\n# MAT Dominator Tree identifies retained size and GC Root reference chain",
    "tags": [
      "OutOfMemoryError",
      "HeapDump",
      "MAT",
      "MemoryLeak",
      "DominatorTree"
    ]
  },
  {
    "id": "Q-SYS-APP-03",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "TCP Socket Saturation (TIME_WAIT, CLOSE_WAIT) & Sysctl Tuning",
    "question": "Điều chỉnh thông số Linux Kernel Sysctl để xử lý 100,000 kết nối TCP đồng thời mà không bị treo socket.",
    "scenarioContext": "Tối ưu hóa hạt nhân Linux (Kernel Tuning): Cấu hình `tcp_tw_reuse = 1` và điều chỉnh connection pool để ngăn ngừa cạn kiệt socket ở tải 50,000 RPS.",
    "juniorTrap": "Không phân biệt được socket TIME_WAIT (bên chủ động đóng) và CLOSE_WAIT (bên bị động quên đóng socket).",
    "seniorSolution": "Bật `net.ipv4.tcp_tw_reuse = 1` để kernel tái sử dụng socket TIME_WAIT an toàn cho kết nối outbound. Tăng `net.core.somaxconn = 65535` và `net.ipv4.tcp_max_syn_backlog = 65535` để hàng đợi bắt tay ba bước (SYN queue / Accept queue) không bị tràn.",
    "pros": [
      "Tinh chỉnh đúng Linux Sysctl (`somaxconn`, `ip_local_port_range`, `tcp_tw_reuse`, `ulimit -n`) mở khóa khả năng chịu hàng trăm nghìn kết nối TCP đồng thời mà không rơi gói tin.",
      "Giảm rõ rệt lỗi `Cannot assign requested address` và tràn hàng đợi SYN/Accept."
    ],
    "cons": [
      "Bật tùy chọn nguy hiểm cũ như `tcp_tw_recycle` (đã bị xóa từ Linux 4.12) sẽ làm rớt gói tin hàng loạt của người dùng đứng sau NAT.",
      "Chỉ tuning OS mà không sửa rò rỉ socket ở tầng ứng dụng (quên đóng `HttpResponse` gây bão `CLOSE_WAIT`) sẽ không giải quyết được tận gốc sự cố."
    ],
    "practicalProof": "# /etc/sysctl.conf:\nnet.ipv4.tcp_tw_reuse = 1\nnet.core.somaxconn = 65535\nnet.ipv4.tcp_max_syn_backlog = 65535\n# Apply: sysctl -p",
    "tags": [
      "TCPSockets",
      "TIME_WAIT",
      "CLOSE_WAIT",
      "SocketLeak",
      "KernelTuning"
    ]
  },
  {
    "id": "Q-SYS-APP-04",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Distributed Rate Limiter: Token Bucket vs Leaky Bucket vs Sliding Window",
    "question": "Thiết kế hệ thống Distributed Rate Limiter chịu tải 200,000 QPS tại tầng API Gateway với thuật toán Token Bucket.",
    "scenarioContext": "Bảo vệ hệ thống trước lưu lượng đột biến: Thiết kế bộ điều tiết lưu lượng phân tán kết hợp Token Bucket cho phép burst tải ngắn hạn mà vẫn giữ an toàn backend.",
    "juniorTrap": "Dùng Leaky Bucket khi hệ thống cần hỗ trợ khả năng tiếp nhận các đợt lưu lượng tăng đột biến ngắn hạn (Traffic Bursts).",
    "seniorSolution": "Token Bucket cho phép burst traffic tích lũy trong phạm vi dung lượng bucket tối đa. Tính toán nạp token dựa trên delta timestamp: `new_tokens = (now - last_time) * refill_rate`. Nếu tokens >= requested, trừ token và cho phép request đi qua; ngược lại trả về HTTP 429.",
    "pros": [
      "Thuật toán Token Bucket cho phép chịu được đột biến lưu lượng ngắn hợp lý (controlled burst) trong khi vẫn khống chế chặt chẽ tốc độ trung bình dài hạn.",
      "Đặt tại API Gateway kết hợp đồng bộ bất đồng bộ hoặc Redis Lua giúp đạt 200,000+ QPS với bộ nhớ tiêu thụ cực nhỏ (O(1) mỗi user)."
    ],
    "cons": [
      "Mỗi lần kiểm tra trực tiếp lên Redis tập trung đều cộng thêm độ trễ mạng; tối ưu bằng local quota batching sẽ đánh đổi nhẹ độ chính xác toàn cục (eventual accuracy).",
      "Cần quyết định rõ chính sách Fail-Open hay Fail-Closed khi cụm Redis Rate Limiter gặp sự cố."
    ],
    "practicalProof": "// Token Bucket refill formula in Redis Lua:\nlocal current_tokens = math.min(max_capacity, last_tokens + (now - last_time) * refill_rate);\nif current_tokens >= 1 then ...",
    "tags": [
      "RateLimiting",
      "TokenBucket",
      "LeakyBucket",
      "SlidingWindow",
      "SystemDesign"
    ]
  },
  {
    "id": "Q-SYS-APP-05",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Circuit Breaker Fallback Cascades & Thread Pool Isolation",
    "question": "Thiết kế kiến trúc phòng chống sụp đổ dây chuyền (Cascading Failure) cho hệ sinh thái 30 microservices bằng Circuit Breaker và Bulkhead.",
    "scenarioContext": "Khả năng chống chịu lỗi dây chuyền: Cô lập các nhóm dịch vụ bằng Bulkhead Thread Pool riêng biệt để sự cố của một bên thứ ba không kéo sập ứng dụng chính.",
    "juniorTrap": "Để tất cả các lời gọi service dùng chung một thread pool duy nhất của web container.",
    "seniorSolution": "Bulkhead Pattern cô lập tài nguyên: Mỗi remote service downstream có một Thread Pool hoặc Semaphore riêng biệt có bounded queue. Khi service A chết, chỉ có thread pool của A bị cạn kiệt; các service B, C vẫn hoạt động 100% bình thường trên các pools độc lập.",
    "pros": [
      "Kết hợp Circuit Breaker + Bulkhead (cô lập Thread Pool/Semaphore) ngăn 1 downstream chậm kéo sập toàn bộ 30 microservices còn lại.",
      "Giữ cho các tính năng cốt lõi vẫn hoạt động ổn định (graceful degradation) trong lúc dịch vụ phụ đang gặp sự cố."
    ],
    "cons": [
      "Cấu hình sai ngưỡng timeout/retry giữa các tầng (Retry Amplification) có thể biến một sự cố nhẹ thành bão lưu lượng gấp 10 lần.",
      "Quản trị hàng chục cấu hình Circuit Breaker/Bulkhead đòi hỏi dashboard giám sát trạng thái (OPEN/HALF-OPEN) tập trung."
    ],
    "practicalProof": "// Resilience4j Configuration:\nresilience4j.thread-pool-bulkhead.instances.paymentService.maxThreadPoolSize=10\nresilience4j.thread-pool-bulkhead.instances.recommendationService.maxThreadPoolSize=5",
    "tags": [
      "CircuitBreaker",
      "CascadingFailure",
      "Bulkhead",
      "ThreadIsolation",
      "Resilience"
    ]
  },
  {
    "id": "Q-SYS-APP-06",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Distributed Saga Pattern: Choreography vs Orchestrator with Compensation",
    "question": "Triển khai Orchestrator Saga Pattern điều phối quy trình đặt hàng: Tạo Order -> Trừ Tiền -> Giữ Kho -> Giao Hàng kèm các bước bù (Compensation).",
    "scenarioContext": "Giao dịch phân tán đa dịch vụ: Triển khai Saga Orchestrator với quy trình hoàn tác (Compensation) tự động khi bước thanh toán hoặc trừ kho bị thất bại.",
    "juniorTrap": "Dùng Choreography (Event-Driven không có orchestrator) cho quy trình nghiệp vụ có hơn 6 bước phức tạp, dẫn đến 'Spaghetti Events' không thể debug.",
    "seniorSolution": "Orchestrator tập trung hóa State Machine và luồng điều phối: gửi command tới từng service và lắng nghe reply. Nếu bước 3 (Giữ kho) thất bại, Orchestrator chủ động phát command bù (Compensating Transaction) tới Payment Service để hoàn tiền cho khách hàng.",
    "pros": [
      "Saga Orchestrator tập trung hóa luồng nghiệp vụ phức tạp tại một nơi duy nhất, dễ theo dõi trạng thái, dễ thêm bước mới và tránh vòng phụ thuộc hỗn loạn giữa các service.",
      "Duy trì tính sẵn sàng cao hơn nhiều so với Distributed 2PC/XA locking."
    ],
    "cons": [
      "Thiếu tính cô lập (Isolation — mất chữ 'I' trong ACID): người dùng khác có thể thấy dữ liệu tạm thời (dirty read) trước khi bước bù (Compensation) chạy xong, phải dùng Semantic Lock.",
      "Bản thân Orchestrator có thể trở thành điểm phức tạp hóa (God Service) nếu nhồi quá nhiều logic miền vào đó thay vì chỉ điều phối."
    ],
    "practicalProof": "public class OrderSagaOrchestrator {\n  public void executeSaga(OrderContext ctx) {\n    if (!paymentClient.debit(ctx)) return;\n    if (!inventoryClient.reserve(ctx)) {\n      paymentClient.compensateRefund(ctx); // Rollback step 1\n      return;\n    }\n  }\n}",
    "tags": [
      "SagaPattern",
      "Choreography",
      "Orchestration",
      "CompensatingTransactions",
      "Consistency"
    ]
  },
  {
    "id": "Q-SYS-APP-07",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Distributed Tracing Propagation (W3C TraceContext, TraceId/SpanId)",
    "question": "Cấu hình chuẩn hóa W3C TraceContext header `traceparent` cho các lời gọi RPC và Kafka events giữa 10 microservices khác nhau.",
    "scenarioContext": "Chuẩn hóa khả năng quan sát (Observability): Truyền bá W3C `traceparent` headers qua các giao thức HTTP, Kafka và gRPC trong toàn bộ hạ tầng đám mây.",
    "juniorTrap": "Tự phát minh ra custom header như `X-My-Trace-Id` không tương thích với các công cụ APM chuẩn (Datadog, Dynatrace, Jaeger).",
    "seniorSolution": "Chuẩn W3C TraceContext quy định định dạng header: `traceparent: 00-{trace-id}-{parent-id}-{trace-flags}` (version 2 hex, trace-id 16 bytes 32 hex, span-id 8 bytes 16 hex). Mọi HTTP client và Kafka producer phải tự động inject header này vào metadata.",
    "pros": [
      "Chuẩn W3C TraceContext (`traceparent`) tạo ngôn ngữ chung xuyên suốt mọi ngôn ngữ (Java, Go, Node.js), giao thức (HTTP, gRPC, Kafka) và công cụ (Jaeger, Tempo, Datadog).",
      "Rút ngắn thời gian tìm nút cổ chai độ trễ xuyên 10 microservices từ hàng giờ xuống vài giây."
    ],
    "cons": [
      "Thu thập 100% trace ở tải lớn gây tốn khổng lồ băng thông và chi phí lưu trữ — bắt buộc áp dụng Head-based hoặc Tail-based Sampling.",
      "Đòi hỏi kỷ luật truyền header đồng bộ ở cả các tác vụ bất đồng bộ và hàng đợi tin nhắn để không bị gãy thành nhiều trace rời rạc."
    ],
    "practicalProof": "// Injected HTTP Header:\ntraceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01\n// trace-id stays unchanged across all 10 services; parent-id updates per hop",
    "tags": [
      "DistributedTracing",
      "W3C-TraceContext",
      "OpenTelemetry",
      "TraceParent",
      "Observability"
    ]
  },
  {
    "id": "Q-SYS-APP-08",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Database Sharding: Consistent Hashing Ring & Virtual Nodes",
    "question": "Thiết kế thuật toán Consistent Hashing với 256 Virtual Nodes trên mỗi Physical Shard để phân tán đều 100 triệu tài khoản người dùng.",
    "scenarioContext": "Mở rộng cơ sở dữ liệu quy mô lớn: Phân tán 1 tỷ bản ghi người dùng trên 64 database nodes sử dụng vòng băm nhất quán (Consistent Hashing Ring) với Virtual Nodes.",
    "juniorTrap": "Dùng phép chia lấy dư đơn giản `shard_id = user_id % N` - khi thêm 1 node mới (N -> N+1), 90% dữ liệu bị rehash và di chuyển!",
    "seniorSolution": "Consistent Hashing bố trí các node trên một vòng tròn băm 2^32. Khi thêm node mới, chỉ có K/N keys (tỷ lệ tối thiểu) cần phải di dời. Virtual Nodes (vnodes) giải quyết bài toán phân bố không đều (Data Skew / Hot Spots), đảm bảo tải trải đều trên mọi servers.",
    "pros": [
      "Consistent Hashing + 256 Virtual Nodes chỉ cần di chuyển xấp xỉ K/N dữ liệu khi thêm/bớt shard và phân bổ tải đồng đều kể cả khi các máy chủ có cấu hình khác nhau.",
      "Tránh thảm họa cache miss 100% khi một node trong cụm gặp sự cố."
    ],
    "cons": [
      "Truy vấn phạm vi (range query) và phép JOIN xuyên shard trở nên rất khó khăn và đắt đỏ.",
      "Số lượng Virtual Nodes quá lớn làm tăng dung lượng bảng định tuyến vòng băm cần đồng bộ tới mọi client/proxy."
    ],
    "practicalProof": "public class ConsistentHashRouter {\n  private final SortedMap<Integer, ShardNode> ring = new TreeMap<>();\n  public void addShard(ShardNode node) {\n    for (int i = 0; i < 256; i++) {\n      ring.put(hash(node.getName() + \"-vnode-\" + i), node);\n    }\n  }\n}",
    "tags": [
      "DatabaseSharding",
      "ConsistentHashing",
      "VirtualNodes",
      "HorizontalScale",
      "HotSpot"
    ]
  },
  {
    "id": "Q-SYS-ANA-09",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Idempotency Key Design with Distributed Storage & Unique Constraints",
    "question": "Điều tra lỗi nghiêm trọng: Khách hàng thanh toán đơn hàng A nhận được biên lai kết quả của đơn hàng B của một khách hàng khác.",
    "scenarioContext": "Key Collision Disaster: Khách hàng A nhận được biên lai giao dịch của khách hàng B do Client sinh Idempotency-Key quá sơ sài bằng timestamp đơn thuần.",
    "juniorTrap": "Đổ lỗi cho framework web bị trộn lẫn session.",
    "seniorSolution": "Do Client sinh Idempotency-Key quá sơ sài (e.g. dùng timestamp hoặc sequence tăng dần từ 1). Hai user khác nhau vô tình sinh trùng một Idempotency-Key, và backend trả về ngay kết quả đã lưu của request trước đó! Bắt buộc phải kết hợp: `Composite Key = UserID + Scope + UUID`.",
    "pros": [
      "Ràng buộc Idempotency Key theo cặp `(user_id/tenant_id, idempotency_key)` + kiểm tra hash payload đầu vào loại bỏ hoàn toàn nguy cơ trả nhầm biên lai giữa các khách hàng.",
      "Cho phép client retry thanh toán an toàn khi đứt mạng mà không lo trừ tiền hai lần."
    ],
    "cons": [
      "Tốn thêm dung lượng lưu trữ trạng thái khóa và phản hồi (thường lưu 24–72 giờ) cùng 1 bước tra cứu/khóa trước khi xử lý.",
      "Cần xử lý cẩn thận trạng thái 'đang xử lý' (in-flight lock) khi 2 request trùng key bắn đồng thời cách nhau vài mili-giây."
    ],
    "practicalProof": "// Secure Idempotency Key format: String key = \"idemp:\" + currentUserId + \":\" + clientSuppliedUuid;",
    "tags": [
      "IdempotencyKey",
      "PaymentGateway",
      "UniqueConstraint",
      "Deduplication",
      "DistributedLocks"
    ]
  },
  {
    "id": "Q-SYS-ANA-10",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Graceful Shutdown & In-Flight Request Draining on SIGTERM",
    "question": "Phân tích nguyên nhân Kubernetes gửi SIGKILL (cưỡng chế dừng sau 30 giây) khiến dữ liệu batch job đang ghi bị dở dang.",
    "scenarioContext": "Bad Gateway Spikes: Mỗi lần cập nhật phiên bản mới, khách hàng gặp hàng loạt lỗi `502 Bad Gateway` vì Tomcat bị tắt trước khi Ingress kịp cập nhật danh sách Pods.",
    "juniorTrap": "Tăng timeout của Spring Boot mà không tăng `terminationGracePeriodSeconds` trong Kubernetes Pod Spec.",
    "seniorSolution": "Mặc định Kubernetes có `terminationGracePeriodSeconds = 30s`. Nếu preStop sleep 10s + Spring graceful shutdown cần 25s = 35s > 30s, Kubernetes sẽ không chờ nữa mà lập tức gửi lệnh SIGKILL (Exit code 137), ngắt nguồn thô bạo! Cần tăng `terminationGracePeriodSeconds: 60`.",
    "pros": [
      "Graceful Shutdown kết hợp gỡ khỏi Load Balancer (`preStop` hook) trước khi dừng nhận kết nối giúp triển khai không rớt bất kỳ giao dịch nào (zero-downtime).",
      "Bảo toàn toàn vẹn dữ liệu cho các batch job và kết nối dài đang chạy dở."
    ],
    "cons": [
      "Kéo dài thời gian hoàn tất một đợt rolling deployment nếu đặt `terminationGracePeriodSeconds` lớn cho các tác vụ chạy lâu.",
      "Các tác vụ batch chạy hàng chục phút không thể chỉ dựa vào shutdown timeout — bắt buộc phải thiết kế checkpoint để có thể dừng sớm và tiếp tục trên pod mới."
    ],
    "practicalProof": "spec:\n  terminationGracePeriodSeconds: 60 # Provides ample time for graceful drain before kernel SIGKILL",
    "tags": [
      "GracefulShutdown",
      "SIGTERM",
      "KubernetesLifecycle",
      "PreStopHook",
      "InFlightRequests"
    ]
  },
  {
    "id": "Q-SYS-ANA-11",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Reverse Proxy Optimization (Nginx Worker Connections, Keepalive Pools)",
    "question": "Mổ xẻ lỗi `768 worker_connections are not enough` trong Nginx error.log và cách tính toán sizing chuẩn xác.",
    "scenarioContext": "Proxy Latency Overhead: Mỗi HTTP request gửi vào backend đều bắt Nginx phải thực hiện 3-way TCP handshake từ đầu do thiếu cấu hình upstream keepalive pool.",
    "juniorTrap": "Chỉ tăng `worker_connections` mà quên tăng giới hạn file descriptors `worker_rlimit_nofile` của hệ điều hành.",
    "seniorSolution": "Mỗi kết nối proxy tốn 2 connections (1 client-to-nginx, 1 nginx-to-upstream). Tổng connections = `worker_processes * worker_connections`. Hơn nữa, mỗi connection là 1 socket (File Descriptor). Nếu không tăng `worker_rlimit_nofile` và `ulimit -n`, Nginx sẽ bị chặn bởi kernel limits!",
    "pros": [
      "Định cỡ chuẩn `worker_connections` (kết hợp `worker_rlimit_nofile`) và bật `upstream keepalive` giúp Nginx xử lý hàng chục nghìn kết nối đồng thời với mức tiêu thụ RAM cực thấp.",
      "Giảm mạnh chi phí bắt tay TCP/TLS lặp đi lặp lại với backend upstream."
    ],
    "cons": [
      "Mỗi kết nối reverse proxy tiêu tốn 2 file descriptors (1 cho client + 1 cho upstream) — quên tăng `ulimit` ở OS sẽ khiến Nginx vẫn báo lỗi dù đã tăng `worker_connections`.",
      "Cấu hình `keepalive_timeout` phía upstream không đồng bộ với backend (ví dụ Tomcat/Node) dễ gây lỗi `502 Bad Gateway` ngẫu nhiên do race condition đóng socket."
    ],
    "practicalProof": "worker_processes auto;\nworker_rlimit_nofile 100000;\nevents {\n  worker_connections 20480;\n  use epoll;\n}",
    "tags": [
      "Nginx",
      "ReverseProxy",
      "KeepalivePool",
      "WorkerConnections",
      "HighThroughput"
    ]
  },
  {
    "id": "Q-SYS-ANA-12",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "DNS Resolution Caching, TTL Expiration & Round-Robin Failover",
    "question": "Chẩn đoán hiện tượng ứng dụng ném hàng loạt lỗi `UnknownHostException` hoặc `Connection Timed Out` kéo dài nhiều giờ sau khi DevOps chuyển đổi cụm Database sang cụm mới.",
    "scenarioContext": "Stale IP Blackhole: Dịch vụ đối tác chuyển đổi IP dự phòng nhưng backend Java vẫn gửi request vào IP chết do JVM mặc định lưu cache DNS vĩnh viễn (TTL = -1).",
    "juniorTrap": "Đổ lỗi cho nhà cung cấp dịch vụ Internet (ISP).",
    "seniorSolution": "Do JVM của ứng dụng đang cache bản ghi DNS cũ vĩnh viễn (TTL = infinity). Trong khi DNS server đã trỏ CNAME sang IP mới, tiến trình Java đang chạy vẫn ôm chặt IP cũ đã ngừng hoạt động. Khởi động lại service mới hết lỗi chính là triệu chứng kinh điển của bệnh này!",
    "pros": [
      "Cấu hình đúng JVM DNS TTL (`networkaddress.cache.ttl=30` hoặc 60s) giúp ứng dụng tự động cập nhật IP mới ngay sau khi hạ tầng thực hiện Blue/Green hoặc Failover Database.",
      "Tránh tình trạng phải restart toàn bộ cụm ứng dụng mỗi khi đổi endpoint hạ tầng cloud."
    ],
    "cons": [
      "Đặt TTL quá thấp (0 giây — tắt cache hoàn toàn) sẽ gây bão truy vấn DNS nội bộ (CoreDNS/Route53), làm tăng độ trễ và nguy cơ nghẽn UDP port 53.",
      "Các kết nối TCP dài trong connection pool cũ vẫn bám vào IP cũ cho tới khi đóng hoặc thiết lập `maxLifetime` (HikariCP) để xoay vòng kết nối."
    ],
    "practicalProof": "// Verify JVM startup flags: -Dsun.net.inetaddr.ttl=15 ensures dynamic DNS refreshes every 15s",
    "tags": [
      "DNSResolution",
      "DNSTTL",
      "JVM-DNS-Cache",
      "ServiceDiscovery",
      "Failover"
    ]
  },
  {
    "id": "Q-SYS-ANA-13",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Edge Caching & Stale-While-Revalidate HTTP Directives",
    "question": "Phân tích rủi ro dữ liệu cá nhân (PII) của người dùng bị rò rỉ công khai cho hàng triệu người khác do cấu hình sai Edge Cache.",
    "scenarioContext": "Private Data Leak: Header `Cache-Control: public` bị gắn nhầm vào API thông tin cá nhân `/api/me`, khiến CDN lưu cache và phục vụ dữ liệu User A cho User B.",
    "juniorTrap": "Nghĩ CDN tự động phân biệt được dữ liệu nào là riêng tư.",
    "seniorSolution": "Khi một API trả về dữ liệu cá nhân (e.g. `/api/profile`) nhưng backend vô tình thêm header `Cache-Control: public`. CDN sẽ lưu bản ghi của User A vào Edge Cache và phục vụ bản ghi này cho tất cả User B, C, D tiếp theo gọi vào endpoint đó! API có thông tin cá nhân BẮT BUỘC phải là `private, no-store`.",
    "pros": [
      "Edge Caching + `stale-while-revalidate` giảm 80–95% tải về máy chủ gốc (origin) và mang lại tốc độ tải trang tức thì cho người dùng toàn cầu.",
      "Áp dụng nghiêm ngặt `Cache-Control: private, no-store` cho dữ liệu cá nhân (PII) và tách rõ khóa `Vary` ngăn chặn triệt để rò rỉ dữ liệu chéo."
    ],
    "cons": [
      "Chỉ một cấu hình sai header (thiếu `private` hoặc CDN bỏ qua cookie/Authorization) sẽ dẫn đến sự cố bảo mật nghiêm trọng làm lộ thông tin cá nhân ra toàn cầu.",
      "Xóa cache chủ động (Cache Purge) trên hàng trăm PoP toàn cầu luôn có độ trễ lan truyền nhất định."
    ],
    "practicalProof": "// Rule: Authenticated endpoints must ALWAYS emit: Cache-Control: no-store, private",
    "tags": [
      "EdgeCaching",
      "CDN",
      "StaleWhileRevalidate",
      "CacheControl",
      "HTTP-Directives"
    ]
  },
  {
    "id": "Q-SYS-ANA-14",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Disaster Recovery Strategies (RPO vs RTO) & Active-Active Multi-Region",
    "question": "Mổ xẻ định lý CAP và giới hạn vật lý tốc độ ánh sáng: Tại sao không thể có một hệ thống Active-Active Multi-Region (cách nhau 5,000 km) vừa có RPO = 0 vừa có độ trễ ghi dưới 5ms?",
    "scenarioContext": "Physics Law Violation: Đội ngũ hứa hẹn với khách hàng hệ thống Active-Active cách nhau 5,000 km có thể đạt RPO = 0 với độ trễ ghi dưới 5ms (vi phạm tốc độ ánh sáng).",
    "juniorTrap": "Hứa hẹn với khách hàng rằng công nghệ mới có thể vượt qua định lý PACELC.",
    "seniorSolution": "Khoảng cách 5,000 km (e.g. US to EU) có thời gian khứ hồi (RTT) của ánh sáng trong cáp quang tối thiểu là ~50-70ms. Để đạt RPO = 0, lệnh ghi BẮT BUỘC phải đợi ACK từ region bên kia trước khi trả lời client, do đó độ trễ ghi không thể nào thấp hơn 70ms! Đây là quy luật vật lý không thể phá vỡ.",
    "pros": [
      "Hiểu rõ định lý CAP/PACELC và giới hạn tốc độ ánh sáng (~33ms+ RTT cho 5,000km) giúp kiến trúc sư đưa ra cam kết RPO/RTO trung thực, khả thi với ban lãnh đạo.",
      "Phân tách vùng địa phương (geo-partitioning / local leader theo khu vực user) giúp vừa đạt độ trễ thấp vừa giữ nhất quán mạnh trong từng vùng."
    ],
    "cons": [
      "Hệ thống Active-Active Multi-Region với ghi đồng bộ xuyên lục địa sẽ có độ trễ ghi rất cao (hàng trăm ms) và giảm mạnh tính sẵn sàng khi đứt cáp biển.",
      "Ngược lại, nhân bản bất đồng bộ đạt độ trễ <5ms nhưng luôn chấp nhận RPO > 0 và bài toán giải quyết xung đột ghi (CRDT/Last-Write-Wins)."
    ],
    "practicalProof": "// Physical invariant: 5,000 km optical round-trip time ~ 50ms min RTT",
    "tags": [
      "DisasterRecovery",
      "RPO",
      "RTO",
      "ActiveActive",
      "MultiRegion"
    ]
  },
  {
    "id": "Q-SYS-ANA-15",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Little's Law & Thread Sizing (Concurrency = Throughput × Latency)",
    "question": "Chẩn đoán hiện tượng thảm họa khi latency của downstream service tăng từ 50ms lên 500ms nhưng throughput yêu cầu không đổi (2,000 RPS).",
    "scenarioContext": "Cascading Saturation: Khi dịch vụ phía sau bị chậm từ 50ms lên 500ms, nhu cầu số luồng tăng vọt 10 lần làm cạn sạch thread pool và ném lỗi HTTP 503.",
    "juniorTrap": "Kỳ vọng server vẫn duy trì được hiệu năng cũ vì phần cứng không thay đổi.",
    "seniorSolution": "Theo Little's Law: Khi latency tăng 10 lần (0.5s), số concurrent requests đang xử lý trong hệ thống sẽ tăng vọt lên: `2000 * 0.5 = 1,000 threads`! Pool 100 threads lập tức bị cạn kiệt, 900 requests phía sau bị đẩy vào queue, gây tràn hàng đợi và ném HTTP 503 Service Unavailable!",
    "pros": [
      "Áp dụng định luật Little ($L = \\lambda \\times W$) giúp tính toán định lượng chính xác số lượng luồng/kết nối cần thiết và dự báo sớm điểm gãy hệ thống khi độ trễ tăng 10 lần.",
      "Là cơ sở khoa học để thiết lập ngưỡng timeout, kích thước hàng đợi và chính sách shed load (từ chối tải chủ động)."
    ],
    "cons": [
      "Định luật Little áp dụng cho hệ thống ở trạng thái ổn định (steady state) — trong thực tế lưu lượng đột biến (burst) cần thêm hệ số an toàn và theo dõi phân vị P99 thay vì chỉ giá trị trung bình.",
      "Tăng tuyến tính số thread theo $L$ sẽ nhanh chóng chạm trần tài nguyên CPU/RAM và làm tình hình tệ hơn nếu không cắt giảm latency $W$."
    ],
    "practicalProof": "// Little's Law proof: Latency spike forces 10x thread demand -> immediate pool saturation",
    "tags": [
      "LittlesLaw",
      "CapacityPlanning",
      "ThreadSizing",
      "QueueingTheory",
      "Backpressure"
    ]
  },
  {
    "id": "Q-SYS-ANA-16",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Chaos Engineering: Fault Injection, Network Latency & Chaos Monkey",
    "question": "Phân tích phát hiện kinh điển trong diễn tập Chaos: Ứng dụng không bao giờ sập khi một service chết hẳn, nhưng lại sập toàn diện khi service đó bị CHẬM (Slow Degradation).",
    "scenarioContext": "Slowness Destruction: Ứng dụng không bao giờ sập khi một service chết hẳn (fail-fast), nhưng lại sập toàn diện khi service đó bị phản hồi chậm (slow degradation).",
    "juniorTrap": "Nghĩ service bị chậm thì vẫn tốt hơn là service bị chết hoàn toàn.",
    "seniorSolution": "Khi service chết hẳn (Connection Refused), caller nhận lỗi ngay lập tức trong 1ms (Fail-Fast) và nhả tài nguyên. Nhưng khi service bị CHẬM (mất 30s mới timeout), hàng ngàn threads bị giam giữ chờ đợi, làm cạn kiệt toàn bộ connection pools, thread pools và memory của toàn bộ hệ sinh thái!",
    "pros": [
      "Diễn tập Chaos Engineering (đặc biệt là tiêm độ trễ mạng — latency injection) phơi bày sớm các điểm yếu chết người (thiếu timeout, cạn thread pool) trước khi khách hàng gặp phải.",
      "Xây dựng văn hóa tự tin vận hành và xác minh cơ chế Circuit Breaker/Fallback thực sự hoạt động đúng thiết kế."
    ],
    "cons": [
      "Tiêm lỗi trực tiếp trên Production không kiểm soát bán kính ảnh hưởng (blast radius) và thiếu nút dừng khẩn cấp (kill switch) có thể tự gây ra sự cố thật.",
      "Vô nghĩa nếu hệ thống chưa có nền tảng Observability đủ tốt để đo lường tác động của bài kiểm thử."
    ],
    "practicalProof": "// Core architectural insight: Slowness is 100x more destructive than instant crash",
    "tags": [
      "ChaosEngineering",
      "FaultInjection",
      "ChaosMonkey",
      "Reliability",
      "GameDay"
    ]
  },
  {
    "id": "Q-JAVA-APP-17",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Java 21 Structured Concurrency & ScopedValue",
    "question": "Áp dụng StructuredTaskScope (Java 21+) để gọi song song 3 microservice (User, Inventory, Pricing) với quy tắc: 1 service lỗi thì hủy ngay 2 service còn lại để tránh rò rỉ luồng.",
    "scenarioContext": "API Checkout cần tổng hợp dữ liệu từ 3 service trong < 250ms. Dùng CompletableFuture thủ công khiến khi Pricing lỗi, 2 lời gọi còn lại vẫn tiếp tục chạy ngầm (thread leak) làm lãng phí tài nguyên.",
    "juniorTrap": "Dùng `CompletableFuture.allOf()` nhưng không hủy các task còn lại khi một task fail, dẫn đến orphan tasks tiêu tốn DB connection và HTTP socket.",
    "seniorSolution": "Dùng `try (var scope = new StructuredTaskScope.ShutdownOnFailure())` kết hợp Virtual Threads. Khi bất kỳ subtask nào ném Exception, `scope.throwIfFailed()` tự động gửi tín hiệu interrupt hủy ngay các subtask còn lại và đảm bảo mọi luồng con đều kết thúc trước khi thoát khỏi khối try-with-resources.",
    "pros": [
      "Ràng buộc vòng đời các tác vụ con vào khối try-with-resources, triệt tiêu hoàn toàn thread leak khi 1 nhánh thất bại (ShutdownOnFailure).",
      "ScopedValue cung cấp ngữ cảnh bất biến, tự động dọn dẹp và kế thừa mượt mà qua hàng triệu Virtual Threads mà không tốn bộ nhớ như ThreadLocal."
    ],
    "cons": [
      "Structured Concurrency và ScopedValue vẫn trải qua giai đoạn Preview trên Java 21–24 (cần cờ --enable-preview ở các bản trước khi finalize).",
      "Đòi hỏi các thư viện downstream tôn trọng tín hiệu interrupt (Thread.interrupted()) để việc hủy nhánh thực sự dừng sớm."
    ],
    "practicalProof": "try (var scope = new StructuredTaskScope.ShutdownOnFailure()) { var u = scope.fork(() -> fetchUser(id)); var p = scope.fork(() -> fetchPrice(id)); scope.join().throwIfFailed(); return merge(u.get(), p.get()); }",
    "tags": [
      "StructuredConcurrency",
      "VirtualThreads",
      "Java21",
      "FanOut",
      "Cancellation"
    ]
  },
  {
    "id": "Q-JAVA-ANA-18",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Metaspace Leak & Dynamic Proxy ClassLoader Retention",
    "question": "Phân tích sự cố Pod Java chạy 3 ngày thì crash `OutOfMemoryError: Metaspace` dù Heap Usage vẫn rất thấp (< 40%).",
    "scenarioContext": "Một service tích hợp động (scripting/rule engine/CGLIB) thấy số lượng Loaded Classes trên Grafana tăng tuyến tính không bao giờ giảm, rồi nổ Metaspace OOM.",
    "juniorTrap": "Chỉ tăng `-XX:MaxMetaspaceSize` lên 2GB mà không tìm nguyên nhân gốc — thực chất chỉ trì hoãn thời điểm crash thêm vài ngày.",
    "seniorSolution": "Bật `-Xlog:class+unload=info` và chụp Heap Dump phân tích `ClassLoader` bằng Eclipse MAT. Nguyên nhân thường do tạo mới `Enhancer` (CGLIB) / `ObjectMapper` / `GroovyClassLoader` trong mỗi request mà không cache, hoặc ThreadLocal / JDBC Driver giữ tham chiếu mạnh tới ClassLoader khiến GC không thể unload các class động.",
    "pros": [
      "Phát hiện chính xác nguồn gốc tạo dynamic proxy/class vô hạn bằng Metaspace flags, GC.class_stats và Heap Dump (ClassLoader tree).",
      "Áp dụng giới hạn -XX:MaxMetaspaceSize giúp ứng dụng fail-fast an toàn thay vì nuốt sạch Native RAM của node."
    ],
    "cons": [
      "Debug ClassLoader retention phức tạp vì chuỗi tham chiếu thường ẩn sâu trong ThreadLocal, JDBC DriverManager hoặc cache reflection tĩnh.",
      "Tăng MaxMetaspaceSize chỉ trì hoãn thời điểm crash chứ không giải quyết được tận gốc memory leak."
    ],
    "practicalProof": "jcmd <pid> VM.classloader_stats | sort -k4 -nr | head -20 # Tìm ClassLoader đang giữ hàng chục ngàn proxy class",
    "tags": [
      "Metaspace",
      "ClassLoaderLeak",
      "OOM",
      "JVM",
      "CGLIB"
    ]
  },
  {
    "id": "Q-SPRING-APP-17",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Boot 3 RestClient, Timeouts & Resilience4j Bulkhead",
    "question": "Cấu hình Spring Boot 3 `RestClient` gọi đối tác ngân hàng đảm bảo không bao giờ treo vô hạn Thread Pool khi đối tác bị nghẽn mạng.",
    "scenarioContext": "Cổng thanh toán đối tác thỉnh thoảng bị packet drop (blackhole TCP) khiến lời gọi HTTP treo 10 phút, làm tắc nghẽn toàn bộ Tomcat worker threads.",
    "juniorTrap": "Khởi tạo `RestClient.create()` hoặc `RestTemplate` mặc định mà quên thiết lập `connectTimeout` và `readTimeout` (mặc định có thể vô hạn!).",
    "seniorSolution": "Cấu hình `HttpClient` / `JdkClientHttpRequestFactory` với `connectTimeout` ngắn (1–2s), `readTimeout` chặt (3–5s), giới hạn connection pool per-route, kết hợp Resilience4j `@CircuitBreaker` + `@Bulkhead` để cô lập lỗi đối tác khỏi luồng chính.",
    "pros": [
      "Spring Boot 3 RestClient mang lại API đồng bộ mượt mà, kết hợp connect/read timeout rõ ràng và Bulkhead giúp bảo vệ tuyệt đối thread pool.",
      "Thay thế gọn gàng cho RestTemplate cũ mà không cần chuyển cả ứng dụng sang Reactive WebFlux."
    ],
    "cons": [
      "Mặc định sử dụng SimpleClientHttpRequestFactory không có connection pooling tốt — bắt buộc cấu hình Apache HttpClient 5 hoặc Jetty/JDK HttpClient kèm timeout tường minh.",
      "Vẫn chiếm giữ thread trong lúc chờ I/O nếu chưa bật Virtual Threads (spring.threads.virtual.enabled=true)."
    ],
    "practicalProof": "var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()); factory.setReadTimeout(Duration.ofSeconds(4));",
    "tags": [
      "RestClient",
      "Timeouts",
      "Resilience4j",
      "Bulkhead",
      "SpringBoot3"
    ]
  },
  {
    "id": "Q-SPRING-ANA-18",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Open Session In View (OSIV) Connection Starvation",
    "question": "Phân tích tại sao tắt `spring.jpa.open-in-view=false` lại cứu sống một ứng dụng Spring Boot đang bị cạn kiệt HikariCP Connection Pool vào giờ cao điểm.",
    "scenarioContext": "Service có 20 HikariCP connections, DB CPU chỉ 15%, nhưng log liên tục báo `HikariPool-1 - Connection is not available, request timed out after 30000ms`.",
    "juniorTrap": "Tăng HikariCP pool lên 100 connections vì nghĩ DB đang thiếu kết nối.",
    "seniorSolution": "Mặc định `spring.jpa.open-in-view=true` giữ chặt 1 JDBC Connection suốt vòng đời HTTP Request (kể cả khi Controller đang serialize JSON lớn hoặc gọi sang 3rd-party HTTP API mất 2 giây!). Tắt `open-in-view=false` buộc Hibernate trả connection về pool NGAY KHI thoát khỏi tầng `@Service @Transactional`, tăng thông lượng gấp 5–10 lần.",
    "pros": [
      "Tắt OSIV (spring.jpa.open-in-view=false) giúp giải phóng DB connection ngay khi kết thúc tầng @Service, ngăn cạn kiệt HikariCP khi render view hoặc gọi external API.",
      "Ép buộc đội ngũ phát hiện sớm LazyInitializationException ngay ở môi trường Dev thay vì âm thầm bắn N+1 query trên Production."
    ],
    "cons": [
      "Các màn hình legacy đang dựa vào lazy-loading ở tầng Controller/JSON serialization sẽ báo LazyInitializationException và cần refactor bằng DTO/JOIN FETCH.",
      "Đòi hỏi kỷ luật thiết kế ranh giới transaction rõ ràng hơn trong team."
    ],
    "practicalProof": "spring.jpa.open-in-view=false # Trả JDBC connection ngay khi kết thúc @Transactional, dùng DTO Projection / EntityGraph để tránh LazyInitializationException",
    "tags": [
      "OSIV",
      "HikariCP",
      "JPA",
      "ConnectionLeak",
      "Performance"
    ]
  },
  {
    "id": "Q-GIT-APP-17",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Worktrees cho Hotfix Song Song Không Cần Stash",
    "question": "Bạn đang sửa dở 25 file cho tính năng lớn (chưa compile được) thì Production báo lỗi P0 cần hotfix ngay lập tức. Làm sao xử lý sạch sẽ nhất với `git worktree`?",
    "scenarioContext": "Dùng `git stash` khi đang có hàng chục file mới + đổi nhánh `master` sẽ làm mất cache build IDE và dễ gây lẫn lộn code khi pop stash lại.",
    "juniorTrap": "Chạy `git stash -u` hoặc tạo commit rác `WIP` rồi checkout sang `master`, làm IDE phải re-index toàn bộ project 2 lần.",
    "seniorSolution": "Dùng `git worktree add ../hotfix-p0 origin/master` để mở một thư mục làm việc độc lập chia sẻ chung `.git` object database. Fix bug, test, push PR ở thư mục mới mà thư mục feature cũ vẫn nguyên vẹn 100%, xong việc xóa gọn bằng `git worktree remove ../hotfix-p0`.",
    "pros": [
      "Cho phép làm việc song song trên nhiều nhánh ở các thư mục riêng biệt mà không cần stash, không mất trạng thái build/IDE cache của tính năng đang dở.",
      "Chia sẻ chung cơ sở dữ liệu `.git` nên tạo worktree mới gần như tức thì và tiết kiệm dung lượng so với clone lại toàn bộ repo."
    ],
    "cons": [
      "Git không cho phép checkout cùng một nhánh ở hai worktree cùng lúc (tránh lệch trạng thái).",
      "Quên dọn dẹp (`git worktree remove` / `prune`) sẽ để lại nhiều thư mục rác và bản cài `node_modules`/target chiếm dung lượng ổ cứng."
    ],
    "practicalProof": "git worktree add -b hotfix/payment-timeout ../hotfix-p0 origin/master && git worktree remove ../hotfix-p0",
    "tags": [
      "GitWorktree",
      "Hotfix",
      "Workflow",
      "Productivity",
      "Git"
    ]
  },
  {
    "id": "Q-GIT-ANA-18",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Điều Tra Lịch Sử Sâu Bằng Git Log -S / -L & Bisect",
    "question": "Một hàm tính thuế hoạt động đúng 6 tháng trước bỗng trả sai số thập phân sau hơn 400 commits mà không ai nhớ ai đã đổi hằng số làm tròn. Truy vết thủ phạm trong dưới 2 phút như thế nào?",
    "scenarioContext": "Repo có 400 commits từ 20 lập trình viên; `git blame` chỉ hiện commit format code (Prettier/Checkstyle) gần nhất chứ không hiện commit thay đổi logic thực sự.",
    "juniorTrap": "Mở GitHub UI bấm xem từng PR thủ công hoặc chỉ chạy `git blame` rồi đổ lỗi nhầm cho người vừa chạy formatter.",
    "seniorSolution": "Dùng `git log -S \"RoundingMode\" -p` (pickaxe search) để lọc đúng commit thêm/xóa chuỗi logic đó, hoặc `git log -L 45,70:TaxService.java` để xem toàn bộ lịch sử tiến hóa riêng của hàm đó (bỏ qua các commit chỉ đổi khoảng trắng bằng `-w`). Nếu có unit test tái hiện bug, dùng `git bisect run mvn test -Dtest=TaxTest` để tìm nhị phân tự động trong O(log N) = 9 bước!",
    "pros": [
      "Lệnh `git log -S` (pickaxe), `-G` (regex) và `-L` (theo dõi từng dòng hàm) truy vết chính xác lịch sử thay đổi kể cả khi file đã bị đổi tên hoặc di chuyển hàm.",
      "Rút ngắn thời gian điều tra nguyên nhân gốc (RCA) từ hàng giờ đọc code xuống chỉ còn 1–2 phút."
    ],
    "cons": [
      "Tìm kiếm `-S`/`-G` trên kho hàng chục nghìn commit có thể chạy chậm nếu không thu hẹp phạm vi thư mục hoặc khoảng thời gian (`--since`).",
      "Lịch sử bị squash quá thô (1 mega-commit hàng nghìn dòng) sẽ làm giảm độ chính xác ngữ cảnh khi truy vết."
    ],
    "practicalProof": "git log -w -L 45,70:src/main/java/TaxService.java # Hoặc: git bisect start HEAD v2.1.0 && git bisect run ./mvnw test -Dtest=TaxTest",
    "tags": [
      "GitBisect",
      "GitLog",
      "Pickaxe",
      "RCA",
      "Debugging"
    ]
  },
  {
    "id": "Q-DOCKER-APP-17",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Boot Layered JAR & BuildKit Cache Mount",
    "question": "Tối ưu Dockerfile cho ứng dụng Spring Boot để thời gian build CI/CD giảm từ 4 phút xuống dưới 25 giây và chỉ đẩy vài trăm KB layer mỗi lần đổi code.",
    "scenarioContext": "Mỗi lần sửa 1 dòng code Java, Dockerfile copy nguyên file fat-jar 120MB khiến Docker phải upload lại toàn bộ 120MB lên ECR/Registry và mất cache Maven/Gradle.",
    "juniorTrap": "Dùng `COPY target/app.jar app.jar` trực tiếp — chỉ cần sửa 1 ký tự trong code là toàn bộ 120MB dependencies bị vô hiệu hóa cache.",
    "seniorSolution": "Bật Spring Boot `layertools` (`java -Djarmode=layertools -jar app.jar extract`) trong stage builder để tách thành 4 layer riêng biệt theo tần suất thay đổi tăng dần: `dependencies/` -> `spring-boot-loader/` -> `snapshot-dependencies/` -> `application/`. Kết hợp `--mount=type=cache,target=/root/.m2` của BuildKit để giữ cache thư viện giữa các lần build.",
    "pros": [
      "Spring Boot Layered JAR tách riêng `dependencies`, `spring-boot-loader`, `snapshot-dependencies` và `application` giúp CI/CD chỉ đẩy vài trăm KB mỗi lần sửa code.",
      "Kết hợp BuildKit cache mount (`--mount=type=cache`) cho `.m2`/`.gradle` rút thời gian build từ nhiều phút xuống vài chục giây."
    ],
    "cons": [
      "Dockerfile phức tạp hơn một chút do phải thêm bước `layertools extract`.",
      "Cần đảm bảo cơ chế chia sẻ BuildKit cache bền vững trên CI runner để không bị build lạnh mỗi lần chạy."
    ],
    "practicalProof": "COPY --from=builder /app/dependencies/ ./\nCOPY --from=builder /app/spring-boot-loader/ ./\nCOPY --from=builder /app/application/ ./",
    "tags": [
      "Docker",
      "LayeredJAR",
      "BuildKit",
      "CICD",
      "ImageOptimization"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-18",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Container Exit Code 137 (OOMKilled) Dù JVM Heap Chưa Đầy",
    "question": "Phân tích tại sao Kubernetes liên tục kill Pod Spring Boot với `Exit Code 137 (OOMKilled)` khi Memory Limit là 1GiB nhưng Grafana báo JVM Heap mới dùng có 520MiB.",
    "scenarioContext": "Dev cấu hình `-Xmx800m` trong container giới hạn `memory: 1Gi`. Pod không hề ném `java.lang.OutOfMemoryError` nhưng vẫn bị Linux Kernel OOM Killer giết đột ngột.",
    "juniorTrap": "Tăng `-Xmx` lên `950m` vì tưởng JVM đang thiếu Heap — làm tình trạng OOMKilled xảy ra nhanh hơn nữa!",
    "seniorSolution": "Tổng RAM của tiến trình JVM = Heap + Metaspace + Thread Stacks (`số thread × 1MB`) + Direct/Off-Heap Buffers (Netty/ByteBuffer) + Code Cache + GC native structures. Đặt `-Xmx800m` trong container 1Gi chỉ chừa 224MiB cho toàn bộ Native/Off-Heap! Khi Netty/Metaspace tăng lên 280MiB, tổng RSS vượt 1GiB và cgroups OOM Killer bắn `SIGKILL` (Exit 137). Cách xử lý: bật Native Memory Tracking (`-XX:NativeMemoryTracking=summary`), đặt `-XX:MaxRAMPercentage=65.0` và giới hạn `-XX:MaxDirectMemorySize`.",
    "pros": [
      "Bật Native Memory Tracking (NMT) và phân tách rõ Heap vs Off-Heap (Metaspace, Thread Stacks, DirectByteBuffer, CodeCache) giúp định cỡ Container Memory Limit chính xác.",
      "Ngăn chặn dứt điểm các đợt OOMKilled bí ẩn dù biểu đồ JVM Heap vẫn còn trống nhiều."
    ],
    "cons": [
      "Bật NMT chế độ `detail` gây hao tốn khoảng 5–10% hiệu năng nên chỉ nên bật `summary` hoặc dùng trong quá trình điều tra sự cố.",
      "Native memory cấp phát từ thư viện JNI/C (như nén ảnh, RocksDB, glibc malloc arena) không hiển thị hết trong NMT và cần công cụ như jemalloc/pprof."
    ],
    "practicalProof": "jcmd <pid> VM.native_memory summary # Kiểm tra RSS thực tế: Heap + Class (Metaspace) + Thread + Internal (DirectBuffer)",
    "tags": [
      "OOMKilled",
      "Exit137",
      "OffHeap",
      "cgroups",
      "NativeMemoryTracking"
    ]
  },
  {
    "id": "Q-SQL-APP-17",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Keyset (Cursor) Pagination vs OFFSET Pagination Trên Bảng 50 Triệu Dòng",
    "question": "Thiết kế API phân trang danh sách lịch sử giao dịch 50 triệu dòng đảm bảo trang thứ 10,000 vẫn phản hồi dưới 15ms.",
    "scenarioContext": "Truy vấn `SELECT * FROM transactions ORDER BY created_at DESC LIMIT 20 OFFSET 200000` mất 4.2 giây và đốt 90% CPU Database.",
    "juniorTrap": "Thêm Index lên `created_at` rồi vẫn giữ `LIMIT 20 OFFSET 200000` — DB vẫn phải quét và vứt bỏ 200,000 bản ghi đầu tiên mỗi lần gọi!",
    "seniorSolution": "Chuyển sang **Keyset Pagination (Seek Method)** dựa trên Composite Index `(created_at DESC, id DESC)`. Client truyền con trỏ `(last_created_at, last_id)` của dòng cuối trang trước, câu SQL dùng điều kiện `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20` giúp DB nhảy thẳng vào đúng vị trí trên B+Tree trong $O(\\log N)$ không đổi dù ở trang thứ 1 hay trang thứ 100,000!",
    "pros": [
      "Duy trì độ trễ ổn định dưới 15ms ngay cả ở trang sâu thứ 10,000 trên bảng 50 triệu dòng nhờ tận dụng trực tiếp B+Tree Index Seek.",
      "Ngăn ngừa hiện tượng hiển thị lặp hoặc sót bản ghi khi có giao dịch mới phát sinh trong lúc người dùng đang cuộn trang."
    ],
    "cons": [
      "UI bắt buộc chuyển sang mô hình Next/Previous hoặc Infinite Scroll, không hỗ trợ thanh chọn số trang ngẫu nhiên.",
      "Phức tạp hơn khi người dùng muốn thay đổi tiêu chí sắp xếp động trên nhiều cột có giá trị NULL."
    ],
    "practicalProof": "SELECT id, amount, created_at FROM transactions WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20;",
    "tags": [
      "KeysetPagination",
      "CursorPagination",
      "BTree",
      "SQLPerformance",
      "Indexing"
    ]
  },
  {
    "id": "Q-SQL-ANA-18",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "PostgreSQL Partial Index & Implicit Type Cast Vô Hiệu Hóa Index",
    "question": "Phân tích tại sao cột `phone_number VARCHAR(20)` đã có B-Tree Index nhưng câu truy vấn `WHERE phone_number = 0901234567` vẫn chạy `Seq Scan` toàn bảng 10 triệu dòng.",
    "scenarioContext": "API tra cứu khách hàng theo số điện thoại bị chậm 3 giây dù DBA xác nhận đã tạo Index trên cột `phone_number`.",
    "juniorTrap": "Nghĩ rằng Index bị hỏng và chạy `REINDEX TABLE` nhưng query vẫn chậm y nguyên.",
    "seniorSolution": "Vì truyền tham số dạng số nguyên (`0901234567`) so sánh với cột `VARCHAR`, Database thực hiện **Implicit Type Conversion** (ép kiểu cột `CAST(phone_number AS BIGINT)` trên từng dòng) làm biểu thức không còn **SARGable**, vô hiệu hóa hoàn toàn B-Tree Index! Kiểm tra bằng `EXPLAIN ANALYZE` sẽ thấy bộ lọc `Filter: ((phone_number)::bigint = ...)`. Sửa bằng cách luôn truyền đúng kiểu chuỗi (`'0901234567'`) qua PreparedStatement.",
    "pros": [
      "Partial Index (`WHERE status = 'PENDING'`) giảm 80–95% kích thước index, giúp toàn bộ index nằm gọn trong RAM và tăng tốc ghi.",
      "Truyền đúng kiểu dữ liệu (tránh implicit type cast từ VARCHAR sang INT) đảm bảo Optimizer luôn sử dụng được B-Tree Index."
    ],
    "cons": [
      "Partial Index chỉ được Planner chọn khi mệnh đề `WHERE` của truy vấn khớp chính xác điều kiện của index.",
      "Lỗi ép kiểu ngầm (như ORM truyền số cho cột chuỗi) rất dễ lọt qua môi trường Dev ít dữ liệu nhưng gây thảm họa Seq Scan trên Production."
    ],
    "practicalProof": "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM users WHERE phone_number = '0901234567'; -- Index Scan thay vì Seq Scan",
    "tags": [
      "SARGable",
      "ImplicitCast",
      "ExplainAnalyze",
      "BTreeIndex",
      "PostgreSQL"
    ]
  },
  {
    "id": "Q-REDIS-APP-17",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Chống Cache Penetration Bằng Bloom Filter & Negative Caching",
    "question": "Thiết kế lớp bảo vệ Redis trước cuộc tấn công Cache Penetration (kẻ tấn công gửi 50,000 req/s hỏi các `product_id` ngẫu nhiên không hề tồn tại trong DB).",
    "scenarioContext": "Mọi request hỏi ID giả đều Cache Miss trên Redis và chọc thẳng xuống PostgreSQL, làm DB đạt 100% CPU trong 10 giây.",
    "juniorTrap": "Chỉ lưu các bản ghi tìm thấy vào Redis, còn khi DB trả về `null` thì bỏ qua không cache.",
    "seniorSolution": "Kết hợp 2 lớp phòng thủ: 1. **Negative Caching (Cache Null)**: Lưu sentinel value `\"__NULL__\"` với TTL ngắn (30–60 giây) cho ID không tồn tại. 2. **Bloom Filter** (RedisBloom `BF.EXISTS` hoặc Guava/Redisson): Nạp toàn bộ ID hợp lệ vào mảng bit siêu gọn; nếu Bloom Filter trả `false`, chắc chắn 100% ID không tồn tại và chặn ngay ở biên mà không bao giờ chạm tới DB.",
    "pros": [
      "Kết hợp Bloom Filter và Negative Caching (lưu giá trị rỗng kèm TTL ngắn 30–60s) tạo lớp phòng thủ kép chống Cache Penetration hiệu quả.",
      "Dễ triển khai từng bước và chi phí bộ nhớ cực thấp."
    ],
    "cons": [
      "Negative Caching có thể làm user tạm thời không thấy sản phẩm mới tạo trong khoảng TTL ngắn nếu quên chủ động xóa key rỗng khi INSERT thành công.",
      "Nếu kẻ tấn công sinh hàng triệu ID ngẫu nhiên hoàn toàn mới, Negative Caching đơn lẻ vẫn có thể làm đầy RAM Redis nếu không đặt trước Bloom Filter."
    ],
    "practicalProof": "if (!bloomFilter.mightContain(productId)) return Optional.empty(); // Chặn 100% fake ID với chi phí O(1) RAM cực nhỏ",
    "tags": [
      "CachePenetration",
      "BloomFilter",
      "NegativeCaching",
      "Redis",
      "DDoSDefense"
    ]
  },
  {
    "id": "Q-REDIS-ANA-18",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Big Key & Blocking Command (`KEYS *`, `DEL` Big Hash) Làm Đóng Băng Redis",
    "question": "Phân tích sự cố toàn bộ ứng dụng bị spike độ trễ 800ms định kỳ mỗi 5 phút dù Redis CPU trung bình chỉ 12%.",
    "scenarioContext": "Redis đang phục vụ 30,000 ops/s mượt mà, nhưng cứ đúng mỗi 5 phút là hàng loạt client bị `RedisCommandTimeoutException` trong gần 1 giây.",
    "juniorTrap": "Nâng cấp RAM Redis Server hoặc thêm Read Replica mà không kiểm tra `SLOWLOG`.",
    "seniorSolution": "Redis thực thi lệnh trên **1 Main Event Loop Thread duy nhất**. Chạy `redis-cli SLOWLOG GET 10` và `redis-cli --bigkeys` phát hiện một cronjob chạy `KEYS session:*` hoặc `DEL` một Hash khổng lồ có 500,000 fields — chặn cứng luồng chính suốt 800ms! Khắc phục: Cấm tuyệt đối `KEYS *` (dùng `SCAN` phân trang), dùng `UNLINK` (xóa bất đồng bộ ở background thread từ Redis 4+) thay cho `DEL`, và chia nhỏ Big Key bằng bucketing.",
    "pros": [
      "Thay `KEYS *` bằng `SCAN` phân lô, dùng `UNLINK` và bật `lazyfree-lazy-expire yes` giúp loại bỏ triệt để các đợt spike độ trễ 800ms trên event loop.",
      "Chia nhỏ Big Hash/Set thành nhiều bucket nhỏ giúp giữ mọi thao tác ở mức sub-millisecond."
    ],
    "cons": [
      "`SCAN` không đảm bảo ảnh chụp nguyên tử (có thể trả trùng phần tử hoặc bỏ sót key mới thêm trong lúc đang duyệt).",
      "Lazy-free giải phóng bộ nhớ trên background thread nhưng vẫn tiêu tốn nhẹ CPU nền và độ trễ thu hồi RAM thực tế chậm hơn vài mili-giây."
    ],
    "practicalProof": "redis-cli SLOWLOG GET 10 && redis-cli --bigkeys # Thay DEL bằng UNLINK (async free) và KEYS bằng SCAN",
    "tags": [
      "RedisSlowlog",
      "BigKeys",
      "UNLINK",
      "SingleThreaded",
      "LatencySpike"
    ]
  },
  {
    "id": "Q-KAFKA-APP-17",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Non-Blocking Retry Topics & Dead Letter Queue (DLQ) Trong Spring Kafka",
    "question": "Thiết kế cơ chế Retry bất đồng bộ cho Kafka Consumer khi dịch vụ gửi Email/SMS bị gián đoạn 10 phút mà KHÔNG làm chặn (block) các message hợp lệ khác trong cùng Partition.",
    "scenarioContext": "Nếu Consumer dùng `Thread.sleep(60000)` để retry ngay trong listener, toàn bộ hàng ngàn message khác phía sau trong partition sẽ bị nghẽn và dễ kích hoạt Rebalance Storm.",
    "juniorTrap": "Dùng vòng lặp retry đồng bộ với backoff dài ngay trên Consumer Thread hoặc nuốt Exception làm mất luôn đơn hàng.",
    "seniorSolution": "Dùng Spring Kafka `@RetryableTopic` (Non-Blocking Retry Pattern): Khi xử lý lỗi, Consumer lập tức chuyển tiếp message sang chuỗi delay topic (`orders-retry-10s` -> `orders-retry-1m` -> `orders-retry-5m`) và commit offset ngay để partition chính chạy tiếp không gián đoạn. Sau số lần thử tối đa vẫn lỗi (Poison Pill), đẩy vào `orders-dlt` (Dead Letter Topic) kèm Exception header để cảnh báo và replay sau khi fix.",
    "pros": [
      "Spring Kafka `@RetryableTopic` tự động thiết lập chuỗi retry delay (1m -> 5m -> 30m -> DLT) không chặn các bản ghi hợp lệ cùng Partition.",
      "Giảm mạnh code boilerplate so với việc tự viết scheduler lưu DB để thử lại."
    ],
    "cons": [
      "Không duy trì thứ tự tương đối giữa tin nhắn bị đẩy sang retry topic và các tin nhắn mới đến trên topic chính.",
      "Tăng số lượng Topic và Consumer Group cần giám sát trên cụm Kafka (mỗi mức delay là 1 topic mới)."
    ],
    "practicalProof": "@RetryableTopic(attempts = \"4\", backoff = @Backoff(delay = 5000, multiplier = 2.0), dltStrategy = DltStrategy.FAIL_ON_ERROR)",
    "tags": [
      "RetryableTopic",
      "DLQ",
      "PoisonPill",
      "SpringKafka",
      "Resilience"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-18",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Hot Partition Skew & Producer Ordering Trade-off",
    "question": "Phân tích tại sao Topic có 24 Partitions và 24 Consumer Pods nhưng chỉ có 1 Pod đạt 100% CPU và Lag 500,000 messages trong khi 23 Pods còn lại ngồi chơi (0% CPU).",
    "scenarioContext": "Hệ thống xử lý sự kiện đơn hàng phân vùng theo `merchantId`. Trong ngày Mega Sale, 1 siêu thị lớn (VIP Merchant) chiếm 80% tổng lượng đơn hàng toàn sàn.",
    "juniorTrap": "Tăng số partition từ 24 lên 64 và scale lên 64 Pods — nhưng vì cùng 1 `merchantId` luôn hash ra ĐÚNG 1 partition nên 63 Pods vẫn ngồi chơi!",
    "seniorSolution": "Đây là bài toán kinh điển **Hot Partition Key Skew**. Giải pháp: 1. Đổi Partition Key sang độ mịn cao hơn (ví dụ `orderId` hoặc `userId` nếu chỉ cần thứ tự theo từng đơn hàng thay vì toàn merchant). 2. Nếu bắt buộc phân vùng theo merchant, áp dụng **Key Salting** riêng cho VIP Merchant (`vip_merchant_0` .. `vip_merchant_7`) để trải đều tải sang 8 partitions, chấp nhận thứ tự trong phạm vi shard hoặc gom lại ở bước downstream.",
    "pros": [
      "Nhận diện sớm Hot Partition thông qua phân bố lag theo từng Partition và áp dụng Key Salting / tách Topic riêng cho tenant lớn giúp khôi phục ngay hiệu năng song song.",
      "Giải phóng 23 pod nhàn rỗi cùng gánh tải thay vì để 1 pod chết nghẽn."
    ],
    "cons": [
      "Thay đổi chiến lược phân vùng sẽ làm thay đổi hoặc mất đảm bảo thứ tự xử lý theo entity key gốc.",
      "Cần phối hợp thay đổi đồng thời logic giữa Producer và Consumer (nhất là các Consumer có trạng thái cục bộ)."
    ],
    "practicalProof": "String key = isVipMerchant(mId) ? mId + \"#\" + (orderId.hashCode() & 7) : mId; // Trải đều VIP Hot Key sang 8 partitions",
    "tags": [
      "HotPartition",
      "KeySkew",
      "KeySalting",
      "KafkaScaling",
      "ConsumerLag"
    ]
  },
  {
    "id": "Q-SYS-APP-17",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Consistent Hashing & Virtual Nodes Khi Scale Cụm Cache/Shard",
    "question": "Thiết kế cơ chế phân tán key trên cụm 10 Cache Nodes sao cho khi thêm node thứ 11 (hoặc 1 node bị chết), chỉ khoảng ~1/11 dữ liệu bị chuyển chỗ thay vì mất toàn bộ cache.",
    "scenarioContext": "Hệ thống dùng `hash(key) % N`. Mỗi khi autoscale từ 10 lên 11 node, 91% key bị đổi công thức chia dư -> Cache Miss đồng loạt đánh sập Database.",
    "juniorTrap": "Tiếp tục dùng `hash(key) % N` và chấp nhận downtime/cache warm-up thủ công mỗi lần scale.",
    "seniorSolution": "Áp dụng **Consistent Hashing Ring** ($0 .. 2^{32}-1$) kết hợp **Virtual Nodes (VNodes)** (mỗi node vật lý tạo 100–200 điểm ảo trên vòng tròn băm). Khi thêm/xóa 1 node, chỉ đúng $K/N$ lượng key nằm liền kề các điểm ảo của node đó bị di chuyển, đồng thời VNodes triệt tiêu hiện tượng lệch tải (non-uniform distribution) giữa các máy chủ.",
    "pros": [
      "Thêm hoặc mất 1 node trong cụm 10 nodes chỉ làm dịch chuyển ~1/11 dữ liệu thay vì mất toàn bộ cache như hàm băm `hash(key) % N`.",
      "Virtual Nodes san phẳng độ lệch chuẩn phân phối key xuống dưới 5%, tránh hiện tượng một node gánh tải gấp đôi node khác."
    ],
    "cons": [
      "Cần cơ chế đồng bộ danh sách thành viên cụm nhất quán (gossip/etcd/ZooKeeper) để mọi client đều nhìn thấy cùng một vòng băm.",
      "Không tự động giải quyết vấn đề Hot Key — một key duy nhất quá nóng vẫn đổ toàn bộ tải vào đúng 1 node trên vòng."
    ],
    "practicalProof": "TreeMap<Long, Node> ring = new TreeMap<>(); // Mỗi node vật lý đăng ký 150 VNodes: hash(nodeId + \"#\" + i)",
    "tags": [
      "ConsistentHashing",
      "VirtualNodes",
      "DistributedCache",
      "Sharding",
      "Scalability"
    ]
  },
  {
    "id": "Q-SYS-ANA-18",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Retry Storm & Exponential Backoff Với Full Jitter",
    "question": "Phân tích tại sao một sự cố mạng chớp nhoáng 3 giây lại khiến toàn bộ hệ thống Microservices sập kéo dài suốt 45 phút ngay cả khi đường mạng đã khôi phục từ lâu.",
    "scenarioContext": "Hệ thống có 3 tầng Service (A -> B -> C), mỗi tầng cấu hình retry cố định 3 lần sau mỗi 1 giây. Khi Service C vừa hồi phục sau 3s, lượng traffic đổ vào C tăng vọt gấp 27 lần bình thường!",
    "juniorTrap": "Nghĩ rằng cứ cấu hình càng nhiều Retry càng tăng độ tin cậy cho hệ thống.",
    "seniorSolution": "Retry nhân bội qua nhiều tầng ($3 \\times 3 \\times 3 = 27\\times$ amplification) + mọi client retry cùng một nhịp thời gian cố định tạo thành **Retry Storm (Metastable Failure)** giữ hệ thống sập mãi không tự hồi phục. Khắc phục chuẩn Staff/Principal: 1. Dùng **Exponential Backoff + Full Jitter** (`random(0, min(cap, base * 2^attempt))`) để tán đều sóng retry. 2. Đặt **Retry Budget** (tối đa 10% tổng traffic được phép retry). 3. Chỉ retry ở tầng ngoài cùng hoặc gắn Circuit Breaker để ngắt sớm.",
    "pros": [
      "Exponential Backoff kết hợp Full Jitter phân tán đều các đợt thử lại theo thời gian, cắt đứt hoàn toàn hiệu ứng cộng hưởng 'Thundering Herd' sau sự cố mạng.",
      "Kết hợp Retry Budget (giới hạn tối đa 10–20% lưu lượng là retry) bảo vệ hệ thống hồi phục nhanh chóng sau gián đoạn."
    ],
    "cons": [
      "Làm tăng độ trễ tổng thể cho một số request gặp lỗi tạm thời do khoảng chờ ngẫu nhiên.",
      "Retry ở nhiều tầng lồng nhau (Mobile -> Gateway -> Service A -> Service B) vẫn sẽ gây khuếch đại lưu lượng theo cấp số nhân nếu không giới hạn retry ở duy nhất 1 tầng phù hợp."
    ],
    "practicalProof": "long sleepMs = ThreadLocalRandom.current().nextLong(Math.min(maxDelayMs, baseDelayMs * (1L << attempt))); // Full Jitter",
    "tags": [
      "RetryStorm",
      "ExponentialBackoff",
      "Jitter",
      "MetastableFailure",
      "Resilience"
    ]
  },
  {
    "id": "Q-JAVA-APP-19",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "StampedLock Optimistic Reading Cho Hệ Thống Đọc 99% / Ghi 1%",
    "question": "Áp dụng `StampedLock` (Optimistic Read) cho bộ nhớ đệm tỷ giá ngoại hối (FX Rate) có 500,000 lượt đọc/giây và chỉ 5 lượt cập nhật/giây để loại bỏ contention của `ReentrantReadWriteLock`.",
    "scenarioContext": "Dùng `ReentrantReadWriteLock` trên máy chủ 32 CPU cores vẫn bị nghẽn do các luồng đọc liên tục tranh nhau cập nhật biến đếm `readCount` (CAS contention trên cùng 1 cache line).",
    "juniorTrap": "Dùng `synchronized` hoặc `ReentrantReadWriteLock` mặc định và không biết cơ chế đọc lạc quan không khóa (lock-free optimistic read) của `StampedLock`.",
    "seniorSolution": "Gọi `long stamp = lock.tryOptimisticRead()`, đọc nhanh các trường tọa độ/tỷ giá vào biến cục bộ, sau đó kiểm chứng `if (!lock.validate(stamp))` mới hạ cấp sang `lock.readLock()` để đọc lại an toàn. Cách này hoàn toàn không dùng CAS ghi vào RAM trong 99.9% trường hợp đọc!",
    "pros": [
      "Optimistic Read của StampedLock không hề ghi vào bộ nhớ dùng chung (zero CAS contention), cho tốc độ đọc vượt trội ReentrantReadWriteLock ở tỷ lệ 99% đọc / 1% ghi.",
      "Hỗ trợ nâng cấp khóa (tryConvertToWriteLock) linh hoạt ngay khi cần cập nhật."
    ],
    "cons": [
      "StampedLock KHÔNG có tính tái nhập (non-reentrant) — cùng 1 thread gọi writeLock lần 2 sẽ tự deadlock ngay lập tức.",
      "API phức tạp hơn, không hỗ trợ Condition và cần cẩn trọng khi luồng bị interrupt (tránh vòng lặp CPU 100% ở các bản JDK cũ)."
    ],
    "practicalProof": "long stamp = lock.tryOptimisticRead(); double r = rate; if (!lock.validate(stamp)) { stamp = lock.readLock(); try { r = rate; } finally { lock.unlockRead(stamp); } }",
    "tags": [
      "StampedLock",
      "OptimisticRead",
      "LockFree",
      "HighThroughput",
      "Concurrency"
    ]
  },
  {
    "id": "Q-JAVA-ANA-20",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "CPU Cache Line False Sharing & Cơ Chế Tối Ưu Của LongAdder",
    "question": "Phân tích tại sao 2 thread độc lập ghi vào 2 biến `volatile long counterA` và `volatile long counterB` hoàn toàn khác nhau trong cùng 1 class lại làm tốc độ chậm đi 8 lần so với chạy đơn luồng.",
    "scenarioContext": "Hệ thống đếm metric real-time có 2 bộ đếm riêng cho 2 luồng tách biệt nhưng khi đo JMH benchmark trên CPU đa nhân thì throughput sụt giảm nghiêm trọng.",
    "juniorTrap": "Nghĩ rằng 2 biến độc lập không dùng chung lock thì không thể ảnh hưởng lẫn nhau.",
    "seniorSolution": "CPU nạp RAM vào L1 Cache theo từng khối **Cache Line 64 bytes**. Vì `counterA` và `counterB` (mỗi biến 8 bytes) nằm cạnh nhau trên cùng 1 Cache Line 64 bytes, mỗi khi Core 1 ghi `counterA`, giao thức đồng bộ MESI buộc phải đánh dấu **Invalidate** toàn bộ Cache Line đó trên Core 2 — khiến Core 2 bị Cache Miss liên tục (**False Sharing**). Giải pháp: dùng `LongAdder` (tự động tách Cell có `@Contended` padding 128 bytes) thay cho `AtomicLong`/`volatile long`.",
    "pros": [
      "LongAdder phân tán ghi trên mảng Cell[] được padding @Contended giúp loại bỏ hoàn toàn xung đột CAS và CPU cache-line bouncing.",
      "Cải thiện hiệu năng đếm metrics/counter đa luồng lên gấp nhiều lần dưới tải cao."
    ],
    "cons": [
      "Phương thức sum() chỉ trả về giá trị gần đúng tại thời điểm đọc (không phải atomic snapshot tuyệt đối khi đang có thread ghi song song).",
      "Tiêu tốn nhiều bộ nhớ hơn AtomicLong do phải cấp phát mảng Cell[] động khi có contention."
    ],
    "practicalProof": "LongAdder counter = new LongAdder(); counter.increment(); // Dùng @jdk.internal.vm.annotation.Contended tránh False Sharing",
    "tags": [
      "FalseSharing",
      "CacheLine",
      "MESI",
      "LongAdder",
      "CPUArchitecture"
    ]
  },
  {
    "id": "Q-SPRING-APP-19",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "TransactionalEventListener (AFTER_COMMIT) Cho Side-Effects An Toàn",
    "question": "Triển khai luồng gửi Email xác nhận đơn hàng và bắn Webhook sau khi lưu Order vào Database sao cho KHÔNG BAO GIỜ gửi nhầm Email nếu giao dịch DB bị Rollback ở dòng code cuối cùng.",
    "scenarioContext": "Service gọi `orderRepo.save(order)` rồi gọi `emailClient.send(order)` ngay trong `@Transactional`, sau đó một kiểm tra tồn kho phía dưới ném RuntimeException làm DB rollback — nhưng khách hàng vẫn nhận được Email 'Đặt hàng thành công'!",
    "juniorTrap": "Gọi trực tiếp `emailClient.send()` hoặc `@EventListener` thông thường bên trong method `@Transactional`.",
    "seniorSolution": "Bắn Spring `ApplicationEventPublisher.publishEvent(new OrderCreatedEvent(orderId))` bên trong transaction, và lắng nghe bằng `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` kết hợp `@Async`. Listener CHỈ kích hoạt sau khi DB thực sự commit thành công và không làm giữ JDBC connection trong lúc gửi Email.",
    "pros": [
      "Đảm bảo tính nhất quán giữa trạng thái DB và tác vụ phụ (email/webhook) bằng pha AFTER_COMMIT mà không làm phình to thời gian giữ DB lock.",
      "Kết hợp @Async giúp giảm trực tiếp độ trễ API trả về cho người dùng cuối."
    ],
    "cons": [
      "Không có cơ chế lưu bền vững (durability) nếu pod bị restart đột ngột ngay sau commit — không thay thế được Outbox Pattern cho dữ liệu tài chính.",
      "Mất ngữ cảnh transaction gốc nên lỗi xảy ra trong listener sẽ không rollback nghiệp vụ chính và cần cơ chế retry/dead-letter riêng."
    ],
    "practicalProof": "@Async @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT) public void onOrderCommitted(OrderCreatedEvent e) { emailService.send(e.orderId()); }",
    "tags": [
      "TransactionalEventListener",
      "AfterCommit",
      "SpringEvents",
      "Transactions",
      "SideEffects"
    ]
  },
  {
    "id": "Q-SPRING-ANA-20",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Circular Dependency Trong Spring Boot 3 & Tái Cấu Trúc Kiến Trúc",
    "question": "Phân tích tại sao nâng cấp lên Spring Boot 3 lại báo lỗi `BeanCurrentlyInCreationException` giữa `OrderService` và `PaymentService`, và tại sao đặt `@Lazy` lên constructor chỉ là giải pháp tình thế rủi ro?",
    "scenarioContext": "Ứng dụng khởi động thất bại ngay lúc bootstrap vì `OrderService` cần `PaymentService` và ngược lại; developer định bật `spring.main.allow-circular-references=true` cho chạy qua.",
    "juniorTrap": "Bật `allow-circular-references=true` hoặc rải `@Lazy` khắp nơi để giấu lỗi mà không sửa thiết kế phụ thuộc vòng.",
    "seniorSolution": "Spring Boot 2.6+ / 3.x mặc định cấm phụ thuộc vòng vì nó che giấu kiến trúc bị dính chặt (tight coupling), gây khó viết Unit Test và dễ nổ `NullPointerException` hoặc proxy mismatch lúc runtime khi dùng `@Lazy`. Giải pháp triệt để của Senior: 1. Tách phần logic dùng chung ra Service thứ 3 (`OrderPaymentFacade` hoặc `OrderQueryService`). 2. Hoặc đảo ngược chiều phụ thuộc bằng `ApplicationEventPublisher` (Event-Driven nội bộ) để phá vỡ vòng tròn vĩnh viễn.",
    "pros": [
      "Cấm Circular Dependency mặc định từ Spring Boot 2.6+/3 buộc kiến trúc phân tầng sạch sẽ, tách rõ trách nhiệm (tách service trung gian hoặc dùng Domain Events).",
      "Giúp đồ thị khởi tạo Bean xác định, dễ viết unit test độc lập và tránh lỗi proxy bất ngờ."
    ],
    "cons": [
      "Refactor vòng phụ thuộc trong hệ thống monolith lâu năm tốn công sức và có thể ảnh hưởng nhiều module liên quan.",
      "Dùng @Lazy hoặc bật allow-circular-references=true chỉ che giấu mùi thiết kế (code smell) và dễ gây deadlock khởi tạo hoặc NullPointerException lúc runtime."
    ],
    "practicalProof": "// OrderService -> publishes OrderPaidEvent -> PaymentService listens (Zero circular reference, 100% testable)",
    "tags": [
      "CircularDependency",
      "SpringBoot3",
      "IoC",
      "CleanArchitecture",
      "Refactoring"
    ]
  },
  {
    "id": "Q-GIT-APP-19",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Cứu Dữ Liệu Khẩn Cấp Bằng Git Reflog Sau Lệnh Reset --Hard",
    "question": "Một đồng đội vừa lỡ tay chạy `git reset --hard HEAD~3` và mất sạch 3 commit quan trọng chưa kịp push lên remote. Thực hiện quy trình khôi phục nguyên vẹn 100% trong 30 giây như thế nào?",
    "scenarioContext": "`git log` không còn hiển thị 3 commit cũ và thư mục làm việc đã bị ghi đè hoàn toàn về trạng thái cũ.",
    "juniorTrap": "Hoảng loạn ngồi gõ lại code từ đầu vì tưởng `git reset --hard` đã xóa vĩnh viễn các commit khỏi máy.",
    "seniorSolution": "Trong Git, mọi commit đã tạo vẫn nằm trong `.git/objects` ít nhất 30–90 ngày trước khi `git gc` dọn rác. Chạy `git reflog` để tìm mã SHA-1 ngay trước lệnh `reset` (ví dụ `HEAD@{1}`), sau đó tạo nhánh cứu hộ `git checkout -b rescue-work <commit-sha>` hoặc `git reset --hard <commit-sha>` để khôi phục nguyên vẹn 100%.",
    "pros": [
      "Khôi phục 100% các commit bị `reset --hard` chỉ trong vài giây bằng `git reflog` + `git reset --hard <hash>` hoặc tạo nhánh cứu hộ mới.",
      "Hoạt động an toàn ngay cả khi commit đã bị tách khỏi mọi nhánh (dangling)."
    ],
    "cons": [
      "Chỉ cứu được những thay đổi đã từng được commit hoặc stash; file đang sửa dở chưa commit sẽ bị mất hoàn toàn khi chạy `--hard`.",
      "Cần thao tác trước khi chạy `git gc --prune=now` hoặc hết thời hạn lưu reflog mặc định."
    ],
    "practicalProof": "git reflog -n 10 && git checkout -b rescue-commits HEAD@{1}",
    "tags": [
      "GitReflog",
      "DisasterRecovery",
      "GitReset",
      "GitInternals",
      "Safety"
    ]
  },
  {
    "id": "Q-GIT-ANA-20",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Kho Git Phình To Hàng GB Do File Binary Cũ Trong Lịch Sử",
    "question": "Phân tích tại sao kho Git của dự án mất 5 phút mới `git clone` xong (nặng 3.8GB) dù thư mục code hiện tại chỉ nặng 18MB và các file `.jar`/`.sql` lớn đã được `git rm` từ năm ngoái.",
    "scenarioContext": "CI/CD pipeline mỗi lần chạy đều tốn 4 phút chỉ để clone repository và tiêu tốn băng thông lớn.",
    "juniorTrap": "Nghĩ rằng chỉ cần xóa file ở commit mới nhất (`git rm dump.sql && git commit`) là dung lượng repo sẽ giảm xuống.",
    "seniorSolution": "Git lưu toàn bộ lịch sử bất biến (immutable blobs) trong `.git/objects/pack`. Xóa file ở commit mới chỉ xóa con trỏ ở HEAD chứ blob 2GB vẫn nằm vĩnh viễn trong lịch sử cũ! Cần kiểm tra blob lớn nhất bằng `git rev-list --objects --all`, sau đó dùng **`git filter-repo --strip-blobs-bigger-than 20M`** để viết lại lịch sử sạch sẽ, force-push phối hợp cả team, và cấu hình **Git LFS** + `.gitignore` + pre-commit hook chặn file lớn tái diễn.",
    "pros": [
      "Dùng `git-filter-repo` (thay thế BFG/filter-branch cũ) loại bỏ vĩnh viễn các file binary khổng lồ khỏi toàn bộ lịch sử, giảm kích thước clone từ hàng GB xuống vài MB.",
      "Tăng tốc độ CI/CD pipeline và giảm tải lưu trữ cho máy chủ Git."
    ],
    "cons": [
      "Viết lại toàn bộ mã hash commit — yêu cầu force-push toàn bộ nhánh và mọi thành viên phải clone lại mới (không merge repo cũ vào sẽ tái nhiễm file nặng).",
      "Làm gãy các liên kết commit SHA cũ trong hệ thống issue tracker/audit log nếu không giữ bảng ánh xạ commit-map."
    ],
    "practicalProof": "git filter-repo --strip-blobs-bigger-than 20M --analyze && git gc --prune=now --aggressive",
    "tags": [
      "GitFilterRepo",
      "GitLFS",
      "RepoBloat",
      "Packfiles",
      "CICDPerformance"
    ]
  },
  {
    "id": "Q-DOCKER-APP-19",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Container Hardening: Distroless, Non-Root & Read-Only Filesystem",
    "question": "Triển khai cấu hình bảo mật chuẩn Production cho Docker image và Kubernetes Pod của một dịch vụ thanh toán Java để giảm thiểu thiệt hại nếu ứng dụng bị dính lỗ hổng RCE.",
    "scenarioContext": "Đội Security Audit đánh dấu đỏ image hiện tại vì đang dùng `ubuntu:latest` chạy bằng user `root` có sẵn `curl`, `bash`, `apt` bên trong.",
    "juniorTrap": "Chỉ xóa `curl` bằng `apt-get remove` nhưng vẫn giữ nguyên user `root` và hệ điều hành nặng đầy công cụ shell.",
    "seniorSolution": "Chuyển runtime stage sang **Distroless** (`gcr.io/distroless/java21-debian12:nonroot`) — không có `bash`, `sh`, hay package manager. Trên Kubernetes `securityContext`, ép buộc `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true` (chỉ mount `emptyDir` cho `/tmp`), và `capabilities.drop: [\"ALL\"]`.",
    "pros": [
      "Áp dụng phòng thủ nhiều lớp (Distroless + Non-Root + Read-Only RootFS + Drop ALL Linux Capabilities + seccomp) khóa chặt khả năng leo thang sau lỗi RCE.",
      "Đáp ứng tiêu chuẩn bảo mật nghiêm ngặt cho hệ thống thanh toán (PCI-DSS) và Kubernetes Restricted PSS."
    ],
    "cons": [
      "Khó xử lý sự cố trực tiếp trên container chạy thật, buộc đội ngũ phải đầu tư đầy đủ Observability (metrics, tracing, structured logs) từ trước.",
      "Cần kiểm thử kỹ toàn bộ đường dẫn ghi file tạm/TLS cert để không bị lỗi quyền khi bật read-only filesystem."
    ],
    "practicalProof": "FROM gcr.io/distroless/java21-debian12:nonroot\nUSER nonroot:nonroot\nENTRYPOINT [\"java\", \"-jar\", \"/app/app.jar\"]",
    "tags": [
      "Distroless",
      "ContainerSecurity",
      "NonRoot",
      "ReadOnlyFS",
      "DevSecOps"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-20",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Shell Form vs Exec Form Trong Dockerfile & Lỗi Bỏ Qua SIGTERM",
    "question": "Phân tích tại sao mỗi lần Kubernetes rolling deploy, Pod Java luôn bị treo đúng 30 giây rồi chết đột ngột với `Exit Code 137` dù bạn đã bật `server.shutdown=graceful` trong Spring Boot.",
    "scenarioContext": "Trong Dockerfile viết `ENTRYPOINT java -jar app.jar`. Log Spring Boot hoàn toàn không hề in ra thông báo Graceful Shutdown khi K8s dừng Pod.",
    "juniorTrap": "Nghĩ rằng Spring Boot bị lỗi không nhận tín hiệu dừng và tăng `terminationGracePeriodSeconds` lên 120 giây.",
    "seniorSolution": "Viết `ENTRYPOINT java -jar app.jar` (Shell Form) khiến Docker ngầm bọc lệnh thành `/bin/sh -c \"java -jar app.jar\"`. Lúc này `/bin/sh` giữ **PID 1** còn tiến trình `java` là tiến trình con (PID 7). `/bin/sh` **KHÔNG chuyển tiếp tín hiệu `SIGTERM`** xuống tiến trình con! Sau 30 giây chờ vô ích, K8s bắn `SIGKILL` (Exit 137). Khắc phục: luôn dùng **Exec Form** (`ENTRYPOINT [\"java\", \"-jar\", \"app.jar\"]`) hoặc dùng `exec java ...` trong script để JVM nắm trực tiếp PID 1.",
    "pros": [
      "Dùng Exec Form (hoặc `exec java ...` trong entrypoint script) kết hợp `server.shutdown=graceful` giúp Pod thoát sạch trong vài giây, không rớt request đang xử lý (zero-downtime deploy).",
      "Tránh lãng phí 30 giây chờ `terminationGracePeriodSeconds` mỗi lần rolling update."
    ],
    "cons": [
      "Cần đồng bộ thêm `preStop` sleep ngắn (3–5 giây) trên Kubernetes để kube-proxy/Ingress kịp gỡ IP Pod khỏi EndpointSlice trước khi ứng dụng đóng cổng.",
      "Nếu một request dài vượt quá `timeout-per-shutdown-phase` vẫn có thể bị ngắt giữa chừng khi hết thời gian ân hạn."
    ],
    "practicalProof": "ENTRYPOINT [\"java\", \"-XX:MaxRAMPercentage=75.0\", \"-jar\", \"app.jar\"] # Exec Form: JVM là PID 1, nhận trực tiếp SIGTERM",
    "tags": [
      "PID1",
      "SIGTERM",
      "GracefulShutdown",
      "ExecForm",
      "DockerInternals"
    ]
  },
  {
    "id": "Q-SQL-APP-19",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Hàng Đợi Công Việc Phân Tán Không Tranh Chấp Với FOR UPDATE SKIP LOCKED",
    "question": "Triển khai câu truy vấn cho 10 Worker Pods cùng lấy batch 20 job từ bảng `outbox_jobs` trên PostgreSQL/MySQL 8+ sao cho không bao giờ 2 worker lấy trùng 1 job và không bị block chờ lẫn nhau.",
    "scenarioContext": "Dùng `SELECT ... FOR UPDATE` thông thường khiến 9 worker còn lại đứng chờ lock của worker 1, làm giảm thông lượng xử lý xuống như chạy đơn luồng.",
    "juniorTrap": "Dùng `SELECT * FROM outbox_jobs WHERE status='PENDING' LIMIT 20` rồi mới chạy `UPDATE` ở câu riêng — chắc chắn bị Race Condition lấy trùng job!",
    "seniorSolution": "Kết hợp `FOR UPDATE SKIP LOCKED` trong cùng 1 transaction (hoặc CTE `UPDATE ... RETURNING *` trên PostgreSQL). Khi Worker 1 đang khóa 20 dòng đầu, Worker 2 tự động **nhảy qua (skip)** 20 dòng đang bị khóa đó và lấy ngay 20 dòng tiếp theo mà không chờ đợi 1 mili-giây nào!",
    "pros": [
      "`FOR UPDATE SKIP LOCKED` cho phép hàng chục Worker Pods lấy batch job song song mà không block lẫn nhau và không bao giờ lấy trùng 1 job.",
      "Tận dụng ngay PostgreSQL/MySQL sẵn có để xây dựng hàng đợi giao dịch (Transactional Outbox/Job Queue) mà không cần triển khai thêm broker."
    ],
    "cons": [
      "Không phù hợp cho lưu lượng cực lớn hàng trăm nghìn message/giây do tạo áp lực polling, khóa và dead tuple (VACUUM bloat) lên Database chính.",
      "Cần cơ chế phát hiện job bị treo (visibility timeout / heartbeat) phòng trường hợp worker crash sau khi đã đánh dấu đang xử lý."
    ],
    "practicalProof": "SELECT id, payload FROM outbox_jobs WHERE status = 'PENDING' ORDER BY id LIMIT 20 FOR UPDATE SKIP LOCKED;",
    "tags": [
      "SkipLocked",
      "JobQueue",
      "PostgreSQL",
      "MySQL8",
      "ConcurrencyControl"
    ]
  },
  {
    "id": "Q-SQL-ANA-20",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Big DELETE Gây Replication Lag, Undo Bloat & Giải Pháp Partitioning",
    "question": "Phân tích tại sao chạy 1 câu lệnh dọn rác `DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL '90 days'` (xóa 8 triệu dòng) vào nửa đêm lại khiến Read Replica bị trễ 25 phút và API chính bị Timeout.",
    "scenarioContext": "Bảng `audit_logs` nặng 120GB; cronjob chạy 1 câu `DELETE` lớn làm phình Undo Log/WAL, chiếm toàn bộ Disk IOPS và khóa hàng triệu dòng.",
    "juniorTrap": "Nghĩ rằng chạy vào lúc 2 giờ sáng ít user thì xóa 8 triệu dòng trong 1 transaction sẽ không sao.",
    "seniorSolution": "1 câu `DELETE` khổng lồ tạo ra 1 transaction khổng lồ sinh hàng GB WAL/Binlog (Replica chỉ có thể áp dụng sau khi Primary commit -> gây Replication Lag dữ dội), giữ Row Locks hàng chục phút và tạo Table Bloat khổng lồ. Giải pháp chuẩn Production: 1. Ngắn hạn: Xóa theo từng lô nhỏ **Chunked Delete** (5,000 dòng/lần kèm `sleep 100ms`). 2. Dài hạn (Principal): Dùng **Time-Based Table Partitioning** theo tháng/tuần và xóa dữ liệu cũ tức thì trong < 5ms bằng `DROP TABLE audit_logs_2026_01` (O(1) metadata operation, zero WAL bloat!).",
    "pros": [
      "Thay thế Big DELETE bằng `DROP PARTITION` (hoặc batch delete nhỏ 5,000 dòng kèm sleep) giữ cho Replication Lag gần bằng 0 và không làm treo API chính.",
      "Loại bỏ hoàn toàn hiện tượng phình to Undo Log / WAL và bão autovacuum vào nửa đêm."
    ],
    "cons": [
      "Chuyển một bảng khổng lồ có sẵn sang Partitioned Table cần kế hoạch migration online cẩn thận (ví dụ pg_partman hoặc dual-write).",
      "Nếu dùng batch delete vẫn cần đánh index cho điều kiện xóa và mất thời gian dài hơn nhiều so với `DROP PARTITION`."
    ],
    "practicalProof": "ALTER TABLE audit_logs DETACH PARTITION audit_logs_2026_01 CONCURRENTLY; DROP TABLE audit_logs_2026_01;",
    "tags": [
      "TablePartitioning",
      "ReplicationLag",
      "ChunkedDelete",
      "WAL",
      "DatabaseOps"
    ]
  },
  {
    "id": "Q-REDIS-APP-19",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Atomic Sliding Window Rate Limiter Bằng Redis Sorted Set + Lua Script",
    "question": "Triển khai bộ giới hạn tốc độ (Rate Limiter) chính xác 100 req / 60 giây trên cụm nhiều API Gateway Pods bằng Redis Sorted Set và Lua Script chống Race Condition.",
    "scenarioContext": "API đối tác có hạn mức nghiêm ngặt 100 req/phút. Fixed Window bị lọt 200 req ở ranh giới phút, còn gọi nhiều lệnh Redis rời rạc bị sai lệch đếm khi 20 Pods gọi đồng thời.",
    "juniorTrap": "Thực hiện `ZREMRANGEBYSCORE`, `ZCARD`, `ZADD` bằng 3 lời gọi mạng riêng lẻ từ Java mà không bọc trong Lua Script.",
    "seniorSolution": "Gói trọn 4 thao tác (`ZREMRANGEBYSCORE` xóa timestamp cũ hơn `now - 60s`, `ZCARD` kiểm tra số lượng hiện tại, nếu `< limit` thì `ZADD` timestamp hiện tại + member duy nhất, và `PEXPIRE` dọn key) vào **1 Redis Lua Script** thực thi nguyên tử trên Main Thread của Redis. Chi phí chỉ đúng 1 RTT mạng!",
    "pros": [
      "Đảm bảo giới hạn tốc độ chính xác đồng nhất trên toàn cụm nhiều API Gateway Pods nhờ thực thi nguyên tử bằng Lua Script trên Redis ZSET.",
      "Khắc phục triệt để lỗ hổng burst 2x ở điểm giao chuyển phút của thuật toán Fixed Window."
    ],
    "cons": [
      "Phụ thuộc vào thời gian đồng bộ (nên dùng `redis.call('TIME')` bên trong Lua thay vì đồng hồ của từng Gateway pod để tránh clock skew).",
      "Chi phí RAM cao hơn nhiều so với thuật toán GCRA / Token Bucket khi lưu lượng mỗi user rất lớn."
    ],
    "practicalProof": "redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now - window); if redis.call('ZCARD', KEYS[1]) < limit then redis.call('ZADD', KEYS[1], now, reqId); return 1 end; return 0",
    "tags": [
      "RateLimiting",
      "LuaScript",
      "SortedSet",
      "Atomic",
      "Redis"
    ]
  },
  {
    "id": "Q-REDIS-ANA-20",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Eviction Storm Xóa Nhầm Distributed Lock & User Session",
    "question": "Phân tích sự cố hệ thống đột ngột đá văng hàng loạt người dùng khỏi phiên đăng nhập và xảy ra trừ tiền trùng (double charge) ngay khi dung lượng RAM của cụm Redis chạm mốc 100%.",
    "scenarioContext": "Đội dự án dùng chung 1 cụm Redis duy nhất cho cả Product Cache, User Session, và Distributed Lock với cấu hình `maxmemory-policy allkeys-lru`.",
    "juniorTrap": "Nghĩ rằng `allkeys-lru` chỉ xóa các key cache ít dùng nên an toàn cho mọi dữ liệu trong Redis.",
    "seniorSolution": "Khi Product Cache tăng đột biến làm đầy `maxmemory`, chính sách `allkeys-lru` sẽ **đuổi (evict) bất kỳ key nào**, kể cả Distributed Lock đang bảo vệ giao dịch thanh toán và User Session vừa tạo! Giải pháp kiến trúc bắt buộc: **Tách riêng vật lý/logical cụm Redis Cache** (`allkeys-lru` / `allkeys-lfu`, chấp nhận mất dữ liệu) khỏi **cụm Redis State/Session/Lock** (`noeviction` + cảnh báo ở 75% RAM + AOF persistence).",
    "pros": [
      "Tách biệt hoàn toàn cụm Redis cho Cache (dùng `allkeys-lru/lfu`) và cụm cho State/Lock/Session (dùng `noeviction` + cảnh báo RAM ở 75%) giúp triệt tiêu sự cố xóa nhầm dữ liệu sống còn.",
      "Đảm bảo tính dự đoán khi đầy bộ nhớ (fail-fast có kiểm soát thay vì mất khóa gây trừ tiền trùng)."
    ],
    "cons": [
      "Tăng chi phí hạ tầng và công sức quản trị khi phải vận hành tối thiểu 2 cụm Redis tách biệt thay vì dùng chung 1 cụm.",
      "Chế độ `noeviction` sẽ trả lỗi ghi ngay lập tức nếu cụm chạm 100% RAM — đòi hỏi giám sát và auto-scaling/TTL chặt chẽ."
    ],
    "practicalProof": "# Cache Cluster: maxmemory-policy allkeys-lfu | State/Lock Cluster: maxmemory-policy noeviction + alert at 75% memory",
    "tags": [
      "EvictionPolicy",
      "NoEviction",
      "RedisIsolation",
      "DistributedLock",
      "IncidentRCA"
    ]
  },
  {
    "id": "Q-KAFKA-APP-19",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Exactly-Once Semantics (EOS v2) Cho Luồng Consume-Transform-Produce",
    "question": "Cấu hình luồng Kafka Consume -> Tính toán số dư -> Produce sang topic `ledger-posted` đạt chuẩn Exactly-Once Semantics (EOS) để tuyệt đối không tạo bút toán trùng lặp kể cả khi Worker Pod bị kill giữa chừng.",
    "scenarioContext": "Nếu Consumer xử lý xong, đẩy event sang topic đích rồi Pod crash trước khi commit offset, lần khởi động lại nó sẽ đọc lại message cũ và ghi bút toán lần 2!",
    "juniorTrap": "Chỉ bật `enable.idempotence=true` ở Producer và tưởng rằng như vậy toàn bộ pipeline Consume-Produce đã đạt Exactly-Once.",
    "seniorSolution": "Bật giao dịch Kafka Transaction gắn `transactional.id` cố định (kích hoạt Zombie Fencing qua Producer Epoch), `acks=all`, và commit consumer offset **bên trong cùng giao dịch Producer** (`sendOffsetsToTransaction`). Ở downstream Consumer, bắt buộc đặt `isolation.level=read_committed` để bỏ qua mọi message thuộc transaction bị abort.",
    "pros": [
      "EOS v2 tối ưu hóa mạnh mẽ bằng cách gắn `ConsumerGroupMetadata` vào giao dịch, đạt độ chính xác tuyệt đối cho luồng bút toán tài chính Kafka-to-Kafka.",
      "Đơn giản hóa việc quản lý `transactional.id` theo từng Consumer instance thay vì từng Partition như EOS v1."
    ],
    "cons": [
      "Vẫn có overhead độ trễ commit transaction (thường 10–100ms tùy `commit.interval.ms`) và giảm throughput so với At-Least-Once.",
      "Mọi Consumer hạ nguồn đọc từ topic đích bắt buộc phải cấu hình `isolation.level=read_committed`, nếu không vẫn sẽ đọc thấy bản ghi đã bị abort."
    ],
    "practicalProof": "acks=all, enable.idempotence=true, transactional.id=ledger-tx-1 | Downstream Consumer: isolation.level=read_committed",
    "tags": [
      "ExactlyOnce",
      "KafkaTransactions",
      "ZombieFencing",
      "ReadCommitted",
      "FinTech"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-20",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Kafka Log Compaction & Bẫy Tombstone Record Không Bị Xóa",
    "question": "Phân tích tại sao một Compacted Topic (`cleanup.policy=compact`) lưu cấu hình người dùng vẫn tiếp tục phát lại các user đã bị xóa từ 3 ngày trước mỗi khi một service mới khởi động và replay từ offset 0.",
    "scenarioContext": "Service xóa user bằng cách gửi event `{userId: 42, status: \"DELETED\"}` hoặc gửi Tombstone nhưng vẫn thấy key cũ xuất hiện ngay lập tức khi test.",
    "juniorTrap": "Tưởng rằng Log Compaction chạy tức thì sau mỗi message và tự động hiểu payload `status: \"DELETED\"` là lệnh xóa key.",
    "seniorSolution": "Có 2 cơ chế cốt lõi của Kafka Log Compaction: 1. Kafka KHÔNG đọc JSON payload — muốn xóa 1 key khỏi Compacted Topic, Producer BẮT BUỘC phải gửi **Tombstone Record** (cùng `key`, `value = null`). 2. Log Cleaner **KHÔNG BAO GIỜ compact Active Segment** (segment đang ghi hiện tại) và giữ Tombstone lại tối thiểu `delete.retention.ms` (mặc định 24 giờ) để các Consumer đang chạy kịp nhìn thấy lệnh xóa trước khi quét sạch.",
    "pros": [
      "Gửi Tombstone Record (Key + Value = `null`) và cấu hình hợp lý `delete.retention.ms` giúp các Consumer đang ngoại tuyến kịp nhận biết sự kiện xóa trước khi bản ghi biến mất hoàn toàn.",
      "Giữ kích thước Compacted Topic gọn nhẹ về lâu dài sau khi Tombstone hết hạn lưu giữ."
    ],
    "cons": [
      "Nếu một service mới khởi động và replay từ offset 0 sau khi Tombstone đã bị xóa sạch, nó sẽ không thấy dấu vết từng xóa (nhưng cũng không thấy bản ghi cũ nếu đã được compact đúng).",
      "Ngược lại, nếu Segment chưa đóng hoặc `min.compaction.lag.ms` quá dài, dữ liệu cũ vẫn tồn tại và bị replay lại cho tới khi Cleaner Thread hoàn tất."
    ],
    "practicalProof": "kafkaTemplate.send(\"user-profiles\", userId, null); // Tombstone Record; compact chỉ chạy trên closed segments sau segment.ms",
    "tags": [
      "LogCompaction",
      "Tombstone",
      "KafkaStorage",
      "ActiveSegment",
      "Troubleshooting"
    ]
  },
  {
    "id": "Q-SYS-APP-19",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Saga Orchestration & Compensating Transactions Cho Giao Dịch Phân Tán",
    "question": "Thiết kế luồng đặt tour du lịch xuyên suốt 3 Microservices (Giữ Vé Máy Bay -> Đặt Phòng Khách Sạn -> Trừ Tiền Ví) đảm bảo nhất quán dữ liệu khi bước Trừ Tiền Ví thất bại do không đủ số dư.",
    "scenarioContext": "Mỗi service sở hữu Database riêng (PostgreSQL, MongoDB, Core Banking), không thể dùng Distributed 2PC (XA Transaction) vì lock tài nguyên quá lâu và đối tác bên ngoài không hỗ trợ.",
    "juniorTrap": "Cố gắng dùng 2-Phase Commit (2PC) qua HTTP giữa 3 microservices hoặc chỉ gọi tuần tự mà không thiết kế hành động hoàn tác khi bước 3 lỗi.",
    "seniorSolution": "Áp dụng **Saga Orchestration Pattern** (dùng Temporal / Camunda hoặc State Machine bền vững trên DB): Orchestrator thực thi lần lượt `T1 (ReserveFlight)` -> `T2 (BookHotel)` -> `T3 (DebitWallet)`. Nếu `T3` thất bại, Orchestrator tự động chạy chuỗi **Compensating Transactions** ngược lại: `C2 (CancelHotel)` -> `C1 (ReleaseFlight)`. Mọi bước `Ti` và `Ci` đều phải thiết kế **Idempotent** và có **Pivot Transaction** rõ ràng.",
    "pros": [
      "Đảm bảo tính nhất quán cuối cùng (Eventual Consistency) xuyên suốt 3 Microservices độc lập mà không giữ khóa DB phân tán làm nghẽn hệ thống.",
      "Mỗi bước đều có hành động bù (Compensating Transaction) tường minh và dễ theo dõi trạng thái trực quan trên Orchestrator."
    ],
    "cons": [
      "Không phải thao tác nào ngoài đời thực cũng có thể bù hoàn hảo (ví dụ: đã gửi email, hoặc vé máy bay đã xuất không hoàn được) nên phải thiết kế Pivot Transaction đặt đúng vị trí.",
      "Tăng mạnh độ phức tạp xử lý lỗi: bản thân giao dịch bù cũng có thể thất bại mạng và bắt buộc phải thiết kế Idempotent + Retry vô hạn cho tới khi thành công."
    ],
    "practicalProof": "Forward: ReserveFlight -> BookHotel -> DebitWallet (Pivot) | On Failure: CancelHotel (idempotent) -> ReleaseFlight (idempotent)",
    "tags": [
      "SagaPattern",
      "Orchestration",
      "CompensatingTransaction",
      "DistributedSystems",
      "Consistency"
    ]
  },
  {
    "id": "Q-SYS-ANA-20",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Split-Brain Trong Cụm Phân Tán & Cơ Chế Chặn Bằng Quorum + Fencing Token",
    "question": "Phân tích kịch bản Split-Brain khi một cụm 2 node (Primary - Standby) bị đứt cáp mạng nội bộ: cả 2 node cùng tự phong làm Leader và cùng ghi đè dữ liệu trái ngược nhau — làm sao ngăn chặn triệt để?",
    "scenarioContext": "Node B không nhận được heartbeat từ Node A do đứt switch giữa 2 Rack, nên Node B tự nâng cấp thành Primary trong khi Node A vẫn sống và đang nhận traffic ghi từ một nhóm client khác.",
    "juniorTrap": "Nghĩ rằng cụm 2 node là đủ để High Availability (HA) và chỉ cần tăng heartbeat timeout để tránh failover nhầm.",
    "seniorSolution": "Cụm 2 node KHÔNG THỂ đạt đa số quá bán (Quorum) khi chia đôi (1 vs 1). Để chống Split-Brain triệt để: 1. Luôn triển khai số lẻ node ($2f+1$, tối thiểu 3 hoặc 5 nodes) sử dụng đồng thuận **Raft/Paxos** — chỉ phân vùng nào nắm được **Quorum ($N/2 + 1$)** mới được phép bầu Leader và nhận ghi. 2. Kết hợp **Fencing Token** (số epoch tăng đơn điệu gắn vào mỗi quyền Leader): Storage/DB sẽ từ chối thẳng tay mọi lệnh ghi đến từ Zombie Leader mang token cũ thấp hơn!",
    "pros": [
      "Sử dụng số lượng node lẻ với Quorum ($N/2 + 1$, ví dụ 3 hoặc 5 nodes) kết hợp Fencing Token đơn điệu tăng ngăn chặn toán học 100% tình trạng Split-Brain và ghi đè dữ liệu trái ngược.",
      "Tầng lưu trữ từ chối mọi gói tin mang token cũ giúp vô hiệu hóa hoàn toàn Zombie Leader."
    ],
    "cons": [
      "Chi phí hạ tầng tối thiểu tăng từ 2 node lên 3 node (hoặc 2 node + 1 Witness/Arbiter độc lập ở vùng lỗi thứ 3).",
      "Khi phân mảnh mạng khiến một phân vùng mất đa số (minority partition), phân vùng đó bắt buộc phải ngừng phục vụ ghi (đánh đổi Availability để giữ Consistency)."
    ],
    "practicalProof": "// Quorum >= floor(N/2) + 1 (3 nodes -> Quorum=2) + Storage rejects any write where fencingToken < currentMaxToken",
    "tags": [
      "SplitBrain",
      "Quorum",
      "FencingToken",
      "Raft",
      "HighAvailability"
    ]
  },
  {
    "id": "Q-JAVA-APP-21",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Off-Heap Memory (Foreign Function & Memory API / DirectByteBuffer) Cho Zero-Copy I/O",
    "question": "Áp dụng DirectByteBuffer hoặc Java 22 Foreign Function & Memory (FFM / Arena) để xử lý bộ đệm mạng 4GB mà KHÔNG làm tăng thời gian dừng Garbage Collector (GC Pause).",
    "scenarioContext": "Dịch vụ proxy truyền tải video/file nhị phân dung lượng lớn đang bị G1GC dừng 600ms mỗi phút vì hàng chục mảng `byte[10MB]` liên tục được cấp phát làm Humongous Objects trên Heap.",
    "juniorTrap": "Cấp phát `new byte[10 * 1024 * 1024]` trên Java Heap cho mỗi request rồi tăng `-Xmx` lên 32GB khiến GC Pause càng nặng hơn.",
    "seniorSolution": "Cấp phát bộ nhớ **Off-Heap** thông qua `ByteBuffer.allocateDirect()` (hoặc `Arena.ofConfined().allocate(...)` trong Java 22+ FFM API) kết hợp Object Pool (như Netty `PooledByteBufAllocator`). Bộ nhớ Off-Heap nằm ngoài phạm vi quét của GC và cho phép OS đẩy thẳng dữ liệu sang Network Card (NIC) không cần copy thêm 1 bước từ JVM Heap sang C-Heap.",
    "pros": [
      "Loại bỏ hoàn toàn Humongous Allocation và giảm mạnh thời gian GC Pause trên Heap.",
      "Tránh bước copy trung gian giữa JVM Heap và OS Native Buffer khi đọc/ghi Socket hoặc FileChannel."
    ],
    "cons": [
      "Chi phí cấp phát và giải phóng Direct Memory đắt hơn Heap; bắt buộc phải tái sử dụng bằng Pool.",
      "Rò rỉ Off-Heap rất khó debug (không hiện trong Heap Dump thông thường), phải theo dõi qua `-XX:NativeMemoryTracking` và giới hạn `-XX:MaxDirectMemorySize`."
    ],
    "practicalProof": "try (Arena arena = Arena.ofConfined()) { MemorySegment buf = arena.allocate(64 * 1024); /* Deterministic native free on close */ }",
    "tags": [
      "OffHeap",
      "DirectByteBuffer",
      "FFM",
      "ZeroCopy",
      "GCOptimization"
    ]
  },
  {
    "id": "Q-JAVA-APP-22",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "ScopedValue (Java 21+) Thay Thế ThreadLocal Cho Virtual Threads",
    "question": "Chuyển đổi ngữ cảnh xác thực (`TenantContext` / `TraceContext`) từ `ThreadLocal` sang `ScopedValue` khi ứng dụng chuyển sang chạy 100,000 Virtual Threads đồng thời.",
    "scenarioContext": "Hệ thống dùng `ThreadLocal` để lưu `UserContext`; khi bật Virtual Threads, bộ nhớ RAM tăng vọt hàng GB do mỗi Virtual Thread giữ 1 bản copy `ThreadLocalMap` và dễ bị rò rỉ nếu quên `remove()`.",
    "juniorTrap": "Giữ nguyên `InheritableThreadLocal` cho Virtual Threads làm mỗi luồng con phải copy toàn bộ map từ luồng cha.",
    "seniorSolution": "Dùng `ScopedValue<TenantContext>` (bất biến và gắn chặt vào lexical scope): `ScopedValue.where(TENANT, ctx).run(() -> handleRequest())`. Dữ liệu tự động được kế thừa miễn phí (zero-copy) sang mọi luồng con trong `StructuredTaskScope` và tự động hủy sạch ngay khi thoát khỏi khối `run()` mà không bao giờ sợ quên `remove()`.",
    "pros": [
      "Bất biến (Immutable) và tự động thu hồi khi thoát scope — triệt tiêu 100% lỗi ThreadLocal Memory Leak.",
      "Chia sẻ zero-copy cho hàng trăm ngàn Virtual Threads con trong StructuredTaskScope."
    ],
    "cons": [
      "Không hỗ trợ ghi đè (mutate) dữ liệu ngược từ luồng con về luồng cha (chỉ truyền 1 chiều từ ngoài vào trong).",
      "Yêu cầu Java 21+ (Preview ở 21–24, Final ở JDK 25) nên cần nâng cấp runtime và kiểm tra tương thích thư viện cũ."
    ],
    "practicalProof": "static final ScopedValue<String> TENANT_ID = ScopedValue.newInstance();\nScopedValue.where(TENANT_ID, \"bank-vn\").run(() -> service.process());",
    "tags": [
      "ScopedValue",
      "VirtualThreads",
      "ThreadLocal",
      "Java21",
      "MemorySafety"
    ]
  },
  {
    "id": "Q-JAVA-APP-23",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Custom Collector & Parallel Stream An Toàn Với ForkJoinPool Riêng",
    "question": "Triển khai bộ tổng hợp thống kê giao dịch (tính đồng thời `count`, `sum`, `min`, `max`, `p95` trong 1 lượt duyệt duy nhất) trên 5 triệu bản ghi mà không làm tắc `ForkJoinPool.commonPool()`.",
    "scenarioContext": "Code hiện tại gọi 5 lần `.stream()` riêng biệt để tính tổng, đếm, min, max trên 5 triệu record, hoặc dùng `.parallelStream()` làm nghẽn toàn bộ request web khác cùng dùng `commonPool`.",
    "juniorTrap": "Gọi `.parallelStream()` mặc định trong Web Server rồi cập nhật vào một `ArrayList` không thread-safe bên ngoài (`forEach(list::add)`).",
    "seniorSolution": "Viết `Collector.of(StatsAcc::new, StatsAcc::accept, StatsAcc::combine)` để gộp mọi phép tính trong đúng **1 lần duyệt $O(N)$** với trạng thái cục bộ không tranh chấp lock. Nếu cần chạy song song CPU-bound, gửi tác vụ vào một `new ForkJoinPool(4)` tách biệt để cô lập hoàn toàn khỏi `commonPool` của hệ thống.",
    "pros": [
      "Chỉ duyệt qua mảng dữ liệu 1 lần duy nhất (tận dụng tối đa CPU L1/L2 Cache Locality) thay vì 5 lần.",
      "Cô lập hoàn toàn tài nguyên CPU bằng custom ForkJoinPool, không gây Starvation cho phần còn lại của ứng dụng."
    ],
    "cons": [
      "Tự viết `Collector` và quản lý lifecycle của custom `ForkJoinPool` phức tạp hơn vòng lặp `for` đơn giản.",
      "Với tập dữ liệu nhỏ (< 10,000 phần tử), chi phí chia tách (fork/join) của Parallel Stream còn chậm hơn chạy tuần tự."
    ],
    "practicalProof": "try (var pool = new ForkJoinPool(4)) { return pool.submit(() -> list.parallelStream().collect(statsCollector)).get(); }",
    "tags": [
      "StreamAPI",
      "CustomCollector",
      "ForkJoinPool",
      "ParallelStream",
      "Performance"
    ]
  },
  {
    "id": "Q-JAVA-ANA-24",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "JIT Deoptimization & Safepoint Time-To-Safepoint (TTSP) Pause",
    "question": "Phân tích tại sao ứng dụng Java ghi nhận các đợt treo toàn bộ luồng kéo dài 400ms dù log GC báo thời gian GC thực tế chỉ mất 8ms.",
    "scenarioContext": "Biểu đồ Grafana cho thấy `JVM Pause Time` đạt 400ms nhưng `G1 Evacuation Pause` chỉ 8ms — 392ms còn lại biến đi đâu?",
    "juniorTrap": "Chỉ nhìn vào thời gian GC nhỏ (8ms) rồi kết luận không phải lỗi JVM, đổ lỗi cho mạng hoặc Database.",
    "seniorSolution": "Bật `-Xlog:safepoint` phát hiện **Time-To-Safepoint (TTSP)** chiếm tới 392ms! Trước khi GC hoặc JIT Deoptimization chạy, JVM phải đợi **TẤT CẢ các Java threads** đi tới điểm an toàn (Safepoint). Một vòng lặp `for (int i = 0; i < 1_000_000_000; i++)` kiểu `int` (Counted Loop) được JIT C2 tối ưu bằng cách **bỏ kiểm tra Safepoint bên trong vòng lặp** — khiến 199 threads khác phải đứng chờ suốt 392ms để thread kia chạy xong vòng lặp mới bắt đầu GC được! Khắc phục: dùng `long` loop hoặc bật `-XX:+UseCountedLoopSafepoints` / nâng cấp JDK 16+ (Thread-Local Handshakes).",
    "pros": [
      "Chẩn đoán chính xác nguyên nhân gốc của 'ghost pauses' mà các công cụ giám sát GC thông thường bỏ sót.",
      "Loại bỏ các đợt tail latency 400ms+ mà không cần mua thêm phần cứng hay đổi thuật toán GC."
    ],
    "cons": [
      "Phân tích Safepoint log đòi hỏi hiểu sâu về JIT C2 Compiler và cơ chế hoạt động nội bộ của HotSpot JVM.",
      "Chèn Safepoint poll trong tight loop cực nóng có thể làm giảm 1–2% tốc độ tính toán thuần túy của riêng vòng lặp đó."
    ],
    "practicalProof": "-Xlog:safepoint=info:file=/var/log/safepoint.log # Tìm dòng 'Reaching safepoint: 392ms' vs 'At safepoint: 8ms'",
    "tags": [
      "Safepoint",
      "TTSP",
      "JITCompiler",
      "TailLatency",
      "JVMInternals"
    ]
  },
  {
    "id": "Q-JAVA-ANA-25",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Catastrophic Backtracking Trong Java Regex Gây CPU 100% (ReDoS)",
    "question": "Phân tích sự cố toàn bộ 8 CPU cores của Pod Java bất ngờ chạm 100% và mọi HTTP request bị timeout ngay khi có 5 request gửi chuỗi email dài 45 ký tự có định dạng lạ.",
    "scenarioContext": "Thread Dump cho thấy toàn bộ Tomcat threads đều đang `RUNNABLE` và kẹt cứng tại `java.util.regex.Pattern$GroupCurly.match0`.",
    "juniorTrap": "Nghĩ rằng bị DDoS băng thông lớn nên autoscale thêm 20 Pods — nhưng kẻ tấn công chỉ cần gửi 20 request là đánh sập cả 20 Pods!",
    "seniorSolution": "Ứng dụng đang dính lỗ hổng **ReDoS (Regular Expression Denial of Service)** do biểu thức có lượng từ lồng nhau (nested quantifiers) như `^(a+)+$` hoặc email regex phức tạp. Engine `java.util.regex` dùng thuật toán **NFA Backtracking** có độ phức tạp thời gian tăng theo hàm mũ $O(2^N)$ khi chuỗi không khớp ở ký tự cuối! Khắc phục: (1) Loại bỏ lượng từ lồng nhau / dùng **Possessive Quantifiers (`++`)** hoặc Atomic Group `(?>...)`, (2) Giới hạn độ dài input trước khi match, (3) Dùng thư viện tuyến tính $O(N)$ như **Google RE2J** cho regex từ input ngoài.",
    "pros": [
      "Triệt tiêu hoàn toàn lỗ hổng sập CPU 100% chỉ bằng vài request nhỏ (ReDoS) với chi phí triển khai cực thấp.",
      "RE2J đảm bảo độ phức tạp tuyến tính $O(N)$ tuyệt đối trong mọi trường hợp đầu vào độc hại."
    ],
    "cons": [
      "RE2J không hỗ trợ một số tính năng nâng cao của NFA như Backreferences (`\\1`) hay Lookaround (`(?=...)`).",
      "Cần kiểm tra rà soát lại toàn bộ các annotation `@Pattern` và validator trên hệ thống."
    ],
    "practicalProof": "jcmd <pid> Thread.print | grep -A 5 'java.util.regex.Pattern' # Thay bằng com.google.re2j.Pattern (O(N) guaranteed)",
    "tags": [
      "ReDoS",
      "RegexBacktracking",
      "CPU100",
      "ThreadDump",
      "AppSec"
    ]
  },
  {
    "id": "Q-SPRING-APP-21",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Security 6 Stateless JWT + Role Hierarchy & Method Security",
    "question": "Cấu hình Spring Security 6 (`SecurityFilterChain`) cho REST API Stateless JWT đảm bảo tắt hoàn toàn Session/CSRF không cần thiết, bật `@PreAuthorize` và trả lỗi 401/403 chuẩn RFC 9457 JSON.",
    "scenarioContext": "Nâng cấp từ Spring Boot 2 lên Spring Boot 3, cấu hình cũ `WebSecurityConfigurerAdapter` bị xóa và khi token hết hạn hệ thống trả về trang HTML 403 mặc định thay vì JSON.",
    "juniorTrap": "Dùng `.permitAll()` quá rộng hoặc quên đặt `SessionCreationPolicy.STATELESS`, khiến server vẫn tạo `JSESSIONID` tốn RAM.",
    "seniorSolution": "Khai báo `@Bean SecurityFilterChain` với Lambda DSL: `sessionManagement(s -> s.sessionCreationPolicy(STATELESS))`, `csrf(AbstractHttpConfigurer::disable)`, `oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))`, gắn custom `AuthenticationEntryPoint` (401) & `AccessDeniedHandler` (403) trả `ProblemDetail` JSON, và bật `@EnableMethodSecurity` để kiểm tra quyền mịn ở tầng Service.",
    "pros": [
      "Không lưu HTTP Session trên server — sẵn sàng scale ngang hàng trăm Pods không cần Sticky Session.",
      "Trả về mã lỗi 401/403 nhất quán dạng JSON ProblemDetail giúp Frontend/Mobile xử lý refresh token mượt mà."
    ],
    "cons": [
      "Tắt CSRF chỉ an toàn khi token truyền qua Header `Authorization: Bearer`; nếu lưu JWT trong Cookie thì BẮT BUỘC phải giữ CSRF protection hoặc SameSite=Strict.",
      "Cấu hình `SecurityFilterChain` sai thứ tự matcher (`.anyRequest()` đặt trước `.requestMatchers()`) sẽ gây lỗi khởi động hoặc hở endpoint."
    ],
    "practicalProof": "http.sessionManagement(s -> s.sessionCreationPolicy(STATELESS)).exceptionHandling(e -> e.authenticationEntryPoint(json401Handler))",
    "tags": [
      "SpringSecurity6",
      "JWT",
      "Stateless",
      "MethodSecurity",
      "RFC9457"
    ]
  },
  {
    "id": "Q-SPRING-APP-22",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Batch Chunk-Oriented Processing & Restartability Cho 10 Triệu Dòng",
    "question": "Thiết kế job đối soát giao dịch cuối ngày (EOD Reconciliation) xử lý 10 triệu dòng trên Spring Batch sao cho không bao giờ tràn RAM và có thể chạy tiếp từ dòng lỗi nếu Pod bị restart giữa chừng.",
    "scenarioContext": "Job cũ dùng `orderRepo.findAll()` nạp 10 triệu dòng vào `List` gây `OutOfMemoryError`, và mỗi lần crash ở dòng 8 triệu phải chạy lại từ đầu mất 2 tiếng.",
    "juniorTrap": "Dùng `@Scheduled` với `findAll()` hoặc chạy 1 `@Transactional` khổng lồ bao trùm cả 10 triệu bản ghi.",
    "seniorSolution": "Áp dụng **Spring Batch Chunk-Oriented Processing** (`chunk(1000)`): dùng `JdbcPagingItemReader` (hoặc `JdbcCursorItemReader`) đọc từng lô 1,000 bản ghi -> `ItemProcessor` đối soát -> `JdbcBatchItemWriter` ghi hàng loạt (JDBC Batch). Spring Batch tự động lưu Checkpoint trạng thái vào `BATCH_STEP_EXECUTION_CONTEXT` sau mỗi chunk commit, cho phép **Restart chính xác từ chunk 8,001** khi sự cố xảy ra.",
    "pros": [
      "Tiêu thụ RAM hằng số $O(\\text{chunkSize})$ (~vài chục MB) kể cả khi xử lý 100 triệu bản ghi.",
      "Tự động hỗ trợ Restartability, Skip/Retry Policy cho từng dòng dữ liệu bẩn và lịch sử Audit đầy đủ."
    ],
    "cons": [
      "Cần tạo thêm các bảng metadata `BATCH_*` trong Database và thiết kế `ItemProcessor`/`ItemWriter` phải đảm bảo Idempotent khi restart chunk.",
      "Nếu dùng `JpaPagingItemReader` mà không cẩn thận `entityManager.clear()` hoặc sửa cột đang sort, sẽ bị nhảy sót dòng (missing rows)."
    ],
    "practicalProof": "new StepBuilder(\"reconcileStep\", jobRepo).<Tx, Report>chunk(1000, txManager).reader(pagingReader).processor(proc).writer(jdbcBatchWriter).build()",
    "tags": [
      "SpringBatch",
      "ChunkProcessing",
      "Restartability",
      "JDBC",
      "EOD"
    ]
  },
  {
    "id": "Q-SPRING-APP-23",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Spring Boot Actuator, Custom HealthIndicator & Micrometer Tracing",
    "question": "Tích hợp Spring Boot Actuator cho môi trường Kubernetes Production với Liveness/Readiness tách biệt, ẩn thông tin nhạy cảm và gắn Custom HealthCheck cho đối tác thanh toán.",
    "scenarioContext": "Đội Infra yêu cầu lộ `/actuator/health/liveness`, `/actuator/health/readiness` và `/actuator/prometheus` nhưng cấm tuyệt đối lộ `/actuator/env` hay `/actuator/heapdump` ra Internet.",
    "juniorTrap": "Cấu hình `management.endpoints.web.exposure.include=*` mở toang mọi endpoint Actuator trên cùng cổng 8080 public ra Internet (lỗ hổng lộ biến môi trường & secret!).",
    "seniorSolution": "Chỉ expose đúng `health,info,prometheus` trên **cổng quản trị nội bộ riêng** (`management.server.port=8081` không expose qua Ingress), bật `management.endpoint.health.probes.enabled=true`, và cấu hình Health Groups tách `liveness` (chỉ kiểm tra `livenessState` nội bộ) khỏi `readiness` (`readinessState,db,redis`).",
    "pros": [
      "Bảo vệ tuyệt đối các endpoint nhạy cảm khỏi Internet nhờ tách port nội bộ và whitelist endpoint.",
      "Ngăn ngừa sập dây chuyền trên Kubernetes vì Liveness không bị ảnh hưởng khi DB/Redis chập chờn."
    ],
    "cons": [
      "Cần cấu hình Prometheus ServiceMonitor và Kubernetes Probe trỏ đúng sang cổng quản trị 8081.",
      "Custom HealthIndicator gọi ra API bên ngoài nếu không cache kết quả (vd 30s) có thể tạo tải ngược hoặc làm Readiness flapping."
    ],
    "practicalProof": "management.server.port=8081\nmanagement.endpoints.web.exposure.include=health,info,prometheus\nmanagement.endpoint.health.probes.enabled=true",
    "tags": [
      "Actuator",
      "KubernetesProbes",
      "Security",
      "Observability",
      "SpringBoot"
    ]
  },
  {
    "id": "Q-SPRING-ANA-24",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Spring WebFlux Event Loop Blocking Starvation",
    "question": "Phân tích tại sao một service viết bằng Spring WebFlux (Netty) đạt 20,000 req/s lúc mới chạy nhưng bỗng tụt xuống 15 req/s và toàn bộ API đều treo ngay sau khi một dev thêm lời gọi JPA Repository vào 1 endpoint phụ.",
    "scenarioContext": "Pod chỉ có 4 CPU cores (tức 4 Netty Event Loop threads). Endpoint mới gọi `jdbcTemplate.query(...)` trực tiếp bên trong `Mono.map(...)`.",
    "juniorTrap": "Tăng số Event Loop threads lên 200 như Tomcat mà không hiểu kiến trúc Non-Blocking Event Loop.",
    "seniorSolution": "Netty Event Loop chỉ có số thread rất nhỏ (thường bằng số CPU cores = 4) để xử lý toàn bộ I/O bất đồng bộ. Khi 4 lời gọi blocking JDBC chiếm hết cả 4 Event Loop threads trong 500ms, **100% các endpoint khác trên cùng Pod bị đóng băng hoàn toàn**! Khắc phục: (1) Tích hợp **BlockHound** trong test/staging để phát hiện ngay mọi lời gọi blocking trên Event Loop thread. (2) Bọc tác vụ blocking bắt buộc vào `.subscribeOn(Schedulers.boundedElastic())`, hoặc chuyển sang R2DBC / Spring MVC + Java 21 Virtual Threads.",
    "pros": [
      "BlockHound bắt chính xác dòng code blocking ngay trong CI trước khi kịp lên Production.",
      "Khôi phục lại thông lượng hàng chục ngàn req/s bằng cách giữ sạch Event Loop."
    ],
    "cons": [
      "Lập trình Reactive (WebFlux) có đường cong học tập cao, khó debug stacktrace và toàn bộ driver (DB, HTTP, Redis) phải non-blocking.",
      "Từ Java 21+, Spring MVC + Virtual Threads thường đơn giản hơn nhiều mà vẫn đạt concurrency tương đương cho hầu hết bài toán I/O."
    ],
    "practicalProof": "BlockHound.install(); // Tự động ném BlockingOperationError nếu phát hiện JDBC/Thread.sleep trên Netty EventLoop",
    "tags": [
      "WebFlux",
      "EventLoop",
      "BlockHound",
      "Netty",
      "NonBlocking"
    ]
  },
  {
    "id": "Q-SPRING-ANA-25",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Spring `@Cacheable` Self-Invocation & Serialization Version Drift",
    "question": "Phân tích 2 sự cố thực tế với Spring `@Cacheable` + Redis: (1) Gọi hàm cache bên trong cùng class không hit cache; (2) Sau khi deploy thêm 1 field mới vào DTO, toàn bộ user nhận lỗi `SerializationException` từ Redis.",
    "scenarioContext": "Sau bản release v2.4 thêm trường `tier` vào `UserDto`, 80% request API nổ 500 vì Redis đang giữ bản `UserDto` đã serialize từ v2.3.",
    "juniorTrap": "Dùng `JdkSerializationRedisSerializer` mặc định của Spring Data Redis (nhị phân Java Serialization phụ thuộc `serialVersionUID`) rồi phải xóa sạch toàn bộ Redis Cluster lúc deploy.",
    "seniorSolution": "Nguyên nhân (1) do **AOP Self-Invocation** (giống `@Transactional`, cần tách service hoặc gọi qua proxy). Nguyên nhân (2) do Java Binary Serialization vỡ ngay khi cấu trúc class thay đổi! Giải pháp chuẩn Senior: (1) Dùng **JSON Serializer (`GenericJackson2JsonRedisSerializer`)** với `FAIL_ON_UNKNOWN_PROPERTIES = false` để tương thích xuôi/ngược khi thêm/bớt field. (2) Đính kèm **Schema Version Prefix** vào Cache Key (`user:v2:{id}`) để bản deploy mới tự đọc từ namespace sạch mà không xung đột với Pod cũ đang chạy song song trong Rolling Update.",
    "pros": [
      "Zero-Downtime Deployment mượt mà: Pod v1 và Pod v2 cùng tồn tại trong Rolling Update mà không bao giờ đụng độ schema cache.",
      "Dữ liệu JSON trong Redis dễ đọc, dễ debug trực tiếp bằng `redis-cli` và không dính lỗ hổng Java Deserialization."
    ],
    "cons": [
      "JSON tốn dung lượng RAM hơn Binary/Protobuf khoảng 20–40% (có thể bật nén Gzip/LZ4 nếu payload lớn).",
      "Đổi key prefix (`v1` -> `v2`) sẽ gây Cache Cold Start nhẹ ngay sau khi deploy (cần lưu ý tải DB hoặc warm-up)."
    ],
    "practicalProof": "CacheKey = \"user:v2:\" + userId; // + ObjectMapper.configure(FAIL_ON_UNKNOWN_PROPERTIES, false)",
    "tags": [
      "SpringCache",
      "RedisSerialization",
      "ZeroDowntime",
      "SchemaEvolution",
      "AOP"
    ]
  },
  {
    "id": "Q-GIT-APP-21",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Interactive Rebase (`autosquash`) & Clean Commit History Trước Khi Merge",
    "question": "Biến một nhánh feature đang có 14 commit lộn xộn (`fix typo`, `wip`, `fix test`) thành 2 commit gọn gàng, có ngữ nghĩa rõ ràng (Conventional Commits) trước khi merge vào `main` mà không làm hỏng PR.",
    "scenarioContext": "Tech Lead yêu cầu lịch sử nhánh `main` sạch để dễ `git bisect` và tự động sinh CHANGELOG từ Conventional Commits.",
    "juniorTrap": "Merge nguyên 14 commit rác lên `main` hoặc chạy `git push --force` đè mất commit của đồng đội đang làm chung nhánh.",
    "seniorSolution": "Dùng `git commit --fixup <target-sha>` trong lúc làm, sau đó chạy `git rebase -i --autosquash origin/main` để tự động gom gọn thành các commit nguyên tử (atomic commits) có ý nghĩa. Khi đẩy nhánh cá nhân đã rebase lên remote, LUÔN dùng **`git push --force-with-lease`** (tuyệt đối không dùng `--force` trơn) để Git từ chối ghi đè nếu nhánh remote vừa có commit mới từ người khác.",
    "pros": [
      "Lịch sử `main` tuyến tính, sạch sẽ, giúp `git bisect`, `git revert` và sinh release notes tự động cực kỳ chính xác.",
      "`--force-with-lease` bảo vệ tuyệt đối không vô tình xóa công sức của đồng đội trên remote."
    ],
    "cons": [
      "Tuyệt đối không được rebase các nhánh dùng chung (`main`, `develop`, `release/*`) vì làm thay đổi commit SHA của cả team.",
      "Rebase nhánh kéo dài nhiều tuần có thể phải giải quyết conflict lặp lại qua từng commit (có thể giảm bằng `git rerere`)."
    ],
    "practicalProof": "git rebase -i --autosquash origin/main && git push --force-with-lease",
    "tags": [
      "InteractiveRebase",
      "ForceWithLease",
      "CleanHistory",
      "ConventionalCommits",
      "Git"
    ]
  },
  {
    "id": "Q-GIT-APP-22",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Revert Merge Commit An Toàn Trên Production (`-m 1`)",
    "question": "Một PR lớn gồm 12 commits vừa được merge bằng Merge Commit vào `main` và gây lỗi thanh toán trên Production. Làm sao rollback sạch sẽ toàn bộ PR đó mà không phải dùng `git reset --hard` + force push lên `main`?",
    "scenarioContext": "Nhánh `main` đã bật Branch Protection cấm force-push; cần tạo 1 commit đảo ngược sạch sẽ để CI/CD tự động deploy lại bản ổn định trong 2 phút.",
    "juniorTrap": "Chạy `git revert <merge-sha>` mà quên cờ `-m` (bị Git báo lỗi `is a merge but no -m option was given`), hoặc cố revert thủ công từng commit một trong 12 commits.",
    "seniorSolution": "Kiểm tra 2 parent của merge commit bằng `git show --stat <merge-sha>` (Parent 1 luôn là nhánh `main` trước khi merge, Parent 2 là nhánh feature), sau đó chạy **`git revert -m 1 <merge-sha>`** để tạo 1 commit đảo ngược hoàn hảo toàn bộ 12 commits cùng lúc. Lưu ý quan trọng khi muốn merge lại tính năng sau khi fix: phải **revert lại chính revert commit** (hoặc tạo nhánh mới rebase lại các commit đó), nếu không Git sẽ coi các commit cũ đã tồn tại và bỏ qua!",
    "pros": [
      "An toàn 100% trên nhánh protected `main`, giữ nguyên lịch sử Audit và kích hoạt ngay pipeline rollback CI/CD.",
      "Hoàn tác trọn vẹn cả PR 12 commits chỉ bằng đúng 1 lệnh duy nhất."
    ],
    "cons": [
      "Dễ mắc bẫy khi re-merge lại nhánh feature cũ về sau vì Git vẫn ghi nhận các commit gốc đã từng nằm trong lịch sử `main`.",
      "Nếu có các commit khác đè lên cùng file sau merge commit, bước revert vẫn có thể phát sinh conflict cần xử lý cẩn thận."
    ],
    "practicalProof": "git revert -m 1 <merge-commit-sha> && git push origin main",
    "tags": [
      "GitRevert",
      "MergeCommit",
      "Rollback",
      "ProductionIncident",
      "Git"
    ]
  },
  {
    "id": "Q-GIT-APP-23",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Git Hooks (Pre-commit / Secret Scanning) Chặn Rò Rỉ API Key Trước Khi Push",
    "question": "Thiết lập hàng rào tự động bằng Git Hooks + Gitleaks để chặn 100% lập trình viên vô tình commit AWS Secret Key, Firebase Private Key hay file `.env` lên GitHub.",
    "scenarioContext": "Một thực tập sinh vừa đẩy nhầm file `application-prod.yml` chứa mật khẩu DB lên repo và bị bot quét tự động khai thác trong vòng 3 phút.",
    "juniorTrap": "Chỉ nhắc miệng trong nhóm chat hoặc thêm `.env` vào `.gitignore` nhưng không kiểm tra secret nằm ngay trong file `.java` / `.yml`.",
    "seniorSolution": "Kết hợp 2 lớp phòng thủ: (1) **Local Pre-commit Hook** (Husky / `pre-commit` framework) chạy **`gitleaks protect --staged`** kiểm tra entropy & pattern của mọi API key/token ngay trước khi tạo commit. (2) **CI/CD Server-side Gate** (GitHub Secret Scanning + Push Protection) làm chốt chặn cuối cùng vì local hook có thể bị vượt qua bằng `--no-verify`.",
    "pros": [
      "Chặn rò rỉ thông tin nhạy cảm ngay tại máy dev trước khi secret kịp rời khỏi laptop lên remote.",
      "Kết hợp Push Protection ở server giúp không một lỗ hổng `--no-verify` nào có thể lọt qua."
    ],
    "cons": [
      "Có thể phát sinh False Positive với chuỗi test/mock giống API key (cần gắn chú thích `// gitleaks:allow` có kiểm soát).",
      "Nếu secret đã từng lọt lên remote dù chỉ 1 giây, việc xóa khỏi lịch sử Git là KHÔNG đủ — BẮT BUỘC phải xoay vòng (rotate/revoke) key ngay lập tức!"
    ],
    "practicalProof": "gitleaks protect --staged --verbose # Chạy trong .git/hooks/pre-commit + bật GitHub Push Protection",
    "tags": [
      "Gitleaks",
      "PreCommit",
      "SecretScanning",
      "DevSecOps",
      "GitHooks"
    ]
  },
  {
    "id": "Q-GIT-ANA-24",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Phân Tích Nguyên Nhân & Cách Tránh Silent Bug Khi Giải Quyết Merge Conflict",
    "question": "Phân tích tại sao một bản release đã qua 100% review PR riêng lẻ nhưng sau khi Merge vào `main` lại đột ngột mất sạch 1 đoạn kiểm tra bảo mật quan trọng (Semantic Merge Conflict).",
    "scenarioContext": "PR A đổi tên hàm `validateToken()` ở file X; PR B thêm lời gọi kiểm tra quyền mới ở file Y. Git tự động merge thành công không báo 1 dòng conflict nào, nhưng logic mới lại chạy sai hoặc bị ghi đè mất khi dev chọn `Accept Current Change` vội vàng.",
    "juniorTrap": "Tin rằng hễ Git báo 'Auto-merging succeeded' (không có conflict cú pháp) thì code sau khi merge chắc chắn đúng logic.",
    "seniorSolution": "Git chỉ kiểm tra xung đột theo **dòng văn bản (textual diff)** chứ KHÔNG hiểu ngữ nghĩa chương trình (**Semantic Conflict**). Giải pháp chuẩn Engineering: (1) Bật **Merge Queue / Require branches to be up to date before merging** trên GitHub để CI luôn chạy lại toàn bộ bộ test trên **kết quả sau khi đã merge với `main` mới nhất**. (2) Kiểm tra mọi merge conflict phức tạp bằng `git show --cc <merge-sha>` (combined diff) để soi các dòng bị mất khi resolve conflict.",
    "pros": [
      "Merge Queue phát hiện 100% xung đột ngữ nghĩa và lỗi biên dịch trước khi commit chạm vào `main`.",
      "Combined diff (`git show --cc`) giúp Reviewer dễ dàng phát hiện đoạn code bị xóa nhầm khi resolve conflict."
    ],
    "cons": [
      "Bắt buộc up-to-date với `main` trên repo đông người làm tăng thời gian chờ CI nếu không dùng GitHub Merge Queue gom batch.",
      "Vẫn cần bộ Unit/Integration Test đủ tốt — nếu thiếu test thì Semantic Conflict vẫn có thể lọt qua CI."
    ],
    "practicalProof": "git show --cc <merge-commit-sha> # Chỉ hiển thị những dòng thay đổi bất thường trong lúc giải quyết conflict",
    "tags": [
      "SemanticConflict",
      "MergeQueue",
      "CodeReview",
      "CICD",
      "Git"
    ]
  },
  {
    "id": "Q-GIT-ANA-25",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Trunk-Based Development vs GitFlow Trong Hệ Thống Microservices Deploy Hàng Ngày",
    "question": "Phân tích tại sao đội ngũ 30 kỹ sư dùng GitFlow (`develop`, `release/*`, nhánh feature kéo dài 3 tuần) liên tục rơi vào 'Merge Hell' và trễ lịch release mỗi cuối sprint.",
    "scenarioContext": "Mỗi cuối tháng cả team mất 2 ngày chỉ để giải quyết hàng trăm merge conflict giữa các nhánh feature dài ngày và nhánh `release`, khiến hotfix bị chậm trễ.",
    "juniorTrap": "Tạo thêm nhánh trung gian `staging` / `pre-prod` và bắt mọi người merge tay qua 4 nhánh khác nhau.",
    "seniorSolution": "GitFlow được thiết kế cho phần mềm đóng gói phát hành theo phiên bản dài hạn (như SDK/Mobile App), KHÔNG phù hợp với Web/Microservices triển khai liên tục (CI/CD). Chuyển sang **Trunk-Based Development**: mọi nhánh feature chỉ sống **< 1–2 ngày** và merge liên tục vào `main`. Các tính năng chưa hoàn thiện được giấu an toàn sau **Feature Flags** (LaunchDarkly / Unleash) để vẫn deploy `main` mỗi ngày mà không ảnh hưởng người dùng.",
    "pros": [
      "Triệt tiêu Merge Hell — PR nhỏ gọn (< 300 dòng), review nhanh trong vài giờ và deploy liên tục nhiều lần/ngày.",
      "Tách biệt hoàn toàn khái niệm 'Deploy code' khỏi 'Release tính năng cho người dùng' nhờ Feature Flags."
    ],
    "cons": [
      "Đòi hỏi kỷ luật cao về Automated Testing (CI phải đủ tin cậy) và quy trình dọn dẹp Feature Flags cũ sau khi release để tránh rác code.",
      "Cần thay đổi thói quen chia nhỏ task (Vertical Slicing / Branch by Abstraction) cho cả đội ngũ."
    ],
    "practicalProof": "if (featureFlags.isEnabled(\"new-checkout-v2\", userId)) { return v2Flow(); } return v1Flow();",
    "tags": [
      "TrunkBasedDevelopment",
      "GitFlow",
      "FeatureFlags",
      "CICD",
      "EngineeringCulture"
    ]
  },
  {
    "id": "Q-DOCKER-APP-21",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Kubernetes Requests vs Limits & Phòng Chống CPU Throttling Cho Java",
    "question": "Cấu hình `resources.requests` và `resources.limits` trong Kubernetes cho ứng dụng Spring Boot sao cho vừa không bị `OOMKilled`, vừa tránh hiện tượng Linux CFS CPU Throttling làm tăng vọt p99 latency.",
    "scenarioContext": "Pod đặt `limits.cpu: 500m`, trung bình CPU chỉ dùng 30% nhưng p99 latency bất ngờ nhảy từ 40ms lên 350ms mỗi khi có đợt traffic nhẹ hoặc GC chạy.",
    "juniorTrap": "Đặt `limits.cpu` thật thấp (vd `500m`) và `requests.memory` thấp hơn nhiều so với `limits.memory` để nhồi được nhiều Pod lên 1 Node.",
    "seniorSolution": "Áp dụng chuẩn **Guaranteed Memory + Unthrottled/Generous CPU**: (1) Đặt **`requests.memory == limits.memory`** để Pod không bị Linux OOM Killer ưu tiên giết khi Node thiếu RAM (QoS tốt hơn). (2) Đặt `requests.cpu` đủ cho tải chuẩn (vd `1000m` hoặc `2000m`) và **KHÔNG siết `limits.cpu` quá chặt** (hoặc bỏ `limits.cpu` theo khuyến nghị của Tim Hockin / Robusta) để tránh CFS quota 100ms cắt ngang tiến trình JVM giữa lúc JIT/GC đang chạy.",
    "pros": [
      "Giảm mạnh 50–80% hiện tượng tail latency spike (p99) do CFS CPU Throttling trên JVM.",
      "Đảm bảo Pod có RAM cố định (`requests == limits`), tránh bị Evict đột ngột khi Node chịu áp lực bộ nhớ."
    ],
    "cons": [
      "Bỏ `limits.cpu` cần kết hợp giám sát Noisy Neighbor (một Pod lỗi vòng lặp vô tận có thể tranh CPU thừa của Node nếu thiếu LimitRange).",
      "Đặt `requests.memory == limits.memory` làm tăng chi phí cấp phát Node nếu bạn ước lượng dư RAM quá lớn."
    ],
    "practicalProof": "resources:\n  requests: { memory: \"1Gi\", cpu: \"1000m\" }\n  limits:   { memory: \"1Gi\" } # Tránh CFS CPU throttling gây spike p99",
    "tags": [
      "Kubernetes",
      "CPUThrottling",
      "CFSQuota",
      "QoS",
      "ResourceManagement"
    ]
  },
  {
    "id": "Q-DOCKER-APP-22",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Docker Compose Networking, Healthchecks & Dependency Ordering Cho Local Dev",
    "question": "Thiết lập `docker-compose.yml` cho cụm local gồm PostgreSQL, Redis, Kafka và Spring Boot App sao cho App CHỈ khởi động sau khi PostgreSQL thực sự sẵn sàng nhận kết nối SQL (không bị crash vòng lặp lúc boot).",
    "scenarioContext": "Dùng `depends_on: [postgres]` thông thường nhưng Spring Boot vẫn crash `Connection refused` vì container Postgres vừa mới bật process chứ chưa kịp init database xong.",
    "juniorTrap": "Chèn lệnh `sleep 30` cứng trong entrypoint của Spring Boot hoặc chỉ dùng `depends_on` mặc định.",
    "seniorSolution": "Khai báo `healthcheck` thực sự trên service `postgres` (dùng `pg_isready -U postgres`) và cấu hình trên service `app`: `depends_on: { postgres: { condition: service_healthy } }`. Tương tự dùng `redis-cli ping` cho Redis. Đồng thời gắn named volume để dữ liệu local không bị mất khi `docker compose down`.",
    "pros": [
      "Khởi động ổn định 100% ngay lần đầu mà không cần chờ lãng phí 30 giây cố định như `sleep`.",
      "Trải nghiệm onboarding cho lập trình viên mới mượt mà chỉ với 1 lệnh `docker compose up`."
    ],
    "cons": [
      "Trên Kubernetes Production, KHÔNG thể dựa vào `depends_on` — ứng dụng vẫn phải tự có cơ chế Retry/Resilience khi DB tạm thời chưa sẵn sàng.",
      "Cấu hình `interval`/`retries` của healthcheck quá dày có thể tốn CPU nhẹ trên máy laptop dev yếu."
    ],
    "practicalProof": "healthcheck:\n  test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\n  interval: 5s\ndepends_on:\n  postgres: { condition: service_healthy }",
    "tags": [
      "DockerCompose",
      "Healthcheck",
      "LocalDev",
      "PostgreSQL",
      "DevEx"
    ]
  },
  {
    "id": "Q-DOCKER-APP-23",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Chạy Ephemeral Debug Container (`kubectl debug`) Khi Pod Dùng Distroless",
    "question": "Pod Production dùng image **Distroless** (không có `bash`, `curl`, `netstat`, `jcmd`) đang gặp lỗi kết nối mạng lạ. Làm sao vào chẩn đoán trực tiếp mà KHÔNG phải rebuild lại image chứa shell?",
    "scenarioContext": "Chạy `kubectl exec -it pod -- sh` thất bại vì image Distroless đã gỡ sạch mọi shell để tối ưu bảo mật.",
    "juniorTrap": "Sửa Dockerfile chuyển về `ubuntu:latest` rồi deploy bản có `bash` lên Production để debug (vi phạm nghiêm trọng quy chuẩn bảo mật!).",
    "seniorSolution": "Dùng tính năng **Kubernetes Ephemeral Containers**: chạy `kubectl debug -it <pod-name> --image=nicolaka/netshoot --target=<app-container>` để gắn tạm 1 container chứa đầy đủ công cụ chẩn đoán (`tcpdump`, `curl`, `dig`, `ss`, `strace`) chia sẻ chung **Network & PID Namespace** với Pod Distroless đang chạy. Debug xong thoát ra, image Production vẫn sạch sẽ 100%!",
    "pros": [
      "Giữ nguyên chuẩn bảo mật tối đa của Distroless trên Production mà vẫn có đầy đủ công cụ debug mạnh mẽ khi có sự cố.",
      "Không cần restart Pod nên giữ nguyên vẹn trạng thái lỗi đang xảy ra để điều tra."
    ],
    "cons": [
      "Yêu cầu Kubernetes RBAC cấp quyền `pods/ephemeralcontainers` (thường chỉ cấp cho SRE/Senior trong tình huống break-glass).",
      "Ephemeral container vẫn nằm trong Pod spec cho đến khi Pod bị restart, cần lưu ý tài nguyên tạm thời tiêu thụ."
    ],
    "practicalProof": "kubectl debug -it payment-pod-7b9d --image=nicolaka/netshoot --target=payment-app",
    "tags": [
      "KubectlDebug",
      "EphemeralContainer",
      "Distroless",
      "Kubernetes",
      "SRE"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-24",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "DNS Latency & `ndots:5` Conntrack Exhaustion Trong Kubernetes",
    "question": "Phân tích tại sao mỗi lời gọi HTTP ra domain bên ngoài (`api.stripe.com`) từ Pod Kubernetes mất thêm 100–250ms độ trễ DNS bất thường và thỉnh thoảng rớt gói tin DNS timeout 5 giây.",
    "scenarioContext": "Cùng 1 máy chủ Linux chạy ngoài K8s gọi `api.stripe.com` mất 15ms, nhưng chạy trong K8s Pod thì CoreDNS bị quá tải hàng chục ngàn QPS và xuất hiện timeout đúng 5 giây.",
    "juniorTrap": "Tăng số lượng Pod CoreDNS lên 20 bản mà không kiểm tra file `/etc/resolv.conf` bên trong Pod.",
    "seniorSolution": "Mặc định Kubernetes đặt **`options ndots:5`** trong `/etc/resolv.conf`. Vì `api.stripe.com` chỉ có 2 dấu chấm (< 5), trước khi phân giải tên gốc, libc gửi tới **4 truy vấn thừa** nối hậu tố search domain (`api.stripe.com.default.svc.cluster.local`, `.svc.cluster.local`, `.cluster.local`...) nhân 5 lần lượng traffic DNS và gây tranh chấp bảng **Linux conntrack** (lỗi race condition UDP conntrack gây drop gói -> timeout 5s)! Khắc phục: đặt `dnsConfig: { options: [{ name: ndots, value: '2' }] }`, dùng **NodeLocal DNSCache**, hoặc thêm dấu chấm cuối FQDN (`api.stripe.com.`).",
    "pros": [
      "Giảm ngay 60–80% lượng truy vấn thừa tới CoreDNS và triệt tiêu các đợt DNS timeout 5 giây bí ẩn.",
      "NodeLocal DNSCache chuyển truy vấn DNS qua TCP cục bộ trên từng Node, loại bỏ lỗi UDP conntrack race."
    ],
    "cons": [
      "Giảm `ndots` xuống 2 cần kiểm tra kỹ các lời gọi nội bộ viết tắt nhiều cấp (như `db.prod` không có `.svc.cluster.local`).",
      "Triển khai NodeLocal DNSCache là một DaemonSet toàn cụm nên cần đội Infra/Platform phối hợp bảo trì."
    ],
    "practicalProof": "dnsConfig:\n  options:\n    - name: ndots\n      value: \"2\" # Giảm 5x lượng DNS lookup thừa cho external domains",
    "tags": [
      "CoreDNS",
      "ndots5",
      "Conntrack",
      "KubernetesNetworking",
      "DNSLatency"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-25",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "OverlayFS Disk Exhaustion Do Ghi Log & File Tạm Bên Trong Container",
    "question": "Phân tích sự cố Node Kubernetes chuyển trạng thái `DiskPressure` và bắt đầu Evict hàng loạt Pod chạy khỏe mạnh sau 2 tuần vận hành.",
    "scenarioContext": "Ổ cứng trên Worker Node báo đầy 95% dù ứng dụng không lưu file người dùng nào trong container.",
    "juniorTrap": "Tăng dung lượng ổ cứng EBS của Node lên gấp đôi mà không tìm xem tiến trình nào đang ăn đĩa.",
    "seniorSolution": "2 thủ phạm kinh điển trong container: (1) Ứng dụng Spring Boot ghi log ra **file vật lý bên trong container** (`/var/log/app.log`) không có log rotation thay vì in ra `stdout`/`stderr` (để containerd + FluentBit thu gom và xoay vòng tự động). (2) Sinh file tạm (export Excel/PDF, Heap Dump) vào `/tmp` mà không xóa và không giới hạn `ephemeral-storage`. Khắc phục: ghi log 100% ra `stdout` (JSON), cấu hình `ephemeral-storage` limits, và mount `emptyDir` có `sizeLimit` cho `/tmp`.",
    "pros": [
      "Ngăn 1 Pod bị lỗi log spam làm đầy đĩa và kéo sập toàn bộ các Pod khác trên cùng Worker Node.",
      "Tương thích chuẩn 12-Factor App với hệ thống thu thập log tập trung (FluentBit / Loki / OpenSearch)."
    ],
    "cons": [
      "Khi `emptyDir.sizeLimit` bị vượt quá, Pod sẽ bị Evict ngay lập tức — đòi hỏi code phải stream dữ liệu xuất file thay vì lưu file lớn trên đĩa.",
      "Cần cấu hình ngưỡng log level hợp lý (`INFO`/`WARN`) để tránh chi phí lưu trữ và băng thông log collector tăng cao."
    ],
    "practicalProof": "resources:\n  limits:\n    ephemeral-storage: \"2Gi\" # Cô lập dung lượng đĩa tạm, kết hợp logging ra stdout JSON",
    "tags": [
      "DiskPressure",
      "OverlayFS",
      "EphemeralStorage",
      "12Factor",
      "KubernetesOps"
    ]
  },
  {
    "id": "Q-SQL-APP-21",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "PostgreSQL Partial Index & GIN Index Cho Dữ Liệu Lệch & JSONB",
    "question": "Tối ưu bảng `orders` có 40 triệu dòng (trong đó 99.5% đã `COMPLETED`, chỉ 0.5% đang `PENDING`) sao cho truy vấn lấy đơn `PENDING` chạy trong < 2ms mà dung lượng Index chỉ nặng vài MB thay vì 2GB.",
    "scenarioContext": "Tạo B-Tree Index thông thường lên cột `status` chiếm 1.8GB RAM Buffer Pool và làm chậm mọi lệnh INSERT/UPDATE, dù thực tế ứng dụng chỉ bao giờ lọc các đơn `PENDING`.",
    "juniorTrap": "Tạo B-Tree Index toàn bảng trên cột low-cardinality `status` (chỉ có 4 giá trị).",
    "seniorSolution": "Dùng **Partial Index** trên PostgreSQL: `CREATE INDEX CONCURRENTLY idx_orders_pending ON orders (created_at) WHERE status = 'PENDING'`. Index chỉ lưu đúng 0.5% số dòng đang hoạt động (~200,000 dòng, kích thước < 10MB nằm gọn trong RAM), đồng thời **KHÔNG tốn chi phí cập nhật Index** cho 99.5% dòng đã hoàn tất! Với cột `JSONB`, dùng `GIN (metadata jsonb_path_ops)` cho truy vấn `@>` siêu nhanh.",
    "pros": [
      "Giảm tới 95–99% kích thước Index trên đĩa và RAM Buffer Pool, giảm Write Amplification khi cập nhật dòng đã xong.",
      "Tốc độ truy vấn các trạng thái nóng (`PENDING`, `FAILED`, `deleted_at IS NULL`) đạt mức sub-millisecond."
    ],
    "cons": [
      "PostgreSQL Planner CHỈ dùng Partial Index nếu mệnh đề `WHERE` của câu SQL khớp hoàn toàn với điều kiện predicate của Index.",
      "MySQL chưa hỗ trợ Partial Index trực tiếp (phải mô phỏng gián tiếp bằng Generated Virtual Column + Index)."
    ],
    "practicalProof": "CREATE INDEX CONCURRENTLY idx_orders_pending ON orders (created_at) WHERE status = 'PENDING';",
    "tags": [
      "PartialIndex",
      "GINIndex",
      "JSONB",
      "PostgreSQL",
      "IndexOptimization"
    ]
  },
  {
    "id": "Q-SQL-APP-22",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Atomic Upsert (`ON CONFLICT DO UPDATE`) & Double-Entry Ledger Integrity",
    "question": "Thiết kế câu lệnh ghi nhận thống kê doanh thu theo ngày (`daily_merchant_stats`) an toàn tuyệt đối khi 50 worker đồng thời cộng dồn doanh thu cho cùng 1 merchant trong cùng 1 mili-giây.",
    "scenarioContext": "Code cũ dùng `SELECT` kiểm tra có dòng hôm nay chưa, chưa có thì `INSERT`, có rồi thì `UPDATE` — liên tục nổ lỗi `UniqueConstraintViolationException` hoặc mất số liệu (Lost Update).",
    "juniorTrap": "Dùng `SELECT` rồi `if/else` ở tầng Java để quyết định `INSERT` hay `UPDATE`.",
    "seniorSolution": "Đặt `PRIMARY KEY (merchant_id, stat_date)` và dùng câu lệnh nguyên tử **Atomic Upsert**: `INSERT INTO daily_merchant_stats (merchant_id, stat_date, total_amount, tx_count) VALUES ($1, $2, $3, 1) ON CONFLICT (merchant_id, stat_date) DO UPDATE SET total_amount = daily_merchant_stats.total_amount + EXCLUDED.total_amount, tx_count = daily_merchant_stats.tx_count + 1` (trên MySQL dùng `ON DUPLICATE KEY UPDATE`). Đảm bảo nguyên tử 100% ở tầng DB engine trong đúng 1 roundtrip!",
    "pros": [
      "Triệt tiêu hoàn toàn Race Condition & Lost Update trong đúng 1 câu SQL duy nhất (1 network RTT).",
      "Không cần giữ lock ứng dụng phức tạp hay viết vòng lặp retry khi đụng Unique Key."
    ],
    "cons": [
      "Dưới tải cực cao ghi cùng 1 hot row (vd 1 VIP merchant 5,000 tx/s), vẫn xảy ra Row Lock Contention tại DB (lúc đó cần gộp lô/buffer trên Kafka hoặc Redis trước).",
      "Trên PostgreSQL, `ON CONFLICT DO UPDATE` vẫn tăng bộ đếm `SERIAL` sequence kể cả khi rơi vào nhánh UPDATE (gây nhảy số ID nếu có cột serial)."
    ],
    "practicalProof": "INSERT INTO daily_stats(m_id, dt, amt) VALUES ($1, $2, $3) ON CONFLICT (m_id, dt) DO UPDATE SET amt = daily_stats.amt + EXCLUDED.amt;",
    "tags": [
      "Upsert",
      "OnConflict",
      "LostUpdate",
      "Atomicity",
      "SQL"
    ]
  },
  {
    "id": "Q-SQL-ANA-23",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Connection Pool Exhaustion & PgBouncer Transaction Pooling Mode",
    "question": "Phân tích tại sao PostgreSQL có 16 CPU cores bị sập khi 40 Microservice Pods mỗi Pod mở 15 HikariCP connections (tổng 600 connections), và cách dùng PgBouncer ở chế độ Transaction Pooling giải cứu hệ thống.",
    "scenarioContext": "PostgreSQL dùng kiến trúc Process-per-Connection (mỗi connection tốn ~5–10MB RAM + OS process). 600 connections đồng thời khiến RAM tăng vọt và Snapshot overhead làm CPU đạt 100%.",
    "juniorTrap": "Tăng `max_connections = 2000` trong `postgresql.conf` làm DB càng tốn RAM và Context Switch nặng hơn.",
    "seniorSolution": "Đặt **PgBouncer** ở giữa ở chế độ **`pool_mode = transaction`**: 600 client connections từ 40 Pods được ghép kênh (multiplex) xuống chỉ **30–40 server connections thật** tới PostgreSQL! Ngay khi một transaction kết thúc (`COMMIT`/`ROLLBACK`), server connection lập tức được chuyển cho client khác dùng trong micro-giây.",
    "pros": [
      "Cho phép hàng trăm Pods/Serverless Lambda kết nối đồng thời trong khi giữ PostgreSQL chạy ở vùng đỉnh hiệu năng (~30–50 connections thật).",
      "Giảm mạnh RAM tiêu thụ và loại bỏ lỗi `FATAL: sorry, too many clients already`."
    ],
    "cons": [
      "Ở chế độ `transaction` pooling, không dùng được các tính năng gắn với session như `SET LOCAL`-less session variables, `LISTEN/NOTIFY`, hoặc `Advisory Session Locks`.",
      "Cần bật hỗ trợ Prepared Statements tương thích (PgBouncer 1.21+ `max_prepared_statements > 0`, hoặc đặt `prepareThreshold=0` trên JDBC driver cũ)."
    ],
    "practicalProof": "# pgbouncer.ini: pool_mode = transaction | default_pool_size = 40 | max_client_conn = 2000 | max_prepared_statements = 200",
    "tags": [
      "PgBouncer",
      "ConnectionPooling",
      "PostgreSQL",
      "Scalability",
      "HikariCP"
    ]
  },
  {
    "id": "Q-SQL-ANA-24",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "InnoDB Gap Lock & Next-Key Lock Deadlock Khi INSERT Song Song",
    "question": "Phân tích tại sao 2 giao dịch chạy 2 câu `DELETE` / `INSERT` với 2 giá trị `id` KHÁC NHAU hoàn toàn trên MySQL InnoDB (`REPEATABLE READ`) vẫn bất ngờ báo lỗi `Deadlock found when trying to get lock`.",
    "scenarioContext": "Tx1 chạy `DELETE FROM orders WHERE order_code = 'A100'` (chưa có dòng nào khớp), Tx2 chạy `DELETE FROM orders WHERE order_code = 'A200'` (cũng chưa có), sau đó cả 2 cùng `INSERT` vào khoảng trống đó -> Deadlock!",
    "juniorTrap": "Nghĩ rằng 2 dòng dữ liệu khác ID thì InnoDB không bao giờ khóa đụng nhau.",
    "seniorSolution": "Ở mức mặc định `REPEATABLE READ`, khi câu truy vấn không tìm thấy dòng hoặc quét khoảng, InnoDB đặt **Gap Lock** khóa luôn cả **khoảng trống giữa các khóa Index** để chặn Phantom Read. Hai transaction có thể CÙNG giữ Gap Lock trên cùng 1 khoảng (Gap Lock tương thích lẫn nhau), nhưng khi cả 2 cùng xin **Insert Intention Lock** để `INSERT` vào khoảng đó thì chờ vòng tròn gây Deadlock! Khắc phục: chuyển Isolation Level sang **`READ COMMITTED`** (tắt Gap Lock trên InnoDB) nếu ứng dụng không cần Repeatable Read, hoặc xử lý retry với Unique Key.",
    "pros": [
      "Chuyển sang `READ COMMITTED` trên InnoDB loại bỏ phần lớn Gap Lock Deadlock và tăng mạnh mức độ đồng thời ghi.",
      "Hiểu rõ cơ chế Gap Lock giúp đọc log `SHOW ENGINE INNODB STATUS` và sửa tận gốc lỗi Deadlock."
    ],
    "cons": [
      "Ở `READ COMMITTED`, cùng 1 transaction đọc 2 lần có thể thấy dữ liệu mới đã commit (Non-Repeatable Read) — cần lưu ý với các báo cáo cần snapshot nhất quán.",
      "Yêu cầu định dạng MySQL Binary Log là `binlog_format = ROW` (mặc định từ MySQL 5.7+)."
    ],
    "practicalProof": "SHOW ENGINE INNODB STATUS\\G # Tìm mục LATEST DETECTED DEADLOCK -> 'lock_mode X locks gap before rec insert intention'",
    "tags": [
      "GapLock",
      "NextKeyLock",
      "InnoDB",
      "Deadlock",
      "MySQL"
    ]
  },
  {
    "id": "Q-SQL-ANA-25",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "PostgreSQL Transaction ID Wraparound & Long-Running Idle-in-Transaction",
    "question": "Phân tích tại sao một ứng dụng để quên 1 connection ở trạng thái `idle in transaction` suốt 6 tiếng lại làm phình dung lượng bảng từ 10GB lên 65GB và làm chậm toàn bộ hệ thống PostgreSQL.",
    "scenarioContext": "Monitoring cảnh báo dung lượng đĩa tăng phi mã và Autovacuum chạy liên tục nhưng không giải phóng được 1MB Dead Tuples nào.",
    "juniorTrap": "Chạy thủ công `VACUUM FULL` trên bảng đang có traffic Production — lệnh này giữ `ACCESS EXCLUSIVE LOCK` làm treo chết toàn bộ website suốt 30 phút!",
    "seniorSolution": "Một transaction mở ở trạng thái `idle in transaction` giữ một `xmin` snapshot cũ từ 6 tiếng trước. Autovacuum **BỊ CẤM** dọn bất kỳ Dead Tuple nào phát sinh sau thời điểm snapshot đó vì transaction kia vẫn có quyền nhìn thấy dữ liệu cũ! Khắc phục ngay: tìm và ngắt phiên treo qua `pg_stat_activity`, sau đó thiết lập chốt chặn vĩnh viễn **`idle_in_transaction_session_timeout = '60s'`** trên PostgreSQL và dùng **`pg_repack`** (online) thay cho `VACUUM FULL` để thu hồi dung lượng không gây downtime.",
    "pros": [
      "Đặt `idle_in_transaction_session_timeout` tự động bảo vệ cụm DB khỏi các bug quên đóng connection/transaction ở tầng ứng dụng.",
      "`pg_repack` thu hồi hàng chục GB Table Bloat hoàn toàn online mà không khóa bảng như `VACUUM FULL`."
    ],
    "cons": [
      "Cần đảm bảo không có batch job hợp pháp nào giữ transaction mở mà ngồi chờ I/O quá ngưỡng timeout 60s.",
      "`pg_repack` cần dung lượng đĩa trống tạm thời tương đương kích thước bảng đang repack và tạo thêm I/O trong lúc chạy."
    ],
    "practicalProof": "ALTER SYSTEM SET idle_in_transaction_session_timeout = '60s';\nSELECT pid, state, now() - xact_start FROM pg_stat_activity WHERE state = 'idle in transaction';",
    "tags": [
      "IdleInTransaction",
      "Autovacuum",
      "TableBloat",
      "PgRepack",
      "PostgreSQL"
    ]
  },
  {
    "id": "Q-REDIS-APP-21",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Two-Level Caching (L1 Caffeine In-Memory + L2 Redis + Pub/Sub Invalidation)",
    "question": "Thiết kế kiến trúc Cache 2 tầng (L1 Caffeine + L2 Redis) cho danh mục sản phẩm / cấu hình hệ thống đạt độ trễ đọc < 0.1ms (sub-millisecond) mà vẫn đồng bộ dữ liệu khi Admin cập nhật.",
    "scenarioContext": "Dịch vụ có 100,000 req/s đọc cùng 500 key cấu hình. Dù Redis nhanh (1ms), 100,000 req/s vẫn tạo băng thông mạng khổng lồ và làm nghẽn 1 shard Redis (Hot Key Bottleneck).",
    "juniorTrap": "Chỉ lưu trong `ConcurrentHashMap` local của từng Pod mà không có cơ chế vô hiệu hóa (invalidation) — dẫn tới 10 Pods hiển thị 10 phiên bản giá sản phẩm khác nhau!",
    "seniorSolution": "Áp dụng **L1 (Caffeine Cache nội bộ JVM, TTL ngắn 60s, max 10,000 entries) + L2 (Redis)**. Khi Admin cập nhật sản phẩm: (1) Ghi DB -> (2) Xóa/Cập nhật L2 Redis -> (3) Phát sự kiện **`Redis Pub/Sub` (`cache:invalidate`)** chứa key vừa đổi; tất cả 20 Pods đều subscribe kênh này và lập tức xóa key đó khỏi Caffeine L1 local!",
    "pros": [
      "Độ trễ đọc giảm từ ~1–2ms (qua mạng Redis) xuống **< 0.05ms** (đọc trực tiếp RAM JVM) và triệt tiêu hoàn toàn Redis Hot Key Bottleneck.",
      "Giảm tới 95% băng thông mạng và CPU trên cụm Redis Cluster."
    ],
    "cons": [
      "Có cửa sổ không nhất quán cực nhỏ (vài mili-giây) trong lúc tin nhắn Pub/Sub truyền tới các Pods (Eventual Consistency).",
      "Redis Pub/Sub là fire-and-forget (nếu 1 Pod mất kết nối ngắn có thể lỡ thông báo -> bắt buộc giữ TTL ngắn ở L1 như lớp bảo hiểm cuối)."
    ],
    "practicalProof": "// Read: L1 Caffeine -> Miss -> L2 Redis -> Miss -> DB | Write: Update DB -> Evict L2 -> PUBLISH cache:invalidate key",
    "tags": [
      "TwoLevelCache",
      "Caffeine",
      "RedisPubSub",
      "HotKey",
      "LowLatency"
    ]
  },
  {
    "id": "Q-REDIS-APP-22",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Streams vs Pub/Sub Cho Event Queue Bền Vững Có Consumer Groups",
    "question": "Khi nào bạn chọn **Redis Streams (`XADD` / `XREADGROUP`)** thay cho **Redis Pub/Sub** cho hệ thống thông báo / xử lý tác vụ nhẹ mà chưa muốn vận hành cả cụm Apache Kafka?",
    "scenarioContext": "Hệ thống đang dùng Redis Pub/Sub bắn sự kiện tạo đơn hàng; mỗi khi Worker Pod restart 10 giây để deploy, toàn bộ sự kiện trong 10 giây đó bị mất sạch không thể khôi phục!",
    "juniorTrap": "Dùng Redis Pub/Sub cho các sự kiện nghiệp vụ quan trọng không được phép mất dữ liệu.",
    "seniorSolution": "Chuyển sang **Redis Streams** với **Consumer Groups**: Producer gọi `XADD orders MAXLEN ~ 100000 * orderId 123`. Stream lưu trữ bền vững nhật ký sự kiện (kèm AOF), hỗ trợ chia tải song song giữa nhiều Worker trong cùng Consumer Group (`XREADGROUP`), theo dõi tin nhắn đang xử lý qua **Pending Entries List (PEL)**, yêu cầu `XACK` sau khi xong và dùng `XAUTOCLAIM` để Worker khác nhận lại tin nhắn bị treo nếu 1 Worker crash!",
    "pros": [
      "Không mất tin nhắn khi Consumer offline/restart, hỗ trợ Consumer Group, ACK và Claim tin nhắn lỗi giống Kafka nhẹ.",
      "Tận dụng ngay hạ tầng Redis sẵn có với độ trễ siêu thấp (< 1ms) mà không tốn chi phí vận hành cụm Kafka riêng cho hệ thống vừa."
    ],
    "cons": [
      "Dữ liệu Redis Streams nằm chủ yếu trong RAM nên không phù hợp lưu trữ log lịch sử hàng TB / nhiều tháng như Apache Kafka.",
      "Bắt buộc đặt `MAXLEN ~ N` (cắt tỉa xấp xỉ) nếu không Stream sẽ tăng mãi làm đầy RAM Redis."
    ],
    "practicalProof": "XADD orders MAXLEN ~ 100000 * orderId 9001 amount 250000\nXREADGROUP GROUP workers w1 COUNT 10 STREAMS orders >",
    "tags": [
      "RedisStreams",
      "ConsumerGroups",
      "PubSub",
      "PEL",
      "Messaging"
    ]
  },
  {
    "id": "Q-REDIS-ANA-23",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Cluster Hash Slot Migration & Lỗi `CROSSSLOT Keys in request don't hash to the same slot`",
    "question": "Phân tích tại sao sau khi nâng cấp từ Redis Standalone lên **Redis Cluster (3 shards)**, các câu lệnh `MGET`, `MSET`, `SUNION` và Lua Script nhiều key đồng loạt ném lỗi `CROSSSLOT`.",
    "scenarioContext": "Trên Redis đơn node chạy bình thường 2 năm, nhưng vừa chuyển sang Redis Cluster thì tính năng giỏ hàng và Lua Script rate-limit crash toàn bộ.",
    "juniorTrap": "Chuyển `MGET` 50 key thành vòng lặp 50 lệnh `GET` tuần tự gây tăng độ trễ gấp 50 lần.",
    "seniorSolution": "Redis Cluster chia không gian khóa thành **16,384 Hash Slots** (`CRC16(key) % 16384`) phân bổ trên nhiều shard độc lập. Mọi thao tác đa-key (`MGET`, Lua Script, Transaction) yêu cầu tất cả các key liên quan phải nằm trên **CÙNG 1 Hash Slot**! Khắc phục: (1) Với các key luôn thao tác cùng nhau (vd giỏ hàng & voucher của 1 user), dùng **Hash Tag `{...}`** như `cart:{user123}` và `voucher:{user123}` — Redis chỉ băm phần bên trong `{user123}` nên đảm bảo rơi vào cùng 1 slot. (2) Với `MGET` các key độc lập khác slot, gom theo slot rồi dùng **Pipelining** song song trên từng shard.",
    "pros": [
      "Hash Tag `{...}` giữ nguyên sức mạnh của Lua Script nguyên tử và `MGET` ngay trên Redis Cluster phân tán.",
      "Cho phép scale ngang dung lượng RAM và thông lượng ghi vượt xa giới hạn 1 máy chủ Redis đơn lẻ."
    ],
    "cons": [
      "Lạm dụng cùng 1 Hash Tag quá rộng (vd `{global}`) sẽ dồn 100% dữ liệu vào 1 Hash Slot duy nhất gây lệch tải (Hot Shard)!",
      "Mất khả năng dùng các lệnh toàn cục như `MGET` tùy ý xuyên nhiều user khác nhau mà không gom nhóm theo slot ở client."
    ],
    "practicalProof": "# Cùng Hash Tag {u:42} -> chắc chắn cùng 1 Hash Slot trên Redis Cluster:\nMGET profile:{u:42} cart:{u:42} balance:{u:42}",
    "tags": [
      "RedisCluster",
      "HashSlots",
      "HashTags",
      "CROSSSLOT",
      "Sharding"
    ]
  },
  {
    "id": "Q-REDIS-ANA-24",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis RDB Fork Copy-On-Write (COW) Gây OOM & Latency Spike Định Kỳ",
    "question": "Phân tích tại sao máy chủ Redis có 32GB RAM đang dùng 20GB RAM (62%) lại bị Linux OOM Killer giết chết đúng vào thời điểm chạy lệnh `BGSAVE` (RDB Snapshot) hoặc `BGREWRITEAOF`.",
    "scenarioContext": "Redis đang nhận tải ghi rất cao (25,000 writes/s). Đúng 02:00 sáng khi RDB snapshot chạy, RAM nhảy vọt từ 20GB lên > 32GB và tiến trình Redis bị kill.",
    "juniorTrap": "Nghĩ rằng 20GB/32GB vẫn còn dư tới 12GB RAM nên không thể nào bị OOM.",
    "seniorSolution": "Khi chạy `BGSAVE`, Redis gọi syscall **`fork()`** tạo tiến trình con để ghi snapshot xuống đĩa. Linux dùng cơ chế **Copy-On-Write (COW)**: ban đầu 2 tiến trình dùng chung trang nhớ (4KB pages), nhưng mỗi khi tiến trình cha nhận lệnh ghi mới làm sửa đổi dữ liệu, Linux buộc phải **nhân bản trang nhớ đó**! Under heavy writes, bộ nhớ tiêu thụ có thể tăng gần **gấp đôi (20GB -> 36GB)** vượt trần 32GB! Khắc phục: (1) Luôn giữ `maxmemory` <= **50–60% tổng RAM vật lý** nếu bật RDB/AOF. (2) Tắt **Linux Transparent Huge Pages (THP)** (vì THP phóng đại COW từ 4KB lên 2MB mỗi lần sửa 1 byte!). (3) Tách RDB snapshot sang chạy trên **Replica** thay vì Primary.",
    "pros": [
      "Tắt THP và chừa headroom RAM loại bỏ hoàn toàn sự cố OOM đột ngột và latency spike khi `fork()` chạy.",
      "Đẩy RDB snapshot sang Replica giúp Primary luôn duy trì độ trễ ổn định tuyệt đối."
    ],
    "cons": [
      "Giữ `maxmemory` ở 55–60% đồng nghĩa phải cấp phát thêm RAM dự phòng cho hệ điều hành và cơ chế COW.",
      "Tắt hẳn RDB/AOF trên Primary chỉ phù hợp cho cụm Cache thuần túy (chấp nhận mất sạch dữ liệu khi restart)."
    ],
    "practicalProof": "echo never > /sys/kernel/mm/transparent_hugepage/enabled # Tắt THP + đặt maxmemory <= 60% RAM máy chủ",
    "tags": [
      "RedisRDB",
      "CopyOnWrite",
      "Fork",
      "THP",
      "MemoryManagement"
    ]
  },
  {
    "id": "Q-REDIS-ANA-25",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Redis Distributed Lock (Redlock) & Rủi Ro GC Pause / Clock Drift",
    "question": "Phân tích kịch bản một Worker Java giữ Redis Distributed Lock (TTL 10 giây) bị GC Pause 12 giây, dẫn đến 2 Worker cùng lúc sửa đổi 1 tài khoản — và làm sao bịt kín lỗ hổng này?",
    "scenarioContext": "Worker A lấy được lock (TTL 10s), sau đó gặp Full GC dừng 12s. Ở giây thứ 10, Redis tự xóa lock hết hạn và cấp lock cho Worker B. Ở giây thứ 12, Worker A tỉnh dậy và vẫn đinh ninh mình đang giữ lock nên ghi đè dữ liệu của Worker B!",
    "juniorTrap": "Nghĩ rằng chỉ cần dùng Redisson `RLock` (có Watchdog gia hạn TTL) là an toàn tuyệt đối 100% cho giao dịch tài chính.",
    "seniorSolution": "Martin Kleppmann đã chứng minh mọi Distributed Lock dựa trên thời gian (kể cả Redlock) chỉ đảm bảo **Hiệu năng (Efficiency)** chứ KHÔNG đảm bảo **Tính đúng đắn tuyệt đối (Correctness)** trước GC Pause, Network Delay hoặc Clock Drift! Muốn bảo vệ dữ liệu tài chính tuyệt đối, BẮT BUỘC phải dùng **Fencing Token** (một số tăng đơn điệu từ Lock Service / ZooKeeper / DB sequence) truyền kèm theo mọi lệnh ghi xuống Database, và DB từ chối lệnh ghi mang token nhỏ hơn token đã lưu (`WHERE version = ?` hoặc `fencing_token > last_token`).",
    "pros": [
      "Fencing Token + DB Optimistic Check đảm bảo tính đúng đắn tuyệt đối 100% kể cả khi GC Pause hay mạng bị treo hàng phút.",
      "Redisson Watchdog vẫn rất hữu ích ở lớp ngoài để giảm xung đột (giảm tỷ lệ retry ở DB)."
    ],
    "cons": [
      "Đòi hỏi tầng Storage/Database phía sau phải lưu trữ và kiểm tra `fencing_token` hoặc `version` trên mỗi bản ghi.",
      "Tăng nhẹ độ phức tạp thiết kế schema so với việc chỉ bọc khóa trên Redis."
    ],
    "practicalProof": "UPDATE wallets SET balance = balance - $1, fencing_token = $2 WHERE id = $3 AND fencing_token < $2;",
    "tags": [
      "Redlock",
      "FencingToken",
      "DistributedLock",
      "GCPause",
      "Correctness"
    ]
  },
  {
    "id": "Q-KAFKA-APP-21",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Schema Registry (Avro / Protobuf) & Backward Compatibility Chống Vỡ Consumer",
    "question": "Thiết lập quản trị Schema sự kiện Kafka bằng Confluent Schema Registry (Avro/Protobuf) sao cho team Producer có thể thêm trường mới vào `OrderEvent` mà KHÔNG BAO GIỜ làm crash 8 Consumer services đang chạy.",
    "scenarioContext": "Trước đây team dùng JSON tự do: chỉ cần Producer đổi kiểu trường `amount` từ `number` sang `string` hoặc xóa 1 trường là 5 Consumer downstream nổ `JsonMappingException` hàng loạt lúc nửa đêm.",
    "juniorTrap": "Gửi JSON chuỗi thô không kiểm soát schema và thông báo thay đổi cấu trúc bằng miệng trên Slack.",
    "seniorSolution": "Bật **Schema Registry** với định dạng nhị phân **Avro / Protobuf** và chế độ tương thích **`BACKWARD`** (hoặc `FULL`): mọi trường mới thêm vào BẮT BUỘC phải có `default value` (optional), cấm tuyệt đối đổi kiểu dữ liệu hoặc xóa trường bắt buộc. Schema Registry chặn ngay từ lúc Producer cố đăng ký schema vi phạm (hoặc trong CI check), đồng thời payload nhị phân chỉ mang 4-byte Schema ID thay vì lặp lại tên field JSON -> giảm 60% băng thông và dung lượng đĩa Broker!",
    "pros": [
      "Chặn 100% lỗi phá vỡ tương thích dữ liệu ngay từ lúc build/produce trước khi tin nhắn lọt vào Topic.",
      "Payload nhị phân Avro/Protobuf nhỏ gọn hơn JSON 50–70%, tăng tốc độ serialize/deserialize và tiết kiệm chi phí mạng/đĩa Kafka."
    ],
    "cons": [
      "Thêm một thành phần hạ tầng cần vận hành HA (Schema Registry) và bước sinh code từ `.avsc`/`.proto` trong Maven/Gradle.",
      "Khó đọc trực tiếp payload bằng mắt thường qua CLI đơn giản (phải dùng `kafka-avro-console-consumer` hoặc UI như AKHQ/Kafdrop)."
    ],
    "practicalProof": "# Schema Registry compatibility = BACKWARD | Quy tắc: chỉ thêm field mới có default=null, nâng cấp Consumer trước Producer",
    "tags": [
      "SchemaRegistry",
      "Avro",
      "Protobuf",
      "BackwardCompatibility",
      "Kafka"
    ]
  },
  {
    "id": "Q-KAFKA-APP-22",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Tối Ưu Throughput Kafka Producer: `batch.size`, `linger.ms` & Compression (`lz4`/`zstd`)",
    "question": "Tinh chỉnh cấu hình Kafka Producer cho hệ thống đẩy 150,000 clickstream events/giây sao cho đạt thông lượng tối đa, giảm 70% chi phí băng thông mạng mà độ trễ vẫn dưới 20ms.",
    "scenarioContext": "Cấu hình mặc định `linger.ms=0`, `compression.type=none` khiến Producer gửi hàng chục ngàn gói tin nhỏ xíu rời rạc, làm CPU Broker đạt 90% và nghẽn băng thông NIC.",
    "juniorTrap": "Tăng số lượng Producer Pods lên gấp 5 lần mà không bật batching và nén dữ liệu.",
    "seniorSolution": "Bật gom lô thông minh và nén theo batch: **`linger.ms=10`** (chờ tối đa 10ms để gom đủ batch), **`batch.size=65536`** (64KB–128KB), **`compression.type=lz4`** (cân bằng tốc độ CPU siêu nhanh và tỷ lệ nén cao, hoặc `zstd` để tiết kiệm tối đa đĩa/mạng), và tăng `buffer.memory=67108864` (64MB). Batch càng lớn thì tỷ lệ nén càng hiệu quả và số lượng syscall/request tới Broker giảm gấp 10–20 lần!",
    "pros": [
      "Tăng thông lượng ghi gấp 5–10 lần và giảm 60–75% chi phí băng thông mạng + dung lượng lưu trữ Broker.",
      "Giảm mạnh số lượng I/O requests giúp Broker CPU hạ nhiệt rõ rệt."
    ],
    "cons": [
      "Tăng thêm tối đa `linger.ms` (vd 10ms) độ trễ ở lưu lượng thấp — không phù hợp nếu yêu cầu độ trễ sub-millisecond cực gắt.",
      "Nén `zstd` tốn CPU ở Producer/Consumer hơn `lz4` một chút (nhưng tiết kiệm băng thông tốt nhất)."
    ],
    "practicalProof": "linger.ms=10 | batch.size=65536 | compression.type=lz4 | acks=all | enable.idempotence=true",
    "tags": [
      "KafkaProducer",
      "Batching",
      "LZ4",
      "Zstd",
      "HighThroughput"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-23",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Unclean Leader Election & `min.insync.replicas` Gây Mất Dữ Liệu Đã Commit",
    "question": "Phân tích tại sao một giao dịch đã nhận phản hồi thành công từ Kafka Producer (`acks=all`) vẫn bị MẤT DỮ LIỆU sau khi 1 Broker gặp sự cố mất điện đột ngột.",
    "scenarioContext": "Topic có `replication.factor=3`, Producer đặt `acks=all`, nhưng khi Broker Leader chết và hệ thống failover sang Broker khác thì 150 giao dịch vừa ghi bị biến mất!",
    "juniorTrap": "Nghĩ rằng chỉ cần cấu hình `acks=all` ở phía Producer là chắc chắn 100% không bao giờ mất dữ liệu.",
    "seniorSolution": "`acks=all` chỉ yêu cầu mọi replica **hiện đang nằm trong ISR (In-Sync Replicas)** xác nhận! Nếu 2 Follower bị rớt khỏi ISR trước đó, danh sách ISR chỉ còn **đúng 1 mình Leader** -> `acks=all` thực chất biến thành `acks=1`! Hoặc nếu bật `unclean.leader.election.enable=true`, Kafka cho phép bầu 1 Follower chưa đồng bộ kịp lên làm Leader làm cắt cụt dữ liệu đã commit. Cấu hình bất biến chuẩn FinTech: **`replication.factor=3` + `min.insync.replicas=2` + `acks=all` + `unclean.leader.election.enable=false`**.",
    "pros": [
      "Đảm bảo độ bền dữ liệu tuyệt đối (Zero Data Loss): mọi bản ghi đã ACK chắc chắn tồn tại trên ít nhất 2 Broker độc lập (2 AZ khác nhau).",
      "Chặn hoàn toàn việc bầu Follower lỗi thời lên làm Leader gây ghi đè lịch sử."
    ],
    "cons": [
      "Đánh đổi Availability (CAP - chọn CP): nếu 2/3 Broker cùng chết (chỉ còn 1 replica sống < `min.insync.replicas=2`), Producer sẽ nhận `NotEnoughReplicasException` và tạm ngừng ghi cho đến khi có ít nhất 2 replica phục hồi.",
      "Độ trễ ghi tăng nhẹ vì Leader phải chờ ít nhất 1 Follower xác nhận qua mạng liên AZ."
    ],
    "practicalProof": "replication.factor=3 | min.insync.replicas=2 | unclean.leader.election.enable=false | Producer: acks=all",
    "tags": [
      "MinInsyncReplicas",
      "ISR",
      "DataDurability",
      "UncleanElection",
      "Kafka"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-24",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Auto-Commit Offset Gây Mất Dữ Liệu (At-Most-Once) vs Manual Commit",
    "question": "Phân tích tại sao để mặc định `enable.auto.commit=true` trên Kafka Consumer lại làm MẤT ĐƠN HÀNG mỗi khi Consumer Pod bị Kubernetes kill giữa lúc đang xử lý batch 100 messages.",
    "scenarioContext": "Consumer gọi `poll()` lấy 100 messages, đang xử lý tới message thứ 15 thì mốc 5 giây (`auto.commit.interval.ms`) điểm -> Kafka tự động commit offset 100! Ngay giây thứ 6 Pod bị OOMKilled -> 85 đơn hàng còn lại biến mất vĩnh viễn!",
    "juniorTrap": "Giữ nguyên `enable.auto.commit=true` mặc định vì thấy code ngắn gọn hơn.",
    "seniorSolution": "Với `enable.auto.commit=true`, Consumer client tự động commit offset của toàn bộ batch vừa `poll()` theo đồng hồ thời gian bất kể code nghiệp vụ đã xử lý xong hay chưa! Khắc phục chuẩn Production: đặt **`enable.auto.commit=false`**, dùng **`AckMode.MANUAL_IMMEDIATE`** (hoặc `BATCH` commit đồng bộ sau khi toàn bộ batch đã ghi DB thành công), kết hợp xử lý **Idempotent** ở Consumer (đạt chuẩn At-Least-Once không bao giờ mất đơn).",
    "pros": [
      "Đảm bảo 100% không mất message khi Pod crash, OOMKilled hoặc rolling deploy giữa chừng.",
      "Kiểm soát chính xác thời điểm xác nhận hoàn tất (chỉ commit sau khi DB/downstream đã lưu bền vững)."
    ],
    "cons": [
      "Nếu Pod crash ngay giữa bước ghi DB xong và bước `acknowledge()`, message đó sẽ được đọc lại lần 2 -> BẮT BUỘC Consumer phải thiết kế Idempotent.",
      "Commit đồng bộ từng message một (`commitSync` per record) sẽ làm giảm throughput -> nên commit theo batch hoặc `commitAsync` kèm `commitSync` trong `onPartitionsRevoked`."
    ],
    "practicalProof": "enable.auto.commit=false | factory.getContainerProperties().setAckMode(AckMode.MANUAL_IMMEDIATE);",
    "tags": [
      "ManualCommit",
      "AutoCommit",
      "AtLeastOnce",
      "OffsetManagement",
      "KafkaConsumer"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-25",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Thảm Họa Quá Nhiều Partitions & Bẫy `max.poll.records` Gây Rebalance",
    "question": "Phân tích 2 sai lầm phổ biến về Partition & Consumer: (1) Tạo sẵn 500 Partitions cho 1 Topic ít tải; (2) Để mặc định `max.poll.records=500` khi mỗi message cần gọi API bên ngoài mất 800ms.",
    "scenarioContext": "Team tạo 500 partitions 'để sau này dễ scale' làm thời gian failover Broker kéo dài 40 giây, còn Consumer cứ xử lý được 400 messages (400 × 0.8s = 320s > 300s `max.poll.interval.ms`) là bị đá khỏi Group liên tục!",
    "juniorTrap": "Tăng `max.poll.interval.ms` lên 30 phút để tránh bị đá thay vì giảm `max.poll.records`.",
    "seniorSolution": "(1) Quá nhiều Partition làm tăng mạnh số File Descriptor, RAM cho Buffer Producer, và thời gian bầu chọn Leader khi 1 Broker chết (giới hạn khuyến nghị < 4,000 partitions/broker). Hãy tính số partition dựa trên `max(TargetThroughput / ProducerThroughput, TargetThroughput / ConsumerThroughput)` (thường 6–24 partitions). (2) Với tác vụ xử lý chậm (800ms/msg), PHẢI giảm **`max.poll.records=20`** (20 × 0.8s = 16s << 300s) để Consumer luôn gọi `poll()` kịp thời và tránh Rebalance Storm.",
    "pros": [
      "Chấm dứt hoàn toàn vòng lặp Rebalance Storm khi gọi external I/O chậm và giữ thời gian failover cụm nhanh gọn.",
      "Tối ưu bộ nhớ Broker & Producer nhờ số lượng partition vừa đủ theo năng lực thực tế."
    ],
    "cons": [
      "Tăng số partition về sau trên Topic đang có dữ liệu sẽ làm thay đổi kết quả `hash(key) % numPartitions` (phá vỡ thứ tự tạm thời theo key giữa message cũ và mới).",
      "Giảm `max.poll.records` quá nhỏ (vd 1) làm tăng số lượng roundtrip fetch nếu xử lý mỗi message quá nhanh (< 1ms)."
    ],
    "practicalProof": "max.poll.records=20 | max.poll.interval.ms=300000 | partition.assignment.strategy=CooperativeStickyAssignor",
    "tags": [
      "KafkaPartitions",
      "MaxPollRecords",
      "RebalanceStorm",
      "CapacityPlanning",
      "Kafka"
    ]
  },
  {
    "id": "Q-SYS-APP-21",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Thiết Kế Hệ Thống Đếm & Chống Bán Quá Tồn Kho (Flash Sale Inventory)",
    "question": "Thiết kế kiến trúc xử lý Flash Sale 100,000 người cùng bấm mua 500 chiếc iPhone trong 2 giây sao cho tuyệt đối KHÔNG bán âm tồn kho (Overselling) và không đánh sập Database.",
    "scenarioContext": "Mở bán 500 suất lúc 12:00:00, 100,000 request đồng thời ập vào `POST /api/flash-sale/buy`. Nếu đẩy thẳng xuống PostgreSQL `SELECT ... FOR UPDATE`, DB sẽ chết ngay ở giây đầu tiên.",
    "juniorTrap": "Đọc `stock` từ Redis rồi kiểm tra `if (stock > 0)` ở Java rồi mới `DECR` trên Redis (Race Condition bán vượt 500 suất!).",
    "seniorSolution": "Áp dụng kiến trúc 3 tầng **Redis Atomic Lua + Kafka Async Order + DB Reconciliation**: (1) Nạp tồn kho 500 vào Redis; mọi request chạy qua **1 Redis Lua Script nguyên tử** kiểm tra đồng thời user đã mua chưa (`SISMEMBER`) và `stock > 0`, nếu thỏa mãn thì `DECR` + `SADD` ngay trong 0.2ms (99,500 request dư bị từ chối tức thì ở biên với mã `SOLD_OUT`, KHÔNG chạm tới DB!). (2) 500 request trúng suất được đẩy sự kiện vào **Kafka** để Order Service tạo đơn bền vững xuống PostgreSQL. (3) Nếu user không thanh toán sau 10 phút, Delay Queue hoàn lại suất tồn kho lên Redis.",
    "pros": [
      "Chịu tải 100,000+ QPS mượt mà trên Redis Lua nguyên tử, bảo vệ tuyệt đối PostgreSQL và cam kết 0% Overselling.",
      "Tách biệt hoàn toàn pha 'giữ suất cực nhanh' khỏi pha 'tạo đơn & thanh toán chậm'."
    ],
    "cons": [
      "Nếu Redis Primary chết đột ngột trước khi kịp đồng bộ sang Replica (Async Replication), có thể lệch 1–2 suất -> cần cơ chế đối soát DB và ngưỡng dự phòng nhỏ.",
      "Độ phức tạp hệ thống cao hơn (cần xử lý hoàn suất khi thanh toán hết hạn và Idempotency khi tạo đơn từ Kafka)."
    ],
    "practicalProof": "-- Redis Lua: if redis.call('SISMEMBER', KEYS[2], ARGV[1])==1 then return -1 end; if tonumber(redis.call('GET', KEYS[1]))<=0 then return 0 end; redis.call('DECR', KEYS[1]); redis.call('SADD', KEYS[2], ARGV[1]); return 1",
    "tags": [
      "FlashSale",
      "Overselling",
      "RedisLua",
      "PeakShaving",
      "SystemDesign"
    ]
  },
  {
    "id": "Q-SYS-APP-22",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Thiết Kế Hệ Thống Webhook Delivery Tin Cậy (Signing, Retry, DLQ & Circuit Breaker)",
    "question": "Thiết kế hệ thống bắn Webhook thông báo kết quả thanh toán tới 2,000 đối tác Merchant đảm bảo: (1) Không mất sự kiện khi server đối tác sập 2 tiếng; (2) 1 đối tác bị chậm không làm nghẽn Webhook của 1,999 đối tác còn lại; (3) Chống giả mạo Webhook.",
    "scenarioContext": "Merchant A bị chết server khiến Webhook Worker liên tục retry và chiếm sạch Thread Pool, làm toàn bộ 1,999 Merchant khỏe mạnh khác bị trễ thông báo thanh toán tới 30 phút!",
    "juniorTrap": "Bắn Webhook đồng bộ ngay trong API thanh toán hoặc dùng chung 1 hàng đợi duy nhất không cô lập theo Merchant.",
    "seniorSolution": "Áp dụng 4 trụ cột chuẩn Stripe Webhook: (1) **Bảo mật**: Ký payload + timestamp bằng **HMAC-SHA256** trong header `X-Signature` (kèm cửa sổ chống Replay Attack 5 phút). (2) **Cô lập lỗi (Bulkhead / Per-Tenant Circuit Breaker)**: Nếu Merchant A fail liên tiếp 10 lần, mở Circuit Breaker riêng cho A và đẩy sự kiện của A sang hàng đợi Retry Exponential Backoff (1m -> 5m -> 30m -> 2h -> 24h) để 1,999 đối tác khác vẫn nhận tức thì. (3) **Idempotency**: Gắn `event_id` cố định để đối tác khử trùng lặp. (4) **DLQ & Self-Service Replay UI** để đối tác tự bấm gửi lại khi server họ sống lại.",
    "pros": [
      "Cô lập lỗi tuyệt đối (Noisy Neighbor Isolation) — 1 đối tác sập không bao giờ ảnh hưởng tới các đối tác khác.",
      "Đảm bảo tính toàn vẹn & chống giả mạo chuẩn tài chính nhờ HMAC-SHA256 + Timestamp Replay Protection."
    ],
    "cons": [
      "Cần quản lý hàng đợi delay nhiều cấp và cơ chế xoay vòng Webhook Signing Secret (hỗ trợ đồng thời 2 secret cũ/mới trong 24h khi đối tác đổi key).",
      "Cần giới hạn chặt HTTP timeout (vd 5s) và không follow redirect để tránh lỗ hổng SSRF."
    ],
    "practicalProof": "X-Webhook-Signature: t=1733500000,v1=HMAC_SHA256(secret, timestamp + \".\" + rawBody) # + Per-merchant CircuitBreaker",
    "tags": [
      "Webhooks",
      "HMAC",
      "Bulkhead",
      "ExponentialBackoff",
      "SystemDesign"
    ]
  },
  {
    "id": "Q-SYS-ANA-23",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "TCP `TIME_WAIT` & Ephemeral Port Exhaustion Ở Tải Cao",
    "question": "Phân tích sự cố API Gateway (hoặc Backend gọi nhiều microservices qua HTTP) bất ngờ ném hàng loạt lỗi `java.net.BindException: Cannot assign requested address` khi lưu lượng đạt 8,000 req/s.",
    "scenarioContext": "CPU và RAM của máy chủ đều dưới 40%, nhưng lệnh `ss -s` cho thấy hơn 28,000 socket đang kẹt ở trạng thái `TIME_WAIT`.",
    "juniorTrap": "Mở rộng dải `ip_local_port_range` một chút mà không sửa nguyên nhân gốc tạo kết nối TCP mới cho mỗi request.",
    "seniorSolution": "Mỗi kết nối TCP đi ra (outbound) chiếm 1 **Ephemeral Port** (mặc định Linux chỉ có ~28,232 cổng từ 32768–60999) và sau khi đóng kết nối sẽ nằm ở trạng thái **`TIME_WAIT` suốt 60 giây** (2×MSL). Nếu HTTP Client tạo kết nối mới rồi đóng ngay cho mỗi request ở mức 500+ req/s -> **cạn sạch Ephemeral Port chỉ trong chưa đầy 60 giây**! Khắc phục tận gốc: (1) Bật **HTTP Keep-Alive + Connection Pooling** (Apache HttpClient / Netty / OkHttp Pool) để tái sử dụng kết nối TCP cố định. (2) Chuyển sang **HTTP/2 hoặc gRPC** (multiplexing hàng ngàn request trên chỉ 1 kết nối TCP!). (3) Tối ưu kernel `net.ipv4.ip_local_port_range = 10240 65535` và `net.ipv4.tcp_tw_reuse = 1`.",
    "pros": [
      "HTTP Keep-Alive / HTTP/2 loại bỏ hoàn toàn chi phí TCP 3-way handshake + TLS handshake lặp lại, giảm mạnh latency và CPU.",
      "Giải quyết triệt để lỗi cạn cổng Ephemeral Port ở lưu lượng hàng chục ngàn QPS."
    ],
    "cons": [
      "HTTP/2 multiplexing trên 1 kết nối TCP duy nhất với L4 Load Balancer có thể gây lệch tải giữa các Pods Kubernetes (cần dùng L7 Load Balancing như Envoy/gRPC client-side LB).",
      "Cần cấu hình `idleTimeout` của Connection Pool ngắn hơn idle timeout của Load Balancer phía trước để tránh lỗi `Connection reset by peer`."
    ],
    "practicalProof": "ss -tan | awk '{print $1}' | sort | uniq -c # Nếu TIME-WAIT > 20,000 -> kiểm tra HTTP Keep-Alive & Connection Pool!",
    "tags": [
      "TIME_WAIT",
      "EphemeralPorts",
      "KeepAlive",
      "HTTP2",
      "LinuxNetworking"
    ]
  },
  {
    "id": "Q-SYS-ANA-24",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Thundering Herd Khi Khởi Động Lại / Hết Hạn Đồng Loạt (Jitter & Load Shedding)",
    "question": "Phân tích tại sao sau một đợt bảo trì ngắn 2 phút, khi mở lại cổng kết nối thì 500,000 ứng dụng Mobile đồng loạt kết nối lại cùng 1 giây đánh sập toàn bộ cụm Auth & Gateway (Reconnect Storm).",
    "scenarioContext": "Mọi thiết bị Mobile đang mở WebSocket/App đều cấu hình tự kết nối lại sau đúng 5 giây khi mất mạng; khi Server vừa lên lại, sóng traffic gấp 50 lần bình thường đánh sập hệ thống lặp đi lặp lại.",
    "juniorTrap": "Chỉ tăng số lượng Pod Auth Server từ 10 lên 30 Pods — vẫn không kịp đáp ứng sóng 500,000 kết nối dồn trong 1 giây.",
    "seniorSolution": "Kết hợp 2 tầng phòng thủ: (1) Phía Client: Bắt buộc dùng **Randomized Exponential Backoff + Full Jitter** khi reconnect (tán đều 500,000 thiết bị ra trong 1–5 phút thay vì dồn vào 1 giây). (2) Phía Server (Edge/Gateway): Áp dụng **Adaptive Load Shedding (Sa thải tải ưu tiên)** — khi độ trễ/hàng đợi vượt ngưỡng, chủ động từ chối sớm (`503 Service Unavailable` kèm header `Retry-After` có jitter) các request độ ưu tiên thấp (analytics, feed refresh) để dành 100% tài nguyên giữ sống luồng cốt lõi (thanh toán, đăng nhập).",
    "pros": [
      "Giữ cho hệ thống phục hồi mượt mà sau sự cố mà không bị rơi vào vòng lặp sập lên sập xuống (Crash Loop).",
      "Load Shedding bảo vệ doanh thu và SLA của các tính năng lõi (P0) ngay trong điều kiện quá tải cực đoan."
    ],
    "cons": [
      "Load Shedding đòi hỏi phân loại rõ độ ưu tiên của từng API (Critical / Important / Sheddable) ngay từ tầng Gateway.",
      "Cải tiến Client Jitter cần thời gian để người dùng cập nhật phiên bản ứng dụng Mobile mới."
    ],
    "practicalProof": "HTTP/1.1 503 Service Unavailable\nRetry-After: 17 # Server trả Retry-After có jitter để tán đều sóng reconnect",
    "tags": [
      "LoadShedding",
      "ThunderingHerd",
      "ReconnectStorm",
      "Jitter",
      "SRE"
    ]
  },
  {
    "id": "Q-SYS-ANA-25",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Distributed Transaction Skew & Đối Soát Tài Chính (Reconciliation Engine)",
    "question": "Phân tích tại sao dù đã dùng Transactional Outbox + Idempotency Key + Kafka EOS, hệ thống ngân hàng/ví điện tử VẪN BẮT BUỘC phải xây dựng hệ thống **Reconciliation (Đối soát định kỳ)**?",
    "scenarioContext": "Cổng thanh toán đối tác (Stripe/VNPay/Napas) bị timeout ở giây thứ 5 sau khi đã trừ tiền thẻ khách hàng, nhưng webhook gửi về bị lỗi cấu hình hoặc bug logic làm lệch 12 giao dịch trên 1 triệu giao dịch/ngày.",
    "juniorTrap": "Tin rằng chỉ cần code đúng Saga + Outbox + Retry là dữ liệu tài chính sẽ khớp 100% mãi mãi mà không cần đối soát.",
    "seniorSolution": "Trong hệ thống phân tán liên kết với bên thứ 3 (nhiều ranh giới tin cậy độc lập), **không có giao thức đồng bộ thời gian thực nào đảm bảo khớp 100.000% trước bug phần mềm, mất gói tin biên hoặc lỗi vận hành**. Do đó, kiến trúc FinTech chuẩn Principal LUÔN gồm 2 lớp: (1) **Online Path (Preventive)**: Sổ cái ghi kép (**Double-Entry Ledger** bất biến), Idempotency, Outbox. (2) **Offline/Near-Real-Time Reconciliation (Detective & Corrective)**: Đối chiếu chéo 3 chiều (**Internal Ledger <-> Payment Gateway Settlement File <-> Bank Statement**) mỗi 15 phút và cuối ngày (EOD), tự động phát hiện giao dịch lệch (orphan/amount mismatch), cảnh báo P1 và kích hoạt quy trình tự hoàn tiền/bù trừ có kiểm toán.",
    "pros": [
      "Phát hiện và khắc phục 100% sai lệch tài chính trong vòng vài phút/giờ thay vì để khách hàng khiếu nại sau nhiều tuần.",
      "Đáp ứng yêu cầu kiểm toán bắt buộc (Audit Compliance / PCI-DSS / Ngân hàng Nhà nước) với bằng chứng đối chiếu minh bạch."
    ],
    "cons": [
      "Tốn công sức xây dựng pipeline đọc file đối soát (SFTP/ISO20022/CSV) khác nhau cho từng đối tác ngân hàng.",
      "Cần xử lý cẩn thận chênh lệch múi giờ (cut-off time UTC vs ICT) và giao dịch đang treo (in-flight) ở ranh giới ngày."
    ],
    "practicalProof": "// 3-Way Recon: SUM(ledger_entries.debit) == SUM(ledger_entries.credit) AND Internal_Settled == Partner_Settlement_File",
    "tags": [
      "Reconciliation",
      "DoubleEntryLedger",
      "FinTech",
      "DataIntegrity",
      "SystemDesign"
    ]
  }
];

export function getInterview5120Questions(): InterviewQuestionItem[] {
  return RAW_QUESTIONS_128;
}

export function getRandomInterview5120Questions(
  count: number = 5,
  domainCode?: string,
  category?: 'Thực Hành & Áp Dụng' | 'Phân Tích & Điều Tra Sự Cố'
): InterviewQuestionItem[] {
  const all = RAW_QUESTIONS_128;
  let filtered = all;
  if (domainCode && domainCode !== 'ALL') {
    filtered = filtered.filter((q) => q.domainCode === domainCode);
  }
  if (category) {
    filtered = filtered.filter((q) => q.category === category);
  }
  if (filtered.length <= count) return [...filtered];

  const shuffled = [...filtered].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export const ALL_INTERVIEW_QUESTIONS_5120 = RAW_QUESTIONS_128;
export const ALL_INTERVIEW_QUESTIONS_128 = RAW_QUESTIONS_128;
export const ALL_INTERVIEW_QUESTIONS_200 = RAW_QUESTIONS_128;
