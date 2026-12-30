/**
 * 280 Senior Interview Questions Bank (Curated High-Impact Edition)
 * Distributed across 8 Core Engineering Domains (35 Qs each)
 * Exactly 140 Thực Hành & Áp Dụng + 140 Phân Tích & Điều Tra Sự Cố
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
    applyingCount: 18,
analyzingCount: 17,
totalCount: 35
  },
  {
    domain: 'Spring Boot Ecosystem',
    shortCode: 'SPRING',
    icon: '🍃',
    accentColor: '#34d399',
    description: 'IoC Container, @Transactional Proxy, Spring Security 6 JWT, JPA N+1, Resilience4j & Outbox',
    applyingCount: 18,
analyzingCount: 17,
totalCount: 35
  },
  {
    domain: 'Git & Repository Engineering',
    shortCode: 'GIT',
    icon: '🌿',
    accentColor: '#f97316',
    description: 'Interactive Rebase, Merge Conflicts, Cherry-Pick, Bisect Debugging, Git LFS & Reflog Recovery',
    applyingCount: 18,
analyzingCount: 17,
totalCount: 35
  },
  {
    domain: 'Docker & Containerization',
    shortCode: 'DOCKER',
    icon: '🐳',
    accentColor: '#0ea5e9',
    description: 'Multi-stage Dockerfiles, cgroups v2 Memory Limits, Non-root Hardening, Zombie PID 1 & Layer Caching',
    applyingCount: 18,
analyzingCount: 17,
totalCount: 35
  },
  {
    domain: 'SQL & Database Performance',
    shortCode: 'SQL',
    icon: '🗄️',
    accentColor: '#fbbf24',
    description: 'B-Tree Leftmost Prefix, EXPLAIN ANALYZE, ACID Isolation Levels, Deadlocks & HikariCP Pool Sizing',
    applyingCount: 17,
analyzingCount: 18,
totalCount: 35
  },
  {
    domain: 'Redis & Caching Architecture',
    shortCode: 'REDIS',
    icon: '⚡',
    accentColor: '#ec4899',
    description: 'Distributed Redlock, Cache Stampede (XFetch), Eviction Policies, Lua Scripting & Sliding Window Rate Limiting',
    applyingCount: 17,
analyzingCount: 18,
totalCount: 35
  },
  {
    domain: 'Apache Kafka & Event Streaming',
    shortCode: 'KAFKA',
    icon: '📬',
    accentColor: '#a78bfa',
    description: 'Partition Rebalance Storms, Idempotent Producers, Zero-Copy Sendfile, Dead Letter Queues & EOS',
    applyingCount: 17,
analyzingCount: 18,
totalCount: 35
  },
  {
    domain: 'System Design & Troubleshooting',
    shortCode: 'SYS',
    icon: '🛠️',
    accentColor: '#f43f5e',
    description: 'High CPU 100% Thread Tracing, OOM Heap Dump Analysis, TCP TIME_WAIT Exhaustion, Distributed Sagas',
    applyingCount: 17,
analyzingCount: 18,
totalCount: 35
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
    "seniorSolution": "Bản ghi Outbox bị phát hành lặp hàng chục lần thường xảy ra khi: (1) Relay Worker dùng `SELECT * FROM outbox WHERE status = 'NEW'` mà KHÔNG dùng **`FOR UPDATE SKIP LOCKED`**, khiến nhiều Pod đồng thời bốc trùng 1 bản ghi; (2) Relay gửi Kafka xong nhưng crash trước lúc `UPDATE status = 'SENT'` (At-Least-Once delivery); hoặc (3) Debezium CDC snapshot lại toàn bộ bảng Outbox khi replication slot bị reset. Giải pháp gốc: dùng **Debezium Outbox Event Router SMT** (hoặc `FOR UPDATE SKIP LOCKED` với batch nhỏ), đẩy `event_id` vào Kafka header và ép Consumer kiểm tra Idempotency Table / `ON CONFLICT DO NOTHING`.",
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
    "seniorSolution": "Spring WebFlux chạy trên **Netty Event Loop** với số luồng rất ít (mặc định bằng số CPU cores, ví dụ 4–8 threads) để phục vụ hàng chục nghìn kết nối non-blocking. Chỉ cần **MỘT lời gọi blocking I/O** nằm trên Event Loop thread — như JPA/JDBC (`JdbcTemplate`, Hibernate), `RestTemplate`, `Thread.sleep()`, hay đồng bộ file nặng — toàn bộ 8 thread sẽ bị khóa cứng chờ đợi nối đuôi nhau, làm server đứng hình (Server Hang) ngay ở vài nghìn requests! Điều tra ngay bằng **BlockHound** (`BlockHound.install()`) trong CI/Staging để bắt chính xác stack trace lệnh blocking, và cô lập các thư viện blocking sang `.subscribeOn(Schedulers.boundedElastic())` hoặc chuyển hẳn sang R2DBC / WebClient / Virtual Threads.",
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
    "seniorSolution": "Thông báo `Connection leak detection triggered` chứng tỏ một luồng ứng dụng đã mượn kết nối từ **HikariCP** nhưng giữ quá ngưỡng `leakDetectionThreshold` (ví dụ > 5s) mà chưa đóng trả về Pool. Nguyên nhân phổ biến: (1) Gọi HTTP API bên thứ 3 chậm (20–30 giây) **ngay bên trong hàm `@Transactional`**, ghim chặt DB connection suốt thời gian chờ mạng; (2) Mở `Connection`/`EntityManager` thủ công bằng `DataSource.getConnection()` mà quên bọc `try-with-resources`; (3) Chạy câu query bị khóa dòng / `Seq Scan` hàng phút. HikariCP đã in kèm đầy đủ Stack Trace tại thời điểm *mượn* connection trong log — hãy tách lời gọi HTTP ra ngoài ranh giới `@Transactional` (dùng `TransactionTemplate`) và xử lý triệt để rò rỉ tài nguyên.",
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
    "seniorSolution": "Ngữ cảnh Tracing (`traceId`, `spanId`) của Micrometer Tracing / OpenTelemetry được lưu theo từng luồng qua `ThreadLocal` (hoặc SLF4J MDC). Khi phương thức gọi qua `@Async` hoặc `CompletableFuture.supplyAsync()`, tác vụ chuyển sang một worker thread khác hoàn toàn trong ThreadPool nên mất `ThreadLocal` gốc — khiến hệ thống logging/tracing tưởng đó là một request mới tinh và sinh ra `traceId` mới! Khắc phục chuẩn trong Spring Boot 3: sử dụng **`ContextPropagatingTaskDecorator`** (hoặc `TaskDecorator` bọc `ContextSnapshotFactory.captureAll().wrap(runnable)`) trên mọi `ThreadPoolTaskExecutor`, đồng thời truyền `ContextExecutorService.wrap(executor)` cho `CompletableFuture` để đảm bảo ngữ cảnh traceId nối liền mạch và tự dọn dẹp sạch trong `finally`.",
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
    "seniorSolution": "Một **Merge Commit** khác với commit thường ở chỗ nó có **từ 2 cha (parents) trở lên**: Parent #1 (`-m 1`) là nhánh đích bạn đứng khi chạy merge (thường là `main`), còn Parent #2 (`-m 2`) là nhánh feature được ghép vào. Lệnh `git revert <merge-sha>` không tự đoán bạn muốn quay về trạng thái trước của nhánh nào nên báo lỗi `no -m option was given`. Giải pháp: chạy **`git revert -m 1 <merge-sha>`** để tạo một commit mới đảo ngược hoàn toàn các thay đổi do nhánh feature mang vào, giữ nguyên lịch sử an toàn trên nhánh chia sẻ `main`. Lưu ý cực kỳ quan trọng: nếu sau này sửa bug và muốn merge lại nhánh feature đó vào `main`, Git sẽ thấy các commit cũ đã nằm trong lịch sử nên bỏ qua — bạn phải revert chính commit revert vừa tạo trước khi merge lại!",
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
    "seniorSolution": "Theo thiết kế an toàn dữ liệu của Git, lệnh **`git stash pop`** thực hiện 2 bước tuần tự: đầu tiên là `git stash apply`, sau đó NẾU VÀ CHỈ NẾU apply thành công sạch sẽ thì mới chạy `git stash drop`. Khi `git stash pop` gặp xung đột (conflict), Git **CHỦ ĐỘNG DỪNG BƯỚC `drop` -> Stash của bạn VẪN CÒN NGUYÊN trong danh sách `git stash list`** (nhưng không tự xóa!). Nếu giải quyết xong conflict trên working tree, bạn phải tự dọn bằng `git stash drop stash@{0}` để tránh rác stash về sau; hoặc sạch hơn nữa nếu conflict quá rối, hãy chạy `git reset --hard` rồi dùng **`git stash branch <ten-nhanh-moi> stash@{0}`** để áp stash nguyên vẹn lên nhánh tách từ đúng commit gốc rồi merge/rebase an toàn.",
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
    "seniorSolution": "Thông báo `fatal: bad object` / `corrupt loose object` khi chạy `git gc` báo hiệu **hỏng dữ liệu vật lý ở tầng object store (`.git/objects`)** — thường do mất điện đột ngột khi ghi đĩa, lỗi SSD bad sector, hoặc công cụ sync cloud (OneDrive/Dropbox/iCloud) ghi đè một phần thư mục `.git` làm sai lệch checksum SHA-1/SHA-256! Quy trình phục hồi chuẩn: (1) Backup ngay toàn bộ thư mục `.git` lỗi; (2) Chạy **`git fsck --full`** để liệt kê toàn bộ hash object bị hỏng/thiếu; (3) Nếu object đó đã từng đẩy lên remote (hoặc nằm ở máy đồng đội), thay thế file hỏng từ bản sao sạch hoặc clone mới từ remote rồi chép lại các patch chưa push (`git format-patch` / file working tree).",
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
    "seniorSolution": "Trong Git, hai trường `user.name` và `user.email` của mỗi commit hoàn toàn có thể bị giả mạo bằng một cờ `--author=\"Linus Torvalds <...>\"` mà không cần bất kỳ xác thực danh tính nào! Với một repository quan trọng hoặc mã nguồn mở, chấp nhận commit không có chữ ký mật mã học (**Unverified Commits**) mở ra lỗ hổng **Supply Chain Attack**: kẻ xấu (hoặc tài khoản CI bị lộ token) có thể giả mạo tên Maintainer uy tín để chèn backdoor vào mã nguồn và đánh lừa người review. Giải pháp chuẩn SLSA: bắt buộc bật **GPG hoặc SSH Commit Signing (`git commit -S` / `gpg.format=ssh`)**, kết hợp bật luật Branch Protection **`Require signed commits`** trên GitHub/GitLab để server từ chối mọi commit giả mạo danh tính không xác minh được chữ ký.",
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
    "seniorSolution": "Khi dùng **Bind Mount** (`-v /host/data:/app/data`), Linux Kernel kiểm tra quyền truy cập tệp dựa trên **numeric UID/GID** chứ KHÔNG dựa theo tên user! Nếu tiến trình trong container chạy dưới non-root UID `10001` nhưng thư mục `/host/data` trên máy chủ lại thuộc quyền sở hữu của `root` (`UID 0`) hoặc UID `1000` với quyền `755` (`rwxr-xr-x`), mọi thao tác ghi của container đều bị Kernel từ chối thẳng với `Permission Denied`! Khắc phục chuẩn Production: (1) Đồng bộ UID/GID giữa user tạo trong Dockerfile với chủ sở hữu thư mục host hoặc chạy `docker run --user $(id -u):$(id -g)`; (2) Trên Kubernetes, khai báo **`securityContext.fsGroup`** để Kubelet tự động gán quyền sở hữu nhóm đọc/ghi cho Volume được mount; (3) Ưu tiên **Named Volume** thay cho Bind Mount khi không cần truy cập file trực tiếp từ host.",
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
    "question": "Áp dụng EXPLAIN (ANALYZE, BUFFERS) trong PostgreSQL để chẩn đoán và tái cấu trúc câu truy vấn chậm nhằm giảm mạnh I/O Shared Hit/Read Buffers.",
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
  },
  {
    "id": "Q-JAVA-APP-26",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Virtual Threads + Semaphore Concurrency Limiting Chống Bão Downstream",
    "question": "Ứng dụng Java 21 bật Virtual Threads xử lý 20,000 request/giây. Khi gọi sang một Payment Gateway cũ chỉ chịu được tối đa 50 kết nối đồng thời, làm sao giới hạn độ đồng thời (concurrency) chuẩn xác mà KHÔNG dùng FixedThreadPool?",
    "scenarioContext": "Dịch vụ thanh toán chuyển sang `Executors.newVirtualThreadPerTaskExecutor()`. Sau khi go-live, Virtual Threads mở hàng nghìn socket đồng thời khiến DB và Payment Gateway sập dây chuyền.",
    "juniorTrap": "Nhét thêm `Executors.newFixedThreadPool(50)` để bọc Virtual Threads — đi ngược hoàn toàn thiết kế Virtual Threads (Java khuyến cáo KHÔNG bao giờ pool Virtual Threads).",
    "seniorSolution": "Giữ nguyên Virtual Threads cho khả năng mở rộng luồng rẻ và điều phối giới hạn truy cập tài nguyên bằng **`java.util.concurrent.Semaphore(50)`** (hoặc Resilience4j Bulkhead). Trước khi gọi Gateway, mỗi Virtual Thread gọi `semaphore.acquire()` — khi bị chặn, Virtual Thread tự unmount khỏi Carrier Thread (zero OS thread bị giữ), bảo vệ Gateway tối đa 50 request đồng thời mà không cần thread pool cồng kềnh.",
    "pros": [
      "Bảo vệ tuyệt đối tài nguyên downstream có giới hạn kết nối (DB pool, đối tác ngân hàng) mà không lãng phí OS Platform Threads.",
      "Giải phóng Carrier Thread ngay lập tức trong lúc Virtual Thread chờ permit trên Semaphore."
    ],
    "cons": [
      "Quên `semaphore.release()` trong khối `finally` khi xảy ra exception sẽ làm rò rỉ permit và treo toàn bộ traffic vĩnh viễn.",
      "Cần kết hợp `tryAcquire(timeout)` để fail-fast trả về 503/429 khi hàng đợi chờ permit vượt SLA."
    ],
    "practicalProof": "private final Semaphore gatewayLimiter = new Semaphore(50);\ngatewayLimiter.acquire();\ntry {\n  return paymentClient.charge(req);\n} finally {\n  gatewayLimiter.release();\n}",
    "tags": [
      "Java21",
      "VirtualThreads",
      "Semaphore",
      "Concurrency",
      "Bulkhead"
    ]
  },
  {
    "id": "Q-JAVA-APP-27",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Sealed Interfaces + Switch Pattern Matching Cho State Machine An Toàn Compile-Time",
    "question": "Thiết kế mô hình kết quả thanh toán (Paid, PendingVerification, Declined, Refunded) sao cho nếu lập trình viên mới thêm 1 trạng thái mới trong tương lai mà quên xử lý ở tầng Webhook/Accounting, trình biên dịch Java 21 lập tức báo lỗi compile?",
    "scenarioContext": "Trong hệ thống ví điện tử, việc dùng `if/else instanceof` rời rạc hoặc `enum` thiếu dữ liệu đính kèm khiến một trạng thái giao dịch mới bị rơi vào nhánh `default` và ghi sai sổ cái.",
    "juniorTrap": "Dùng `interface PaymentOutcome` mở kết hợp `if (res instanceof Paid) ... else { return null; }` làm nuốt mất trạng thái mới lúc runtime.",
    "seniorSolution": "Áp dụng **Algebraic Data Types (ADT)** trong Java 21 bằng **`sealed interface PaymentOutcome permits Paid, PendingVerification, Declined, Refunded`** kết hợp các `record` mang dữ liệu riêng cho từng trạng thái. Ở các điểm rẽ nhánh, dùng **Switch Expression Pattern Matching** (`switch (outcome)`) KHÔNG viết nhánh `default` — trình biên dịch bắt buộc kiểm tra tính đầy đủ (exhaustiveness check) mọi biến thể.",
    "pros": [
      "Biến lỗi thiếu xử lý nghiệp vụ ở runtime thành lỗi biên dịch tức thì (compile-time safety) trên toàn codebase.",
      "Mỗi nhánh `record` chỉ chứa đúng trường dữ liệu hợp lệ cho trạng thái đó (giảm lỗi null field chéo)."
    ],
    "cons": [
      "Mọi lớp `permits` phải nằm cùng package hoặc cùng module với `sealed interface`, hạn chế mở rộng bởi plugin bên ngoài.",
      "Jackson/JPA cũ cần cấu hình `@JsonTypeInfo` hoặc mapper tường minh khi serialize đa hình."
    ],
    "practicalProof": "sealed interface PaymentOutcome permits Paid, Declined, Pending {}\nrecord Paid(String txId, long amount) implements PaymentOutcome {}\nString msg = switch (outcome) {\n  case Paid(var tx, var amt) -> \"OK:\" + tx;\n  case Declined d -> \"FAIL\";\n  case Pending p -> \"WAIT\";\n};",
    "tags": [
      "Java21",
      "SealedClasses",
      "PatternMatching",
      "Records",
      "DomainModeling"
    ]
  },
  {
    "id": "Q-JAVA-APP-28",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Phaser Cho Multi-Phase ETL Pipeline Với Số Worker Thay Đổi Động",
    "question": "Xây dựng pipeline đồng bộ dữ liệu 3 giai đoạn (Extract -> Validate -> Load) trong đó ở giai đoạn Validate có một số worker phát hiện thêm sub-task cần đăng ký động tham gia chung hàng rào đồng bộ với các worker khác?",
    "scenarioContext": "Batch ETL ban đầu khởi tạo 4 luồng Extract, nhưng khi bung nén các file zip lớn cần tạo thêm luồng xử lý động trước khi tất cả đồng loạt bước sang pha Load vào Database.",
    "juniorTrap": "Dùng `CountDownLatch` (chỉ dùng 1 lần, không đổi số parties) hoặc `CyclicBarrier` (cố định số luồng khi khởi tạo, không cho phép worker đăng ký thêm giữa chừng).",
    "seniorSolution": "Áp dụng **`java.util.concurrent.Phaser`**: hỗ trợ nhiều pha nối tiếp và cho phép điều chỉnh động số lượng `registeredParties` tại runtime qua `phaser.register()` (khi spawn sub-task) và `phaser.arriveAndDeregister()` (khi nhánh phụ hoàn tất sớm). Override `onAdvance(int phase, int registeredParties)` để chèn hook kiểm tra/log chuyển giao giữa mỗi pha.",
    "pros": [
      "Linh hoạt hơn hẳn `CountDownLatch` và `CyclicBarrier` khi số lượng tác vụ song song thay đổi động qua từng pha.",
      "Hỗ trợ cơ chế phân cấp cây (`new Phaser(parentPhaser)`) để tránh tranh chấp CAS nếu có hàng nghìn luồng đăng ký."
    ],
    "cons": [
      "API phức tạp hơn; quên gọi `arriveAndDeregister()` ở nhánh exception sẽ làm các luồng khác treo vĩnh viễn tại điểm đồng bộ.",
      "Chi phí đồng bộ hóa cao hơn `CompletableFuture` cho luồng DAG bất đồng bộ thông thường."
    ],
    "practicalProof": "Phaser phaser = new Phaser(1); // register main\nfor (var t : tasks) { phaser.register(); executor.submit(() -> { try { t.run(); } finally { phaser.arriveAndDeregister(); } }); }\nphaser.arriveAndAwaitAdvance();",
    "tags": [
      "JavaConcurrency",
      "Phaser",
      "ETL",
      "Barriers",
      "Multithreading"
    ]
  },
  {
    "id": "Q-JAVA-APP-29",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Thay Thế Unbounded ConcurrentHashMap Bằng Caffeine Bounded Cache + Stampede Protection",
    "question": "Dịch vụ lưu cache cấu hình sản phẩm bằng `static final ConcurrentHashMap<String, Product> cache = new ConcurrentHashMap<>()`. Sau 2 tuần chạy, Heap tăng đều tới OOM. Áp dụng giải pháp chuẩn Production thay thế như thế nào?",
    "scenarioContext": "Catalog có 15 triệu SKU nhưng tại một thời điểm chỉ ~50,000 SKU thực sự nóng. Do dùng `ConcurrentHashMap` không có eviction/TTL, mọi truy vấn đều ghim vĩnh viễn object trong Old Gen.",
    "juniorTrap": "Dùng `Collections.synchronizedMap(new LinkedHashMap<>(..., true))` để làm LRU cache — gây tranh chấp khóa toàn cục (global lock) trên mỗi thao tác đọc!",
    "seniorSolution": "Thay thế bằng **Caffeine Cache** (`Caffeine.newBuilder()`) với giới hạn dung lượng cứng `.maximumSize(50_000)` (hoặc `.maximumWeight()`), thời hạn `.expireAfterWrite(Duration.ofMinutes(15))` và `.refreshAfterWrite(...)`. Caffeine sử dụng thuật toán **W-TinyLFU** (tỷ lệ cache hit cao hơn LRU thuần) kết hợp Ring Buffer bất đồng bộ giúp thao tác đọc hầu như lock-free và `cache.get(key, loader)` tự động chống thundering herd (single-flight per key).",
    "pros": [
      "Giới hạn RAM Heap có thể dự đoán tuyệt đối nhờ `maximumSize`/`maximumWeight`, triệt tiêu OOM từ cache.",
      "W-TinyLFU đạt tỷ lệ hit vượt trội LRU trong thực tế và `get(key, fn)` ngăn tải lặp xuống DB cho cùng key."
    ],
    "cons": [
      "Là Local L1 Cache trên từng Pod — dữ liệu có thể lệch tạm thời giữa các Pod trong khoảng TTL nếu không gắn Pub/Sub invalidation.",
      "Cấu hình `refreshAfterWrite` chạy nạp lại bất đồng bộ trên executor mặc định nếu không chỉ định pool riêng."
    ],
    "practicalProof": "LoadingCache<String, Product> cache = Caffeine.newBuilder()\n  .maximumSize(50_000)\n  .expireAfterWrite(Duration.ofMinutes(15))\n  .recordStats()\n  .build(key -> productRepo.findById(key));",
    "tags": [
      "Caffeine",
      "Caching",
      "OOMPrevention",
      "TinyLFU",
      "JavaPerformance"
    ]
  },
  {
    "id": "Q-JAVA-APP-30",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "VarHandle CAS & AtomicStampedReference Ngăn Chặn Lỗi ABA Trong Cấu Trúc Lock-Free",
    "question": "Khi tự cài đặt cấu trúc hàng đợi/ngăn xếp Lock-Free (Treiber Stack) bằng CAS (`compareAndSet`), làm sao áp dụng cơ chế chống lại lỗi **ABA Problem** khi node `A` bị pop ra, tái sử dụng và đẩy lại vào đỉnh stack?",
    "scenarioContext": "Thread 1 đọc đỉnh stack là `A` (kế tiếp là `B`) rồi bị tạm dừng (preempt). Thread 2 pop `A`, pop `B`, rồi đẩy lại đúng reference `A` lên đỉnh. Thread 1 tỉnh dậy gọi `compareAndSet(A, B)` thấy đỉnh vẫn là `A` nên ghi thành công — làm trỏ nhầm vào `B` đã bị xóa!",
    "juniorTrap": "Dùng `AtomicReference<Node>` thuần túy vì nghĩ chỉ cần so sánh tham chiếu (`==`) là đủ an toàn trong mọi thuật toán lock-free.",
    "seniorSolution": "Áp dụng **`AtomicStampedReference<Node>`** (hoặc nhúng 1 `int stamp`/`version` đơn điệu tăng thông qua `VarHandle` trong Java 9+) để thực hiện CAS trên **cặp giá trị `(reference, stamp)`**. Mỗi lần thay đổi con trỏ (kể cả quay lại node cũ `A`), version tăng từ `stamp` lên `stamp + 1`. Khi Thread 1 gọi `compareAndSet(A, B, oldStamp, oldStamp + 1)`, dù con trỏ vẫn là `A` nhưng `stamp` không khớp nên CAS thất bại an toàn.",
    "pros": [
      "Loại bỏ hoàn toàn lỗi ABA trong các thuật toán lock-free tái sử dụng node hoặc so sánh giá trị trạng thái.",
      "`VarHandle` (Java 9+) thao tác trực tiếp trên field thường mà không tốn chi phí bọc thêm object wrapper như `Atomic*`."
    ],
    "cons": [
      "`AtomicStampedReference` cấp phát object `Pair` bên trong mỗi lần cập nhật nên tạo áp lực rác Young Gen ở tần suất cực cao.",
      "Nếu không cần tái sử dụng bộ nhớ thủ công (như Stack bình thường chỉ tạo Node mới nhờ JVM GC), hầu hết bài toán thực tế ít gặp ABA với Node mới."
    ],
    "practicalProof": "AtomicStampedReference<Node> head = new AtomicStampedReference<>(init, 0);\nint[] stampHolder = new int[1];\nNode curr = head.get(stampHolder);\nboolean ok = head.compareAndSet(curr, next, stampHolder[0], stampHolder[0] + 1);",
    "tags": [
      "ABAProblem",
      "LockFree",
      "CAS",
      "VarHandle",
      "JavaConcurrency"
    ]
  },
  {
    "id": "Q-SPRING-APP-26",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Type-Safe `@ConfigurationProperties` Với Java Record & `@Validated` Fail-Fast",
    "question": "Áp dụng cấu hình đọc thông số Payment Gateway (API URL, timeout, retry count, secret key) trong Spring Boot 3 sao cho nếu file YAML Production thiếu hoặc sai định dạng URL/âm số retry, Pod lập tức từ chối khởi động (fail-fast) thay vì nổ `NullPointerException` lúc có khách hàng thanh toán?",
    "scenarioContext": "Trước đây team dùng `@Value(\"${payment.timeout:5000}\")` rải rác 20 chỗ; một lần đổi tên biến YAML ở Prod khiến hệ thống khởi động thành công nhưng sập toàn bộ API checkout lúc nửa đêm.",
    "juniorTrap": "Tiếp tục dùng `@Value` rời rạc hoặc POJO mutable có setter nhưng không gắn `@Validated` và Bean Validation.",
    "seniorSolution": "Áp dụng **Immutable Java Record** kết hợp **`@ConfigurationProperties(prefix = \"app.payment\")` + `@Validated`** (JSR-380). Gắn trực tiếp các ràng buộc `@NotBlank`, `@URL`/`@Pattern`, `@Min(1)`, `@DurationMin` lên các component của Record và kích hoạt qua `@ConfigurationPropertiesScan`. Khi thiếu hoặc sai giá trị, Spring Boot ném `BindValidationException` kèm báo cáo chi tiết ngay pha bootstrap trước khi Kubernetes Readiness Probe chuyển sang Ready.",
    "pros": [
      "Fail-fast 100% lúc khởi động, ngăn chặn Pod lỗi cấu hình lọt vào Load Balancer Production.",
      "Bất biến (immutable via Record), hỗ trợ IDE autocomplete (`spring-boot-configuration-processor`) và dễ unit test không cần reflection."
    ],
    "cons": [
      "Record không thể làm `@RefreshScope` mutable bean khi cần reload động từ Spring Cloud Config (trường hợp đó phải dùng class thường hoặc tái tạo bean).",
      "Cần thêm dependency `spring-boot-starter-validation` để kích hoạt JSR-380."
    ],
    "practicalProof": "@Validated\n@ConfigurationProperties(prefix = \"app.payment\")\npublic record PaymentProperties(\n  @NotBlank String baseUrl,\n  @NotNull @DurationMin(millis = 500) Duration readTimeout,\n  @Min(1) @Max(5) int maxRetries\n) {}",
    "tags": [
      "SpringBoot3",
      "ConfigurationProperties",
      "Validation",
      "FailFast",
      "JavaRecords"
    ]
  },
  {
    "id": "Q-SPRING-APP-27",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Bulk Update An Toàn Với `@Modifying(clearAutomatically = true, flushAutomatically = true)`",
    "question": "Cần đánh dấu hết hạn 500,000 voucher quá hạn trong một nightly job bằng Spring Data JPA mà không tải 500k Entity lên JVM Heap và không bị lỗi đọc dữ liệu cũ từ Persistence Context L1 Cache?",
    "scenarioContext": "Dev gọi `findAllByExpiredBefore(...)` rồi lặp `setStatus(EXPIRED)` và `saveAll()` khiến JVM OutOfMemoryError. Dev khác chuyển sang JPQL `@Query(\"UPDATE ...\")` nhưng các query đọc tiếp theo trong cùng transaction vẫn thấy status cũ là `ACTIVE`!",
    "juniorTrap": "Viết `@Modifying @Query(\"UPDATE Voucher v SET v.status = 'EXPIRED' ...\")` mà quên `clearAutomatically = true` và `flushAutomatically = true`.",
    "seniorSolution": "Sử dụng bulk JPQL/Native update kết hợp **`@Modifying(clearAutomatically = true, flushAutomatically = true)`**: `flushAutomatically = true` đẩy mọi thay đổi đang chờ trong EntityManager xuống DB trước câu UPDATE bulk (tránh mất dữ liệu chưa flush); `clearAutomatically = true` xóa sạch Persistence Context (L1 Cache) sau UPDATE để các lần đọc tiếp theo trong cùng transaction nạp lại trạng thái mới từ DB. Với 500k dòng thực tế trên Prod, phân lô cập nhật theo batch nhỏ (`LIMIT 5000`) qua các transaction ngắn để tránh khóa bảng và Undo/WAL bloat.",
    "pros": [
      "Giảm tiêu thụ RAM JVM từ hàng GB (hydrating 500k Entity) xuống gần bằng 0 với một câu SQL bulk.",
      "Giữ nhất quán tuyệt đối giữa L1 Cache (Persistence Context) và trạng thái thực dưới Database trong cùng transaction."
    ],
    "cons": [
      "`clearAutomatically = true` sẽ detach mọi Entity khác đang được quản lý trong Persistence Context — các thay đổi chưa lưu hoặc lazy getter sau đó cần lưu ý.",
      "Bulk JPQL UPDATE bỏ qua JPA `@Version` optimistic locking và các callback `@PreUpdate` / Hibernate Envers auditing."
    ],
    "practicalProof": "@Modifying(clearAutomatically = true, flushAutomatically = true)\n@Query(\"UPDATE Voucher v SET v.status = 'EXPIRED' WHERE v.expiresAt < :now AND v.status = 'ACTIVE'\")\nint expireBatch(@Param(\"now\") Instant now);",
    "tags": [
      "SpringDataJPA",
      "Hibernate",
      "BulkUpdate",
      "Modifying",
      "L1Cache"
    ]
  },
  {
    "id": "Q-SPRING-APP-28",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Chuẩn Hóa API Error Response Theo RFC 7807/9457 `ProblemDetail` Trong Spring 6",
    "question": "Triển khai hệ thống xử lý ngoại lệ toàn cục (Global Exception Handling) chuẩn hóa cho 15 microservices sao cho mọi lỗi (validation 400, business rule 422, upstream timeout 504) đều trả về JSON theo chuẩn RFC 9457 kèm `traceId` và không bao giờ lộ stack trace nội bộ?",
    "scenarioContext": "Hiện tại mỗi service tự trả JSON lỗi một kiểu (`{error}`, `{message, code}`, hoặc HTML 500 mặc định của Tomcat khi lỗi parsing), khiến Frontend và Mobile app phải viết hàng chục parser riêng.",
    "juniorTrap": "Tự tạo class `ErrorResponse` tùy biến mỗi team một kiểu hoặc in `ex.getMessage()` (có thể chứa câu SQL nhạy cảm) trực tiếp ra response Production.",
    "seniorSolution": "Tận dụng hỗ trợ gốc của Spring Boot 3 / Spring Framework 6: kế thừa `ResponseEntityExceptionHandler` trong `@RestControllerAdvice` (bật `spring.mvc.problemdetails.enabled=true`) và trả về **`org.springframework.http.ProblemDetail`**. Tùy biến `type` (URI mã lỗi), `title`, `status`, `detail` an toàn, và gắn thuộc tính mở rộng (`problemDetail.setProperty(\"traceId\", tracer.currentSpan().context().traceId())` + `errors` map cho `MethodArgumentNotValidException`).",
    "pros": [
      "Tuân thủ chuẩn công nghiệp RFC 9457 (`application/problem+json`), thống nhất giữa Gateway, MVC và WebFlux.",
      "Kế thừa `ResponseEntityExceptionHandler` tự động chuẩn hóa luôn các lỗi Spring lõi (400 malformed JSON, 405 Method Not Allowed, 415 Unsupported Media Type)."
    ],
    "cons": [
      "Thay đổi schema JSON lỗi cũ (nếu client legacy đang phụ thuộc format cũ cần giai đoạn migration hoặc adapter header).",
      "Cần rà soát kỹ để tránh map nhầm `DataAccessException` có thông tin tên bảng/cột DB vào trường `detail`."
    ],
    "practicalProof": "@ExceptionHandler(InsufficientBalanceException.class)\nProblemDetail handleBalance(InsufficientBalanceException ex) {\n  ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, \"Insufficient funds\");\n  pd.setType(URI.create(\"https://errors.example.com/insufficient-balance\"));\n  pd.setProperty(\"traceId\", MDC.get(\"traceId\"));\n  return pd;\n}",
    "tags": [
      "SpringBoot3",
      "ProblemDetail",
      "RFC9457",
      "ExceptionHandling",
      "APIDesign"
    ]
  },
  {
    "id": "Q-SPRING-APP-29",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Read/Write DataSource Routing Với `AbstractRoutingDataSource` & `LazyConnectionDataSourceProxy`",
    "question": "Tách tải đọc/ghi tự động trong Spring Boot: mọi phương thức gắn `@Transactional(readOnly = true)` tự động định tuyến sang **PostgreSQL Read Replica**, còn `@Transactional` (ghi) đi vào **Primary**. Tại sao chỉ cấu hình `AbstractRoutingDataSource` thôi vẫn có thể gửi nhầm query sang Primary?",
    "scenarioContext": "Primary DB đang gánh 85% query SELECT từ màn hình báo cáo. Bạn muốn tận dụng 2 Read Replicas sẵn có bằng cách định tuyến theo cờ `readOnly` của `@Transactional`.",
    "juniorTrap": "Bọc thẳng `RoutingDataSource` mà quên **`LazyConnectionDataSourceProxy`** — Hibernate lấy DB connection ngay lúc bắt đầu Transaction *trước* khi `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` được Spring thiết lập chính xác hoặc ngay cả khi query chưa chạy!",
    "seniorSolution": "Kết hợp 3 mảnh ghép chuẩn xác: (1) Tạo lớp kế thừa `AbstractRoutingDataSource` ghi đè `determineCurrentLookupKey()` dựa vào `TransactionSynchronizationManager.isCurrentTransactionReadOnly()`. (2) Khai báo Bean `@Primary DataSource` bọc `RoutingDataSource` bên trong **`LazyConnectionDataSourceProxy`** để trì hoãn việc mượn connection vật lý từ HikariCP cho tới tận câu SQL đầu tiên (sau khi ngữ cảnh `@Transactional(readOnly=true)` đã sẵn sàng hoàn toàn). (3) Đánh dấu luồng Read-After-Write quan trọng (vừa đổi mật khẩu xong đăng nhập ngay) bằng `@Transactional(readOnly = false)` hoặc ép tuyến Primary.",
    "pros": [
      "Giảm tải đọc trên Primary DB gần như minh bạch ở tầng code nghiệp vụ chỉ qua `@Transactional(readOnly = true)`.",
      "`LazyConnectionDataSourceProxy` còn ngăn việc chiếm dụng connection cho những method có `@Transactional` nhưng thoát sớm (ví dụ: hit Redis cache trước khi gọi DB)."
    ],
    "cons": [
      "Replication Lag ở Read Replica dễ gây lỗi Read-After-Write inconsistency nếu áp dụng máy móc cho luồng vừa ghi vừa đọc.",
      "Cần duy trì 2 HikariCP pool riêng (Primary Pool + Replica Pool), tăng tổng số connection mở tới cụm Postgres."
    ],
    "practicalProof": "@Bean @Primary\nDataSource dataSource(RoutingDataSource routing) {\n  return new LazyConnectionDataSourceProxy(routing); // Delay physical connection fetch until first statement\n}",
    "tags": [
      "SpringTransactions",
      "ReadReplica",
      "AbstractRoutingDataSource",
      "HikariCP",
      "PostgreSQL"
    ]
  },
  {
    "id": "Q-SPRING-APP-30",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Lan Truyền MDC & Trace Context Sang `@Async` ThreadPool Bằng `TaskDecorator`",
    "question": "Làm sao áp dụng cơ chế truyền `traceId`, `tenantId`, và `SecurityContext` từ HTTP Request Thread sang các worker thread chạy `@Async` mà không làm rò rỉ dữ liệu sang request kế tiếp khi thread được tái sử dụng trong Pool?",
    "scenarioContext": "Mỗi khi luồng gửi thông báo/audit chuyển sang `@Async`, log Kibana/Grafana mất sạch `traceId` và thỉnh thoảng log của User A lại hiển thị `tenantId` cũ của User B từ tiếng trước!",
    "juniorTrap": "Dùng `InheritableThreadLocal` — cơ chế này CHỈ copy context lúc tạo mới thread lần đầu, hoàn toàn vô tác dụng (và gây leak) khi dùng `ThreadPoolTaskExecutor` tái sử dụng thread!",
    "seniorSolution": "Triển khai **`org.springframework.core.task.TaskDecorator`** gắn vào `ThreadPoolTaskExecutor.setTaskDecorator(...)` (hoặc bật Micrometer `ContextSnapshotFactory` trong Spring Boot 3): ở lớp bọc bên ngoài (chạy trên caller thread), chụp bản sao `MDC.getCopyOfContextMap()` và Tenant/Security context; bên trong lambda `Runnable` (chạy trên worker thread), nạp context vào `try` và **bắt buộc khôi phục/gọi `MDC.clear()` trong `finally`** trước khi trả thread về pool.",
    "pros": [
      "Bảo toàn 100% đường dây `traceId` / `tenantId` trong log tập trung và phân quyền xuyên suốt tác vụ bất đồng bộ.",
      "Khối `finally` dọn dẹp triệt để ngữ cảnh, loại bỏ hoàn toàn lỗi Cross-Tenant Context Leak trên ThreadPool."
    ],
    "cons": [
      "Nếu tạo `CompletableFuture.supplyAsync(..., customPool)` trực tiếp ngoài `@Async`, vẫn phải truyền cùng executor đã cấu hình `TaskDecorator` (tránh gọi bản default `commonPool()`).",
      "Phát sinh chi phí cấp phát nhẹ một bản sao `Map` MDC cho mỗi tác vụ bất đồng bộ."
    ],
    "practicalProof": "executor.setTaskDecorator(runnable -> {\n  Map<String, String> mdc = MDC.getCopyOfContextMap();\n  return () -> { try { if (mdc != null) MDC.setContextMap(mdc); runnable.run(); } finally { MDC.clear(); } };\n});",
    "tags": [
      "SpringAsync",
      "TaskDecorator",
      "MDC",
      "Observability",
      "ThreadPool"
    ]
  },
  {
    "id": "Q-GIT-APP-26",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "`git rebase --onto` Bứng Chuỗi Commit Sang Nhánh Mới Khi Nhánh Cha Bị Dơ",
    "question": "Bạn vô tình tách nhánh `feature/payment` từ `feature/auth` (chưa merge) thay vì `main`, khiến PR của `feature/payment` dính thêm 15 commit rác của team Auth. Làm sao bứng riêng 3 commit của bạn sang `main` chỉ bằng 1 câu lệnh?",
    "scenarioContext": "Team Auth vừa sửa đổi lớn lịch sử nhánh `feature/auth` hoặc bạn muốn tạo PR sạch chỉ chứa đúng 3 commit thanh toán để merge gấp vào `main`.",
    "juniorTrap": "Tạo nhánh mới rồi `git cherry-pick` thủ công từng hash một (dễ thiếu commit nếu có 10+ commits) hoặc mở PR kèm hàng chục file thừa của nhánh `feature/auth`.",
    "seniorSolution": "Dùng cú pháp 3 tham số của **`git rebase --onto <newbase> <upstream> <branch>`**: `git rebase --onto origin/main feature/auth feature/payment`. Git sẽ lấy chính xác các commit nằm trên `feature/payment` tính từ sau điểm chung với `feature/auth` (`feature/auth..feature/payment`) và ghép nối tiếp thẳng lên ngọn `origin/main`, loại bỏ hoàn toàn 15 commit của `feature/auth`.",
    "pros": [
      "Cấy ghép hàng chục commit sang đúng nhánh gốc trong một thao tác nguyên tử duy nhất, giữ nguyên author/timestamp/message.",
      "Giúp PR sạch sẽ gọn gàng đúng phạm vi thay đổi cần review."
    ],
    "cons": [
      "Thay đổi SHA commit của `feature/payment` — cần đẩy bằng `--force-with-lease` nếu đã từng push nhánh lên remote.",
      "Xác định nhầm mốc `<upstream>` sẽ cắt thiếu hoặc dư commit (nên kiểm tra trước bằng `git log --oneline feature/auth..feature/payment`)."
    ],
    "practicalProof": "git fetch origin\ngit rebase --onto origin/main feature/auth feature/payment",
    "tags": [
      "GitRebase",
      "RebaseOnto",
      "CleanPR",
      "GitWorkflow"
    ]
  },
  {
    "id": "Q-GIT-APP-27",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "`git rerere` Ghi Nhớ Cách Giải Quyết Conflict Khi Rebase/Merge Nhánh Dài",
    "question": "Khi phải lặp đi lặp lại việc giải quyết cùng một merge conflict qua 8 commit liên tiếp trong lúc `git rebase` (hoặc duy trì song song nhánh `release-v2` và `main`), áp dụng tính năng nào của Git để chỉ phải sửa conflict ĐÚNG 1 LẦN duy nhất?",
    "scenarioContext": "Nhánh tính năng có 10 commit sửa file `pom.xml` / `routes.ts`. Khi rebase lên `main`, cứ qua mỗi commit Git lại bắt bạn sửa tay đúng một đoạn conflict y hệt nhau.",
    "juniorTrap": "Nhẫn nhịn sửa tay lại đúng đoạn conflict đó 10 lần liên tiếp (dễ bấm nhầm ở lần thứ 7 gây mất code) hoặc dùng `merge -X ours` mù quáng.",
    "seniorSolution": "Bật tính năng **Reuse Recorded Resolution (`git config --global rerere.enabled true`)**. Ngay lần đầu tiên bạn giải quyết xong xung đột trên một cặp hunk cụ thể, Git lưu dấu vân tay (pre-image & post-image) vào `.git/rr-cache`. Ở 9 commit rebase sau (hoặc khi test merge thử rồi hủy bỏ), hễ gặp đúng cặp conflict đó, Git tự động áp dụng lại bản vá đã ghi nhớ.",
    "pros": [
      "Tiết kiệm hàng giờ sửa conflict lặp lại khi rebase nhánh dài hoặc test merge nhiều lần trên nhánh tích hợp.",
      "Hoạt động an toàn dựa trên mã băm ngữ cảnh xung đột; Git vẫn dừng lại để bạn kiểm tra `git diff` trước khi `git rebase --continue`."
    ],
    "cons": [
      "`rr-cache` chỉ lưu cục bộ trên máy cá nhân (không tự đồng bộ sang máy đồng đội qua push/pull).",
      "Nếu lần đầu bạn giải quyết conflict sai, `rerere` sẽ lặp lại cách giải quyết sai đó ở các lần sau cho đến khi chạy `git rerere forget <file>`."
    ],
    "practicalProof": "git config --global rerere.enabled true\n# Nếu lỡ resolve sai một file cần xóa cache học lại:\ngit rerere forget path/to/file.java",
    "tags": [
      "GitRerere",
      "MergeConflict",
      "Rebase",
      "DeveloperProductivity"
    ]
  },
  {
    "id": "Q-GIT-APP-28",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Chuyển Giao Repository & Lịch Sử Commit Qua Môi Trường Air-Gapped Bằng `git bundle`",
    "question": "Hệ thống ngân hàng yêu cầu triển khai hotfix và đồng bộ lịch sử 200 commit mới từ môi trường Dev có Internet sang cụm Staging nội bộ bị ngắt mạng hoàn toàn (Air-Gapped) thông qua USB/Gateway truyền file. Làm sao đóng gói chuẩn xác?",
    "scenarioContext": "Không có kết nối SSH/HTTPS giữa 2 mạng, nhưng cụm đích vẫn cần giữ nguyên 100% commit SHA, nhánh, tag và lịch sử để có thể `git pull`/`git fetch` như một remote thật.",
    "juniorTrap": "Nén toàn bộ thư mục `.git` thành file `.zip` chép đè (làm mất nhánh cục bộ ở máy đích) hoặc tạo hàng trăm file `git format-patch` rời rạc dễ mất tag/cấu trúc merge.",
    "seniorSolution": "Dùng **`git bundle`**: đóng gói toàn bộ đồ thị đối tượng (commits, trees, blobs, refs, tags) của một nhánh hoặc khoảng commit tăng dần (`v1.0..main`) thành một **file nhị phân duy nhất (`release.bundle`)**. Ở vùng Air-Gapped, lập trình viên kiểm chứng toàn vẹn bằng `git bundle verify release.bundle`, rồi coi file bundle như một Git Remote thực thụ để `git pull` hoặc `git fetch` trực tiếp.",
    "pros": [
      "Bảo toàn tuyệt đối SHA commit, nhánh, annotated tags và merge topology giống hệt `git push`/`git fetch` qua mạng.",
      "Hỗ trợ đóng gói tăng dần (incremental bundle: `last-synced-tag..HEAD`) giúp file cực nhẹ khi đồng bộ định kỳ."
    ],
    "cons": [
      "Incremental bundle đòi hỏi máy đích BẮT BUỘC phải có sẵn các prerequisite commit làm gốc, nếu không `git bundle verify` sẽ báo thiếu đối tượng.",
      "Không phù hợp cho thao tác review code trực tiếp từng dòng bằng mắt thường như `git format-patch`."
    ],
    "practicalProof": "# Trên máy nguồn:\ngit bundle create release-delta.bundle v1.2.0..HEAD\n# Trên máy Air-Gapped:\ngit bundle verify release-delta.bundle && git pull ./release-delta.bundle main",
    "tags": [
      "GitBundle",
      "AirGapped",
      "FinTech",
      "Deployment",
      "GitPlumbing"
    ]
  },
  {
    "id": "Q-GIT-APP-29",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "`git push --force-with-lease --force-if-includes` Bảo Vệ Đồng Đội Khi Force Push",
    "question": "Sau khi `git rebase -i` làm sạch commit trên nhánh PR chung với 1 đồng đội khác, lệnh nào giúp bạn đẩy code lên mà TUYỆT ĐỐI không vô tình ghi đè mất commit đồng đội vừa push lên 2 phút trước?",
    "scenarioContext": "Nhiều developer dùng VSCode auto-fetch chạy ngầm; nếu chỉ dùng `--force`, code của đồng đội vừa push lên remote có thể bị xóa sạch không dấu vết.",
    "juniorTrap": "Chạy `git push --force` (hoặc `git push -f`) mù quáng, hoặc tin rằng `--force-with-lease` một mình luôn an toàn kể cả khi IDE bật `git fetch` nền.",
    "seniorSolution": "Áp dụng kết hợp **`git push --force-with-lease --force-if-includes`** (từ Git 2.30+). `--force-with-lease` từ chối push nếu nhánh trên server không khớp với remote-tracking ref (`origin/<branch>`) trên máy bạn. Thêm **`--force-if-includes`** bảo vệ chặt hơn nữa trước bẫy IDE auto-fetch nền: nó bắt buộc xác minh rằng commit đầu của `origin/<branch>` thực sự đã từng được tích hợp vào lịch sử reflog nhánh cục bộ của bạn trước khi cho phép ghi đè.",
    "pros": [
      "Ngăn chặn 100% sự cố ghi đè mất commit của đồng nghiệp trên nhánh làm việc chung, kể cả khi IDE chạy background fetch.",
      "Tạo thói quen an toàn tuyệt đối (có thể đặt alias `pushf = push --force-with-lease --force-if-includes`)."
    ],
    "cons": [
      "Vẫn tuyệt đối không dùng trên nhánh bảo vệ dùng chung (`main`/`develop`); chỉ dùng trên feature/PR branch.",
      "Đòi hỏi phiên bản Git >= 2.30 trên máy lập trình viên để hỗ trợ cờ `--force-if-includes`."
    ],
    "practicalProof": "git push --force-with-lease --force-if-includes origin feature/checkout-refactor",
    "tags": [
      "ForceWithLease",
      "ForceIfIncludes",
      "GitSafety",
      "Collaboration"
    ]
  },
  {
    "id": "Q-GIT-APP-30",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Release Governance Với Signed Annotated Tag (`git tag -s`) & `git notes`",
    "question": "Áp dụng quy trình gắn nhãn phát hành (Release Tagging) đạt chuẩn kiểm toán (Audit Compliance) cho dịch vụ lõi ngân hàng sao cho xác minh được đúng Release Manager ký phát hành và gắn thêm metadata ticket Jira/mã build mà không làm thay đổi Commit SHA đã qua test?",
    "scenarioContext": "Bộ phận Audit yêu cầu sau khi QA chốt Commit SHA `a1b2c3d` thì tuyệt đối không được `git commit --amend` thay đổi SHA, nhưng vẫn phải đính kèm bằng chứng QA Sign-off và biên bản deploy vào commit đó.",
    "juniorTrap": "Dùng Lightweight Tag (`git tag v1.4.0` — chỉ là con trỏ trơn không có người tạo/ngày/chữ ký) hoặc chạy `git commit --amend` thêm Jira ID làm đổi SHA khiến toàn bộ kết quả test QA mất hiệu lực.",
    "seniorSolution": "Dùng **Signed Annotated Tag (`git tag -s v1.4.0 -m \"Release 1.4.0\"`)** để tạo một Git Tag Object độc lập chứa tên người phát hành, timestamp và chữ ký số GPG/SSH. Kết hợp **`git notes add -m \"QA-Ticket: JIRA-8821; ApprovedBy: Alice\" <sha>`** để lưu metadata kiểm toán nằm trong ref riêng (`refs/notes/commits`) trỏ vào Commit SHA mà **giữ nguyên vẹn 100% mã SHA gốc**.",
    "pros": [
      "Xác minh mật mã học danh tính người phát hành (`git tag -v v1.4.0`) trong pipeline CD trước khi triển khai lên Production.",
      "`git notes` đính kèm dữ liệu kiểm toán bổ sung sau khi build/test xong mà không hề viết lại lịch sử hay đổi Commit SHA."
    ],
    "cons": [
      "`refs/notes/*` không tự động được push/fetch theo mặc định — CI/CD phải chạy rõ `git push origin refs/notes/*` và `git fetch origin refs/notes/*:refs/notes/*`.",
      "Cần quản lý vòng đời khóa GPG/SSH signing key của đội ngũ Release Engineers."
    ],
    "practicalProof": "git tag -s v1.4.0 -m \"Prod Release v1.4.0\" a1b2c3d\ngit notes add -m \"QA-Signoff: JIRA-8821\" a1b2c3d\ngit push origin v1.4.0 refs/notes/*",
    "tags": [
      "GitTag",
      "GitNotes",
      "SupplyChainSecurity",
      "ReleaseEngineering",
      "Audit"
    ]
  },
  {
    "id": "Q-DOCKER-APP-26",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Docker Buildx Multi-Architecture (`linux/amd64`, `linux/arm64`) & Registry Cache",
    "question": "Team Dev dùng MacBook Apple Silicon (`arm64`), trong khi Kubernetes Staging chạy `arm64` (AWS Graviton) còn Production chạy `amd64` (Intel/AMD). Thiết lập pipeline Docker Buildx build image đa kiến trúc nhanh và không bị lỗi `exec format error` như thế nào?",
    "scenarioContext": "Dev build image trên Mac M3 rồi đẩy thẳng lên registry khiến Pod Production crash ngay lập tức với lỗi `exec /app/start: exec format error`.",
    "juniorTrap": "Build bằng QEMU emulation trên 1 máy cho cả `amd64` và `arm64` chạy Maven/Gradle compile Java (làm thời gian build kéo dài từ 2 phút lên 25 phút!).",
    "seniorSolution": "Áp dụng **Docker Buildx Multi-Arch Manifest List** kết hợp chiến lược biên dịch chéo thông minh: (1) Nếu là Java bytecode độc lập nền tảng (`.jar`), compile JAR một lần trên runner gốc (hoặc `--platform=$BUILDPLATFORM` trong Dockerfile stage build), sau đó chỉ copy JAR vào runtime image đa kiến trúc (`FROM --platform=$TARGETPLATFORM gcr.io/distroless/java21-debian12`). (2) Dùng `--cache-from=type=registry` & `--cache-to=type=registry,mode=max` để lưu cache ngay trên container registry cho CI runner stateless.",
    "pros": [
      "Một thẻ image duy nhất (`myapp:v1.2`) chạy mượt cả trên laptop M-series, AWS Graviton ARM64 lẫn Intel AMD64.",
      "Tận dụng `$BUILDPLATFORM` biên dịch JAR ở tốc độ native thay vì chạy JVM qua QEMU cực chậm."
    ],
    "cons": [
      "Nếu ứng dụng phụ thuộc thư viện JNI native C/C++ (như RocksDB, Netty epoll native), cần cung cấp cả hai thư viện `.so` hoặc build trên native runner `arm64` + `amd64` song song rồi gộp manifest (`docker buildx imagetools create`).",
      "Registry cache `mode=max` tốn thêm dung lượng lưu trữ layer trung gian trên Registry."
    ],
    "practicalProof": "docker buildx build --platform linux/amd64,linux/arm64 \\\n  --cache-from=type=registry,ref=ghcr.io/org/app:buildcache \\\n  --cache-to=type=registry,ref=ghcr.io/org/app:buildcache,mode=max --push -t ghcr.io/org/app:v1.2 .",
    "tags": [
      "DockerBuildx",
      "MultiArch",
      "ARM64",
      "CICD",
      "Containers"
    ]
  },
  {
    "id": "Q-DOCKER-APP-27",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Zero-Downtime Pod Upgrades Với `preStop` Hook, PDB & `topologySpreadConstraints`",
    "question": "Mỗi lần Kubernetes nâng cấp Node (Cluster Autoscaler drain node) hoặc Rolling Update, khoảng 0.5% request đang bay vẫn nhận lỗi `502 Bad Gateway` dù bạn đã bật Spring Boot `server.shutdown=graceful`. Cấu hình đầy đủ phía Kubernetes như thế nào để đạt 0% lỗi?",
    "scenarioContext": "Tín hiệu `SIGTERM` được gửi tới Pod song song với quá trình kube-proxy/AWS ALB cập nhật iptables/TargetGroup (bất đồng bộ), nên traffic mới vẫn dội vào Pod vừa đóng cổng!",
    "juniorTrap": "Nghĩ chỉ cần bật `server.shutdown=graceful` trong Spring Boot là đủ, không cấu hình `preStop` hook và PodDisruptionBudget (PDB).",
    "seniorSolution": "Kết hợp bộ ba cơ chế phía Kubernetes: (1) **`lifecycle.preStop`** chạy `[\"sh\", \"-c\", \"sleep 5\"]` (hoặc binary wait nếu dùng Distroless, hoặc tăng readiness grace) để trì hoãn `SIGTERM` vài giây cho Ingress/kube-proxy hoàn tất gỡ IP khỏi EndpointSlice trước khi ứng dụng ngừng nhận request mới. (2) Khai báo **`PodDisruptionBudget` (`minAvailable: 2` hoặc `maxUnavailable: 1`)** ngăn Node Drain đánh sập tất cả replicas cùng lúc. (3) Gắn **`topologySpreadConstraints`** rải Pod đều qua nhiều Availability Zone.",
    "pros": [
      "Triệt tiêu hoàn toàn race condition `502 Bad Gateway` giữa EndpointSlice propagation và ứng dụng đóng cổng.",
      "Bảo vệ tính sẵn sàng cao trong các đợt nâng cấp EKS/GKE Node hoặc sự cố mất một Availability Zone."
    ],
    "cons": [
      "Mỗi Pod cần tắt sẽ cộng thêm `sleep 5` giây vào tổng thời gian hoàn thành một đợt Rolling Update lớn.",
      "Image Distroless không có `sh` để chạy `sleep` — cần dùng binary `preStop` nhỏ (như `grpc_health_probe`/Go shim) hoặc giữ `preStop` qua sidecar/exec."
    ],
    "practicalProof": "lifecycle:\n  preStop:\n    exec: { command: [\"/bin/sleep\", \"5\"] }\nterminationGracePeriodSeconds: 45",
    "tags": [
      "Kubernetes",
      "GracefulShutdown",
      "PDB",
      "ZeroDowntime",
      "Production"
    ]
  },
  {
    "id": "Q-DOCKER-APP-28",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Container Bảo Mật Tối Đa Với `readOnlyRootFilesystem`, `tmpfs` & `no-new-privileges`",
    "question": "Cấu hình chạy một Spring Boot container chế độ `readOnlyRootFilesystem: true` trên Kubernetes mà Tomcat/Netty/Spring Boot vẫn cần ghi file tạm (upload multipart, Unix domain socket, log buffer) vào `/tmp` mà không bị lỗi `Read-only file system` và không làm phình disk node?",
    "scenarioContext": "Khi siết bảo mật Pod (`readOnlyRootFilesystem: true`), Tomcat ném `java.io.IOException: Unable to create temp directory /tmp` ngay lúc khởi động.",
    "juniorTrap": "Bỏ `readOnlyRootFilesystem: true` quay lại `false` để chạy cho xong, mở toang khả năng kẻ tấn công tải và thực thi binary độc hại lên rootfs nếu gặp lỗ hổng RCE.",
    "seniorSolution": "Giữ nguyên **`readOnlyRootFilesystem: true`**, `allowPrivilegeEscalation: false`, `capabilities.drop: [\"ALL\"]`, và gắn một **`emptyDir: { medium: Memory, sizeLimit: 128Mi }`** (trên Docker dùng `--tmpfs /tmp:rw,noexec,nosuid,size=128m`) tại `/tmp`. Lưu ý gắn cờ `noexec` (trên Docker/mount option) hoặc giới hạn `sizeLimit` chặt để dữ liệu tạm nằm trên RAM có trần và không bao giờ cho phép thực thi binary tải lén vào `/tmp`.",
    "pros": [
      "Khóa chặt khả năng kẻ tấn công ghi đè thư viện/file cấu hình hoặc tạo backdoor bền vững trong container.",
      "`sizeLimit` trên `emptyDir` bảo vệ Node khỏi bị cạn kiệt dung lượng đĩa/RAM nếu một bug tạo file tạm vô hạn (Kubernetes tự evict Pod vi phạm)."
    ],
    "cons": [
      "Nếu dùng `medium: Memory` (tmpfs), dung lượng file ghi vào `/tmp` được tính gộp trực tiếp vào `limits.memory` của Container (dễ gây `OOMKilled` nếu không cộng vào Memory budget).",
      "Mọi thư viện (như snappy-java giải nén `.so` vào `/tmp`) phải cấu hình đặt thư mục tạm sang đường dẫn phù hợp."
    ],
    "practicalProof": "securityContext:\n  readOnlyRootFilesystem: true\n  allowPrivilegeEscalation: false\n  capabilities: { drop: [\"ALL\"] }\nvolumeMounts:\n  - { name: tmp-vol, mountPath: /tmp }",
    "tags": [
      "ContainerSecurity",
      "ReadOnlyRootFS",
      "Kubernetes",
      "Hardening",
      "DevSecOps"
    ]
  },
  {
    "id": "Q-DOCKER-APP-29",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Sử Dụng `initContainers` Chuẩn Hóa Khởi Tạo Môi Trường & Nạp Chứng Chỉ Trước Khi App Chạy",
    "question": "Ứng dụng Java Distroless cần tải bộ chứng chỉ mTLS/CA nội bộ từ Vault hoặc chờ DB migration schema hoàn tất trước khi container chính khởi động, nhưng bạn KHÔNG muốn nhồi công cụ `vault`/`flyway` CLI vào image Runtime của ứng dụng chính. Thiết kế bằng Kubernetes như thế nào?",
    "scenarioContext": "Nếu gắn Flyway/Vault CLI thẳng vào image ứng dụng chính, image phình to thêm 300MB và làm tăng bề mặt lỗ hổng CVE trong container đang mở cổng internet.",
    "juniorTrap": "Cài đặt `curl`, `bash`, `vault-cli` trực tiếp vào Dockerfile sản phẩm cuối hoặc chạy migration song song trong code Spring khiến 10 Pod cùng đua chạy DDL lúc scale out!",
    "seniorSolution": "Áp dụng mẫu **`initContainers` + `emptyDir` chia sẻ** trong Kubernetes Pod: chạy một `initContainer` chuyên biệt (chứa sẵn `flyway` hoặc Vault agent) thực hiện khóa advisory lock để migrate DB/lấy chứng chỉ ngắn hạn ghi vào volume chung `/certs`, rồi kết thúc hoàn toàn trước khi Container chính (image Distroless siêu nhẹ) khởi động và đọc chứng chỉ ở chế độ read-only. (Với Flyway ở cụm lớn, có thể tách hẳn thành Helm pre-upgrade Kubernetes `Job`).",
    "pros": [
      "Giữ image Production cực kỳ tối giản (Distroless, không shell/CLI dư thừa) và tách biệt rạch ròi quyền hạn RBAC/Vault giữa pha khởi tạo và pha phục vụ traffic.",
      "`initContainers` chạy tuần tự và bảo đảm hoàn tất 100% trước khi container ứng dụng bắt đầu."
    ],
    "cons": [
      "Làm tăng thời gian khởi động Pod (cold start khi HPA scale-out) nếu `initContainer` chạy tác vụ chậm.",
      "Nếu nhiều Pod cùng scale lên song song mà `initContainer` chạy DB migration không dùng lock (hoặc không chuyển sang K8s Job riêng), vẫn tốn thời gian chờ lock giữa các Pod."
    ],
    "practicalProof": "initContainers:\n  - name: fetch-certs\n    image: internal/cert-fetcher:1.4\n    volumeMounts: [{ name: shared-certs, mountPath: /certs }]\ncontainers:\n  - name: app\n    image: internal/payment-app:distroless\n    volumeMounts: [{ name: shared-certs, mountPath: /certs, readOnly: true }]",
    "tags": [
      "InitContainers",
      "Kubernetes",
      "Distroless",
      "mTLS",
      "CleanArchitecture"
    ]
  },
  {
    "id": "Q-DOCKER-APP-30",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Tăng Tốc Cold-Start Pod Java Container Cho HPA Burst Bằng Spring Boot AOT + AppCDS",
    "question": "Mỗi đợt Flash Sale, HPA kích hoạt tạo mới 30 Pod Spring Boot nhưng mất tới 22 giây mỗi Pod mới vượt qua Readiness Probe (làm trễ tự động co giãn). Làm sao giảm thời gian khởi động JVM container xuống dưới 5–7 giây mà KHÔNG phải đánh đổi hiệu năng JIT hay rắc rối reflection của GraalVM Native Image?",
    "scenarioContext": "Native Image giúp boot <1s nhưng gặp nhiều lỗi thư viện reflection phức tạp và peak throughput dài hạn thấp hơn JVM C2 JIT.",
    "juniorTrap": "Chấp nhận thời gian boot 22s rồi cấu hình HPA scale sớm một cách lãng phí ở ngưỡng CPU 25% suốt cả ngày.",
    "seniorSolution": "Áp dụng **Spring Boot 3.3+ CDS (Class Data Sharing / AppCDS) kết hợp Spring AOT Processing** ngay trong Dockerfile build stage: (1) Dùng `spring-boot-jarmode-tools` giải nén ứng dụng. (2) Chạy training run `-Dspring.context.exit=onRefresh -XX:ArchiveClassesAtExit=application.jsa` trong lúc build Docker image để lưu sẵn cấu trúc class metadata đã phân tích vào file `.jsa`. (3) Khi container Production khởi động với `-XX:SharedArchiveFile=application.jsa -Dspring.aot.enabled=true`, JVM mmap trực tiếp các class đã nạp, rút ngắn cold start 40–60% mà vẫn giữ nguyên 100% sức mạnh HotSpot C2 JIT.",
    "pros": [
      "Cắt giảm mạnh 40–60% thời gian khởi động Pod và giảm nhẹ RAM chia sẻ mà giữ nguyên hoàn toàn tương thích JVM chuẩn (không lỗi reflection như Native Image).",
      "Tận dụng tối đa HotSpot C2 JIT cho peak throughput lâu dài."
    ],
    "cons": [
      "File `.jsa` gắn chặt với chính xác phiên bản JVM và classpath đã tạo ra nó — bắt buộc phải generate lại trong cùng Dockerfile multi-stage build.",
      "Giai đoạn `docker build` tăng thêm khoảng 10–15 giây để chạy training pass `-Dspring.context.exit=onRefresh`."
    ],
    "practicalProof": "# Build stage:\nRUN java -XX:ArchiveClassesAtExit=app.jsa -Dspring.context.exit=onRefresh -jar app.jar\n# Runtime ENTRYPOINT:\nENTRYPOINT [\"java\", \"-XX:SharedArchiveFile=app.jsa\", \"-Dspring.aot.enabled=true\", \"-jar\", \"app.jar\"]",
    "tags": [
      "AppCDS",
      "SpringBootAOT",
      "DockerOptimization",
      "ColdStart",
      "HPA"
    ]
  },
  {
    "id": "Q-SQL-APP-26",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Zero-Downtime Index Creation (`CREATE INDEX CONCURRENTLY`) & Expand-Contract DDL",
    "question": "Bảng `transactions` Production đang chứa 120 triệu dòng và nhận 3,000 TPS liên tục. Cần bổ sung một Composite Index mới và đổi tên cột `meta` sang `metadata` mà TUYỆT ĐỐI không khóa ghi API dù chỉ 5 giây. Thực hiện quy trình DDL như thế nào?",
    "scenarioContext": "Tháng trước, một lập trình viên chạy `CREATE INDEX idx_tx_user ON transactions(user_id);` thường trên Production khiến toàn bộ hệ thống thanh toán treo cứng 4 phút do `SHARE LOCK` chặn sạch `INSERT/UPDATE`!",
    "juniorTrap": "Chạy `CREATE INDEX ...` thông thường hoặc `ALTER TABLE RENAME COLUMN` trực tiếp trong 1 đợt deploy duy nhất.",
    "seniorSolution": "Áp dụng đồng thời 2 kỹ thuật chuẩn SRE: (1) Với tạo index trên PostgreSQL, BẮT BUỘC dùng **`CREATE INDEX CONCURRENTLY idx_tx_user ON transactions(user_id)`** (ngoài khối Transaction) — đọc 2 lượt bảng không chặn ghi; đồng thời đặt `SET lock_timeout = '2s'` để tránh kẹt hàng đợi Metadata Lock (trên MySQL dùng `ALGORITHM=INPLACE, LOCK=NONE` hoặc `gh-ost`). (2) Với đổi/tách cột, áp dụng mẫu **Expand-Contract (3 bước deploy)**: Expand (thêm cột mới nullable + dual-write) -> Backfill theo lô nhỏ 5,000 dòng -> Chuyển read -> Contract (gỡ cột cũ sau khi chắc chắn không còn pod cũ chạy).",
    "pros": [
      "Duy trì 100% uptime API và TPS bình thường ngay cả khi đánh index trên bảng hàng trăm triệu dòng.",
      "Đặt `lock_timeout = '2s'` ngăn thảm họa hàng đợi lock dây chuyền làm treo toàn bộ kết nối khác."
    ],
    "cons": [
      "`CREATE INDEX CONCURRENTLY` mất thời gian gấp ~2x và tốn nhiều CPU/IOPS hơn; nếu bị hủy giữa chừng sẽ để lại Index ở trạng thái `INVALID` cần kiểm tra & drop tạo lại.",
      "Expand-Contract đòi hỏi kỷ luật chia thành 2–3 PR/đợt phát hành tuần tự thay vì sửa 1 lần cho gọn."
    ],
    "practicalProof": "SET lock_timeout = '2s';\nSET statement_timeout = '0';\nCREATE INDEX CONCURRENTLY IF NOT EXISTS idx_tx_user_created ON transactions (user_id, created_at DESC);",
    "tags": [
      "ZeroDowntimeDDL",
      "PostgreSQL",
      "ConcurrentIndex",
      "ExpandContract",
      "Production"
    ]
  },
  {
    "id": "Q-SQL-APP-27",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "PostgreSQL BRIN Index Thu Nhỏ 99% Dung Lượng Cho Bảng Audit Log 2 Tỷ Dòng",
    "question": "Bảng `audit_events` có 2 tỷ dòng chỉ chèn nối tiếp theo thời gian (`created_at` tăng dần). B-Tree Index trên `created_at` phình tới **45 GB** (vượt quá RAM Buffer Pool, làm chậm mọi insert). Áp dụng loại Index nào trong PostgreSQL để vừa lọc khoảng thời gian nhanh, vừa giảm kích thước index xuống dưới **100 MB**?",
    "scenarioContext": "Cần giữ khả năng truy vết lịch sử `WHERE created_at BETWEEN '2026-10-01' AND '2026-10-02'` nhưng B-Tree Index 45 GB đang đốt sạch bộ nhớ đệm dùng cho bảng thanh toán nóng.",
    "juniorTrap": "Cố giữ B-Tree truyền thống trên cột thời gian của bảng append-only hoặc xóa hẳn index khiến truy vấn audit phải `Seq Scan` toàn bộ 2 tỷ dòng.",
    "seniorSolution": "Thay thế B-Tree bằng **PostgreSQL BRIN Index (Block Range Index)**: `CREATE INDEX idx_audit_brin ON audit_events USING brin (created_at) WITH (pages_per_range = 64);`. Thay vì lưu con trỏ cho *từng dòng đơn lẻ*, BRIN chỉ lưu cặp giá trị `[min(created_at), max(created_at)]` cho mỗi khối 64–128 trang vật lý liên tiếp. Khi dữ liệu chèn tuần tự theo thời gian, BRIN chỉ nặng vài chục MB (nhỏ hơn 99% so với B-Tree), nằm gọn trong RAM và bỏ qua tức thì 99.9% block không liên quan.",
    "pros": [
      "Kích thước index cực nhỏ (~vài MB so với hàng chục GB B-Tree), giải phóng toàn bộ RAM Buffer Pool cho dữ liệu nóng.",
      "Chi phí cập nhật khi `INSERT` gần như bằng 0 (không phải chia tách trang B-Tree)."
    ],
    "cons": [
      "CHỈ hiệu quả khi thứ tự vật lý lưu trên đĩa tương quan chặt với giá trị cột (append-only theo thời gian/ID tăng dần); nếu update/delete xáo trộn dữ liệu ngẫu nhiên, BRIN trở nên vô dụng.",
      "Không phù hợp cho tìm kiếm chính xác 1 bản ghi duy nhất (`WHERE user_id = 123`) khi dữ liệu rải rác khắp bảng."
    ],
    "practicalProof": "CREATE INDEX CONCURRENTLY idx_audit_created_brin\nON audit_events USING brin (created_at) WITH (pages_per_range = 64);",
    "tags": [
      "BRINIndex",
      "PostgreSQL",
      "BigData",
      "Indexing",
      "MemoryOptimization"
    ]
  },
  {
    "id": "Q-SQL-APP-28",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Export 5 Triệu Dòng Ra CSV Với Keyset Seek + JDBC Server-Side Streaming Cursor",
    "question": "Xây dựng API / Batch xuất báo cáo 5 triệu giao dịch ra file CSV mà RAM Pod Java chỉ giới hạn **512 MiB** và Database KHÔNG được phép bị quá tải bởi `OFFSET 4,500,000`?",
    "scenarioContext": "Cách làm cũ dùng Spring Data `PageRequest` + `OFFSET` làm trang cuối chạy mất 20 giây/lượt, hoặc chạy `SELECT *` bình thường khiến PostgreSQL JDBC driver nạp hết 5 triệu row vào Java Heap gây `OutOfMemoryError`.",
    "juniorTrap": "Gọi `List<Tx> all = repo.findAll()` hoặc dùng vòng lặp `LIMIT 1000 OFFSET n` trên 5 triệu dòng.",
    "seniorSolution": "Kết hợp 2 lớp tối ưu: (1) Với **JDBC Streaming** một lượt trong `@Transactional(readOnly = true)`: tắt `autoCommit = false` và đặt **`statement.setFetchSize(1000)`** (trên MySQL dùng `Integer.MIN_VALUE`) để JDBC mở Server-Side Cursor chỉ kéo từng 1,000 dòng qua mạng, stream thẳng vào `BufferedWriter` / `OutputStream` với mức RAM Heap cố định < 64 MB. (2) Nếu cần khả năng **tạm dừng/khôi phục (resumable export)** giữa chừng mà không giữ transaction dài gây bloat MVCC, phân lô chạy **Keyset Seek**: `WHERE (created_at, id) > (:lastTs, :lastId) ORDER BY created_at, id LIMIT 2000`.",
    "pros": [
      "Tiêu thụ RAM Heap hằng số O(1) (< 64 MB) dù file CSV xuất ra nặng hàng GB.",
      "Keyset Seek giữ tốc độ lấy từng batch O(log N) ổn định từ dòng đầu tới dòng thứ 5 triệu và tránh transaction kéo dài gây phình Undo/MVCC."
    ],
    "cons": [
      "Server-side cursor đơn lẻ giữ một Read Snapshot suốt quá trình xuất (nếu xuất mất 15 phút có thể chặn VACUUM — trường hợp xuất >1 phút nên ưu tiên Keyset Seek từng batch hoặc đọc từ Read Replica chuyên biệt).",
      "Keyset Seek nhiều lô liên tiếp có thể thấy dữ liệu mới chèn thêm nếu không giới hạn mốc `created_at <= exportSnapshotTime`."
    ],
    "practicalProof": "// Streaming cursor with bounded fetchSize (in read-only TX)\njdbcTemplate.setFetchSize(1000);\njdbcTemplate.query(sql, rs -> { writeCsvRow(writer, rs); });\n// Hoặc Keyset Seek: WHERE (created_at, id) > (?, ?) ORDER BY created_at ASC, id ASC LIMIT 2000",
    "tags": [
      "StreamingExport",
      "JDBC",
      "KeysetPagination",
      "MemorySafe",
      "PostgreSQL"
    ]
  },
  {
    "id": "Q-SQL-APP-29",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "PostgreSQL Covering Index (`INCLUDE`) Đạt Index-Only Scan Triệt Tiêu Heap Fetch",
    "question": "Truy vấn `SELECT status, total_amount FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20` đã có index trên `(customer_id, created_at)` nhưng `EXPLAIN (ANALYZE, BUFFERS)` vẫn cho thấy 20 lượt đọc trang ngẫu nhiên vào Heap Table. Tối ưu triệt để bằng cách nào?",
    "scenarioContext": "Màn hình lịch sử đơn hàng của người dùng nhận 15,000 QPS, khiến disk IOPS đọc ngẫu nhiên trên bảng Heap `orders` (bảng rất rộng có cột JSONB 4KB) chạm trần.",
    "juniorTrap": "Nhét thêm `status, total_amount` vào thẳng danh sách khóa chính của B-Tree index `(customer_id, created_at, status, total_amount)` làm phình to toàn bộ các tầng Branch node của cây B-Tree.",
    "seniorSolution": "Áp dụng **Covering Index với mệnh đề `INCLUDE`** (PostgreSQL 11+): `CREATE INDEX idx_orders_cust_cover ON orders (customer_id, created_at DESC) INCLUDE (status, total_amount);`. Hai cột `status` và `total_amount` CHỈ được lưu ở tầng Leaf Node (không tham gia sắp xếp ở tầng Branch/Root), giúp cây B-Tree vẫn nông gọn nhưng thỏa mãn toàn bộ cột cần `SELECT` — Optimizer chuyển từ `Index Scan` sang **`Index Only Scan`** với gần 0 lượt chạm bảng Heap (miễn Visibility Map được `autovacuum` giữ sạch).",
    "pros": [
      "Chuyển sang `Index Only Scan`, loại bỏ hoàn toàn I/O đọc ngẫu nhiên từ bảng Heap có các cột JSONB/text lớn.",
      "Giữ phần key sắp xếp `(customer_id, created_at DESC)` gọn nhẹ ở các node nội bộ, tối ưu khả năng cache và độ sâu B-Tree."
    ],
    "cons": [
      "Nếu bảng bị ghi/update quá dày khiến Visibility Map chưa kịp đánh dấu `all-visible` bởi autovacuum, PostgreSQL vẫn phải nhảy vào Heap kiểm tra hiển thị (`Heap Fetches > 0`).",
      "Các cột đặt trong `INCLUDE` không thể dùng để tìm kiếm `WHERE` hoặc `ORDER BY`, đồng thời vẫn làm tăng kích thước leaf node của index."
    ],
    "practicalProof": "CREATE INDEX CONCURRENTLY idx_orders_cust_cover\nON orders (customer_id, created_at DESC)\nINCLUDE (status, total_amount);",
    "tags": [
      "CoveringIndex",
      "IndexOnlyScan",
      "PostgreSQL",
      "QueryOptimization",
      "IOPS"
    ]
  },
  {
    "id": "Q-SQL-APP-30",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Thực Hành & Áp Dụng",
    "theme": "PostgreSQL Advisory Locks (`pg_try_advisory_xact_lock`) Điều Phối Leader/Cron Singleton",
    "question": "Hệ thống có 10 Spring Boot Pods cùng chạy lịch trình đối soát EOD lúc 00:00 mỗi đêm và kiến trúc sư muốn đảm bảo CHỈ 1 Pod được chạy job mà KHÔNG muốn thêm hạ tầng ZooKeeper/Redis/ShedLock table mới. Áp dụng tính năng nào sẵn có của PostgreSQL?",
    "scenarioContext": "Các Pod chạy auto-scaling trong Kubernetes; khi có 10 Pod cùng thức dậy lúc 00:00, job tổng hợp đối soát có thể chạy trùng 10 lần nếu không có khóa phân tán.",
    "juniorTrap": "Dùng `synchronized` cục bộ trong JVM (chỉ khóa trong 1 Pod) hoặc tạo khóa file trên đĩa container (mỗi Pod có filesystem riêng!).",
    "seniorSolution": "Sử dụng **PostgreSQL Transaction-Scoped Advisory Lock (`pg_try_advisory_xact_lock(bigint_key)`)** ngay đầu `@Transactional` job: hàm trả về `true` ngay lập tức cho duy nhất 1 Pod thắng cuộc, 9 Pod còn lại nhận `false` và thoát êm (fail-fast, không chờ đợi!). Đặc biệt, vì dùng biến thể `*_xact_lock`, khóa tự động được giải phóng bởi PostgreSQL ngay khi transaction commit/rollback hoặc khi Pod bị crash đột ngột làm đứt kết nối TCP — **triệt tiêu hoàn toàn nguy cơ deadlock/khóa ma kẹt vĩnh viễn**.",
    "pros": [
      "Tận dụng ngay PostgreSQL sẵn có với độ tin cậy ACID, zero thêm hạ tầng Redis/ZooKeeper hoặc bảng khóa riêng.",
      "`pg_try_advisory_xact_lock` tự động nhả khóa khi crash/commit/rollback nên không cần TTL Watchdog phức tạp."
    ],
    "cons": [
      "Chỉ khóa được trong phạm vi cùng 1 cụm PostgreSQL và khóa sẽ nhả ngay khi transaction DB kết thúc (không phù hợp nếu công việc ngoài DB kéo dài sau khi đóng transaction).",
      "Các key số 64-bit (`bigint`) là không gian dùng chung toàn database — cần quy ước hash namespace cố định (e.g., `hashtext('eod-recon-job')`) để tránh trùng giữa các job."
    ],
    "practicalProof": "SELECT pg_try_advisory_xact_lock(hashtext('eod-settlement-job')); -- Trả về true chỉ cho đúng 1 Pod duy nhất",
    "tags": [
      "AdvisoryLocks",
      "PostgreSQL",
      "DistributedLock",
      "CronJob",
      "SpringBoot"
    ]
  },
  {
    "id": "Q-REDIS-APP-26",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Bitmaps (`SETBIT`, `BITCOUNT`, `BITOP`) Đếm Active Users & Chuỗi Điểm Danh 50M User",
    "question": "Cần theo dõi trạng thái đăng nhập hàng ngày và tính tổng số User hoạt động liên tiếp ít nhất 3 ngày trong tuần qua trên tập **50 triệu User ID** (số nguyên tăng dần) bằng bộ nhớ tối thiểu trong Redis. Triển khai bằng cấu trúc dữ liệu nào?",
    "scenarioContext": "Nếu dùng Redis `SET` (`SADD dau:2026-12-13 userId`) cho 50 triệu ID mỗi ngày sẽ tiêu tốn tới ~3–4 GB RAM/ngày. Bạn chỉ được cấp ~50 MB RAM cho bài toán thống kê này.",
    "juniorTrap": "Lưu mỗi ngày một Hash hoặc Set chứa 50 triệu chuỗi `user_id` làm tràn sạch RAM Redis ngay trong tuần đầu tiên.",
    "seniorSolution": "Áp dụng **Redis Bitmaps** (thực chất là String thao tác từng bit): dùng key `dau:YYYY-MM-DD`, mỗi user ứng với đúng 1 bit tại offset `userId`: `SETBIT dau:2026-12-13 <userId> 1`. 50 triệu bits chỉ tốn chính xác `50,000,000 / 8 ≈ 6.25 MB` RAM/ngày! Để đếm DAU dùng `BITCOUNT`; để tìm user đăng nhập CẢ thứ 2, thứ 3, thứ 4 chỉ chạy một lệnh bitwise **`BITOP AND res dau:mon dau:tue dau:wed`** rồi `BITCOUNT res` với tốc độ vài mili-giây.",
    "pros": [
      "Tiết kiệm bộ nhớ tới 99% (~6.25 MB cho 50 triệu user mỗi ngày) so với Hash/Set.",
      "Thao tác thống kê giao/hợp nhiều ngày (`BITOP AND / OR`) và đếm (`BITCOUNT`) chạy cực nhanh ở tốc độ thao tác bit C."
    ],
    "cons": [
      "CHỈ tối ưu khi `userId` là số nguyên dày đặc bắt đầu từ nhỏ (0..50M); nếu đưa UUID ngẫu nhiên hoặc một `userId = 2,000,000,000` lẻ loi vào một key trống, Redis lập tức cấp phát chuỗi dài 250 MB toàn số 0 (`sparse offset trap`).",
      "Trong Redis Cluster, các key tham gia `BITOP` bắt buộc phải nằm cùng Hash Slot (`{dau}:mon`, `{dau}:tue`)."
    ],
    "practicalProof": "SETBIT dau:2026-12-13 42190 1\nBITCOUNT dau:2026-12-13\nBITOP AND active_3d {dau}:2026-12-11 {dau}:2026-12-12 {dau}:2026-12-13",
    "tags": [
      "RedisBitmaps",
      "MemoryOptimization",
      "Analytics",
      "DAU",
      "Bitwise"
    ]
  },
  {
    "id": "Q-REDIS-APP-27",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Geospatial (`GEOADD`, `GEOSEARCH`) Tìm Tài Xế Gần Nhất Dưới 2ms",
    "question": "Xây dựng dịch vụ điều phối gọi xe (Ride-Hailing): hàng chục nghìn tài xế cập nhật tọa độ `(lat, lon)` mỗi 4 giây và cần tìm top 10 tài xế gần nhất trong bán kính **3 km** cho hành khách với độ trễ < 2ms?",
    "scenarioContext": "Truy vấn khoảng cách Haversine trực tiếp trên PostgreSQL liên tục với 25,000 update/giây làm bão WAL/VACUUM và CPU Database luôn 100%.",
    "juniorTrap": "Ghi tọa độ liên tục vào bảng PostgreSQL không index hoặc duyệt toàn bộ danh sách tài xế trong Java heap mỗi lần khách gọi xe.",
    "seniorSolution": "Đưa vị trí thời gian thực vào **Redis Geospatial Index** (nền tảng lưu trên Sorted Set với **52-bit Geohash**): tài xế cập nhật bằng `GEOADD drivers:hcm <lon> <lat> <driverId>`, khách tìm bằng **`GEOSEARCH drivers:hcm FROMLONLAT <lon> <lat> BYRADIUS 3 km ASC COUNT 10 WITHDIST`**. Tuy nhiên lưu ý Geohash không tự gắn TTL cho từng driver member — bắt buộc kết hợp một ZSET/Key phụ kèm heartbeat timestamp để dọn định kỳ các tài xế offline.",
    "pros": [
      "Tốc độ tìm kiếm bán kính O(N + log M) trên RAM dưới 1–2ms và hấp thụ nhẹ nhàng hàng chục nghìn cập nhật tọa độ/giây mà không đụng đĩa DB.",
      "Tích hợp sẵn trong Redis (từ 6.2 hỗ trợ `GEOSEARCH` tìm cả hình tròn lẫn hình chữ nhật) mà không cần dựng thêm cụm chuyên dụng."
    ],
    "cons": [
      "Toàn bộ một key `GEOADD` nằm trên duy nhất 1 Shard trong Redis Cluster — ở quy mô toàn quốc cần chia key theo khu vực/thành phố (`drivers:hcm`, `drivers:hn`) để tránh Hot Key.",
      "Redis không hỗ trợ đặt TTL riêng cho từng member bên trong Sorted Set Geo, cần luồng nền quét lọc tài xế mất kết nối."
    ],
    "practicalProof": "GEOADD drivers:hcm 106.700981 10.776889 driver_108\nGEOSEARCH drivers:hcm FROMLONLAT 106.698 10.775 BYRADIUS 3 km ASC COUNT 10 WITHDIST",
    "tags": [
      "RedisGeo",
      "Geohash",
      "RideHailing",
      "LowLatency",
      "RealTimeLocation"
    ]
  },
  {
    "id": "Q-REDIS-APP-28",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Pipelining & `MGET` Cắt Giảm 500 Network RTTs Xuống Còn 1 RTT",
    "question": "Trang danh sách sản phẩm cần lấy thông tin tồn kho/giá cache cho 500 `product_id` từ Redis. Vòng lặp `for` gọi `redisTemplate.opsForValue().get(id)` tốn tới **180ms** dù Redis Server báo mỗi lệnh chỉ mất 20 microseconds. Tối ưu thời gian xuống **< 3ms** như thế nào?",
    "scenarioContext": "Mỗi RTT mạng nội bộ từ App Pod sang Redis Cluster mất ~0.35ms; gọi tuần tự 500 lần mất `500 * 0.35ms = 175ms` chờ đợi đường truyền.",
    "juniorTrap": "Đổ lỗi cho Redis chậm rồi nâng cấp CPU máy chủ Redis, trong khi 98% thời gian thực tế là ứng dụng ngồi chờ mạng (Network RTT Bottleneck).",
    "seniorSolution": "Gộp toàn bộ 500 lệnh đọc vào **1 lần gửi mạng duy nhất**: (1) Dùng `multiGet` (**`MGET`**) nếu cùng kiểu GET đơn giản (hoặc chia nhóm theo Hash Slot trên Redis Cluster nếu các key phân tán qua nhiều node). (2) Dùng **Redis Pipelining (`executePipelined`)** khi cần gộp nhiều loại lệnh khác nhau (`GET`, `HGETALL`, `SISMEMBER`) trong một batch — lưu ý không gộp batch quá lớn hàng trăm nghìn lệnh một lần vì sẽ làm phình output buffer trên Redis Server.",
    "pros": [
      "Giảm độ trễ từ `N * RTT` xuống xấp xỉ `1 * RTT` (từ 180ms xuống ~1–3ms) và giảm mạnh syscalls đọc/ghi socket của Redis.",
      "Tối ưu thông lượng (throughput) gấp hàng chục lần cho cả Client lẫn Redis Server."
    ],
    "cons": [
      "Pipeline **KHÔNG có tính nguyên tử (non-atomic)** — lệnh từ client khác vẫn có thể chen vào giữa các lệnh trong pipeline (muốn nguyên tử phải dùng Lua Script).",
      "Trên Redis Cluster, `MGET` trực tiếp nhiều key khác Hash Slot sẽ bị lỗi `CROSSSLOT` nếu client driver (Lettuce/Jedis) không tự động gom nhóm theo từng shard song song."
    ],
    "practicalProof": "List<Object> results = redisTemplate.executePipelined((RedisCallback<Object>) conn -> {\n  for (String id : productIds) conn.stringCommands().get((\"inv:\" + id).getBytes());\n  return null;\n});",
    "tags": [
      "RedisPipeline",
      "MGET",
      "NetworkRTT",
      "LatencyOptimization",
      "RedisCluster"
    ]
  },
  {
    "id": "Q-REDIS-APP-29",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Bảng Xếp Hạng Thời Gian Thực (Real-Time Leaderboard) Với Redis ZSET & Composite Tie-Breaker",
    "question": "Xây dựng Leaderboard game/chiến dịch Marketing cho 1 triệu người chơi với yêu cầu: cập nhật điểm tức thì (`ZINCRBY`), lấy Top 100 (`ZREVRANGE`), tra thứ hạng của bản thân (`ZREVRANK`), và khi **hai người bằng điểm nhau thì ai đạt điểm đó SỚM HƠN sẽ xếp hạng cao hơn**?",
    "scenarioContext": "Mặc định khi hai member trong Redis `Sorted Set` có cùng điểm `score`, Redis tự sắp xếp ngược theo thứ tự từ điển tên (`ZREVRANGE` ưu tiên `user_z` trước `user_a`), gây bất công cho người chơi đạt điểm sớm hơn!",
    "juniorTrap": "Dùng `ZADD` với điểm nguyên thuần túy rồi chạy câu SQL/logic Java sort lại hàng nghìn dòng khi bằng điểm.",
    "seniorSolution": "Áp dụng **Redis Sorted Set (`ZSET`) với Composite Double Score (bit/decimal encoding)**: kết hợp `points` ở phần nguyên cao và `(MAX_EPOCH - timestampMs)` ở phần thập phân nhỏ (lưu ý giới hạn 53-bit chính xác của IEEE-754 double trong Redis — nếu điểm & timestamp lớn, tránh vượt 2^53, tức dùng giây hoặc timestamp tương đối kể từ ngày bắt đầu sự kiện!). Người đạt điểm cao hơn đứng trước; nếu bằng điểm, người có timestamp nhỏ hơn sẽ có phần thập phân `(MAX - ts)` LỚN hơn nên đứng trên chuẩn xác với độ phức tạp O(log N).",
    "pros": [
      "Tất cả thao tác cập nhật, lấy Top 100 và xem thứ hạng cá nhân đều đạt O(log N) dưới 1ms ngay trên 1 triệu users.",
      "Xử lý tie-breaker thời gian hoàn toàn tự động ngay bên trong cây SkipList của Redis ZSET."
    ],
    "cons": [
      "Redis Score là số thực 64-bit IEEE-754 chỉ giữ chính xác tối đa **53-bit số nguyên** (`9e15`) — ghép điểm lớn + epoch milliseconds thô sẽ bị mất chính xác (phải tính `offsetSeconds = MAX_END_EPOCH_SEC - nowSec`).",
      "Chỉ dùng `ZINCRBY` trực tiếp không hỗ trợ cập nhật phần thập phân timestamp (cần đọc/tính hoặc dùng Lua Script ghi `ZADD` nguyên tử)."
    ],
    "practicalProof": "-- Trong Lua Script:\nlocal newPoints = math.floor(tonumber(redis.call('ZSCORE', KEYS[1], ARGV[1]) or 0)) + tonumber(ARGV[2])\nlocal tieFrac = (2000000000 - tonumber(ARGV[3])) / 1e10\nredis.call('ZADD', KEYS[1], newPoints + tieFrac, ARGV[1])",
    "tags": [
      "RedisZSET",
      "Leaderboard",
      "SkipList",
      "IEEE754",
      "LuaScript"
    ]
  },
  {
    "id": "Q-REDIS-APP-30",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Redis Cluster Hash Tag (`{...}`) Cho Giao Dịch Nguyên Tử Nhiều Key Không Lỗi `CROSSSLOT`",
    "question": "Hệ thống nâng cấp từ Redis Standalone lên **Redis Cluster (6 nodes)** thì hàng loạt Lua Script (trừ ví + ghi log phiên + khóa idempotency cùng lúc) đồng loạt ném lỗi `CROSSSLOT Keys in request don't hash to the same slot`. Khắc phục kiến trúc key như thế nào?",
    "scenarioContext": "Trước đây key được đặt là `wallet:user_88`, `session:user_88`, `lock:user_88`. Trên Redis Cluster, 3 key này bị CRC16 băm vào 3 shard vật lý khác nhau khiến Lua Script từ chối thực thi.",
    "juniorTrap": "Tắt Lua Script và tách thành 3 lệnh Redis rời rạc (gây ra race condition mất an toàn giao dịch tài chính!) hoặc gom tất cả key của toàn hệ thống vào chung một tag `{global}`.",
    "seniorSolution": "Áp dụng chuẩn **Redis Cluster Hash Tagging (`{...}`)** ở cấp thực thể nghiệp vụ (Entity-scoped): đổi tên key thành `wallet:{user_88}`, `session:{user_88}`, `lock:{user_88}`. Redis chỉ chạy thuật toán `CRC16(...) mod 16384` trên **chuỗi bên trong cặp dấu ngoặc nhọn đầu tiên `{user_88}`**, nhờ đó toàn bộ key liên quan tới cùng một user rơi vào chính xác 1 Hash Slot trên 1 Shard duy nhất, giúp Lua Script và `MGET`/`MSET` thực thi nguyên tử 100% trong khi các user khác vẫn phân tán đều trên 16,384 slots.",
    "pros": [
      "Cho phép dùng lại hoàn toàn sức mạnh nguyên tử của Lua Script, `MGET`, `RENAME` ngay trên Redis Cluster phân tán.",
      "Giữ phân bố dữ liệu cân bằng đều trên cả cụm khi chọn Hash Tag ở độ mịn cấp `userId`/`orderId`."
    ],
    "cons": [
      "Đặt Hash Tag ở cấp quá thô (e.g., `{tenant_big}` hoặc `{app}`) sẽ dồn toàn bộ dữ liệu vào 1 Shard duy nhất gây OOM cục bộ (Hot Slot Skew).",
      "Thay đổi format key trên Production cần chiến lược migration hai chiều (dual-read/TTL drain) để không làm mất cache/session đang hoạt động."
    ],
    "practicalProof": "EVAL \"...\" 3 \"wallet:{u:88}\" \"ledger:{u:88}\" \"idem:{u:88}\" 50000 \"tx_991\"\n-- Cả 3 key đều băm theo chuỗi 'u:88' -> cùng Hash Slot!",
    "tags": [
      "RedisCluster",
      "HashTag",
      "CROSSSLOT",
      "LuaScript",
      "Sharding"
    ]
  },
  {
    "id": "Q-KAFKA-APP-26",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Debezium CDC + Outbox Event Router SMT Thay Thế Cron Poller (<50ms Latency)",
    "question": "Hệ thống đang dùng bảng `outbox_events` trong PostgreSQL với cron job `SELECT ... FOR UPDATE SKIP LOCKED` quét mỗi 1 giây, gây tốn CPU DB và trễ sự kiện. Chuyển sang kiến trúc **Debezium CDC + Outbox Event Router SMT** không cần polling như thế nào?",
    "scenarioContext": "Tần suất đơn hàng tăng lên 5,000 TPS; cron poller chạy dày làm tăng tải read IOPS lên Primary Database và tạo nhiều dead tuple cần autovacuum.",
    "juniorTrap": "Kết nối Debezium thẳng vào các bảng nghiệp vụ thô (`orders`, `order_items`) khiến consumer bên ngoài bị ràng buộc chặt vào cấu trúc schema nội bộ của Database.",
    "seniorSolution": "Áp dụng **Debezium PostgreSQL Connector kết hợp Outbox Event Router SMT (`io.debezium.transforms.outbox.EventRouter`)**: ứng dụng vẫn ghi nghiệp vụ + dòng sự kiện Domain Event sạch vào bảng `outbox_events` trong cùng 1 ACID transaction. Debezium đọc thẳng từ **PostgreSQL WAL (`pgoutput` logical replication slot)** với độ trễ vài chục mili-giây mà KHÔNG query SQL lên bảng, dùng SMT định tuyến `aggregatetype` thành tên Topic Kafka đích, giữ `aggregateid` làm Partition Key, rồi xóa ngay bản ghi Outbox (hoặc cắt partition theo ngày).",
    "pros": [
      "Đạt độ trễ gần thời gian thực (<50ms), triệt tiêu 100% chi phí polling query định kỳ lên Primary DB.",
      "Che giấu hoàn toàn schema bảng nội bộ thông qua Domain Event chuẩn hóa bởi Outbox SMT."
    ],
    "cons": [
      "Bắt buộc phải giám sát chặt chẽ độ trễ/trạng thái của **PostgreSQL Replication Slot** — nếu Kafka Connect chết nhiều ngày mà không dọn slot, WAL logs sẽ phình to làm **đầy 100% ổ đĩa Primary DB**!",
      "Đòi hỏi vận hành thêm cụm Kafka Connect cluster với tính sẵn sàng cao."
    ],
    "practicalProof": "transforms=outbox\ntransforms.outbox.type=io.debezium.transforms.outbox.EventRouter\ntransforms.outbox.table.field.event.key=aggregateid\ntransforms.outbox.route.topic.replacement=events.${routedByValue}",
    "tags": [
      "Debezium",
      "CDC",
      "OutboxPattern",
      "KafkaConnect",
      "WAL"
    ]
  },
  {
    "id": "Q-KAFKA-APP-27",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Confluent Parallel Consumer (Key-Ordered Mode) Xử Lý Slow I/O Trên Ít Partitions",
    "question": "Topic `notifications` chỉ có **6 Partitions** (không muốn tăng lên 500 partitions vì tốn tài nguyên Broker), nhưng mỗi message phải gọi HTTP sang đối tác SMS mất **300ms** — làm tốc độ tối đa bị kẹt ở `6 / 0.3s = 20 msg/s`. Làm sao đạt **2,000 msg/s** mà VẪN giữ đúng thứ tự theo từng `user_id` và không mất offset?",
    "scenarioContext": "Nếu chỉ tung message vào một `ExecutorService` thông thường sau `poll()`, việc commit offset tuần tự sẽ gặp lỗi **out-of-order commit** (nếu message #10 thành công trước message #5 rồi Pod crash, message #5 bị mất vĩnh viễn!).",
    "juniorTrap": "Tăng số lượng Partition lên 500 hoặc ném vào `CompletableFuture.runAsync()` rồi bật `enable.auto.commit=true`.",
    "seniorSolution": "Áp dụng thư viện **Confluent Parallel Consumer (`ParallelStreamProcessor`) ở chế độ `ProcessingOrder.KEY`** kết hợp `CommitMode.PERIODIC_CONSUMER_SYNC`: một consumer thread duy nhất gọi `poll()`, nhưng Parallel Consumer giải phóng việc xử lý lên hàng trăm worker/virtual threads song song cho các Key khác nhau trong cùng một Partition (đảm bảo tuần tự nghiêm ngặt cho từng `user_id`), và **lưu vết trạng thái hoàn tất từng offset dưới dạng BitSet/Run-Length Encoding trong Consumer Group offset metadata** — chỉ nâng watermark offset khi các message trước đã xong hết.",
    "pros": [
      "Tăng thông lượng xử lý các tác vụ I/O chậm lên gấp 50–100x ngay trên Topic ít Partition (ví dụ 6 partitions) mà vẫn bảo đảm đúng thứ tự theo từng Key.",
      "Theo dõi offset rời rạc chuẩn xác từng message, không làm mất tin nhắn khi worker crash giữa chừng."
    ],
    "cons": [
      "Metadata lưu vết các offset chưa hoàn tất (`UserData`) trong Kafka `__consumer_offsets` có kích thước tối đa hạn chế — nếu 1 message bị treo kẹt cực lâu (không có DLQ) sẽ làm phình metadata và chặn nâng mốc offset.",
      "Phức tạp hơn Spring Kafka `@KafkaListener` chuẩn khi tích hợp theo dõi/DLQ."
    ],
    "practicalProof": "var options = ParallelConsumerOptions.<String, String>builder()\n  .ordering(ProcessingOrder.KEY)\n  .maxConcurrency(500)\n  .consumer(kafkaConsumer).build();",
    "tags": [
      "ParallelConsumer",
      "KafkaThroughput",
      "KeyOrdering",
      "OffsetTracking",
      "Java"
    ]
  },
  {
    "id": "Q-KAFKA-APP-28",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Kafka Streams Sliding/Tumbling Window + `TopologyTestDriver` Kiểm Thử Gian Lận",
    "question": "Xây dựng luồng **Kafka Streams** đếm số lần quẹt thẻ thất bại của cùng một `card_id` trong cửa sổ **5 phút** (cho phép sự kiện đến trễ tối đa 1 phút — `grace`), chỉ phát cảnh báo gian lận khi vượt quá 5 lần và viết **Unit Test tức thì (<1 giây)** không cần dựng Docker/Broker thật?",
    "scenarioContext": "Dữ liệu sự kiện từ các máy POS ở vùng sóng yếu có thể gửi trễ 20–45 giây so với thời điểm quẹt thẻ thực tế (`event-time`).",
    "juniorTrap": "Dùng đồng hồ máy chủ hiện tại (`System.currentTimeMillis()`) thay vì Event-Time timestamp, bỏ quên `grace(Duration.ofMinutes(1))` và dùng `@EmbeddedKafka` khiến bộ test mất 40 giây mới chạy xong.",
    "seniorSolution": "Dùng **`TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofMinutes(1))`** trên `KStream` nhóm theo `card_id` (lưu ý `TimestampExtractor` dựa trên `event_time` trong payload), đếm qua RocksDB WindowStore với tên store tường minh (`Materialized.as(...)`), và kết hợp `filter((winKey, count) -> count > 5)` (hoặc `suppress(untilWindowCloses(unbounded()))` nếu chỉ muốn phát duy nhất một tổng kết khi cửa sổ đóng — nhớ stream-time phải tiến qua mốc đóng!). Kiểm thử 100% logic bằng **`TopologyTestDriver`** + `TestInputTopic`/`TestOutputTopic` chạy hoàn toàn trong JVM RAM trong vài mili-giây.",
    "pros": [
      "Xử lý chính xác sự kiện đến trễ ngoài thứ tự theo Event-Time mà không cần Redis/DB đếm rời bên ngoài.",
      "`TopologyTestDriver` giúp kiểm thử chính xác hành vi cửa sổ, grace period và state store trong chưa đầy 100ms trong CI."
    ],
    "cons": [
      "`suppress(untilWindowCloses)` CHỈ phát output khi có record mới đẩy stream-time của partition đó vượt qua `windowEnd + grace` (im lặng trên partition vắng traffic sẽ làm bản ghi kẹt lại chưa emit!).",
      "RocksDB WindowStore tiêu tốn bộ nhớ Off-Heap và Disk cho từng segment cửa sổ, cần cấu hình `RocksDBConfigSetter` giới hạn RAM."
    ],
    "practicalProof": "stream.groupByKey()\n  .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofMinutes(1)))\n  .count(Materialized.as(\"failed-swipe-counts\"))\n  .toStream().filter((wk, cnt) -> cnt != null && cnt > 5).to(\"fraud-alerts\");",
    "tags": [
      "KafkaStreams",
      "TimeWindows",
      "TopologyTestDriver",
      "FraudDetection",
      "EventTime"
    ]
  },
  {
    "id": "Q-KAFKA-APP-29",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Claim-Check Pattern (S3/MinIO + Kafka Pointer) Cho Payload Lớn > 10 MB",
    "question": "Dịch vụ cần đẩy sự kiện hoàn tất đối soát kèm file báo cáo JSON/PDF nặng từ **15 MB đến 80 MB** qua Kafka cho 3 microservice hạ nguồn. Làm sao thiết kế chuẩn mực mà KHÔNG nâng `message.max.bytes` lên 100 MB?",
    "scenarioContext": "Một lập trình viên thử nâng `max.message.bytes` trên Broker lên 100 MB khiến mạng nội bộ replication nghẽn cứng, Garbage Collection của Consumer tăng vọt và Consumer liên tục timeout rebalance.",
    "juniorTrap": "Tăng `message.max.bytes`, `replica.fetch.max.bytes` và `max.partition.fetch.bytes` lên 100 MB hoặc tự chia cắt 80 mảnh nhỏ gửi qua Kafka rồi ghép lại thủ công.",
    "seniorSolution": "Áp dụng **Claim-Check Pattern**: (1) Producer nén (Gzip/Zstd) và tải file 80 MB lên Object Storage (**S3 / GCS / MinIO**) tại khóa bất biến kèm **checksum SHA-256**. (2) Chỉ gửi một **Event nhẹ (~500 bytes)** lên Kafka chứa `{ eventId, s3Uri, sha256, contentType, sizeBytes }`. (3) Các Consumer nhận pointer, kiểm tra tính toàn vẹn SHA-256 khi tải xuống theo stream, và áp dụng **S3 Lifecycle Policy** tự xóa file tạm sau 7–30 ngày (hoặc sau khi xử lý xong tùy yêu cầu audit).",
    "pros": [
      "Giữ kích thước bản ghi Kafka siêu nhỏ (< 10 KB), bảo toàn hiệu năng Zero-Copy, OS Page Cache và Replication tốc độ cao của Broker.",
      "Tận dụng Object Storage giá rẻ cực bền cho dữ liệu nhị phân lớn mà không làm Consumer bị OOM khi `poll(500)`."
    ],
    "cons": [
      "Ghi Object Storage + gửi Kafka không cùng một giao dịch ACID — cần ghi S3 TRƯỚC khi `producer.send()` (nếu `send()` lỗi, lifecycle S3 sẽ tự dọn file mồ côi).",
      "Phát sinh thêm độ trễ tải HTTP S3 ở phía Consumer và cần quyền IAM truy cập đồng bộ."
    ],
    "practicalProof": "String s3Uri = s3Client.uploadStream(\"recon-bucket\", key, payloadStream, sha256);\nkafkaTemplate.send(\"recon-completed\", batchId, new ReconClaimCheckEvent(batchId, s3Uri, sha256));",
    "tags": [
      "ClaimCheckPattern",
      "Kafka",
      "S3",
      "LargePayload",
      "Architecture"
    ]
  },
  {
    "id": "Q-KAFKA-APP-30",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Consumer `pause()` / `resume()` Backpressure Không Làm Rớt Heartbeat & Rebalance",
    "question": "Khi Consumer phát hiện Database downstream đang quá tải (hoặc hàng đợi nội bộ đầy), cần tạm dừng tiêu thụ trong 20 giây để chờ DB hồi phục nhưng TUYỆT ĐỐI không được kích hoạt Rebalance đuổi Pod ra khỏi Consumer Group. Thực hiện trong Spring Kafka / Kafka Consumer API như thế nào?",
    "scenarioContext": "Cách làm cũ gọi `Thread.sleep(20_000)` ngay trong hàm `@KafkaListener` làm quá thời gian `max.poll.interval.ms`, khiến Broker đá Pod ra khỏi nhóm và chuyển sang cơn bão Rebalance liên hoàn!",
    "juniorTrap": "Gọi `Thread.sleep(...)` bên trong listener hoặc đóng/dừng hoàn toàn `KafkaConsumer` rồi tạo lại gây ra Stop-The-World Rebalance.",
    "seniorSolution": "Áp dụng cơ chế **`consumer.pause(assignedPartitions)`** và **`consumer.resume(partitions)`** (hoặc `MessageListenerContainer.pause()` trong Spring Kafka): vòng lặp consumer VẪN tiếp tục gọi `consumer.poll(Duration.ofMillis(500))` đều đặn để giữ **`max.poll.interval.ms`** và **background heartbeat thread (`session.timeout.ms`)** luôn sống khỏe mạnh, nhưng `poll()` trả về **0 bản ghi** mà không tải thêm dữ liệu từ Broker cho đến khi Circuit Breaker/Backpressure đóng lại và gọi `resume()`.",
    "pros": [
      "Triệt tiêu hoàn toàn bão Rebalance khi downstream suy giảm tạm thời (slow DB / maintenance window).",
      "Kiểm soát áp lực ngược (backpressure) chính xác ở cấp từng Partition hoặc toàn Container mà không mất offset."
    ],
    "cons": [
      "Khi đang ở trạng thái `pause()`, Consumer Lag trên các Partition đó sẽ tăng lên — cần cấu hình alert phân biệt 'Paused due to Backpressure' với 'Consumer Dead'.",
      "Trong Spring Kafka, gọi `container.pause()` chỉ có hiệu lực hoàn toàn ở lượt `poll()` kế tiếp (nếu đang giữ batch cũ vẫn cần xử lý nốt hoặc dùng `ConsumerSeekAware`)."
    ],
    "practicalProof": "// Spring Kafka Backpressure with Circuit Breaker:\nif (circuitBreaker.getState() == State.OPEN) { listenerContainer.pause(); }\nelse if (circuitBreaker.getState() == State.CLOSED) { listenerContainer.resume(); }",
    "tags": [
      "KafkaConsumer",
      "Backpressure",
      "PauseResume",
      "RebalancePrevention",
      "SpringKafka"
    ]
  },
  {
    "id": "Q-SYS-APP-26",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Temporal Durable Execution Cho Quy Trình Đặt Hàng & Chờ Giao 7 Ngày",
    "question": "Thiết kế hệ thống xử lý đơn hàng đa bước: `Thu tiền Stripe -> Giữ tồn kho -> Chờ tối đa 7 ngày nhận Webhook giao hàng thành công (nếu quá 7 ngày tự động hoàn tiền) -> Giải ngân cho người bán` sao cho nếu Worker bị crash OOM đúng lúc đang chờ hoặc giữa hai bước, trạng thái KHÔNG BAO GIỜ mất và KHÔNG BAO GIỜ trừ tiền lại thẻ khách hàng?",
    "scenarioContext": "Nếu tự viết bằng Spring Boot + bảng Postgres + hàng chục cron job quét mỗi phút, khi có 1 triệu đơn hàng đang chờ 7 ngày, DB ngập trong polling query và khó viết logic bù trừ khi hoàn tiền.",
    "juniorTrap": "Dùng `Thread.sleep(7 days)` trong microservice, hoặc tạo 4 Kafka topic rời rạc không ai biết đơn hàng đang kẹt ở bước nào sau 5 ngày.",
    "seniorSolution": "Áp dụng mô hình **Durable Execution (Temporal Workflow + Activities)**: (1) Bọc phần điều phối tuần tự, vòng chờ **`Workflow.await(Duration.ofDays(7), () -> delivered)`** (Durable Timer tiêu tốn **0 thread trên Worker**) và **Signal (`@SignalMethod`)** đón webhook vào trong Workflow thuần túy deterministic. (2) Bọc các I/O gọi Stripe/Kho vào **Activities** kèm `StartToCloseTimeout` chặt và Idempotency Key (`workflowId + \"-charge\"`). Khi Worker A crash sau bước Stripe, Temporal Server cấp **Event History** cho Worker B thực hiện **Deterministic Replay** trả về ngay kết quả thu tiền đã lưu mà không gọi lại Stripe.",
    "pros": [
      "Viết luồng nghiệp vụ nhiều ngày/nhiều bước bằng code Java/Go tự nhiên với lịch sử chạy từng bước rõ ràng trên UI.",
      "Hỗ trợ hàng triệu tiến trình ngủ chờ 7–30 ngày với 0 OS thread bị chiếm giữ và tự động khôi phục khi pod crash."
    ],
    "cons": [
      "Code bên trong Workflow BẮT BUỘC phải tuân thủ tuyệt đối quy tắc **Determinism** (cấm gọi `System.currentTimeMillis()`, `Math.random()`, hay gọi HTTP trực tiếp ngoài Activity).",
      "Phát sinh thêm hạ tầng vận hành cụm Temporal Server (Frontend/History/Matching) và Persistence DB (hoặc dùng Temporal Cloud)."
    ],
    "practicalProof": "String txId = activities.chargeCard(wfId + \"-pay\", amount);\nactivities.reserveStock(orderId);\nboolean ok = Workflow.await(Duration.ofDays(7), () -> this.deliveredSignalReceived);\nif (!ok) activities.refundCard(wfId + \"-refund\", txId);",
    "tags": [
      "Temporal",
      "DurableExecution",
      "Saga",
      "SystemDesign",
      "Workflow"
    ]
  },
  {
    "id": "Q-SYS-APP-27",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Sinh Khóa Chính Phân Tán Bằng UUIDv7 / Snowflake Tránh Phân Mảnh B+Tree (Page Split)",
    "question": "Thiết kế chiến lược sinh Primary Key cho bảng đơn hàng phân tán trên nhiều cụm Microservices/Shards nhận 20,000 INSERT/giây sao cho KHÔNG cần DB `AUTO_INCREMENT` tập trung, không lộ tổng số đơn hàng cho đối thủ và **KHÔNG gây B+Tree Page Split**?",
    "scenarioContext": "Trước đây dùng `UUIDv4` ngẫu nhiên hoàn toàn làm chỉ mục Primary Key của bảng 200 triệu dòng bị phân mảnh dữ liệu, tỷ lệ Cache Hit của InnoDB/Postgres Buffer Pool tụt xuống dưới 35% và IOPS đĩa tăng gấp 5 lần.",
    "juniorTrap": "Dùng `UUID.randomUUID()` (UUIDv4) cho mọi bảng lớn trên MySQL InnoDB / PostgreSQL hoặc dùng DB `SEQUENCE` đơn lẻ giữa nhiều Shard.",
    "seniorSolution": "Áp dụng **UUIDv7 (RFC 9562) hoặc 64-bit Snowflake ID**: UUIDv7 giữ **48-bit đầu là Unix Epoch Milliseconds** tăng đơn điệu theo thời gian và phần còn lại là bit ngẫu nhiên đảm bảo tính duy nhất toàn cục giữa các node mà không cần server sinh ID tập trung (zero SPOF). Khi chèn vào B+Tree, mọi bản ghi mới luôn rơi vào **trang lá ngoài cùng bên phải (rightmost leaf page)** nằm nóng sẵn trong Buffer Pool RAM, giúp đạt hiệu năng Insert tiệm cận `BIGINT AUTO_INCREMENT` và loại bỏ Page Split (trên Java/Postgres lưu dưới kiểu `UUID` 16-byte gốc, tuyệt đối không lưu chuỗi `VARCHAR(36)`).",
    "pros": [
      "Tăng tính cục bộ B+Tree Buffer Pool lên >95%, triệt tiêu Random Disk I/O và Page Split của UUIDv4.",
      "Sinh ngay tại tầng ứng dụng (stateless), hoàn toàn sẵn sàng cho Sharding đa vùng và dễ dàng phân trang Keyset theo thời gian."
    ],
    "cons": [
      "48-bit timestamp đầu để lộ gần đúng thời điểm tạo bản ghi (tránh dùng UUIDv7 làm secret token/API key bí mật).",
      "Nếu đồng hồ hệ thống (NTP) trên 1 node bị nhảy lùi, cần sử dụng bộ đếm đơn điệu cục bộ (monotonic sub-ms counter) trong thư viện sinh UUIDv7."
    ],
    "practicalProof": "// RFC 9562 UUIDv7 Layout: [ 48-bit Unix Epoch ms | 4-bit ver(0111) | 12-bit rand_a/seq | 2-bit var(10) | 62-bit rand_b ]\nUUID orderId = UuidCreator.getTimeOrderedEpoch(); // Stored as native 16-byte UUID column",
    "tags": [
      "UUIDv7",
      "SnowflakeID",
      "BTree",
      "Sharding",
      "DatabaseDesign"
    ]
  },
  {
    "id": "Q-SYS-APP-28",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Priority Load Shedding & Token Bucket Ở API Gateway Bảo Vệ Luồng Thanh Toán",
    "question": "Trong sự kiện Flash Sale lưu lượng tăng gấp **6 lần** công suất thiết kế (từ 10k QPS lên 60k QPS), thiết kế cơ chế **Rate Limiting + Priority Load Shedding** tại API Gateway để LUÔN bảo vệ 100% các API P0 (`Checkout`, `Payment Callback`) sống sót thay vì sập chết chung với API P2 (`Recommendations`, `Search History`)?",
    "scenarioContext": "Nếu không phân tầng ưu tiên, hàng nghìn lượt F5 tải danh sách gợi ý & đánh giá làm cạn kiệt toàn bộ thread/connection của Backend, kéo theo cả giao dịch trả tiền thất bại!",
    "juniorTrap": "Áp dụng chung một mức Rate Limit cố định cho mọi endpoint hoặc để backend tự ném lỗi DB Timeout 30s rồi mới trả về 500.",
    "seniorSolution": "Áp dụng **Token Bucket Rate Limiting theo User/IP kết hợp Priority-Based Load Shedding tại lớp Edge/Gateway**: (1) Gắn nhãn mức độ ưu tiên (`P0_CRITICAL`: Checkout/Auth, `P1_CORE`: Product Detail, `P2_BEST_EFFORT`: Recommendations/Reviews) vào mỗi route. (2) Theo dõi tín hiệu bão hòa thực (inflight requests / Little's Law latency budget hoặc CPU > 75%); khi vượt ngưỡng cảnh báo, Gateway **từ chối chủ động ngay ở lớp biên (Load Shedding)** toàn bộ traffic P2 (trả fallback rỗng `200 []` hoặc `429 Retry-After: <jitter>`) và siết P1 trước, dành trọn 100% tài nguyên Backend cho P0.",
    "pros": [
      "Giữ tỷ lệ thành công của luồng tạo doanh thu cốt lõi (P0 Checkout/Payment) đạt ~100% ngay cả dưới lưu lượng 6x công suất.",
      "Ngăn ngừa hiệu ứng đổ vỡ dây chuyền (overload collapse) do chờ timeout ở tầng Database."
    ],
    "cons": [
      "Yêu cầu sự thống nhất giữa Product & Engineering về danh sách tính năng nào được phép tắt/suy giảm có kiểm soát (graceful degradation) trong giờ cao điểm.",
      "Nếu client không tôn trọng header `Retry-After` có jitter mà lặp retry ngay lập tức ở 0ms, lưu lượng vẫn dội vào tầng LB."
    ],
    "practicalProof": "if (gatewayInflightRatio > 0.75 && route.priority == Priority.P2_BEST_EFFORT) {\n  return Response.status(429).header(\"Retry-After\", String.valueOf(5 + randomJitter())).build();\n}",
    "tags": [
      "LoadShedding",
      "RateLimiting",
      "GracefulDegradation",
      "FlashSale",
      "APIGateway"
    ]
  },
  {
    "id": "Q-SYS-APP-29",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Kiến Trúc Sổ Cái Ghi Kép (Double-Entry Immutable Ledger) Trong Hệ Thống Ví Điện Tử",
    "question": "Thiết kế mô hình dữ liệu và luồng ghi giao dịch tài chính cho hệ thống Ví điện tử / Ngân hàng đạt chuẩn kiểm toán (Audit) và chống sai lệch số dư tuyệt đối — thay vì chỉ chạy `UPDATE wallets SET balance = balance - 100`?",
    "scenarioContext": "Nếu chỉ cộng trừ trực tiếp trên 1 cột `balance`, khi có khiếu nại 'Tại sao ví tôi hụt mất 500k tuần trước?' hoặc lỗi cộng trùng webhook, không có dấu vết lịch sử bất biến để chứng minh dòng tiền đi đâu.",
    "juniorTrap": "Chỉ lưu bảng `wallets(user_id, balance)` rồi cập nhật đè lên số dư cũ kèm một bảng log rời rạc có thể sửa/xóa được.",
    "seniorSolution": "Áp dụng **Double-Entry Bookkeeping (Sổ cái ghi kép bất biến)**: mọi biến động tiền là một giao dịch cân bằng gồm tối thiểu **2 dòng bút toán `ledger_entries` (chỉ được INSERT, cấm UPDATE/DELETE)**: một dòng **DEBIT (`-amount`)** trên tài khoản nguồn và một dòng **CREDIT (`+amount`)** trên tài khoản đích (bao gồm cả tài khoản hệ thống `FEE_REVENUE`, `ESCROW`), đảm bảo bất biến kế toán toàn hệ thống: `SUM(DEBIT) == SUM(CREDIT)`. Bảng `accounts` vẫn lưu `cached_balance` kèm `version`/lock để kiểm tra số dư không âm tức thời ($O(1)$) trong **cùng một ACID transaction** với lệnh chèn `ledger_entries`, và chạy job đối soát kiểm tra `cached_balance == SUM(entries)` định kỳ.",
    "pros": [
      "Tạo lịch sử kiểm toán tài chính hoàn chỉnh 100%, minh bạch từng đồng tiền vào/ra (không thể 'tạo tiền từ không khí').",
      "Hoàn tiền hoặc đảo giao dịch được thực hiện bằng **bút toán đảo chiều mới** (reversal entry) thay vì xóa dữ liệu cũ, dễ dàng đối soát EOD 3 chiều."
    ],
    "cons": [
      "Tăng gấp đôi số dòng ghi trong bảng `ledger_entries` (cần thiết kế Partitioning theo tháng cho bảng lịch sử trăm triệu dòng).",
      "Các tài khoản hệ thống nóng (như ví tổng `SYSTEM_ESCROW`) nếu cùng bị khóa dòng `FOR UPDATE` ở mỗi giao dịch sẽ trở thành nút cổ chai tranh chấp lock (cần tách shard ví nóng hoặc cập nhật số dư tổng theo lô bất đồng bộ)."
    ],
    "practicalProof": "BEGIN;\nINSERT INTO journal_entries(tx_id, acct_id, direction, amount) VALUES\n  ('tx_1', 'user_A', 'DEBIT', 50000), ('tx_1', 'merchant_B', 'CREDIT', 50000);\nUPDATE accounts SET balance = balance - 50000 WHERE acct_id = 'user_A' AND balance >= 50000;\nCOMMIT;",
    "tags": [
      "DoubleEntryLedger",
      "FinTech",
      "DataIntegrity",
      "ACID",
      "WalletDesign"
    ]
  },
  {
    "id": "Q-SYS-APP-30",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Thực Hành & Áp Dụng",
    "theme": "Tách Database Từ Monolith Sang Microservice Không Downtime (Dual-Write + Shadow Read)",
    "question": "Cần tách bảng `billing_invoices` ra khỏi PostgreSQL Monolith sang Database riêng của Billing Microservice đang chạy 4,000 TPS trên Production. Làm sao thực hiện quy trình di trú Zero-Downtime và tự tin 100% dữ liệu khớp trước khi cắt đứt hoàn toàn khỏi Monolith?",
    "scenarioContext": "Nếu bảo trì tắt hệ thống 4 tiếng để `pg_dump` và bật service mới sẽ vi phạm SLA tài chính; nếu chuyển nóng vội vàng mà có sai lệch 1 trường dữ liệu sẽ gây vỡ hóa đơn khách hàng.",
    "juniorTrap": "Cắt ngang một phát đổi toàn bộ traffic đọc/ghi sang DB mới ngay sau khi copy dữ liệu một lần, không có cơ chế kiểm chứng đối chiếu dữ liệu (Shadow Verification) hay đường lùi (Rollback).",
    "seniorSolution": "Thực thi lộ trình **5 pha Strangler Fig + Dual-Write + Shadow Read**: (1) **Deploy Billing DB & CDC Backfill**: đồng bộ lịch sử và luồng thay đổi thời gian thực từ Monolith DB sang Billing DB qua Debezium CDC. (2) **Dual-Write (Monolith Primary)**: ứng dụng ghi chính vào Monolith, đồng bộ/bất đồng bộ sang Billing DB. (3) **Shadow Read (Dark Launch)**: chạy song song đọc từ Billing DB ở chế độ ngầm (không trả cho user), so sánh diff từng trường với kết quả Monolith; phát hiện & vá sai lệch đến khi đạt **0% mismatch**. (4) **Flip Read Traffic** theo tỷ lệ canary 5%->50%->100% sang Billing Service. (5) **Switch Write Source of Truth** sang Billing Service (vẫn giữ CDC ngược về Monolith vài ngày làm đường lùi rollback), sau đó mới gỡ bảng cũ ở Monolith.",
    "pros": [
      "Zero downtime trong suốt quá trình di trú dữ liệu hàng trăm GB và chứng minh định lượng dữ liệu khớp 100% qua Shadow Read trước khi cắt thật.",
      "Luôn có công tắc lùi (Feature Flag + reverse sync) tức thì nếu phát hiện bất thường ở DB mới."
    ],
    "cons": [
      "Chu kỳ thực hiện kéo dài nhiều tuần (3–5 đợt deploy) và tốn chi phí vận hành 2 luồng dữ liệu + logic so sánh Shadow Diff tạm thời.",
      "Cần xử lý cẩn thận trường hợp vòng lặp vô tận (infinite sync loop) khi chạy CDC ngược làm cơ chế rollback."
    ],
    "practicalProof": "Invoice prodRes = monolithRepo.find(id);\nif (flags.isShadowReadEnabled()) {\n  CompletableFuture.runAsync(() -> diffCompare(prodRes, newBillingClient.getInvoice(id)), shadowPool);\n}\nreturn prodRes;",
    "tags": [
      "DatabaseMigration",
      "StranglerFig",
      "ShadowRead",
      "DualWrite",
      "ZeroDowntime"
    ]
  },
  {
    "id": "Q-JAVA-ANA-31",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "G1 GC Humongous Allocations Gây Evacuation Failure & Full GC Stop-The-World",
    "question": "Phân tích tại sao dịch vụ chạy G1 GC với Heap 16 GB vẫn còn tới 45% bộ nhớ trống (`used < 9 GB`) nhưng lại liên tục nổ `To-space exhausted` và kích hoạt Full GC đứng cứng ứng dụng 6 giây mỗi khi xử lý file báo cáo JSON?",
    "scenarioContext": "Log GC xuất hiện dày đặc các dòng `Pause Young (Concurrent Start) (G1 Humongous Allocation)` và `Evacuation Failure`, ngay cả khi Heap tổng chưa hề đầy.",
    "juniorTrap": "Tăng `-Xmx` lên 24 GB hoặc giảm `-XX:MaxGCPauseMillis` xuống 50ms khiến G1 càng thu gom gấp rút và cạn kiệt region nhanh hơn.",
    "seniorSolution": "Bản chất nằm ở kích thước G1 Region và ngưỡng **Humongous Object**: với Heap 16 GB, G1 mặc định chia `G1HeapRegionSize = 8 MB` (hoặc 4 MB). Bất kỳ mảng `byte[]`/`char[]` nào lớn hơn **50% kích thước 1 Region** (tức > 2–4 MB) bị cấp phát trực tiếp thành **Humongous Allocation** chiếm trọn một chuỗi các Region liên tiếp trong Old Gen (kể cả phần đuôi dư bị lãng phí — internal fragmentation). Khi nhiều response JSON > 4 MB được tạo đồng thời, Heap bị phân mảnh thành các lỗ hổng khiến G1 không còn cụm Region liên tiếp hay To-space region để copy object sống, dẫn tới `Evacuation Failure` và thoái hóa về Serial Full GC STW! Hướng xử lý: đọc GC log xác định kích thước mảng lớn, cấu hình `-XX:G1HeapRegionSize=32m` để nâng ngưỡng Humongous lên 16 MB, và quan trọng nhất là **stream JSON (`JsonParser` / Streaming API)** thay vì đọc cả payload 5 MB vào 1 `String`/`byte[]`.",
    "pros": [
      "Tăng `G1HeapRegionSize` phù hợp kết hợp streaming payload triệt tiêu hoàn toàn `To-space exhausted` và Full GC 6 giây.",
      "Giảm mạnh phân mảnh Old Gen (internal & external fragmentation) và tăng tỷ lệ tận dụng Heap thực tế."
    ],
    "cons": [
      "Đặt `G1HeapRegionSize` quá lớn (ví dụ 32 MB cho Heap nhỏ) làm giảm số lượng Region dưới mức mục tiêu ~2048, làm G1 điều chỉnh kích thước Young Gen kém linh hoạt hơn.",
      "Chuyển sang Streaming JSON parsing đòi hỏi refactor code thay thế `ObjectMapper.readValue(..., String.class)` tiện lợi cũ."
    ],
    "practicalProof": "java -XX:+UseG1GC -XX:G1HeapRegionSize=32m -Xlog:gc*=info:file=gc.log:time,uptime,level,tags -jar app.jar",
    "tags": [
      "G1GC",
      "HumongousAllocation",
      "EvacuationFailure",
      "JVM",
      "GCLog"
    ]
  },
  {
    "id": "Q-JAVA-ANA-32",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Điều Tra Rò Rỉ Off-Heap DirectByteBuffer / Netty `ByteBuf` (Heap Thấp Nhưng Pod OOMKilled)",
    "question": "Mổ xẻ nguyên nhân một API Gateway dùng Spring WebFlux / Netty có biểu đồ JVM Heap hoàn toàn ổn định ở mức 350 MB, nhưng RSS bộ nhớ Container cứ tăng đều 100 MB mỗi giờ cho đến khi Kubernetes kill Pod với `Exit Code 137`?",
    "scenarioContext": "Dịch vụ dùng Netty WebClient nhận webhook payload lớn, có một filter đọc body để verify chữ ký HMAC nhưng thỉnh thoảng ném exception ở nhánh lỗi.",
    "juniorTrap": "Chụp Heap Dump rồi kết luận 'ứng dụng không hề có Memory Leak' vì Heap Dump chỉ nặng 300 MB và thấy toàn object nhỏ bình thường.",
    "seniorSolution": "Đây là rò rỉ **Native Off-Heap Memory** (nằm ngoài Java Heap nên không hiển thị trong Heap Dump tiêu chuẩn!). Nguyên nhân gốc thường gặp: (1) Dùng Netty `ByteBuf` (`DataBufferUtils.join()`) trong WebFlux filter nhưng quên `DataBufferUtils.release(buffer)` khi gặp exception hoặc không subscribe hết `Flux<DataBuffer>`, làm reference count > 0 vĩnh viễn. (2) Cấp phát quá nhiều `ByteBuffer.allocateDirect` khiến `Cleaner` (`PhantomReference`) chưa kịp chạy vì Heap Young/Old vẫn rảnh (không có GC trigger dọn cleaner!). Khắc phục điều tra: bật `-XX:NativeMemoryTracking=summary` (`jcmd <pid> VM.native_memory`), gắn cờ Netty `-Dio.netty.leakDetection.level=PARANOID` trên Staging để bắt chính xác stack trace làm rò rỉ `ByteBuf`, và đặt trần `-XX:MaxDirectMemorySize` để fail-fast.",
    "pros": [
      "Netty Leak Detector cấp `PARANOID` chỉ ra chính xác dòng code cấp phát `ByteBuf` quên `release()` trong môi trường Staging/Test.",
      "`jcmd VM.native_memory` tách bạch tức thì Direct Memory / Internal Native với Java Heap."
    ],
    "cons": [
      "Mức leak detection `PARANOID` kiểm tra 100% buffer nên rất chậm — tuyệt đối chỉ bật lúc debug/CI, Production giữ mức `SIMPLE`.",
      "Đặt `MaxDirectMemorySize` quá nhỏ làm WebFlux/Netty ném `OutOfDirectMemoryError` dưới tải burst."
    ],
    "practicalProof": "jcmd 1 VM.native_memory summary\n# Bật trên staging tìm chính xác dòng leak:\n-Dio.netty.leakDetection.level=PARANOID -XX:MaxDirectMemorySize=256m",
    "tags": [
      "OffHeapLeak",
      "Netty",
      "ByteBuf",
      "NativeMemoryTracking",
      "WebFlux"
    ]
  },
  {
    "id": "Q-JAVA-ANA-33",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "JVM CodeCache Đầy Khiến JIT Compiler Tắt Ngấm (Throughput Tụt 90%)",
    "question": "Phân tích kịch bản một microservice Java chạy ổn định suốt 10 ngày đầu với p99 = 12ms, bỗng nhiên vào ngày thứ 11 Throughput sụt giảm **10 lần** và CPU tăng vọt 100% dù Heap, GC Pause và số lượng Thread đều hoàn toàn bình thường?",
    "scenarioContext": "Ứng dụng dùng Groovy/SpEL dynamic scripting engine biên dịch hàng nghìn biểu thức rule khuyến mãi động lúc runtime; trong log stdout xuất hiện đúng 1 dòng cảnh báo dễ bị bỏ qua: `CodeCache is full. Compiler has been disabled`.",
    "juniorTrap": "Tập trung tinh chỉnh G1 GC, tăng Heap `-Xmx` hoặc tăng số lượng HikariCP connections nhưng hiệu năng không hề cải thiện.",
    "seniorSolution": "JVM lưu mã máy (native machine code) do trình biên dịch **JIT C1/C2** biên dịch trong một vùng nhớ Off-Heap có kích thước cố định gọi là **ReservedCodeCache** (mặc định Java 17/21 là **240 MB**). Khi ứng dụng sinh quá nhiều class/lambda/Groovy script/MethodHandle động mà class cũ chưa được unload, CodeCache chạm ngưỡng 240 MB -> JVM lập tức phát thông báo `CodeCache is full` và **tắt hoàn toàn JIT Compiler** (`UseCodeCacheFlushing` không kịp dọn). Mọi đoạn code nóng mới gọi tới đều rơi về chế độ **Interpreter thuần túy** chậm hơn 10–50 lần! Giải pháp: theo dõi JMX/Prometheus metric `jvm_buffer_pool_used_bytes` / `CodeHeap`, mở rộng `-XX:ReservedCodeCacheSize=512m`, kiểm tra nguyên nhân sinh động script không cache AST, và bật `-XX:+UseCodeCacheFlushing` (mặc định bật nhưng không cứu nổi nếu class live bị giữ tham chiếu).",
    "pros": [
      "Giám sát metric `CodeCache` trong Grafana cảnh báo sớm trước khi JIT bị vô hiệu hóa.",
      "Mở rộng `ReservedCodeCacheSize` kết hợp cache biên dịch SpEL/Groovy AST loại bỏ hoàn toàn cú sập throughput bất ngờ ngày thứ 11."
    ],
    "cons": [
      "Tăng `ReservedCodeCacheSize` (ví dụ lên 512 MB) cộng trực tiếp vào lượng Native RAM tiêu thụ của Container (phải chừa chỗ trong K8s `limits.memory`).",
      "Nếu nguyên nhân gốc là ClassLoader/Script leak, tăng CodeCache chỉ kéo dài thời gian trước khi lặp lại."
    ],
    "practicalProof": "jcmd 1 Compiler.codecache\n# Flag JVM:\n-XX:ReservedCodeCacheSize=512m -Xlog:jit+compilation=info",
    "tags": [
      "CodeCache",
      "JITCompiler",
      "PerformanceDegradation",
      "JVMInternals",
      "GroovySpEL"
    ]
  },
  {
    "id": "Q-JAVA-ANA-34",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Finalizer Queue Backpressure Gây OutOfMemoryError Dù Object Đã Hết Tham Chiếu",
    "question": "Mổ xẻ nguyên nhân ứng dụng vẫn bị `OutOfMemoryError: Java heap space` sau khi mở/đóng hàng triệu kết nối qua một thư viện cũ có hàm `finalize()`, mặc dù bạn chắc chắn không hề giữ bất kỳ reference nào tới chúng trong HashMap hay List?",
    "scenarioContext": "Heap Dump trong Eclipse MAT cho thấy 65% Old Gen bị chiếm giữ bởi hàng triệu `java.lang.ref.Finalizer` giữ tham chiếu tới object `LegacyClientConnection` của thư viện bên thứ ba.",
    "juniorTrap": "Thử gọi `System.gc()` định kỳ hoặc giảm Young Gen với hy vọng object mồ côi sẽ bị dọn nhanh hơn.",
    "seniorSolution": "Trong JVM, bất kỳ lớp nào override `protected void finalize()` đều bị xử lý đặc biệt: (1) Khi tạo mới, JVM phải đăng ký một wrapper `java.lang.ref.Finalizer` giữ tham chiếu mạnh tới object đó. (2) Khi object trở nên unreachable, **GC KHÔNG THỂ thu hồi RAM ngay lập tức** — nó phải đẩy vào `ReferenceQueue` chờ một luồng ưu tiên thấp duy nhất tên **`Finalizer` thread** thức dậy chạy tuần tự `finalize()`. Nếu tốc độ tạo object nhanh hơn tốc độ 1 luồng `Finalizer` chạy (hoặc `finalize()` thực hiện đóng socket/I/O bị treo chậm!), hàng đợi `Finalizer` phình to hàng triệu phần tử và giữ sống cả chuỗi đồ thị object cho tới khi nổ OOM (JEP 421 đã deprecate `finalize()` để loại bỏ). Cách giải quyết: loại bỏ hoàn toàn `finalize()`, bọc tài nguyên bằng `AutoCloseable` + `try-with-resources`, hoặc dùng `java.lang.ref.Cleaner` (Java 9+).",
    "pros": [
      "Soi Dominator Tree trên MAT thấy `java.lang.ref.Finalizer` giúp tìm đúng thủ phạm trong 5 phút thay vì đoán mò.",
      "Thay bằng `try-with-resources` và `Cleaner` giúp giải phóng tài nguyên xác định, đúng lúc và an toàn với GC."
    ],
    "cons": [
      "Nếu hàm `finalize()` nằm sâu trong thư viện bên thứ ba đóng gói sẵn, buộc phải nâng cấp thư viện hoặc tái sử dụng (pool) client thay vì khởi tạo liên tục.",
      "Cần tái kiểm tra các class override `finalize()` trên toàn codebase bằng static analysis (SpotBugs/ErrorProne)."
    ],
    "practicalProof": "jcmd 1 GC.finalizer_info # Xem độ dài Finalizer queue\n// Thay thế bằng try-with-resources hoặc java.lang.ref.Cleaner",
    "tags": [
      "Finalizer",
      "OOM",
      "EclipseMAT",
      "JEP421",
      "GarbageCollection"
    ]
  },
  {
    "id": "Q-JAVA-ANA-35",
    "domain": "Core Java & Concurrency",
    "domainCode": "JAVA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Lạm Dụng `String.intern()` Gây StringTable Hash Collision & Kéo Dài Young GC Pause",
    "question": "Phân tích tại sao sau khi một lập trình viên thêm `.intern()` vào tất cả mã đơn hàng (`orderId.intern()`) để 'tiết kiệm RAM', thời gian dừng Young GC (`Pause Young`) lại tăng gấp **6 lần** (từ 8ms lên 50ms) và tỷ lệ tranh chấp lock tăng cao?",
    "scenarioContext": "Mỗi ngày dịch vụ xử lý hàng chục triệu `orderId` duy nhất (`ORD-uuid-...`) và gọi `.intern()` trước khi lưu vào DTO.",
    "juniorTrap": "Tin rằng `String.intern()` luôn giảm bộ nhớ cho mọi chuỗi và không tốn chi phí CPU/GC.",
    "seniorSolution": "`String.intern()` đẩy chuỗi vào **StringTable** — một bảng băm (C++ HashTable) toàn cục nằm trong Native/Heap quản lý ở JVM. Có 2 thảm họa xảy ra khi gọi `.intern()` trên chuỗi có **tính duy nhất cao (high cardinality)** như UUID/`orderId`: (1) StringTable là cấu trúc **chia sẻ toàn cục có lock bảo vệ**: hàng trăm worker threads đồng loạt `intern()` gây lock contention và quét bucket dài khi vượt ngưỡng kích thước mặc định (`-XX:StringTableSize=65536`). (2) Trong mọi chu kỳ Young GC, JVM phải **quét và cập nhật lại bảng StringTable toàn cục** — bảng chứa hàng triệu `orderId` rác khiến pha Root Scanning / StringTable cleaning của Young GC phình to gấp nhiều lần! Chỉ dùng `intern()` (hoặc `Caffeine` canonicalizer có giới hạn) cho tập giá trị **lặp lại cực cao và hữu hạn** (như tên quốc gia, mã tiền tệ `USD`/`VND`, hoặc bật `-XX:+UseStringDeduplication` với G1 GC thay thế).",
    "pros": [
      "Gỡ bỏ `.intern()` khỏi chuỗi high-cardinality giúp Young GC pause quay về 8ms ngay lập tức.",
      "Sử dụng `-XX:+UseStringDeduplication` (G1 GC) khử trùng lặp mảng ký tự nền bất đồng bộ mà không gây lock contention ở luồng ứng dụng."
    ],
    "cons": [
      "`-XX:+UseStringDeduplication` tốn nhẹ CPU của các GC worker thread để tính hash `byte[]` đối với các chuỗi sống sót qua vài chu kỳ GC.",
      "Nếu thực sự cần canonicalize tập chuỗi vừa phải (ví dụ tên tenant), dùng `Caffeine` bounded cache an toàn hơn `String.intern()`."
    ],
    "practicalProof": "jcmd 1 VM.stringtable -verbose # Soi số lượng bucket & avg chain length\n# Thay vì gọi .intern() bừa bãi:\n-XX:+UseG1GC -XX:+UseStringDeduplication",
    "tags": [
      "StringIntern",
      "StringTable",
      "YoungGCPause",
      "StringDeduplication",
      "JVM"
    ]
  },
  {
    "id": "Q-SPRING-ANA-31",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Hibernate `MultipleBagFetchException` & Cảnh Báo `HHH90003004` Phân Trang Trên RAM",
    "question": "Điều tra nguyên nhân API danh sách đơn hàng bị crash `MultipleBagFetchException`, sau đó khi sửa lại chỉ `JOIN FETCH` một collection kèm `Pageable` thì log xuất hiện cảnh báo `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory` và ứng dụng bị `OutOfMemoryError`?",
    "scenarioContext": "Một `Order` có `List<OrderItem> items` và `List<OrderAttachment> attachments`. Khi bạn thêm `Pageable` vào query `@EntityGraph` hoặc `JOIN FETCH`, toàn bộ 200,000 bản ghi bảng `orders` bị tải hết về JVM!",
    "juniorTrap": "Đổi `List` sang `Set` để hết lỗi `MultipleBagFetchException` (vẫn bị tích Descartes và vẫn phân trang trên RAM!) hoặc bỏ qua dòng cảnh báo `HHH90003004`.",
    "seniorSolution": "Hai nguyên nhân gốc bên trong Hibernate engine: (1) `List` không có `@OrderColumn` bị Hibernate xem là `Bag` (có thể trùng lặp phần tử) nên JOIN FETCH 2 Bag cùng lúc tạo tích Descartes không thể tách trùng -> ném `MultipleBagFetchException`. (2) Khi dùng `LIMIT/OFFSET` ở SQL kết hợp `JOIN FETCH` trên quan hệ `@OneToMany`, số dòng SQL trả về đại diện cho số dòng *con*, không phải số *cha*; do đó Hibernate buộc phải **bỏ `LIMIT/OFFSET` khỏi câu SQL**, kéo toàn bộ bảng lên Heap RAM và cắt trang trong Java (`HHH90003004`)! Cách giải quyết chuẩn Principal: **Tách 2 bước (Two-Step Query)**: Bước 1 truy vấn SQL phân trang nhẹ chỉ lấy danh sách `List<Long> orderIds` với `LIMIT 20 OFFSET ...`; Bước 2 nạp dữ liệu chi tiết dùng `WHERE o.id IN :orderIds` (hoặc cấu hình `hibernate.default_batch_fetch_size: 100` / DTO Projection thẳng từ SQL).",
    "pros": [
      "Giữ `LIMIT/OFFSET` (hoặc Keyset) chạy chuẩn xác dưới PostgreSQL/MySQL với độ trễ vài ms và RAM hằng số.",
      "Loại bỏ hoàn toàn tích Descartes phình mạng và lỗi `HHH90003004` in-memory pagination OOM."
    ],
    "cons": [
      "Tách thành 2 câu query (ID pagination + Fetch details IN) tốn thêm 1 network RTT tới DB (không đáng kể so với thảm họa tải cả bảng).",
      "Nếu có 2 collection `@OneToMany` vẫn phải query nạp từng collection riêng theo `orderIds` (trên cùng transaction) hoặc dùng `@BatchSize`."
    ],
    "practicalProof": "// Bước 1: Lấy đúng 20 ID có LIMIT ở SQL\nPage<Long> ids = orderRepo.findPageIds(status, pageable);\n// Bước 2: Nạp graph cho đúng 20 ID đó\nList<Order> orders = orderRepo.findWithItemsByIdIn(ids.getContent());",
    "tags": [
      "Hibernate",
      "HHH90003004",
      "MultipleBagFetchException",
      "Pagination",
      "SpringDataJPA"
    ]
  },
  {
    "id": "Q-SPRING-ANA-32",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bẫy `UnexpectedRollbackException` Do Nuốt Exception Trong Sub-Service `@Transactional`",
    "question": "Mổ xẻ nguyên nhân luồng đặt hàng (`OrderService.placeOrder`) đã chủ động bọc `try { loyaltyService.addPoints(); } catch (Exception ignored) {}` để không làm hỏng đơn hàng nếu cộng điểm thưởng lỗi, nhưng cuối cùng cả đơn hàng VẪN BỊ ROLLBACK và văng lỗi `UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only`?",
    "scenarioContext": "Khách hàng thanh toán thành công cổng tiền nhưng API lại trả 500 `UnexpectedRollbackException`, toàn bộ dữ liệu `Order` biến mất khỏi Database!",
    "juniorTrap": "Đổ lỗi do thư viện DB lỗi hoặc thêm `noRollbackFor = Exception.class` ở mỗi hàm ngoài mà không hiểu cơ chế chia sẻ Physical Transaction.",
    "seniorSolution": "Bởi vì cả `OrderService` và `LoyaltyService` cùng chạy mặc định với `Propagation.REQUIRED`, chúng **chia sẻ chung MỘT Physical Transaction duy nhất**. Khi `loyaltyService.addPoints()` ném ra `RuntimeException` đi qua Spring AOP `TransactionInterceptor` của chính nó trước khi rơi vào khối `try/catch` của `OrderService`, proxy của `LoyaltyService` đã âm thầm gắn cờ **`rollbackOnly = true`** lên `TransactionStatus` dùng chung! Sau đó `OrderService` bắt lỗi và tiếp tục chạy bình thường tới cuối hàm; khi `OrderService` thực hiện `commit()`, `TransactionManager` thấy cờ `rollbackOnly == true` nên buộc phải hủy giao dịch và ném `UnexpectedRollbackException`. Cách xử lý chuẩn: (1) Nếu điểm thưởng thực sự phụ trợ, chạy nó bằng `Propagation.REQUIRES_NEW` (lưu ý cạn DB pool khi nested!) hoặc **tốt hơn là dùng `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` / Outbox Event** để tách hoàn toàn khỏi transaction chính; (2) Nếu giữ trong cùng transaction, bắt exception ngay *bên trong* phương thức phụ hoặc đặt `noRollbackFor` rõ ràng.",
    "pros": [
      "Tách side-effect phụ (`addPoints`, email) sang `AFTER_COMMIT` hoặc `Outbox` giữ transaction chính gọn, nhanh và không bao giờ bị vạ lây rollback.",
      "Hiểu rõ ranh giới AOP `TransactionInterceptor` giúp debug dứt điểm mọi ca `UnexpectedRollbackException`."
    ],
    "cons": [
      "Dùng `Propagation.REQUIRES_NEW` giữ đồng thời **2 DB connections trên cùng 1 thread** (dễ gây **Self-Deadlock cạn kiệt HikariCP pool** dưới tải đồng thời cao!).",
      "Chuyển sang `AFTER_COMMIT` không tự đảm bảo lưu điểm nếu JVM sập ngay sau commit (cần Outbox nếu điểm thưởng bắt buộc phải có)."
    ],
    "practicalProof": "// Không dùng REQUIRES_NEW bừa bãi (dễ cạn HikariCP); tách sang Domain Event:\napplicationEventPublisher.publishEvent(new OrderPlacedEvent(order.getId()));\n// Listener chạy @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)",
    "tags": [
      "UnexpectedRollbackException",
      "SpringTransactions",
      "AOP",
      "Propagation",
      "HikariCP"
    ]
  },
  {
    "id": "Q-SPRING-ANA-33",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bẫy Custom `JwtAuthFilter` Chạy Hai Lần Khi Đánh Dấu `@Component` Trong Spring Security",
    "question": "Chẩn đoán nguyên nhân một Custom Filter (`JwtAuthenticationFilter extends OncePerRequestFilter`) được gắn vào `SecurityFilterChain` và gắn thêm `@Component` lại **chạy tới 2 lần** cho một số request nội bộ/forward hoặc vẫn chặn cả các đường dẫn `/public/**` dù bạn đã cấu hình `permitAll()` trong `SecurityFilterChain`?",
    "scenarioContext": "Log cho thấy request tới `/api/public/health` (đã cho phép `permitAll()`) vẫn bị `JwtAuthFilter` chạy kiểm tra JWT rồi bị Filter chạy lại lần nữa ở Servlet container!",
    "juniorTrap": "Không hiểu sự khác biệt giữa **Servlet Container Filter Chain** (Tomcat) và **Spring Security `FilterChainProxy`**.",
    "seniorSolution": "Hai sai lầm kinh điển khi đăng ký Filter trong Spring Boot: (1) Bất kỳ Bean nào implement `jakarta.servlet.Filter` (kể cả `OncePerRequestFilter`) mà gắn `@Component` sẽ được **Spring Boot tự động đăng ký làm Servlet Filter ở tầng ngoài cùng** áp dụng cho TẤT CẢ URL (`/*`). Khi bạn lại gọi `http.addFilterBefore(jwtFilter, ...)` trong `SecurityFilterChain`, Filter đó vừa chạy trong Servlet Chain bên ngoài (nơi không áp dụng `requestMatchers().permitAll()` của Security!), vừa nằm trong `FilterChainProxy` (hoặc chạy lặp ở pha `ERROR`/`ASYNC` dispatch nếu không chặn `shouldNotFilterErrorDispatch`). (2) Khắc phục triệt để: **KHÔNG gắn `@Component` lên Security Filter** (hoặc phải khai báo `FilterRegistrationBean` với `registration.setEnabled(false)`), khởi tạo Filter sạch bên trong `@Configuration`, override `shouldNotFilter(HttpServletRequest)` nếu cần bỏ qua đường dẫn public, và nhớ rằng `permitAll()` vẫn đi qua tất cả filter — chỉ cho phép đi tiếp khi không có Authentication, muốn bỏ qua hoàn toàn Security dùng `WebSecurityCustomizer` (chỉ cho static assets) hoặc `shouldNotFilter()`.",
    "pros": [
      "Loại bỏ hoàn toàn lỗi Filter thực thi 2 lần và tránh chặn nhầm các trang lỗi `/error` hay static endpoint.",
      "Tách bạch sạch sẽ vòng đời giữa Tomcat Servlet Container và Spring `FilterChainProxy`."
    ],
    "cons": [
      "Nếu không khai báo `@Component` trên Filter mà khởi tạo bằng `new`, các dependency bên trong Filter phải truyền qua constructor từ `@Configuration` (nên làm để code sạch và dễ test).",
      "Lạm dụng `WebSecurityCustomizer.ignoring()` để bỏ qua URL API thường gây mất các Security Headers bảo vệ (XSS, HSTS, FrameOptions) — chỉ nên dùng `permitAll()` + `shouldNotFilter` thông minh."
    ],
    "practicalProof": "@Bean\npublic FilterRegistrationBean<JwtAuthFilter> disableAutoServletReg(JwtAuthFilter filter) {\n  var reg = new FilterRegistrationBean<>(filter);\n  reg.setEnabled(false); // Chỉ chạy đúng 1 lần bên trong Spring SecurityFilterChain\n  return reg;\n}",
    "tags": [
      "SpringSecurity6",
      "OncePerRequestFilter",
      "ServletFilter",
      "JWT",
      "Debugging"
    ]
  },
  {
    "id": "Q-SPRING-ANA-34",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Hibernate Dirty Checking Snapshot CPU Spike & Bão `UPDATE` Không Mong Muốn Trên JSONB/Read API",
    "question": "Phân tích tại sao một endpoint `GET /api/orders` (CHỈ ĐỌC dữ liệu, không hề gọi `save()`) lại ngốn 65% CPU ứng dụng Java và thỉnh thoảng phát sinh hàng nghìn câu lệnh **`UPDATE orders SET ...` ngầm** xuống PostgreSQL làm khóa dòng?",
    "scenarioContext": "Service viết đúng `@Transactional` (quên mất `readOnly = true`), Entity có chứa cột kiểu tùy biến (`JSONB` / `List<String>` custom Type hoặc setter làm chuẩn hóa chuỗi trong getter).",
    "juniorTrap": "Tin rằng hễ không gọi `repository.save()` thì Hibernate/JPA chắc chắn không bao giờ bắn câu lệnh `UPDATE` xuống Database.",
    "seniorSolution": "Bản chất nằm ở cơ chế **Managed Entity Snapshot & Automatic Dirty Checking** của Hibernate: khi tải 5,000 Entities bên trong một `@Transactional` (mặc định `readOnly = false`, `FlushModeType.AUTO`), Hibernate cấp phát một bản **mảng snapshot (deep copy)** cho toàn bộ 5,000 Entity trong Persistence Context RAM. Đến cuối transaction (hoặc trước JPQL query), Hibernate duyệt toàn bộ 5,000 Entity **so sánh từng field (`deepEquals`)** với snapshot — ngốn cực nhiều CPU và gây lỗi `UPDATE` ngầm nếu: (a) Dev vô tình sửa 1 field (vd làm sạch DTO trên Entity managed thay vì map sang DTO), hoặc (b) Custom JSONB/Array Hibernate Type không cài chuẩn `deepEquals`/`hashCode` khiến Hibernate tưởng field đã bị sửa (`dirty = true`) và bắn `UPDATE` xuống DB! Cách khắc phục triệt để: (1) Mọi luồng chỉ đọc bắt buộc gắn **`@Transactional(readOnly = true)`** (Spring đặt `FlushMode.MANUAL`, Hibernate bỏ qua việc chụp snapshot & dirty checking!). (2) Tốt hơn nữa cho màn hình đọc là dùng **DTO Projection** / `@Query(\"SELECT new ...\")` để bỏ qua hoàn toàn Persistence Context.",
    "pros": [
      "Gắn `@Transactional(readOnly = true)` + DTO Projection giảm 60–80% CPU GC allocation và triệt tiêu 100% câu lệnh `UPDATE` ma.",
      "Kết hợp với RoutingDataSource cho phép định tuyến luôn truy vấn sang Read Replica."
    ],
    "cons": [
      "Nếu một hàm ghi gọi vào hàm đọc nội bộ cùng class (self-invocation) hoặc lỡ sửa Entity bên trong `readOnly = true`, `FlushMode.MANUAL` sẽ âm thầm KHÔNG lưu thay đổi đó (cần phân ranh giới Read vs Write Service rõ ràng).",
      "DTO Projection yêu cầu viết thêm constructor/interface mapping thay vì tái sử dụng sẵn Entity."
    ],
    "practicalProof": "@Transactional(readOnly = true) // Hibernate chuyển sang FlushMode.MANUAL -> không chụp snapshot\npublic List<OrderSummaryDto> listOrders(Long customerId) { return orderRepo.findSummaries(customerId); }",
    "tags": [
      "DirtyChecking",
      "Hibernate",
      "ReadOnlyTransaction",
      "DTOProjection",
      "CPUOptimization"
    ]
  },
  {
    "id": "Q-SPRING-ANA-35",
    "domain": "Spring Boot Ecosystem",
    "domainCode": "SPRING",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bão Query & `StackOverflowError` Khi Jackson Serialize Trực Tiếp JPA Entity Hai Chiều",
    "question": "Điều tra nguyên nhân API trả về `ResponseEntity<Order>` (JPA Entity) gây 2 thảm họa cùng lúc trên Production: lúc thì nổ **`StackOverflowError` trong Jackson**, lúc OSIV bật lại bắn ra **400 câu SQL Lazy Fetch ẩn** khiến CPU Database vọt 100% chỉ từ 1 lời gọi GET?",
    "scenarioContext": "`Order` có `@OneToMany List<OrderItem> items` và `OrderItem` có `@ManyToOne Order order` (mặc định `@ManyToOne` là EAGER, `@OneToMany` là LAZY); Controller trả thẳng đối tượng Entity cho Jackson chuyển thành JSON.",
    "juniorTrap": "Gắn đại `@JsonManagedReference` / `@JsonBackReference` (hoặc `@JsonIgnoreProperties(\"hibernateLazyInitializer\")`) lên Entity để JSON khỏi lặp vòng và cứ tiếp tục trả Entity ra API.",
    "seniorSolution": "Việc trả thẳng JPA Entity ở Controller trộn lẫn 2 ranh giới hoàn toàn khác nhau (**Persistence Layer** và **API Contract Layer**): (1) Jackson gọi tất cả getters (`getItems()`, `getCustomer()`, `getAuditHistory()`) khi serialize JSON; nếu OSIV (`open-in-view`) đang bật, mỗi getter vô tình **kích hoạt 1 câu SQL Lazy Loading ngay trong tầng HTTP View/Jackson**, tạo cơn bão N+1 ẩn không kiểm soát; còn nếu tắt OSIV sẽ nổ `LazyInitializationException` hoặc lộ `ByteBuddyInterceptor` proxy field. (2) Quan hệ hai chiều `Order <-> OrderItem` khiến Jackson đệ quy vô tận (`StackOverflowError`). Giải pháp chuẩn kiến trúc: **KHÔNG BAO GIỜ trả JPA Entity khỏi Controller**. Map sang các **Java Record / DTO bất biến** tại tầng `@Service` (bên trong ranh giới transaction đã chủ động `JOIN FETCH` hoặc DTO Projection đúng cột cần thiết), hoàn toàn tách biệt API Contract khỏi Database Schema.",
    "pros": [
      "Triệt tiêu vĩnh viễn `StackOverflowError`, `LazyInitializationException` và hiện tượng lộ cột nhạy cảm (`passwordHash`, `internalCost`) ra JSON.",
      "Cho phép tắt `spring.jpa.open-in-view=false` an toàn, giải phóng DB connection pool sớm hơn."
    ],
    "cons": [
      "Phát sinh thêm code chuyển đổi Entity -> DTO Record (có thể giảm thiểu dễ dàng bằng MapStruct compile-time hoặc Spring Data DTO Projection).",
      "Refactoring toàn bộ các Controller đang trả Entity trong dự án cũ cần lộ trình chuyển đổi từng endpoint."
    ],
    "practicalProof": "public record OrderResponse(Long id, String status, List<OrderItemDto> items) {}\n// Tắt OSIV bắt buộc trong application.yml:\nspring.jpa.open-in-view: false",
    "tags": [
      "Jackson",
      "JPAEntity",
      "OSIV",
      "DTO",
      "ArchitectureAntiPattern"
    ]
  },
  {
    "id": "Q-GIT-ANA-31",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Điều Tra 'Evil Merge' Làm Mất Bản Vá Bảo Mật Bằng `git show --remerge-diff` & `--cc`",
    "question": "Phân tích tại sao kiểm tra lịch sử từng commit (`git log -p`) đều có mặt đoạn code kiểm tra phân quyền, `git status` sạch sẽ, nhưng trên nhánh `main` sau một Merge Commit lại biến mất hoàn toàn dòng kiểm tra đó ('Evil Merge') — làm sao truy tìm chính xác ai và merge commit nào đã làm mất nó?",
    "scenarioContext": "Khi gộp 2 nhánh có xung đột, một dev bấm nhầm nút `Accept Incoming Change` trong VSCode và bỏ quên 3 dòng code security ở nhánh kia, tạo ra sự thay đổi ẩn bên trong một Merge Commit.",
    "juniorTrap": "Chạy `git show <merge-commit-sha>` hoặc `git diff <merge-sha>^1 <merge-sha>` rồi thắc mắc tại sao Git KHÔNG in ra bất kỳ diff nào (mặc định `git show` trên merge commit chỉ in các dòng khác với CẢ HAI parent hoặc ẩn đi trong diff rỗng!).",
    "seniorSolution": "Trong Git, một **Evil Merge** là Merge Commit đưa vào thay đổi *không nằm ở bất kỳ parent nào* (thường do giải quyết xung đột sai tay). Để soi chính xác sai lệch bên trong các Merge Commit, dùng **`git show --remerge-diff <merge-sha>`** (Git 2.36+ — tự động tái tạo bản merge sạch giả định rồi diff với bản merge thực tế bạn đã commit!) hoặc **`git log -p --cc -S \"checkPermission\"`** (`--cc` hiển thị combined diff của merge conflict resolution). Kết hợp **`git bisect`** tự động tìm chính xác merge commit thủ phạm trong O(log N) bước.",
    "pros": [
      "`--remerge-diff` phơi bày 100% rõ ràng mọi thay đổi thủ công hoặc xóa nhầm trong lúc resolve conflict mà lệnh `git show` thường che khuất.",
      "Nhanh chóng chỉ ra thủ phạm để revert/cherry-pick vá lại bản security fix đã bị mất."
    ],
    "cons": [
      "Cờ `--remerge-diff` chỉ có từ Git >= 2.36 (các bản Git cũ hơn phải dùng `--cc` hoặc tự diff với kết quả `git merge-tree`).",
      "Chạy trên hàng nghìn merge commit tốn CPU tái tạo merge tree nếu không giới hạn đường dẫn file (`-- path/to/Security.java`)."
    ],
    "practicalProof": "git show --remerge-diff <merge-sha>\n# Hoặc tìm lịch sử bao gồm cả merge resolution cho 1 từ khóa:\ngit log -p --cc -S \"validateUserRole\" -- src/",
    "tags": [
      "EvilMerge",
      "RemergeDiff",
      "GitForensics",
      "MergeConflict",
      "Security"
    ]
  },
  {
    "id": "Q-GIT-ANA-32",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Sự Cố Git Submodules (`unadvertised object` / Quên Push Submodule) Làm Vỡ Build CI",
    "question": "Mổ xẻ nguyên nhân trên máy dev chạy build vượt qua 100% test, nhưng ngay khi push PR lên GitHub Actions, pipeline CI lập tức sập với thông báo `fatal: Fetched in submodule path 'libs/proto', but it did not contain a4f9c21... Direct fetching of that commit failed`?",
    "scenarioContext": "Repo chính dùng Git Submodule trỏ vào repo `proto-contracts`. Dev vào thư mục `libs/proto`, tạo commit `a4f9c21`, rồi quay ra repo chính commit con trỏ Gitlink `a4f9c21` và chỉ `git push` ở repo chính.",
    "juniorTrap": "Chạy lại CI pipeline vài lần hoặc xóa thư mục `.git/modules` rồi clone lại trên máy dev để thử (mà không nhận ra commit `a4f9c21` mới chỉ nằm trên ổ cứng laptop của dev!).",
    "seniorSolution": "Repo cha trong Git KHÔNG lưu nội dung file của Submodule — nó chỉ lưu một đối tượng đặc biệt gọi là **Gitlink (mode `160000`) chứa đúng 1 chuỗi SHA-1 (`a4f9c21`)** trỏ sang repo con. Lỗi xảy ra khi dev đã commit SHA `a4f9c21` lên repo cha và `git push`, nhưng lại **quên push commit `a4f9c21` bên trong thư mục submodule** (hoặc dùng commit ở nhánh cục bộ chưa đẩy lên remote `proto-contracts`, hoặc server Git không cho fetch unadvertised object chưa gắn vào ref/nhánh nào!). Khắc phục & phòng ngừa: chạy `git push --recurse-submodules=check` (hoặc `=on-demand`) làm cấu hình mặc định (`git config --global push.recurseSubmodules check`) để Git **chặn đứng `git push` ở repo cha** nếu submodule chưa được push trước!",
    "pros": [
      "Cấu hình `push.recurseSubmodules=check` (hoặc `on-demand`) chặn triệt để lỗi CI vỡ build do quên push submodule ngay từ laptop dev.",
      "Hiểu rõ cơ chế Gitlink `160000` giúp phân biệt lỗi Detached HEAD submodule và lỗi thiếu object trên remote."
    ],
    "cons": [
      "Git Submodules vẫn dễ gây ma sát vận hành cao (Detached HEAD mặc định, xung đột Gitlink liên tục khi nhiều team cùng sửa proto); ở quy mô trung bình trở lên nên thay bằng package registry (Maven/npm) hoặc Monorepo.",
      "Một số CI runner cũ cần cấp thêm PAT/Deploy Key đa repo mới có quyền `actions/checkout` `submodules: recursive`."
    ],
    "practicalProof": "git config --global push.recurseSubmodules check\n# Cập nhật & đồng bộ submodule khi kéo code:\ngit submodule update --init --recursive",
    "tags": [
      "GitSubmodules",
      "Gitlink",
      "CICD",
      "Troubleshooting",
      "GitWorkflow"
    ]
  },
  {
    "id": "Q-GIT-ANA-33",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Xung Đột Line Ending (`CRLF` vs `LF`) Gây Diff 10,000 Dòng & Lỗi Container `/bin/sh^M`",
    "question": "Phân tích hai hậu quả liên hoàn khi 1 dev Windows không cấu hình Git đồng nhất đẩy PR lên repo: (1) PR hiển thị **2,500 dòng thay đổi đỏ-xanh toàn bộ file** dù chỉ sửa đúng 2 dòng code; (2) Container Linux Docker khởi động crash ngay với lỗi `exec ./entrypoint.sh: no such file or directory` dù file thực sự nằm ngay đó?",
    "scenarioContext": "Dev Windows mở và lưu `entrypoint.sh` kèm mã nguồn bằng chế độ CRLF (`\\r\\n`), sau đó commit đẩy lên CI Docker Linux.",
    "juniorTrap": "Bảo từng lập trình viên tự chỉnh tay cài đặt VSCode từng người hoặc thêm `dos2unix` vào Dockerfile runtime làm chữa cháy phần ngọn.",
    "seniorSolution": "Lỗi thứ nhất đến từ việc lưu `\\r\\n` (CRLF) vào Git repository làm thay đổi checksum byte của mọi dòng trong file. Lỗi thứ hai kinh điển trên Linux: dòng shebang đầu tiên `#!/bin/sh\\r` bị kernel Linux hiểu tên trình thông dịch là `/bin/sh^M` (dính ký tự `\\r` vào cuối đường dẫn!), dẫn tới lỗi `no such file or directory` cực kỳ khó hiểu! Giải pháp chuẩn gốc ở cấp Repository: commit file **`.gitattributes`** ngay ở root dự án (`* text=auto eol=lf`, `*.sh text eol=lf`, `*.bat text eol=crlf`, `*.png binary`) và chạy chuẩn hóa 1 lần `git add --renormalize .`. File `.gitattributes` ghi đè mọi thiết lập `core.autocrlf` hỗn loạn trên từng máy cá nhân.",
    "pros": [
      "`.gitattributes` ép buộc chuẩn `LF` đồng nhất vào Git object store bất kể dev dùng Windows, macOS hay Linux.",
      "Ngăn chặn dứt điểm lỗi container crash `/bin/sh^M` và xóa bỏ các PR rác diff hàng nghìn dòng."
    ],
    "cons": [
      "Commit chuẩn hóa `git add --renormalize .` đầu tiên sẽ chạm vào nhiều file lịch sử — nên thực hiện trong 1 commit riêng và gắn hash vào `.git-blame-ignore-revs` để giữ sạch `git blame`.",
      "Cần khai báo đầy đủ đuôi file nhị phân (`.jar`, `.png`, `.woff2`) trong `.gitattributes` để Git không vô tình biến đổi byte file nhị phân."
    ],
    "practicalProof": "# File .gitattributes tại root repo:\n* text=auto eol=lf\n*.sh text eol=lf\n*.bat text eol=crlf\n*.jar binary\ngit add --renormalize .",
    "tags": [
      "GitAttributes",
      "CRLF",
      "DockerEntrypoint",
      "LineEndings",
      "CrossPlatform"
    ]
  },
  {
    "id": "Q-GIT-ANA-34",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bẫy Shallow Clone (`fetch-depth: 1`) Làm Hỏng `git describe`, `SonarQube` & `Semantic Release`",
    "question": "Điều tra nguyên nhân sau khi bật `fetch-depth: 1` (Shallow Clone) để tăng tốc GitHub Actions từ 45 giây xuống 5 giây, pipeline bỗng gán sai phiên bản thành `v0.0.0-dev` (thay vì `v2.4.12`), SonarQube báo cáo sai 'New Code' lên toàn bộ repo cũ, và lệnh `git merge-base` trong CI bị lỗi?",
    "scenarioContext": "Nhiều pipeline hiện đại dùng `actions/checkout@v4` với cấu hình mặc định `fetch-depth: 1` để giảm thời gian clone.",
    "juniorTrap": "Bỏ hoàn toàn Shallow Clone quay về `fetch-depth: 0` (kéo toàn bộ lịch sử 10 năm và file lớn hàng GB ở mọi job test đơn giản!).",
    "seniorSolution": "**Shallow Clone (`depth=1`)** cắt đứt đồ thị DAG lịch sử, chỉ giữ đúng 1 snapshot commit HEAD không có parent và không có lịch sử tag/merge-base trước đó — khiến mọi công cụ dựa vào đồ thị commit (`git describe --tags`, SonarQube blame/diff so với `main`, JGit/Semantic-Release tính version bump, script tính danh sách microservice thay đổi qua `git diff origin/main...HEAD`) đều mất điểm neo hoặc thất bại! Giải pháp cân bằng hiệu năng & đầy đủ đồ thị DAG: thay vì `depth=1` hoặc full clone khổng lồ, sử dụng **Blobless Partial Clone (`git clone --filter=blob:none`)** (hoặc `fetch-depth: 0` riêng cho job Release/Sonar và chạy `git fetch --unshallow` / `--filter=blob:none`). Blobless clone tải **toàn bộ DAG commits, trees và tags** cực nhanh mà chỉ tải blob nội dung file của HEAD hiện tại!",
    "pros": [
      "`--filter=blob:none` giữ nguyên 100% đồ thị commit/tag/merge-base cho `git describe`, `git blame`, `merge-base` mà vẫn giảm 70–90% dung lượng tải.",
      "Tách biệt cấu hình checkout nhẹ cho job unit test thường và checkout có lịch sử cho job SonarQube/Release."
    ],
    "cons": [
      "Nếu chạy lệnh đọc nội dung lịch sử sâu (`git log -S` tìm chữ trong mọi commit cũ) trên Blobless clone, Git phải tải lắt nhắt từng blob thiếu qua mạng.",
      "Chạy `git fetch --filter=blob:none` đòi hỏi Git server (GitHub/GitLab/Bitbucket hiện đại) hỗ trợ Partial Clone protocol v2."
    ],
    "practicalProof": "# Thay vì depth=1 gây cụt DAG, dùng Blobless clone hoặc fetch unshallow cho job cần lịch sử:\ngit clone --filter=blob:none https://github.com/org/repo.git\n# Hoặc trong GitHub Actions cho SonarQube/Release:\nwith: { fetch-depth: 0 }",
    "tags": [
      "ShallowClone",
      "PartialClone",
      "GitHubActions",
      "SonarQube",
      "CICD"
    ]
  },
  {
    "id": "Q-GIT-ANA-35",
    "domain": "Git & Repository Engineering",
    "domainCode": "GIT",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Lỗi Đổi Tên File Chỉ Khác Chữ Hoa/Thường (`UserService.java` -> `userservice.java`) Trên macOS/Windows",
    "question": "Mổ xẻ nguyên nhân trên máy macOS của lập trình viên ứng dụng biên dịch xanh lè, `git status` báo sạch sẽ, nhưng ngay khi push lên CI Linux lại nổ lỗi biên dịch Java `duplicate class` hoặc `file UserService.java not found`?",
    "scenarioContext": "Dev đổi tên file `UserDto.java` sang `UserDTO.java` bằng cách rename trong Finder/Explorer mà không dùng `git mv`, sau đó sửa code và push lên GitHub.",
    "juniorTrap": "Bảo đồng đội xóa node_modules/target cache rồi thử `git add .` lại trên macOS.",
    "seniorSolution": "Git mặc định theo dõi phân biệt hoa/thường (**case-sensitive**), nhưng hệ thống file mặc định của **macOS (APFS) và Windows (NTFS)** lại **case-insensitive** — nên Git khi `init` trên máy Mac/Windows tự đặt `core.ignorecase = true`! Khi đổi `UserDto.java` -> `UserDTO.java` trên đĩa, Git tưởng 2 tên đó là 1 file cũ nên KHÔNG cập nhật tên mới vào Index (`UserDto.java` vẫn nằm trong Git tree), hoặc trong trường hợp tạo mới file trùng tên khác hoa thường, trên Linux (case-sensitive) **cả 2 file `UserDto.java` và `UserDTO.java` cùng tồn tại song song** gây lỗi `duplicate class`! Khắc phục chuẩn: luôn đổi tên qua **`git mv UserDto.java UserDTO.java`** (hoặc `git mv -f`), dọn bản trùng lặp ở Linux/Index bằng `git rm --cached`, và bổ sung check CI từ chối PR chứa 2 đường dẫn trùng tên không phân biệt hoa/thường.",
    "pros": [
      "`git mv` cập nhật chính xác đường dẫn phân biệt hoa/thường trong Git Index ngay trên macOS và Windows.",
      "Thêm check CI kiểm tra xung đột tên case-insensitive ngăn lỗi build giữa Dev Mac/Windows và Linux CI."
    ],
    "cons": [
      "TUYỆT ĐỐI KHÔNG tự ý bật `git config core.ignorecase false` một cách mù quáng trên macOS/Windows — điều đó khiến Git tạo ra 2 entry song song khác hoa/thường trong repo chỉ trỏ về 1 file trên đĩa làm hỏng trạng thái Index nặng hơn!",
      "Cần cẩn trọng khi đồng đội pull commit đổi hoa/thường (đôi khi cần `git rm --cached` sạch sẽ)."
    ],
    "practicalProof": "git mv -f src/UserDto.java src/UserDTO.java\n# Hoặc dọn khi đã lỡ tồn tại 2 bản khác hoa thường trong repo:\ngit ls-files | tr '[:upper:]' '[:lower:]' | uniq -d",
    "tags": [
      "CaseSensitivity",
      "GitMv",
      "macOS",
      "CrossPlatform",
      "Troubleshooting"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-31",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Rò Rỉ / Phình Bộ Nhớ Native Do glibc `malloc` Arenas Trong Java Container (`MALLOC_ARENA_MAX`)",
    "question": "Mổ xẻ nguyên nhân ứng dụng Java chạy trên base image Debian/Ubuntu/RHEL dùng **glibc**, dù Heap + Metaspace + DirectMemory + Thread Stack trong `jcmd VM.native_memory` cộng lại chỉ có **650 MB**, nhưng RSS Container vẫn phình vọt lên **1.4 GB** và bị Linux OOMKiller xử trảm?",
    "scenarioContext": "Pod chạy trên máy chủ Kubernetes host có **64 vCPU cores**, container đặt `limits.cpu: 2000m`, `limits.memory: 1Gi`. Ngay cả khi tải thấp sau vài giờ, Linux RSS cứ tăng dần vượt 1 GiB!",
    "juniorTrap": "Hạ `-Xmx` xuống thật thấp (vd 300 MB) khiến GC chạy điên cuồng mà bộ nhớ RSS Native của Container vẫn chạm mốc 1 GiB.",
    "seniorSolution": "Đây là bẫy kinh điển của bộ cấp phát bộ nhớ **glibc `ptmalloc2`**: để giảm lock contention đa luồng, glibc mặc định tạo tối đa **`8 * CPU_cores`** vùng nhớ **Memory Arenas** tách biệt (trên host 64-core, bất chấp cgroups limit chỉ là 2 vCPU, glibc vẫn thấy `/proc/cpuinfo` có 64 cores và có thể tạo hàng trăm Arenas x 64 MB mỗi arena!). Các cấp phát native từ JNI, ZIP/Gzip Deflater, DNS, hoặc Thread stacks để lại nhiều vùng `mmap` trống phân mảnh bên trong từng Arena không trả ngay cho OS (`RSS` cao giả tạo khiến cgroup OOMKiller bắn `Exit Code 137`). Hướng xử lý chuẩn: (1) Thiết lập biến môi trường **`MALLOC_ARENA_MAX=2`** (hoặc `4`) trong Dockerfile/Kubernetes Deployment để khóa số lượng arena của glibc; (2) Với hệ thống hiệu năng cao gặp nặng với glibc, cân nhắc dùng **`jemalloc`** (`LD_PRELOAD=/usr/lib/x86_64-linux-gnu/libjemalloc.so.2`) có cơ chế trả page nhàn rỗi về OS rất tích cực.",
    "pros": [
      "Đặt `MALLOC_ARENA_MAX=2` thường cắt giảm tức thì 20–40% lượng RAM RSS dư thừa trong các container Java chạy trên Node nhiều CPU core.",
      "Dùng `jemalloc` vừa kiểm soát phân mảnh native cực tốt vừa cung cấp profiler soi chi tiết cấp phát C/JNI."
    ],
    "cons": [
      "Nếu ứng dụng có hàng trăm thread cấp phát native C/JNI cực kỳ dày đặc, ép `MALLOC_ARENA_MAX=1` quá thấp có thể gây nhẹ lock contention trong `malloc` (mức `2` hoặc `4` thường cân bằng tối ưu).",
      "Phải test kiểm chứng cùng workload thật vì hành vi glibc khác với musl libc trên Alpine."
    ],
    "practicalProof": "ENV MALLOC_ARENA_MAX=2\n# Kiểm tra bản đồ bộ nhớ process Linux:\npmap -x 1 | sort -nk2 | tail -n 20",
    "tags": [
      "Glibc",
      "MallocArena",
      "OOMKilled",
      "NativeMemory",
      "LinuxContainers"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-32",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Kubernetes Node Cạn `nf_conntrack` (`table full, dropping packet`) Gây Rớt Kết Nối Ngẫu Nhiên",
    "question": "Chẩn đoán sự cố bí ẩn trên cụm Kubernetes: CPU/RAM cả ứng dụng lẫn Database đều dưới 40%, nhưng cứ vào giờ cao điểm lại có ~1–2% lời gọi HTTP/Redis/DNS giữa các Pod bị **timeout hoàn toàn ở pha TCP SYN** và xuất hiện dòng `nf_conntrack: table full, dropping packet` trong `dmesg` của Worker Node?",
    "scenarioContext": "Mỗi Worker Node chạy 40 Pods microservice giao tiếp tần suất cao (ngắn hạn, không Keep-Alive và rất nhiều DNS UDP lookup `ndots:5`).",
    "juniorTrap": "Tăng timeout HTTP client trong Spring Boot hoặc scale thêm Pods lên cùng Worker Node (càng tạo thêm nhiều kết nối ngắn hạn làm bảng conntrack đầy nhanh hơn!).",
    "seniorSolution": "Mạng Service IP / kube-proxy (chế độ `iptables` hoặc `IPVS`) trên Linux sử dụng Netfilter **`nf_conntrack`** ở Kernel để ghi nhớ trạng thái NAT của mọi luồng TCP/UDP đi qua Node. Mỗi Node thường có giới hạn `net.netfilter.nf_conntrack_max` mặc định chỉ ~`65,536` hoặc `131,072` dòng — một kết nối TCP đóng vẫn nằm lại trong conntrack tới **120 giây** (`TIME_WAIT`), và mỗi DNS lookup UDP `ndots:5` đẻ ra hàng loạt entry conntrack! Khi bảng đầy, Linux Kernel **im lặng thả rơi (drop) gói tin `SYN` mới**, gây timeout không rõ nguyên nhân ở ứng dụng. Cách khắc phục gốc: (1) Bật **HTTP Keep-Alive Connection Pooling** (Apache HttpClient/WebClient/Jedis/Lettuce) để tái sử dụng kết nối dài thay vì mở đóng mỗi request; (2) Giảm DNS query thừa bằng cấu hình `ndots:2` hoặc NodeLocal DNSCache; (3) Tăng `nf_conntrack_max` và `nf_conntrack_buckets` tương xứng ở cấp DaemonSet/Node Sysctl (hoặc chuyển sang **Cilium eBPF kube-proxy replacement** bỏ qua conntrack nội bộ).",
    "pros": [
      "HTTP Connection Pool + NodeLocal DNSCache cắt giảm 80–95% số lượng entry conntrack phát sinh mỗi giây trên Node.",
      "Tăng `nf_conntrack_max` hoặc chuyển sang eBPF giải phóng hoàn toàn nút cổ chai trạng thái NAT."
    ],
    "cons": [
      "Mỗi entry conntrack tiêu tốn ~320 bytes Kernel Slab RAM (không nằm trong Pod memory limit) — tăng `nf_conntrack_max` quá cao trên Node RAM nhỏ cần tính toán Slab budget.",
      "Chỉ tăng `nf_conntrack_max` mà không sửa client mở đóng TCP socket không pooling thì khi traffic gấp đôi vẫn sẽ chạm trần lại."
    ],
    "practicalProof": "sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max\ndmesg -T | grep -i conntrack",
    "tags": [
      "Conntrack",
      "KubernetesNetworking",
      "PacketDrop",
      "LinuxKernel",
      "eBPF"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-33",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Rủi Ro Supply Chain & Lệch Phiên Bản Do Dùng Mutable Docker Tags (`:latest`, `:v1`, `:java21`)",
    "question": "Phân tích kịch bản một Kubernetes Pod bị CrashLoopBackOff hoặc dính lỗ hổng sau khi Cluster Autoscaler kéo lên một Node mới vào lúc 3 giờ sáng, mặc dù không có bất kỳ ai chạy CI/CD deploy code mới trong 2 tuần qua?",
    "scenarioContext": "Dockerfile dùng `FROM eclipse-temurin:21-jre` (mutable tag) và Deployment YAML dùng `image: registry.internal/checkout:prod-latest` kèm `imagePullPolicy: Always`.",
    "juniorTrap": "Đổi `imagePullPolicy` sang `IfNotPresent` để node mới... lấy hên xui không cần kéo lại? (Thực ra node mới hoàn toàn trắng cache vẫn PHẢI kéo từ registry, dẫn đến mỗi Node trong cùng cụm chạy một phiên bản binary khác nhau!).",
    "seniorSolution": "Tag của OCI/Docker Image là **biến tham chiếu có thể ghi đè (mutable pointer)** — hoàn toàn khác với Commit SHA bất biến! Khi `:prod-latest` hay `:21-jre` được đẩy đè bản mới lên Registry (ví dụ bản cập nhật base OS đổi phiên bản glibc/OpenSSL hoặc 1 job staging lỡ push đè `:latest`), Node cũ giữ cached layer cũ trong khi Node mới kéo về digest mới -> tạo ra **Cluster Node Drift (2 Pod cùng ReplicaSet chạy 2 binary khác nhau)**! Giải pháp chuẩn Production & SLSA Supply Chain: (1) Đóng dấu Image mọi release bằng **Immutable Git SHA / SemVer tag** (`checkout:v1.8.4-9f3a2c1`) và cấu hình Registry bật **Tag Immutability**. (2) Trong Kubernetes manifest và `FROM` Dockerfile, **pin thẳng theo SHA-256 Digest (`image@sha256:e3b0c44...`)** kèm chữ ký xác thực bằng **Cosign** trước khi Admission Controller cho phép chạy.",
    "pros": [
      "Đảm bảo 100% Reproducible Builds và tính đồng nhất tuyệt đối giữa toàn bộ các Node trong cụm (zero node drift).",
      "Ngăn chặn tấn công Supply Chain tráo đổi tag container trên Registry."
    ],
    "cons": [
      "Pin digest (`@sha256:...`) khiến việc cập nhật bản vá CVE cho base image đòi hỏi bot tự động (như Renovate/Dependabot) mở PR nâng digest định kỳ.",
      "Chuỗi digest dài kém thân thiện khi con người đọc nhanh YAML (nên giữ cả tag gợi nhớ + digest: `nginx:1.27.2@sha256:...`)."
    ],
    "practicalProof": "FROM gcr.io/distroless/java21-debian12@sha256:8f2e...\n# Bật Tag Immutability trên ECR/GAR/Harbor và verify chữ ký:\ncosign verify --key cosign.pub ghcr.io/org/checkout@sha256:...",
    "tags": [
      "SupplyChainSecurity",
      "ImageDigest",
      "Kubernetes",
      "Reproducibility",
      "Docker"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-34",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Thảm Họa Restart Dây Chuyền Do Đặt Kiểm Tra Database Bên Trong `Liveness Probe`",
    "question": "Phân tích tại sao một sự cố mạng chớp nhoáng 10 giây làm PostgreSQL chậm lại lại biến thành **sự cố mất điện hoàn toàn kéo dài 45 phút**: toàn bộ 50 Pod Spring Boot đồng loạt rơi vào `CrashLoopBackOff` và liên tục nã bão kết nối vào DB ngay cả khi DB đã hồi phục?",
    "scenarioContext": "Nhóm DevOps trỏ cả `readinessProbe` lẫn `livenessProbe` vào cùng một endpoint `/actuator/health` (mặc định có kiểm tra cả `DataSourceHealthIndicator` tới Postgres và `RedisHealthIndicator`).",
    "juniorTrap": "Tăng `failureThreshold` của Liveness Probe lên 6 lần hoặc tăng timeout kết nối DB lên 30 giây.",
    "seniorSolution": "Đây là sai lầm thiết kế Kubernetes kinh điển: **trộn lẫn ngữ nghĩa của Readiness Probe và Liveness Probe**! (1) Khi DB tạm gián đoạn 10 giây, `DataSourceHealthIndicator` trả `503 DOWN`. (2) Vì **`livenessProbe`** trỏ chung endpoint đó, Kubelet kết luận sai rằng *tiến trình JVM đã chết* và **gửi SIGKILL restart toàn bộ 50 Pod cùng lúc**! (3) Trong lúc cả 50 Pod khởi động lại đồng loạt, chúng ngốn 100% CPU Node cho JVM classloading + Spring IoC + Flyway, đồng thời 50 HikariCP pool dội bão kết nối vào DB đang yếu khiến DB tiếp tục chậm -> vòng lặp `Liveness Fail -> Kill -> Boot Storm` bất tận! Cách thiết kế chuẩn: tách biệt rõ ràng qua Spring Boot Health Groups (`/actuator/health/liveness` và `/actuator/health/readiness`): **`livenessProbe` CHỈ được phép kiểm tra sức khỏe nội bộ tiến trình JVM** (`ping`, deadlock check — **TUYỆT ĐỐI KHÔNG check DB/Redis/External API**), còn **`readinessProbe`** mới check kết nối DB/dependencies để tạm rút Pod khỏi Load Balancer Service mà KHÔNG giết Pod!",
    "pros": [
      "Khi DB bị chậm, Kubernetes chỉ tạm ngắt traffic qua `readinessProbe` và tự phục hồi tức thì ngay giây DB sống lại — 0 lần restart Pod.",
      "Tránh hoàn toàn thảm họa Boot Storm giết chết cụm CPU lẫn Database khi khôi phục."
    ],
    "cons": [
      "Nếu tất cả Pod đều fail Readiness cùng lúc khi DB lỗi nhẹ không đáng (e.g., lỗi 1 dependency phụ như Analytics DB không thiết yếu), hệ thống vẫn trả 503 toàn cụm — chỉ đưa các dependency sống còn (Critical DB) vào `readiness` group.",
      "Cần cấu hình `management.endpoint.health.probes.enabled=true` tường minh ở Spring Boot."
    ],
    "practicalProof": "management.endpoint.health.probes.enabled: true\nmanagement.endpoint.health.group.readiness.include: readinessState,db\nmanagement.endpoint.health.group.liveness.include: livenessState # KHÔNG bao gồm db/redis!",
    "tags": [
      "LivenessProbe",
      "ReadinessProbe",
      "Kubernetes",
      "CascadingFailure",
      "SpringBootActuator"
    ]
  },
  {
    "id": "Q-DOCKER-ANA-35",
    "domain": "Docker & Containerization",
    "domainCode": "DOCKER",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Ảo Tưởng Dung Lượng & Bảo Mật Khi Xóa File Ở Layer Sau (`RUN rm`) Trong OverlayFS",
    "question": "Mổ xẻ tại sao bạn đã chạy `RUN rm -rf /tmp/huge-sdk.tar.gz ~/.m2 /etc/secrets.json` ở dòng cuối Dockerfile, `docker exec` vào xem thấy file đã biến mất 100%, nhưng dung lượng Image đẩy lên Registry vẫn nặng **950 MB** và chuyên gia bảo mật vẫn trích xuất nguyên vẹn được `secrets.json`?",
    "scenarioContext": "Dockerfile viết `COPY secrets.json .` hoặc `RUN curl ... -o huge.tar.gz` ở bước trên, rồi đến lệnh `RUN rm ...` ở bước tiếp theo.",
    "juniorTrap": "Thử chạy thêm `RUN apt-get clean && rm -rf /var/lib/apt/lists/*` ở một câu `RUN` riêng biệt khác phía dưới rồi thắc mắc sao image vẫn to nguyên.",
    "seniorSolution": "Bản chất nằm ở kiến trúc **Union Filesystem (OverlayFS) Immutable Layers** của Docker/OCI: mỗi chỉ thị `COPY`/`RUN` tạo ra một **layer mới chỉ-đọc (immutable)** đóng băng vĩnh viễn tại thời điểm kết thúc lệnh đó! Khi bạn chạy `RUN rm secrets.json` ở một layer *mới* bên dưới, OverlayFS **KHÔNG hề sửa hay thu hồi dữ liệu của layer phía trên** — nó chỉ tạo ra một tệp đánh dấu ẩn (**whiteout file** `.wh.secrets.json`) trong layer mới để che giấu file đó ở góc nhìn hợp nhất (merged view). Vì vậy: (1) Dung lượng image vẫn bằng tổng tất cả layer (`COPY/curl` layer + whiteout layer = 950 MB). (2) Bất kỳ ai chạy `docker save` hoặc giải nén từng tarball layer đều đọc được nguyên văn `secrets.json` cũ! Cách xử lý chuẩn: tải, giải nén và xóa file tạm **trong CÙNG 1 lệnh `RUN ... && rm -rf ...` duy nhất**, sử dụng **Multi-Stage Build** chỉ `COPY --from=builder` đúng artifact sạch cuối cùng, và đối với thông tin nhạy cảm khi build phải dùng **`RUN --mount=type=secret`**.",
    "pros": [
      "Giảm mạnh dung lượng image thực tế trên Registry và loại bỏ hoàn toàn dấu vết file nhạy cảm khỏi mọi layer lịch sử.",
      "Dùng `dive <image>` kiểm tra trực quan hiệu quả tối ưu từng layer trước khi phát hành."
    ],
    "cons": [
      "Gộp nhiều bước cài đặt vào 1 câu lệnh `RUN` duy nhất làm giảm khả năng tái sử dụng cache giữa chừng (nên tách `COPY pom.xml` + BuildKit cache mount `--mount=type=cache` kết hợp multi-stage build).",
      "Xử lý các image legacy đã lỡ lộ secret trong layer cũ bắt buộc phải rotate secret ngay, không chỉ build đè tag mới."
    ],
    "practicalProof": "# SAI (tạo whiteout, vẫn giữ file ở layer 1): RUN curl ... && ... \n# ĐÚNG: Xóa trong cùng 1 RUN hoặc tách sang Multi-stage + BuildKit secret:\nRUN --mount=type=secret,id=npm_token npm ci && rm -rf ~/.npm",
    "tags": [
      "OverlayFS",
      "DockerLayers",
      "WhiteoutFile",
      "ImageSize",
      "ContainerSecurity"
    ]
  },
  {
    "id": "Q-SQL-ANA-31",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "PostgreSQL Parameter Sniffing / Plan Flipping (Generic Plan Sau Lần Chạy Thứ 5 Với PreparedStatement)",
    "question": "Phân tích hiện tượng cực kỳ quái dị trên PostgreSQL Production: một câu truy vấn `SELECT * FROM orders WHERE tenant_id = $1 AND status = $2` chạy bằng PreparedStatement ổn định ở **2ms trong 5 lần đầu tiên**, bỗng nhiên **từ lần thứ 6 trở đi** lại chậm lên **4,500ms (Seq Scan)** dù tham số truyền vào là `tenant_id` nhỏ ít dữ liệu?",
    "scenarioContext": "Bảng `orders` có 50 triệu dòng bị lệch phân phối cực đoan (Data Skew): `tenant_id = 1` (khách VIP) chiếm 49 triệu dòng; 999 tenant còn lại mỗi tenant chỉ có 5,000 dòng. Ứng dụng dùng JDBC PreparedStatement (ngưỡng mặc định `prepareThreshold = 5`).",
    "juniorTrap": "Thấy `Seq Scan` trên Prod rồi chạy thử câu SQL thô (literal value) trong DBeaver/pgAdmin lại thấy ra `Index Scan` mất 2ms, tưởng DB bị ma ám hoặc chạy `ANALYZE` liên tục mà không hết.",
    "seniorSolution": "Đây là cơ chế chuyển đổi **Custom Plan -> Generic Plan** của PostgreSQL Planner (cũng gặp dưới dạng Parameter Sniffing trên SQL Server)! Trong **5 lần thực thi đầu tiên** của một PreparedStatement (`prepareThreshold = 5`), Postgres lập **Custom Plan** dựa trên giá trị tham số cụ thể `$1` (thấy `tenant_id = 99` có 5k dòng -> dùng `Index Scan` mất 2ms). Đến **lần thứ 6**, Planner tạo một **Generic Plan** dùng giá trị trung bình thống kê toàn bảng (không biết `$1` là ai) — thấy mật độ trung bình cao nên ước lượng `Seq Scan` rẻ hơn `Custom Plan` trung bình -> khóa chặt toàn bộ các lần gọi tiếp theo vào **`Seq Scan` 4.5 giây** cho cả tenant nhỏ! Khắc phục chuẩn: (1) Nếu có Skew cực đoan, đặt `plan_cache_mode = force_custom_plan` ở cấp session/query hoặc dùng **`prepareThreshold=0`** trên kết nối JDBC nếu cần lập kế hoạch theo từng tham số (chỉ cho query skew, đánh đổi CPU parse nhẹ). (2) Tối ưu kiến trúc dữ liệu bằng **Partial Index** hoặc **Partitioning** tách riêng tenant khổng lồ.",
    "pros": [
      "Hiểu đúng ngưỡng `5 custom executions` giải thích và dứt điểm ngay các ca suy giảm hiệu năng đột ngột chỉ xảy ra qua JDBC PreparedStatement.",
      "Partial Index hoặc `force_custom_plan` đưa truy vấn tenant nhỏ quay về 2ms ổn định."
    ],
    "cons": [
      "Đặt `force_custom_plan` toàn cục làm mất lợi thế tiết kiệm CPU Planner cho hàng triệu query đồng đều không có data skew (nên chỉ bật cho session/statement có skew hoặc nâng cấp thống kê histogram + Partial Index).",
      "Mỗi lần lập Custom Plan vẫn tốn thêm microseconds CPU phân tích cây kế hoạch trên PostgreSQL."
    ],
    "practicalProof": "-- Kiểm tra nguyên nhân bằng EXPLAIN ANALYZE trên PREPARE statement sau 6 lần EXECUTE!\nSET plan_cache_mode = 'force_custom_plan'; -- Hoặc tạo Partial Index cho trạng thái hiếm",
    "tags": [
      "PostgreSQL",
      "GenericPlan",
      "ParameterSniffing",
      "PreparedStatement",
      "QueryPlanner"
    ]
  },
  {
    "id": "Q-SQL-ANA-32",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Mất Tối Ưu PostgreSQL HOT Update Gây Bão Index Bloat Khi Bảng Có Quá Nhiều Index",
    "question": "Mổ xẻ nguyên nhân một bảng `driver_locations` chỉ có 2 triệu dòng (lẽ ra chỉ nặng 300 MB) lại phình to lên tới **18 GB** sau 1 tuần và ghi IOPS tăng gấp 8 lần khi mỗi giây có 5,000 câu lệnh `UPDATE driver_locations SET lat = ?, lon = ?, updated_at = NOW() WHERE driver_id = ?`?",
    "scenarioContext": "Trên bảng `driver_locations`, ngoài khóa chính `(driver_id)`, team đã tạo thêm 4 index phụ trong đó có `idx_updated_at ON driver_locations(updated_at)`.",
    "juniorTrap": "Cố tăng tần suất `autovacuum` chạy liên tục mỗi giây hoặc định kỳ chạy `VACUUM FULL` khóa cứng toàn bộ bảng gây downtime.",
    "seniorSolution": "Trong PostgreSQL (khác với InnoDB update in-place), mọi `UPDATE` thực chất là **`DELETE` bản ghi cũ + `INSERT` phiên bản tuple mới** (`MVCC`). Để tránh cập nhật tất cả các Index khi chỉ sửa cột không đánh index, Postgres có cơ chế **HOT Update (Heap-Only Tuple)**: nếu phiên bản mới nằm vừa trong **cùng 1 trang Heap 8 KB** và **KHÔNG có cột nào thuộc bất kỳ Index nào bị sửa**, Postgres không cần chạm vào bất kỳ B-Tree Index nào! Ngược lại, chỉ vì bạn đánh Index lên cột `updated_at` (cột bị sửa trong MỌI câu `UPDATE`!), **100% câu lệnh UPDATE bị vô hiệu hóa HOT Update (`Non-HOT Update`)** — buộc Postgres phải chèn hàng nghìn con trỏ rác mới vào CẢ 5 B-Tree Index ở mỗi câu UPDATE -> phình Index Bloat 18 GB và bão WAL! Giải pháp: (1) Xóa ngay các index không thực sự cần trên cột hay bị `UPDATE` liên tục (chỉ giữ trên cột bất biến hoặc đưa tọa độ live sang Redis). (2) Giảm **`fillfactor = 70` (hoặc `80`)** trên bảng hay update để chừa 20–30% chỗ trống trong mỗi trang Heap 8 KB cho **HOT Update** hoạt động tối đa!",
    "pros": [
      "Khôi phục HOT Update (`fillfactor = 75` + bỏ index cột thay đổi liên tục) giúp giảm 70–90% WAL write amplification và chặn đứng Index Bloat.",
      "Giảm mạnh áp lực I/O cho quá trình `autovacuum` nền."
    ],
    "cons": [
      "Giảm `fillfactor` xuống `75` làm bảng ban đầu chiếm thêm ~25% dung lượng đĩa và Buffer Pool RAM khi quét tuần tự.",
      "Dữ liệu telemetry tọa độ tần suất cực cao vẫn phù hợp hơn nếu lưu tầng nóng ở Redis và chỉ ghi chốt chặng xuống PostgreSQL."
    ],
    "practicalProof": "-- Kiểm tra tỷ lệ n_tup_hot_upd / n_tup_upd:\nSELECT relname, n_tup_upd, n_tup_hot_upd FROM pg_stat_user_tables WHERE relname = 'driver_locations';\nALTER TABLE driver_locations SET (fillfactor = 75);",
    "tags": [
      "HOTUpdate",
      "PostgreSQL",
      "IndexBloat",
      "Fillfactor",
      "MVCC"
    ]
  },
  {
    "id": "Q-SQL-ANA-33",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Ô Nhiễm Buffer Pool (Buffer Pool Pollution) Do BI Full Table Scan Đẩy Sạch Trang Nóng Của OLTP",
    "question": "Chẩn đoán sự cố: cứ đúng 09:00 sáng khi đội Data Analyst chạy 1 câu báo cáo quét tuần tự bảng lịch sử cũ trên MySQL InnoDB, độ trễ toàn bộ API thanh toán OLTP lại tăng vọt từ 5ms lên 400ms trong suốt 30 phút tiếp theo ngay cả sau khi câu báo cáo đã chạy xong?",
    "scenarioContext": "InnoDB Buffer Pool có dung lượng 32 GB vừa đủ chứa toàn bộ working set nóng của 1 giờ giao dịch gần nhất; bảng lịch sử giao dịch năm ngoái nặng 80 GB.",
    "juniorTrap": "Thấy query lúc 9:00 chạy xong rồi mà API vẫn chậm nên kết luận vô lý là 'hiệu ứng tâm lý' hoặc tăng `innodb_buffer_pool_size` mù quáng mà không tách tải.",
    "seniorSolution": "Đây là hiện tượng **Buffer Pool Contamination / Cache Pollution**: câu báo cáo `Seq Scan` đọc 80 GB dữ liệu lịch sử nguội chạy ngang qua **InnoDB Buffer Pool (32 GB)** và đẩy sạch (evict) toàn bộ 32 GB trang B+Tree nóng của hệ thống OLTP ra khỏi RAM! Sau khi báo cáo kết thúc, mỗi request thanh toán của khách hàng gặp **Cache Miss** phải đọc từ ổ đĩa vật lý (`Disk IOPS spike`) suốt 30 phút cho tới khi Buffer Pool được 'hâm nóng' lại! (Ghi chú: InnoDB có `innodb_old_blocks_pct` / midpoint insertion list nhưng vẫn không ngăn hết khi analyst có điều kiện sort/join truy cập lặp trong vài giây; Postgres dùng Ring Buffer 256KB cho `Seq Scan` nhưng `Index Scan` phạm vi rộng vẫn có thể làm nhiễu `shared_buffers`). Giải pháp triệt để: **Tách hoàn toàn workload BI/Analytics sang Read Replica riêng biệt (hoặc OLAP ClickHouse/BigQuery)** + khóa tài khoản Analyst trên Primary DB + thiết lập `innodb_old_blocks_time = 1000`.",
    "pros": [
      "Tách Read Replica / OLAP bảo vệ tuyệt đối Buffer Pool Cache Hit Ratio (>99%) cho luồng tạo doanh thu OLTP.",
      "`innodb_old_blocks_time=1000` ngăn các trang đọc lướt 1 lần lọt lên vùng Young List của InnoDB."
    ],
    "cons": [
      "Tốn chi phí vận hành Read Replica riêng hoặc pipeline CDC sang kho dữ liệu phân tích (ClickHouse/Snowflake).",
      "Báo cáo trên Read Replica chấp nhận trễ replication vài trăm mili-giây đến vài giây so với Primary."
    ],
    "practicalProof": "SHOW ENGINE INNODB STATUS\\G -- Kiểm tra Buffer pool hit rate & Pages read/s\nSET GLOBAL innodb_old_blocks_time = 1000; -- Chống full scan đẩy trang nóng",
    "tags": [
      "BufferPool",
      "CachePollution",
      "InnoDB",
      "OLTPvsOLAP",
      "ReadReplica"
    ]
  },
  {
    "id": "Q-SQL-ANA-34",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Tại Sao `SELECT COUNT(*)` Chậm Kinh Hoàng Trên PostgreSQL MVCC (Khác Với Ước Lượng Statistics)?",
    "question": "Phân tích tại sao câu lệnh `SELECT COUNT(*) FROM orders;` trên MySQL MyISAM cũ chạy mất 1ms, nhưng trên PostgreSQL (hoặc InnoDB) lại mất tới **14 giây** và ngốn hàng GB Disk I/O khi bảng có 80 triệu dòng — và khi nào nên thay thế bằng phương án gì?",
    "scenarioContext": "Dashboard Admin tải trang chủ nào cũng bắn `SELECT COUNT(*) FROM orders` để hiện tổng số đơn hàng, làm nghẽn CPU cụm PostgreSQL mỗi lần mở trang.",
    "juniorTrap": "Thay `COUNT(*)` thành `COUNT(1)` hoặc `COUNT(id)` vì lầm tưởng `COUNT(1)` nhanh hơn, hoặc chê Postgres chậm hơn MySQL MyISAM.",
    "seniorSolution": "Dưới kiến trúc **MVCC (Multi-Version Concurrency Control)** của PostgreSQL và MySQL InnoDB, tại cùng một thời điểm có thể tồn tại nhiều transaction song song thấy số lượng dòng khác nhau — **Database KHÔNG THỂ lưu một bộ đếm `total_rows` toàn cục duy nhất** vì làm vậy sẽ tạo điểm khóa tuần tự hóa giết chết khả năng ghi song song! Do đó `SELECT COUNT(*)` bắt buộc phải đếm từng dòng hợp lệ với Snapshot hiện tại (trên Postgres phải quét toàn bộ Index + **kiểm tra `Visibility Map`** xem trang có `all-visible` chưa; nếu bảng mới cập nhật chưa Vacuum kịp, nó phải nhảy vào đọc từng trang Heap table!). Cách xử lý theo bài toán thực tế: (1) Cho phân trang UI -> bỏ đếm tổng số trang, chuyển sang **Keyset Pagination** (`hasNext` bằng `LIMIT N+1`). (2) Cho thống kê xấp xỉ -> đọc thẳng `reltuples` từ **`pg_class`** (cập nhật bởi `ANALYZE/autovacuum`, chạy trong < 0.5ms!). (3) Nếu bắt buộc chính xác từng đơn vị -> duy trì bảng **Counter Cache (hoặc Sharded Counter / Redis)** cập nhật qua Trigger/Event.",
    "pros": [
      "Thay `COUNT(*)` bằng `pg_class.reltuples` hoặc `LIMIT N+1` (Keyset) cắt giảm tải CPU từ 14 giây xuống < 1ms.",
      "Hiểu rõ MVCC Visibility Map giúp tránh bẫy tối ưu hão huyền (`COUNT(1)` vs `COUNT(*)` hoàn toàn giống nhau trong Postgres/MySQL hiện đại)."
    ],
    "cons": [
      "`pg_class.reltuples` chỉ là con số ước lượng thống kê (lệch vài % giữa các lần `autovacuum`/`analyze`).",
      "Bảng Counter Cache bằng Trigger có thể tạo contention khóa dòng nóng nếu 10,000 TPS cùng cập nhật vào 1 dòng bộ đếm duy nhất (cần Sharded Counter rows)."
    ],
    "practicalProof": "-- Đọc ước lượng cực nhanh (<1ms) thay cho Full Scan COUNT(*):\nSELECT reltuples::bigint AS approx_rows FROM pg_class WHERE relname = 'orders';",
    "tags": [
      "MVCC",
      "CountStar",
      "PostgreSQL",
      "VisibilityMap",
      "Pagination"
    ]
  },
  {
    "id": "Q-SQL-ANA-35",
    "domain": "SQL & Database Performance",
    "domainCode": "SQL",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Hiệu Ứng Domino Khóa Hàng Đợi (`AccessExclusiveLock` Queue Starvation) Khi Chạy `ALTER TABLE`",
    "question": "Chẩn đoán một thảm họa Production khó tin: một lệnh `ALTER TABLE users ADD COLUMN nickname VARCHAR(50);` (chỉ mất **2ms** thực thi metadata trên Postgres 11+) lại làm **toàn bộ website sập 503** trong 3 phút liên tiếp?",
    "scenarioContext": "Cùng thời điểm deploy có 1 báo cáo chạy chậm mất 3 phút đang giữ khóa đọc (`AccessShareLock`) trên bảng `users`. DevOps chạy `ALTER TABLE ADD COLUMN` nghĩ là tức thì nên không đặt `lock_timeout`!",
    "juniorTrap": "Nghĩ rằng `ADD COLUMN nullable` trong PostgreSQL là thao tác O(1) metadata nên chạy thoải mái bất cứ lúc nào trên bảng nóng mà không chặn ai.",
    "seniorSolution": "Mặc dù `ADD COLUMN` chỉ sửa metadata trong 2ms, PostgreSQL **VẪN BẮT BUỘC phải lấy được `AccessExclusiveLock`** trước khi sửa bảng! Quá trình xảy ra theo hiệu ứng domino như sau: (1) Báo cáo chậm 3 phút đang giữ `AccessShareLock` nên lệnh `ALTER TABLE` phải xếp hàng đứng chờ ở đầu hàng đợi khóa. (2) Vì **`AccessExclusiveLock` xung đột với MỌI khóa khác**, toàn bộ hàng nghìn query `SELECT / INSERT / UPDATE` từ API người dùng đến *sau* thời điểm đó đều **không được phép chen ngang vượt mặt `ALTER TABLE` đang chờ** — chúng bị xếp kẹt phía sau `ALTER TABLE` và treo cứng toàn bộ connection pool HikariCP trong suốt 3 phút cho đến khi báo cáo chạy xong! Khắc phục bất di bất dịch trong mọi script migration: luôn đặt **`SET lock_timeout = '2s';`** trước mọi DDL và bọc trong vòng lặp **Retry with backoff** ở tool migration (như `gh-ost` / custom script) để nếu không lấy được khóa trong 2s thì `ALTER TABLE` tự hủy ngay lập tức thay vì làm nghẽn toàn bộ API!",
    "pros": [
      "`SET lock_timeout = '2s'` triệt tiêu hoàn toàn nguy cơ hàng đợi DDL làm sập API người dùng khi gặp long-running query.",
      "An toàn khi kết hợp retry loop (thử lại 3–5 lần cách nhau vài giây vào lúc ít tải)."
    ],
    "cons": [
      "Đợt deploy migration có thể bị fail và phải chạy lại nếu đang có một batch query kéo dài đúng lúc đó chiếm bảng.",
      "Cần cấu hình luôn `statement_timeout` cho user/role chạy báo cáo để không có query nào giữ `AccessShareLock` tới 3 phút trên Primary DB."
    ],
    "practicalProof": "SET lock_timeout = '2s';\nALTER TABLE users ADD COLUMN IF NOT EXISTS nickname VARCHAR(50);",
    "tags": [
      "LockQueue",
      "AccessExclusiveLock",
      "PostgreSQL",
      "ZeroDowntimeDDL",
      "OutageRCA"
    ]
  },
  {
    "id": "Q-REDIS-ANA-31",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bão Replication Buffer Overflow & Vòng Lặp Full Resync (`PSYNC`) Trên Cụm Redis Master-Replica",
    "question": "Phân tích kịch bản một sự cố mạng ngắn khiến **Redis Replica** đứt kết nối 45 giây, sau đó toàn bộ cụm Redis (cả Master lẫn Replica) **rơi vào vòng lặp chết chóc Full Resync liên hoàn không bao giờ hồi phục** (CPU Master 100%, Disk I/O bão hòa, RAM tăng vọt)?",
    "scenarioContext": "Cụm Redis lưu 24 GB dữ liệu và nhận 40,000 lệnh ghi/giây. Cấu hình đang giữ nguyên mặc định của Redis (`repl-backlog-size 1mb`, `client-output-buffer-limit replica 256mb 64mb 60`).",
    "juniorTrap": "Thấy Replica chậm đồng bộ thì restart Replica (càng ép thực hiện lại Full Sync `BGSAVE` từ đầu!) hoặc tăng thêm nhiều Replica cùng lúc.",
    "seniorSolution": "Hai nguyên nhân kỹ thuật liên hoàn kích hoạt **Full Resync Storm**: (1) Trong 45 giây đứt mạng ở tốc độ ghi 40k ops/s (~10–20 MB/s), luồng thay đổi vượt xa kích thước vòng đệm mặc định **`repl-backlog-size 1mb`** -> khi nối lại, offset đã bị ghi đè nên Master buộc từ chối Partial Resync (`PSYNC`) và chuyển sang **Full Resync (`BGSAVE` 24 GB!)**. (2) Trong lúc Master tốn 60 giây chạy `BGSAVE` tạo file RDB 24 GB và gửi qua mạng, các lệnh ghi mới tiếp tục đổ vào **`client-output-buffer-limit replica`** (mặc định chỉ **256 MB hard / 64 MB soft trong 60s**). Buffer bị tràn -> Master **chủ động ngắt kết nối Replica** -> Replica kết nối lại -> Master lại khởi chạy `BGSAVE` tiếp theo -> vòng lặp bất tận và COW OOM! Cách xử lý chuẩn SRE: (a) Tăng **`repl-backlog-size`** lên đủ chứa 15–30 phút ghi đỉnh (ví dụ **`512mb` – `2gb`**) để đứt mạng ngắn chỉ chạy Partial Resync; (b) Mở rộng hoặc đặt `client-output-buffer-limit replica 2gb 1gb 180` cho các node chứa dữ liệu lớn; (c) Tuyệt đối không gắn nhiều Replica mới đồng thời cùng 1 phút (dùng `repl-diskless-sync` có kiểm soát).",
    "pros": [
      "Tăng `repl-backlog-size` giúp 99% các đợt chập chờn mạng dưới vài phút phục hồi tức thì bằng Partial Resync trong vài mili-giây.",
      "Nới `client-output-buffer-limit replica` ngăn vòng lặp tự hủy giữa chừng trong lúc đồng bộ RDB lớn."
    ],
    "cons": [
      "`repl-backlog-size 1gb` chiếm cố định 1 GB RAM trên Master ngay cả khi nhàn rỗi.",
      "Nới `client-output-buffer-limit` quá lớn khiến Master tốn thêm RAM nếu Replica chết treo thật sự trong vài phút."
    ],
    "practicalProof": "CONFIG SET repl-backlog-size 1073741824\nCONFIG SET client-output-buffer-limit \"replica 2147483648 1073741824 180\"",
    "tags": [
      "RedisReplication",
      "PSYNC",
      "Backlog",
      "FullResyncStorm",
      "SRE"
    ]
  },
  {
    "id": "Q-REDIS-ANA-32",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bão Thu Hồi Key Chủ Động (Active Key Expiration Storm) Làm Treo Redis Event Loop Vào Đúng 00:00",
    "question": "Điều tra nguyên nhân hệ thống Cache Redis chạy mượt mà suốt cả ngày với p99 < 1ms, nhưng cứ đúng **00:00:00 sáng** hàng đêm lại bị đứng hình **10–15 giây**, kéo theo toàn bộ API Gateway timeout hàng loạt dù lưu lượng người dùng lúc nửa đêm rất thấp?",
    "scenarioContext": "Chiến dịch đồng bộ dữ liệu ban ngày đặt lịch hết hạn cứng (`EXPIREAT` vào đúng `00:00:00` đêm hôm đó) cho 8 triệu key khuyến mãi/session.",
    "juniorTrap": "Nghĩ nguyên nhân do lúc 00:00 nhiều người vào web săn sale hoặc do CPU server bận chạy cron hệ điều hành.",
    "seniorSolution": "Bản chất nằm ở thuật toán **Active Key Expiration của Single-Threaded Event Loop Redis**: cứ mỗi 100ms (theo `hz 10`), Redis lấy ngẫu nhiên 20 key có TTL để kiểm tra; nếu thấy **> 25% số key mẫu đã hết hạn**, nó **lặp lại ngay vòng lấy mẫu đó trong cùng một tick** để dọn cho tới khi tỷ lệ hết hạn < 25% (hoặc chạm ngưỡng 25ms trong các bản mới hơn, nhưng vẫn chiếm tới **25% CPU và làm tăng jitter khủng khiếp**, cộng thêm nếu giải phóng đồng loạt 8 triệu key/BigKey mà CHƯA bật `lazyfree-lazy-expire yes`!). Khi bạn gán cứng `EXPIREAT` hàng triệu key vào cùng một giây `00:00:00`, xác suất > 25% mẫu hết hạn đạt gần 100%, khiến Event Loop Redis xoay vòng xóa key liên tục và làm nghẽn mọi lệnh đọc/ghi! Giải pháp: (1) **Bắt buộc thêm Random Jitter vào mọi TTL hàng loạt** (`TTL = baseSeconds + random(0, 600)`) để phân tán thời điểm hết hạn ra nhiều phút. (2) Bật **`lazyfree-lazy-expire yes`** để chuyển việc giải phóng bộ nhớ key hết hạn sang background bio-thread.",
    "pros": [
      "Random TTL Jitter san phẳng hoàn toàn đỉnh tải thu hồi bộ nhớ và đỉnh tái nạp cache DB (Cache Avalanche) lúc nửa đêm.",
      "`lazyfree-lazy-expire yes` bảo vệ Single-Threaded Event Loop khỏi bị block khi xóa BigKey hết hạn."
    ],
    "cons": [
      "Random Jitter khiến một số key có thể tồn tại lệch ±5–10 phút so với mốc 00:00 (nếu nghiệp vụ cần chính xác từng giây cho khuyến mãi, kiểm tra `valid_until` trong payload JSON thay vì dựa thuần vào Redis TTL!).",
      "Lazy-free giải phóng RAM chậm hơn vài mili-giây trên background thread."
    ],
    "practicalProof": "CONFIG SET lazyfree-lazy-expire yes\n// Trong code ứng dụng khi đặt TTL hàng loạt:\nlong ttlWithJitter = secondsUntilMidnight + ThreadLocalRandom.current().nextLong(0, 900);",
    "tags": [
      "ActiveExpiration",
      "CacheAvalanche",
      "TTLJitter",
      "RedisEventLoop",
      "OutageRCA"
    ]
  },
  {
    "id": "Q-REDIS-ANA-33",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Chẩn Đoán `mem_fragmentation_ratio` Trên Redis (`> 2.0` Phân Mảnh vs `< 1.0` Swap Disk Thrashing)",
    "question": "Khi chạy lệnh `INFO memory` trên Redis Production, phân tích ý nghĩa và hướng xử lý hoàn toàn trái ngược nhau giữa 2 trạng thái cực đoan: Case A báo **`mem_fragmentation_ratio: 2.85`**, còn Case B báo **`mem_fragmentation_ratio: 0.72`**?",
    "scenarioContext": "Redis server đang dùng 8 GB `used_memory` nhưng hệ điều hành báo tiến trình `redis-server` RSS ở Case A lên tới **22.8 GB** (sắp OOM node), còn ở Case B `used_memory_rss` chỉ có **5.7 GB** nhưng độ trễ mọi lệnh lại vọt lên **300ms**!",
    "juniorTrap": "Thấy chỉ số `mem_fragmentation_ratio < 1.0` tưởng là Redis đang... 'nén bộ nhớ rất tốt', hoặc ở Case A chạy lệnh `FLUSHALL` xóa sạch cache mà RSS vẫn không giảm.",
    "seniorSolution": "`mem_fragmentation_ratio = used_memory_rss (OS cấp thực tế) / used_memory (dữ liệu Redis sử dụng)`:\n- **Case A (`2.85 >> 1.5` — External Memory Fragmentation):** Xảy ra khi Redis từng chứa lượng key khổng lồ (hoặc thay đổi liên tục kích thước value khác nhau rất lớn) rồi xóa bớt nhiều key đi; bộ cấp phát `jemalloc` giữ lại các trang nhớ 4KB bị đục lỗ rải rác nên OS vẫn tính 22.8 GB RSS. **Xử lý:** Bật **`CONFIG SET activedefrag yes`** (Redis 4+) để jemalloc dồn các allocation nhỏ nằm rải rác lại và trả page trống về OS mà không cần restart (hoặc failover sang Replica khỏe).\n- **Case B (`0.72 < 1.0` — THẢM HỌA SWAP):** OS không đủ RAM vật lý cấp cho Redis (`5.7 GB RAM < 8 GB data`) nên Linux Kernel đã **đẩy một phần bộ nhớ Redis xuống ổ đĩa Swap**! Vì đọc từ ổ đĩa chậm hơn RAM hàng nghìn lần, độ trễ event loop vọt lên 300ms làm treo toàn hệ thống. **Xử lý khẩn cấp:** Tăng RAM máy chủ / giới hạn `maxmemory` thấp hơn RAM vật lý chừa chỗ cho COW, và **tắt Swap / đặt `vm.swappiness=0`** kết hợp failover sang node dư RAM!",
    "pros": [
      "Nhận diện đúng `ratio < 1.0` là thảm họa Swap Disk giúp giải cứu tức thì sự cố độ trễ 300ms.",
      "`activedefrag yes` xử lý được `ratio > 1.5` trực tuyến không downtime (Zero-Downtime Defrag)."
    ],
    "cons": [
      "`activedefrag` tiêu tốn thêm CPU trên Event Loop chính để copy dữ liệu — chỉ chạy trong ngưỡng `active-defrag-max-scan-fields` và ngưỡng `active-defrag-ignore-bytes` hợp lý.",
      "Tắt Swap khi không đặt `maxmemory` đúng chuẩn sẽ khiến Linux OOMKiller giết thẳng tiến trình Redis thay vì chạy chậm."
    ],
    "practicalProof": "redis-cli INFO memory | grep -E 'used_memory_human|used_memory_rss_human|mem_fragmentation_ratio'\nCONFIG SET activedefrag yes # Dùng cho Case A (>1.5)",
    "tags": [
      "MemoryFragmentation",
      "RedisSwap",
      "Jemalloc",
      "ActiveDefrag",
      "Observability"
    ]
  },
  {
    "id": "Q-REDIS-ANA-34",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Race Condition Giữa Cập Nhật DB Và Xóa Cache (Cache-Aside Stale Data Window)",
    "question": "Mổ xẻ lý do tại sao dù bạn đã tuân thủ khuyến nghị **'Cập nhật Database trước, rồi XÓA Cache (`DEL`) sau'** (Cache-Aside Pattern), trong môi trường đồng thời cao Redis VẪN BỊ GHI ĐÈ GIÁ TRỊ CŨ VĨNH VIỄN (Stale Cache) cho tới khi hết TTL — và cách hóa giải?",
    "scenarioContext": "Tài khoản vừa đổi giá bán sản phẩm từ 500k xuống 350k. DB đã lưu chuẩn 350k, nhưng 1 tiếng sau người dùng mở app vẫn thấy hiển thị giá cũ 500k!",
    "juniorTrap": "Đổi sang chiến lược 'Xóa Cache trước, Update DB sau' (càng dễ bị lỗi stale hơn!) hoặc `SET` trực tiếp giá trị mới đè lên Redis ngay trước khi commit DB.",
    "seniorSolution": "Hãy lần theo kịch bản xen kẽ 2 luồng (**Read Miss + Concurrent Write**) cực kỳ tinh vi: (1) Ban đầu Cache đang hết hạn (Cache Miss). Thread A (Đọc) đọc giá cũ **500k** từ DB, nhưng trước khi kịp gọi `SET cache 500k`, Thread A bị GC Pause / network chậm 100ms! (2) Trong 100ms đó, Thread B (Ghi) thực hiện xong việc **`UPDATE DB = 350k`** và chạy xong lệnh **`DEL cache`** (lúc này cache vẫn đang trống!). (3) Thread A tỉnh dậy và thực thi lệnh `SET cache 500k` bị chậm trễ đó -> **Dữ liệu cũ 500k bị ghi đè vĩnh viễn vào Cache**! Ngoài ra khi dùng Read Replica DB chậm lag, đọc ngay sau `DEL` cũng dễ nạp nhầm giá cũ từ Replica lên Cache. Giải pháp chuẩn hóa giải: (a) Luôn gắn **TTL hữu hạn** làm lưới an toàn cuối; (b) Áp dụng **Version/Timestamp Compare-And-Set trong Lua (`SET` chỉ khi `newVersion > cachedVersion`)**; (c) Với dữ liệu nhạy cảm nhất quán cao, dùng **Debezium CDC / Canal lắng nghe Binlog/WAL của DB để xóa/cập nhật Cache tuần tự theo LSN/Offset**, triệt tiêu race condition tầng ứng dụng.",
    "pros": [
      "Tách việc cập nhật Cache sang CDC Pipeline (Binlog/WAL) bảo đảm thứ tự phiên bản nhất quán với Database và có retry tự động nếu Redis tạm lỗi.",
      "Gắn version/LSN vào cache value loại bỏ hoàn toàn khả năng luồng đọc cũ ghi đè luồng ghi mới."
    ],
    "cons": [
      "Dùng CDC Pipeline để xóa cache tạo thêm độ trễ lan truyền vài chục mili-giây (Read-Your-Own-Writes của chính user vừa sửa vẫn có thể thấy dữ liệu cũ trong 50ms nếu không đọc trực tiếp DB).",
      "Tăng độ phức tạp hạ tầng so với Cache-Aside đơn giản."
    ],
    "practicalProof": "-- Lua guard chống luồng đọc chậm ghi đè version mới hơn:\nif tonumber(ARGV[2]) > tonumber(redis.call('HGET', KEYS[1], 'ver') or 0) then\n  redis.call('HSET', KEYS[1], 'val', ARGV[1], 'ver', ARGV[2])\nend",
    "tags": [
      "CacheAside",
      "RaceCondition",
      "StaleCache",
      "CDC",
      "DistributedSystems"
    ]
  },
  {
    "id": "Q-REDIS-ANA-35",
    "domain": "Redis & Caching Architecture",
    "domainCode": "REDIS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bão Chuyển Hướng `MOVED` vs `ASK` Trong Redis Cluster Khi Scale Shard Hoặc Đọc Replica",
    "question": "Phân tích sự khác biệt bản chất giữa 2 mã lỗi chuyển hướng **`MOVED`** và **`ASK`** trong Redis Cluster — và tại sao khi bật tính năng scale thêm 1 Shard mới (Resharding) lại làm độ trễ client tăng gấp 3 lần hoặc ném lỗi `TRYAGAIN` trên các Lua Script?",
    "scenarioContext": "Đội hạ tầng chạy `redis-cli --cluster reshard` di chuyển 2,000 slots sang Master mới giữa giờ cao điểm; ứng dụng dùng client cấu hình cache slot chưa kịp làm mới hoặc tắt theo dõi redirect.",
    "juniorTrap": "Tưởng `MOVED` và `ASK` giống nhau hoặc đặt `maxRedirects = 0` để chặn vòng lặp mạng, dẫn tới sập toàn bộ request ngay khi Cluster cân bằng lại slot.",
    "seniorSolution": "Hai thông điệp phản ánh 2 trạng thái di chuyển Hash Slot khác nhau trong 16,384 slots:\n1. **`MOVED <slot> <ip:port>` (Chuyển hẳn vĩnh viễn):** Slot đã di dời XONG hoàn toàn sang Node mới. Khi nhận `MOVED`, Redis Client (Lettuce/Jedis) PHẢI cập nhật lại **Cluster Topology Table cục bộ** để mọi request sau bắn thẳng sang Node mới.\n2. **`ASK <slot> <ip:port>` (Đang di dời dang dở — Migration In Progress):** Slot đang ở trạng thái `MIGRATING` ở Node cũ và `IMPORTING` ở Node mới. Một phần key đã chuyển đi, phần còn lại chưa. Node cũ trả `ASK` để hướng dẫn client gửi tạm **duy nhất 1 request hiện tại** sang Node mới kèm lệnh tiền tố **`ASKING`** (KHÔNG được phép cập nhật bảng Topology cố định!). Nếu client không gửi `ASKING` trước lệnh chính, Node mới sẽ từ chối ngược lại bằng `MOVED` tạo thành ping-pong! Đồng thời trong lúc slot đang migration, bất kỳ lệnh multi-key nào có 1 key đã chuyển sang node mới còn key kia ở node cũ sẽ ném **`TRYAGAIN Multiple keys request during rehashing`**.",
    "pros": [
      "Hiểu rõ `MOVED` vs `ASK` giúp cấu hình đúng `ClusterTopologyRefreshOptions` (Lettuce) bật adaptive refresh và `maxRedirects >= 3–5`.",
      "Lập kế hoạch Resharding vào giờ thấp điểm kèm theo dõi `TRYAGAIN` retry với backoff ở tầng client."
    ],
    "cons": [
      "Bật `ClusterTopologyRefreshOptions` refresh định kỳ quá dày (vd mỗi 1 giây) sẽ tạo tải kiểm tra `CLUSTER SLOTS`/`CLUSTER SHARDS` không cần thiết trên cụm nhiều client.",
      "Trong quá trình slot đang di dời, các multi-key operation tạm thời tăng tỷ lệ retry `TRYAGAIN`."
    ],
    "practicalProof": "// Lettuce Client Topology Adaptive Refresh cho MOVED/ASK:\nClusterTopologyRefreshOptions.builder()\n  .enableAdaptiveRefreshTrigger(RefreshTrigger.MOVED_REDIRECT, RefreshTrigger.ASK_REDIRECT)\n  .enablePeriodicRefresh(Duration.ofSeconds(30)).build();",
    "tags": [
      "RedisCluster",
      "MOVEDvsASK",
      "Resharding",
      "Lettuce",
      "DistributedCache"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-31",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bẫy Producer `kafkaTemplate.send()` (Gọi Bất Đồng Bộ Nhưng Vẫn Block HTTP Thread 60 Giây!)",
    "question": "Mổ xẻ nguyên nhân một API Controller chỉ gọi `kafkaTemplate.send(topic, payload)` (KHÔNG hề gọi `.get()` chờ phản hồi!) để đẩy log clickstream, nhưng khi 1 Kafka Broker gặp sự cố chậm đĩa, **toàn bộ Tomcat HTTP Thread Pool vẫn bị treo cứng đúng 60 giây** và làm sập cả website chính?",
    "scenarioContext": "Đội dev tin rằng `kafkaTemplate.send()` chạy hoàn toàn non-blocking bất đồng bộ, nhưng Grafana thread dump lại chỉ ra 200 HTTP worker threads đều đang bị kẹt ở `org.apache.kafka.clients.producer.BufferPool.allocate`!",
    "juniorTrap": "Thấy treo 60s tưởng do thiếu Tomcat threads (`max-threads`) hoặc quên gắn `@Async`, không đọc thuộc tính `max.block.ms` của KafkaProducer.",
    "seniorSolution": "Trong `KafkaProducer`, lệnh `send()` chỉ bất đồng bộ **chừng nào bộ đệm nội bộ (`buffer.memory`, mặc định 32 MB) còn chỗ trống và Metadata của Topic đã có sẵn**! Khi Broker chậm hoặc mất kết nối khiến `Sender` thread không rút kịp batch đi, **`RecordAccumulator` nhanh chóng đầy kín 32 MB** (hoặc khi Topic chưa có metadata lúc khởi động). Lúc đó, chính **HTTP Thread gọi `send()`** sẽ bị block đồng bộ bên trong `BufferPool.allocate()` / `waitOnMetadata()` chờ tới hết **`max.block.ms` (mặc định 60,000 ms = 60 giây!)** rồi mới chịu ném `TimeoutException` — làm chết đứng cả web server! Khắc phục chuẩn: (1) Nếu Producer ghi log/telemetry chấp nhận rớt hoặc fail-fast khi Kafka nghẽn, hạ **`max.block.ms`** xuống thấp (e.g., `1000`–`3000ms`), tăng `buffer.memory` phù hợp và bọc thêm Circuit Breaker / fallback ghi đĩa tạm; (2) Tách riêng việc gọi `send()` cho tác vụ không tối quan trọng sang một Bounded Executor có chính sách `DiscardPolicy` để không bao giờ block Tomcat HTTP thread.",
    "pros": [
      "Hạ `max.block.ms` + tách bounded executor bảo vệ 100% Tomcat HTTP Threads khỏi bị kéo chết chùm khi cụm Kafka bảo trì/suy giảm.",
      "Fail-fast trong 1–2 giây giúp Circuit Breaker mở kịp thời."
    ],
    "cons": [
      "Đặt `max.block.ms` quá thấp (vd 200ms) ở giai đoạn Broker Leader election bình thường có thể gây thất bại giả lúc metadata refresh.",
      "Tăng `buffer.memory` quá lớn trên Producer tốn RAM JVM Heap trực tiếp của ứng dụng."
    ],
    "practicalProof": "spring.kafka.producer.properties.max.block.ms: 2000\nspring.kafka.producer.buffer-memory: 67108864 # 64MB + hạ max.block.ms để fail-fast!",
    "tags": [
      "KafkaProducer",
      "MaxBlockMs",
      "BufferMemory",
      "ThreadStarvation",
      "Resilience"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-32",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Chẩn Đoán Poison Pill Livelock Trong Consumer (Không Crash Nhưng Lag Đứng Im Ở Đúng 1 Offset)",
    "question": "Điều tra sự cố trên Spring Kafka: Consumer Pod vẫn `Running`, CPU 5%, **không hề crash restart**, nhưng Consumer Lag trên Partition #3 tăng vọt lên 1 triệu tin nhắn còn `current-offset` đứng im bất động ở đúng offset `84,120` suốt 4 tiếng?",
    "scenarioContext": "Một tin nhắn JSON bị lỗi thiếu dấu ngoặc ở offset `84,120` lọt vào topic. Consumer cấu hình mặc định `DefaultErrorHandler` không có giới hạn retry hoặc đang tự bắt exception và seek lại offset.",
    "juniorTrap": "Thấy không có crash nên tưởng Consumer Pod đang xử lý chậm -> scale từ 6 Pod lên 20 Pod (vẫn 100% vô dụng vì 1 Partition chỉ gán cho 1 Consumer, 14 Pod dư ngồi chơi!).",
    "seniorSolution": "Đây là hiện tượng **Poison Pill Livelock (Vòng lặp lỗi vô tận trên 1 offset)**: hai nguyên nhân kinh điển gây ra trạng thái đứng im mà không chết: (1) Lỗi xảy ra ngay ở lớp **Deserializer** (`JsonDeserializer` / `ErrorHandlingDeserializer` không được bọc đúng cách): vòng lặp `poll()` của Kafka Consumer gọi Deserializer trước khi đưa tới code Spring Listener -> ném `SerializationException` lặp đi lặp lại vô tận trên đúng offset `84,120` (vì offset chưa bao giờ được commit!). (2) Hoặc trong listener, code tự `try/catch` ném lại exception với BackOff mặc định/không có `DeadLetterPublishingRecoverer` làm Consumer lặp vô hạn seek về `84,120`. Cách xử lý triệt để: (a) Bắt buộc bọc **`ErrorHandlingDeserializer`** quanh key/value deserializer để chuyển payload hỏng thành lỗi xử lý được thay vì kẹt ở `poll()`; (b) Gắn **`DefaultErrorHandler(new DeadLetterPublishingRecoverer(template), new FixedBackOff(1000L, 3))`** để sau tối đa 3 lần thử lại, tin nhắn độc được đẩy thẳng sang `.DLT` topic và offset `84,121` được giải phóng ngay lập tức!",
    "pros": [
      "`ErrorHandlingDeserializer` + `DeadLetterPublishingRecoverer` giải phóng luồng xử lý chỉ trong vài giây thay vì đứng hình hàng giờ.",
      "Lưu giữ nguyên vẹn raw bytes + stack trace exception trong header của bản ghi `.DLT` để điều tra sửa lỗi."
    ],
    "cons": [
      "Đẩy tin nhắn độc sang DLQ phá vỡ thứ tự nghiêm ngặt nếu các tin nhắn `84,121+` của CÙNG một `entityId` phụ thuộc vào bản ghi lỗi `84,120`.",
      "Cần dashboard cảnh báo ngay khi `.DLT` có > 0 message để không bỏ sót dữ liệu nghiệp vụ."
    ],
    "practicalProof": "spring.kafka.consumer.value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer\nspring.kafka.consumer.properties.spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer",
    "tags": [
      "PoisonPill",
      "ErrorHandlingDeserializer",
      "DLQ",
      "ConsumerLag",
      "SpringKafka"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-33",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Chẩn Đoán Bão Under-Replicated Partitions (URP) & ISR Flapping Trên Kafka Broker",
    "question": "Mổ xẻ cảnh báo `UnderReplicatedPartitions > 0` và nhật ký Broker liên tục ghi `Shrinking ISR` rồi 5 giây sau lại `Expanding ISR` (ISR Flapping) gây sụt giảm đột ngột tính sẵn sàng ghi (`NotEnoughReplicasException`) cho Producer `acks=all`?",
    "scenarioContext": "Cụm có 3 Broker (`RF=3, min.insync.replicas=2`). Cả 3 Broker đều còn sống không crash, nhưng Broker #2 liên tục bị đá ra khỏi ISR rồi vào lại suốt giờ cao điểm.",
    "juniorTrap": "Thấy `NotEnoughReplicasException` thì hạ `min.insync.replicas` từ `2` xuống `1` trên topic tài chính (đánh đổi nguy cơ mất dữ liệu đã acked!) hoặc chỉ tăng `replica.lag.time.max.ms` lên 5 phút.",
    "seniorSolution": "Cơ chế **ISR (In-Sync Replicas)** đánh dấu Follower đồng bộ với Leader dựa trên thời gian trễ tối đa **`replica.lag.time.max.ms` (mặc định 30s)**: nếu Follower không gửi kịp `FetchRequest` bắt kịp LEO (Log End Offset) của Leader trong 30 giây, Leader sẽ đá Follower đó ra khỏi ISR (`Shrinking ISR`). Hiện tượng **ISR Flapping** khi Broker vẫn sống thường xuất phát từ 3 nguyên nhân gốc ở **Broker Follower #2** (hoặc Leader): (1) **STW GC Pause** trên JVM Broker kéo dài do cấp Heap quá lớn (> 8 GB thay vì 6 GB chuẩn) khiến Follower ngưng fetch quá 30s. (2) **Disk IOPS / Page Cache Bão Hòa** trên Broker #2 (do disk hỏng chậm hoặc quá nhiều Partition/Log Compaction Cleaner chạy nặng) làm `ReplicaFetcherThread` ghi đĩa không kịp tốc độ Leader. (3) **Thiếu `num.replica.fetchers`** (mặc định = 1 thread copy chung cho mọi partition!) hoặc bão hòa băng thông NIC giữa các Broker (`inter.broker` chung card mạng với client traffic).",
    "pros": [
      "Tăng `num.replica.fetchers=4`, giữ JVM Broker Heap <= 6 GB (G1GC) và tách NIC / disk I/O giải quyết tận gốc ISR Flapping mà vẫn giữ nguyên an toàn `acks=all, min.insync.replicas=2`.",
      "Giám sát metric `ReplicaFetcherManager-MaxLag` giúp khoanh vùng đúng 1 Broker yếu thay vì đoán mò toàn cụm."
    ],
    "cons": [
      "Tăng `num.replica.fetchers` cao giúp copy nhanh hơn nhưng cũng tăng áp lực CPU/IOPS đồng thời lên Leader Broker.",
      "Đặt `replica.lag.time.max.ms` quá dài sẽ che giấu tình trạng một Replica đang tụt hậu nặng, khiến thời gian failover khi Leader chết bị kéo dài hoặc lỗi lâu hơn."
    ],
    "practicalProof": "# Kiểm tra danh sách Partition bị URP & thông số Broker:\nkafka-topics.sh --bootstrap-server broker:9092 --describe --under-replicated-partitions\n# Tối ưu Broker server.properties:\nnum.replica.fetchers=4",
    "tags": [
      "ISRFlapping",
      "UnderReplicatedPartitions",
      "KafkaBroker",
      "Durability",
      "OutageRCA"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-34",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Lỗi Đổi Cấu Trúc Topology Kafka Streams (Unintended Repartition / State Store Name Drift)",
    "question": "Phân tích tại sao một bản deploy nhỏ — chỉ **thêm 1 bước `.filter()`** vào giữa chuỗi DSL của ứng dụng **Kafka Streams** và dùng tên store mặc định — lại khiến toàn bộ Pod đang chạy nổ tung `TopologyException` / `Invalid StateStoreException` và mất sạch dữ liệu trạng thái tích lũy suốt 6 tháng?",
    "scenarioContext": "Trong quá trình nâng cấp Rolling Deployment, một số Pod cũ chạy Topology v1, số khác chạy Topology v2 trong cùng `application.id`!",
    "juniorTrap": "Chạy nhanh `kafka-streams-application-reset.sh` trên Production (làm xóa sạch toàn bộ topic trung gian & changelog, mất vĩnh viễn state 6 tháng!).",
    "seniorSolution": "Nếu bạn không đặt tên tường minh, Kafka Streams DSL tự động sinh tên nội bộ theo số thứ tự bước (`KSTREAM-AGGREGATE-STATE-STORE-0000000003` -> topic `app-KSTREAM-AGGREGATE-STATE-STORE-0000000003-changelog` và `...-repartition`). Chỉ cần **chèn thêm 1 `.filter()` hoặc đổi vị trí `.map()` ở phía trước**, bộ đếm index dịch chuyển làm toàn bộ tên Changelog Topic, Repartition Topic và Sub-topology ID **bị đổi tên thành `...0000000004`**! Hậu quả: (1) Rolling Update có 2 bản Topology khác số Sub-topology chạy chung 1 Consumer Group gây vỡ gán Partition (`TopologyException`) và sai lệch state; (2) Store mới trỏ vào changelog topic mới trống rỗng -> mất sạch trạng thái 6 tháng! Quy tắc sống còn cho Production Kafka Streams: **BẮT BUỘC đặt tên tường minh bằng `Named.as(...)`, `Materialized.as(...)`, `Grouped.as(...)`, `Joined.as(...)` cho MỌI toán tử stateful/repartition ngay từ ngày đầu**, và với các thay đổi làm thay đổi cấu trúc Sub-topology (thêm repartition mới) phải dùng **Blue/Green deploy với một `application.id` mới** thay vì rolling upgrade đè!",
    "pros": [
      "Gắn tên cố định (`Named.as`, `Materialized.as`) giữ nguyên 100% tên Changelog/Repartition Topic kể cả khi thêm/bớt bước `.filter()` stateless phía trước.",
      "Kiểm tra cấu trúc `topology.describe()` trong CI Test ngăn chặn vô tình làm dịch tên store trước khi lên Production."
    ],
    "cons": [
      "Blue/Green deploy với `application.id` mới cho các thay đổi topology phá vỡ tương thích đòi hỏi xử lý cẩn thận việc chuyển giao offset/state warm-up hoặc chấp nhận chạy song song 2 phiên bản.",
      "Code DSL dài hơn một chút do phải khai báo đầy đủ `Named.as(...)` và `Materialized.as(...)`."
    ],
    "practicalProof": "stream.filter((k, v) -> v != null, Named.as(\"filter-nulls\"))\n  .groupByKey(Grouped.as(\"group-by-account\"))\n  .aggregate(..., Materialized.as(\"account-balance-store\"));",
    "tags": [
      "KafkaStreams",
      "TopologyEvolution",
      "MaterializedAs",
      "RocksDB",
      "ProductionTrap"
    ]
  },
  {
    "id": "Q-KAFKA-ANA-35",
    "domain": "Apache Kafka & Event Streaming",
    "domainCode": "KAFKA",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Hiện Tượng Mất Zero-Copy (`sendfile`) Trên Kafka Broker Khiến CPU & Heap Tăng Đột Biến",
    "question": "Mổ xẻ nguyên nhân một cụm Kafka Broker đang phục vụ 800 MB/s cực nhẹ với CPU chỉ 15% (nhờ OS Page Cache + Zero-Copy `sendfile`), sau khi team bật mã hóa **TLS/SSL trên Broker** (hoặc tích hợp một nhóm Consumer Python/Go dùng thư viện cũ v0) thì CPU Broker lập tức vọt lên **85%**, JVM Garbage Collection chạy liên tục và băng thông đọc sụt giảm một nửa?",
    "scenarioContext": "Không hề tăng số lượng Producer hay lượng dữ liệu ghi, chỉ thay đổi cấu hình bảo mật SSL hoặc xuất hiện một dịch vụ Consumer mới kết nối vào cụm.",
    "juniorTrap": "Nghĩ rằng cứ dùng Apache Kafka thì mặc định 100% lúc nào cũng hưởng Zero-Copy `sendfile()` từ Linux Kernel thẳng ra card mạng.",
    "seniorSolution": "Lệnh hệ thống **`sendfile()` (Zero-Copy)** chỉ hoạt động khi Linux Kernel được phép đẩy **nguyên xi các byte từ Page Cache/Đĩa thẳng xuống bộ đệm NIC card mạng mà KHÔNG phải chép lên User Space JVM để sửa đổi**. Có 3 tình huống khiến Kafka Broker **âm thầm vô hiệu hóa Zero-Copy (`sendfile`)**, buộc phải đọc toàn bộ dữ liệu vào JVM Heap: (1) **Bật mã hóa TLS/SSL ngay tại JVM của Kafka Broker**: Java `SSLEngine` chạy ở User Space phải giải mã/mã hóa lại từng byte trước khi gửi qua socket -> mất sạch Zero-Copy (khắc phục: chạy TLS offload ở tầng Kernel kTLS nếu OS/JDK hỗ trợ hoặc cân nhắc mạng VPC riêng/Envoy/mTLS phần cứng dựa trên yêu cầu tuân thủ). (2) **Lệch phiên bản định dạng Message (Message Format Up/Down-conversion)**: Producer gửi bản ghi v2 (Kafka >= 0.11) nhưng Consumer dùng client quá cũ chỉ hiểu v0/v1 -> Broker buộc phải kéo toàn bộ batch lên JVM Heap để giải nén, chuyển đổi format rồi nén lại cho từng request! (3) Nén khác nhau giữa Producer codec và Topic `compression.type` ép Broker re-compress.",
    "pros": [
      "Theo dõi JMX metric `MessageConversionsTimeMs` và thống nhất phiên bản Client/Format v2 + `compression.type=producer` khôi phục tức thì Zero-Copy.",
      "Hiểu rõ chi phí thực của Broker-level TLS giúp định cỡ CPU Broker chính xác (~2–3x CPU khi bật TLS ở JVM)."
    ],
    "cons": [
      "Trong môi trường Zero-Trust bắt buộc mã hóa đầu cuối trên đường truyền, KHÔNG thể tắt TLS chỉ để lấy lại `sendfile()` — buộc phải định cỡ dư CPU cho Kafka Broker.",
      "Ép nâng cấp toàn bộ legacy Consumer client ở các team khác trong công ty đôi khi tốn thời gian điều phối."
    ],
    "practicalProof": "# Kiểm tra JMX xem Broker có đang bị ép convert message format làm mất Zero-Copy:\n# metric: kafka.network:type=RequestMetrics,name=MessageConversionsTimeMs,request=Fetch\n# Giữ topic config mặc định:\ncompression.type=producer",
    "tags": [
      "ZeroCopy",
      "Sendfile",
      "KafkaTLS",
      "MessageConversion",
      "KafkaPerformance"
    ]
  },
  {
    "id": "Q-SYS-ANA-31",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Lệch Đồng Hồ Hệ Thống (Clock Skew / NTP Step Jump) Phá Hỏng LWW & Distributed Lock",
    "question": "Phân tích hai thảm họa dữ liệu âm thầm trong hệ thống phân tán khi dựa vào đồng hồ tường (`System.currentTimeMillis()`) qua giao thức NTP: (1) Ghi đè mất dữ liệu mới hợp lệ theo chiến lược **Last-Write-Wins (LWW)**; (2) Hai Worker cùng giữ một Distributed Lock cùng lúc?",
    "scenarioContext": "Node A bị trôi đồng hồ nhanh hơn thực tế 800ms; đúng lúc đồng bộ NTP (`ntpd` step jump), đồng hồ trên Node A bị giật lùi 800ms, hoặc bản ghi trên Node B (chậm hơn 500ms) ghi sau 200ms nhưng mang timestamp nhỏ hơn Node A.",
    "juniorTrap": "Cấu hình cron `ntpdate` ép đồng bộ lại đồng hồ mỗi giờ để mọi node 'luôn khớp nhau tuyệt đối' (chính việc giật lùi đồng hồ bằng `ntpdate` lại gây vỡ logic timeout/TTL!).",
    "seniorSolution": "Đồng hồ vật lý (`Clock-of-the-Wall` / `System.currentTimeMillis()`) trên các máy chủ phân tán **KHÔNG BAO GIỜ đồng bộ tuyệt đối và KHÔNG đơn điệu (non-monotonic)** — đồng hồ trên một máy hoàn toàn có thể bị NTP kéo giật lùi! Hậu quả: (1) Trong **LWW (như Cassandra dựa timestamp client)**, Node B thực sự ghi đè cập nhật *sau* Node A về thời gian vật lý nhưng vì đồng hồ Node B chậm hơn 500ms nên mang timestamp nhỏ hơn -> bản ghi mới bị xóa sạch không dấu vết! (2) Với TTL/Timeout đo hiệu số `end - start`, nếu `currentTimeMillis()` bị giật lùi hoặc 1 node bị nhảy vọt, khóa Distributed Lock tưởng hết hạn hoặc giữ quá hạn. Giải pháp chuẩn Hệ thống Phân tán: dùng **`System.nanoTime()`** (Monotonic Clock) cho mọi đo lường thời lượng/timeout cục bộ; còn cho **sắp xếp nhân quả toàn cục (Distributed Ordering)** phải dùng **Hybrid Logical Clocks (HLC)** / **Lamport Timestamps** / **Fencing Tokens đơn điệu tăng từ Consensus (ZooKeeper/etcd/Raft)** thay vì tin tưởng đồng hồ tường!",
    "pros": [
      "Tách rạch ròi Monotonic Clock (`nanoTime`) cho elapsed duration và HLC/Fencing Token cho thứ tự phân tán giúp triệt tiêu 100% lỗi sai thứ tự do NTP jump.",
      "Dùng `chrony` chế độ slew (chỉnh tần số từ từ) thay vì step jump giữ ổn định ứng dụng."
    ],
    "cons": [
      "HLC không loại bỏ hoàn toàn 'Read Uncertainty Window' nếu `MaxOffset` phần cứng lớn — vẫn cần thiết kế giao thức xử lý read uncertainty (như CockroachDB).",
      "Không dùng được timestamp HLC thô để hiển thị trực tiếp như giờ đồng hồ tường chính xác đến microsecond."
    ],
    "practicalProof": "// Đo thời gian / timeout cục bộ: LUÔN dùng Monotonic Clock\nlong startNanos = System.nanoTime();\n// Tuyệt đối không dùng System.currentTimeMillis() cho duration hay Fencing!",
    "tags": [
      "ClockSkew",
      "NTP",
      "HLC",
      "FencingToken",
      "DistributedSystems"
    ]
  },
  {
    "id": "Q-SYS-ANA-32",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Lỗi Lệch Tầng Timeout (Cascading Timeout Mismatch) & Công Việc Ma ('Zombie Work') Tiêu Tốn CPU",
    "question": "Mổ xẻ nguyên nhân sau một đợt nghẽn mạng nhẹ, dù Client và API Gateway đã ngắt trả lỗi timeout sau **3 giây**, cụm Backend Database & Service C ở tầng sâu bên dưới vẫn tiếp tục bốc cháy CPU 100% suốt **15 phút sau** với hàng chục nghìn câu SQL chạy không công cho những người dùng đã bỏ đi?",
    "scenarioContext": "Kiến trúc gọi dây chuyền 4 tầng: `Mobile Client (timeout 3s)` -> `API Gateway (timeout 30s)` -> `OrderService (no timeout)` -> `PostgreSQL (statement_timeout = 0 / không giới hạn)`.",
    "juniorTrap": "Giảm timeout ở Mobile/API Gateway xuống 2 giây mà quên cấu hình Timeout Budget giảm dần theo chiều sâu và hủy context xuống tầng dưới.",
    "seniorSolution": "Đây là thảm họa **Inverted Timeout Hierarchy & Unbounded Zombie Work**: (1) Client ngắt kết nối ở giây thứ 3 (và có thể lập tức retry tạo request #2, #3!), nhưng API Gateway đặt timeout 30s, Service Order không đặt readTimeout, còn PostgreSQL `statement_timeout = 0` nên mọi câu truy vấn nặng vẫn **âm thầm chạy tiếp tới hàng chục phút (Zombie Work)** dù không còn ai chờ nhận kết quả! (2) Kết hợp retry từ Client biến mỗi request thành 3–5 câu SQL song song khóa lẫn nhau trên Database! Giải pháp chuẩn **Deadline Propagation**: (a) Tầng ngoài luôn có Timeout lớn hơn hoặc bao trọn tổng budget các tầng trong (`Gateway 5s` -> `Service A deadline 4s` -> `DB statement_timeout 2.5s`), tuyệt đối cấm tầng sâu đặt timeout dài hơn tầng ngoài. (b) Truyền header **`X-Request-Deadline` / gRPC Context Deadline** qua các hop: nếu deadline còn lại < 50ms thì **reject ngay tại cửa (shed work)** thay vì khởi chạy query DB vô ích.",
    "pros": [
      "Deadline Propagation + `statement_timeout` hợp lý chặt đứt tức thì Zombie Work khi client đã timeout.",
      "Ngăn chặn bão retry tích tụ làm sập Database trong thời gian dài sau sự cố mạng."
    ],
    "cons": [
      "Đặt `statement_timeout` cứng ở tầng DB cần cẩn trọng tách riêng user/connection pool cho các Batch/Report hợp lệ chạy lâu (tránh giết nhầm batch job).",
      "Hủy HTTP request giữa chừng từ client không tự hủy transaction SQL đang chạy nếu JDBC/Reactive stack không truyền `cancel()` xuống driver."
    ],
    "practicalProof": "-- Cấp phát statement_timeout chặt cho API Role vs Batch Role trên PostgreSQL:\nALTER ROLE app_api_user SET statement_timeout = '3000ms';",
    "tags": [
      "DeadlinePropagation",
      "TimeoutHierarchy",
      "ZombieWork",
      "PostgreSQL",
      "Reliability"
    ]
  },
  {
    "id": "Q-SYS-ANA-33",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Trạng Thái Hỏng Bền Vững (Metastable Failure Loop) Không Tự Hồi Phục Dù Đã Hết Đỉnh Tải",
    "question": "Phân tích hiện tượng **Metastable Failure**: lúc 20:00 Flash Sale có 1 đợt spike lưu lượng kéo dài chỉ 60 giây, nhưng đến 20:45 lưu lượng đã tụt về mức bình thường buổi tối (chỉ 20% công suất thiết kế) mà toàn bộ cụm Microservices vẫn **liên tục sập 503 không thể tự hồi phục** cho tới khi SRE khởi động lại cả cụm hoặc cắt 100% traffic?",
    "scenarioContext": "Cụm 20 Pod chạy bình thường gánh được 10k RPS. Sau đợt spike 60 giây lúc 20:00, chỉ còn 2k RPS thực từ người dùng nhưng đồ thị RPC nội bộ vọt lên 18k RPS và CPU vẫn 100%!",
    "juniorTrap": "Thấy hệ thống chưa phục hồi thì tưởng đợt Flash Sale vẫn chưa hết hoặc thêm vài Pod bằng tay (Pod mới vừa lên cũng bị bão lưu lượng đè chết ngay lập tức!).",
    "seniorSolution": "Một hệ thống rơi vào **Metastable Failure (Trạng thái cân bằng hỏng bền vững)** khi một **cơ chế khuếch đại chi phí (amplification loop)** tự nuôi sống tình trạng quá tải sau khi tác nhân kích hoạt ban đầu (spike 60s) đã biến mất! Các vòng lặp kinh điển: (1) **Retry Amplification Loop**: khi latency tăng nhẹ, mỗi tầng Retry x3 (Mobile -> Gateway -> Service A -> Service B -> `3*3*3 = 27x` tải nội bộ!), khiến 2k RPS người dùng biến thành 18k RPS nội bộ giữ CPU mãi ở 100%. (2) **Queue Backlog / Cache Miss Cold-Restart Loop**: hàng đợi đầy request cũ đã hết deadline người dùng nhưng worker vẫn cày qua từng cái, hoặc Liveness Probe giết Pod làm mất ấm Local Cache (Cold Cache -> dội tải lên DB -> DB chậm -> kill thêm Pod). Hóa giải tận gốc: (a) **Retry Budget** (tối đa 10–20% lưu lượng, chỉ retry ở 1 tầng ngoài cùng với Jitter) + **Circuit Breaker**. (b) **Priority Load Shedding** kèm hàng đợi **LIFO (CoDel)** loại bỏ request đã quá hạn tuổi thay vì FIFO xử lý xác chết.",
    "pros": [
      "Nhận diện đúng vòng lặp khuếch đại (Retry / Cold Cache / Liveness Kill) giúp SRE cắt đứt nguyên nhân trong 2 phút (vd ngắt retry/shed load) thay vì đoán mò.",
      "Áp dụng Retry Budget + CoDel/Deadline giúp hệ thống tự phục hồi về xanh mượt ngay khi đợt tải spike kết thúc."
    ],
    "cons": [
      "Phải chủ động chấp nhận trả lỗi 429/503 sớm cho một phần traffic trong 30 giây bão để bảo toàn khả năng tự phục hồi cho toàn cụm.",
      "Cần công cụ quan trắc phân tách rõ lưu lượng gốc từ User với lưu lượng Retry nội bộ."
    ],
    "practicalProof": "// Nguyên tắc phá vỡ Metastable Failure:\n// 1. Retry Budget (<=10% traffic) + 1 tầng retry duy nhất\n// 2. Load Shed request có age > deadline_ms trước khi xử lý",
    "tags": [
      "MetastableFailure",
      "RetryStorm",
      "LoadShedding",
      "SRE",
      "DistributedSystems"
    ]
  },
  {
    "id": "Q-SYS-ANA-34",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Mổ Xẻ 4 Kịch Bản Bất Nhất Dữ Liệu Khi Dual-Write Trực Tiếp (DB + Kafka / Redis Không Transaction)",
    "question": "Nhiều lập trình viên bảo rằng: 'Trong hàm `@Transactional saveOrder()`, tôi cứ lưu Postgres xong rồi dòng cuối gọi `kafkaTemplate.send()` (hoặc `redis.set()`) — nếu Kafka lỗi thì rollback DB là xong, làm gì phải dùng Outbox Pattern cho rườm rà!'. Hãy chứng minh **4 kịch bản sụp đổ gây lệch dữ liệu** của cách làm đó?",
    "scenarioContext": "Code viết: `1. db.save(order); 2. kafkaTemplate.send(...).get();` bên trong một phương thức `@Transactional` của Spring Boot.",
    "juniorTrap": "Chỉ nghĩ tới 1 trường hợp 'Kafka lỗi thì DB rollback' mà không thấy 3 kịch bản còn lại và tác hại giữ kết nối DB khi chờ mạng Kafka!",
    "seniorSolution": "Hai hệ thống khác nhau (PostgreSQL và Kafka/Redis) **không chia sẻ chung 1 Transaction Coordinator (trừ 2PC chậm chạp)** — thực hiện Dual-Write trực tiếp tạo ra **4 lỗi chí mạng**: (1) **Kafka gửi thành công, nhưng DB `commit()` thất bại ngay sau đó** (do Constraint/Serialization/DB chết ở mili-giây cuối): Event `OrderCreated` đã bay đi trừ kho/gửi hàng thật trong khi đơn hàng KHÔNG hề tồn tại trong DB (**Phantom Event**)! (2) **DB `commit()` thành công, nhưng gửi Kafka lỗi hoặc Pod bị `SIGKILL` ở giữa**: đơn hàng đã thu tiền trong DB nhưng KHÔNG bao giờ có sự kiện gửi sang Warehouse (**Lost Event**). (3) **Concurrent Reordering**: Thread 1 sửa `status=PENDING` (bị chậm trước lúc gọi Kafka), Thread 2 sửa `status=CANCELLED` và đẩy xong trước -> Kafka nhận `CANCELLED` trước `PENDING`, trạng thái đích bị đảo ngược sai sự thật! (4) **DB Connection Pool Exhaustion**: giữ khóa dòng và HikariCP DB connection nằm chờ qua mạng TCP tới Kafka/Redis làm cạn pool khi Kafka chậm! Giải pháp duy nhất bảo toàn tính nguyên tử là **Transactional Outbox (+ CDC hoặc `SKIP LOCKED`)**.",
    "pros": [
      "Transactional Outbox ghi DB + Outbox trong 1 ACID transaction duy nhất, triệt tiêu cả Phantom Event lẫn Lost Event.",
      "Tách biệt hoàn toàn thời gian giữ DB Connection khỏi độ trễ mạng Kafka/Redis."
    ],
    "cons": [
      "Transactional Outbox vẫn là bảo đảm **At-Least-Once** (có thể bắn trùng message nếu CDC/worker crash sau khi gửi Kafka trước lúc xóa/commit offset Outbox) -> Consumer vẫn phải Idempotent.",
      "Phát sinh thêm bảng Outbox + quy trình dọn dẹp hoặc Kafka Connect CDC."
    ],
    "practicalProof": "// Dual-write anti-pattern trong @Transactional -> 4 kịch bản lệch DB vs Kafka!\n// Chuẩn: 1 ACID TX lưu (orders + outbox_events) -> Debezium CDC / Outbox Relayer -> Idempotent Consumer",
    "tags": [
      "DualWrite",
      "OutboxPattern",
      "PhantomEvent",
      "DataConsistency",
      "DistributedSystems"
    ]
  },
  {
    "id": "Q-SYS-ANA-35",
    "domain": "System Design & Troubleshooting",
    "domainCode": "SYS",
    "category": "Phân Tích & Điều Tra Sự Cố",
    "theme": "Bùng Nổ Khóa Cache `Vary` Header & Rò Rỉ Dữ Liệu Cá Nhân (CDN Cache Poisoning) Trên Edge",
    "question": "Mổ xẻ hai sự cố nghiêm trọng thường gặp ở lớp CDN / Edge Caching (Cloudflare / CloudFront): (1) Tỷ lệ Cache Hit bất ngờ tụt từ 95% xuống **2%** làm sập Origin; (2) Một người dùng đăng nhập vào `/api/profile` lại nhận được JSON hồ sơ của một khách hàng hoàn toàn xa lạ?",
    "scenarioContext": "Backend vừa bổ sung header `Vary: User-Agent, Cookie, Accept-Encoding` cho toàn bộ API và bật cache CDN cho đường dẫn `/api/*` để tăng tốc độ trang.",
    "juniorTrap": "Gắn `Vary: *` (hoặc thêm cả `User-Agent`, `Cookie`) lên CDN với hy vọng CDN tự hiểu cách tách cache riêng cho từng người.",
    "seniorSolution": "Hai mặt của một vấn đề cấu hình **CDN Cache Key & Vary Header**:\n- **Thảm họa 1 (Cache Key Explosion -> Tụt Hit xuống 2% -> Sập Origin):** Đưa các header có độ đa dạng khổng lồ (**High Cardinality**) như `User-Agent` (hàng nghìn phiên bản trình duyệt/OS) hoặc `Accept-Language` thô vào `Vary` khiến mỗi URL tạo ra hàng chục nghìn phiên bản Cache Key rời rạc trên mỗi Edge PoP -> tỷ lệ Cache Miss vọt lên 98% đánh sập máy chủ Origin!\n- **Thảm họa 2 (Cross-User Data Leak / Cache Poisoning):** CDN mặc định có thể phớt lờ header `Cookie` / `Authorization` nếu cấu hình rule ép cache theo URL (`Cache Everything`). Khi quên trả `Cache-Control: private, no-store` cho dữ liệu cá nhân (`/api/profile`, `/api/wallet`), người đầu tiên đăng nhập đi qua CDN sẽ đóng băng response cá nhân của họ cho hàng triệu người tiếp theo! Chuẩn kiến trúc Edge: dữ liệu công khai dùng `Cache-Control: public, max-age=60, stale-while-revalidate=300` với `Vary` tối giản (`Accept-Encoding` được CDN tự chuẩn hóa); còn **mọi API chứa PII/Auth bắt buộc trả `Cache-Control: private, no-store`** + cấu hình CDN không bao giờ cache khi có `Authorization`/`Session` cookie.",
    "pros": [
      "Tách bạch triệt để Public Cacheable Endpoints (`public, s-maxage, stale-while-revalidate`) và Private Authenticated APIs (`private, no-store`).",
      "Chuẩn hóa `Vary` chỉ giữ yếu tố ít biến thiên bảo toàn Cache Hit Ratio > 90% bảo vệ Origin."
    ],
    "cons": [
      "Dùng `no-store` cho API cá nhân khiến mọi request đều đi về Origin (muốn cache gần user phải đẩy logic token/hydration ra Edge Worker hoặc tách dữ liệu chung vs dữ liệu riêng thành 2 API!).",
      "Quên tách API công khai với thông tin cá nhân trên cùng 1 URL buộc phải hy sinh tốc độ để bảo toàn bảo mật."
    ],
    "practicalProof": "// Public catalog API:\nCache-Control: public, s-maxage=120, stale-while-revalidate=300\nVary: Accept-Encoding\n// Authenticated / PII endpoint:\nCache-Control: private, no-store",
    "tags": [
      "CDNCaching",
      "VaryHeader",
      "CachePoisoning",
      "PII",
      "EdgeArchitecture"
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

export const ALL_INTERVIEW_QUESTIONS_240 = RAW_QUESTIONS_128;

export const ALL_INTERVIEW_QUESTIONS_280 = RAW_QUESTIONS_128;
