export interface InterviewQuestion {
  id: string;
  category: 'Core Java' | 'Spring Boot' | 'Database / JPA' | 'Concurrency & JVM' | 'Testing & QA' | 'Hạ Tầng & Security' | 'Hệ Thống & Tải Cao' | 'Kỹ Năng & Live Coding';
  level: 'Intern' | 'Fresher' | 'Junior' | 'Middle';
  question: string;
  shortAnswer: string;
  seniorDeepDive: string;
  trapWarning: string;
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // ========================================================
  // PHẦN 1: CORE JAVA (CÂU 1 - 9)
  // ========================================================
  {
    id: 'q-1',
    category: 'Core Java',
    level: 'Intern',
    question: 'Tại sao String trong Java lại bất biến (Immutable)?',
    shortAnswer: 'String là immutable vì 3 lý do sống còn: Tiết kiệm bộ nhớ (String Constant Pool), Bảo mật (chuỗi URL, user/pass không bị thay đổi ngầm trong hàm), và An toàn đa luồng (Thread-safe tự nhiên mà không cần synchronized).',
    seniorDeepDive: 'Mảng byte[] bên trong String được đánh dấu private final. Nếu String có thể thay đổi (mutable), một thread khác có thể đổi chuỗi kết nối Database sau khi đã qua bước kiểm tra quyền (Security Check), dẫn đến lỗ hổng bảo mật nghiêm trọng.',
    trapWarning: 'Phỏng vấn viên sẽ hỏi tiếp: "Vậy làm thế nào để thay đổi giá trị một String nếu cố tình?" ➔ Trả lời: Có thể dùng Reflection để can thiệp vào private field, nhưng từ Java 9+ cơ chế Java Platform Module System (JPMS) đã chặn việc này theo mặc định.'
  },
  {
    id: 'q-2',
    category: 'Core Java',
    level: 'Fresher',
    question: 'HashMap xử lý xung đột băm (Hash Collision) như thế nào?',
    shortAnswer: 'HashMap dùng kỹ thuật Chaining. Khi nhiều key có cùng chỉ số bucket, các phần tử được nối thành một LinkedList. Từ Java 8+, nếu bucket có từ 8 phần tử trở lên và tổng số bucket >= 64, nó tự động chuyển hóa thành Cây Đỏ-Đen (Red-Black Tree) để giảm độ phức tạp từ O(N) xuống O(log N).',
    seniorDeepDive: 'Java dùng thuật toán băm kép (XOR dịch phải 16 bit: h ^ (h >>> 16)) để các bit cao cũng tham gia vào việc phân phối bucket, giảm thiểu tối đa hiện tượng tụ cụm (clustering). Khi số phần tử trong cây giảm xuống dưới 6, nó sẽ tự hạ cấp (untreeify) về LinkedList để tiết kiệm bộ nhớ.',
    trapWarning: 'Phỏng vấn viên sẽ hỏi tiếp: "Nếu override equals() mà không override hashCode() thì điều gì sẽ xảy ra khi đưa vào HashMap?" ➔ Hai object giống hệt nhau sẽ rơi vào hai bucket khác nhau, khiến map.get() trả về null và gây trùng lặp dữ liệu.'
  },
  {
    id: 'q-3',
    category: 'Core Java',
    level: 'Intern',
    question: 'Phân biệt sự khác nhau giữa ArrayList và LinkedList?',
    shortAnswer: 'ArrayList dựa trên mảng động liên tục (Contiguous Array), truy cập ngẫu nhiên O(1), tận dụng tối đa CPU Cache Locality. LinkedList dựa trên các Node con trỏ kép phân tán trên Heap, chèn xóa danh sách tốn thêm bộ nhớ cho con trỏ và duyệt tốn O(N). Thực tế đi làm 99% dùng ArrayList.',
    seniorDeepDive: 'CPU nạp dữ liệu từ RAM vào L1/L2 Cache theo từng Cache Line (thường là 64 bytes). Vì ArrayList là mảng liên tục nên khi đọc 1 phần tử, các phần tử kế tiếp đã nằm sẵn trong Cache. LinkedList rải rác khắp Heap làm CPU liên tục bị Cache Miss.',
    trapWarning: 'Đừng trả lời theo sách giáo khoa cũ: "LinkedList chèn ở giữa nhanh hơn ArrayList". Thực tế để chèn vào vị trí K, LinkedList vẫn mất O(K) để duyệt tới vị trí đó!'
  },
  {
    id: 'q-4',
    category: 'Core Java',
    level: 'Intern',
    question: 'Java là Pass-by-Value hay Pass-by-Reference?',
    shortAnswer: 'Java LUÔN LUÔN là Pass-by-Value (Truyền tham trị) 100% trong mọi trường hợp, không có ngoại lệ!',
    seniorDeepDive: 'Với kiểu nguyên thủy (int, boolean), Java copy giá trị của biến. Với kiểu đối tượng (Object), Java copy "giá trị của địa chỉ tham chiếu". Do đó bạn có thể sửa thuộc tính bên trong object, nhưng nếu bạn gán object = new Object() trong hàm thì object gốc bên ngoài không hề suy chuyển.',
    trapWarning: 'Viết code hàm swap(User a, User b) trên bảng phỏng vấn: Hàm này không bao giờ đổi được 2 đối tượng của caller!'
  },
  {
    id: 'q-5',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Checked Exception khác Unchecked Exception như thế nào?',
    shortAnswer: 'Checked Exception (kế thừa từ Exception, trừ RuntimeException) buộc compiler phải kiểm tra, bắt buộc phải try-catch hoặc throws. Unchecked Exception (kế thừa từ RuntimeException) xảy ra lúc chạy, thường do lỗi logic của lập trình viên (NPE, IllegalArgumentException).',
    seniorDeepDive: 'Thiết kế hiện đại (như Spring Framework) khuyến khích dùng Unchecked Exception cho các lỗi nghiệp vụ vì nó giúp mã nguồn sạch sẽ, không làm ô nhiễm chữ ký hàm (method signature) với hàng loạt mệnh đề throws.',
    trapWarning: 'Hỏi về Error: "Error khác Exception thế nào?" ➔ Error (như OutOfMemoryError, StackOverflowError) là lỗi nghiêm trọng ở cấp JVM mà ứng dụng không nên và không thể phục hồi.'
  },
  {
    id: 'q-6',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Phân biệt map() và flatMap() trong Java Stream API?',
    shortAnswer: 'map() thực hiện ánh xạ 1-1 (biến 1 phần tử thành 1 phần tử khác, T ➔ R). flatMap() thực hiện ánh xạ 1-Nhiều và làm phẳng (Flattening) các stream lồng nhau thành một stream duy nhất (T ➔ Stream<R> ➔ R).',
    seniorDeepDive: 'Nếu bạn có List<Order>, mỗi Order có List<Item>. Gọi orders.stream().map(Order::getItems) sẽ trả về Stream<List<Item>>. Gọi orders.stream().flatMap(o -> o.getItems().stream()) sẽ trả về Stream<Item> phẳng phiu.',
    trapWarning: 'Khi nào dùng flatMap với Optional? Khi phương thức trả về một Optional lồng Optional (ví dụ: user.getProfile().getAddress()), dùng flatMap giúp tránh kiểu Optional<Optional<Address>>.'
  },
  {
    id: 'q-7',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Khi nào nên dùng orElse() và khi nào bắt buộc dùng orElseGet() trong Optional?',
    shortAnswer: 'orElse(value) LUÔN LUÔN thực thi biểu thức bên trong dù Optional có rỗng hay không. orElseGet(() -> supplier) là Lazy Evaluation, CHỈ thực thi khi Optional thực sự rỗng.',
    seniorDeepDive: 'Nếu bên trong orElse bạn gọi một hàm tốn tài nguyên như orElse(callExternalApi()), hàm đó sẽ luôn bị gọi làm chậm hệ thống và tốn chi phí vô ích. Luôn dùng orElseGet() cho các hàm tạo object nặng hoặc gọi database/API.',
    trapWarning: 'Phỏng vấn viên sẽ hỏi: "Có nên dùng opt.get() không?" ➔ Không bao giờ dùng trực tiếp nếu chưa kiểm tra isPresent(), tốt nhất thay bằng orElseThrow().'
  },
  {
    id: 'q-8',
    category: 'Core Java',
    level: 'Intern',
    question: 'Phân biệt final, finally và finalize trong Java?',
    shortAnswer: 'final là từ khóa khai báo hằng số / chặn kế thừa / chặn override. finally là khối lệnh trong try-catch luôn luôn được chạy. finalize là phương thức dọn dẹp trước khi GC thu hồi đối tượng (đã bị deprecated từ Java 9 và loại bỏ).',
    seniorDeepDive: 'Có trường hợp nào khối finally KHÔNG chạy không? Có: 1. Gọi System.exit(0). 2. JVM bị crash (chết đột ngột, cúp điện). 3. Luồng bị kill cưỡng bức ở mức OS (SIGKILL).',
    trapWarning: 'Nếu trong khối try có lệnh return và trong khối finally cũng có lệnh return thì giá trị nào được trả về? ➔ Lệnh return trong finally sẽ ghi đè và nuốt chửng return trong try!'
  },
  {
    id: 'q-9',
    category: 'Core Java',
    level: 'Junior',
    question: 'Record trong Java 16+ có những đặc điểm gì nổi bật so với Class truyền thống?',
    shortAnswer: 'Record là một class bất biến (Immutable Data Carrier) đặc biệt. Compiler tự động sinh ra: private final fields, constructor chuẩn, getters (tên hàm giống tên field, không có tiền tố "get"), equals(), hashCode() và toString().',
    seniorDeepDive: 'Record không thể kế thừa class khác (vì nó đã ngầm kế thừa java.lang.Record), nhưng có thể implement interface. Record không có setter, an toàn tuyệt đối khi dùng làm DTO và Value Object trong kiến trúc đa luồng.',
    trapWarning: 'Field trong Record có bị sửa đổi được không nếu field đó là một List mutable? ➔ Có! Dù con trỏ List là final, nội dung các phần tử bên trong List vẫn có thể bị add/remove. Để bất biến hoàn toàn, cần dùng List.copyOf() trong Compact Constructor.'
  },

  // ========================================================
  // PHẦN 2: CONCURRENCY & JVM (CÂU 10 - 15)
  // ========================================================
  {
    id: 'q-10',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Từ khóa volatile trong Java giải quyết bài toán gì?',
    shortAnswer: 'volatile giải quyết 2 bài toán sống còn trong đa luồng: 1. Tính hiển thị (Visibility - các thread luôn đọc giá trị mới nhất từ RAM chính, không đọc cache CPU). 2. Chống tái sắp xếp lệnh (Instruction Reordering - Happens-Before relationship).',
    seniorDeepDive: 'Mỗi lõi CPU có L1/L2 cache riêng. Nếu không có volatile, Thread A cập nhật biến flag = true trên L1 cache của Core 1, Thread B chạy trên Core 2 vẫn đọc giá trị cũ flag = false từ L1 của Core 2, dẫn đến vòng lặp vô tận (Infinite Loop). volatile chèn Memory Barrier (rào cản bộ nhớ) ép CPU đồng bộ hóa với RAM chính.',
    trapWarning: 'volatile CÓ đảm bảo tính nguyên tử (Atomicity) cho phép toán count++ không? ➔ KHÔNG! count++ gồm 3 bước (đọc -> cộng 1 -> ghi lại). Phải dùng AtomicInteger hoặc synchronized.'
  },
  {
    id: 'q-11',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Phân biệt synchronized và ReentrantLock?',
    shortAnswer: 'synchronized là cơ chế khóa nội tại (Implicit Lock) ở cấp độ ngôn ngữ do JVM quản lý, tự động nhả khóa khi hết block. ReentrantLock là class tường minh (Explicit Lock) của java.util.concurrent, hỗ trợ timeout (tryLock), lock công bằng (Fairness) và có thể ngắt (interruptible).',
    seniorDeepDive: 'ReentrantLock được xây dựng dựa trên AbstractQueuedSynchronizer (AQS) sử dụng vòng lặp CAS (Compare-And-Swap) không khóa (Lock-free) ở tầng kernel. synchronized từ Java 6 đã được tối ưu rất nhiều với Biased Locking, Lightweight Locking (Spinlock) và Heavyweight OS Monitor.',
    trapWarning: 'Khi dùng ReentrantLock, bắt buộc phải đặt lock.unlock() trong khối finally, nếu không xảy ra exception thì khóa sẽ bị giữ vĩnh viễn gây Deadlock toàn hệ thống!'
  },
  {
    id: 'q-12',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Bộ nhớ JVM chia thành những vùng nào? Khi nào bị OutOfMemoryError?',
    shortAnswer: 'Chia làm 5 vùng: Heap (chứa Object, dùng chung), Stack (chứa biến cục bộ & con trỏ, riêng từng thread), Metaspace (chứa metadata của Class, nằm ở Native Memory), Program Counter (PC register), và Native Method Stack.',
    seniorDeepDive: 'OutOfMemoryError có thể xảy ra ở: 1. java.lang.OutOfMemoryError: Java heap space (Heap đầy do memory leak, tạo quá nhiều object sống lâu). 2. Metaspace (nạp quá nhiều class động hoặc rò rỉ classloader). 3. Unable to create new native thread (Hết bộ nhớ OS để cấp phát 1MB stack cho thread mới).',
    trapWarning: 'StackOverflowError khác OutOfMemoryError thế nào? ➔ StackOverflowError xảy ra khi đệ quy vô tận làm vượt quá dung lượng Stack (mặc định ~1MB/thread).'
  },
  {
    id: 'q-13',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Thread Pool hoạt động như thế nào? Phân biệt corePoolSize và maximumPoolSize?',
    shortAnswer: 'Khi có task mới: 1. Nếu số thread < corePoolSize, tạo thread mới. 2. Nếu đã đủ corePoolSize, task được đẩy vào BlockingQueue. 3. Nếu hàng đợi đầy VÀ số thread < maximumPoolSize, tạo thread mới. 4. Nếu hàng đợi đầy VÀ đạt max thread, kích hoạt Rejection Policy.',
    seniorDeepDive: 'Lỗi chết người của lập trình viên là dùng Executors.newFixedThreadPool() hoặc newCachedThreadPool(). FixedThreadPool dùng LinkedBlockingQueue không giới hạn (Integer.MAX_VALUE), khi request tràn vào hàng đợi sẽ gây tràn RAM sập server. Luôn khởi tạo ThreadPoolExecutor thủ công với dung lượng hàng đợi giới hạn (ArrayBlockingQueue).',
    trapWarning: 'Có những Rejection Policy nào khi Thread Pool quá tải? ➔ 1. AbortPolicy (ném exception - mặc định). 2. CallerRunsPolicy (bắt thread gọi phải tự chạy task, giúp giảm tốc độ gửi request). 3. DiscardPolicy (bỏ qua âm thầm). 4. DiscardOldestPolicy (bỏ task cũ nhất).'
  },
  {
    id: 'q-14',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Virtual Threads (Project Loom trong Java 21) giải quyết bài toán gì?',
    shortAnswer: 'Virtual Threads là luồng ảo do JVM quản lý ở không gian người dùng (User Space), siêu nhẹ (chỉ tốn vài KB RAM so với 1MB của OS Thread). Nó cho phép một ứng dụng chạy hàng triệu luồng đồng thời theo mô hình Thread-per-Request mà không lo cạn kiệt tài nguyên.',
    seniorDeepDive: 'Khi một Virtual Thread thực hiện tác vụ I/O chặn (như gọi database hoặc HTTP), JVM sẽ tự động tháo (unmount) luồng ảo này ra khỏi OS Carrier Thread để Carrier Thread đó chạy luồng khác. Khi I/O xong, luồng ảo được gắn lại (mount) để chạy tiếp.',
    trapWarning: 'Có nên dùng Thread Pool cho Virtual Threads không? ➔ KHÔNG! Virtual Threads sinh ra để tạo và vứt đi, không cần pool. Lỗi Pinning: Tránh dùng synchronized block bên trong Virtual Thread vì nó sẽ ghim chặt vào Carrier Thread, làm mất tác dụng của Loom; hãy thay bằng ReentrantLock.'
  },

  // ==========================================
  // PHẦN 3: SPRING BOOT & REST (CÂU 15 - 22)
  // ==========================================
  {
    id: 'q-15',
    category: 'Spring Boot',
    level: 'Intern',
    question: 'Spring Bean có những Scope nào? Mặc định là gì và có Thread-safe không?',
    shortAnswer: '5 Scope chính: Singleton (mặc định), Prototype (mỗi lần inject tạo object mới), Request, Session, Application. Mặc định là Singleton và KHÔNG TỰ ĐỘNG THREAD-SAFE!',
    seniorDeepDive: 'Singleton Bean chỉ có duy nhất 1 instance trong toàn bộ ApplicationContext, được chia sẻ cho hàng ngàn HTTP request đồng thời. Do đó, nếu bạn lưu trữ dữ liệu người dùng trong biến instance của @Service, các request sẽ đọc đè dữ liệu của nhau. Bean phải luôn ở trạng thái không trạng thái (Stateless).',
    trapWarning: 'Làm thế nào để inject một Prototype Bean vào một Singleton Bean mà mỗi lần gọi đều ra instance mới? ➔ Nếu inject thông thường thì Prototype chỉ được tạo 1 lần lúc bootstrap! Cần dùng @Lookup hoặc ObjectProvider<T>.'
  },
  {
    id: 'q-16',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Vòng đời (Lifecycle) của một Spring Bean diễn ra như thế nào?',
    shortAnswer: 'Khởi tạo Constructor ➔ Inject Dependencies ➔ Gọi các Aware Interfaces (BeanNameAware, ApplicationContextAware) ➔ BeanPostProcessor (Before Initialization) ➔ @PostConstruct / InitializingBean ➔ BeanPostProcessor (After Initialization - nơi bọc Spring AOP Proxy) ➔ Sẵn sàng sử dụng ➔ @PreDestroy / DisposableBean khi shutdown.',
    seniorDeepDive: 'Spring AOP Proxy (như @Transactional, @Async) được bọc ngoài Bean ở bước postProcessAfterInitialization. Đó là lý do tại sao các phương thức gọi nội bộ trong class (Self-invocation) không kích hoạt được Transaction vì con trỏ "this" trỏ vào Bean gốc chứ không trỏ vào Proxy!',
    trapWarning: 'Trong Constructor của Bean có thể gọi các method phụ thuộc vào @Value hoặc @Autowired không? ➔ Không, vì lúc chạy Constructor thì Spring chưa kịp inject dependency vào! Hãy đưa logic đó vào method có @PostConstruct.'
  },
  {
    id: 'q-17',
    category: 'Spring Boot',
    level: 'Intern',
    question: '@SpringBootApplication cấu thành từ 3 annotation cốt lõi nào?',
    shortAnswer: '1. @SpringBootConfiguration (đánh dấu class cấu hình). 2. @EnableAutoConfiguration (kích hoạt cơ chế tự động cấu hình bean dựa trên classpath). 3. @ComponentScan (quét các package con để tìm @Component, @Service, @Repository).',
    seniorDeepDive: '@EnableAutoConfiguration hoạt động dựa trên file META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports (trước Java 3 là spring.factories). Nó sử dụng hàng loạt điều kiện @ConditionalOnClass, @ConditionalOnMissingBean để quyết định có tạo bean hay không.',
    trapWarning: 'Nếu đặt class Main ở package com.example.app.main thì có quét được các @Service ở package com.example.app.service không? ➔ Không! Vì @ComponentScan mặc định chỉ quét package chứa class Main và các package con của nó.'
  },
  {
    id: 'q-18',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Phân biệt @Controller và @RestController?',
    shortAnswer: '@Controller dùng cho ứng dụng web truyền thống (trả về tên View/Template như HTML, JSP). @RestController = @Controller + @ResponseBody, tự động serialize kết quả trả về của hàm thành dữ liệu JSON hoặc XML gửi thẳng về client.',
    seniorDeepDive: 'Khi dùng @RestController, Spring sử dụng HttpMessageConverter (mặc định là Jackson ObjectMapper) để chuyển đổi đối tượng Java sang JSON. Bạn có thể can thiệp vào quá trình này bằng Jackson Custom Serializer hoặc cấu hình ObjectMapper bean.',
    trapWarning: 'Nếu dùng @Controller mà muốn 1 method trả về JSON thì làm sao? ➔ Gắn thêm annotation @ResponseBody ngay trên method đó.'
  },
  {
    id: 'q-19',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Spring AOP hoạt động dựa trên cơ chế nào? Phân biệt JDK Dynamic Proxy và CGLIB Proxy?',
    shortAnswer: 'Spring AOP hoạt động dựa trên Proxy Pattern (tạo một đối tượng bọc ngoài để can thiệp trước/sau khi hàm chạy). JDK Dynamic Proxy chỉ tạo proxy được cho các class implement Interface. CGLIB Proxy tạo proxy bằng cách kế thừa và override method của class (sinh bytecode động).',
    seniorDeepDive: 'Từ Spring Boot 2.x+, Spring mặc định sử dụng CGLIB Proxy cho tất cả các bean (spring.aop.proxy-target-class=true). Vì CGLIB tạo subclass nên class hoặc method được đánh dấu final sẽ KHÔNG THỂ tạo proxy được (làm mất @Transactional).',
    trapWarning: 'Method private có áp dụng được @Transactional hay @Async không? ➔ Không bao giờ! Vì Proxy bên ngoài không thể override hay truy cập vào method private.'
  },
  {
    id: 'q-20',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Spring Security hoạt động như thế nào? Giải thích kiến trúc Filter Chain?',
    shortAnswer: 'Spring Security bản chất là một chuỗi các Servlet Filter (SecurityFilterChain) đứng chặn trước DispatcherServlet. Mọi request đi vào đều phải đi qua các filter kiểm tra: trích xuất token/session ➔ nạp thông tin UserDetails ➔ xác thực (Authentication) ➔ phân quyền (Authorization) ➔ lưu vào SecurityContextHolder.',
    seniorDeepDive: 'DelegatingFilterProxy là cầu nối giữa Servlet Container (Tomcat) và Spring ApplicationContext. Nó ủy quyền việc kiểm tra cho FilterChainProxy. Khi dùng JWT, ta viết một OncePerRequestFilter tùy chỉnh đứng trước UsernamePasswordAuthenticationFilter để trích xuất Bearer Token.',
    trapWarning: 'SecurityContextHolder lưu thông tin người dùng ở đâu? ➔ Mặc định lưu trong ThreadLocal (MODE_THREADLOCAL). Điều này có nghĩa là nếu bạn dùng @Async hoặc spawn thread mới, thread con sẽ không lấy được thông tin đăng nhập nếu không cấu hình SecurityContextHolderStrategy phù hợp!'
  },

  // ==========================================
  // PHẦN 4: DATABASE, JPA & HIBERNATE (CÂU 21 - 27)
  // ==========================================
  {
    id: 'q-21',
    category: 'Database / JPA',
    level: 'Fresher',
    question: 'Entity trong JPA có những trạng thái (Lifecycle States) nào?',
    shortAnswer: '4 trạng thái: 1. Transient/New (vừa new, chưa lưu DB, chưa có trong Persistence Context). 2. Managed/Persistent (đã liên kết với EntityManager, mọi thay đổi tự động update qua Dirty Checking). 3. Detached (session đóng hoặc gọi detach, không theo dõi nữa). 4. Removed (đã đánh dấu xóa).',
    seniorDeepDive: 'Cơ chế Dirty Checking: Khi một entity ở trạng thái Managed, bạn chỉ cần gọi user.setName("Mới") mà KHÔNG CẦN gọi repo.save(user). Khi transaction commit, Hibernate tự so sánh entity hiện tại với bản snapshot lúc load lên và sinh lệnh UPDATE tương ứng.',
    trapWarning: 'Gọi repo.save() trên một entity đã Managed có thừa không? ➔ Thừa! Nhưng nếu gọi trên một entity Detached thì save() (thực chất là em.merge()) sẽ copy dữ liệu sang một instance Managed mới.'
  },
  {
    id: 'q-22',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Phân biệt Optimistic Locking và Pessimistic Locking trong cơ sở dữ liệu?',
    shortAnswer: 'Pessimistic Locking (Khóa bi quan) khóa cứng dòng dữ liệu tại Database (SELECT ... FOR UPDATE), ngăn chặn mọi giao dịch khác đọc/ghi. Optimistic Locking (Khóa lạc quan) không khóa DB, dùng cột @Version để kiểm tra xung đột lúc UPDATE; nếu version bị đổi thì ném OptimisticLockException.',
    seniorDeepDive: 'Chọn khóa nào phụ thuộc vào tỉ lệ xung đột: Ứng dụng đọc nhiều ghi ít (E-commerce xem hàng, đặt đơn) dùng Optimistic Lock để đạt throughput cao. Hệ thống tài chính, mua vé ghế rạp phim, flash sale số lượng cực ít cạnh tranh cao nên dùng Pessimistic Lock hoặc Redis Distributed Lock.',
    trapWarning: 'Khi OptimisticLockException xảy ra thì ứng dụng phải làm gì? ➔ Cần bắt exception và thực hiện cơ chế Thử lại (Retry Pattern) với dữ liệu mới nhất.'
  },
  {
    id: 'q-23',
    category: 'Database / JPA',
    level: 'Fresher',
    question: 'LazyInitializationException là gì và nguyên nhân gốc rễ do đâu?',
    shortAnswer: 'Lỗi xảy ra khi bạn truy cập vào một thuộc tính liên kết LAZY (ví dụ order.getItems()) trong khi Hibernate Session (Persistence Context) đã bị đóng.',
    seniorDeepDive: 'Trong mô hình chuẩn, Transaction và Hibernate Session kết thúc ở tầng Service. Khi Controller hoặc Jackson JSON Serializer cố gọi getter của một LAZY proxy, Hibernate không còn connection nào đến DB để nạp dữ liệu nữa và nổ LazyInitializationException.',
    trapWarning: 'Có nên bật cấu hình spring.jpa.open-in-view=true (OSIV) để hết lỗi này không? ➔ Tuyệt đối KHÔNG! OSIV là anti-pattern nguy hiểm làm giữ connection database suốt thời gian render HTTP response, dễ gây cạn kiệt Connection Pool. Cách đúng là dùng DTO và JOIN FETCH ở Repository.'
  },
  {
    id: 'q-24',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Giải thích 4 cấp độ cô lập giao dịch (Transaction Isolation Levels)?',
    shortAnswer: '1. READ UNCOMMITTED: Cho phép đọc dữ liệu chưa commit (Bị Dirty Read). 2. READ COMMITTED: Chỉ đọc dữ liệu đã commit (Chặn Dirty Read, bị Non-repeatable Read). 3. REPEATABLE READ: Đảm bảo đọc cùng 1 dòng ra cùng giá trị (Chặn Non-repeatable Read, có thể bị Phantom Read). 4. SERIALIZABLE: Tuần tự hóa an toàn nhất nhưng chậm nhất.',
    seniorDeepDive: 'Mặc định: PostgreSQL và Oracle dùng READ COMMITTED; MySQL InnoDB dùng REPEATABLE READ (và dùng Next-Key Lock để chặn luôn cả Phantom Read). Isolation level càng cao thì chi phí khóa càng lớn, throughput của hệ thống càng giảm.',
    trapWarning: 'Dirty Read khác Non-repeatable Read thế nào? ➔ Dirty Read: Đọc dữ liệu của transaction khác chưa commit và sau đó bị rollback. Non-repeatable Read: Đọc 1 dòng 2 lần trong cùng transaction nhưng ra kết quả khác nhau do transaction khác đã sửa và commit ở giữa.'
  },
  {
    id: 'q-25',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Transaction Propagation: Khác biệt giữa REQUIRED và REQUIRES_NEW?',
    shortAnswer: 'REQUIRED (mặc định): Nếu đã có transaction đang chạy thì tham gia vào; nếu chưa có thì tạo mới. REQUIRES_NEW: Luôn luôn tạm dừng transaction hiện tại và tạo một transaction độc lập mới toanh.',
    seniorDeepDive: 'Trường hợp kinh điển dùng REQUIRES_NEW: Ghi Audit Log (Nhật ký kiểm toán) hoặc trừ lượt thử đăng nhập thất bại. Bạn muốn ghi nhận lịch sử vào DB ngay cả khi nghiệp vụ chính bên ngoài bị lỗi và rollback!',
    trapWarning: 'Nếu method có REQUIRES_NEW ném exception ra ngoài mà method gọi không bắt thì transaction bên ngoài có bị rollback theo không? ➔ Có! Dù là 2 transaction riêng nhưng exception vẫn văng ngược ra làm rollback cả bên ngoài.'
  },

