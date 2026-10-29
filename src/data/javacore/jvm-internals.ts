import { Category } from "@/types";

export const jvmInternalsCategory: Category = {
  id: "jc-jvm",
  title: "JVM Internals & Testing",
  icon: "⚙️",
  subTopics: [
    {
      id: "garbage-collection",
      title: "Garbage Collection Deep Dive",
      questions: [
        {
          id: "jc-jvm-1",
          question: "Deep dive into Garbage Collection — explain G1, ZGC, and stop-the-world events",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Garbage Collection automates memory reclamation based on the Weak Generational Hypothesis (most objects die young). G1 is a regionalized generational collector that predicts and limits Stop-The-World (STW) pauses to a user-defined target (e.g., 200ms). ZGC is a scalable low-latency concurrent collector using colored pointers and load barriers to keep STW pauses under 1ms, regardless of heap size.",
            mentalModel: "Imagine garbage collection as office cleaning. Serial/Parallel GC evacuates everyone outside for an entire afternoon while cleaners scrub every floor (long STW). G1 GC cleans the messiest cubicle rows first during scheduled 10-minute coffee breaks (bounded STW target). ZGC is a robotic invisible vacuum cleaning quietly under desks while employees continue typing at their computers with pauses under 1 millisecond.",
            whatItIs: "Key Garbage Collectors & Internals:\n\n1. **Stop-The-World (STW)**: All application threads are suspended at safepoints so the JVM can inspect memory references without mutators altering object graphs. STW duration directly determines API latency spikes.\n\n2. **Generational Hypothesis**: Over 95% of objects are short-lived. Heap is split into Young Generation (Eden + 2 Survivor spaces S0/S1) and Old (Tenured) Generation.\n\n3. **G1 GC (Garbage-First - Default in Java 9+)**:\n   - Splits heap into ~2048 equal contiguous memory regions (1MB to 32MB).\n   - Regions are assigned dynamically as Eden, Survivor, or Old.\n   - Collects regions with the highest garbage density first ('Garbage-First').\n   - Uses Remembered Sets (R-Sets) to track cross-region references without scanning the whole heap.\n   - Predictable pause model via `-XX:MaxGCPauseMillis=200`.\n\n4. **ZGC (Z Garbage Collector - Production in Java 15+)**:\n   - Low-latency concurrent collector capable of handling gigabytes to multi-terabyte heaps (up to 16TB).\n   - STW pauses consistently under 1 millisecond.\n   - Almost all work (marking, relocation, reference processing) runs concurrently with application threads.\n   - Uses **Colored Pointers** (stores metadata in reference bits: Finalizable, Remapped, Marked0, Marked1).\n   - Uses **Load Barriers**: when a thread dereferences an object pointer that is being relocated, the JIT-inserted load barrier catches it, updates the pointer on the fly ('self-healing'), and returns the new address without pausing the thread.",
            whyItExists: "Modern microservices run on large multi-core nodes with strict SLAs (p99 < 20ms). Legacy collectors like Parallel or CMS caused multi-second STW pauses on large heaps, violating customer SLAs. ZGC and G1 eliminate latency spikes for enterprise web applications.",
            codeDemo: {
              language: "java",
              code: "// Recommended JVM Flags for Production Services\n\n// 1. High-Throughput Web Services (G1 GC - Default in Java 17):\n// java -XX:+UseG1GC \\\n//      -Xms4g -Xmx4g \\\n//      -XX:MaxGCPauseMillis=200 \\\n//      -XX:G1ReservePercent=15 \\\n//      -Xlog:gc*:file=/var/log/gc.log:time,uptime,pid:filecount=5,filesize=50m \\\n//      -jar order-service.jar\n\n// 2. Ultra-Low-Latency Financial/Trading Services (ZGC in Java 17/21):\n// java -XX:+UseZGC \\\n//      -Xms16g -Xmx16g \\\n//      -XX:+UnlockExperimentalVMOptions (pre-Java 15 only) \\\n//      -Xlog:gc*:file=/var/log/zgc.log:time,uptime:filecount=5,filesize=100m \\\n//      -jar trading-service.jar",
              explanation: "Shows production JVM startup flags for tuning G1GC bounded pause times vs ultra-low-latency ZGC."
            },
            tradeoffs: "Parallel GC: Highest CPU throughput, but long STW pauses. G1 GC: Great balance of high throughput and bounded pause times (~100-200ms), but consumes ~10-15% memory overhead for R-Sets. ZGC: Sub-millisecond STW pauses across 1TB+ heaps, but sacrifices ~5-10% overall CPU throughput due to load barrier execution.",
            comparisonTable: {
              title: "Garbage Collector Comparison",
              headers: ["Feature", "Parallel GC", "G1 GC", "ZGC"],
              rows: [
                ["Target Workload", "Batch processing, offline ETL", "General microservices", "Ultra-low-latency APIs (<1ms SLA)"],
                ["Heap Sizing Range", "Small to Medium (<4GB)", "Medium to Large (4GB - 64GB)", "Large to Enormous (8GB - 16TB)"],
                ["Average STW Pause", "Hundreds of ms to seconds", "50ms - 200ms", "< 1ms"],
                ["Concurrent Phases", "None (all STW)", "Marking & some evacuation", "Marking, Relocation, Pointer fixing"],
                ["Pause Predictability", "No guarantee", "Soft target (MaxGCPauseMillis)", "Deterministic sub-ms"]
              ]
            },
            followUpQuestions: [
              {
                question: "What causes a G1 Full GC and how can it be prevented?",
                answer: "A Full GC in G1 occurs when concurrent marking cannot keep pace with allocation rate ('Allocation Failure' or 'To-space Exhausted'), or when Humongous objects (>50% region size) fragment the heap. Prevent it by increasing total heap (`-Xmx`), tuning `-XX:InitiatingHeapOccupancyPercent (IHOP)` lower to start marking earlier, or increasing region size with `-XX:G1HeapRegionSize`."
              },
              {
                question: "What are Colored Pointers in ZGC?",
                answer: "On 64-bit systems, ZGC uses reference pointer bits (bits 42-45) to store GC metadata directly: Marked0, Marked1, Remapped, and Finalizable. This allows ZGC to inspect an object's GC state simply by reading its pointer without dereferencing into the heap object header."
              }
            ],
            usedInProduction: "Kafka brokers and Netflix video stream microservices run on G1 with tuned pause targets; payment authorization engines at PayPal and Adyen utilize ZGC to guarantee sub-millisecond p99.9 latencies.",
            relatedTopics: ["Weak Generational Hypothesis", "Memory Barriers", "Safepoints", "CMS Deprecation"]
          }
        },
        {
          id: "jc-jvm-2",
          question: "Your application suddenly starts throwing OutOfMemoryError. How would you debug it?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Systematically debug OOM by identifying the specific error type (Java heap space vs Metaspace vs GC overhead limit), analyzing an automatically captured heap dump (`-XX:+HeapDumpOnOutOfMemoryError`) using Eclipse MAT or VisualVM to find the leak suspect (dominator tree), reviewing thread dumps with jstack, and checking recent releases or configuration changes.",
            mentalModel: "Treat an OOM like a flooded basement. First, identify what is leaking (clean tap water = application heap objects, sewer pipe = Metaspace classloaders). Second, take a snapshot of the water level before pumping it out (Heap Dump). Third, trace the largest leak back to the cracked valve (Eclipse MAT dominator tree).",
            whatItIs: "OOM debugging follows a rigorous 5-step production protocol:\n\n1. **Identify the Exact OOM Variant**:\n   - `java.lang.OutOfMemoryError: Java heap space`: Active heap usage exceeded `-Xmx`. Caused by memory leaks, unbounded collections, or sudden traffic spikes.\n   - `java.lang.OutOfMemoryError: Metaspace`: Exceeded `-XX:MaxMetaspaceSize`. Caused by dynamic proxy generation (CGLIB, ByteBuddy, Spring AOP) or classloader leaks on redeploy.\n   - `java.lang.OutOfMemoryError: GC overhead limit exceeded`: Over 98% of CPU time spent in GC recovering under 2% heap. Indicates heap exhaustion.\n   - `java.lang.OutOfMemoryError: Unable to create new native thread`: OS process/thread limits reached (`/proc/sys/kernel/pid_max` or `ulimit -u`).\n\n2. **Capture Artifacts Automatically**: Never restart production without a heap dump. Enable JVM flags:\n   `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/dumps/app.hprof`.\n\n3. **Analyze with Eclipse MAT (Memory Analyzer Tool)**:\n   - **Dominator Tree**: Identifies single objects keeping huge sub-graphs alive.\n   - **Histogram**: Lists instances by class type (`byte[]`, `HashMap$Node`, `String`).\n   - **Shortest Path to GC Roots**: Shows what strong reference prevents the garbage collector from reclaiming the object.\n\n4. **Common Root Causes**:\n   - Static collections or singletons acting as unintended caches without eviction/TTL.\n   - Unclosed resources (`InputStream`, `Connection`, `ResultSet`).\n   - ThreadLocal variables not removed in thread-pooled environments (Tomcat/Netty worker threads retain values indefinitely).\n   - Massive database queries without pagination loading millions of rows into memory.\n\n5. **Remediation**: Hotfix with heap expansion if legitimate load; patch code with proper cache eviction (Caffeine with weakKeys/expireAfterWrite) or fix query pagination.",
            whyItExists: "Without proper post-mortem heap dumps and diagnostic tools, teams resort to guessing, randomly increasing heap size (`-Xmx`), which only delays the next crash and increases STW pause duration.",
            codeDemo: {
              language: "java",
              code: "import java.util.concurrent.ConcurrentHashMap;\n\npublic class MemoryLeakScenarios {\n    // ANTI-PATTERN: Unbounded static cache (common OOM source)\n    private static final ConcurrentHashMap<String, byte[]> LEAKY_CACHE = new ConcurrentHashMap<>();\n    \n    public void cacheData(String id) {\n        // Each entry consumes 1MB, never evicted!\n        LEAKY_CACHE.put(id, new byte[1024 * 1024]);\n    }\n    \n    // ANTI-PATTERN: ThreadLocal leak in container thread pool\n    private static final ThreadLocal<byte[]> USER_CONTEXT = new ThreadLocal<>();\n    \n    public void processRequest() {\n        try {\n            USER_CONTEXT.set(new byte[5 * 1024 * 1024]);\n            // business logic...\n        } finally {\n            // CRITICAL FIX: Always remove ThreadLocal in container pools!\n            USER_CONTEXT.remove();\n        }\n    }\n}",
              explanation: "Demonstrates unbounded static caching and the necessity of calling ThreadLocal.remove() inside a finally block to prevent container thread-pool retention."
            },
            tradeoffs: "Capturing heap dumps on multi-gigabyte heaps pauses the process while writing to disk; configure heap dump compression and ensure dedicated disk space to prevent disk-full cascading failures.",
            followUpQuestions: [
              {
                question: "How do you analyze an OOM on an EC2/Kubernetes pod that gets terminated immediately?",
                answer: "Mount a persistent volume (e.g., AWS EFS or EBS volume) to `/var/dumps/` and point `-XX:HeapDumpPath` to it. Alternatively, configure the container lifecycle `preStop` hook or sidecar to push the dump to AWS S3 before pod restart."
              },
              {
                question: "What is the difference between shallow heap and retained heap in MAT?",
                answer: "Shallow heap is the memory consumed by the object itself (its fields and header). Retained heap is the total memory that would be freed if this object were garbage collected (the object itself plus all objects reachable exclusively from it)."
              }
            ],
            usedInProduction: "Standard SRE incident runbook across Amazon, Uber, and Salesforce backend systems during severity-1 service outage investigations.",
            relatedTopics: ["Eclipse MAT", "ThreadLocal Leaks", "Metaspace Sizing", "VisualVM"]
          }
        }
      ]
    },
    {
      id: "testing",
      title: "JUnit & Mockito",
      questions: [
        {
          id: "jc-jvm-3",
          question: "What is the difference between mocking and stubbing in Mockito?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Stubbing defines predetermined behavior (canned answers) for method calls (`when(x.foo()).thenReturn(y)`), while Mocking verifies interactions and behaviors (checking whether methods were invoked with expected arguments via `verify(x).foo()`).",
            mentalModel: "Stubbing is like an answering machine — no matter who calls, it plays back the exact recorded voice message. Mocking is an FBI wiretap — it records and confirms how many times you dialed the number, at what exact time, and what parameters were spoken.",
            whatItIs: "Testing concepts and Mockito distinctions:\n\n1. **Stubbing (State / Behavior Setup)**:\n   - Focuses on providing test data to collaborator methods.\n   - Implemented via `when(mock.method()).thenReturn(value)` or BDD-style `given(mock.method()).willReturn(value)`.\n   - Unstubbed methods on a mock return sensible defaults (`null`, `0`, `false`, empty collections).\n\n2. **Mocking / Verification (Interaction Verification)**:\n   - Focuses on verifying behavior: ensuring side-effects occurred without executing real dependencies.\n   - Implemented via `verify(mock, times(1)).method(args)`.\n   - Validates that email was sent, payment gateway was called, or event was published.\n\n3. **@Mock vs @Spy vs @InjectMocks**:\n   - `@Mock`: Creates a complete dummy proxy. All methods are stubs returning defaults unless configured.\n   - `@Spy`: Partial mock wrapping a *real* object. Invokes real methods unless explicitly stubbed (`doReturn().when(spy).method()`).\n   - `@InjectMocks`: Instantiates the class under test and injects registered `@Mock` and `@Spy` fields into it (via constructor, setter, or field injection).\n\n4. **Best Practice**: Prefer verifying state (asserting return value) over excessive behavior verification (multiple `verify()` calls). Over-verifying mocks creates brittle tests that break on internal refactorings.",
            whyItExists: "Unit tests must be isolated, fast, and deterministic. Calling real external databases, payment providers, or message queues in unit tests introduces latency, network fragility, and state contamination.",
            codeDemo: {
              language: "java",
              code: "import org.junit.jupiter.api.Test;\nimport org.junit.jupiter.api.extension.ExtendWith;\nimport org.mockito.InjectMocks;\nimport org.mockito.Mock;\nimport org.mockito.junit.jupiter.MockitoExtension;\n\nimport java.util.Optional;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.mockito.BDDMockito.given;\nimport static org.mockito.Mockito.*;\n\n@ExtendWith(MockitoExtension.class)\nclass OrderServiceTest {\n\n    @Mock\n    private PaymentGateway paymentGateway;\n\n    @Mock\n    private OrderRepository orderRepository;\n\n    @InjectMocks\n    private OrderService orderService;\n\n    @Test\n    void shouldProcessOrderSuccessfully() {\n        // 1. STUBBING: Define canned responses\n        Order order = new Order(\"ORD-1\", 150.00);\n        given(paymentGateway.charge(\"ORD-1\", 150.00)).willReturn(true);\n        given(orderRepository.findById(\"ORD-1\")).willReturn(Optional.of(order));\n\n        // 2. EXECUTION\n        boolean result = orderService.checkout(\"ORD-1\");\n\n        // 3. ASSERTION (State verification)\n        assertEquals(true, result);\n\n        // 4. VERIFICATION (Mocking: behavior verification)\n        verify(paymentGateway, times(1)).charge(\"ORD-1\", 150.00);\n        verify(orderRepository, never()).delete(any());\n    }\n}",
              explanation: "Demonstrates BDD-style stubbing (given/willReturn), state verification with assertions, and interaction verification with Mockito verify."
            },
            tradeoffs: "Mocks make tests fast and isolated, but overusing mocks can result in tests that pass even when the actual integration is broken. Balance mock-heavy unit tests with Slice tests (`@DataJpaTest`, `@WebMvcTest`) and full container tests (Testcontainers).",
            followUpQuestions: [
              {
                question: "Why should you use `doReturn().when(spy).method()` instead of `when(spy.method()).thenReturn()` for Spies?",
                answer: "With a Spy, `when(spy.method())` actually invokes the real method once during stub evaluation before returning the stubbed value, which can trigger unwanted side effects (e.g., database writes, network calls, or NPEs). `doReturn().when(spy).method()` bypasses real method execution completely."
              },
              {
                question: "What is the difference between Dummy, Fake, Stub, and Mock?",
                answer: "Dummy: passed around but never actually used (e.g., parameter filler). Fake: has working implementation but takes shortcuts (e.g., in-memory H2 database). Stub: provides canned answers to calls made during test. Mock: expectations formed beforehand, verifies whether interactions happened as intended."
              }
            ],
            usedInProduction: "Standard testing methodology in every modern Spring Boot backend across tech companies to enforce CI/CD pipeline build gates.",
            relatedTopics: ["BDDMockito", "Testcontainers", "Spring Boot Test Slices", "Mutation Testing"]
          }
        }
      ]
    }
  ]
};