  // ==========================================
  // PHẦN 5: TESTING & LIVE CODING (CÂU 26 - 30)
  // ==========================================
  {
    id: 'q-26',
    category: 'Testing & QA',
    level: 'Intern',
    question: 'Kim tự tháp kiểm thử (Test Pyramid) là gì?',
    shortAnswer: 'Mô hình phân bổ số lượng bài test: Tầng đáy là Unit Tests (chiếm số lượng lớn nhất ~70%, chạy nhanh tính bằng mili-giây). Tầng giữa là Integration Tests (~20%, kiểm tra tương tác giữa các module/DB). Tầng đỉnh là E2E Tests (~10%, chạy trên trình duyệt thực tế, chậm và tốn kém nhất).',
    seniorDeepDive: 'Nếu một dự án có hình "Kem ốc quế ngược" (Toàn test manual E2E mà không có Unit test), chi phí bảo trì sẽ cực lớn và thời gian chạy CI/CD sẽ kéo dài hàng tiếng đồng hồ, làm chậm tiến độ release.',
    trapWarning: 'Có nên mock hết trong Integration Test không? ➔ Không! Integration test sinh ra để kiểm tra sự kết hợp thật (với Database, Context), nếu mock hết thì nó biến thành Unit Test rồi.'
  },
  {
    id: 'q-27',
    category: 'Testing & QA',
    level: 'Fresher',
    question: 'Mockito: Làm thế nào để mock một method void hoặc method ném Exception?',
    shortAnswer: 'Với method trả về giá trị, ta dùng when(mock.method()).thenReturn(val). Với method void hoặc ném exception, ta dùng cú pháp doNothing(), doThrow(Ex.class).when(mock).method().',
    seniorDeepDive: 'Lý do method void không dùng when().thenReturn() được là vì cú pháp Java không cho phép truyền một biểu thức void vào tham số của hàm when().',
    trapWarning: 'Làm thế nào để verify thứ tự gọi các method trong Mockito? ➔ Dùng đối tượng InOrder: InOrder inOrder = inOrder(mockA, mockB); inOrder.verify(mockA).step1(); inOrder.verify(mockB).step2();'
  },
  {
    id: 'q-28',
    category: 'Kỹ Năng & Live Coding',
    level: 'Fresher',
    question: 'Khi phỏng vấn Live Coding gặp bài toán lạ hoặc bị bí thuật toán, bạn xử lý thế nào?',
    shortAnswer: 'Bình tĩnh giao tiếp với Interviewer: 1. Đặt câu hỏi làm rõ đề bài và các trường hợp biên (Edge Cases). 2. Trình bày giải pháp thô (Brute Force) trước để đảm bảo tính đúng đắn. 3. Thảo luận hướng tối ưu (dùng Hash Map, Two Pointers). 4. Nghĩ thành tiếng (Think out loud) để người phỏng vấn hiểu tư duy của mình.',
    seniorDeepDive: 'Người phỏng vấn quan sát cách bạn phản ứng trước áp lực và cách bạn hợp tác làm việc. Một ứng viên ngồi im thin thít 20 phút rồi viết ra code hoàn hảo thường bị nghi ngờ là học vẹt hoặc copy, trong khi ứng viên chủ động giao tiếp và cùng tìm ra giải pháp sẽ được đánh giá rất cao.',
    trapWarning: 'Tuyệt đối không bao giờ cắm đầu vào gõ code ngay khi vừa đọc đề xong! Luôn xác nhận input, output và độ phức tạp mong muốn trước.'
  },
  {
    id: 'q-29',
    category: 'Kỹ Năng & Live Coding',
    level: 'Junior',
    question: 'Khi bạn và Senior Developer bất đồng ý kiến về một giải pháp kỹ thuật, bạn giải quyết thế nào?',
    shortAnswer: 'Dựa trên số liệu và bằng chứng khách quan chứ không dựa trên cái tôi: 1. Lắng nghe và hiểu trọn vẹn lý do của Senior (về vận hành, thời gian release, tính mở rộng). 2. Trình bày phương án của mình kèm số liệu đo lường (Benchmark, độ phức tạp bộ nhớ, chuẩn convention). 3. Nếu vẫn chưa thống nhất, tôn trọng quyết định cuối cùng của Tech Lead để đảm bảo tiến độ dự án.',
    seniorDeepDive: 'Thể hiện phẩm chất "Disagree and Commit" (Không đồng thuận nhưng vẫn cam kết thực hiện hết mình). Đừng để mâu thuẫn kỹ thuật biến thành mâu thuẫn cá nhân làm ảnh hưởng tới văn hóa nhóm.',
    trapWarning: 'Tránh trả lời: "Em là Junior nên em cứ nghe theo Senior cho lành" (Thể hiện sự thụ động) hoặc "Em sẽ cãi tới cùng vì em chắc chắn code em tối ưu hơn" (Thể hiện cái tôi quá lớn).'
  },
  {
    id: 'q-30',
    category: 'Kỹ Năng & Live Coding',
    level: 'Fresher',
    question: 'Kể về một bug khó bạn từng gặp và cách bạn đã điều tra tìm ra nguyên nhân?',
    shortAnswer: 'Trả lời theo mô hình STAR: Nêu bối cảnh hệ thống ➔ Mô tả triệu chứng lỗi (ví dụ: memory leak hoặc thỉnh thoảng mất dữ liệu) ➔ Quá trình điều tra (đọc log stack trace, dùng breakpoint, profiling jconsole, heap dump) ➔ Tìm ra nguyên nhân gốc rễ (Root Cause) ➔ Biện pháp khắc phục và bài học rút ra để không tái phạm.',
    seniorDeepDive: 'Người phỏng vấn muốn kiểm tra tư duy gỡ lỗi (Debugging Skills) của bạn: Bạn có biết đọc log không? Có biết dùng công cụ đo lường không? Hay chỉ biết đoán mò và thêm System.out bừa bãi?',
    trapWarning: 'Đừng kể về các lỗi chính tả ngớ ngẩn (quên chấm phẩy, sai tên biến). Hãy kể về các lỗi liên quan đến logic, concurrency, transaction hoặc lỗi tích hợp bên thứ ba.'
  },

  // ==========================================
  // PHẦN 6: HẠ TẦNG, BẢO MẬT & KỸ NĂNG NÂNG CAO (CÂU 31 - 38)
  // ==========================================
  {
    id: 'q-31',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'Cấu trúc của JSON Web Token (JWT) gồm những gì và Server xác thực thế nào mà không cần query Database?',
    shortAnswer: 'JWT gồm 3 phần nối bằng dấu chấm: Header (thuật toán mã hóa), Payload (thông tin claims: userId, role, exp), và Signature (chữ ký số). Server dùng Secret Key để băm lại Header + Payload và so khớp với Signature đính kèm. Nếu khớp và chưa hết hạn, token hợp lệ 100% mà không cần chạm vào DB.',
    seniorDeepDive: 'JWT bản chất chỉ được Base64Url encode chứ KHÔNG hề được mã hóa bí mật (bất kỳ ai cũng đọc được nội dung trong Payload). Tuyệt đối không bao giờ nhét mật khẩu, số thẻ tín dụng hay dữ liệu nhạy cảm vào Payload. Signature đảm bảo tính toàn vẹn (Integrity): nếu hacker sửa bất kỳ ký tự nào trong Payload, Signature sẽ sai lệch ngay lập tức.',
    trapWarning: 'Điểm yếu chết người của JWT Stateless là gì? ➔ Rất khó thu hồi (revoke) trước khi token hết hạn nếu user bị hack hoặc đổi mật khẩu. Cần kết hợp Refresh Token lưu trong Redis dạng Blacklist/Whitelist để vô hiệu hóa khẩn cấp.'
  },
  {
    id: 'q-32',
    category: 'Spring Boot',
    level: 'Intern',
    question: 'Phân biệt mã phản hồi HTTP: 401 Unauthorized vs 403 Forbidden, và 200 OK vs 201 Created vs 204 No Content?',
    shortAnswer: '401 Unauthorized: Thiếu hoặc sai thông tin xác thực (chưa login, token sai/hết hạn). 403 Forbidden: Đã login thành công nhưng không có quyền hạn (Permission/Role) truy cập tài nguyên. 200 OK: Thành công có payload trả về. 201 Created: Tạo mới thành công (thường kèm header Location). 204 No Content: Xử lý thành công nhưng không có body (thường dùng cho DELETE).',
    seniorDeepDive: 'Khi trả về 201 Created từ API POST, chuẩn RFC khuyến nghị kèm header Location chỉ tới URI của tài nguyên vừa tạo (ví dụ: Location: /api/v1/orders/102). Dùng đúng mã trạng thái HTTP giúp client (Frontend/Mobile) xử lý luồng giao diện mượt mà và giảm thiểu code thừa kiểm tra status string.',
    trapWarning: 'Nhiều lập trình viên nghiệp dư luôn trả về HTTP 200 kèm body {"code": 401, "message": "unauthorized"}! Điều này phá vỡ chuẩn RESTful, khiến các tầng proxy, API gateway (như Kong, NGINX) không thể ghi nhận số liệu metric giám sát chính xác.'
  },
  {
    id: 'q-33',
    category: 'Hạ Tầng & Security',
    level: 'Junior',
    question: 'Mô hình Cache-Aside (Lazy Loading) là gì? Hiện tượng Cache Stampede (Thùng rác rỗng) phòng tránh ra sao?',
    shortAnswer: 'Cache-Aside: Khi đọc, ứng dụng kiểm tra Cache trước; nếu có (Cache Hit) thì trả về ngay; nếu không (Cache Miss) thì query DB, lưu kết quả vào Cache rồi trả về. Khi ghi, cập nhật DB trước rồi XÓA (Evict) key trong Cache. Cache Stampede xảy ra khi 1 key nóng hết hạn cùng lúc hàng ngàn request ùa vào DB, khắc phục bằng Mutex Lock hoặc gia hạn TTL ngẫu nhiên (Jitter).',
    seniorDeepDive: 'Tại sao khi cập nhật DB ta chọn XÓA cache thay vì CẬP NHẬT cache? Vì nếu có 2 luồng ghi đồng thời, luồng 1 ghi DB trước, luồng 2 ghi DB sau, nhưng luồng 1 lại cập nhật Cache sau luồng 2 (do mạng trễ), dẫn đến Cache chứa dữ liệu rác cũ vĩnh viễn! Xóa key giúp tránh hoàn toàn xung đột này.',
    trapWarning: 'Phân biệt Cache Penetration vs Cache Avalanche: Penetration: Hacker liên tục query các ID không hề tồn tại trong hệ thống (DB lẫn Cache đều không có) ➔ Khắc phục bằng Bloom Filter hoặc lưu key rác với TTL ngắn (1-2 phút). Avalanche: Hàng loạt key cache cùng hết hạn tại một thời điểm ➔ Khắc phục bằng cách cộng thêm ngẫu nhiên vài phút (Random TTL Jitter).'
  },
  {
    id: 'q-34',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'Tại sao nên dùng Docker Multi-stage Build khi đóng gói ứng dụng Spring Boot?',
    shortAnswer: 'Để tối ưu dung lượng Image từ hàng GB xuống chỉ còn 100-150MB và nâng cao bảo mật: Stage 1 (Build) dùng image Maven/Gradle đầy đủ để compile và đóng gói file .jar; Stage 2 (Runtime) chỉ dùng image JRE tối giản (như Eclipse Temurin JRE Alpine) và copy file .jar từ Stage 1 sang.',
    seniorDeepDive: 'Multi-stage build loại bỏ toàn bộ mã nguồn nguồn .java, dependencies Maven (.m2 repository), trình biên dịch javac và các công cụ dòng lệnh thừa khỏi môi trường Production. Điều này vừa tăng tốc độ tải image lên Kubernetes, vừa thu hẹp diện tích tấn công (Attack Surface) của hacker.',
    trapWarning: 'Có nên chạy container Java dưới quyền user root không? ➔ Tuyệt đối không! Luôn tạo một user không đặc quyền (ví dụ: RUN addgroup -S appgroup && adduser -S appuser -G appgroup) và khai báo USER appuser trong Dockerfile.'
  },
  {
    id: 'q-35',
    category: 'Kỹ Năng & Live Coding',
    level: 'Fresher',
    question: 'Phân biệt git merge và git rebase? Quy tắc vàng khi nào tuyệt đối KHÔNG được rebase?',
    shortAnswer: 'git merge: Gộp 2 nhánh lại bằng cách tạo ra 1 "merge commit" mới, bảo toàn lịch sử đầy đủ theo đúng trình tự thời gian. git rebase: Viết lại lịch sử bằng cách chuyển gốc nhánh của bạn lên đỉnh của nhánh đích, tạo lịch sử commit thẳng tắp tuyến tính. Quy tắc vàng: TUYỆT ĐỐI KHÔNG rebase trên các nhánh dùng chung (Public/Shared Branches như main, develop).',
    seniorDeepDive: 'Nếu bạn rebase một commit đã được push lên nhánh remote dùng chung, các đồng nghiệp khác kéo về sẽ bị lệch commit hash hoàn toàn và gặp xung đột dây chuyền. Rebase chỉ an toàn trên các nhánh tính năng cá nhân (local feature branches) để gom commit (Squash) cho gọn gàng trước khi tạo Pull Request.',
    trapWarning: 'Khi gặp conflict trong lúc rebase, làm thế nào? ➔ Sửa file conflict, chạy git add <file>, sau đó chạy git rebase --continue (TUYỆT ĐỐI KHÔNG dùng git commit).'
  },
  {
    id: 'q-36',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Phân biệt Clustered Index và Non-Clustered (Secondary) Index trong Database?',
    shortAnswer: 'Clustered Index: Sắp xếp vật lý thực tế của dữ liệu trên ổ cứng theo thứ tự của index (mỗi bảng chỉ có DUY NHẤT 1 Clustered Index, thường là Khóa chính Primary Key). Non-Clustered Index: Bảng mục lục riêng biệt trỏ tới địa chỉ của dữ liệu hoặc trỏ tới Clustered Key.',
    seniorDeepDive: 'Trong MySQL InnoDB, Primary Key là Clustered Index (B+Tree). Các Secondary Index lưu giá trị của Primary Key tại Node lá. Do đó, khi bạn tìm kiếm bằng Secondary Index mà query lấy cả các cột không có trong index, Database phải thực hiện thao tác "Bookmark Lookup" (tra cứu thêm một lần nữa vào Clustered Index) để lấy toàn bộ dòng dữ liệu.',
    trapWarning: 'Hiện tượng "Covering Index" là gì? ➔ Là khi tất cả các cột được yêu cầu trong câu SELECT đều nằm trọn vẹn trong Non-Clustered Index. Lúc này DB không cần Lookup vào Clustered Table nữa, tốc độ truy vấn tăng vọt!'
  },
  {
    id: 'q-37',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Spring Security Filter Chain hoạt động như thế nào và JwtAuthenticationFilter được đặt ở vị trí nào?',
    shortAnswer: 'Spring Security hoạt động dựa trên một chuỗi các bộ lọc Servlet (SecurityFilterChain). Mỗi request đi qua lần lượt các Filter trước khi tới được Controller. JwtAuthenticationFilter do ta tự viết thường được đặt TRƯỚC UsernamePasswordAuthenticationFilter (dùng .addFilterBefore()).',
    seniorDeepDive: 'Trong JwtAuthenticationFilter (kế thừa OncePerRequestFilter): 1. Lấy header Authorization: Bearer <token>. 2. Verify chữ ký JWT. 3. Trích xuất username và roles. 4. Tạo đối tượng UsernamePasswordAuthenticationToken và nạp vào SecurityContextHolder.getContext().setAuthentication(auth). Khi đó Spring coi như người dùng đã đăng nhập hợp lệ.',
    trapWarning: 'Tại sao phải dùng OncePerRequestFilter thay vì GenericFilterBean? ➔ OncePerRequestFilter đảm bảo filter chỉ thực thi DUY NHẤT 1 lần cho mỗi request, kể cả khi request được dispatch nội bộ (như forward sang trang xử lý lỗi /error).'
  },
  {
    id: 'q-38',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Java 8 Stream: Khác biệt giữa Intermediate Operation và Terminal Operation? Cơ chế Lazy Evaluation hoạt động ra sao?',
    shortAnswer: 'Intermediate Operation (filter, map, sorted, limit): Trả về một Stream mới và KHÔNG thực thi ngay lập tức (Lazy). Terminal Operation (collect, count, forEach, findFirst, reduce): Kích hoạt toàn bộ luồng xử lý và kết thúc Stream, trả về kết quả cuối cùng hoặc void.',
    seniorDeepDive: 'Nhờ Lazy Evaluation, Stream tối ưu hóa hiệu năng bằng Short-Circuiting và Loop Fusion: ví dụ stream.filter(...).map(...).findFirst(), Stream chỉ duyệt từng phần tử qua cả filter và map, khi tìm thấy phần tử thỏa mãn đầu tiên thì DỪNG NGAY LẬP TỨC chứ không duyệt hết toàn bộ danh sách 1 triệu phần tử như vòng lặp for truyền thống.',
    trapWarning: 'Stream trong Java có thể dùng lại (reuse) lần thứ 2 được không? ➔ Tuyệt đối KHÔNG! Khi một Terminal Operation đã chạy xong, Stream đã bị đóng (consumed). Nếu cố tình gọi tiếp thao tác khác trên Stream đó, JVM sẽ ném ra IllegalStateException: "stream has already been operated upon or closed".'
  },
  {
    id: 'q-39',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Virtual Threads (Project Loom trong Java 21) hoạt động như thế nào và khác Platform Threads (OS Threads) ra sao?',
    shortAnswer: 'Platform Thread ánh xạ 1:1 với kernel thread của OS, tốn ~1MB bộ nhớ stack và đắt đỏ khi context switch. Virtual Thread là các green thread do JVM quản lý trên user-space, cực kỳ nhẹ (~vài KB), cho phép tạo hàng triệu luồng đồng thời mà không nghẽn OS.',
    seniorDeepDive: 'Khi một Virtual Thread gặp I/O chặn (như đọc DB, gọi HTTP), JVM "unmount" (tháo rời) nó khỏi Carrier Thread (ForkJoinPool worker) và chuyển Carrier Thread đó sang phục vụ Virtual Thread khác. Khi I/O hoàn tất, Virtual Thread được "mount" trở lại. Nhờ đó giữ được mô hình đồng bộ dễ đọc (thread-per-request) mà vẫn đạt thông lượng (throughput) ngang ngửa WebFlux phản ứng!',
    trapWarning: 'Có nên dùng Thread Pool (Executors.newFixedThreadPool) cho Virtual Threads không? ➔ Tuyệt đối KHÔNG! Virtual Threads sinh ra để tạo và vứt đi (ephemeral), pool hóa chúng là anti-pattern. Dùng Executors.newVirtualThreadPerTaskExecutor(). Cẩn trọng với hiện tượng Pinning Thread khi dùng synchronized block cũ (hãy đổi sang ReentrantLock).'
  },
  {
    id: 'q-40',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Phân biệt Optimistic Locking (Khóa lạc quan) và Pessimistic Locking (Khóa bi quan)? Khi nào dùng loại nào?',
    shortAnswer: 'Optimistic Locking: Giả định ít khi xảy ra xung đột, dùng cột version số nguyên để kiểm tra lúc commit; nếu version bị thay đổi bởi luồng khác thì ném OptimisticLockException. Pessimistic Locking: Khóa chặt dòng dữ liệu ngay từ lúc đọc (SELECT ... FOR UPDATE), bắt các luồng khác phải xếp hàng chờ.',
    seniorDeepDive: 'Optimistic Locking không khóa database nên thông lượng cực cao, phù hợp cho hệ thống có tần suất đọc nhiều hơn ghi (tỉ lệ 9:1 như cập nhật thông tin user, sửa bài viết). Pessimistic Locking bắt buộc dùng khi tần suất tranh chấp cực cao và hậu quả sai sót rất nghiêm trọng (như giật vé xem phim, flash-sale trừ tồn kho còn đúng 1 sản phẩm cuối cùng, giao dịch trừ số dư ví điện tử).',
    trapWarning: 'Làm thế nào để xử lý khi dính OptimisticLockException? ➔ Bắt exception này và cấu hình cơ chế tự động thử lại (Retry Pattern với Spring Retry @Retryable) tối đa 3-5 lần trước khi báo lỗi cho người dùng.'
  },
  {
    id: 'q-41',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Vòng đời (Lifecycle) của một Spring Bean diễn ra như thế nào? PostConstruct và PreDestroy chạy lúc nào?',
    shortAnswer: '1. Đọc BeanDefinition ➔ 2. Gọi Constructor khởi tạo instance ➔ 3. Inject dependencies (Setter/Field/Constructor) ➔ 4. Các BeanPostProcessor (beforeInit) ➔ 5. @PostConstruct / afterPropertiesSet() ➔ 6. Các BeanPostProcessor (afterInit - tạo Dynamic Proxy cho @Transactional) ➔ 7. Bean sẵn sàng hoạt động ➔ 8. Khi ứng dụng tắt: @PreDestroy / destroy().',
    seniorDeepDive: 'Cực kỳ lưu ý ở bước BeanPostProcessor afterInitialization: Đây là nơi Spring tạo ra CGLIB hoặc JDK Dynamic Proxy bao quanh bean của bạn để xử lý AOP (@Transactional, @Async, @Cacheable). Nếu bạn gọi một method @Transactional từ bên trong chính hàm @PostConstruct, transaction sẽ KHÔNG hoạt động vì lúc đó proxy chưa hoàn tất thiết lập!',
    trapWarning: 'Hỏi về Bean Scopes: "Singleton bean inject vào Prototype bean thì có vấn đề gì?" ➔ Ngược lại: Prototype bean inject vào Singleton bean chỉ được khởi tạo DUY NHẤT 1 lần lúc startup (mất tính chất prototype)! Muốn mỗi lần gọi sinh instance mới, phải dùng @Lookup method injection hoặc ObjectProvider<T>.'
  },
  {
    id: 'q-42',
    category: 'Hạ Tầng & Security',
    level: 'Junior',
    question: 'Lỗ hổng CSRF (Cross-Site Request Forgery) và XSS (Cross-Site Scripting) khác nhau thế nào? Cách phòng chống chuẩn Production?',
    shortAnswer: 'XSS: Kẻ tấn công tiêm mã JavaScript độc hại vào trang web để đánh cắp token hoặc dữ liệu người dùng. CSRF: Kẻ tấn công lừa trình duyệt của người dùng gửi một request hợp lệ kèm Cookie đã đăng nhập tới server mà người dùng không hề hay biết.',
    seniorDeepDive: 'Chống XSS: Luôn escape HTML ở output, dùng Content Security Policy (CSP) header, và lưu JWT vào Cookie HttpOnly (chặn JS đọc). Chống CSRF: Khi dùng Cookie auth, bắt buộc set cờ SameSite=Strict/Lax trên Cookie, kết hợp CSRF Token (Synchronizer Token Pattern) hoặc chuyển sang dùng Bearer Token trong header Authorization (CSRF không thể tự động gắn custom header).',
    trapWarning: 'Tại sao API RESTful thuần túy dùng JWT trong header Authorization lại có thể tắt csrf().disable()? ➔ Vì kẻ tấn công trên trang web độc hại của họ không thể ép trình duyệt tự động gửi header Authorization: Bearer <token> của domain khác sang server của bạn (khác với Cookie tự động bị đính kèm).'
  },
  {
    id: 'q-43',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Từ khóa volatile trong Java có tác dụng gì? Nó có đảm bảo tính Thread-Safe cho phép toán cộng dồn (count++) không?',
    shortAnswer: 'volatile đảm bảo tính nhìn thấy (Visibility) giữa các luồng: biến luôn được đọc và ghi trực tiếp từ RAM chính chứ không lưu trong CPU Cache riêng của từng core, đồng thời ngăn chặn trình biên dịch đổi thứ tự lệnh (Instruction Reordering). Tuy nhiên, volatile KHÔNG đảm bảo tính nguyên tử (Atomicity), do đó count++ VẪN BỊ RACE CONDITION!',
    seniorDeepDive: 'Phép toán count++ thực chất bao gồm 3 thao tác bytecode riêng biệt: 1. Đọc count từ RAM vào thanh ghi CPU ➔ 2. Tăng giá trị lên 1 ➔ 3. Ghi giá trị mới trở lại RAM. Nếu 2 luồng cùng đọc giá trị 10 cùng lúc, cả 2 sẽ cùng tính ra 11 và ghi đè nhau, kết quả bị mất mát dữ liệu. Để an toàn tính đếm, phải dùng AtomicInteger (sử dụng lệnh phần cứng CAS - Compare-And-Swap) hoặc synchronized.',
    trapWarning: 'Volatile thường được áp dụng trong bài toán thực tế nào? ➔ Dùng cho cờ dừng luồng (boolean running flag) hoặc trong Double-Checked Locking khi cài đặt mẫu Singleton an toàn đa luồng.'
  },
  {
    id: 'q-44',
    category: 'Hạ Tầng & Security',
    level: 'Junior',
    question: 'Outbox Pattern trong Microservices giải quyết bài toán gì? Tại sao không nên vừa ghi DB vừa gửi Kafka trong cùng một hàm?',
    shortAnswer: 'Giải quyết bài toán "Dual Write" (Ghi kép): Đảm bảo tính nhất quán dữ liệu giữa việc lưu bản ghi vào Database và bắn thông điệp sang Kafka/RabbitMQ mà không thể dùng 2PC (Two-Phase Commit) chậm chạp.',
    seniorDeepDive: 'Nếu bạn ghi DB thành công nhưng server bị sập điện ngay trước khi kịp gửi Kafka ➔ Dữ liệu DB có nhưng bên ngoài không nhận được event. Ngược lại, nếu gửi Kafka trước rồi ghi DB sau, nhưng DB bị lỗi rollback ➔ Event đã bắn đi trong khi DB không có dữ liệu (Ghost Event). Outbox Pattern: Lưu event vào một bảng outbox_events nằm trong CÙNG TRANSACTION với bảng nghiệp vụ (ACID bảo toàn 100%). Một tiến trình Debezium (CDC - Change Data Capture) hoặc Worker quét bảng outbox này và gửi sang Kafka an toàn.',
    trapWarning: 'Làm thế nào để đảm bảo Worker outbox không bắn tin nhắn trùng lặp? ➔ Hệ thống phân tán luôn tuân thủ nguyên tắc "At-least-once delivery" (giao tin nhắn ít nhất 1 lần). Do đó Consumer phía nhận bắt buộc phải thiết kế tính Bất Khả Biến (Idempotent Consumer).'
  },
  {
    id: 'q-45',
    category: 'Testing & QA',
    level: 'Junior',
    question: 'Tại sao không nên dùng Mockito để mock toàn bộ mọi thứ trong Integration Test? Khi nào dùng MockMvc vs TestRestTemplate vs WebTestClient?',
    shortAnswer: 'Mock quá nhiều biến bài test thành "tự biên tự diễn": Code của bạn pass vì bạn tự định nghĩa hành vi giả, nhưng khi ghép nối thật với DB hoặc mạng thì toang. MockMvc kiểm tra Controller trong Spring Context không bật port mạng; TestRestTemplate mở port mạng thật kiểm tra toàn bộ server Tomcat; WebTestClient dùng cho WebFlux non-blocking.',
    seniorDeepDive: 'Quy tắc kim tự tháp kiểm thử: Mockito chỉ nên dùng cho Unit Test ở tầng Service để cô lập logic nghiệp vụ. Ở tầng Integration Test, hãy dùng Testcontainers để nạp Database PostgreSQL/MySQL và Redis thật, chỉ mock các dịch vụ thanh toán bên ngoài (bằng WireMock) mà ta không thể kiểm soát sandbox.',
    trapWarning: 'Sự khác biệt giữa @Mock và @MockBean trong Spring Test? ➔ @Mock là của Mockito thuần túy, khởi tạo bù nhìn cực nhanh; @MockBean là của Spring Boot Test, nó thay thế bean thật trong ApplicationContext của Spring bằng một con mock và làm ApplicationContext bị bẩn (Dirty Context), khiến việc chạy test suite bị chậm đi nếu lạm dụng.'
  },
  // ========================================================
  // PHẦN 8: HỆ THỐNG CHỊU TẢI CAO & SYSTEM DESIGN THỰC CHIẾN (CÂU 46 - 75)
  // ========================================================
  {
    id: 'q-46',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Tại sao tuyệt đối không dùng Cron Job để quét và hủy đơn hàng quá hạn thanh toán trong hệ thống thương mại điện tử lớn?',
    shortAnswer: 'Cron Job quét DB (SELECT * FROM orders WHERE status = "PENDING" AND created_at < NOW() - 15 MIN) gây Full Table Scan làm nghẽn I/O Database, độ trễ không chính xác theo thời gian thực và dễ bị chạy trùng lặp giữa các Pod. Thay vào đó, phải dùng RabbitMQ Dead Letter Exchange (DLX) với Message TTL hoặc Redis ZSET Delayed Queue.',
    seniorDeepDive: 'Với bảng orders có hàng triệu bản ghi, cron job chạy mỗi phút sẽ gây lock tranh chấp tài nguyên với các transaction thanh toán của khách thật. Với RabbitMQ DLX: Khi tạo đơn, gửi message có TTL = 15 phút vào queue không có consumer. Đúng 15 phút sau, broker tự động chuyển message sang DLX để Worker hủy đơn và nhả tồn kho. Cơ chế này đạt Zero CPU Polling, chính xác từng giây và phân tán tải đều đặn.',
    trapWarning: 'Nếu khách thanh toán đúng vào phút thứ 14 giây 59 thì sao? ➔ Trả lời: Khi message rơi vào Cancel Worker ở phút thứ 15, worker kiểm tra status trong DB/Redis: nếu status đã là PAID thì đơn giản là ACK bỏ qua message, không làm gì cả (Idempotency).'
  },
  {
    id: 'q-47',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Giải quyết bài toán Overselling (bán quá số lượng tồn kho) trong sự kiện Flash Sale chịu tải 100,000 req/s như thế nào?',
    shortAnswer: 'Áp dụng kiến trúc phòng vệ 4 tầng từ kênh: Tầng 1 (Nginx Rate Limit chặn bot/spam) ➔ Tầng 2 (Nạp tồn kho lên Redis Cluster và trừ kho nguyên tử bằng Redis Lua Script) ➔ Tầng 3 (Đẩy các đơn trừ kho thành công vào Kafka Topic để đệm tải) ➔ Tầng 4 (Order Worker lưu DB bền vững theo mẻ - Micro-batching).',
    seniorDeepDive: 'MySQL khi gặp 100,000 req/s cùng UPDATE 1 hàng sẽ bị nghẽn Lock Contention và crash connection pool ngay lập tức. Redis Lua script chạy nguyên tử trên Single-Thread RAM, chỉ mất 0.5ms để kiểm tra stock >= qty và decrby, loại bỏ 100% Race Condition. Chỉ những ai trừ thành công trên Redis mới được tạo đơn, 99.9% request còn lại bị chặn ngay tại Redis trong 1 mili-giây.',
    trapWarning: 'Người phỏng vấn hỏi: "Nếu kho Redis trừ thành công nhưng máy chủ Order Worker sập thì mất đơn hàng sao?". ➔ Trả lời: "Message đã nằm an toàn trong Kafka với cam kết Replication Factor >= 3 và acks=all. Khi Pod mới khởi động lại, nó tiếp tục đọc từ offset đã lưu và ghi DB bình thường, không thể mất đơn".'
  },
  {
    id: 'q-48',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Cơ chế Idempotency-Key hoạt động ra sao và xử lý các trạng thái PENDING, SUCCESS, FAILED thế nào?',
    shortAnswer: 'Client gửi x-idempotency-key (UUIDv4) qua Header. Server dùng Redis SET lock:key 1 NX EX 120 để chiếm khóa tạm. Nếu đã có kết quả cached (SUCCESS) ➔ trả về ngay kết quả cũ kèm header X-Idempotent-Replayed: true. Nếu đang PENDING ➔ trả về HTTP 409 Conflict. Nếu FAILED do nghiệp vụ ➔ trả về lỗi cũ. Nếu FAILED do sập mạng hệ thống ➔ giải phóng lock để cho phép retry.',
    seniorDeepDive: 'Idempotency đảm bảo việc client retry request do timeout mạng không làm trừ tiền thẻ hoặc nhân bản đơn hàng. Bộ nhớ kết quả (Result Cache) được lưu trữ 24-48 giờ trong Redis hoặc Database Idempotency Table. Khi xử lý xong transaction nghiệp vụ, phải ghi cache kết quả trước khi nhả khóa SETNX.',
    trapWarning: 'Tránh sai lầm: Đừng cache kết quả khi server bị lỗi 500 Internal Error (như DB timeout tạm thời), vì request retry hợp lệ cần được phép chạy lại sau khi DB hồi phục.'
  },
  {
    id: 'q-49',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Tại sao hai giao dịch chuyển tiền A ➔ B và B ➔ A cùng lúc lại gây Deadlock, và cách khắc phục bằng Consistent Lock Ordering?',
    shortAnswer: 'Giao dịch 1 khóa Acc A rồi chờ khóa Acc B; cùng lúc Giao dịch 2 khóa Acc B rồi chờ khóa Acc A. Hai giao dịch chờ chéo nhau tạo thành vòng tròn Circular Wait dẫn đến Deadlock. Khắc phục triệt để bằng quy tắc Consistent Lock Ordering: Luôn khóa tài khoản có ID nhỏ hơn trước (min(A, B)), sau đó mới khóa ID lớn hơn (max(A, B)).',
    seniorDeepDive: 'Deadlock cần 4 điều kiện Coffman để xuất hiện. Bằng cách luôn sắp xếp ID tài khoản trước khi gọi SELECT ... FOR UPDATE (hoặc ReentrantLock), cả 2 luồng đều sẽ cùng tranh chấp tài khoản có ID nhỏ trước. Luồng nào chiếm được sẽ đi tiếp, luồng còn lại phải chờ ở ngay vạch xuất phát, triệt tiêu 100% khả năng chờ chéo.',
    trapWarning: 'Nếu fromId == toId thì sao? ➔ Phải chặn ngay từ tầng Controller/Validator (Guard Clause): throw new BadRequestException("Không thể chuyển tiền cho chính mình").'
  },
  {
    id: 'q-50',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'So sánh Push Model (Fan-out on Write) và Pull Model (Fan-out on Read) trong hệ thống thông báo/bảng tin. Tại sao Big Tech dùng Hybrid?',
    shortAnswer: 'Push Model (Fan-out on Write): Ghi bài viết vào feed của tất cả follower khi đăng bài, đọc cực nhanh O(1) nhưng gặp thảm họa Write Amplification khi người nổi tiếng (Celebrity triệu followers) đăng bài. Pull Model (Fan-out on Read): Chỉ ghi vào trang cá nhân, khi mở app mới kéo bài về trộn, ghi O(1) nhưng đọc chậm O(N). Big Tech kết hợp Hybrid: User thường dùng Push, Celebrity dùng Pull.',
    seniorDeepDive: 'Với user có dưới 5,000 followers, worker đẩy bài viết vào Redis Timeline của từng follower. Với user trên 5,000 followers (KOL), hệ thống không phân phát mà chỉ lưu 1 bản duy nhất. Khi user thường mở app, hệ thống lấy feed cá nhân từ Redis Cache và chủ động kéo thêm các bài mới nhất từ các KOL họ theo dõi rồi merge lại trên BFF/Client.',
    trapWarning: 'Phỏng vấn hỏi: "Tại sao không dùng Push cho tất cả mọi người?". Trả lời: Nếu một ca sĩ có 20 triệu followers đăng bài, hệ thống phải thực hiện 20 triệu lượt INSERT vào DB/Redis trong 1 giây, queue sẽ nghẽn cứng hàng tiếng đồng hồ!'
  },
  {
    id: 'q-51',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Transactional Outbox Pattern giải quyết bài toán Dual-Write trong Microservices như thế nào?',
    shortAnswer: 'Dual-Write Trap xảy ra khi một service vừa ghi DB vừa gửi Kafka: nếu DB commit nhưng gửi Kafka lỗi (hoặc server crash) thì mất event; nếu gửi Kafka trước rồi DB rollback thì sinh ra Ghost Event. Outbox Pattern lưu Event vào bảng outbox_events nằm trong CÙNG 1 ACID TRANSACTION với bảng nghiệp vụ, sau đó một worker (hoặc Debezium CDC) đọc bảng này để publish sang Kafka đảm bảo At-least-once delivery.',
    seniorDeepDive: 'Debezium CDC (Change Data Capture) là giải pháp tối ưu nhất cho Outbox Pattern vì nó đọc trực tiếp transaction log (WAL của Postgres hoặc Binlog của MySQL) mà không cần chạy câu lệnh SELECT polling làm phiền Database. Event được chuyển sang Kafka ngay khi commit với độ trễ chỉ vài mili-giây.',
    trapWarning: 'Vì Kafka cam kết At-least-once, phía Consumer bắt buộc phải thiết kế Idempotent (Idempotent Consumer) để tránh xử lý trùng khi Outbox Worker gửi lại event.'
  },
  {
    id: 'q-52',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Tại sao bảng bình luận phân cấp đa tầng (Nested Comments) không nên dùng Adjacency List (parent_id) mà nên dùng MPTT?',
    shortAnswer: 'Dùng parent_id (Adjacency List) buộc phải đệ quy nhiều câu truy vấn SQL (N+1 Query) hoặc dùng Recursive CTE tiêu tốn CPU của DB khi cây bình luận sâu. Modified Preorder Tree Traversal (MPTT) gán mỗi comment 2 chỉ số left và right, cho phép lấy toàn bộ cây con của bất kỳ comment nào chỉ bằng 1 CÂU SELECT DUY NHẤT (WHERE left > parent.left AND right < parent.right).',
    seniorDeepDive: 'Ngoài việc lấy trọn cây trong 1 câu query O(1), MPTT còn cho phép tính ngay số lượng câu trả lời con cháu bằng công thức (right - left - 1) / 2 mà không cần COUNT(). Tuy nhiên, nhược điểm của MPTT là thao tác chèn comment mới phải UPDATE tăng +2 cho các node bên phải, nên phù hợp nhất cho hệ thống Đọc nhiều - Ghi ít (tỷ lệ 95/5).',
    trapWarning: 'Khi nào không nên dùng MPTT? ➔ Khi làm ứng dụng chat realtime hoặc hệ thống có tần suất ghi liên tục hàng ngàn comment/giây, vì việc UPDATE dịch chuyển left/right sẽ gây lock tranh chấp hàng loạt dòng.'
  },
  {
    id: 'q-53',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Làm thế nào để chống Replay Attack và giả mạo API bằng HMAC Signature và Redis Nonce?',
    shortAnswer: 'Bảo vệ bằng bộ tứ header: 1. x-api-key (định danh đối tác); 2. x-timestamp (từ chối nếu lệch quá 5 phút so với server); 3. x-nonce (UUID ngẫu nhiên, lưu Redis SETNX TTL 5 phút để phát hiện gói tin bị phát lại); 4. x-signature (băm HMAC-SHA256 toàn bộ payload với Secret Key bí mật không bao giờ gửi qua mạng).',
    seniorDeepDive: 'Hacker có thể bắt gói tin HTTP nhưng không thể biết Secret Key. Nếu hacker sửa body thì signature bị sai. Nếu hacker giữ nguyên gói tin và gửi lại lần 2 (Replay Attack), Redis sẽ phát hiện x-nonce đã tồn tại và trả về HTTP 409 ngay lập tức. Sau 5 phút, gói tin tự động bị vô hiệu hóa bởi x-timestamp.',
    trapWarning: 'Khi so sánh 2 chuỗi chữ ký số, luôn dùng MessageDigest.isEqual() để so sánh với thời gian hằng số (Constant Time), chống lại tấn công dò thời gian (Timing Attack).'
  },
  {
    id: 'q-54',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Sự khác biệt giữa Redlock và Single-instance Redis Lock với Lua script là gì?',
    shortAnswer: 'Single-instance Redis Lock dùng SET key uuid NX EX 30 và nhả lock bằng Lua script, an toàn và nhanh nhưng có điểm yếu Single Point of Failure (nếu Redis Master crash trước khi replicate sang Slave thì Slave lên làm Master mới có thể cấp lock trùng). Redlock (do tác giả Redis sáng chế) chạy trên N cụm máy chủ Redis độc lập hoàn toàn (thường là 5 nodes), chỉ cấp lock thành công khi chiếm được đa số (N/2 + 1 = 3 nodes), loại bỏ lỗi mất lock do failover.',
    seniorDeepDive: 'Redlock phức tạp hơn và gây tranh cãi nổi tiếng giữa Martin Kleppmann và Antirez về vấn đề đồng hồ hệ thống (Clock Drift) và GC Pause kéo dài. Trong thực tế 90% dự án, dùng Single-Instance hoặc Redisson với Watchdog gia hạn lock tự động đã đủ đáp ứng nhu cầu sản xuất an toàn.',
    trapWarning: 'Tuyệt đối không giải phóng lock bằng lệnh DEL thông thường! Phải dùng Lua Script kiểm tra đúng UUID của thread mình đang sở hữu mới được DEL, tránh xóa nhầm lock của thread khác.'
  },
  {
    id: 'q-55',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Thuật toán Sliding Window Rate Limiter bằng Redis ZSET giải quyết nhược điểm gì của Fixed Window?',
    shortAnswer: 'Fixed Window bị lỗ hổng biên giới (Boundary Trap): kẻ tấn công gửi 100 req ở giây 59 và 100 req ở giây 60 ➔ 200 requests dội vào server trong 2 giây (gấp đôi giới hạn). Sliding Window Log bằng Redis ZSET lưu timestamp của từng request làm score, xóa các phần tử quá hạn và đếm ZCARD trong cửa sổ trượt 60 giây liên tục, đảm bảo không bao giờ bị vượt ngưỡng trong bất kỳ khoảng thời gian 60s nào.',
    seniorDeepDive: 'Mỗi request đến, thực hiện pipeline: 1. ZREMRANGEBYSCORE key 0 (now - 60,000) ➔ 2. ZCARD key ➔ 3. Nếu count < limit thì ZADD key now uuid và EXPIRE key 60 ➔ 4. Cho phép request. Nhược điểm: Tốn RAM hơn Fixed Window vì mỗi request là một member trong ZSET.',
    trapWarning: 'Nếu hệ thống có hàng chục triệu request/s thì ZSET tốn quá nhiều RAM, khi đó nên dùng Token Bucket (qua Redis-Cell hoặc Lua Script) hoặc Sliding Window Counter để tối ưu bộ nhớ.'
  },
  {
    id: 'q-56',
    category: 'Hệ Thống & Tải Cao',
    level: 'Fresher',
    question: 'Tại sao Redis là Single-threaded nhưng vẫn xử lý được hơn 100,000 request/giây?',
    shortAnswer: '1. Dữ liệu nằm hoàn toàn trên RAM (đọc ghi nano-giây); 2. Mô hình I/O Multiplexing (epoll/kqueue) non-blocking giúp 1 thread quản lý hàng chục ngàn socket; 3. Cấu trúc dữ liệu C tối ưu cực hạn (sds, skiplist, dict, ziplist); 4. Không tốn chi phí Thread Context Switching và CPU Lock Contention.',
    seniorDeepDive: 'Kể từ Redis 6.0, Redis đã hỗ trợ Multi-threaded I/O, nhưng luồng thực thi lệnh logic cốt lõi (Command Execution) vẫn hoàn toàn là Single-threaded để đảm bảo tính tuần tự và đơn giản, đa luồng chỉ dùng để đọc/ghi socket mạng (Network I/O) giải phóng băng thông.',
    trapWarning: 'Vì Single-threaded nên một lệnh chậm (như KEYS *, FLUSHALL, hoặc Lua script chạy vòng lặp vô tận) sẽ làm đơ toàn bộ máy chủ Redis, khiến hàng ngàn client khác bị timeout.'
  },
  {
    id: 'q-57',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Kỹ thuật Debezium CDC (Change Data Capture) kết hợp Kafka hoạt động thế nào để đồng bộ Cache và Elasticsearch?',
    shortAnswer: 'Debezium là một Kafka Connect plugin đọc trực tiếp file nhật ký giao dịch mức thấp (Binlog của MySQL hoặc Write-Ahead Log WAL của PostgreSQL). Bất kỳ thao tác INSERT/UPDATE/DELETE nào trên DB đều được bắt tức thì và chuyển thành Event trên Kafka, từ đó các consumer tự động xóa Redis Cache hoặc nạp lại Elasticsearch Index mà không cần can thiệp vào mã nguồn nghiệp vụ.',
    seniorDeepDive: 'Ưu điểm vượt trội của CDC: Hoàn toàn phi tập trung (Decoupled), không làm chậm Database chính, không làm bẩn code backend với hàng loạt lệnh gọi xóa cache, và không bao giờ bị bỏ sót sự kiện kể cả khi thao tác được thực hiện trực tiếp bằng công cụ GUI (DBeaver, DataGrip) trên DB.',
    trapWarning: 'Lưu ý thứ tự message khi dùng CDC: Phải dùng Khóa chính (Primary Key) của bảng làm Kafka Partition Key để các sự kiện của cùng 1 dòng dữ liệu luôn được xử lý theo đúng tuần tự thời gian.'
  },
  {
    id: 'q-58',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Khi nào nên dùng SAGA Choreography và khi nào nên dùng SAGA Orchestration?',
    shortAnswer: 'SAGA Choreography (hướng sự kiện phi tập trung): Các service tự lắng nghe và phản ứng với event của nhau, phù hợp quy trình ngắn (2-4 bước) vì dễ cài đặt, không cần service trung tâm. SAGA Orchestration (bộ chỉ huy tập trung): Có một Orchestrator Service điều phối toàn bộ các bước và kích hoạt transaction bù trừ, phù hợp quy trình phức tạp (5+ bước như đặt tour du lịch / vé máy bay) để dễ giám sát và tránh rối như mạng nhện.',
    seniorDeepDive: 'Nhược điểm của Choreography khi hệ thống lớn: Hiện tượng "Cyclic Dependency" (Service A gọi B, B gọi C, C lại gọi A) và cực kỳ khó debug luồng khi có lỗi xảy ra. Orchestration sử dụng máy trạng thái (State Machine như Temporal hoặc Camunda) giúp nhìn thấy toàn bộ tiến trình đơn hàng đang ở bước nào trực quan.',
    trapWarning: 'Compensating Transaction trong SAGA có thể bị thất bại không? ➔ Có thể! Do đó transaction bù trừ phải được retry vô hạn hoặc đẩy vào Dead Letter Queue kèm cảnh báo để đội ngũ Ops can thiệp thủ công.'
  },
  {
    id: 'q-59',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Làm thế nào để thiết kế hệ thống Voucher/Coupon giảm giá giới hạn lượt dùng chịu tải 50,000 req/s?',
    shortAnswer: '1. Nạp số lượng voucher lên Redis In-Memory; 2. Dùng Redis Hash/Set lưu danh sách user đã nhận voucher (kiểm tra mỗi user chỉ nhận 1 lần); 3. Thực thi kiểm tra điều kiện và trừ lượt dùng bằng một Lua Script duy nhất; 4. Bắn event qua Kafka để worker lưu lịch sử nhận voucher xuống MySQL/Postgres.',
    seniorDeepDive: 'Lua Script thực hiện: SISMEMBER user_claimed_set userId (nếu có ➔ return -1: Đã nhận); Lấy current_quota: nếu quota > 0 ➔ DECRBY quota 1 và SADD user_claimed_set userId ➔ return 1 (Thành công). Toàn bộ diễn ra trong 0.5ms trên RAM, ngăn chặn tuyệt đối việc phát quá số lượng voucher hoặc 1 người lách luật nhận 2 lần.',
    trapWarning: 'Nếu voucher bị hủy đơn (khách hoàn hàng) thì làm sao? ➔ Lua script hoàn voucher: SREM user_claimed_set userId và INCRBY quota 1.'
  },
  {
    id: 'q-60',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Kinh nghiệm phỏng vấn Tech Lead: Làm sao trình bày một bài toán System Design thuyết phục từ 0 đến triệu user?',
    shortAnswer: 'Áp dụng khung 4 bước chuẩn Big Tech: 1. Làm rõ yêu cầu (Functional & Non-Functional: DAU, QPS, Latency, SLA); 2. Ước lượng tài nguyên (Back-of-the-envelope estimation: QPS đọc/ghi, Dung lượng lưu trữ 5 năm); 3. Thiết kế kiến trúc mức cao (High-Level Design: API Gateway, Microservices, DB, Cache, MQ); 4. Đào sâu giải quyết điểm nghẽn (Deep Dive: Phân vùng DB, Caching, SPOF, Sharding và Giám sát).',
    seniorDeepDive: 'Đừng vội vàng vẽ Microservices hay Kafka ngay từ câu đầu tiên! Hãy bắt đầu từ Monolith đơn giản với 1 Server + 1 DB, sau đó phân tích các điểm nghẽn (Bottlenecks) theo quy mô: Khi nào cần thêm Read-Replica DB? Khi nào cần Redis Cache-Aside? Khi nào cần Message Queue? Khi nào cần Sharding DB? Thể hiện tư duy "Dùng đúng công nghệ giải quyết đúng vấn đề", không dùng công nghệ để phô trương.',
    trapWarning: 'Sai lầm chết người của ứng viên: Im lặng tự vẽ sơ đồ mà không tương tác với phỏng vấn viên. Hãy biến buổi phỏng vấn thành buổi thảo luận kỹ thuật (Collaborative session), chủ động đặt câu hỏi làm rõ các trường hợp biên (Edge Cases).'
  },
  {
    id: 'q-61',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Tại sao câu lệnh phân trang "LIMIT 1000000, 20" trong MySQL lại cực kỳ chậm, và kỹ thuật Deferred Join giải quyết thế nào?',
    shortAnswer: 'MySQL phải nạp toàn bộ 1,000,020 dòng dữ liệu đầy đủ từ ổ đĩa vào RAM, sau đó vứt bỏ 1,000,000 dòng đầu và chỉ giữ lại 20 dòng. Kỹ thuật Deferred Join dùng Subquery quét cột ID trên B-Tree Index (Covering Index) siêu nhẹ, sau đó mới INNER JOIN lại với bảng chính để đọc đúng 20 dòng đầy đủ, giảm thời gian từ 7s xuống 0.2s.',
    seniorDeepDive: 'Subquery: (SELECT id FROM orders ORDER BY id LIMIT 1000000, 20) sub. Vì chỉ truy cập vào index tree mà không cần đọc cluster index data pages, MySQL thực thi cực kỳ nhanh trên RAM. Sau khi lấy được 20 ID, lệnh JOIN chỉ tốn đúng 20 phép tìm kiếm điểm (Point Lookups) O(log N) trên đĩa cứng.',
    trapWarning: 'Nếu có điều kiện WHERE (ví dụ status = 1), bạn bắt buộc phải tạo Composite Index (status, id) để subquery vẫn là Covering Index 100% không bị rơi vào Table Scan.'
  },
  {
    id: 'q-62',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Hiện tượng trễ đồng bộ Master-Slave (Replication Lag) gây ra lỗi gì cho người dùng và cách giải quyết?',
    shortAnswer: 'Lỗi: User vừa tạo bài viết hoặc thanh toán xong, F5 lại màn hình thấy dữ liệu biến mất (do request đọc bị định tuyến vào Slave DB chưa kịp nhận binlog từ Master). Giải pháp: Sticky Master Routing: Gán cờ Redis/Cookie trong 3-5 giây sau khi có thao tác ghi để ưu tiên đọc thẳng từ Master; hoặc dùng mã GTID chờ Slave đồng bộ kịp.',
    seniorDeepDive: 'MySQL Master-Slave replication mặc định là bất đồng bộ (Async). Khi mạng lag hoặc Slave đang bận chạy báo cáo nặng, độ trễ có thể lên tới vài giây. Cơ chế Sticky Master Routing: Khi Controller phát hiện request ghi thành công, lưu write_flag:userId vào Redis TTL 5s. Tất cả request đọc của user này trong 5s sẽ bỏ qua Read-Replica mà trỏ thẳng về Master.',
    trapWarning: 'Đừng lạm dụng đọc từ Master cho tất cả mọi người! Chỉ định tuyến cho chính người dùng vừa thực hiện hành vi ghi (User-specific stickiness), các người dùng khác vẫn đọc từ Slave để bảo vệ Master.'
  },
  {
    id: 'q-63',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Virtual Threads trong Java 21 có gì khác Platform Threads và tại sao mở 100,000 Virtual Threads lại có thể làm sập HikariCP?',
    shortAnswer: 'Platform Thread ánh xạ 1-1 với OS Kernel Thread, tốn 1MB stack bộ nhớ; Virtual Thread do JVM quản lý trên Heap, chỉ tốn vài trăm bytes và tự unmount khi gặp I/O blocking. Tuy nhiên, nếu 100,000 Virtual Threads cùng lúc gọi getConnection() vào Database, chúng sẽ tranh chấp 30 kết nối của HikariCP và gây nghẽn ConnectionTimeoutException hàng loạt.',
    seniorDeepDive: 'Trước đây số request đồng thời bị giới hạn bởi Tomcat Thread Pool (200 threads) nên HikariCP pool size 30-50 chạy êm. Với Virtual Threads, số luồng đồng thời tăng vọt 1,000 lần nhưng Database vật lý không thể mở 100,000 connections (sẽ làm MySQL sập RAM ngay). Giải pháp: Dùng Semaphore(30) để giới hạn số Virtual Thread được phép chạm vào DB cùng một lúc.',
    trapWarning: 'Virtual Threads chỉ tối ưu cho các tác vụ I/O-bound (gọi HTTP, gọi DB, đọc file). Với các tác vụ CPU-bound (tính toán mã hóa, xử lý video, ML), Virtual Threads không mang lại lợi ích gì mà còn tốn chi phí quản lý của JVM!'
  },
  {
    id: 'q-64',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Vấn đề Pinning Issue trong Java 21 Virtual Threads là gì và tại sao cấm dùng từ khóa synchronized?',
    shortAnswer: 'Khi Virtual Thread chạy bên trong một khối synchronized block hoặc gọi Native JNI method mà gặp thao tác I/O blocking, JVM không thể tháo gỡ (Unmount) nó ra khỏi Carrier Thread (ForkJoinPool). Virtual Thread bị ghim chặt (Pinned) vào CPU Core. Nếu tất cả Carrier Threads đều bị ghim, toàn bộ ứng dụng Java sẽ bị đóng băng hoàn toàn!',
    seniorDeepDive: 'Carrier Threads có số lượng bằng số CPU cores (ví dụ 8 cores). Chỉ cần 8 Virtual Threads dính synchronized block lúc gọi HTTP chậm là 8 cores bị chiếm trọn, hàng chục ngàn Virtual Threads khác sẽ bị treo cứng không có carrier để chạy. Khắc phục: Thay thế toàn bộ synchronized bằng java.util.concurrent.locks.ReentrantLock.',
    trapWarning: 'Làm sao kiểm tra mã nguồn hoặc thư viện bên thứ 3 có bị Pinning không? ➔ Thêm tham số JVM: -Djdk.tracePinnedThreads=full, JVM sẽ in stack trace cảnh báo mỗi khi có thread bị ghim.'
  },
  {
    id: 'q-65',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Consumer Rebalance Storm trong Kafka xảy ra khi nào và cách phòng tránh bằng max.poll.interval.ms?',
    shortAnswer: 'Khi một Consumer mất quá nhiều thời gian để xử lý một mẻ tin nhắn vượt quá max.poll.interval.ms (mặc định 5 phút), Coordinator coi Consumer đó đã chết và kích hoạt Rebalance toàn bộ Consumer Group. Tất cả Consumer ngừng đọc (Stop-The-World) để chia lại partition. Khắc phục: Giảm max.poll.records (xuống 50), tăng max.poll.interval.ms, và chuyển sang CooperativeStickyAssignor.',
    seniorDeepDive: 'Eager Rebalance Protocol cũ yêu cầu tất cả consumer buông hết partition để nhận lại từ đầu. Cooperative Sticky Assignor (từ Kafka 2.4+) chỉ thu hồi và chuyển giao đúng partition bị thay đổi, các consumer khác vẫn tiếp tục xử lý bình thường mà không bị dừng hình, giảm 99% thời gian gián đoạn.',
    trapWarning: 'Phân biệt: session.timeout.ms (kiểm tra luồng heartbeat nền) vs max.poll.interval.ms (kiểm tra luồng chính xử lý logic). Heartbeat vẫn gửi nhưng poll() không được gọi thì consumer vẫn bị đá!'
  },
  {
    id: 'q-66',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Cơ chế Zero-Copy "sendfile()" của Linux kernel giúp Kafka tiết kiệm bao nhiêu lần copy bộ nhớ CPU?',
    shortAnswer: 'Mô hình truyền thống tốn 4 lần Copy (Disk -> OS Page Cache -> Java Heap Buffer -> Socket Buffer -> NIC Card) và 4 lần Context Switch. Linux sendfile() với DMA Scatter-Gather chuyển dữ liệu trực tiếp từ OS Page Cache sang Card mạng NIC, đạt ZERO copy của CPU và dữ liệu không bao giờ bị nạp vào Java Heap RAM.',
    seniorDeepDive: 'Nhờ Zero-Copy, Kafka giải phóng hoàn toàn CPU khỏi việc sao chép từng byte dữ liệu, đồng thời không tạo ra rác đối tượng trên JVM Heap ➔ Không bao giờ bị GC Pause đơ hệ thống vì dung lượng message lớn. Dữ liệu khi đọc realtime nằm sẵn trên Linux Page Cache của RAM nên tốc độ đạt hàng triệu message/s.',
    trapWarning: 'Zero-Copy sẽ bị vô hiệu hóa nếu Broker bật mã hóa SSL/TLS hoặc can thiệp sửa đổi nội dung message, vì khi đó CPU buộc phải kéo dữ liệu vào User Space để xử lý mã hóa.'
  },
  {
    id: 'q-67',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Khi nào nên chọn Redis Streams thay vì Apache Kafka cho hệ thống Microservices?',
    shortAnswer: 'Chọn Redis Streams khi: Hệ thống quy mô vừa và nhỏ (dưới 50,000 - 100,000 msg/s), muốn tiết kiệm chi phí hạ tầng (tận dụng cụm Redis sẵn có), không cần lưu trữ lịch sử hàng tháng trên đĩa, và đội ngũ không có chuyên gia vận hành Kafka cluster phức tạp. Chọn Kafka khi: Lưu lượng hàng triệu msg/s, cần lưu trữ đĩa hàng Terabyte và replay dữ liệu sau 1 năm.',
    seniorDeepDive: 'Redis Streams từ phiên bản 5.0+ hỗ trợ đầy đủ Consumer Groups, XADD, XREADGROUP, XACK và Pending Entries List (PEL) tương đương Kafka. Lệnh XADD mystream MAXLEN ~ 100000 * tự động cắt tỉa các tin cũ để giữ bộ nhớ RAM luôn trong tầm kiểm soát.',
    trapWarning: 'Redis Streams lưu trữ trên RAM nên chi phí lưu trữ dài hạn đắt hơn nhiều so với đĩa cứng của Kafka. Không dùng Redis Streams làm kho lưu trữ log vĩnh viễn (Cold Storage).'
  },
  {
    id: 'q-68',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Lệnh DEL một BigKey trong Redis có thể gây thảm họa gì và tại sao phải dùng UNLINK?',
    shortAnswer: 'Một BigKey (ví dụ Set hoặc Hash chứa 1,000,000 phần tử) khi bị xóa bằng lệnh DEL sẽ khiến luồng chính của Redis phải giải phóng hàng triệu ô nhớ đồng bộ (Synchronous Freeing), làm đơ máy chủ Redis từ 2 đến 5 giây. Toàn bộ các request khác bị timeout! Lệnh UNLINK chỉ tách con trỏ key ở luồng chính (O(1) trong vài micro-giây), sau đó đưa việc giải phóng RAM cho một background thread thực thi ngầm.',
    seniorDeepDive: 'Kể từ Redis 4.0, tính năng Lazy Freeing được giới thiệu. Có thể cấu hình: lazyfree-lazy-eviction yes, lazyfree-lazy-expire yes, lazyfree-lazy-server-del yes để Redis tự động xóa ngầm các key lớn khi hết hạn TTL hoặc khi đầy bộ nhớ.',
    trapWarning: 'Làm sao phát hiện BigKey trên Production? ➔ Chạy lệnh: redis-cli -p 6379 --bigkeys (quét bằng SCAN không block server) hoặc dùng công cụ Redis RDB Tools phân tích file backup .rdb.'
  },
  {
    id: 'q-69',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'So sánh Cuckoo Filter và Bloom Filter: Tại sao Cuckoo Filter được ưu tiên khi cần xóa phần tử?',
    shortAnswer: 'Bloom Filter dùng mảng bit và nhiều hàm băm, CHỈ HỖ TRỢ THÊM (ADD) mà KHÔNG THỂ XÓA (DELETE) phần tử vì xóa 1 bit sẽ làm ảnh hưởng đến các phần tử khác. Cuckoo Filter dùng bảng băm tổ chim cúc cu (Cuckoo Hashing) lưu fingerprint, HỖ TRỢ CẢ THÊM VÀ XÓA PHẦN TỬ, đồng thời tiết kiệm RAM hơn khi yêu cầu tỷ lệ False Positive cực thấp (< 3%).',
    seniorDeepDive: 'Trong bài toán Blacklist người dùng hoặc thu hồi Token (Token Revocation): Khi một tài khoản bị khóa rồi được mở khóa lại, Bloom Filter không thể bỏ tài khoản đó ra khỏi bộ lọc (phải rebuild lại cả bộ lọc). Cuckoo Filter cho phép xóa trực tiếp: CF.DEL blacklist userId một cách thanh thoát.',
    trapWarning: 'Cuckoo Filter có nhược điểm là khi độ đầy (Load Factor) đạt trên 95%, thao tác chèn mới có thể bị thất bại do vòng lặp đá chim cúc cu (Cuckoo Kick-out loop) không tìm được tổ trống.'
  },
  {
    id: 'q-70',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Cơ chế MVCC (Multi-Version Concurrency Control) trong MySQL InnoDB hoạt động thế nào với Undo Log?',
    shortAnswer: 'Mỗi hàng trong InnoDB có 2 cột ẩn: DB_TRX_ID (ID transaction cuối cùng sửa đổi) và DB_ROLL_PTR (con trỏ trỏ tới bản ghi cũ trong Undo Log tạo thành Version Chain). Khi SELECT chạy, nó tạo ra một Read View. Nếu bản ghi hiện tại có DB_TRX_ID chưa commit, InnoDB tự động lùi theo con trỏ DB_ROLL_PTR đọc phiên bản cũ đã commit trong Undo Log mà không hề bị khóa bởi lệnh UPDATE.',
    seniorDeepDive: 'Nhờ MVCC, "Đọc không chặn Ghi, Ghi không chặn Đọc". Tuy nhiên, nếu có một Transaction mở ra chạy quá lâu (Long-running transaction) mà không commit, InnoDB không thể dọn dẹp các bản ghi Undo Log lịch sử ➔ Dung lượng Undo Log tablespace phình to hàng chục Gigabytes và làm chậm toàn bộ DB.',
    trapWarning: 'MVCC chỉ áp dụng cho câu lệnh SELECT thông thường (Consistent Read). Nếu bạn dùng SELECT ... FOR UPDATE hoặc SELECT ... LOCK IN SHARE MODE, MySQL sẽ chuyển sang Locking Read và phải đợi khóa của các transaction khác!'
  },
  {
    id: 'q-71',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Công thức vàng tính toán kích thước Connection Pool cho HikariCP là gì? Tại sao pool size = 1000 là phản tác dụng?',
    shortAnswer: 'Công thức khuyến nghị từ tác giả HikariCP và PostgreSQL: pool_size = (core_count * 2) + effective_spindle_count (ví dụ server 8 cores chỉ cần pool_size = 17 - 20!). Đặt pool size = 1000 sẽ khiến hàng ngàn kết nối cùng tranh chấp CPU cores của Database, gây bão Context Switching, nghẽn I/O đĩa và làm giảm 80% thông lượng tổng thể.',
    seniorDeepDive: 'Một CPU core tại một thời điểm vật lý chỉ có thể thực thi 1 câu lệnh SQL. Nếu 1000 luồng cùng gửi query xuống DB 8 cores, hệ điều hành của DB phải liên tục hoán đổi CPU Context giữa 1000 tiến trình, lãng phí gần hết chu kỳ CPU cho việc chuyển đổi thay vì xử lý dữ liệu. Giữ pool size nhỏ giúp CPU luôn chạy 100% công suất thực tế.',
    trapWarning: 'Nếu thấy ứng dụng báo Connection Timeout, sai lầm lớn nhất là tăng pool size! Hãy điều tra nguyên nhân gốc: Có câu Slow Query nào đang giữ connection quá lâu, hoặc quên đóng Connection/ResultSet trong code hay không.'
  },
  {
    id: 'q-72',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Thiết kế hệ thống Giỏ hàng (Shopping Cart) hàng triệu user trên Redis như thế nào trong giờ cao điểm?',
    shortAnswer: 'Dùng Redis HASH: Key là cart:userId, Field là productId, Value là số lượng và thông tin SKU ngắn gọn. Thao tác thêm/sửa/xóa sản phẩm là HSET, HINCRBY, HDEL đạt O(1) trực tiếp trên RAM. Cài đặt TTL 30 ngày cho mỗi giỏ hàng (tự động gia hạn khi có thao tác). Chỉ đồng bộ giỏ hàng xuống Database khi user thực sự bấm nút Checkout (Write-Behind).',
    seniorDeepDive: 'Nếu lưu giỏ hàng vào MySQL: Mỗi lần khách tăng/giảm số lượng hoặc lướt web thêm đồ sẽ dội hàng chục ngàn câu UPDATE/INSERT xuống DB làm nghẽn cổ chai. Với Redis Hash, toàn bộ diễn ra trong 0.2ms. Khi user thanh toán hoặc đăng xuất, một Worker bất đồng bộ mới sao lưu trạng thái cuối cùng xuống DB.',
    trapWarning: 'Tránh lưu giỏ hàng thành một chuỗi JSON String khổng lồ! Dùng Hash cho phép bạn sửa số lượng của 1 món hàng bằng HINCRBY cart:1001 item_88 1 mà không cần kéo toàn bộ 50 món hàng về để parse JSON rồi ghi đè lại.'
  },
  {
    id: 'q-73',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Mô hình Bulkhead Pattern trong Resilience4j bảo vệ ứng dụng khỏi sập dây chuyền (Cascading Failure) ra sao?',
    shortAnswer: 'Lấy cảm hứng từ các vách ngăn kín nước của thân tàu thủy (nếu 1 khoang bị thủng, nước chỉ ngập khoang đó chứ không làm chìm tàu). Bulkhead phân chia tài nguyên Thread Pool hoặc Semaphore riêng biệt cho từng dịch vụ bên ngoài. Nếu Payment Gateway của bên thứ 3 bị chậm 30s, nó chỉ làm đầy 20 threads của khoang Payment, toàn bộ các tính năng khác (Xem sản phẩm, Đăng nhập) vẫn hoạt động 100% bình thường.',
    seniorDeepDive: 'Nếu không có Bulkhead: Toàn bộ 200 worker threads của Tomcat sẽ bị kẹt cứng ở các request gọi Payment Gateway bị treo. Khi có khách khác vào xem trang chủ, Tomcat không còn luồng rảnh để phục vụ ➔ Toàn bộ website bị sập trắng trang (Cascading Failure). Resilience4j hỗ trợ 2 loại: SemaphoreBulkhead và ThreadPoolBulkhead.',
    trapWarning: 'Kết hợp Bulkhead với Circuit Breaker: Khi Bulkhead bị đầy hàng đợi, Circuit Breaker sẽ kích hoạt Fallback Response (ví dụ: "Cổng thanh toán đang bảo trì, vui lòng chọn phương thức COD") ngay lập tức mà không để khách phải chờ.'
  },
  {
    id: 'q-74',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Tối ưu hóa Database Index: Khi nào một câu query có "ORDER BY" và "LIMIT" không dùng được Index?',
    shortAnswer: '1. Khi cột ORDER BY không nằm trong Index hoặc ngược hướng thứ tự của Composite Index; 2. Khi có điều kiện WHERE dạng dải (Range: created_at > ...) trước cột ORDER BY trong Composite Index; 3. Khi ORDER BY trên 2 bảng khác nhau trong câu lệnh JOIN; 4. Khi dùng hàm trên cột: ORDER BY YEAR(created_at). Khi đó MySQL buộc phải dùng Filesort quét toàn bộ vào RAM/Đĩa để sắp xếp.',
    seniorDeepDive: 'Để loại bỏ Filesort hoàn toàn: Áp dụng quy tắc Composite Index theo thứ tự: (Cột lọc bằng = trước) ➔ (Cột sắp xếp ORDER BY) ➔ (Cột lọc khoảng dải > <). Ví dụ query: WHERE status = "ACTIVE" ORDER BY created_at DESC LIMIT 10 thì Index tối ưu phải là (status, created_at DESC).',
    trapWarning: 'Dùng EXPLAIN để kiểm tra: Nếu trường Extra hiển thị "Using filesort" hoặc "Using temporary" trên bảng hàng triệu dòng thì đó là quả bom nổ chậm về hiệu năng cần tối ưu lại Index ngay.'
  },
  {
    id: 'q-75',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Chiến lược Retry với Exponential Backoff kết hợp Jitter trong hệ thống phân tán chống thảm họa gì?',
    shortAnswer: 'Chống thảm họa Thundering Herd (Đàn bò giẫm đạp): Khi một dịch vụ gặp sự cố và hồi phục, nếu 10,000 client cùng retry sau đúng 1s, 2s, 4s (cố định), chúng sẽ tạo ra các đợt sóng xung kích đồng loạt đánh sập dịch vụ đó một lần nữa. Jitter thêm số mili-giây ngẫu nhiên ngẫu nhiên vào khoảng thời gian chờ (sleep = min(cap, base * 2^attempt) + random_jitter) để phân tán tải đều đặn.',
    seniorDeepDive: 'Nghiên cứu của Amazon AWS Architecture chỉ ra rằng: "Exponential Backoff mà không có Jitter chỉ làm dời thời điểm sập hệ thống sang các mốc lũy thừa chứ không giải quyết được xung đột". Áp dụng Full Jitter: sleep = ThreadLocalRandom.current().nextLong(0, min(cap, base * (1 << attempt))) giúp giãn cách các request retry mịn như dòng nước.',
    trapWarning: 'Luôn đặt giới hạn số lần thử lại tối đa (Max Retries = 3 - 5 lần) và thời gian chờ tối đa (Max Backoff = 30s), kết hợp Dead Letter Queue nếu sau 5 lần vẫn thất bại, tuyệt đối không retry vô tận!'
  },
  // ========================================================
  // PHẦN 9: ENTRY-LEVEL ESSENTIALS & PHỎNG VẤN TRÚNG TỦ (CÂU 76 - 95)
  // ========================================================
  {
    id: 'q-76',
    category: 'Core Java',
    level: 'Intern',
    question: 'Toán tử "==" khác ".equals()" như thế nào? Tại sao Integer a = 127, b = 127; a == b là true nhưng với 128 lại là false?',
    shortAnswer: 'Toán tử == so sánh địa chỉ ô nhớ (tham chiếu) của hai đối tượng trên Heap, còn .equals() so sánh giá trị nội dung logic bên trong. Với số nguyên, Java có bộ nhớ đệm Integer Cache từ -128 đến 127; trong dải này Java tái sử dụng cùng 1 instance Integer có sẵn nên a == b là true. Ngoài dải này (như 128), Java cấp phát hai object mới tách biệt trên Heap nên a == b trả về false.',
    seniorDeepDive: 'Java Language Specification (JLS) quy định Integer.valueOf(int) tự động trỏ vào mảng tĩnh IntegerCache.cache[-128..127]. Bytecode của biểu thức Integer a = 128 thực chất gọi Integer.valueOf(128). Với các kiểu Wrapper khác: Byte, Short, Long cũng cache [-128..127], Character cache [0..127], Boolean cache TRUE/FALSE. Riêng Float và Double không cache.',
    trapWarning: 'Khi so sánh hai khóa ID kiểu Long của hai entity trong Spring Data JPA (ví dụ order.getUserId() == user.getId()), nếu ID nhỏ hơn 128 code vẫn chạy đúng lúc test, nhưng khi lên production ID tăng lên 129 thì logic so sánh bị sai hoàn toàn! Luôn dùng Objects.equals(a, b).'
  },
  {
    id: 'q-77',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Phân biệt sự khác nhau giữa Comparable và Comparator trong Java?',
    shortAnswer: 'Comparable định nghĩa thứ tự sắp xếp tự nhiên (Natural Ordering) mặc định của chính đối tượng đó thông qua method compareTo(T o) nằm trong package java.lang. Comparator định nghĩa chiến lược sắp xếp tùy chỉnh bên ngoài (Custom Ordering) thông qua method compare(T o1, T o2) nằm trong java.util, cho phép tạo nhiều tiêu chí sắp xếp khác nhau (theo tên, theo tuổi, theo giá giảm dần).',
    seniorDeepDive: 'Comparable can thiệp trực tiếp vào mã nguồn của class (phải implements Comparable<T>). Comparator áp dụng nguyên lý Open/Closed Principle (SOLID): ta có thể tạo thêm nhiều cách sắp xếp mới cho một class có sẵn mà không cần sửa đổi class đó. Từ Java 8, Comparator hỗ trợ cú pháp Lambda và method chaining cực mạnh: Comparator.comparing(User::getAge).thenComparing(User::getName).reversed().',
    trapWarning: 'Khi viết hàm compare(a, b), tuyệt đối không dùng phép trừ return a.getScore() - b.getScore() vì có thể gây tràn số nguyên (Integer Overflow) nếu điểm số mang giá trị âm lớn hoặc vượt quá Integer.MAX_VALUE. Luôn dùng Integer.compare(a.getScore(), b.getScore()).'
  },
  {
    id: 'q-78',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Tại sao từ Java 8 lại bổ sung default method vào Interface? Nếu 1 class implement 2 interface có cùng default method thì giải quyết ra sao?',
    shortAnswer: 'Java 8 thêm default method để đảm bảo tính tương thích ngược (Backward Compatibility), cho phép bổ sung các method mới (như forEach, stream) vào các Interface sẵn có (như Collection, List) mà không làm vỡ mã nguồn của hàng triệu thư viện cũ đang implement interface đó. Nếu 1 class implement 2 interface có cùng method default, trình biên dịch sẽ báo lỗi xung đột (Diamond Problem) và bắt buộc class đó phải override lại method đó một cách tường minh.',
    seniorDeepDive: 'Quy tắc giải quyết xung đột của Java tuân thủ 3 nguyên tắc: 1. Class luôn thắng Interface (nếu lớp cha định nghĩa method thì method đó luôn được ưu tiên); 2. Sub-interface chi tiết hơn luôn thắng Super-interface; 3. Nếu hai interface ngang hàng cùng có default method, class implement bắt buộc phải override và có thể chọn gọi cụ thể thông qua cú pháp: InterfaceName.super.methodName().',
    trapWarning: 'Đừng nhầm lẫn Interface có default method với Abstract Class! Interface vẫn không có trạng thái biến thể hiện (Instance State - không thể khai báo biến non-static non-final) và một class có thể implement nhiều interface, trong khi chỉ được kế thừa 1 abstract class duy nhất.'
  },
  {
    id: 'q-79',
    category: 'Concurrency & JVM',
    level: 'Fresher',
    question: 'Phân biệt volatile, synchronized và AtomicInteger? Khi nào dùng volatile là chưa đủ?',
    shortAnswer: 'volatile đảm bảo tính nhìn thấy (Visibility) giữa các luồng bằng cách đọc/ghi trực tiếp từ RAM, không lưu cache ở CPU Register; volatile KHÔNG đảm bảo tính nguyên tử (Atomicity). synchronized đảm bảo cả tính nhìn thấy lẫn tính nguyên tử bằng cách khóa màn hình độc quyền (Mutual Exclusion) nhưng có chi phí chặn luồng (blocking). AtomicInteger sử dụng chỉ lệnh phần cứng CAS (Compare-And-Swap) không chặn luồng (Lock-free), đảm bảo nguyên tử cho các thao tác số học cơ bản với hiệu năng cực cao.',
    seniorDeepDive: 'Thao tác count++ thực chất gồm 3 bước bytecode: 1. Đọc count từ bộ nhớ vào thanh ghi; 2. Tăng giá trị lên 1; 3. Ghi giá trị mới ngược lại. Dù biến count có khai báo volatile, nếu 2 luồng cùng chạy count++ cùng lúc, cả 2 luồng đều đọc cùng giá trị ban đầu và ghi đè kết quả lên nhau ➔ Mất mát dữ liệu (Race Condition). volatile chỉ an toàn khi thao tác ghi độc lập với giá trị trước đó (ví dụ cờ báo dừng: volatile boolean isRunning = true).',
    trapWarning: 'Nhiều bạn fresher trả lời: "Biến volatile giúp code thread-safe 100%". Hãy nêu ngay ví dụ count++ để chứng minh biến volatile hoàn toàn không thể bảo vệ tính nguyên tử của phép toán tăng giá trị.'
  },
  {
    id: 'q-80',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'ThreadPoolExecutor hoạt động theo thứ tự nào giữa corePoolSize, maxPoolSize và workQueue?',
    shortAnswer: 'Thứ tự cấp phát của ThreadPoolExecutor: 1. Khi task mới tới, nếu số luồng đang chạy < corePoolSize: Luôn tạo ngay 1 Worker Thread mới để phục vụ; 2. Nếu đã đủ corePoolSize: Task mới sẽ được đưa vào hàng đợi (workQueue); 3. Chỉ khi workQueue bị ĐẦY (full capacity): ThreadPool mới bắt đầu tạo thêm các luồng vượt quá corePoolSize cho tới khi chạm maxPoolSize; 4. Nếu cả workQueue đầy và số luồng đã đạt maxPoolSize: Hệ thống kích hoạt chính sách từ chối (RejectedExecutionHandler).',
    seniorDeepDive: 'Lỗi tai hại thường gặp: Dùng Executors.newFixedThreadPool(10) tạo ra LinkedBlockingQueue không giới hạn (Unbounded Queue: capacity = Integer.MAX_VALUE). Khi hệ thống quá tải, workQueue không bao giờ đầy nên số luồng không bao giờ tăng vượt core, và hàng triệu task tích tụ trong RAM dẫn đến java.lang.OutOfMemoryError: Java heap space. Trong sản xuất, luôn dùng ThreadPoolExecutor với ArrayBlockingQueue có chặn kích thước cụ thể.',
    trapWarning: 'Nhiều ứng viên nhầm tưởng: "Khi task vào thì thread pool sẽ tạo luồng đến maxPoolSize trước, nếu thiếu thì mới đẩy vào Queue". Hãy nhấn mạnh: ThreadPoolExecutor đẩy vào Queue TRƯỚC, Queue đầy rồi mới tạo tiếp luồng đến maxPoolSize!'
  },
  {
    id: 'q-81',
    category: 'Spring Boot',
    level: 'Intern',
    question: 'Phân biệt @Component, @Service, @Repository, @Controller? Cơ chế Component Scanning phát hiện chúng ra sao?',
    shortAnswer: '@Component là annotation gốc tổng quát đánh dấu một Java class là Spring-managed Bean. Ba annotation còn lại là các Stereo-type kế thừa (meta-annotated) từ @Component với mục đích biểu thị rõ ngữ nghĩa kiến trúc: @Service dùng cho tầng xử lý nghiệp vụ (Business Logic); @Repository dùng cho tầng truy cập dữ liệu (Data Access) và tự động chuyển đổi các ngoại lệ SQL thành DataAccessException của Spring; @Controller / @RestController dùng cho tầng giao tiếp HTTP API.',
    seniorDeepDive: 'Annotation @SpringBootApplication thực chất bao gồm @ComponentScan. Khi ứng dụng khởi động, Spring quét đệ quy các package nằm dưới package chứa class chính (Root Package). Sử dụng ASM framework để phân tích bytecode của các file .class trên đĩa, tìm kiếm các class mang annotation chứa meta @Component để đăng ký vào BeanDefinitionRegistry của IoC Container.',
    trapWarning: 'Nếu bạn đặt một class @Service ở ngoài thư mục gốc của file Application (ví dụ com.example.service trong khi App nằm ở com.example.app), Spring sẽ không thể quét thấy và ném lỗi NoSuchBeanDefinitionException lúc khởi động.'
  },
  {
    id: 'q-82',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Vòng đời (Lifecycle) đầy đủ của một Spring Bean từ lúc khởi tạo đến khi bị tiêu hủy diễn ra như thế nào?',
    shortAnswer: 'Vòng đời Spring Bean trải qua các giai đoạn chính: 1. Đọc BeanDefinition & Khởi tạo instance (Instantiate thông qua Constructor); 2. Tiêm phụ thuộc (Populate Properties / Dependency Injection); 3. Gọi các Aware Interfaces (BeanNameAware, ApplicationContextAware); 4. BeanPostProcessor.postProcessBeforeInitialization; 5. Gọi hàm khởi tạo (@PostConstruct -> InitializingBean.afterPropertiesSet -> custom initMethod); 6. BeanPostProcessor.postProcessAfterInitialization (Tạo Dynamic Proxy cho AOP); 7. Sẵn sàng phục vụ; 8. Tiêu hủy (@PreDestroy -> DisposableBean.destroy).',
    seniorDeepDive: 'BeanPostProcessor là trái tim ma thuật của Spring: Chính tại giai đoạn postProcessAfterInitialization, Spring kiểm tra xem bean có chứa các annotation như @Transactional, @Async, @Cacheable hay không. Nếu có, Spring sẽ bọc bean thật bằng một CGLIB hoặc JDK Dynamic Proxy để chặn (intercept) các lời gọi hàm trước khi chuyển tiếp vào bean thật.',
    trapWarning: 'Không bao giờ gọi logic phụ thuộc vào các bean được tiêm (@Autowired) bên trong Constructor của chính nó! Ở thời điểm Constructor chạy, các field phụ thuộc có thể chưa được Spring tiêm xong (vẫn là null). Hãy chuyển logic khởi tạo phụ thuộc đó vào phương thức đánh dấu @PostConstruct.'
  },
  {
    id: 'q-83',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Tại sao gọi method nội bộ cùng class (this.methodB()) thì @Transactional hoặc @Async không hoạt động (Spring AOP Proxy Trap)?',
    shortAnswer: 'Spring AOP triển khai bằng cơ chế bọc Proxy (Proxy Pattern). Khi một Bean bên ngoài gọi orderBean.methodA(), lời gọi đi qua lớp vỏ Proxy; lớp vỏ Proxy sẽ mở Transaction trước rồi mới ủy quyền vào instance thật. Tuy nhiên, nếu bên trong methodA() gọi trực tiếp this.methodB() (nơi có @Transactional), lời gọi diễn ra cục bộ trong chính instance thật mà không hề đi qua lớp vỏ Proxy, khiến annotation @Transactional trên methodB() bị bỏ qua 100%!',
    seniorDeepDive: 'Để khắc phục có 3 cách chuẩn: 1. (Khuyên dùng) Tách methodB() sang một class Service độc lập khác và tiêm vào; 2. Tự tiêm chính mình (Self-injection thông qua @Lazy OrderService self); 3. Lấy proxy hiện tại từ AopContext.currentProxy() (cần cấu hình @EnableAspectJAutoProxy(exposeProxy = true)).',
    trapWarning: 'Cạm bẫy tương tự xảy ra nếu bạn đánh dấu @Transactional trên một method private hoặc protected! Spring AOP (CGLIB proxy) chỉ có thể override các public method. Transaction đặt trên private method sẽ bị lờ đi trong im lặng mà không báo bất kỳ lỗi nào.'
  },
  {
    id: 'q-84',
    category: 'Spring Boot',
    level: 'Intern',
    question: 'Phân biệt sự khác nhau giữa @NotNull, @NotEmpty và @NotBlank trong Jakarta Bean Validation?',
    shortAnswer: '1. @NotNull: Giá trị không được bằng null, nhưng chấp nhận chuỗi rỗng "" hoặc chuỗi chỉ chứa dấu cách "   "; 2. @NotEmpty: Giá trị không được null VÀ kích thước (size/length) phải > 0, nhưng chấp nhận chuỗi chứa toàn dấu cách "   "; 3. @NotBlank: Giá trị không được null, kích thước > 0 VÀ sau khi trim() bỏ khoảng trắng thì độ dài vẫn phải > 0. Dành riêng cho chuỗi văn bản (String).',
    seniorDeepDive: '@NotNull có thể áp dụng cho mọi kiểu đối tượng (Integer, Date, Custom Object). @NotEmpty áp dụng cho String, Collection, Map hoặc Array (không cho phép tập hợp rỗng). @NotBlank chỉ áp dụng cho CharSequence / String. Đi làm, với các trường nhập liệu văn bản của người dùng (như username, password, address), 95% trường hợp bạn phải dùng @NotBlank để chặn người dùng nhập toàn phím Space.',
    trapWarning: 'Nếu bạn đặt @NotBlank trên một trường kiểu Integer age, ứng dụng sẽ quăng lỗi UnexpectedTypeException lúc khởi động vì @NotBlank không hỗ trợ kiểu số! Với kiểu số, hãy dùng @NotNull kết hợp @Min(1) / @Positive.'
  },
  {
    id: 'q-85',
    category: 'Database / JPA',
    level: 'Fresher',
    question: 'So sánh Soft Delete (Xóa mềm với is_deleted) và Hard Delete (Xóa cứng)? Cạm bẫy với Unique Index khi xóa mềm là gì?',
    shortAnswer: 'Hard Delete (DELETE FROM table) xóa vĩnh viễn dòng dữ liệu khỏi ổ cứng; nhanh, sạch DB nhưng không thể khôi phục và làm đứt gãy tính toàn vẹn dữ liệu lịch sử hóa đơn. Soft Delete cập nhật cờ (is_deleted = true hoặc deleted_at = NOW()); giúp bảo toàn dấu vết kiểm toán (Audit Trail) và dễ dàng khôi phục nhưng làm phình to dung lượng bảng và mọi câu query đều phải gắn thêm điều kiện WHERE is_deleted = false.',
    seniorDeepDive: 'Cạm bẫy Unique Constraint: Giả sử bảng users có Unique Index trên cột email. Khách hàng xóa tài khoản user@example.com (is_deleted = true). Sau đó, một người dùng mới vào đăng ký lại đúng email user@example.com thì Database sẽ quăng lỗi Duplicate Key Violation! Giải pháp chuẩn: 1. Sử dụng cột deleted_at (TIMESTAMP) và tạo Composite Unique Index (email, deleted_at), khi chưa xóa thì deleted_at = NULL (trong Postgres, NULL không trùng nhau); 2. Hoặc nếu MySQL (nơi NULL được tính nhiều bản ghi nhưng có thể phức tạp), lưu cờ deleted_id: khi chưa xóa mang giá trị 0, khi xóa gán bằng chính ID của bản ghi đó và đánh Unique (email, deleted_id).',
    trapWarning: 'Trong Spring Data JPA, nếu dùng Soft Delete kết hợp @SQLDelete và @SQLRestriction("is_deleted = false"), các quan hệ @ManyToOne đôi khi vẫn bị dính lỗi EntityNotFoundException nếu có một bản ghi con trỏ tới một bản ghi cha đã bị xóa mềm.'
  },
  {
    id: 'q-86',
    category: 'Database / JPA',
    level: 'Junior',
    question: '4 mức Transaction Isolation Level trong SQL ngăn chặn những hiện tượng bất thường nào (Dirty Read, Non-repeatable Read, Phantom Read)?',
    shortAnswer: '1. READ UNCOMMITTED: Cho phép đọc dữ liệu chưa commit của transaction khác ➔ Dính cả 3 hiện tượng; 2. READ COMMITTED (Mặc định của Oracle, Postgres, SQL Server): Chỉ đọc dữ liệu đã commit ➔ Ngăn được Dirty Read, nhưng vẫn dính Non-repeatable Read và Phantom Read; 3. REPEATABLE READ (Mặc định của MySQL InnoDB): Cùng 1 query chạy nhiều lần trong 1 transaction luôn thấy cùng 1 kết quả ➔ Ngăn Dirty Read và Non-repeatable Read (MySQL dùng MVCC + Next-Key Lock để ngăn luôn Phantom Read); 4. SERIALIZABLE: Thực thi tuần tự tuyệt đối ➔ Ngăn toàn bộ hiện tượng nhưng thông lượng (throughput) cực thấp.',
    seniorDeepDive: 'Định nghĩa 3 hiện tượng: - Dirty Read: Đọc trúng dữ liệu mà transaction khác đang sửa nhưng sau đó lại Rollback; - Non-repeatable Read: Đọc lại 1 dòng thấy dữ liệu của dòng đó bị transaction khác UPDATE đổi mất giá trị; - Phantom Read: Đọc lại 1 phạm vi (Range Query: WHERE age > 20) thấy xuất hiện thêm các dòng mới toanh do transaction khác INSERT thêm vào.',
    trapWarning: 'Không phải cứ đặt Isolation cao là tốt! Nâng lên SERIALIZABLE sẽ biến Database thành cổ chai nghiêm trọng do Lock Contention và tăng vọt nguy cơ Deadlock. 90% hệ thống thực tế tối ưu ở mức READ COMMITTED kết hợp Optimistic Locking (@Version) ở tầng ứng dụng.'
  },
  {
    id: 'q-87',
    category: 'Database / JPA',
    level: 'Intern',
    question: 'Phân biệt WHERE và HAVING trong SQL? Thứ tự thực thi logic (Logical Query Processing Order) của một câu SELECT diễn ra ra sao?',
    shortAnswer: 'WHERE lọc dữ liệu trên từng dòng đơn lẻ TRƯỚC khi dữ liệu được gom nhóm (GROUP BY) và không thể sử dụng các hàm tổng hợp (Aggregate Functions: COUNT, SUM, AVG). HAVING lọc dữ liệu trên các nhóm bản ghi SAU khi đã thực hiện GROUP BY và có thể dùng trực tiếp các hàm tổng hợp (ví dụ: HAVING COUNT(*) > 5).',
    seniorDeepDive: 'Thứ tự thực thi logic của động cơ SQL (RDBMS) hoàn toàn khác thứ tự viết code: 1. FROM & JOIN (Xác định nguồn bảng và tích Descartes); 2. WHERE (Lọc các dòng thoả mãn); 3. GROUP BY (Gom nhóm các dòng); 4. HAVING (Lọc các nhóm thoả mãn); 5. SELECT (Chiếu các cột và tính toán biểu thức); 6. DISTINCT (Loại bỏ bản ghi trùng); 7. ORDER BY (Sắp xếp kết quả); 8. LIMIT / OFFSET (Cắt lấy số dòng hiển thị).',
    trapWarning: 'Hiểu thứ tự thực thi giúp giải thích câu hỏi kinh điển: "Tại sao không thể dùng alias định nghĩa trong SELECT ở mệnh đề WHERE?" ➔ Vì WHERE được thực thi ở bước 2, trong khi SELECT và các alias mới chỉ được tính toán ở bước 5!'
  },
  {
    id: 'q-88',
    category: 'Testing & QA',
    level: 'Fresher',
    question: 'Phân biệt @Mock và @Spy trong Mockito? Khi nào dùng Mock và khi nào dùng Spy?',
    shortAnswer: '@Mock tạo ra một đối tượng hoàn toàn giả lập (Dummy Object), toàn bộ các method bên trong đều không chạy code thật mà mặc định trả về null, 0, false hoặc rỗng trừ khi bạn dùng when(...).thenReturn(...). @Spy bọc một đối tượng thật (Partial Mock): Mặc định toàn bộ các method sẽ gọi code thực thi thật tế, bạn chỉ can thiệp (override) một vài method cụ thể cần thiết bằng cú pháp doReturn(...).when(spy).method().',
    seniorDeepDive: 'Khi viết Unit Test: Khuyên dùng @Mock cho toàn bộ các dependency bên ngoài (như Repository, External API Client, Message Publisher) để cô lập hoàn toàn unit cần test. Chỉ dùng @Spy khi bạn đang kế thừa một Legacy Class khổng lồ có một method phụ khó test (như đọc file, lấy thời gian thực) mà bạn muốn mock riêng method đó trong khi vẫn giữ nguyên logic của các method còn lại.',
    trapWarning: 'Khi stub dữ liệu trên một @Spy object, nếu dùng when(spy.realMethod()).thenReturn(...) thì realMethod() THẬT VẪN SẼ BỊ CHẠY MỘT LẦN trước khi stub có hiệu lực! Hãy luôn dùng cú pháp doReturn(val).when(spy).method() để tránh kích hoạt side-effect không mong muốn.'
  },
  {
    id: 'q-89',
    category: 'Testing & QA',
    level: 'Junior',
    question: 'Tại sao không nên viết Unit Test trực tiếp cho private method? Nếu private method quá phức tạp thì refactor như thế nào?',
    shortAnswer: 'Unit Test nhằm mục đích kiểm chứng hợp đồng hành vi công khai (Public Interface / Observable Behavior) của class chứ không kiểm tra chi tiết cài đặt nội bộ (Implementation Details). Nếu test bám chặt vào private method, mỗi khi bạn tái cấu trúc (refactor) tên hàm hoặc tách nhỏ logic bên trong thì toàn bộ test sẽ vỡ vụn mặc dù hành vi bên ngoài của hệ thống không hề thay đổi.',
    seniorDeepDive: 'Nếu một private method quá phức tạp, có hàng trăm dòng logic tính toán và rẽ nhánh mà bạn cảm thấy khó chịu nếu không test riêng nó: Đó là một "Code Smell" (Dấu hiệu code bẩn) cảnh báo vi phạm Single Responsibility Principle (SRP). Giải pháp chuẩn kiến trúc: Tách private method đó ra thành một class độc lập riêng (ví dụ CalculatorHelper hoặc TaxEvaluator), biến method đó thành public của class mới, và inject class mới này vào class cũ.',
    trapWarning: 'Đừng bao giờ hạ quyền truy cập từ private xuống package-private (hoặc public) chỉ để phục vụ mục đích viết test, cũng như hạn chế dùng ReflectionTestUtils để gọi private method nếu không thực sự bắt buộc.'
  },
  {
    id: 'q-90',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'Cấu trúc JWT gồm những phần nào? Cơ chế xác thực chữ ký (Signature) hoạt động ra sao và tại sao KHÔNG ĐƯỢC lưu thông tin nhạy cảm vào Payload?',
    shortAnswer: 'JWT gồm 3 phần ngăn cách bởi dấu chấm: Header.Payload.Signature được mã hóa dưới dạng Base64URL. Server kiểm tra tính toàn vẹn bằng cách lấy (Header + Payload) kết hợp với Secret Key trên server để tính lại chữ ký mã băm (HMAC-SHA256). Nếu chữ ký mới trùng khớp với Signature trên token thì dữ liệu chưa bị can thiệp. KHÔNG ĐƯỢC lưu thông tin nhạy cảm (như mật khẩu, số thẻ tín dụng) vào Payload vì Base64URL CHỈ LÀ MÃ HÓA KÝ TỰ, KHÔNG PHẢI MÃ HÓA BẢO MẬT: Bất kỳ ai cũng có thể giải mã và đọc nội dung JSON trong 1 mili-giây!',
    seniorDeepDive: 'Khi attacker sửa đổi userId trong Payload từ 10 thành 1, chuỗi Header.Payload thay đổi. Vì attacker không biết chuỗi Secret Key bí mật được bảo vệ trong biến môi trường của server, nên không thể tạo ra Signature hợp lệ tương ứng. Khi gửi token lên, server tính lại chữ ký và phát hiện không khớp ➔ Quăng ngay SignatureException và từ chối request.',
    trapWarning: 'Hãy nhớ kiểm tra thuật toán trong Header! Lỗ hổng kinh điển CVE "Algorithm None": Attacker sửa Header thành {"alg": "none"}, bỏ phần Signature. Nếu backend dùng thư viện JWT cũ và không cấu hình chặt chẽ, server có thể tin tưởng token này là hợp lệ mà không cần kiểm tra chữ ký.'
  },
  {
    id: 'q-91',
    category: 'Hạ Tầng & Security',
    level: 'Intern',
    question: 'Phân biệt HTTP 401 Unauthorized vs 403 Forbidden? Khi nào dùng 400 Bad Request vs 422 Unprocessable Entity?',
    shortAnswer: '401 Unauthorized nghĩa là "Chưa xác thực danh tính" (Unauthenticated): Bạn chưa đăng nhập, token bị thiếu hoặc token đã hết hạn (Server không biết bạn là ai). 403 Forbidden nghĩa là "Không có quyền truy cập" (Unauthorized / Access Denied): Server biết bạn là ai, nhưng tài khoản của bạn (ví dụ Role USER) không được phép truy cập tài nguyên của ADMIN. 400 Bad Request dùng khi sai định dạng cú pháp (Malformed JSON, sai kiểu dữ liệu query param). 422 Unprocessable Entity dùng khi cú pháp JSON hoàn toàn đúng nhưng vi phạm quy tắc nghiệp vụ (Validation Error: Email không đúng định dạng, tuổi âm).',
    seniorDeepDive: 'Mặc dù mã 401 có tên là "Unauthorized", nhưng theo đặc tả RFC 9110 nó phục vụ cho Authentication. Khi trả về 401, server thường đính kèm header WWW-Authenticate chỉ dẫn cách đăng nhập. Khi trả về 403, việc client thử đăng nhập lại với cùng thông tin sẽ không mang lại kết quả gì.',
    trapWarning: 'Nhiều lập trình viên trả về 400 cho mọi loại lỗi validation nghiệp vụ. Đi làm ở các dự án chuẩn RESTful hoặc RFC 7807, phân định rành mạch giữa 400 (Client gửi body lỗi cú pháp) và 422 (Body hợp lệ nhưng dữ liệu không thỏa mãn validation ràng buộc) sẽ giúp Frontend phân loại và hiển thị form error cực kỳ tinh tế.'
  },
  {
    id: 'q-92',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'CORS (Cross-Origin Resource Sharing) là gì? Tại sao trình duyệt lại gửi Preflight Request (OPTIONS) trước request chính?',
    shortAnswer: 'CORS là cơ chế bảo mật do TRÌNH DUYỆT THỰC THI (không phải do Backend) dựa trên Same-Origin Policy (SOP), nhằm ngăn chặn một website độc hại gửi request ngầm tới domain khác để lấy cắp dữ liệu người dùng. Nếu request không phải là Simple Request (ví dụ có header Authorization, dùng method PUT/DELETE hoặc Content-Type là application/json), trình duyệt sẽ tự động gửi trước một request thăm dò dạng HTTP OPTIONS (gọi là Preflight Request) để hỏi xem Backend có cho phép domain hiện tại gửi request hay không.',
    seniorDeepDive: 'Trong Preflight Request, trình duyệt gửi các header: Origin, Access-Control-Request-Method, Access-Control-Request-Headers. Backend phải phản hồi HTTP 200/204 kèm header Access-Control-Allow-Origin: https://myfrontend.com. Chỉ khi kiểm tra thấy header này trùng khớp, trình duyệt mới chính thức gửi request thật sự tiếp theo (POST/PUT/DELETE).',
    trapWarning: 'Nếu bạn dùng Postman hoặc curl gọi API mà thấy thành công 100%, nhưng trên giao diện web React/Vue thì bị lỗi CORS màu đỏ trong Console: Hãy nhớ ngay rằng CORS là cơ chế của Trình Duyệt. Postman không phải trình duyệt nên không bao giờ bị chặn CORS!'
  },
  {
    id: 'q-93',
    category: 'Kỹ Năng & Live Coding',
    level: 'Intern',
    question: 'Áp dụng phương pháp STAR (Situation, Task, Action, Result) trả lời câu hỏi: "Hãy kể về một lần em gặp bất đồng quan điểm kỹ thuật với đồng đội hoặc mentor"?',
    shortAnswer: 'Cấu trúc STAR: S (Bối cảnh dự án đồ án/thực tập) -> T (Nhiệm vụ cụ thể cần hoàn thành) -> A (Hành động chuyên nghiệp của em: lắng nghe, thu thập số liệu benchmark, không tranh cãi bằng cảm tính) -> R (Kết quả đạt được và bài học rút ra). Luôn thể hiện tinh thần tôn trọng đồng đội, lấy dữ liệu và mục tiêu chung của sản phẩm làm trọng tâm.',
    seniorDeepDive: 'Mẫu trả lời điểm 10: "Khi làm đồ án cổng thanh toán (S), nhóm em cần lưu trữ giỏ hàng tạm thời (T). Bạn cùng nhóm đề xuất lưu trực tiếp vào MySQL bằng cách thêm bảng cart_items, còn em muốn dùng Redis Hash để tối ưu tốc độ đọc ghi sub-millisecond. Thay vì tranh cãi lý thuyết (A), em chủ động viết một script benchmark nhỏ bằng Apache Bench mô phỏng 200 concurrent users. Kết quả cho thấy phương án Redis giảm 85% độ trễ và không gây lock bảng Database. Em trình bày số liệu này cho bạn và mentor trong buổi họp kỹ thuật, bạn đồng thuận và cả nhóm thống nhất dùng Redis (R). Qua đó em học được bài học: Khi bất đồng quan điểm kỹ thuật, số liệu thực nghiệm và giải pháp minh bạch luôn có sức thuyết phục cao hơn cảm tính cá nhân."',
    trapWarning: 'Tuyệt đối không đổ lỗi cho đồng đội ("Do bạn ấy lười", "Do mentor khó tính"). Câu hỏi này kiểm tra kỹ năng giao tiếp (Communication), trí tuệ cảm xúc (EQ) và tác phong giải quyết xung đột dựa trên khoa học kỹ thuật.'
  },
  {
    id: 'q-94',
    category: 'Kỹ Năng & Live Coding',
    level: 'Fresher',
    question: 'Khi nhận một task mà yêu cầu (requirements) còn rất mơ hồ và tài liệu sơ sài, em sẽ xử lý như thế nào để hoàn thành đúng hạn và đúng kỳ vọng?',
    shortAnswer: 'Quy trình 4 bước xử lý chuyên nghiệp: 1. Đọc kỹ và tự rà soát luồng dữ liệu (Input - Output - Edge cases); 2. Phác thảo tài liệu ngắn gọn (API Contract Draft dạng Swagger hoặc sơ đồ luồng Sequence); 3. Lên lịch hẹn 15 phút trao đổi trực tiếp với Business Analyst (BA) hoặc Senior để làm rõ các điểm mơ hồ bằng câu hỏi dạng Có/Không hoặc chọn phương án A/B; 4. Xác nhận lại bằng văn bản trên Ticket/Slack trước khi bắt tay vào code.',
    seniorDeepDive: 'Sai lầm chết người của người mới: "Cứ tưởng là như vậy" rồi tự cắm đầu code suốt 1 tuần, đến ngày demo thì sản phẩm hoàn toàn sai lệch với mong đợi của Product Owner. Kỹ sư chuyên nghiệp luôn áp dụng nguyên tắc: "Confirm sớm - Sai sớm - Sửa rẻ". Chi phí sửa lỗi requirement trước khi code chỉ bằng 1/10 chi phí sửa sau khi đã viết xong cả logic và database migration.',
    trapWarning: 'Không bao giờ hỏi những câu chung chung như: "Anh ơi tính năng này làm sao ạ?". Hãy chuẩn bị sẵn câu hỏi có giải pháp: "Em thấy tính năng xuất file Excel có thể xảy ra trường hợp dữ liệu 500,000 dòng gây tràn RAM. Em đề xuất phân luồng xử lý bất đồng bộ gửi qua email hoặc giới hạn tối đa 50,000 dòng, anh thấy phương án nào phù hợp hơn cho giai đoạn này?"'
  },
  {
    id: 'q-95',
    category: 'Kỹ Năng & Live Coding',
    level: 'Fresher',
    question: 'Nếu lỡ tay làm lỗi hệ thống trên môi trường dev/staging hoặc đẩy nhầm code có bug nghiêm trọng, các bước xử lý chuyên nghiệp của em là gì?',
    shortAnswer: 'Quy trình 5 bước khắc phục sự cố có trách nhiệm: 1. Giữ bình tĩnh và Dừng ngay hành động gây hại (Stop the bleeding); 2. Thông báo ngay lập tức cho Team Lead / Senior trực tiếp, nêu rõ: Chuyện gì vừa xảy ra, phạm vi ảnh hưởng và trạng thái hiện tại (Tuyệt đối không giấu lỗi); 3. Phối hợp Revert code hoặc khôi phục dữ liệu từ bản sao lưu gần nhất; 4. Điều tra nguyên nhân gốc rễ (Root Cause Analysis - RCA); 5. Tham gia buổi họp Blameless Post-mortem và đề xuất giải pháp phòng ngừa (thêm Unit Test, chặn quyền script trên môi trường chung).',
    seniorDeepDive: 'Trong văn hóa kỹ thuật hiện đại (như Google, Netflix): Con người luôn có thể phạm sai lầm. Nếu một người mới có thể vô tình xóa nhầm Database hay đẩy code chết lên Staging, lỗi 80% thuộc về quy trình và hệ thống phòng vệ (thiếu CI/CD lint, cấp thừa quyền tài khoản, thiếu môi trường sandbox an toàn). Điểm mấu chốt khi phỏng vấn là chứng minh bạn là người trung thực, dám nhận trách nhiệm (Accountability) và học hỏi sâu sắc từ sự cố.',
    trapWarning: 'Cấm kỵ tuyệt đối: Im lặng xóa log hoặc âm thầm tìm cách lấp liếm để không ai biết. Trong hệ thống doanh nghiệp có đầy đủ Audit Log và Git history, hành động giấu lỗi sẽ khiến bạn mất hoàn toàn uy tín và có thể bị chấm dứt hợp đồng thử việc ngay lập tức.'
  },

  // ========================================================
  // PHẦN BỔ SUNG: CÂU HỎI "TRÚNG TỦ" THỰC CHIẾN HIỆN ĐẠI (CÂU 96 - 110)
  // ========================================================
  {
    id: 'q-96',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Java 21 Virtual Threads (Project Loom) khác Platform Threads như thế nào? Hiện tượng Carrier Thread Pinning là gì?',
    shortAnswer: 'Platform Thread ánh xạ 1-1 với OS Thread (nặng ~1MB stack, chỉ tạo được vài ngàn luồng). Virtual Thread là luồng siêu nhẹ do JVM quản lý (ánh xạ M:N lên vài Carrier OS Threads), tự động unmount khi gặp blocking I/O nên có thể chạy hàng trăm ngàn đến hàng triệu tác vụ đồng thời.',
    seniorDeepDive: 'Khi một Virtual Thread thực thi mã bên trong khối `synchronized` (hoặc gọi JNI native method) rồi gặp blocking I/O (như gọi DB/HTTP), nó bị ghim cứng (pinned) vào Carrier OS Thread và không thể unmount (trên Java 21–23). Điều này làm tê liệt Carrier Pool. Giải pháp: thay `synchronized` bao quanh I/O bằng `ReentrantLock` (và nâng cấp JDK 24+ với JEP 491 đã giải quyết triệt để pinning).',
    trapWarning: 'Phỏng vấn viên sẽ hỏi: "Vậy có nên dùng Virtual Threads cho tác vụ CPU-bound nặng (như nén video, tính toán ma trận) không?" ➔ KHÔNG! Virtual Threads chỉ tối ưu cho I/O-bound concurrency; với CPU-bound nó không nhanh hơn Platform Thread vì số nhân CPU vật lý không đổi.'
  },
  {
    id: 'q-97',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Tại sao gọi một method có @Transactional từ một method khác TRONG CÙNG MỘT CLASS lại không có tác dụng (Self-Invocation Trap)?',
    shortAnswer: 'Spring quản lý @Transactional thông qua cơ chế AOP Proxy (JDK Dynamic Proxy hoặc CGLIB). Khi gọi từ bên ngoài, lời gọi đi qua Proxy nên Transaction được mở. Nhưng khi gọi nội bộ `this.saveOrder()` trong cùng class, lời gọi đi thẳng vào object gốc (bỏ qua hoàn toàn lớp Proxy) nên Transaction KHÔNG BAO GIỜ được khởi tạo!',
    seniorDeepDive: 'Ngoài ra, `@Transactional` cũng vô hiệu hóa với method `private`, `final`, hoặc `static` (vì CGLIB không thể override các method này để tạo proxy subclass). Cách xử lý chuẩn kiến trúc nhất là tách method cần transaction sang một `@Service` bean riêng biệt (tuân thủ SRP) thay vì tự inject chính mình.',
    trapWarning: 'Bẫy kép: Phỏng vấn viên thường hỏi tiếp "Mặc định @Transactional rollback khi gặp Checked Exception không?" ➔ KHÔNG! Mặc định Spring chỉ rollback khi gặp Unchecked Exception (`RuntimeException` và `Error`). Muốn rollback cả Checked Exception bắt buộc phải khai báo `@Transactional(rollbackFor = Exception.class)`.'
  },
  {
    id: 'q-98',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Cấu hình HikariCP Connection Pool bao nhiêu connection là tối ưu? Tại sao đặt maximumPoolSize = 200 lại thường làm hệ thống CHẬM HƠN?',
    shortAnswer: 'Công thức vàng từ chính đội ngũ HikariCP: `connections = (core_count * 2) + effective_spindle_count`. Với DB server 8 CPU cores dùng SSD, chỉ khoảng 16–20 connections là tối ưu. Đặt 200 connections gây ra bão OS Context Switching và tranh chấp lock dữ dội bên trong Database Engine, khiến throughput sụt giảm nghiêm trọng.',
    seniorDeepDive: 'Database chỉ có số nhân CPU vật lý hữu hạn để thực thi query đồng thời. Khi 200 connections cùng tranh nhau 8 cores, CPU dành phần lớn thời gian để chuyển đổi ngữ cảnh (Context Switch) và chờ Mutex/Latch trong Buffer Pool thay vì chạy SQL. Thay vì tăng pool lên 200, hãy giữ pool nhỏ (10–25) và để request xếp hàng gọn gàng trong bộ nhớ ứng dụng.',
    trapWarning: 'Bẫy chết người khi chạy Microservices: Nếu mỗi Pod cấu hình 20 connections và Kubernetes autoscale lên 30 Pods, tổng cộng sẽ có 600 connections đổ vào 1 DB duy nhất — dễ chạm ngưỡng `max_connections` của PostgreSQL! Cần tính tổng số Pod hoặc đặt PgBouncer ở giữa.'
  },
  {
    id: 'q-99',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Cơ chế MVCC (Multi-Version Concurrency Control) trong PostgreSQL khác gì InnoDB (MySQL)? Tại sao PostgreSQL cần VACUUM?',
    shortAnswer: 'MVCC giúp "người đọc không chặn người ghi và người ghi không chặn người đọc" bằng cách lưu nhiều phiên bản của cùng một dòng dữ liệu. InnoDB lưu phiên bản cũ trong Undo Log riêng biệt; còn PostgreSQL giữ trực tiếp bản cũ (Dead Tuples) ngay trong bảng chính (Heap Table) nên cần tiến trình Autovacuum định kỳ dọn dẹp để tái sử dụng dung lượng.',
    seniorDeepDive: 'Trong PostgreSQL, mỗi câu lệnh UPDATE thực chất là đánh dấu bản cũ hết hạn (`xmax`) và chèn một bản sao mới (INSERT). Nếu Autovacuum bị cấu hình chậm hoặc có một transaction mở treo quá lâu (Long-running Transaction), Dead Tuples không được dọn gây phình bảng (Table Bloat), làm hỏng hiệu năng Index Scan và có nguy cơ chạm giới hạn Transaction ID Wraparound.',
    trapWarning: 'Hỏi ngược hay gặp: "Vậy trong PostgreSQL, bảng có tỷ lệ UPDATE cực cao nên tối ưu thế nào?" ➔ Giảm `fillfactor` xuống 70–80% để tận dụng **HOT Updates (Heap-Only Tuples)**, tránh phải cập nhật lại các B-Tree Index phụ khi cột được sửa không nằm trong Index.'
  },
  {
    id: 'q-100',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Cache Stampede (Thundering Herd) là gì? Làm sao ngăn chặn khi một Hot Key trên Redis vừa hết hạn TTL?',
    shortAnswer: 'Cache Stampede xảy ra khi một key cực nóng (ví dụ trang chủ Flash Sale) vừa hết hạn TTL, khiến hàng ngàn request đồng thời bị Cache Miss và cùng ập thẳng xuống Database để tính toán lại, làm sập Database trong vài giây.',
    seniorDeepDive: 'Có 3 chiến lược phòng vệ chuẩn Production: 1. **Distributed Lock / Singleflight**: Chỉ cho duy nhất 1 thread giữ khóa (Redis `SET NX PX`) đi đọc DB và nạp lại cache, các thread còn lại chờ hoặc đọc giá trị cũ tạm thời. 2. **Logical Expiration / Refresh-Ahead**: Không để key hết hạn cứng; khi gần hết TTL thì kích hoạt background thread tự làm mới trước. 3. **TTL Jitter**: Cộng thêm độ lệch ngẫu nhiên vào TTL (vd: `300s + random(0..60s)`) để tránh hàng loạt key hết hạn cùng lúc.',
    trapWarning: 'Cẩn thận khi dùng Distributed Lock: Phải đặt timeout cho lock và thời gian chờ tối đa (wait timeout) cho các thread đang đợi, nếu không thread xử lý DB bị treo sẽ kéo toàn bộ các thread đang chờ chết theo!'
  },
  {
    id: 'q-101',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Tại sao lưu tiền/đơn hàng vào Database rồi gọi kafkaTemplate.send() ngay trong cùng hàm lại gây mất dữ liệu (Dual-Write Problem)? Giải pháp là gì?',
    shortAnswer: 'Database và Kafka là 2 hệ thống phân tán độc lập, không nằm trong cùng 1 ACID transaction. Nếu DB commit thành công nhưng mạng sang Kafka rớt (hoặc Pod crash ngay trước lúc send), sự kiện sẽ MẤT VĨNH VIỄN. Ngược lại, nếu gửi Kafka trước rồi DB rollback, các service khác sẽ xử lý dữ liệu "ma" không hề tồn tại!',
    seniorDeepDive: 'Giải pháp chuẩn công nghiệp là **Transactional Outbox Pattern**: Trong CÙNG MỘT ACID transaction với bảng `orders`, ta chèn thêm 1 bản ghi sự kiện vào bảng `outbox_events`. Sau đó dùng **Debezium CDC** (đọc trực tiếp Binlog/WAL của DB) hoặc Polling Worker để đẩy sự kiện từ bảng Outbox sang Kafka đảm bảo At-Least-Once Delivery.',
    trapWarning: 'Vì Outbox đảm bảo *At-Least-Once* (có thể gửi trùng sự kiện nếu mạng chập chờn), phía Kafka Consumer **BẮT BUỘC phải thiết kế Idempotent** (kiểm tra `eventId` đã xử lý chưa trước khi cộng/trừ tiền).'
  },
  {
    id: 'q-102',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Kafka Consumer Group Rebalance Storm là gì? Tại sao CooperativeStickyAssignor tốt hơn Eager Rebalance?',
    shortAnswer: 'Rebalance xảy ra khi một Consumer mới gia nhập, bị crash, hoặc xử lý 1 batch quá lâu vượt ngưỡng `max.poll.interval.ms`. Với Eager Rebalance cũ (Stop-the-World), toàn bộ các Consumer trong Group đều bị thu hồi partition và NGỪNG XỬ LÝ hoàn toàn trong lúc chia lại — gây tăng vọt Consumer Lag.',
    seniorDeepDive: '**CooperativeStickyAssignor** (Incremental Cooperative Rebalance) cho phép các Consumer tiếp tục xử lý những partition không bị ảnh hưởng và chỉ chuyển giao đúng phần partition cần cân bằng lại qua 2 pha nhẹ nhàng. Kết hợp cùng `group.instance.id` (Static Membership) giúp tránh rebalance không cần thiết khi Pod chỉ restart nhanh trong vài giây.',
    trapWarning: 'Nguyên nhân số 1 gây Rebalance Storm ngoài thực tế: Consumer gọi External API bị chậm làm vượt `max.poll.interval.ms` (mặc định 5 phút) ➔ Broker tưởng Consumer chết ➔ đá khỏi Group ➔ đẩy message sang Consumer khác ➔ Consumer khác cũng timeout theo! Khắc phục: giảm `max.poll.records` và đặt HTTP timeout chặt.'
  },
  {
    id: 'q-103',
    category: 'Hệ Thống & Tải Cao',
    level: 'Fresher',
    question: 'Idempotency Key trong API thanh toán hoạt động như thế nào để chống trừ tiền 2 lần khi người dùng bấm nút Thanh Toán liên tục hoặc mạng retry?',
    shortAnswer: 'Client sinh ra một mã duy nhất (UUIDv4/UUIDv7) gửi trong header `Idempotency-Key` cho mỗi lần thanh toán. Server lưu key này kèm trạng thái/kết quả response (trong DB có Unique Constraint hoặc Redis). Nếu nhận lại đúng key đó lần 2, Server KHÔNG trừ tiền lại mà trả về y nguyên kết quả của lần xử lý đầu tiên.',
    seniorDeepDive: 'Xử lý Race Condition khi 2 request trùng `Idempotency-Key` đến cùng 1 mili-giây: Dùng `INSERT ... ON CONFLICT DO NOTHING` (Unique Index trên `idempotency_key`) hoặc Redis `SET NX`. Request thứ 2 thấy key đang ở trạng thái `IN_PROGRESS` sẽ nhận mã `409 Conflict` (hoặc đợi) thay vì chạy song song giao dịch trừ tiền.',
    trapWarning: 'Không bao giờ dùng `SELECT` kiểm tra tồn tại rồi mới `INSERT` ở tầng Java mà thiếu Unique Constraint ở Database — dưới tải cao 2 request song song sẽ cùng đọc thấy "chưa có" và trừ tiền khách hàng 2 lần!'
  },
  {
    id: 'q-104',
    category: 'Hạ Tầng & Security',
    level: 'Junior',
    question: 'OAuth 2.0 Authorization Code Flow với PKCE hoạt động ra sao và tại sao bắt buộc dùng PKCE cho SPA (React/Vue) và Mobile App?',
    shortAnswer: 'SPA và Mobile App là Public Clients — không thể giấu bí mật `client_secret` an toàn trong code frontend. PKCE khắc phục bằng cách: Client tạo một chuỗi ngẫu nhiên `code_verifier`, băm SHA-256 thành `code_challenge` gửi lúc xin Authorization Code. Khi đổi Code lấy Access Token, Client phải gửi `code_verifier` gốc để Authorization Server xác minh khớp mã băm.',
    seniorDeepDive: 'Nếu kẻ tấn công (hoặc một app độc hại trên điện thoại) đánh cắp được `authorization_code` qua Redirect URI, chúng vẫn không thể đổi lấy Access Token vì không sở hữu `code_verifier` gốc chỉ nằm trong bộ nhớ của app hợp lệ. Theo chuẩn OAuth 2.1, PKCE là bắt buộc cho mọi Authorization Code flow.',
    trapWarning: 'Tuyệt đối không dùng Implicit Flow (`response_type=token`) nữa vì Access Token bị lộ trực tiếp trên URL fragment (`#access_token=...`), lưu trong lịch sử trình duyệt và Referer header.'
  },
  {
    id: 'q-105',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Làm thế nào để thay đổi cấu trúc bảng Database (đổi tên cột, thêm cột NOT NULL) trên Production mà KHÔNG GÂY DOWNTIME (Zero-Downtime Migration)?',
    shortAnswer: 'Áp dụng chiến lược **Expand & Contract (Parallel Change)** gồm 4 bước triển khai tách rời thay vì chạy 1 lệnh `ALTER TABLE RENAME COLUMN` trực tiếp (vốn làm crash toàn bộ các Pod phiên bản cũ đang chạy song song trong lúc Rolling Update).',
    seniorDeepDive: 'Quy trình 4 bước chuẩn Production: 1. **Expand**: Thêm cột mới (nullable) vào DB. 2. **Dual-Write & Backfill**: Deploy code mới ghi đồng thời vào cả cột cũ và cột mới, chạy batch script backfill dữ liệu cũ sang cột mới. 3. **Switch Read**: Deploy code đọc từ cột mới và thêm ràng buộc `NOT NULL` (dùng `NOT VALID` rồi `VALIDATE CONSTRAINT` trên PostgreSQL để tránh khóa bảng). 4. **Contract**: Khi không còn Pod nào dùng cột cũ, xóa cột cũ ở lần deploy sau.',
    trapWarning: 'Trên PostgreSQL cũ hoặc MySQL không dùng `ALGORITHM=INPLACE`, việc chạy `ALTER TABLE ADD COLUMN ... DEFAULT ...` hoặc `CREATE INDEX` thường (không có `CONCURRENTLY`) sẽ giữ `ACCESS EXCLUSIVE LOCK`, làm treo toàn bộ traffic đọc/ghi của hệ thống!'
  },
  {
    id: 'q-106',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'So sánh thuật toán Rate Limiting: Token Bucket vs Sliding Window Log vs Sliding Window Counter? Dùng cái nào cho API Gateway?',
    shortAnswer: 'Token Bucket cho phép lưu lượng tăng đột biến ngắn hạn (burst) mượt mà và tốn rất ít RAM (O(1)). Sliding Window Counter kết hợp sự chính xác gần như tuyệt đối (chống bẫy Boundary Burst của Fixed Window) với chi phí bộ nhớ O(1), nên là lựa chọn phổ biến nhất trên Redis cho API Gateway.',
    seniorDeepDive: 'Fixed Window Counter có lỗ hổng kinh điển ở ranh giới phút: giới hạn 100 req/phút nhưng attacker gửi 100 req lúc 00:59 và 100 req lúc 01:01 ➔ thực tế lọt tới 200 req chỉ trong 2 giây! Sliding Window Log chính xác 100% (dùng Redis Sorted Set) nhưng tốn nhiều RAM nếu user gửi hàng chục ngàn req. Triển khai trên Redis LUÔN phải bọc trong **Lua Script** để đảm bảo tính nguyên tử (Atomic).',
    trapWarning: 'Nếu viết Rate Limiter bằng 2 lệnh rời `redis.get()` rồi `redis.incr()` từ Java sẽ bị Race Condition ở tải cao. Bắt buộc gộp vào 1 Redis Lua Script chạy đơn luồng nguyên tử trên Redis Server.'
  },
  {
    id: 'q-107',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Graceful Shutdown trong Spring Boot & Kubernetes hoạt động như thế nào để không làm đứt gãy request đang xử lý khi Deploy bản mới?',
    shortAnswer: 'Khi Kubernetes gửi tín hiệu `SIGTERM` để dừng Pod cũ, Spring Boot với `server.shutdown=graceful` sẽ ngừng nhận request mới nhưng vẫn giữ server sống (tối đa theo `spring.lifecycle.timeout-per-shutdown-phase`) để hoàn tất trọn vẹn các HTTP request và Kafka message đang xử lý dở trước khi đóng kết nối DB.',
    seniorDeepDive: 'Bẫy thực tế trên Kubernetes: `SIGTERM` và quá trình cập nhật bảng định tuyến `kube-proxy` / Load Balancer diễn ra **bất đồng bộ**. Pod có thể nhận `SIGTERM` trước khi Load Balancer kịp ngừng đẩy traffic mới vào Pod đó vài giây! Giải pháp chuẩn: thêm `preStop` lifecycle hook (`sleep 10`) trong K8s Deployment và đặt `terminationGracePeriodSeconds` lớn hơn tổng `preStop + shutdown-timeout`.',
    trapWarning: 'Nếu không bật Graceful Shutdown (mặc định Spring Boot cũ là `immediate`), mỗi lần deploy hoặc scale-down, khách hàng đang gọi API thanh toán sẽ nhận ngay lỗi `502 Bad Gateway` hoặc giao dịch bị cắt ngang giữa chừng!'
  },
  {
    id: 'q-108',
    category: 'Core Java',
    level: 'Junior',
    question: 'Phân biệt CompletableFuture.thenApply() vs thenApplyAsync() và tại sao KHÔNG NÊN dùng ForkJoinPool.commonPool() cho tác vụ gọi I/O?',
    shortAnswer: '`thenApply()` thực thi tiếp trên chính thread vừa hoàn thành stage trước (hoặc thread gọi nếu đã xong). `thenApplyAsync()` đẩy tác vụ sang một thread khác (mặc định là `ForkJoinPool.commonPool()`). Tuyệt đối không dùng `commonPool()` cho blocking I/O (gọi HTTP/DB) vì số thread của nó rất nhỏ (bằng `CPU cores - 1`) và dùng chung toàn bộ JVM.',
    seniorDeepDive: 'Khi các tác vụ blocking I/O chiếm hết `ForkJoinPool.commonPool()`, toàn bộ các Parallel Stream và CompletableFuture khác trong cùng ứng dụng sẽ bị treo cứng (Thread Starvation). Luôn truyền một `Executor` tách biệt (Bounded ThreadPoolExecutor hoặc `Executors.newVirtualThreadPerTaskExecutor()` trên Java 21+) vào tham số thứ 2 của `supplyAsync(..., executor)` và `thenApplyAsync(..., executor)`.',
    trapWarning: 'Luôn gắn `.orTimeout(3, TimeUnit.SECONDS)` (Java 9+) hoặc `.completeOnTimeout(...)` khi gọi bất đồng bộ sang dịch vụ bên ngoài để tránh Future treo vĩnh viễn làm rò rỉ bộ nhớ.'
  },
  {
    id: 'q-109',
    category: 'Testing & QA',
    level: 'Fresher',
    question: 'Testcontainers giải quyết vấn đề gì so với việc dùng H2 In-Memory Database trong Integration Test Spring Boot?',
    shortAnswer: 'H2 chỉ mô phỏng cú pháp SQL cơ bản, hoàn toàn khác PostgreSQL/MySQL ở các tính năng thực tế như JSONB, Window Functions, `ON CONFLICT`, Locking hay hành vi Index. Testcontainers khởi chạy Docker container chứa ĐÚNG engine Database/Redis/Kafka thật ngay trong lúc chạy test, giúp phát hiện bug SQL thật trước khi lên Production.',
    seniorDeepDive: 'Từ Spring Boot 3.1+, annotation `@ServiceConnection` kết hợp với `@Testcontainers` giúp tự động tiêm `spring.datasource.url/username/password` từ container đang chạy mà không cần viết boilerplate `@DynamicPropertySource`. Dùng Singleton Container Pattern (khởi động 1 lần dùng chung cho cả test suite) để giữ tốc độ chạy CI nhanh.',
    trapWarning: 'Rất nhiều dự án bị "Test Xanh nhưng Production Đỏ" chỉ vì dùng H2 khi test rồi gặp lỗi cú pháp PostgreSQL Native Query hoặc sai hành vi `Isolation Level` lúc deploy thật.'
  },
  {
    id: 'q-110',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'Liveness Probe và Readiness Probe trong Kubernetes khác nhau ở điểm sống còn nào? Hậu quả nếu cấu hình sai kiểm tra DB trong Liveness Probe?',
    shortAnswer: '**Readiness Probe** quyết định Pod có được nhận traffic từ Service/Load Balancer hay không (nếu fail -> tạm cắt traffic, KHÔNG restart Pod). **Liveness Probe** quyết định Pod có bị treo chết cần khởi động lại hay không (nếu fail -> K8s KILL và restart Pod ngay lập tức).',
    seniorDeepDive: 'Bẫy kinh điển khiến cả hệ thống sập dây chuyền (Cascading Outage): Nếu bạn gắn kiểm tra kết nối Database vào **Liveness Probe**, khi DB chập chờn 5 giây, K8s sẽ thấy toàn bộ 20 Pods đều fail Liveness và đồng loạt KILL + RESTART cả 20 Pods! Khi DB vừa hồi phục, 20 Pods cùng khởi động lại (Thundering Herd) làm DB sập tiếp! Quy tắc vàng: Liveness chỉ kiểm tra sức khỏe nội bộ JVM (không deadlock), còn kiểm tra DB/Redis chỉ đặt ở Readiness Probe (hoặc tách riêng).',
    trapWarning: 'Với ứng dụng Spring Boot khởi động chậm (mất 30–45 giây load Hibernate/Bean), hãy cấu hình thêm **Startup Probe** để K8s không vội giết Pod trước khi nó kịp khởi động xong!'
  },

  // ========================================================
  // PHẦN BỔ SUNG: 55 CÂU HỎI FRESHER / JUNIOR / MIDDLE (CÂU 111 - 165)
  // ========================================================
  {
    id: 'q-111',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Hợp đồng (Contract) giữa equals() và hashCode() là gì? Điều gì xảy ra nếu dùng một object có field bị thay đổi sau khi đưa vào HashMap làm Key?',
    shortAnswer: 'Hợp đồng chuẩn: (1) Nếu `a.equals(b) == true` thì BẮT BUỘC `a.hashCode() == b.hashCode()`. (2) Ngược lại, cùng `hashCode()` KHÔNG bắt buộc `equals()` phải bằng nhau (hash collision). Nếu field tham gia tính `hashCode()` của Key bị sửa sau khi `put()` vào `HashMap`, Key sẽ bị "mất tích" (`map.get(key)` trả về `null`) và gây rò rỉ bộ nhớ (Memory Leak).',
    seniorDeepDive: 'Khi gọi `map.put(k, v)`, `HashMap` tính bucket dựa trên `hashCode()` tại thời điểm `put`. Nếu bạn đổi thuộc tính của `k` sau đó, lần `map.get(k)` tiếp theo sẽ tính ra chỉ số bucket khác hoàn toàn và không tìm thấy entry cũ, kể cả `map.remove(k)` cũng không xóa được entry cũ đó khỏi Heap. Đây là lý do Key của `HashMap` nên luôn là Immutable (`String`, `UUID`, `Integer`, Java `record`).',
    trapWarning: 'Bẫy JPA cực kỳ hay gặp: Dùng `@Data` của Lombok trên `@Entity` tạo `equals()/hashCode()` dựa trên mọi field (bao gồm `id` đang là `null` trước khi `persist` rồi đổi sang số sau khi `persist`) sẽ làm hỏng hoàn toàn `Set<Entity>`!'
  },
  {
    id: 'q-112',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Phân biệt String, StringBuilder và StringBuffer? Từ Java 9+, toán tử nối chuỗi "+" được JVM tối ưu ra sao?',
    shortAnswer: '`String` là bất biến (immutable). `StringBuilder` là mutable và KHÔNG thread-safe nên chạy nhanh nhất trong đơn luồng. `StringBuffer` là mutable và thread-safe (các method được bọc `synchronized`) nên chậm hơn `StringBuilder`.',
    seniorDeepDive: 'Từ Java 9+ (JEP 280), phép nối chuỗi trên 1 dòng như `"User:" + id + ":" + role` không còn biên dịch ra `new StringBuilder().append(...)` nữa mà dùng lệnh bytecode **`invokedynamic`** gọi `StringConcatFactory.makeConcatWithConstants`, giúp tính chính xác độ dài mảng `byte[]` trước và cấp phát đúng 1 lần duy nhất. Tuy nhiên, bên trong **vòng lặp `for/while`**, compiler vẫn tạo `StringBuilder` mới mỗi vòng nên bạn VẪN PHẢI tự khai báo `StringBuilder` bên ngoài vòng lặp.',
    trapWarning: 'Từ Java 9+, `String` dùng Compact Strings (`byte[]` + cờ `coder` LATIN1/UTF16 thay vì `char[]`), giúp tiết kiệm gần 50% dung lượng Heap cho chuỗi ASCII/tiếng Anh.'
  },
  {
    id: 'q-113',
    category: 'Core Java',
    level: 'Fresher',
    question: 'Phân biệt Comparable và Comparator? Tại sao viết `(a, b) -> a.getPrice() - b.getPrice()` lại là một lỗi nghiêm trọng?',
    shortAnswer: '`Comparable<T>` định nghĩa thứ tự tự nhiên mặc định ngay bên trong chính class (override `compareTo(T o)`). `Comparator<T>` định nghĩa tiêu chí sắp xếp tách rời bên ngoài class (override `compare(T o1, T o2)`), cho phép sắp xếp 1 class theo nhiều tiêu chí khác nhau mà không sửa code gốc.',
    seniorDeepDive: 'Viết `a - b` để so sánh 2 số `int` có nguy cơ **Integer Overflow** (tràn số): ví dụ `a = -2_000_000_000` và `b = 1_000_000_000`, phép trừ `a - b` sẽ tràn thành số dương, làm đảo ngược hoàn toàn kết quả sắp xếp và thậm chí gây `IllegalArgumentException: Comparison method violates its general contract` trong TimSort! Luôn dùng `Integer.compare(a, b)` hoặc `Comparator.comparingInt(...)`.',
    trapWarning: 'Khi dùng `TreeSet` hoặc `TreeMap` với `Comparator`, tính nhất quán với `equals()` rất quan trọng: nếu `compare(a, b) == 0`, `TreeSet` coi 2 object là trùng nhau và bỏ qua phần tử thứ 2 dù `a.equals(b) == false`.'
  },
  {
    id: 'q-114',
    category: 'Core Java',
    level: 'Junior',
    question: 'So sánh HashMap, LinkedHashMap, TreeMap và ConcurrentHashMap? Tại sao ConcurrentHashMap không cho phép null key hoặc null value?',
    shortAnswer: '`HashMap` nhanh $O(1)$ nhưng không giữ thứ tự. `LinkedHashMap` giữ thứ tự chèn (hoặc thứ tự truy cập — dùng làm LRU Cache). `TreeMap` dùng Red-Black Tree giữ key luôn sắp xếp $O(\\log N)$. `ConcurrentHashMap` an toàn đa luồng bằng CAS + khóa từng Node đầu bucket (Java 8+).',
    seniorDeepDive: '`ConcurrentHashMap` cấm tuyệt đối `null` key và `null` value để tránh sự mơ hồ (ambiguity) trong môi trường đa luồng: khi `map.get(key)` trả về `null`, bạn không thể biết chắc là "key chưa tồn tại" hay "key tồn tại với giá trị null" vì giữa lệnh `get()` và `containsKey()` một thread khác có thể đã kịp chèn hoặc xóa key đó.',
    trapWarning: '`Collections.synchronizedMap(new HashMap<>())` khóa TOÀN BỘ bảng băm trên 1 mutex duy nhất (kể cả khi chỉ đọc), gây nghẽn cổ chai nặng; luôn ưu tiên `ConcurrentHashMap` trong ứng dụng đa luồng.'
  },
  {
    id: 'q-115',
    category: 'Core Java',
    level: 'Junior',
    question: 'Type Erasure trong Java Generics là gì? Giải thích quy tắc PECS (`? extends T` vs `? super T`) bằng ví dụ thực tế.',
    shortAnswer: 'Type Erasure nghĩa là thông tin kiểu Generic (`List<String>`) chỉ tồn tại lúc biên dịch (Compile-time) để kiểm tra an toàn kiểu; khi biên dịch sang Bytecode, JVM xóa kiểu tham số thành `Object` (hoặc bound type) để tương thích ngược với Java 1.4.',
    seniorDeepDive: 'Quy tắc **PECS (Producer Extends, Consumer Super)**: Dùng `List<? extends Number>` khi hàm chỉ **ĐỌC** (Produce) các phần tử `Number` ra (không thể `add` vì không biết kiểu con cụ thể là `Integer` hay `Double`). Dùng `List<? super Integer>` khi hàm cần **GHI** (Consume) các phần tử `Integer` vào danh sách (ví dụ `Collections.copy(dest, src)`).',
    trapWarning: 'Do Type Erasure, bạn không thể viết `if (obj instanceof List<String>)`, không thể tạo mảng `new T[10]`, và không thể overload 2 hàm chỉ khác nhau kiểu Generic `void process(List<String>)` vs `void process(List<Integer>)`.'
  },
  {
    id: 'q-116',
    category: 'Core Java',
    level: 'Junior',
    question: 'CopyOnWriteArrayList hoạt động như thế nào? Khi nào nên dùng và khi nào nó trở thành thảm họa hiệu năng?',
    shortAnswer: '`CopyOnWriteArrayList` là danh sách thread-safe hoạt động bằng cách: mỗi khi có thao tác ghi (`add`, `set`, `remove`), nó khóa lock, **copy toàn bộ mảng sang một mảng mới**, sửa trên mảng mới rồi trỏ tham chiếu sang mảng mới đó. Nhờ vậy thao tác đọc (`get`, `iterator`) hoàn toàn **Lock-Free** và cực nhanh.',
    seniorDeepDive: 'Cực kỳ lý tưởng cho các danh sách ít thay đổi nhưng đọc rất nhiều (ví dụ danh sách Event Listeners, danh sách cấu hình Whitelist/Feature Flags). Nhưng nếu bạn dùng nó cho một danh sách có 50,000 phần tử và ghi/xóa liên tục trong vòng lặp, mỗi lệnh `add()` sẽ cấp phát và copy 50,000 tham chiếu trên Heap gây bão Garbage Collection và OOM!',
    trapWarning: 'Iterator của `CopyOnWriteArrayList` là **Fail-Safe** (duyệt trên bản snapshot cũ tại thời điểm tạo iterator), không bao giờ ném `ConcurrentModificationException`, nhưng cũng sẽ không nhìn thấy các thay đổi mới diễn ra sau khi bắt đầu duyệt.'
  },
  {
    id: 'q-117',
    category: 'Core Java',
    level: 'Middle',
    question: 'Sealed Classes kết hợp Pattern Matching trong `switch` (Java 21) giải quyết bài toán thiết kế Domain Model như thế nào?',
    shortAnswer: '`sealed interface PaymentResult permits Success, Failed, Pending` giới hạn chính xác tập các class con được phép kế thừa. Kết hợp với `switch` expression của Java 21, trình biên dịch kiểm tra **tính đầy đủ (Exhaustiveness)** ngay lúc biên dịch mà không cần nhánh `default`.',
    seniorDeepDive: 'Mô hình này mang Algebraic Data Types (ADT / Sum Types) vào Java: nếu sau này đồng đội thêm trạng thái mới `Refunded` vào `sealed interface PaymentResult`, trình biên dịch sẽ lập tức báo lỗi ở MỌI câu `switch` trên toàn dự án chưa xử lý `Refunded` — triệt tiêu hoàn toàn lỗi quên xử lý nhánh (missing case bug) ở production.',
    trapWarning: 'Tránh viết nhánh `default -> ...` khi `switch` trên `sealed` type, vì nhánh `default` sẽ vô hiệu hóa cơ chế kiểm tra Exhaustiveness của trình biên dịch khi có subtype mới được thêm vào.'
  },
  {
    id: 'q-118',
    category: 'Core Java',
    level: 'Middle',
    question: 'Phân biệt Strong, Soft, Weak và Phantom Reference trong Java? `WeakHashMap` hoạt động thế nào?',
    shortAnswer: 'Strong Reference (mặc định) không bao giờ bị GC thu hồi khi còn tham chiếu. Soft Reference chỉ bị GC thu hồi khi Heap sắp cạn (trước khi nổ OOM). Weak Reference bị GC thu hồi ngay ở chu kỳ GC tiếp theo nếu không còn Strong Reference nào trỏ tới. Phantom Reference dùng kết hợp `ReferenceQueue` để dọn tài nguyên native (off-heap) sau khi object đã bị thu hồi.',
    seniorDeepDive: 'Trong `WeakHashMap`, các **Key** được bọc trong `WeakReference`. Khi bên ngoài không còn Strong Reference nào giữ Key đó nữa, GC tự động thu hồi Key và entry tương ứng sẽ được dọn khỏi Map. Tuy nhiên, nếu **Value** lại giữ Strong Reference trỏ ngược về **Key**, Key sẽ không bao giờ bị thu hồi và gây Memory Leak ngầm!',
    trapWarning: 'Không nên tự chế Cache bằng `SoftReference` trên Production vì hành vi dọn `SoftReference` phụ thuộc vào thuật toán GC và có thể gây tăng vọt thời gian pause; hãy dùng Caffeine Cache với chính sách kích thước/TTL rõ ràng.'
  },
  {
    id: 'q-119',
    category: 'Concurrency & JVM',
    level: 'Fresher',
    question: 'Phân biệt Thread, Runnable và Callable trong Java? Tại sao nên ưu tiên implement Runnable/Callable thay vì kế thừa Thread?',
    shortAnswer: '`Runnable` có hàm `void run()` không trả về giá trị và không ném Checked Exception. `Callable<V>` có hàm `V call() throws Exception` trả về kết quả qua `Future<V>` và có thể ném Checked Exception. Nên implement `Runnable`/`Callable` vì Java chỉ hỗ trợ đơn kế thừa class, đồng thời tách biệt rạch ròi "tác vụ cần chạy" khỏi "cơ chế quản lý luồng" (Thread Pool).',
    seniorDeepDive: 'Gọi trực tiếp `thread.run()` thay vì `thread.start()` là lỗi kinh điển của Fresher: `thread.run()` chỉ chạy đồng bộ ngay trên thread hiện tại (main thread) như một hàm Java bình thường, hoàn toàn KHÔNG tạo OS thread mới!',
    trapWarning: 'Khi dùng `Future.get()` mà không truyền timeout (`future.get(3, TimeUnit.SECONDS)`), luồng gọi sẽ bị block vĩnh viễn nếu tác vụ bên trong bị treo.'
  },
  {
    id: 'q-120',
    category: 'Concurrency & JVM',
    level: 'Fresher',
    question: 'So sánh `volatile`, `synchronized` và `AtomicInteger`? Tại sao `volatile int count; count++;` vẫn bị sai kết quả trong môi trường đa luồng?',
    shortAnswer: '`volatile` chỉ đảm bảo **Visibility** (đọc/ghi thẳng RAM, không dùng cache cũ của CPU Core) và chống Instruction Reordering, KHÔNG đảm bảo **Atomicity**. `count++` gồm 3 bước (Đọc -> Cộng 1 -> Ghi) nên 2 thread có thể cùng đọc giá trị cũ và ghi đè nhau. Muốn nguyên tử phải dùng `AtomicInteger` (CAS lock-free) hoặc `synchronized` (blocking lock).',
    seniorDeepDive: '`AtomicInteger.incrementAndGet()` sử dụng lệnh phần cứng CPU **CAS (Compare-And-Swap)** (`CMPXCHG` trên x86): không khóa OS thread, không gây Context Switch nên nhanh hơn `synchronized` rất nhiều khi độ tranh chấp vừa phải. Nếu tranh chấp cực cao (nhiều core cùng cộng 1 biến), dùng `LongAdder` để giảm CAS retry.',
    trapWarning: 'CAS có nhược điểm là **ABA Problem** (giá trị đổi A -> B -> A khiến CAS tưởng chưa thay đổi); nếu cần kiểm soát phiên bản, Java cung cấp `AtomicStampedReference`.'
  },
  {
    id: 'q-121',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'ThreadLocal hoạt động ra sao bên trong JVM và tại sao quên gọi `ThreadLocal.remove()` lại gây Memory Leak & lộ dữ liệu giữa các User trên Tomcat?',
    shortAnswer: 'Mỗi đối tượng `Thread` sở hữu một bảng nội bộ `ThreadLocalMap` lưu cặp `(WeakReference<ThreadLocal>, Object value)`. Vì Tomcat tái sử dụng lại các Worker Thread trong Thread Pool cho nhiều HTTP request liên tiếp, nếu kết thúc request A mà không gọi `remove()`, **value của User A vẫn sống mãi trong Thread** và bị request của User B đọc nhầm!',
    seniorDeepDive: 'Ngay cả khi biến `ThreadLocal` đã bị GC thu hồi (vì key là `WeakReference`), `Entry.value` vẫn giữ **Strong Reference** vào dữ liệu nặng (như UserContext, SecurityContext) cho đến khi thread đó chết — mà thread trong Pool thì sống suốt vòng đời server! Giải pháp bắt buộc: luôn gọi `threadLocal.remove()` trong khối `finally` (hoặc dùng `ScopedValue` trên Java 21+).',
    trapWarning: 'Không bao giờ lưu dữ liệu lớn hàng MB vào `ThreadLocal` trong Web Server có 200 threads — bộ nhớ sẽ nhân lên 200 lần ngay lập tức.'
  },
  {
    id: 'q-122',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Phân biệt CountDownLatch, CyclicBarrier và Semaphore? Cho ví dụ ứng dụng thực tế của từng công cụ.',
    shortAnswer: '`CountDownLatch` cho phép 1 hoặc nhiều thread chờ cho đến khi bộ đếm giảm về 0 (chỉ dùng **1 lần duy nhất**, không reset được). `CyclicBarrier` cho một nhóm N thread cùng chạy đến điểm hẹn rồi mới đi tiếp cùng nhau (**tái sử dụng** được nhiều vòng). `Semaphore` kiểm soát số lượng tối đa N thread được phép truy cập đồng thời vào một tài nguyên hữu hạn (như Bulkhead / Connection Pool).',
    seniorDeepDive: 'Ví dụ thực tế: Dùng `CountDownLatch` khi khởi động ứng dụng cần chờ 3 tác vụ warm-up cache xong mới mở traffic. Dùng `CyclicBarrier` trong tính toán song song nhiều pha (Map -> Barrier -> Reduce). Dùng `Semaphore(10)` để giới hạn tối đa 10 luồng gọi đồng thời vào 1 API đối tác có rate limit chặt.',
    trapWarning: 'Luôn gọi `latch.countDown()` hoặc `semaphore.release()` trong khối `finally` — nếu thread ném Exception trước khi gọi `countDown()`, các thread đang `await()` sẽ treo vĩnh viễn!'
  },
  {
    id: 'q-123',
    category: 'Concurrency & JVM',
    level: 'Junior',
    question: 'Trình bày chính xác luồng xử lý tác vụ của `ThreadPoolExecutor` (`corePoolSize`, `workQueue`, `maximumPoolSize`, `RejectedExecutionHandler`). Tại sao không nên dùng `Executors.newFixedThreadPool()` mặc định trên Production?',
    shortAnswer: 'Thứ tự nhận task của `ThreadPoolExecutor`: (1) Nếu số thread < `corePoolSize` ➔ tạo thread mới ngay. (2) Nếu đủ `corePoolSize` ➔ đẩy task vào **`workQueue`** trước! (3) CHỈ KHI `workQueue` ĐẦY mới tạo thêm thread cho đến `maximumPoolSize`. (4) Khi cả queue và `maximumPoolSize` đều đầy ➔ kích hoạt `RejectedExecutionHandler`.',
    seniorDeepDive: '`Executors.newFixedThreadPool()` và `newSingleThreadExecutor()` dùng **`LinkedBlockingQueue` không giới hạn kích thước (`Integer.MAX_VALUE`)**! Khi downstream chậm, hàng triệu task dồn ứ trong RAM gây `OutOfMemoryError` và `maximumPoolSize` không bao giờ được dùng tới. Ngược lại `newCachedThreadPool()` không giới hạn số thread (`Integer.MAX_VALUE`) gây sập OS vì tạo quá nhiều thread. Luôn tự khởi tạo `new ThreadPoolExecutor(...)` với hàng đợi có giới hạn (Bounded Queue) và chọn chính sách `CallerRunsPolicy` (backpressure) hoặc `AbortPolicy`.',
    trapWarning: 'Rất nhiều ứng viên nhầm thứ tự bước (2) và (3): nghĩ rằng pool tăng lên `maximumPoolSize` trước rồi mới đưa vào queue — thực tế `ThreadPoolExecutor` LUÔN lấp đầy `workQueue` trước!'
  },
  {
    id: 'q-124',
    category: 'Concurrency & JVM',
    level: 'Middle',
    question: 'Cơ chế Generational Garbage Collection (Eden, Survivor S0/S1, Old Gen) hoạt động ra sao? Khi nào nên chọn G1GC vs ZGC (Generational ZGC)?',
    shortAnswer: 'Dựa trên giả thuyết "đa số object chết rất sớm" (Weak Generational Hypothesis): Object mới sinh nằm ở **Eden**. Khi Eden đầy, **Minor GC** quét nhanh và sao chép object còn sống sang **Survivor (S0/S1)**; sau vài chu kỳ (MaxTenuringThreshold) mới được thăng hạng lên **Old Generation**.',
    seniorDeepDive: '**G1GC** (mặc định Java 9+) chia Heap thành nhiều Region nhỏ và cân bằng tốt giữa Throughput và độ trễ dừng (Stop-The-World thường 10–100ms), phù hợp đa số dịch vụ web. **Generational ZGC** (`-XX:+UseZGC -XX:+ZGenerational`, Java 21+) dùng Colored Pointers & Load Barriers để thu gom song song, giữ thời gian dừng **< 1ms** bất kể Heap lớn 8GB hay 1TB — lý tưởng cho hệ thống độ trễ siêu thấp (FinTech/Trading/Real-time).',
    trapWarning: 'Đừng bao giờ ép gọi `System.gc()` trong code Production vì nó có thể kích hoạt Full GC (Stop-The-World kéo dài vài giây) trừ khi đã bật `-XX:+DisableExplicitGC`.'
  },
  {
    id: 'q-125',
    category: 'Concurrency & JVM',
    level: 'Middle',
    question: 'Mô hình ủy quyền cha-con của ClassLoader (Parent Delegation Model) là gì? Phân biệt `ClassNotFoundException` và `NoClassDefFoundError`.',
    shortAnswer: 'Khi cần nạp một class, ClassLoader luôn ủy quyền lên cha trước (Application -> Platform -> Bootstrap ClassLoader); chỉ khi cha không tìm thấy thì con mới tự nạp. Cơ chế này ngăn chặn kẻ tấn công viết giả mạo class cốt lõi như `java.lang.String`.',
    seniorDeepDive: '**`ClassNotFoundException`** là Checked Exception xảy ra khi bạn chủ động nạp class động lúc runtime (qua `Class.forName(...)`) nhưng không tìm thấy class đó trong classpath. **`NoClassDefFoundError`** là một `Error` xảy ra khi class CÓ tồn tại lúc biên dịch (compile-time), nhưng đến lúc chạy (runtime) lại bị thiếu dependency hoặc khối `static {}` initializer của class đó từng ném Exception trước đó.',
    trapWarning: 'Tomcat WebAppClassLoader và JDBC SPI (`ServiceLoader`) cố tình phá vỡ một phần Parent Delegation để cô lập thư viện giữa các ứng dụng web hoặc nạp driver động.'
  },
  {
    id: 'q-126',
    category: 'Concurrency & JVM',
    level: 'Middle',
    question: 'Nêu 4 điều kiện Coffman gây ra Deadlock và 2 kỹ thuật thực chiến để phòng chống Deadlock triệt để trong Java & Database.',
    shortAnswer: '4 điều kiện Coffman đồng thời xảy ra mới gây Deadlock: (1) Mutual Exclusion (tài nguyên độc quyền), (2) Hold and Wait (giữ khóa A chờ khóa B), (3) No Preemption (không cưỡng đoạt khóa), (4) Circular Wait (vòng tròn chờ A -> B -> A). Chỉ cần phá vỡ 1 trong 4 điều kiện là triệt tiêu Deadlock.',
    seniorDeepDive: '2 kỹ thuật thực chiến mạnh nhất: (1) **Lock Ordering (Phá vỡ Circular Wait)**: Khi chuyển tiền giữa 2 tài khoản `fromId` và `toId`, LUÔN khóa theo thứ tự tăng dần `Math.min(fromId, toId)` trước rồi mới khóa `Math.max(fromId, toId)` — áp dụng được cho cả `ReentrantLock` trong Java lẫn `SELECT ... FOR UPDATE` trong SQL! (2) **Timed Lock (`tryLock(timeout)`)**: Nếu không lấy được khóa sau 500ms thì nhả khóa cũ và retry với jitter.',
    trapWarning: 'Phát hiện Deadlock trên Production bằng `jstack <pid>` hoặc `jcmd <pid> Thread.print` — JVM sẽ tự in hẳn mục `Found one Java-level deadlock` chỉ rõ chính xác 2 thread và dòng code đang khóa chéo nhau.'
  },
  {
    id: 'q-127',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'So sánh Constructor Injection vs Field Injection (`@Autowired` trên field)? Tại sao Spring Team khuyến nghị dùng Constructor Injection?',
    shortAnswer: 'Constructor Injection truyền dependencies qua hàm khởi tạo, cho phép đánh dấu field là `private final` (bất biến), bắt lỗi Circular Dependency ngay lúc khởi động và viết Unit Test thuần túy không cần dựng Spring Context.',
    seniorDeepDive: 'Field Injection (`@Autowired private UserRepo repo;`) che giấu số lượng dependencies (dễ phình thành God Class vi phạm SRP), bắt buộc dùng Reflection khi test (hoặc `@SpringBootTest` rất chậm), và có thể gây `NullPointerException` nếu ai đó khởi tạo class bằng từ khóa `new` ngoài Spring Container. Với 1 constructor duy nhất, từ Spring 4.3+ không cần ghi `@Autowired` nữa.',
    trapWarning: 'Khi dùng Lombok `@RequiredArgsConstructor`, hãy chắc chắn chỉ đánh dấu `private final` cho các dependency bean; các giá trị `@Value` cần cẩn thận hoặc chuyển sang `@ConfigurationProperties`.'
  },
  {
    id: 'q-128',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Vòng đời một Spring Bean diễn ra qua các bước chính nào? Bean Scope mặc định là gì và khi nào nó gây lỗi Race Condition?',
    shortAnswer: 'Vòng đời cơ bản: Khởi tạo (Instantiation) -> Tiêm phụ thuộc (Dependency Injection) -> `BeanPostProcessor.before` -> `@PostConstruct` -> `BeanPostProcessor.after` (tạo AOP Proxy) -> Sẵn sàng sử dụng -> `@PreDestroy` khi tắt app. Scope mặc định của mọi Spring Bean là **`singleton`** (duy nhất 1 instance dùng chung cho toàn bộ request).',
    seniorDeepDive: 'Vì `@Service`, `@Controller`, `@Repository` đều là **Singleton** dùng chung bởi hàng trăm HTTP threads đồng thời, tuyệt đối KHÔNG ĐƯỢC khai báo biến lưu trạng thái người dùng (stateful mutable field như `private User currentUser;` hay `private int counter;`) làm instance variable của Bean — sẽ gây Race Condition và lộ dữ liệu giữa các user!',
    trapWarning: 'Nếu bạn inject một Bean có scope `prototype` vào bên trong một Bean `singleton` theo cách bình thường, Bean `prototype` đó chỉ được tạo ĐÚNG 1 LẦN duy nhất lúc khởi tạo Singleton! Muốn tạo mới mỗi lần gọi, phải dùng `ObjectProvider<MyPrototype>` hoặc `@Lookup`.'
  },
  {
    id: 'q-129',
    category: 'Spring Boot',
    level: 'Fresher',
    question: 'Phân biệt `@Component`, `@Service`, `@Repository`, `@Controller` và `@RestController`? `@Repository` có tính năng ẩn nào khác biệt so với `@Service`?',
    shortAnswer: 'Tất cả đều là Stereotype Annotation kế thừa từ `@Component` để Component Scan đăng ký Bean, nhưng khác nhau về ngữ nghĩa kiến trúc tầng. Riêng **`@Repository`** kích hoạt thêm cơ chế **PersistenceExceptionTranslationPostProcessor** tự động dịch các ngoại lệ gốc của JDBC/Hibernate (như `SQLException`) thành hệ thống `DataAccessException` thống nhất của Spring.',
    seniorDeepDive: '`@RestController` thực chất là tổ hợp của `@Controller` + `@ResponseBody`, báo cho Spring MVC serialize trực tiếp giá trị trả về sang JSON/XML qua `HttpMessageConverter` (Jackson) thay vì tìm View Template (Thymeleaf/JSP).',
    trapWarning: 'Không nên dùng `@Component` đại trà cho tất cả mọi class vì làm mất khả năng viết Pointcut AOP theo tầng (ví dụ đo latency riêng cho tầng `@Service`) và mất tính năng dịch ngoại lệ DB của `@Repository`.'
  },
  {
    id: 'q-130',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Cơ chế Spring Boot Auto-Configuration hoạt động như thế nào dưới nắp capo (Spring Boot 3)?',
    shortAnswer: '`@SpringBootApplication` gộp 3 annotation: `@SpringBootConfiguration`, `@ComponentScan` và `@EnableAutoConfiguration`. Khi khởi động, Spring Boot đọc danh sách các class cấu hình tự động trong file `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` của các thư viện starter và chỉ kích hoạt những Bean thỏa mãn điều kiện `@ConditionalOn*`.',
    seniorDeepDive: 'Các điều kiện quan trọng nhất: `@ConditionalOnClass` (có thư viện trong classpath, vd thấy `HikariDataSource` thì tự cấu hình HikariCP), `@ConditionalOnMissingBean` (chỉ tạo bean mặc định nếu dev chưa tự định nghĩa `@Bean` riêng — giúp bạn dễ dàng override), và `@ConditionalOnProperty` (bật/tắt qua `application.yml`).',
    trapWarning: 'Để debug xem vì sao một Bean được (hoặc không được) tự động cấu hình, hãy chạy app với cờ `--debug` hoặc `debug=true` để xem **Condition Evaluation Report** cực kỳ chi tiết.'
  },
  {
    id: 'q-131',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Luồng xử lý một HTTP Request trong Spring MVC (`DispatcherServlet`) diễn ra như thế nào? Phân biệt Servlet `Filter` và Spring `HandlerInterceptor`?',
    shortAnswer: 'Request đi qua: `Servlet Filter` -> `DispatcherServlet` -> `HandlerMapping` (tìm Controller) -> `HandlerInterceptor.preHandle` -> `HandlerAdapter` (parse JSON + Validate) -> `Controller` -> `postHandle` -> `afterCompletion` -> `Filter` -> Response.',
    seniorDeepDive: '**`Filter`** thuộc chuẩn Servlet Container (Tomcat), chạy BÊN NGOÀI Spring MVC (chưa biết Controller method nào sẽ chạy) — lý tưởng cho CORS, nén Gzip, gắn `traceId` MDC, và Spring Security Filter Chain. **`HandlerInterceptor`** thuộc Spring MVC, có thể truy cập trực tiếp vào `HandlerMethod` (đọc custom annotation trên Controller) — lý tưởng cho logging nghiệp vụ, kiểm tra quyền theo annotation.',
    trapWarning: 'Nếu một `Filter` ném Exception, `@RestControllerAdvice` của Spring MVC sẽ KHÔNG bắt được vì request chưa vào tới `DispatcherServlet`! Bạn phải xử lý lỗi trong Filter hoặc ủy quyền qua `HandlerExceptionResolver`.'
  },
  {
    id: 'q-132',
    category: 'Spring Boot',
    level: 'Junior',
    question: 'Thiết kế Global Exception Handling chuẩn Production trong Spring Boot 3 với `@RestControllerAdvice` và `ProblemDetail` (RFC 7807 / RFC 9457) như thế nào?',
    shortAnswer: 'Thay vì lặp lại `try-catch` ở hàng chục Controller, ta tập trung xử lý lỗi tại một class `@RestControllerAdvice` với các method `@ExceptionHandler`, trả về payload lỗi thống nhất theo chuẩn quốc tế **RFC 9457 (`ProblemDetail`)** có sẵn từ Spring Boot 3.',
    seniorDeepDive: 'Cấu trúc `ProblemDetail` gồm `type`, `title`, `status`, `detail`, `instance` và các trường mở rộng như `traceId`, `errorCode`, `fieldErrors` (cho lỗi `@Valid` `MethodArgumentNotValidException`). Với lỗi hệ thống `Exception.class` (500), LUÔN log đầy đủ stacktrace ở server nhưng CHỈ trả thông điệp chung chung kèm `traceId` cho client — tuyệt đối không rò rỉ tên bảng SQL hay stacktrace ra ngoài.',
    trapWarning: 'Luôn kiểm tra thứ tự cụ thể của Exception Handler: Spring chọn handler khớp gần nhất (ví dụ `ResourceNotFoundException` trước `RuntimeException` trước `Exception`).'
  },
  {
    id: 'q-133',
    category: 'Spring Boot',
    level: 'Middle',
    question: 'Phân biệt `@Transactional` Propagation: `REQUIRED` vs `REQUIRES_NEW` vs `NESTED`? Tại sao lạm dụng `REQUIRES_NEW` dễ gây Deadlock Connection Pool?',
    shortAnswer: '`REQUIRED` (mặc định) dùng chung transaction hiện có hoặc tạo mới nếu chưa có. `REQUIRES_NEW` tạm treo (suspend) transaction cha và mở 1 **JDBC Connection + Transaction hoàn toàn mới** độc lập (dùng cho ghi Audit Log phải lưu kể cả khi luồng chính rollback). `NESTED` dùng JDBC Savepoint trên CÙNG 1 connection.',
    seniorDeepDive: '**Bẫy Pool Exhaustion Deadlock với `REQUIRES_NEW`**: Giả sử HikariCP có 10 connections và 10 request đồng thời mở transaction cha (chiếm hết 10/10 connections). Khi cả 10 request cùng gọi hàm con `REQUIRES_NEW`, hàm con yêu cầu thêm 1 connection mới từ pool trong khi chưa nhả connection cha ➔ Cả 10 request đứng chờ nhau đến khi timeout 30s! Quy tắc: chỉ dùng `REQUIRES_NEW` khi thực sự cần và đảm bảo `maximumPoolSize > 2 * maxConcurrentTx`.',
    trapWarning: 'Nếu hàm con `REQUIRED` ném `RuntimeException` dù hàm cha đã `try-catch` nuốt lỗi đó, transaction chung vẫn bị đánh dấu `rollback-only` và sẽ ném `UnexpectedRollbackException` lúc commit!'
  },
  {
    id: 'q-134',
    category: 'Spring Boot',
    level: 'Middle',
    question: 'Spring AOP dùng JDK Dynamic Proxy hay CGLIB? Thứ tự thực thi khi một method vừa có `@Transactional` vừa có `@Cacheable` hoặc custom `@Aspect`?',
    shortAnswer: 'Spring Boot 2+ mặc định dùng **CGLIB** (`spring.aop.proxy-target-class=true`) tạo subclass động (vì hỗ trợ proxy cả class không có interface). JDK Dynamic Proxy chỉ tạo proxy dựa trên interface.',
    seniorDeepDive: 'Khi nhiều Aspect cùng bao quanh 1 method (vd `@Retryable` + `@Transactional` + `@Cacheable`), thứ tự bọc cực kỳ sống còn: `@Retryable` hoặc `@DistributedLock` PHẢI chạy **BÊN NGOÀI** `@Transactional` (tức `@Order` nhỏ hơn, ưu tiên cao hơn). Nếu `@DistributedLock` nằm bên trong `@Transactional`, khóa sẽ được nhả TRƯỚC KHI DB kịp commit ➔ Thread thứ 2 vào đọc dữ liệu cũ chưa commit gây mất nhất quán!',
    trapWarning: 'Vì CGLIB tạo subclass bằng cách kế thừa, nó KHÔNG THỂ proxy class `final` hoặc method `final`/`private`.'
  },
  {
    id: 'q-135',
    category: 'Spring Boot',
    level: 'Middle',
    question: 'So sánh `@ConfigurationProperties` và `@Value`? Tại sao dự án Spring Boot 3 chuẩn nên bind cấu hình vào Java `record` kèm `@Validated`?',
    shortAnswer: '`@Value` chỉ phù hợp tiêm 1–2 giá trị đơn lẻ, không hỗ trợ nhóm cấu hình phức tạp (Map/List/Nested Object) và khó kiểm tra lỗi sớm. `@ConfigurationProperties(prefix = "app.payment")` ánh xạ toàn bộ nhóm cấu hình có kiểu dữ liệu chặt chẽ (Type-Safe), hỗ trợ Relaxed Binding và IDE autocomplete.',
    seniorDeepDive: 'Bind `@ConfigurationProperties` vào Java `record` kèm `@Validated` (`@NotBlank`, `@Min(100)`) giúp cấu hình **bất biến 100%** (immutable) và **Fail-Fast ngay lúc khởi động ứng dụng** nếu DevOps cấu hình thiếu hoặc sai kiểu biến môi trường trên Production — tốt hơn nhiều so với việc app khởi động xong rồi 3 tiếng sau mới nổ `NumberFormatException`.',
    trapWarning: 'Đừng quên khai báo `@ConfigurationPropertiesScan` (hoặc `@EnableConfigurationProperties`) để Spring Boot quét và đăng ký các `record` cấu hình này.'
  },
  {
    id: 'q-136',
    category: 'Database / JPA',
    level: 'Fresher',
    question: 'Phân biệt `INNER JOIN` vs `LEFT JOIN`? Khi nào nên dùng `EXISTS` thay vì `IN` trong truy vấn SQL có bảng con lớn?',
    shortAnswer: '`INNER JOIN` chỉ trả về các dòng khớp điều kiện ở cả 2 bảng. `LEFT JOIN` trả về toàn bộ dòng của bảng bên trái kèm giá trị `NULL` nếu bên phải không khớp. Với bảng con lớn hàng triệu dòng, **`EXISTS`** thường vượt trội vì nó chạy theo cơ chế **Short-Circuit** (tìm thấy 1 dòng khớp là dừng ngay) và an toàn với giá trị `NULL`.',
    seniorDeepDive: '**Bẫy chết người của `NOT IN` với `NULL`**: Nếu subquery trong `WHERE id NOT IN (SELECT user_id FROM banned)` trả về dù chỉ MỘT dòng có `user_id IS NULL`, toàn bộ truy vấn `NOT IN` sẽ trả về **0 dòng (rỗng hoàn toàn)** do logic 3 giá trị của SQL (`x != NULL` là `UNKNOWN`)! Luôn dùng **`NOT EXISTS`** thay cho `NOT IN`.',
    trapWarning: 'Khi viết `LEFT JOIN`, đặt điều kiện lọc của bảng bên phải vào mệnh đề `WHERE` (thay vì `ON`) sẽ vô tình biến `LEFT JOIN` thành `INNER JOIN` vì nó loại bỏ hết các dòng `NULL`!'
  },
  {
    id: 'q-137',
    category: 'Database / JPA',
    level: 'Fresher',
    question: 'Trình bày thứ tự thực thi logic của một câu SQL (`SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`) và phân biệt `WHERE` vs `HAVING`?',
    shortAnswer: 'Thứ tự thực thi logic chuẩn SQL: `FROM / JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `DISTINCT` -> `ORDER BY` -> `LIMIT / OFFSET`. `WHERE` lọc từng dòng dữ liệu thô **TRƯỚC** khi gom nhóm (không dùng được hàm tổng hợp như `SUM`, `COUNT`); `HAVING` lọc kết quả **SAU** khi `GROUP BY` (dùng được `COUNT(*) > 5`).',
    seniorDeepDive: 'Hiểu thứ tự này giải thích ngay vì sao bạn KHÔNG dùng được alias định nghĩa trong `SELECT` ở mệnh đề `WHERE`, nhưng lại dùng được ở `ORDER BY`! Về tối ưu hiệu năng: luôn đẩy mọi điều kiện lọc không phải hàm tổng hợp lên `WHERE` thay vì `HAVING` để giảm tối đa số dòng trước khi gom nhóm và tận dụng được Index.',
    trapWarning: 'Cẩn thận với `COUNT(*)` vs `COUNT(column)`: `COUNT(*)` đếm tất cả các dòng kể cả `NULL`, còn `COUNT(column)` bỏ qua các dòng có giá trị `NULL` ở cột đó.'
  },
  {
    id: 'q-138',
    category: 'Database / JPA',
    level: 'Fresher',
    question: 'Tại sao dùng UUIDv4 ngẫu nhiên làm Primary Key trên MySQL InnoDB lại làm giảm tốc độ INSERT nặng? UUIDv7 giải quyết vấn đề này như thế nào?',
    shortAnswer: 'InnoDB lưu bảng theo cấu trúc **Clustered Index (B+Tree)** sắp xếp vật lý theo Primary Key. UUIDv4 hoàn toàn ngẫu nhiên nên mỗi lệnh INSERT chèn vào một trang B+Tree ngẫu nhiên ở giữa cây, gây liên tục **Page Split** (tách trang), phân mảnh đĩa và Buffer Pool Cache Miss. **UUIDv7** đặt Timestamp 48-bit lên đầu giúp các ID tăng dần theo thời gian (append-only) như `AUTO_INCREMENT` mà vẫn duy nhất toàn cục!',
    seniorDeepDive: 'Ngoài việc gây Page Split, trên InnoDB mọi Secondary Index đều lưu kèm giá trị Primary Key ở leaf node. Nếu lưu UUID dạng `VARCHAR(36)` (36 bytes + UTF8) sẽ làm phình to toàn bộ các Secondary Index. Chuẩn Production: dùng UUIDv7 lưu dưới dạng `BINARY(16)` (MySQL) hoặc kiểu gốc `UUID` 16 bytes (PostgreSQL).',
    trapWarning: 'Đừng dùng `AUTO_INCREMENT` lộ trực tiếp ra URL API (`/api/orders/1042`) vì đối thủ dễ đoán tổng số đơn hàng và tấn công IDOR; dùng UUIDv7 hoặc TSID/ULID vừa an toàn vừa đạt tốc độ B+Tree tối đa.'
  },
  {
    id: 'q-139',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Quy tắc Leftmost Prefix (Tiền tố bên trái nhất) của Composite Index `(a, b, c)` hoạt động ra sao? Covering Index là gì?',
    shortAnswer: 'Với Composite Index `(a, b, c)`, DB chỉ dùng được Index khi điều kiện `WHERE` bắt đầu từ cột ngoài cùng bên trái: `(a)`, `(a, b)`, hoặc `(a, b, c)`. Nếu chỉ tìm theo `(b)` hoặc `(c)` thì Index bị vô hiệu hóa! Nếu cột `b` dùng điều kiện khoảng (`b > 10`), cột `c` đứng sau nó không dùng được để tìm kiếm nhanh nữa.',
    seniorDeepDive: '**Covering Index (Index-Only Scan)**: Khi toàn bộ các cột xuất hiện trong `SELECT`, `WHERE` và `ORDER BY` đều đã nằm sẵn bên trong B+Tree Index, Database lấy trực tiếp kết quả từ Index mà **KHÔNG cần quay lại bảng chính (Heap/Clustered Table Lookup)** — giảm I/O ổ đĩa gấp nhiều lần. Quy tắc sắp xếp cột khi tạo Composite Index: **Equality (`=`) trước -> Range (`>`, `BETWEEN`) sau -> `ORDER BY` cuối**.',
    trapWarning: 'Đừng đánh Index bừa bãi lên mọi cột! Mỗi Index mới sẽ làm chậm mọi câu `INSERT`/`UPDATE`/`DELETE` (Write Amplification) và chiếm thêm RAM của Buffer Pool.'
  },
  {
    id: 'q-140',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'Phân biệt 4 mức Transaction Isolation trong SQL và 3 hiện tượng lỗi đồng thời (Dirty Read, Non-Repeatable Read, Phantom Read). PostgreSQL và MySQL mặc định dùng mức nào?',
    shortAnswer: '4 mức tăng dần độ chặt: `READ UNCOMMITTED` (dính cả 3 lỗi) -> `READ COMMITTED` (chặn Dirty Read — **mặc định PostgreSQL/Oracle**) -> `REPEATABLE READ` (chặn Dirty + Non-Repeatable Read — **mặc định MySQL InnoDB**) -> `SERIALIZABLE` (chặn cả 3 + Write Skew).',
    seniorDeepDive: 'Dirty Read là đọc dữ liệu chưa commit từ transaction khác. Non-Repeatable Read là đọc cùng 1 dòng 2 lần trong 1 transaction nhưng ra 2 giá trị khác nhau do bên kia vừa UPDATE commit. Phantom Read là chạy cùng 1 câu `WHERE` 2 lần nhưng xuất hiện thêm dòng mới do bên kia vừa INSERT commit. MySQL InnoDB dùng **Next-Key Lock (Record Lock + Gap Lock)** ở mức `REPEATABLE READ` để chặn cả Phantom Read cho các câu locking read.',
    trapWarning: 'Mức `REPEATABLE READ` trong PostgreSQL (Snapshot Isolation) vẫn có thể dính lỗi **Write Skew** (2 bác sĩ cùng trực đọc thấy còn 2 người trực nên cả 2 cùng xin nghỉ) — muốn chặn triệt để phải dùng `SELECT ... FOR UPDATE` hoặc `SERIALIZABLE`.'
  },
  {
    id: 'q-141',
    category: 'Database / JPA',
    level: 'Junior',
    question: 'So sánh Optimistic Locking (`@Version`) và Pessimistic Locking (`SELECT ... FOR UPDATE`)? Khi nào chọn cơ chế nào?',
    shortAnswer: '**Optimistic Locking** không khóa dòng trong DB; nó thêm cột `version` và chạy `UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?`. Nếu số dòng cập nhật = 0 thì ném `OptimisticLockException` để retry. **Pessimistic Locking** khóa cứng dòng ngay lúc `SELECT ... FOR UPDATE`, buộc các transaction khác phải xếp hàng chờ.',
    seniorDeepDive: 'Chọn **Optimistic Locking** khi tỷ lệ xung đột thấp (95% đọc, ít khi 2 người sửa cùng 1 bản ghi cùng lúc như cập nhật Profile/Sản phẩm) để đạt throughput cao nhất mà không giữ DB lock. Chọn **Pessimistic Locking** khi xung đột cực cao và chi phí retry đắt đỏ (như trừ tồn kho Flash Sale 1000 người mua 1 món cuối, hoặc trừ số dư ví tiền).',
    trapWarning: 'Với Pessimistic Lock, LUÔN đặt `lock_timeout` ngắn (vd 3 giây) và sắp xếp thứ tự khóa theo ID tăng dần để tránh Deadlock hoặc treo toàn bộ HikariCP pool.'
  },
  {
    id: 'q-142',
    category: 'Database / JPA',
    level: 'Middle',
    question: 'Phân biệt `ROW_NUMBER()`, `RANK()` và `DENSE_RANK()` trong SQL Window Functions? Dùng chúng để lấy Top 3 nhân viên lương cao nhất MỖI phòng ban như thế nào?',
    shortAnswer: 'Giả sử điểm số là `100, 100, 90`: `ROW_NUMBER()` đánh số liên tục không trùng `1, 2, 3`. `RANK()` đánh đồng hạng và bỏ qua số kế tiếp `1, 1, 3`. `DENSE_RANK()` đánh đồng hạng nhưng KHÔNG bỏ số `1, 1, 2`.',
    seniorDeepDive: 'Window Function (`OVER (PARTITION BY dept_id ORDER BY salary DESC)`) tính toán xếp hạng trên từng nhóm mà **không làm gộp mất các dòng chi tiết** như `GROUP BY`. Kết hợp CTE (`WITH ranked AS (...) SELECT * FROM ranked WHERE rnk <= 3`) giúp giải quyết bài toán Top-N per group sạch sẽ trong 1 lượt quét duy nhất thay vì correlated subquery $O(N^2)$.',
    trapWarning: 'Window Function chỉ chạy ở giai đoạn `SELECT`, nên KHÔNG thể đặt trực tiếp `WHERE ROW_NUMBER() OVER (...) <= 3` — bắt buộc phải bọc trong CTE hoặc Subquery (trừ một số DB hỗ trợ mệnh đề `QUALIFY`).'
  },
  {
    id: 'q-143',
    category: 'Database / JPA',
    level: 'Middle',
    question: 'Phân biệt Hibernate L1 Cache, L2 Cache và Query Cache? Tại sao chạy `@Modifying @Query` bulk update có thể làm ứng dụng đọc phải dữ liệu cũ (Stale Data)?',
    shortAnswer: '**L1 Cache (PersistenceContext)** bật mặc định, sống theo từng Transaction/Session (không chia sẻ giữa các user). **L2 Cache** là tùy chọn (dùng Ehcache/Redis), chia sẻ toàn ứng dụng giữa các Session theo Entity ID. **Query Cache** lưu danh sách ID kết quả của 1 câu JPQL.',
    seniorDeepDive: 'Khi bạn chạy bulk `UPDATE` / `DELETE` bằng `@Modifying @Query` hoặc Native SQL, Hibernate gửi thẳng câu SQL xuống DB và **bỏ qua hoàn toàn L1 Cache**! Các entity đã load sẵn trong L1 Cache trước đó vẫn giữ giá trị cũ. Giải pháp: luôn khai báo **`@Modifying(clearAutomatically = true, flushAutomatically = true)`** để đồng bộ hóa L1 Cache trước và sau khi chạy bulk query.',
    trapWarning: 'Hạn chế bật Hibernate Query Cache cho các bảng có tần suất ghi cao: mỗi khi bảng có bất kỳ 1 lệnh UPDATE nào, Hibernate phải vô hiệu hóa toàn bộ Query Cache của bảng đó gây overhead nặng hơn cả việc không cache.'
  },
  {
    id: 'q-144',
    category: 'Database / JPA',
    level: 'Middle',
    question: 'Phân biệt `CascadeType.REMOVE` và `orphanRemoval = true` trong JPA? Tại sao đặt `CascadeType.ALL` trên quan hệ `@ManyToMany` lại là một thảm họa?',
    shortAnswer: '`CascadeType.REMOVE` xóa các entity con khi bạn xóa entity cha (`parentRepo.delete(parent)`). `orphanRemoval = true` mạnh hơn: chỉ cần bạn gỡ 1 phần tử con ra khỏi danh sách của cha (`parent.getItems().remove(item)`) thì Hibernate tự động bắn câu `DELETE` xóa bản ghi con mồ côi đó khỏi DB lúc flush.',
    seniorDeepDive: 'Tuyệt đối **CẤM dùng `CascadeType.ALL` hoặc `CascadeType.REMOVE` trên `@ManyToMany`** (ví dụ `Student` <-> `Course`): khi bạn xóa 1 sinh viên, Hibernate sẽ chạy cascade xóa luôn cả khóa học `Course` và xóa dây chuyền toàn bộ liên kết của các sinh viên khác! Với `@ManyToMany`, chỉ dùng `CascadeType.PERSIST` và `CascadeType.MERGE`.',
    trapWarning: 'Trong quan hệ `@OneToMany` hai chiều, luôn viết helper method đồng bộ cả 2 đầu (`addItem` / `removeItem` cập nhật cả `list` của cha lẫn `child.setParent(this)`) để tránh lỗi dữ liệu lệch trong L1 Cache.'
  },
  {
    id: 'q-145',
    category: 'Hệ Thống & Tải Cao',
    level: 'Fresher',
    question: 'Phân biệt Vertical Scaling (Scale Up) và Horizontal Scaling (Scale Out)? Tại sao muốn Scale Out hiệu quả thì Backend Service phải thiết kế Stateless?',
    shortAnswer: 'Vertical Scaling là nâng cấp cấu hình 1 máy chủ (thêm CPU, RAM) — đơn giản nhưng đắt đỏ, có trần phần cứng và là Single Point of Failure. Horizontal Scaling là thêm nhiều máy chủ chạy song song sau Load Balancer — mở rộng gần như vô hạn và chịu lỗi cao.',
    seniorDeepDive: 'Nếu Backend lưu phiên đăng nhập (HTTP Session) hoặc file upload ngay trong RAM/ổ cứng nội bộ của từng Server (Stateful), khi Load Balancer định tuyến request thứ 2 của user sang Server B, user sẽ bị đá văng đăng nhập! Thiết kế **Stateless** đẩy toàn bộ trạng thái ra lớp dùng chung (Redis cho Session, S3 cho File, JWT cho Auth) để mọi Pod đều có thể thay thế nhau linh hoạt.',
    trapWarning: 'Đừng nhầm dùng Sticky Session trên Load Balancer là giải pháp thay thế Stateless: Sticky Session gây lệch tải (hot server) và vẫn làm mất phiên người dùng khi Pod đó restart/deploy.'
  },
  {
    id: 'q-146',
    category: 'Hệ Thống & Tải Cao',
    level: 'Fresher',
    question: 'So sánh giao tiếp đồng bộ (REST / gRPC) và bất đồng bộ (Message Queue / Kafka)? Khi nào bắt buộc dùng đồng bộ và khi nào nên tách bất đồng bộ?',
    shortAnswer: 'Đồng bộ (REST/gRPC) đơn giản, trả kết quả ngay lập tức nhưng tạo khớp nối chặt về thời gian (Temporal Coupling — nếu service B chết thì A lỗi theo). Bất đồng bộ (Kafka/RabbitMQ) tách rời Producer và Consumer, hấp thụ tốt lưu lượng đột biến (Peak Shaving) và chịu lỗi cao nhưng độ phức tạp vận hành lớn hơn (Eventual Consistency).',
    seniorDeepDive: 'Dùng **đồng bộ** cho những bước người dùng cần kết quả ngay trên màn hình để đi tiếp (đăng nhập, kiểm tra số dư ví, tính phí giao hàng). Chuyển sang **bất đồng bộ** cho mọi tác vụ hậu kỳ (gửi email/push notification, xuất hóa đơn PDF, đồng bộ sang Elasticsearch, cập nhật điểm thưởng, phân tích dữ liệu).',
    trapWarning: 'Tránh chuỗi gọi đồng bộ quá sâu (`A -> B -> C -> D -> E`): chỉ cần mỗi service có độ sẵn sàng 99% thì chuỗi 5 service chỉ còn $0.99^5 \\approx 95\\%$ độ sẵn sàng và cộng dồn độ trễ tail latency!'
  },
  {
    id: 'q-147',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'So sánh 3 chiến lược Caching kinh điển: Cache-Aside (Lazy Loading), Write-Through và Write-Behind (Write-Back)?',
    shortAnswer: '**Cache-Aside**: App tự kiểm tra Cache, nếu Miss thì đọc DB rồi nạp vào Cache; khi ghi thì ghi DB rồi xóa (invalidate) Cache. **Write-Through**: App ghi thẳng vào Cache và Cache đồng bộ ghi ngay xuống DB. **Write-Behind**: App ghi vào Cache rồi trả thành công ngay, Cache gom lô (batch) ghi bất đồng bộ xuống DB sau.',
    seniorDeepDive: '90% hệ thống Backend dùng **Cache-Aside** vì đơn giản, chỉ cache dữ liệu thực sự được đọc và chịu được việc Redis chết (fallback về DB). **Write-Behind** cho tốc độ ghi siêu nhanh (phù hợp đếm lượt view/like, bảng xếp hạng game) nhưng có rủi ro **mất dữ liệu** nếu Cache crash trước khi kịp flush xuống DB.',
    trapWarning: 'Trong Cache-Aside khi cập nhật dữ liệu: luôn chọn **Cập nhật DB trước ➔ Xóa (Delete) Cache sau** (thay vì Update Cache), để tránh Race Condition 2 luồng ghi đè nhau khiến Cache giữ giá trị cũ vĩnh viễn.'
  },
  {
    id: 'q-148',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Circuit Breaker (Cầu dao ngắt mạch) hoạt động qua 3 trạng thái như thế nào để bảo vệ hệ thống khỏi sập dây chuyền (Cascading Failure)?',
    shortAnswer: '3 trạng thái chuẩn (Resilience4j): **CLOSED** (bình thường, cho request đi qua và đếm tỷ lệ lỗi/chậm) -> **OPEN** (khi lỗi vượt ngưỡng vd 50%, ngắt mạch lập tức, trả lỗi nhanh Fail-Fast hoặc Fallback mà KHÔNG gọi xuống service đang chết) -> **HALF-OPEN** (sau thời gian chờ `waitDurationInOpenState`, thả thử vài request thăm dò: nếu thành công thì đóng mạch về CLOSED, nếu vẫn lỗi thì mở lại OPEN).',
    seniorDeepDive: 'Giá trị lớn nhất của Circuit Breaker không chỉ là bảo vệ Caller khỏi bị treo hết Thread Pool, mà còn **cho phép Downstream Service đang quá tải có thời gian "thở" để tự hồi phục** thay vì bị ngập chìm trong sóng request retry.',
    trapWarning: 'Luôn cấu hình `ignoreExceptions` cho các lỗi nghiệp vụ 4xx (như `404 Not Found`, `400 Bad Request`) — nếu không, vài chục request nhập sai dữ liệu của user sẽ làm ngắt cầu dao nhầm toàn bộ hệ thống!'
  },
  {
    id: 'q-149',
    category: 'Hệ Thống & Tải Cao',
    level: 'Junior',
    question: 'Cơ chế HTTP Caching với `Cache-Control`, `ETag` và `304 Not Modified` giúp giảm băng thông và tải Server như thế nào?',
    shortAnswer: '`Cache-Control: public, max-age=3600` cho phép trình duyệt và CDN dùng lại bản lưu cục bộ trong 1 giờ mà **không cần gửi request** về Server. Khi hết hạn, trình duyệt gửi kèm `If-None-Match: "<etag>"`; nếu dữ liệu chưa đổi, Server chỉ trả mã **`304 Not Modified`** (body rỗng, tốn vài trăm bytes) thay vì gửi lại toàn bộ payload vài MB.',
    seniorDeepDive: 'Với tài sản tĩnh đã gắn mã băm nội dung trong tên file (vd `app.8f3a1c.js`), cấu hình `Cache-Control: public, max-age=31536000, immutable` để cache 1 năm trên CDN. Với dữ liệu nhạy cảm cá nhân (số dư tài khoản), bắt buộc đặt `Cache-Control: private, no-store` để CDN/Proxy không bao giờ lưu nhầm dữ liệu của User A rồi trả cho User B!',
    trapWarning: 'Hiểu đúng `no-cache` vs `no-store`: `no-cache` VẪN cho phép lưu cache nhưng bắt buộc hỏi lại Server xác thực (`ETag`) trước khi dùng; chỉ `no-store` mới thực sự cấm lưu trữ ở mọi tầng.'
  },
  {
    id: 'q-150',
    category: 'Hệ Thống & Tải Cao',
    level: 'Middle',
    question: 'Áp dụng định lý CAP và mô hình PACELC vào thực tế: tại sao không thể chọn "CA" trong hệ thống phân tán và chọn PostgreSQL vs Cassandra khi nào?',
    shortAnswer: 'Trong mạng phân tán, phân mảnh mạng (**P - Partition**) chắc chắn sẽ xảy ra, nên khi đứt mạng bạn chỉ được chọn **CP** (nhất quán mạnh, từ chối ghi nếu mất quorum — như PostgreSQL/CockroachDB/ZooKeeper) hoặc **AP** (luôn sẵn sàng trả về dữ liệu có thể hơi cũ — như Cassandra/DynamoDB).',
    seniorDeepDive: '**PACELC** mở rộng CAP thực tế hơn: Nếu có Partition (P) chọn A hay C; **Ngược lại (Else - khi mạng bình thường 99.9% thời gian)** chọn **Latency (L)** hay **Consistency (C)**! Ví dụ: Hệ thống sổ cái ví tiền/chuyển khoản chọn **PC/EC** (PostgreSQL/Spanner); hệ thống giỏ hàng/feed mạng xã hội/IoT log chọn **PA/EL** (Cassandra/DynamoDB với độ trễ cực thấp).',
    trapWarning: 'Đừng nói "MySQL là CA nên nó đạt cả C và A" trong phỏng vấn Middle/Senior: đơn node thì không phải hệ thống phân tán, còn khi đã có Replica qua mạng thì bắt buộc phải chịu đánh đổi CP hoặc AP.'
  },
  {
    id: 'q-151',
    category: 'Hệ Thống & Tải Cao',
    level: 'Middle',
    question: 'Mô hình CQRS là gì? Khi tách Read Replica để tăng tốc đọc, làm sao xử lý bài toán Read-Your-Own-Writes khi người dùng vừa cập nhật hồ sơ xong F5 lại vẫn thấy tên cũ?',
    shortAnswer: '**CQRS** tách biệt luồng Ghi (Command — tối ưu tính toàn vẹn ACID/Normalized) khỏi luồng Đọc (Query — tối ưu tốc độ đọc qua Read Replica, Denormalized View hoặc Elasticsearch). Do Replication bất đồng bộ có độ trễ vài chục đến vài trăm mili-giây (**Replication Lag**), người dùng vừa ghi xong đọc ngay trên Replica có thể thấy dữ liệu cũ.',
    seniorDeepDive: '3 cách xử lý **Read-Your-Own-Writes** chuẩn thực chiến: (1) Định tuyến các thao tác đọc dữ liệu cá nhân vừa sửa (như trang Profile sau khi Save) vào **Primary DB** trong cửa sổ 2–5 giây (lưu cờ `lastWriteTimestamp` trong session/cookie). (2) Trả thẳng object mới nhất từ response của API `PUT/POST` để Frontend cập nhật UI ngay. (3) So sánh LSN/GTID: chỉ đọc từ Replica khi Replica đã bắt kịp vị trí WAL/LSN của lệnh ghi vừa rồi.',
    trapWarning: 'Đừng lạm dụng CQRS kết hợp Event Sourcing cho toàn bộ ứng dụng CRUD đơn giản — nó làm tăng gấp đôi độ phức tạp vận hành và debug.'
  },
  {
    id: 'q-152',
    category: 'Hệ Thống & Tải Cao',
    level: 'Middle',
    question: 'Khi nào cần Database Sharding (Phân mảnh ngang)? Nêu 3 nhược điểm đau đầu nhất sau khi Shard và cách chọn Shard Key tốt.',
    shortAnswer: 'Chỉ Shard khi đã tối ưu hết Index, Caching, Read Replica và Partitioning nhưng **tốc độ GHI (Write IOPS) hoặc dung lượng lưu trữ vượt quá giới hạn 1 máy chủ vật lý**. Shard Key tốt phải có độ phân tán cao (High Cardinality), phân bố đều tải (tránh Hotspot) và khớp với mẫu truy vấn chính (vd `tenant_id` trong hệ thống SaaS hoặc `user_id`).',
    seniorDeepDive: '3 nỗi đau lớn nhất sau khi Shard: (1) **Cross-Shard Joins** cực chậm (phải join ở tầng ứng dụng hoặc phi chuẩn hóa dữ liệu). (2) **Distributed Transactions** xuyên nhiều shard tốn kém (phải chuyển sang Saga/Outbox). (3) **Resharding & Celebrity/Hotspot Problem** khi 1 shard phình to hơn hẳn các shard khác (cần dùng Consistent Hashing hoặc Vitess/Citus/CockroachDB).',
    trapWarning: 'Chọn `created_at` (thời gian) làm Shard Key sẽ tạo ra **Write Hotspot** khủng khiếp vì 100% lệnh INSERT mới đều đổ dồn vào duy nhất 1 shard của tháng hiện tại!'
  },
  {
    id: 'q-153',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'HTTPS hoạt động như thế nào? Tại sao TLS 1.3 lại kết hợp cả mã hóa bất đối xứng (Asymmetric) lẫn mã hóa đối xứng (Symmetric)?',
    shortAnswer: 'Mã hóa bất đối xứng (RSA/ECDHE) giải quyết bài toán trao đổi khóa an toàn qua mạng công cộng và xác thực danh tính Server bằng chứng chỉ SSL/TLS (CA), nhưng tính toán rất chậm. Vì vậy, sau khi bắt tay **TLS 1.3 (chỉ mất 1-RTT)** để thỏa thuận chung 1 khóa phiên bí mật, toàn bộ dữ liệu HTTP thật sự sẽ được mã hóa bằng thuật toán **đối xứng siêu nhanh (AES-256-GCM / ChaCha20)**.',
    seniorDeepDive: 'TLS 1.3 loại bỏ toàn bộ các thuật toán mã hóa yếu cũ (RC4, SHA-1, RSA key exchange tĩnh) và bắt buộc dùng **ECDHE** mang lại tính chất **Perfect Forward Secrecy (PFS)**: kể cả khi kẻ tấn công đánh cắp được Private Key của Server trong tương lai, chúng vẫn KHÔNG THỂ giải mã được các gói tin đã ghi lén trong quá khứ.',
    trapWarning: 'Kiểm tra chứng chỉ SSL (Certificate Chain) gồm 3 tầng: Leaf Cert (domain của bạn) -> Intermediate CA -> Root CA (cài sẵn trong trình duyệt/OS).'
  },
  {
    id: 'q-154',
    category: 'Hạ Tầng & Security',
    level: 'Fresher',
    question: 'SQL Injection và XSS (Cross-Site Scripting) xảy ra thế nào? Cách phòng chống triệt để trong ứng dụng Java Spring Boot?',
    shortAnswer: '**SQL Injection** xảy ra khi nối trực tiếp chuỗi đầu vào của user vào câu SQL (`"WHERE name = \'" + input + "\'"`) cho phép attacker chèn thêm lệnh SQL độc hại. Phòng chống 100%: LUÔN dùng **PreparedStatement / Parameterized Query** (`?` hoặc `:param` trong JPA/JDBC) để DB tách biệt dữ liệu khỏi mã lệnh.',
    seniorDeepDive: '**XSS** xảy ra khi ứng dụng lưu hoặc hiển thị mã `<script>` độc hại do user nhập lên trình duyệt của người khác để đánh cắp Cookie/Token. Phòng chống đa lớp: (1) Escape/Sanitize HTML output (React/Thymeleaf mặc định escape, tránh `dangerouslySetInnerHTML`), (2) Đặt cờ **`HttpOnly` + `Secure` + `SameSite`** cho Cookie chứa token để JavaScript không đọc được, (3) Bật header **Content-Security-Policy (CSP)**.',
    trapWarning: 'Cẩn thận với mệnh đề **`ORDER BY`** động trong SQL/JPA: PreparedStatement KHÔNG thể bind tên cột vào `ORDER BY ?`! Nếu nhận tham số `sortBy` từ client, BẮT BUỘC phải kiểm tra đối chiếu với một **Allowlist (Danh sách tên cột hợp lệ)** trước khi đưa vào query.'
  },
  {
    id: 'q-155',
    category: 'Hạ Tầng & Security',
    level: 'Junior',
    question: 'Tại sao tuyệt đối KHÔNG dùng MD5 hay SHA-256 để lưu mật khẩu người dùng? `BCrypt` và `Argon2` bảo vệ mật khẩu tốt hơn ở điểm nào?',
    shortAnswer: 'MD5 và SHA-256 được thiết kế để băm **cực nhanh** (GPU hiện đại có thể thử hàng tỷ mật khẩu/giây để Brute-force hoặc tra bảng Rainbow Table). `BCrypt` và `Argon2` là các thuật toán **Slow Key Derivation Functions** có chủ đích làm chậm quá trình tính toán (cost factor) và tự động gắn một chuỗi **Salt ngẫu nhiên** duy nhất cho mỗi user.',
    seniorDeepDive: 'Nhờ có **Salt ngẫu nhiên**, 2 user đặt trùng mật khẩu `123456` sẽ sinh ra 2 chuỗi hash hoàn toàn khác nhau trong DB (vô hiệu hóa hoàn toàn Rainbow Table). **Argon2id** (chuẩn khuyến nghị số 1 của OWASP và được Spring Security hỗ trợ qua `Argon2PasswordEncoder`) còn chống cả tấn công bằng phần cứng chuyên dụng GPU/ASIC nhờ yêu cầu bộ nhớ RAM lớn (Memory-Hard).',
    trapWarning: 'Trong Spring Security, dùng `PasswordEncoderFactories.createDelegatingPasswordEncoder()` để hỗ trợ nâng cấp mượt mà từ `bcrypt` sang `argon2` trong tương lai mà không bắt toàn bộ user phải đổi mật khẩu cùng lúc.'
  },
  {
    id: 'q-156',
    category: 'Hạ Tầng & Security',
    level: 'Junior',
    question: 'JWT là Stateless, vậy làm thế nào để đăng xuất (Logout) hoặc thu hồi (Revoke) Access Token ngay lập tức khi tài khoản người dùng bị hack?',
    shortAnswer: 'Giải pháp chuẩn thực chiến kết hợp 2 tầng: (1) Giữ **Access Token sống rất ngắn** (5–15 phút) và dùng **Refresh Token Rotation** lưu trạng thái trong DB/Redis để cấp mới. (2) Khi user Logout / Đổi mật khẩu / Bị hack, xóa Refresh Token trong DB VÀ đưa `jti` (JWT ID) của Access Token vào **Redis Denylist (Blacklist)** với TTL đúng bằng thời gian sống còn lại của token đó.',
    seniorDeepDive: 'Tại sao cách này vẫn siêu nhanh? Vì chỉ những token vừa bị thu hồi trong vòng 15 phút gần nhất mới nằm trong Redis Denylist (kích thước cực nhỏ), tra cứu `SISMEMBER` / `EXISTS` trên Redis mất < 0.5ms. Ngoài ra, lưu thêm trường `tokenVersion` hoặc `passwordChangedAt` của User giúp thu hồi tức thì toàn bộ phiên trên MỌI thiết bị chỉ bằng 1 lần tăng số version.',
    trapWarning: 'Nếu phát hiện một Refresh Token CŨ đã từng bị xoay vòng (rotated) lại bị gửi lên lần nữa (Replay Attack), hệ thống phải lập tức nghi ngờ token đã bị đánh cắp và thu hồi toàn bộ **Token Family** của phiên đó!'
  },
  {
    id: 'q-157',
    category: 'Hạ Tầng & Security',
    level: 'Middle',
    question: 'Docker Image khác Container ở điểm nào? Giải thích cơ chế Multi-Stage Build giúp thu gọn image Java Spring Boot từ ~800MB xuống ~180MB.',
    shortAnswer: '**Docker Image** là bản thiết kế tĩnh bất biến (Read-Only Layers) gồm OS, JVM và code đã đóng gói. **Container** là một tiến trình đang chạy từ Image đó, được gắn thêm 1 lớp đọc-ghi mỏng (Writable Container Layer) ở trên cùng và cô lập bằng Linux Namespaces & Cgroups.',
    seniorDeepDive: 'Nếu dùng 1 stage duy nhất `FROM maven:3.9-eclipse-temurin-21`, image thành phẩm sẽ mang theo toàn bộ trình biên dịch JDK, Maven, mã nguồn `.java` và cache `.m2` (~800MB) lên Production — vừa tốn băng thông kéo image vừa mở rộng bề mặt tấn công! **Multi-Stage Build** dùng stage 1 (`maven`) để build ra file `.jar`, sau đó sang stage 2 chỉ dùng **`eclipse-temurin:21-jre-alpine`** hoặc **Distroless** (chỉ có JRE, không có Maven/JDK) và `COPY --from=builder` đúng file `.jar` sang.',
    trapWarning: 'Thứ tự các lệnh trong Dockerfile quyết định tốc độ build cache: luôn `COPY pom.xml` và tải dependencies TRƯỚC khi `COPY src/` để Docker tái sử dụng layer dependencies mỗi khi bạn sửa code.'
  },
  {
    id: 'q-158',
    category: 'Hạ Tầng & Security',
    level: 'Middle',
    question: 'Phân biệt Reverse Proxy (Nginx), API Gateway (Kong / Spring Cloud Gateway) và Service Mesh (Istio/Envoy) trong kiến trúc Microservices?',
    shortAnswer: '**Reverse Proxy** đứng ở biên mạng (L4/L7) làm Load Balancing, SSL Termination và nén Gzip. **API Gateway** mở rộng Reverse Proxy cho **North-South Traffic** (Client -> Hệ thống) với các tính năng nghiệp vụ API: xác thực JWT/OAuth2, Rate Limiting theo gói cước, định tuyến theo phiên bản, tổng hợp API. **Service Mesh** quản lý **East-West Traffic** (Service <-> Service nội bộ) bằng sidecar proxy (Envoy).',
    seniorDeepDive: 'Service Mesh giải quyết các bài toán hạ tầng xuyên suốt hàng trăm microservices (như **mTLS tự động xoay chứng chỉ**, Distributed Tracing, Canary Traffic Splitting, Retry/Circuit Breaker) mà KHÔNG cần cài thêm thư viện vào code Java/Go/Node của từng service.',
    trapWarning: 'Đừng biến API Gateway thành nơi chứa logic nghiệp vụ phức tạp (tránh Anti-pattern Enterprise Service Bus — ESB), vì Gateway là điểm nút cổ chai của toàn bộ traffic đi vào hệ thống.'
  },
  {
    id: 'q-159',
    category: 'Testing & QA',
    level: 'Fresher',
    question: 'Tháp kiểm thử (Test Pyramid) là gì? Phân biệt 3 annotation test quan trọng nhất của Spring Boot: `@WebMvcTest`, `@DataJpaTest` và `@SpringBootTest`.',
    shortAnswer: 'Test Pyramid khuyến nghị viết nhiều **Unit Test** nhất (chạy tính bằng mili-giây, cô lập logic), lượng vừa phải **Integration Test** (kiểm tra kết nối DB/HTTP), và ít nhất **E2E Test** (chậm, dễ flaky).',
    seniorDeepDive: '**`@WebMvcTest(OrderController.class)`** chỉ dựng tầng Web MVC (Controller, Filter, Advice, Jackson) để test HTTP status/validation cực nhanh mà không khởi tạo DB/Service. **`@DataJpaTest`** chỉ dựng tầng JPA/Repository (kèm tự động rollback sau mỗi test) để test custom `@Query`/Index. **`@SpringBootTest`** dựng TOÀN BỘ ApplicationContext (chậm nhất), chỉ nên dùng cho luồng Integration/E2E trọng yếu.',
    trapWarning: 'Tránh lạm dụng `@SpringBootTest` cho mọi bài test đơn giản — nó khiến bộ test CI từ 15 giây phình lên 15 phút và làm chậm toàn bộ tốc độ phát triển của đội ngũ.'
  },
  {
    id: 'q-160',
    category: 'Testing & QA',
    level: 'Junior',
    question: 'Phân biệt 5 loại Test Doubles (Dummy, Stub, Fake, Mock, Spy)? Khi nào nên dùng Fake thay vì Mock?',
    shortAnswer: '**Dummy**: object rỗng truyền vào cho đủ tham số. **Stub**: trả về dữ liệu dựng sẵn cố định (`when(...).thenReturn(...)`). **Mock**: vừa giả lập dữ liệu vừa xác minh hành vi gọi hàm (`verify(repo, times(1)).save(...)`). **Spy**: bọc object thật, chỉ mock một phần. **Fake**: một bản cài đặt rút gọn nhưng chạy logic thật (như `InMemoryOrderRepository` dùng `HashMap`).',
    seniorDeepDive: 'Lạm dụng quá nhiều **Mock** (`verify()` từng bước gọi nội bộ) làm test bị gắn chặt vào chi tiết cài đặt (fragile tests): cứ refactor code là test gãy dù tính năng vẫn đúng. Dùng **Fake** (hoặc Testcontainers) cho các thành phần trạng thái giúp test kiểm chứng hành vi thực tế bền vững hơn rất nhiều.',
    trapWarning: 'Không bao giờ viết Unit Test mà mọi thứ đều bị mock kể cả chính đối tượng đang test — bài test đó chỉ đang kiểm chứng lại cấu hình Mockito chứ không hề test logic thật!'
  },
  {
    id: 'q-161',
    category: 'Testing & QA',
    level: 'Middle',
    question: 'Consumer-Driven Contract Testing (Pact / Spring Cloud Contract) giải quyết nỗi đau nào trong hệ thống có 20 Microservices?',
    shortAnswer: 'Trong kiến trúc Microservices, việc dựng cả 20 services lên môi trường Staging để chạy E2E Test rất chậm, tốn tài nguyên và dễ gãy. **Contract Testing** cho phép Service Consumer (người gọi API) định nghĩa một bản "Hợp đồng" (JSON Contract) mô tả chính xác request/response nó mong đợi; phía Provider chạy Contract Test độc lập trong CI để cam kết không bao giờ làm vỡ hợp đồng đó.',
    seniorDeepDive: 'Nếu team `UserService` (Provider) vô tình đổi tên trường `fullName` thành `name` hoặc đổi kiểu dữ liệu, bước chạy CI của chính `UserService` sẽ **BÁO ĐỎ NGAY LẬP TỨC** trong vài giây trước khi kịp merge PR — phát hiện lỗi vỡ API ngay tại máy dev thay vì đợi lên Staging hoặc Production mới vỡ.',
    trapWarning: 'Contract Test kiểm chứng **cấu trúc giao tiếp (Schema & Status Code)**, KHÔNG thay thế Unit Test nghiệp vụ hay Load Test.'
  },
  {
    id: 'q-162',
    category: 'Testing & QA',
    level: 'Middle',
    question: 'Phân biệt Load Testing, Stress Testing và Soak (Endurance) Testing? Loại nào giúp phát hiện Memory Leak và Connection Pool Leak hiệu quả nhất?',
    shortAnswer: '**Load Testing** mô phỏng lưu lượng kỳ vọng (vd 1,000 req/s) để xác nhận hệ thống đạt SLA (p99 < 200ms). **Stress Testing** tăng tải vượt ngưỡng gấp nhiều lần để tìm điểm gãy (Breaking Point) và xem hệ thống có tự hồi phục sau khi giảm tải không. **Soak Testing** chạy tải trung bình-cao liên tục trong nhiều giờ (6–24 giờ).',
    seniorDeepDive: '**Soak Testing** là vũ khí duy nhất phát hiện chính xác **Memory Leak chậm**, **Connection Leak**, cạn File Descriptor (`ulimit`), hoặc phình ổ đĩa log — những lỗi hoàn toàn không lộ ra trong bài Load Test ngắn 10 phút! Dùng k6 hoặc Gatling kết hợp theo dõi đồ thị Heap sau Full GC trên Grafana.',
    trapWarning: 'Luôn kiểm tra kỹ máy chạy tool Load Test (Load Generator) xem có bị nghẽn CPU hoặc hết Ephemeral Port trước khi kết luận Server Backend bị chậm!'
  },
  {
    id: 'q-163',
    category: 'Kỹ Năng & Live Coding',
    level: 'Fresher',
    question: 'Khi tạo một Pull Request (PR) và khi đi Review Code cho đồng đội, những tiêu chí quan trọng nhất bạn luôn kiểm tra là gì?',
    shortAnswer: 'Khi tạo PR: giữ PR nhỏ gọn (lý tưởng < 300–400 dòng, mỗi PR 1 mục tiêu duy nhất), tự review `git diff` trước, viết mô tả rõ *Tại sao làm -> Đã đổi gì -> Cách test* kèm bằng chứng ảnh/test xanh. Khi review code: tập trung vào tính đúng đắn, edge cases, hiệu năng/bảo mật, khả năng đọc hiểu và góp ý mang tính xây dựng (nhận xét về code, không công kích cá nhân).',
    seniorDeepDive: 'Checklist thực chiến của Reviewer giỏi: (1) Có N+1 query hoặc thiếu Index DB không? (2) Có lỗi rò rỉ tài nguyên (`try-with-resources`), thiếu timeout HTTP, hay thiếu `@Transactional` không? (3) Có xử lý null/empty/race condition và log kèm ngữ cảnh không? (4) Phân loại góp ý rõ ràng bằng tiền tố **`[nit]`** (góp ý nhỏ không chặn merge) vs **`[blocking]`** (lỗi logic/bảo mật bắt buộc sửa).',
    trapWarning: 'Tránh tạo PR khổng lồ 2,500 dòng thay đổi 40 file — không ai review kỹ nổi, dễ lọt bug lên Production và làm tắc tiến độ của cả team.'
  },
  {
    id: 'q-164',
    category: 'Kỹ Năng & Live Coding',
    level: 'Junior',
    question: 'Trong buổi phỏng vấn Live Coding (DSA) 30 phút, nếu bạn chưa nghĩ ra ngay thuật toán tối ưu O(N), bạn nên xử lý thế nào để vẫn ghi điểm cao?',
    shortAnswer: 'Áp dụng quy trình 5 bước giao tiếp chủ động: (1) Hỏi lại biên dữ liệu & edge cases (mảng rỗng, số âm, trùng lặp, giới hạn $N$), (2) Nêu ngay lời giải **Brute-Force** rõ ràng + độ phức tạp thời gian/không gian để chứng minh bạn hiểu bài toán, (3) Phân tích nút thắt cổ chai ($O(N^2)$ nằm ở đâu) để tối ưu dần (HashMap, Two Pointers, Sliding Window, Heap), (4) Viết code sạch đặt tên biến rõ ràng, (5) Tự **Dry-Run** chạy tay qua 1 test thường + 1 edge case trước khi nói "Em xong rồi".',
    seniorDeepDive: 'Phỏng vấn viên đánh giá cao kỹ năng **tư duy thành tiếng (Think Out Loud)** và khả năng cộng tác hơn là việc bạn im lặng 15 phút rồi gõ ra 1 đoạn code thuộc lòng. Khi bạn phân tích đúng nút thắt cổ chai, phỏng vấn viên thường sẵn sàng gợi ý 1 hướng nhỏ giúp bạn chốt được lời giải tối ưu.',
    trapWarning: 'Sai lầm phổ biến nhất: vừa đọc xong đề đã lao vào gõ code ngay mà chưa thống nhất input/output và chưa tự chạy kiểm tra lại các trường hợp biên (empty array, 1 element, overflow).'
  },
  {
    id: 'q-165',
    category: 'Kỹ Năng & Live Coding',
    level: 'Middle',
    question: 'Trình bày khung 4 bước chuẩn để trả lời một bài phỏng vấn System Design (45 phút) ở mức Middle/Senior Backend Engineer.',
    shortAnswer: 'Khung 4 bước chuẩn công nghiệp: **Bước 1 (5 phút)** Làm rõ yêu cầu chức năng (Functional), phi chức năng (Non-Functional: độ trễ, nhất quán vs sẵn sàng, quy mô) & ước lượng dung lượng nhanh (QPS, Storage). **Bước 2 (10 phút)** Thiết kế API Contract & Database Schema cốt lõi. **Bước 3 (15 phút)** Vẽ kiến trúc tổng quan High-Level Design (Client -> Gateway -> Services -> DB/Cache/Queue). **Bước 4 (15 phút)** Đào sâu nút thắt cổ chai (Deep Dive: Caching, Sharding, Idempotency, Failure Modes & Monitoring).',
    seniorDeepDive: 'Sự khác biệt giữa Junior và Middle/Senior trong System Design nằm ở **Trade-offs**: không có kiến trúc nào "hoàn hảo nhất", mọi lựa chọn (SQL vs NoSQL, REST vs Kafka, Push vs Pull, Cache-Aside vs Write-Through) đều phải gắn với lý do đánh đổi cụ thể dựa trên yêu cầu bài toán và chỉ rõ "khi lưu lượng tăng gấp 10 lần thì điểm nào sẽ gãy đầu tiên".',
    trapWarning: 'Tuyệt đối tránh vẽ ngay một sơ đồ đầy ắp Kubernetes, Kafka, Cassandra, Elasticsearch chỉ để làm đẹp khi chưa chứng minh bài toán thực sự cần tới chúng (Over-engineering).'
  }
];


