import type { HandsOnLab } from "../../types";

export const JAVA_LABS_PART2: Record<string, HandsOnLab> = {
  "garbage-collection": {
    title: "Fix Old-Gen Leak & Forced Full GC Pauses",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your order-ingestion service hits 2.4s Stop-The-World Full GC pauses every 45 seconds. A heap histogram shows millions of EventPayload byte[] arrays pinned from a static GC Root list, and a batch retry handler calls System.gc() whenever memory looks high.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.List;

public class OrderAuditBuffer {
    // BUG 1: Unbounded static list acts as a GC Root -> promotes all payloads to Old Gen
    private static final List<byte[]> CACHE = new ArrayList<>();

    public void record(String orderId, byte[] payload) {
        CACHE.add(payload);

        // BUG 2: Explicit Full GC triggers catastrophic STW pauses in production
        if (CACHE.size() > 10_000) {
            System.gc();
        }
    }

    public int retainedCount() {
        return CACHE.size();
    }
}`,
    tasks: [
      "Replace the unbounded static List<byte[]> with a bounded LinkedHashMap overriding removeEldestEntry (cap at MAX_ENTRIES = 1_000, access-order LRU).",
      "Synchronize access with Collections.synchronizedMap (or a lock) so concurrent request threads cannot corrupt the LinkedHashMap.",
      "Remove the explicit System.gc() call and verify no static unbounded collection retains payloads forever."
    ],
    hints: [
      "LinkedHashMap has a 3-arg constructor (initialCapacity, loadFactor, accessOrder=true) and a protected removeEldestEntry(Map.Entry<K, V> eldest) hook.",
      "Wrap the bounded LinkedHashMap in Collections.synchronizedMap(...) and key entries by orderId so old entries become eligible for Minor/Mixed GC collection."
    ],
    checks: [
      { label: "Remove forced System.gc() call", forbidPattern: "System\\.gc\\s*\\(" },
      { label: "Remove unbounded static List<byte[]> GC root", forbidPattern: "static\\s+final\\s+List<byte\\[\\]>" },
      { label: "Bound cache via removeEldestEntry()", pattern: "removeEldestEntry\\s*\\(" },
      { label: "Guard LRU map with synchronizedMap or lock", pattern: "synchronizedMap|ReentrantLock" }
    ],
    solutionCode: `import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

public class OrderAuditBuffer {
    private static final int MAX_ENTRIES = 1_000;

    // Bounded LRU map: evicted entries lose strong references and are collected cleanly
    private final Map<String, byte[]> cache = Collections.synchronizedMap(
        new LinkedHashMap<>(128, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, byte[]> eldest) {
                return size() > MAX_ENTRIES;
            }
        }
    );

    public void record(String orderId, byte[] payload) {
        if (orderId == null || payload == null) {
            return;
        }
        cache.put(orderId, payload);
    }

    public int retainedCount() {
        return cache.size();
    }

    public static void main(String[] args) {
        OrderAuditBuffer buffer = new OrderAuditBuffer();
        for (int i = 0; i < 1_500; i++) {
            buffer.record("ORD-" + i, new byte[256]);
        }
        System.out.println("Retained entries: " + buffer.retainedCount());
    }
}`,
    solutionExplanation:
      "Static collections stay reachable from GC Roots for the JVM's lifetime, so short-lived payloads survive Eden/Survivor cycles and get promoted to Old Gen until a Full GC triggers. Replacing the unbounded list with a bounded LRU LinkedHashMap caps retained objects at 1,000, removes explicit System.gc() STW stalls, and keeps memory usage predictable.",
    expectedOutput: "Retained entries: 1000",
    runLocally: "javac OrderAuditBuffer.java && java -Xlog:gc -Xmx64m OrderAuditBuffer"
  },

  "jvm-jit-escape-analysis": {
    title: "Eliminate Hot-Loop Allocations for C2 Escape Analysis",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "A pricing engine executes 2M iterations/sec and generates massive allocation pressure. A helper leaks a temporary QuoteDelta object to a static field (GlobalEscape), preventing HotSpot C2 scalar replacement, and accumulates prices in a boxed Double inside the hot loop.",
    language: "java",
    starterCode: `public class PricingHotLoop {
    // BUG 1: Static leak makes QuoteDelta globally escape -> defeats Escape Analysis
    private static QuoteDelta lastSeen;

    static final class QuoteDelta {
        final double bid;
        final double ask;
        QuoteDelta(double bid, double ask) {
            this.bid = bid;
            this.ask = ask;
        }
        double spread() { return ask - bid; }
    }

    public static double sumSpreads(double[] bids, double[] asks) {
        // BUG 2: Boxed Double causes heap allocation on every iteration
        Double total = 0.0;
        for (int i = 0; i < bids.length; i++) {
            QuoteDelta delta = new QuoteDelta(bids[i], asks[i]);
            lastSeen = delta;
            total += delta.spread();
        }
        return total;
    }

    public static void main(String[] args) {
        double[] bids = {100.0, 101.2, 99.8, 102.5};
        double[] asks = {100.5, 101.6, 100.1, 102.9};
        // TODO: Add warmup loop (>= 10_000 iterations) so tiered C1->C2 compiles sumSpreads
        System.out.println(sumSpreads(bids, asks));
    }
}`,
    tasks: [
      "Remove the static lastSeen assignment so QuoteDelta stays method-local (NoEscape) and eligible for C2 scalar replacement / stack-free registers.",
      "Replace boxed Double total with primitive double total and extract a tiny static helper calcDelta(double bid, double ask) for C2 inlining.",
      "Add a warmup loop of at least 20_000 iterations before timing/printing so HotSpot promotes the method through C1 to C2."
    ],
    hints: [
      "If an object reference is written to a static field or returned, HotSpot classifies it as GlobalEscape and must allocate it on the heap (even if via TLAB).",
      "Compile-time constants or small static helpers (well below MaxInlineSize = 35 bytes) get inlined directly into the loop body by C2."
    ],
    checks: [
      { label: "Stop escaping QuoteDelta to static lastSeen", forbidPattern: "lastSeen\\s*=" },
      { label: "Extract small inlineable helper calcDelta", pattern: "private\\s+static\\s+double\\s+calcDelta\\s*\\(" },
      { label: "Call calcDelta inside the hot loop", pattern: "total\\s*\\+=\\s*calcDelta\\s*\\(" },
      { label: "Add C2 warmup loop (>= 10_000 iterations)", pattern: "WARMUP_ITERATIONS|for\\s*\\(\\s*int\\s+\\w+\\s*=\\s*0;\\s*\\w+\\s*<\\s*(10|20|50)_?000" }
    ],
    solutionCode: `public class PricingHotLoop {
    private static final int WARMUP_ITERATIONS = 20_000;

    static final class QuoteDelta {
        final double bid;
        final double ask;
        QuoteDelta(double bid, double ask) {
            this.bid = bid;
            this.ask = ask;
        }
        double spread() { return ask - bid; }
    }

    private static double calcDelta(double bid, double ask) {
        QuoteDelta delta = new QuoteDelta(bid, ask);
        return delta.spread();
    }

    public static double sumSpreads(double[] bids, double[] asks) {
        double total = 0.0;
        for (int i = 0; i < bids.length; i++) {
            total += calcDelta(bids[i], asks[i]);
        }
        return total;
    }

    public static void main(String[] args) {
        double[] bids = {100.0, 101.2, 99.8, 102.5};
        double[] asks = {100.5, 101.6, 100.1, 102.9};
        double sink = 0.0;
        for (int i = 0; i < WARMUP_ITERATIONS; i++) {
            sink += sumSpreads(bids, asks);
        }
        System.out.printf("Spread=%.2f (sink=%.1f)%n", sumSpreads(bids, asks), sink);
    }
}`,
    solutionExplanation:
      "Once lastSeen is removed, QuoteDelta never leaves calcDelta. After C1 warms up and C2 compiles sumSpreads (~10k+ invocations), C2 inlines calcDelta and QuoteDelta.spread(), sees NoEscape, and performs scalar replacement—keeping bid/ask directly in CPU registers with zero heap allocation.",
    expectedOutput: "Spread=1.60 (sink=32000.0)",
    runLocally: "javac PricingHotLoop.java && java -XX:+PrintCompilation -XX:+DoEscapeAnalysis PricingHotLoop | head -n 30"
  },

  "garbage-collectors": {
    title: "Tune G1GC / ZGC Flags & Eliminate Humongous Allocations",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "A containerized Java 17 payment API (4 GB pod limit) runs with -XX:+UseParallelGC and -Xmx16g, getting OOMKilled by the cgroup killer and suffering 1.8s p99 pauses plus G1 humongous allocations when buffering 4 MB PDFs in a single byte array.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.List;

public class GcTuningConfig {
    // BUG: ParallelGC hurts p99 latency and hardcoded -Xmx16g ignores container limits
    public static final String JVM_FLAGS =
        "-XX:+UseParallelGC -Xmx16g -Xms16g";

    // BUG: Single 4 MB array becomes a humongous allocation (>50% of 4 MB/2 MB G1 region)
    public static byte[] allocateSingleHumongousBuffer(int totalBytes) {
        return new byte[totalBytes];
    }

    public static void main(String[] args) {
        System.out.println("Flags: " + JVM_FLAGS);
        byte[] buf = allocateSingleHumongousBuffer(4 * 1024 * 1024);
        System.out.println("Allocated bytes: " + buf.length);
    }
}`,
    tasks: [
      "Switch JVM_FLAGS from ParallelGC to G1GC (or ZGC) with an explicit pause-time target (-XX:MaxGCPauseMillis=100) and container-aware heap (-XX:MaxRAMPercentage=75.0).",
      "Add structured GC logging (-Xlog:gc*:stdout:time,uptime,level,tags) for observability.",
      "Chunk the 4 MB payload into fixed 64 KB byte[] segments inside a List<byte[]> so buffers stay below G1's 50% region humongous threshold."
    ],
    hints: [
      "In G1GC, any object larger than 50% of HeapRegionSize is allocated directly in Old Gen as a humongous object, fragmenting regions.",
      "Always pair -XX:MaxRAMPercentage=75.0 with container limits rather than hardcoding -Xmx bigger than the pod."
    ],
    checks: [
      { label: "Replace ParallelGC", forbidPattern: "-XX:\\+UseParallelGC" },
      { label: "Enable G1GC or ZGC", pattern: "-XX:\\+Use(G1|Z)GC" },
      { label: "Set pause-time goal (-XX:MaxGCPauseMillis)", pattern: "-XX:MaxGCPauseMillis=\\d+" },
      { label: "Use container-aware MaxRAMPercentage", pattern: "-XX:MaxRAMPercentage=\\d+" }
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.List;

public class GcTuningConfig {
    private static final int CHUNK_SIZE = 64 * 1024; // 64 KB stays far below G1 humongous threshold

    public static final String JVM_FLAGS = String.join(" ",
        "-XX:+UseG1GC",
        "-XX:MaxGCPauseMillis=100",
        "-XX:MaxRAMPercentage=75.0",
        "-XX:InitiatingHeapOccupancyPercent=45",
        "-Xlog:gc*:stdout:time,uptime,level,tags"
    );

    public static List<byte[]> allocateChunkedBuffer(int totalBytes) {
        List<byte[]> chunks = new ArrayList<>();
        int remaining = totalBytes;
        while (remaining > 0) {
            int size = Math.min(CHUNK_SIZE, remaining);
            chunks.add(new byte[size]);
            remaining -= size;
        }
        return chunks;
    }

    public static void main(String[] args) {
        List<byte[]> chunks = allocateChunkedBuffer(4 * 1024 * 1024);
        System.out.println("Flags: " + JVM_FLAGS);
        System.out.println("Chunks allocated: " + chunks.size());
    }
}`,
    solutionExplanation:
      "G1GC balances throughput and predictable pause goals via region-based evacuation, while MaxRAMPercentage respects cgroup memory limits so Kubernetes won't OOMKill the pod. Splitting large contiguous buffers into 64 KB chunks prevents humongous Old-Gen allocations that bypass Young Gen and cause premature Mixed GC cycles.",
    expectedOutput: "Flags: -XX:+UseG1GC -XX:MaxGCPauseMillis=100 -XX:MaxRAMPercentage=75.0 -XX:InitiatingHeapOccupancyPercent=45 -Xlog:gc*:stdout:time,uptime,level,tags\nChunks allocated: 64",
    runLocally: "javac GcTuningConfig.java && java -XX:+UseG1GC -XX:MaxGCPauseMillis=100 GcTuningConfig"
  },

  "jvm-troubleshooting": {
    title: "Capture Heap/Thread Dumps & Fix ThreadLocal Leak",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "A Tomcat worker pool leaks memory slowly over 3 days until pods crash with OutOfMemoryError—leaving zero heap dumps on disk for post-mortem. Investigation points to a ThreadLocal holding a per-request payload/formatter that is never cleared.",
    language: "java",
    starterCode: `import java.lang.management.ManagementFactory;
import java.text.SimpleDateFormat;
import java.util.Date;

public class DiagnosticsService {
    // TODO: Add diagnostic flags for automatic heap dump on OOM
    public static final String DIAG_FLAGS = "-Xmx512m";

    private static final ThreadLocal<SimpleDateFormat> FORMATTER =
        ThreadLocal.withInitial(() -> new SimpleDateFormat("yyyy-MM-dd"));

    public String formatTimestamp(Date date) {
        // BUG: Never calls remove() -> leaks inside pooled worker threads!
        return FORMATTER.get().format(date);
    }

    public String captureThreadDumpSummary() {
        // TODO: Capture all thread stacks and monitor/lock info programmatically via JMX
        return "not implemented";
    }
}`,
    tasks: [
      "Add -XX:+HeapDumpOnOutOfMemoryError, -XX:HeapDumpPath=/var/dumps/heap.hprof, and -XX:+ExitOnOutOfMemoryError to DIAG_FLAGS.",
      "Wrap FORMATTER.get().format(date) in try/finally and call FORMATTER.remove() to prevent pooled-thread ThreadLocal leaks.",
      "Implement captureThreadDumpSummary() using ManagementFactory.getThreadMXBean().dumpAllThreads(true, true) (plus check findDeadlockedThreads())."
    ],
    hints: [
      "In thread pools, threads live forever. ThreadLocalMap values hold strong references until ThreadLocal.remove() is called or the thread terminates.",
      "ThreadMXBean#dumpAllThreads(true, true) includes locked monitors and ownable synchronizers—equivalent to jstack / jcmd Thread.print."
    ],
    checks: [
      { label: "Enable automatic HeapDumpOnOutOfMemoryError", pattern: "HeapDumpOnOutOfMemoryError" },
      { label: "Clear ThreadLocal inside finally block", pattern: "finally[\\s\\S]*\\.remove\\s*\\(\\s*\\)" },
      { label: "Read ThreadMXBean via ManagementFactory", pattern: "ManagementFactory\\.getThreadMXBean\\(\\)" },
      { label: "Capture live thread dump via dumpAllThreads", pattern: "dumpAllThreads\\s*\\(" }
    ],
    solutionCode: `import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.text.SimpleDateFormat;
import java.util.Date;

public class DiagnosticsService {
    public static final String DIAG_FLAGS = String.join(" ",
        "-Xmx512m",
        "-XX:+HeapDumpOnOutOfMemoryError",
        "-XX:HeapDumpPath=/var/dumps/heap.hprof",
        "-XX:+ExitOnOutOfMemoryError",
        "-Xlog:gc*:file=/var/log/gc.log"
    );

    private static final ThreadLocal<SimpleDateFormat> FORMATTER =
        ThreadLocal.withInitial(() -> new SimpleDateFormat("yyyy-MM-dd"));

    public String formatTimestamp(Date date) {
        try {
            return FORMATTER.get().format(date);
        } finally {
            FORMATTER.remove();
        }
    }

    public String captureThreadDumpSummary() {
        ThreadMXBean mxBean = ManagementFactory.getThreadMXBean();
        ThreadInfo[] threads = mxBean.dumpAllThreads(true, true);
        long[] deadlocked = mxBean.findDeadlockedThreads();
        int deadlockedCount = deadlocked == null ? 0 : deadlocked.length;
        return "Threads=" + threads.length + ", Deadlocked=" + deadlockedCount;
    }

    public static void main(String[] args) {
        DiagnosticsService svc = new DiagnosticsService();
        System.out.println(svc.formatTimestamp(new Date(0)));
        System.out.println(svc.captureThreadDumpSummary());
    }
}`,
    solutionExplanation:
      "HeapDumpOnOutOfMemoryError preserves the exact object graph for Eclipse MAT / VisualVM analysis while ExitOnOutOfMemoryError lets Kubernetes cleanly restart a wedged JVM. Always call ThreadLocal.remove() in a finally block on pooled threads (or prefer immutable DateTimeFormatter), and use ThreadMXBean for zero-SSH thread/deadlock inspection.",
    expectedOutput: "1970-01-01\nThreads=5, Deadlocked=0",
    runLocally: "javac DiagnosticsService.java && java DiagnosticsService"
  },

  "jvm-architecture-memory": {
    title: "Remediate JEP 403 Strong Encapsulation Failure in Java 17",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "After upgrading to Java 17, a legacy serializer throws InaccessibleObjectException when calling setAccessible(true) on String's private 'value' field. Someone tried adding --illegal-access=permit, which Java 17 completely removed!",
    language: "java",
    starterCode: `import java.lang.reflect.Field;

public class LegacyStringInspector {
    // BUG 1: Removed in Java 17 (JEP 403) -> JVM refuses to start
    public static final String MIGRATION_FLAG = "--illegal-access=permit";

    public static byte[] extractBytes(String input) throws Exception {
        // BUG 2: Deep reflection into java.base internals fails under strong encapsulation
        Field valueField = String.class.getDeclaredField("value");
        valueField.setAccessible(true);
        return (byte[]) valueField.get(input);
    }

    public static void main(String[] args) throws Exception {
        System.out.println(extractBytes("Revizo").length);
    }
}`,
    tasks: [
      "Replace --illegal-access=permit with a narrowly scoped --add-opens java.base/java.lang=legacy.module note for third-party JARs that cannot be refactored immediately.",
      "Remove deep reflection on String.class.getDeclaredField(\"value\") and use the public String API with StandardCharsets.UTF_8.",
      "Make extractBytes reject null safely via Objects.requireNonNull and return a clean UTF-8 byte array."
    ],
    hints: [
      "String changed its internal representation from char[] to byte[] (Compact Strings, Java 9+). Even when opened, reflecting into JDK internals breaks across versions.",
      "Public API replacement: input.getBytes(StandardCharsets.UTF_8)."
    ],
    checks: [
      { label: "Remove deleted --illegal-access=permit flag", forbidPattern: "--illegal-access=permit" },
      { label: "Remove illegal reflection into String.value", forbidPattern: "String\\.class\\.getDeclaredField\\(\\s*\"value\"\\s*\\)" },
      { label: "Use public StandardCharsets.UTF_8 API", pattern: "StandardCharsets\\.UTF_8" },
      { label: "Document scoped --add-opens module flag", pattern: "--add-opens\\s+java\\.base/java\\.lang=" }
    ],
    solutionCode: `import java.nio.charset.StandardCharsets;
import java.util.Objects;

public class LegacyStringInspector {
    // Use narrowly scoped --add-opens ONLY for unmodifiable third-party JARs during migration
    public static final String LEGACY_LIB_FLAG =
        "--add-opens java.base/java.lang=ALL-UNNAMED";

    public static byte[] extractBytes(String input) {
        Objects.requireNonNull(input, "input must not be null");
        return input.getBytes(StandardCharsets.UTF_8);
    }

    public static void main(String[] args) {
        byte[] bytes = extractBytes("Revizo");
        System.out.println("UTF-8 bytes: " + bytes.length);
    }
}`,
    solutionExplanation:
      "JEP 403 strongly encapsulates JDK internals by default and removes --illegal-access=permit. Code you own should always migrate to supported public APIs like getBytes(StandardCharsets.UTF_8), reserving scoped --add-opens flags only as a temporary bridge for unmaintained third-party bytecode.",
    expectedOutput: "UTF-8 bytes: 6",
    runLocally: "javac LegacyStringInspector.java && java LegacyStringInspector"
  },

  "lambda-expressions": {
    title: "Refactor Anonymous Classes to Lambdas & Fix Effectively Final",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A legacy order-filter service still uses verbose anonymous inner classes and fails to compile when counting high-value orders inside a lambda because a local int variable is mutated.",
    language: "java",
    starterCode: `import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;

public class OrderLambdaRefactor {
    record Order(String id, double amount, boolean active) {}

    public static long processOrders(List<Order> orders) {
        Predicate<Order> highValue = new Predicate<Order>() {
            @Override
            public boolean test(Order o) {
                return o.active() && o.amount() >= 100.0;
            }
        };

        Comparator<Order> byAmountDesc = new Comparator<Order>() {
            @Override
            public int compare(Order a, Order b) {
                return Double.compare(b.amount(), a.amount());
            }
        };

        // BUG: Local variable referenced from a lambda must be effectively final
        int matched = 0;
        orders.stream()
            .filter(highValue)
            .sorted(byAmountDesc)
            .forEach(o -> {
                matched++;
                System.out.println(o.id() + ": $" + o.amount());
            });
        return matched;
    }
}`,
    tasks: [
      "Replace both anonymous inner classes (Predicate<Order> and Comparator<Order>) with concise lambda expressions.",
      "Eliminate the illegal mutation of local variable matched inside forEach.",
      "Compute and return the matched count cleanly via stream .count() (or AtomicInteger) while preserving descending print order."
    ],
    hints: [
      "Java lambdas capture local variable values (stack frame copies), not mutable variable boxes—which is why locals must be final or effectively final.",
      "Either filter into a List<Order>, print them, and return list.size(), or use stream.filter(...).sorted(...).peek(...).count() / AtomicInteger."
    ],
    checks: [
      { label: "Remove anonymous Comparator class", forbidPattern: "new\\s+Comparator\\s*<" },
      { label: "Remove anonymous Predicate class", forbidPattern: "new\\s+Predicate\\s*<" },
      { label: "Replace predicate with lambda expression", pattern: "Predicate<Order>\\s+\\w+\\s*=\\s*\\w+\\s*->" },
      { label: "Fix effectively-final count safely", pattern: "\\.count\\(\\)|AtomicInteger" }
    ],
    solutionCode: `import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;

public class OrderLambdaRefactor {
    record Order(String id, double amount, boolean active) {}

    public static long processOrders(List<Order> orders) {
        Predicate<Order> highValue = o -> o.active() && o.amount() >= 100.0;
        Comparator<Order> byAmountDesc = (a, b) -> Double.compare(b.amount(), a.amount());

        return orders.stream()
            .filter(highValue)
            .sorted(byAmountDesc)
            .peek(o -> System.out.println(o.id() + ": $" + o.amount()))
            .count();
    }

    public static void main(String[] args) {
        List<Order> sample = List.of(
            new Order("O1", 45.0, true),
            new Order("O2", 250.0, true),
            new Order("O3", 500.0, false),
            new Order("O4", 120.0, true)
        );
        System.out.println("Matched=" + processOrders(sample));
    }
}`,
    solutionExplanation:
      "Under the hood, javac compiles lambdas using invokedynamic (LambdaMetafactory) instead of emitting separate Foo$1.class files per anonymous inner class. Replacing mutable local counters with .count() fixes the effectively-final error cleanly and keeps the pipeline side-effect minimal.",
    expectedOutput: "O2: $250.0\nO4: $120.0\nMatched=2",
    runLocally: "javac OrderLambdaRefactor.java && java OrderLambdaRefactor"
  },

  "method-references": {
    title: "Demonstrate All 4 Java 8 Method Reference Types",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A CSV user-import pipeline repeats boilerplate forwarding lambdas (x -> fn(x)) across parsing, normalization, validation, and object creation. Refactor each stage to use the matching Java 8 method reference type.",
    language: "java",
    starterCode: `import java.util.List;

public class UserImportPipeline {
    record User(String username) {}

    static class Normalizer {
        String clean(String raw) {
            return raw.strip();
        }
    }

    public static List<User> importUsers(List<String> rawIds, List<String> names) {
        Normalizer normalizer = new Normalizer();

        // 1. Static method ref: replace s -> Integer.parseInt(s)
        List<Integer> parsed = rawIds.stream()
            .map(s -> Integer.parseInt(s))
            .toList();
        System.out.println("IDs parsed: " + parsed.size());

        return names.stream()
            // 2. Bound instance method ref: replace s -> normalizer.clean(s)
            .map(s -> normalizer.clean(s))
            // 3. Unbound instance method ref: replace s -> s.toLowerCase()
            .map(s -> s.toLowerCase())
            // 4. Constructor ref: replace s -> new User(s)
            .map(s -> new User(s))
            .toList();
    }
}`,
    tasks: [
      "Replace s -> Integer.parseInt(s) with the static method reference Integer::parseInt.",
      "Replace s -> normalizer.clean(s) with the bound instance reference normalizer::clean.",
      "Replace s -> s.toLowerCase() with String::toLowerCase (unbound) and s -> new User(s) with User::new (constructor)."
    ],
    hints: [
      "Bound instance references bind a specific object instance before :: (normalizer::clean).",
      "Unbound instance references put the class name before :: so the first lambda parameter becomes the receiver (String::toLowerCase)."
    ],
    checks: [
      { label: "Use static method reference Integer::parseInt", pattern: "Integer::parseInt" },
      { label: "Use bound instance reference normalizer::clean", pattern: "normalizer::clean" },
      { label: "Use unbound instance reference String::toLowerCase", pattern: "String::toLowerCase" },
      { label: "Use constructor reference User::new", pattern: "User::new" }
    ],
    solutionCode: `import java.util.List;

public class UserImportPipeline {
    record User(String username) {}

    static class Normalizer {
        String clean(String raw) {
            return raw.strip();
        }
    }

    public static List<User> importUsers(List<String> rawIds, List<String> names) {
        Normalizer normalizer = new Normalizer();

        List<Integer> parsed = rawIds.stream()
            .map(Integer::parseInt)
            .toList();
        System.out.println("IDs parsed: " + parsed.size());

        return names.stream()
            .map(normalizer::clean)
            .map(String::toLowerCase)
            .map(User::new)
            .toList();
    }

    public static void main(String[] args) {
        System.out.println(importUsers(List.of("101", "102"), List.of("  Alice ", "BOB  ")));
    }
}`,
    solutionExplanation:
      "All 4 Java 8 method reference forms are syntactic sugar bound by LambdaMetafactory: static (Integer::parseInt), bound instance (normalizer::clean), arbitrary-object unbound instance (String::toLowerCase), and constructor (User::new). They communicate intent directly whenever a lambda simply forwards its arguments.",
    expectedOutput: "IDs parsed: 2\n[User[username=alice], User[username=bob]]",
    runLocally: "javac UserImportPipeline.java && java UserImportPipeline"
  },

  "default-static-methods": {
    title: "Evolve Interfaces Safely & Resolve Diamond Conflict",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your payment SDK must add audited charging and currency validation to PaymentGateway without breaking existing implementations. Meanwhile, MultiRailGateway implements both StripeRail and AdyenRail—causing a diamond compile error on default feePolicy().",
    language: "java",
    starterCode: `import java.util.Set;

interface PaymentGateway {
    void charge(double amount, String currency);

    // TODO 1: Add a default audited charge method calling charge()
    // TODO 2: Add a static currency validation helper checking USD/EUR/INR
}

interface StripeRail {
    default String feePolicy() { return "Stripe 2.9% + $0.30"; }
}

interface AdyenRail {
    default String feePolicy() { return "Adyen Interchange++"; }
}

// BUG: Inherits unrelated defaults for feePolicy() -> compile error
class MultiRailGateway implements PaymentGateway, StripeRail, AdyenRail {
    @Override
    public void charge(double amount, String currency) {
        System.out.println("Charged " + amount + " " + currency);
    }
    // TODO 3: Disambiguate feePolicy by delegating to one parent interface's default method
}`,
    tasks: [
      "Add default void chargeWithAudit(double amount, String currency) to PaymentGateway calling charge(...) after logging.",
      "Add static boolean isSupportedCurrency(String currency) checking Set.of(\"USD\", \"EUR\", \"INR\").",
      "Resolve the diamond conflict in MultiRailGateway by overriding feePolicy() and delegating via StripeRail.super.feePolicy()."
    ],
    hints: [
      "Static interface methods belong strictly to the interface type (PaymentGateway.isSupportedCurrency(...)) and are not inherited by implementers.",
      "To delegate to a specific parent interface's default implementation, use InterfaceName.super.methodName()."
    ],
    checks: [
      { label: "Add default chargeWithAudit method", pattern: "default\\s+void\\s+chargeWithAudit\\s*\\(" },
      { label: "Add static isSupportedCurrency helper", pattern: "static\\s+boolean\\s+isSupportedCurrency\\s*\\(" },
      { label: "Resolve diamond via Parent.super.feePolicy()", pattern: "(StripeRail|AdyenRail)\\.super\\.feePolicy\\(\\)" },
      { label: "Annotate resolved override with @Override", pattern: "@Override[\\s\\S]*feePolicy\\(\\)" }
    ],
    solutionCode: `import java.util.Set;

interface PaymentGateway {
    Set<String> SUPPORTED = Set.of("USD", "EUR", "INR");

    void charge(double amount, String currency);

    default void chargeWithAudit(double amount, String currency) {
        if (!isSupportedCurrency(currency)) {
            throw new IllegalArgumentException("Unsupported currency: " + currency);
        }
        System.out.println("[AUDIT] Initiating " + amount + " " + currency);
        charge(amount, currency);
    }

    static boolean isSupportedCurrency(String currency) {
        return currency != null && SUPPORTED.contains(currency.toUpperCase());
    }
}

interface StripeRail {
    default String feePolicy() { return "Stripe 2.9% + $0.30"; }
}

interface AdyenRail {
    default String feePolicy() { return "Adyen Interchange++"; }
}

class MultiRailGateway implements PaymentGateway, StripeRail, AdyenRail {
    @Override
    public void charge(double amount, String currency) {
        System.out.println("Charged " + amount + " " + currency);
    }

    @Override
    public String feePolicy() {
        return StripeRail.super.feePolicy();
    }

    public static void main(String[] args) {
        MultiRailGateway gw = new MultiRailGateway();
        gw.chargeWithAudit(49.99, "usd");
        System.out.println("Policy: " + gw.feePolicy());
    }
}`,
    solutionExplanation:
      "Default methods allow library authors (like Iterable.forEach and Collection.stream) to evolve interfaces without breaking existing implementers, while static methods eliminate companion utility classes. When two interfaces contribute conflicting default methods, Java refuses to guess and forces the implementing class to disambiguate explicitly via InterfaceName.super.method().",
    expectedOutput: "[AUDIT] Initiating 49.99 usd\nCharged 49.99 usd\nPolicy: Stripe 2.9% + $0.30",
    runLocally: "javac MultiRailGateway.java && java MultiRailGateway"
  },

  "core-functional-interfaces": {
    title: "Build a Composable Fraud Pipeline with Core SAM Interfaces",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A fraud engine defines a RiskRule interface that accidentally accumulated two abstract methods (breaking lambdas) and hardcodes nested if-checks instead of composing Predicate, Function, Consumer, and Supplier.",
    language: "java",
    starterCode: `import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class FraudPipeline {
    record Tx(String id, double amount, String country) {}

    // BUG: Missing @FunctionalInterface and contains TWO abstract methods!
    interface RiskRule {
        boolean isRisky(Tx tx);
        String reason();
    }

    public static void evaluate(Tx tx, Supplier<String> fallbackAuditId, Consumer<String> alertSink) {
        if (tx.amount() > 10_000) {
            if (!"US".equals(tx.country())) {
                alertSink.accept(fallbackAuditId.get() + ": HIGH_RISK " + tx.id());
            }
        }
    }
}`,
    tasks: [
      "Annotate RiskRule with @FunctionalInterface, keep exactly one abstract method (isRisky), and turn any helper (like and/describe) into a default method.",
      "Compose highAmount and foreignCountry rules using Predicate.and(...) inside evaluate().",
      "Use Function.andThen(...) to normalize & format the alert payload lazily before passing it to Consumer alertSink, pulling the audit ID from Supplier only on risk hits."
    ],
    hints: [
      "@FunctionalInterface makes the compiler reject accidental second abstract methods, while still allowing default and static methods.",
      "Notice Supplier.get() is lazy—only invoke it inside the branch where the transaction actually fails the composed Predicate."
    ],
    checks: [
      { label: "Annotate RiskRule with @FunctionalInterface", pattern: "@FunctionalInterface\\s+interface\\s+RiskRule" },
      { label: "Compose conditions with Predicate.and()", pattern: "Predicate<Tx>[\\s\\S]*\\.and\\(" },
      { label: "Chain transforms with Function.andThen()", pattern: "\\.andThen\\(" },
      { label: "Add default combinator method on RiskRule", pattern: "default\\s+RiskRule\\s+and\\s*\\(" }
    ],
    solutionCode: `import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class FraudPipeline {
    record Tx(String id, double amount, String country) {}

    @FunctionalInterface
    interface RiskRule {
        boolean isRisky(Tx tx);

        default RiskRule and(RiskRule other) {
            return tx -> this.isRisky(tx) && other.isRisky(tx);
        }
    }

    public static void evaluate(Tx tx, Supplier<String> fallbackAuditId, Consumer<String> alertSink) {
        Predicate<Tx> highAmount = t -> t.amount() > 10_000;
        Predicate<Tx> foreign = t -> !"US".equalsIgnoreCase(t.country());
        Predicate<Tx> flagged = highAmount.and(foreign);

        Function<Tx, String> extractId = Tx::id;
        Function<String, String> formatAlert = id -> fallbackAuditId.get() + ": HIGH_RISK " + id;
        Function<Tx, String> buildMessage = extractId.andThen(formatAlert);

        if (flagged.test(tx)) {
            alertSink.accept(buildMessage.apply(tx));
        }
    }

    public static void main(String[] args) {
        Tx tx = new Tx("TX-99", 15_000, "DE");
        evaluate(tx, () -> "AUD-" + UUID.randomUUID().toString().substring(0, 8), System.out::println);
    }
}`,
    solutionExplanation:
      "Core java.util.function contracts cover the 4 fundamental shapes: Predicate (T -> boolean), Function (T -> R), Consumer (T -> void), and Supplier (() -> T). Adding @FunctionalInterface locks RiskRule to a single abstract method so callers can safely pass lambdas forever.",
    expectedOutput: "AUD-1a2b3c4d: HIGH_RISK TX-99",
    runLocally: "javac FraudPipeline.java && java FraudPipeline"
  },

  "two-arity-specializations": {
    title: "Remove Wrapper DTOs & Autoboxing with Bi-Interfaces & Operators",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A discount calculator forces callers to pack (price, taxRate) into throwaway Pair objects just to fit Function<Pair, BigDecimal>, and sums integer loyalty points through boxed BinaryOperator<Integer> in a tight loop.",
    language: "java",
    starterCode: `import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.function.BinaryOperator;

public class PricingOperators {
    record PriceTaxPair(BigDecimal price, BigDecimal taxRate) {}

    // TODO 1: Replace PriceTaxPair wrapper with a 2-arg function interface for (price, taxRate) -> finalPrice
    public static BigDecimal finalPrice(PriceTaxPair pair) {
        return pair.price().multiply(BigDecimal.ONE.add(pair.taxRate()))
            .setScale(2, RoundingMode.HALF_UP);
    }

    // TODO 2: Add a 2-arg predicate checking tier & loyalty points

    // TODO 3: Add a same-type binary operator selecting the max BigDecimal amount

    // BUG: Boxes every int to Integer in a tight loop
    public static int sumPoints(int[] points) {
        BinaryOperator<Integer> adder = Integer::sum;
        int total = 0;
        for (int p : points) {
            total = adder.apply(total, p);
        }
        return total;
    }
}`,
    tasks: [
      "Replace PriceTaxPair with a BiFunction<BigDecimal, BigDecimal, BigDecimal> computing price * (1 + taxRate) rounded to 2 decimals.",
      "Define a BiPredicate<String, Integer> checking GOLD tier with >= 1000 points and a BinaryOperator<BigDecimal> selecting the max amount.",
      "Replace boxed BinaryOperator<Integer> with primitive IntBinaryOperator to eliminate autoboxing inside sumPoints()."
    ],
    hints: [
      "BinaryOperator<T> extends BiFunction<T, T, T> when both inputs and the output share type T.",
      "Primitive specializations (IntBinaryOperator.applyAsInt) avoid allocating boxed Integer wrappers on hot paths."
    ],
    checks: [
      { label: "Use BiFunction<BigDecimal, BigDecimal, BigDecimal>", pattern: "BiFunction<\\s*BigDecimal\\s*,\\s*BigDecimal\\s*,\\s*BigDecimal\\s*>" },
      { label: "Use BiPredicate<String, Integer>", pattern: "BiPredicate<\\s*String\\s*,\\s*Integer\\s*>" },
      { label: "Use BinaryOperator<BigDecimal>", pattern: "BinaryOperator<\\s*BigDecimal\\s*>" },
      { label: "Eliminate Integer boxing via IntBinaryOperator", pattern: "IntBinaryOperator" }
    ],
    solutionCode: `import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.function.BiFunction;
import java.util.function.BiPredicate;
import java.util.function.BinaryOperator;
import java.util.function.IntBinaryOperator;

public class PricingOperators {
    public static final BiFunction<BigDecimal, BigDecimal, BigDecimal> FINAL_PRICE =
        (price, taxRate) -> price.multiply(BigDecimal.ONE.add(taxRate))
            .setScale(2, RoundingMode.HALF_UP);

    public static final BiPredicate<String, Integer> IS_ELIGIBLE =
        (tier, points) -> "GOLD".equals(tier) && points >= 1_000;

    public static final BinaryOperator<BigDecimal> MAX_PRICE =
        BinaryOperator.maxBy(BigDecimal::compareTo);

    public static int sumPoints(int[] points) {
        IntBinaryOperator adder = Integer::sum;
        int total = 0;
        for (int p : points) {
            total = adder.applyAsInt(total, p);
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println("Total: " + FINAL_PRICE.apply(new BigDecimal("100.00"), new BigDecimal("0.18")));
        System.out.println("Eligible: " + IS_ELIGIBLE.test("GOLD", 1250));
        System.out.println("Max: " + MAX_PRICE.apply(new BigDecimal("49.00"), new BigDecimal("79.50")));
        System.out.println("Points: " + sumPoints(new int[]{300, 450, 500}));
    }
}`,
    solutionExplanation:
      "Two-arity interfaces (BiFunction, BiPredicate) eliminate single-use tuple wrappers. BinaryOperator<T> specializes BiFunction<T,T,T> (and provides static helpers like maxBy/minBy), while IntBinaryOperator operates on raw int values to avoid boxing allocations.",
    expectedOutput: "Total: 118.00\nEligible: true\nMax: 79.50\nPoints: 1250",
    runLocally: "javac PricingOperators.java && java PricingOperators"
  },

  "stream-fundamentals": {
    title: "Fix Reused Stream Crash & Thread-Unsafe Parallel Mutation",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A daily billing report throws IllegalStateException: stream has already been operated upon or closed, loses random records because a parallelStream() mutates an ArrayList, and logs zero entries because a peek() pipeline lacks a terminal op.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.DoubleSummaryStatistics;
import java.util.List;
import java.util.stream.Stream;

public class StreamLifecycleBug {
    record Invoice(String id, double total) {}

    public static DoubleSummaryStatistics analyze(List<Invoice> invoices) {
        // BUG 1: Single Stream cannot be consumed twice
        Stream<Invoice> s = invoices.stream().filter(i -> i.total() > 0);
        long count = s.count();
        DoubleSummaryStatistics stats = s.mapToDouble(Invoice::total).summaryStatistics();

        // BUG 2: Shared mutable ArrayList mutated from parallelStream -> race condition!
        List<String> ids = new ArrayList<>();
        invoices.parallelStream().forEach(i -> ids.add(i.id()));

        // BUG 3: No terminal operation -> peek() never executes!
        invoices.stream().peek(i -> System.out.println("Seen " + i.id()));

        System.out.println("Count=" + count + " IDs=" + ids.size());
        return stats;
    }
}`,
    tasks: [
      "Wrap the reusable base stream definition in Supplier<Stream<Invoice>> so each terminal op opens a fresh pipeline.",
      "Replace parallelStream().forEach(ids::add) with a safe collector (.map(Invoice::id).toList() or .collect(Collectors.toList())).",
      "Attach a terminal operation so the lazy inspection runs, and compute stats with mapToDouble(Invoice::total).summaryStatistics()."
    ],
    hints: [
      "Streams are single-use pipelines—once a terminal op finishes, the Stream is closed forever.",
      "Never mutate external non-thread-safe collections inside stream forEach; prefer stateless .collect(...) or .toList()."
    ],
    checks: [
      { label: "Remove unsafe parallelStream().add() mutation", forbidPattern: "\\.parallelStream\\(\\)\\.[\\s\\S]*\\.add\\(" },
      { label: "Recreate pipelines via Supplier<Stream<Invoice>>", pattern: "Supplier<Stream<" },
      { label: "Use safe terminal collect() or toList()", pattern: "\\.collect\\(|\\.toList\\(\\)" },
      { label: "Compute stats from fresh supplier stream", pattern: "validInvoices\\.get\\(\\)[\\s\\S]*\\.summaryStatistics\\(\\)" }
    ],
    solutionCode: `import java.util.DoubleSummaryStatistics;
import java.util.List;
import java.util.function.Supplier;
import java.util.stream.Stream;

public class StreamLifecycleBug {
    record Invoice(String id, double total) {}

    public static DoubleSummaryStatistics analyze(List<Invoice> invoices) {
        Supplier<Stream<Invoice>> validInvoices = () ->
            invoices.stream().filter(i -> i.total() > 0);

        long count = validInvoices.get().count();
        DoubleSummaryStatistics stats = validInvoices.get()
            .mapToDouble(Invoice::total)
            .summaryStatistics();

        List<String> ids = validInvoices.get()
            .parallel()
            .map(Invoice::id)
            .toList();

        System.out.println("Count=" + count + " IDs=" + ids.size());
        return stats;
    }

    public static void main(String[] args) {
        List<Invoice> data = List.of(
            new Invoice("INV-1", 120.0),
            new Invoice("INV-2", -5.0),
            new Invoice("INV-3", 80.0)
        );
        DoubleSummaryStatistics stats = analyze(data);
        System.out.println("Sum=" + stats.getSum() + " Avg=" + stats.getAverage());
    }
}`,
    solutionExplanation:
      "A Stream is a lazy, one-shot data pipeline—intermediate operations (filter, peek, map) do nothing until a terminal operation triggers evaluation and consumes the stream. Supplier<Stream<T>> lets you safely reopen the pipeline, while .toList() handles thread-local reduction safely even when parallelized.",
    expectedOutput: "Count=2 IDs=2\nSum=200.0 Avg=100.0",
    runLocally: "javac StreamLifecycleBug.java && java StreamLifecycleBug"
  },

  "stream-intermediate-ops": {
    title: "Flatten, Deduplicate, Sort & Paginate Nested Order SKUs",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "An e-commerce search endpoint needs a single Stream pipeline over List<Order> (each holding List<LineItem>) to exclude cancelled items, flatten into a unique SKU feed, sort descending by price, and return a specific page.",
    language: "java",
    starterCode: `import java.util.Comparator;
import java.util.List;

public class OrderCatalogQuery {
    record LineItem(String sku, double price, boolean cancelled) {}
    record Order(String id, List<LineItem> items) {}

    public static List<String> topSkusPage(List<Order> orders, int page, int size) {
        // TODO:
        // 1. Flatten orders -> LineItem stream using flatMap
        // 2. Keep only non-cancelled items
        // 3. Sort descending by price (then sku ascending for determinism)
        // 4. Map to sku and deduplicate with distinct()
        // 5. Paginate with skip((long) page * size) and limit(size)
        return List.of();
    }
}`,
    tasks: [
      "Flatten nested order items with .flatMap(order -> order.items().stream()) and filter out cancelled items.",
      "Sort descending by price with a deterministic SKU tie-breaker, map to SKU, and deduplicate with .distinct().",
      "Apply zero-based pagination using .skip((long) page * size).limit(size) and return an immutable list."
    ],
    hints: [
      "map() would yield Stream<List<LineItem>>; flatMap() merges all inner streams into a single Stream<LineItem>.",
      "Watch ordering: sort before distinct() if you want the highest-priced occurrence's rank preserved, then apply skip/limit at the very end."
    ],
    checks: [
      { label: "Flatten nested items with flatMap()", pattern: "\\.flatMap\\(" },
      { label: "Deduplicate SKUs with distinct()", pattern: "\\.distinct\\(\\)" },
      { label: "Sort descending with sorted(Comparator...)", pattern: "\\.sorted\\(" },
      { label: "Paginate using skip() followed by limit()", pattern: "\\.skip\\([\\s\\S]*\\.limit\\(" }
    ],
    solutionCode: `import java.util.Comparator;
import java.util.List;

public class OrderCatalogQuery {
    record LineItem(String sku, double price, boolean cancelled) {}
    record Order(String id, List<LineItem> items) {}

    public static List<String> topSkusPage(List<Order> orders, int page, int size) {
        return orders.stream()
            .flatMap(order -> order.items().stream())
            .filter(item -> !item.cancelled())
            .sorted(Comparator.comparingDouble(LineItem::price)
                .reversed()
                .thenComparing(LineItem::sku))
            .map(LineItem::sku)
            .distinct()
            .skip((long) page * size)
            .limit(size)
            .toList();
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
            new Order("O1", List.of(new LineItem("SKU-B", 50, false), new LineItem("SKU-X", 999, true))),
            new Order("O2", List.of(new LineItem("SKU-A", 120, false), new LineItem("SKU-B", 50, false), new LineItem("SKU-C", 80, false)))
        );
        System.out.println(topSkusPage(orders, 0, 2));
    }
}`,
    solutionExplanation:
      "flatMap collapses the 1-to-N relationship between orders and line items into one lazy stream. Combining a deterministic Comparator tie-breaker before distinct() guarantees stable pagination across skip/limit slices.",
    expectedOutput: "[SKU-A, SKU-C]",
    runLocally: "javac OrderCatalogQuery.java && java OrderCatalogQuery"
  },

  "stream-terminal-ops": {
    title: "Fix Parallel reduce() Identity Bug & Safe Short-Circuiting",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A ledger totalizer breaks when switched to parallel(): passing 100 as the initial balance seed to reduce(100, Integer::sum) adds 100 once per CPU thread chunk! It also scans the entire list even after finding the first alert.",
    language: "java",
    starterCode: `import java.util.List;
import java.util.Optional;

public class LedgerReduction {
    public static int totalWithBaseFee(List<Integer> amounts, int baseFee) {
        // BUG: 100 is NOT an identity element for addition! Parallel chunks add it multiple times!
        return amounts.parallelStream().reduce(100, Integer::sum);
    }

    public static int totalCharCount(List<String> tags) {
        // TODO: Use 3-arg reduce(identity, accumulator, combiner)
        return 0;
    }

    public static Optional<Integer> firstHighAmount(List<Integer> amounts, int threshold) {
        // TODO: Use short-circuiting findFirst()
        return Optional.empty();
    }

    public static boolean hasNegative(List<Integer> amounts) {
        // TODO: Use short-circuiting anyMatch()
        return false;
    }
}`,
    tasks: [
      "Fix totalWithBaseFee by passing the true additive identity (0) into reduce() and adding baseFee once outside the reduction.",
      "Implement totalCharCount using the 3-argument reduce(0, (acc, s) -> acc + s.length(), Integer::sum) safe for parallel streams.",
      "Implement firstHighAmount with filter + findFirst() and hasNegative with anyMatch() so execution short-circuits immediately."
    ],
    hints: [
      "An identity element e must satisfy op(e, x) == x for every x (0 for sum, 1 for product, \"\" for string concat).",
      "In the 3-arg reduce, the combiner merges partial results produced on separate fork-join worker threads."
    ],
    checks: [
      { label: "Stop passing non-identity 100 to reduce()", forbidPattern: "reduce\\(\\s*100\\s*," },
      { label: "Use true identity 0 in reduce()", pattern: "reduce\\(\\s*0\\s*," },
      { label: "Use short-circuiting findFirst()", pattern: "\\.findFirst\\(\\)" },
      { label: "Use short-circuiting anyMatch()", pattern: "\\.anyMatch\\(" }
    ],
    solutionCode: `import java.util.List;
import java.util.Optional;

public class LedgerReduction {
    public static int totalWithBaseFee(List<Integer> amounts, int baseFee) {
        int sum = amounts.parallelStream().reduce(0, Integer::sum);
        return baseFee + sum;
    }

    public static int totalCharCount(List<String> tags) {
        return tags.parallelStream()
            .reduce(0, (acc, tag) -> acc + tag.length(), Integer::sum);
    }

    public static Optional<Integer> firstHighAmount(List<Integer> amounts, int threshold) {
        return amounts.stream()
            .filter(a -> a > threshold)
            .findFirst();
    }

    public static boolean hasNegative(List<Integer> amounts) {
        return amounts.stream().anyMatch(a -> a < 0);
    }

    public static void main(String[] args) {
        List<Integer> amounts = List.of(10, 20, 30, 40, 50);
        System.out.println("Total: " + totalWithBaseFee(amounts, 100));
        System.out.println("Chars: " + totalCharCount(List.of("java", "streams", "jvm")));
        System.out.println("First>25: " + firstHighAmount(amounts, 25).orElse(-1));
        System.out.println("AnyNeg: " + hasNegative(amounts));
    }
}`,
    solutionExplanation:
      "Stream.reduce requires an associative operator and a true identity element; otherwise ForkJoinPool splits amplify the seed across every thread partition. Applying baseFee once after reducing with identity 0 guarantees identical sequential and parallel results. findFirst() and anyMatch() short-circuit as soon as the predicate settles.",
    expectedOutput: "Total: 250\nChars: 14\nFirst>25: 30\nAnyNeg: false",
    runLocally: "javac LedgerReduction.java && java LedgerReduction"
  },

  "stream-coding-problems": {
    title: "Top 3 Live-Coding Stream Interview Problems",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "Solve the 3 most frequently asked Java 8 Stream live-coding questions cleanly in one file: (1) first non-repeating character preserving order, (2) second-highest distinct salary, and (3) highest-paid employee per department.",
    language: "java",
    starterCode: `import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

public class StreamInterviewSuite {
    record Employee(String name, String dept, int salary) {}

    public static Optional<Character> firstNonRepeatingChar(String input) {
        // TODO 1: Count char occurrences while preserving encounter order, return first with count == 1
        return Optional.empty();
    }

    public static Optional<Integer> secondHighestSalary(List<Employee> employees) {
        // TODO 2: Distinct salaries, sort descending, skip top value, return first
        return Optional.empty();
    }

    public static Map<String, Optional<Employee>> highestPaidByDept(List<Employee> employees) {
        // TODO 3: Group employees by department keeping the highest earner per group
        return Map.of();
    }
}`,
    tasks: [
      "Implement firstNonRepeatingChar using input.chars() + Collectors.groupingBy(..., LinkedHashMap::new, Collectors.counting()).",
      "Implement secondHighestSalary deduplicating salaries before sorting descending and skipping the top value.",
      "Implement highestPaidByDept using Collectors.groupingBy with downstream Collectors.maxBy."
    ],
    hints: [
      "Standard HashMap loses character order—passing LinkedHashMap::new as the mapFactory to groupingBy is the key interview catch.",
      "Without .distinct() before .skip(1), two employees tied for the highest salary will mistakenly return the highest salary again."
    ],
    checks: [
      { label: "Preserve character order with LinkedHashMap::new", pattern: "LinkedHashMap::new" },
      { label: "Count frequencies with Collectors.counting()", pattern: "Collectors\\.counting\\(\\)" },
      { label: "Find 2nd distinct max via distinct().sorted().skip(1)", pattern: "\\.distinct\\(\\)[\\s\\S]*\\.sorted\\([\\s\\S]*\\.skip\\(\\s*1\\s*\\)" },
      { label: "Group per department with groupingBy()", pattern: "groupingBy\\(" }
    ],
    solutionCode: `import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

public class StreamInterviewSuite {
    record Employee(String name, String dept, int salary) {}

    public static Optional<Character> firstNonRepeatingChar(String input) {
        return input.chars()
            .mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(
                Function.identity(),
                LinkedHashMap::new,
                Collectors.counting()
            ))
            .entrySet().stream()
            .filter(e -> e.getValue() == 1L)
            .map(Map.Entry::getKey)
            .findFirst();
    }

    public static Optional<Integer> secondHighestSalary(List<Employee> employees) {
        return employees.stream()
            .map(Employee::salary)
            .distinct()
            .sorted(Comparator.reverseOrder())
            .skip(1)
            .findFirst();
    }

    public static Map<String, Optional<Employee>> highestPaidByDept(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.groupingBy(
                Employee::dept,
                Collectors.maxBy(Comparator.comparingInt(Employee::salary))
            ));
    }

    public static void main(String[] args) {
        List<Employee> staff = List.of(
            new Employee("Asha", "ENG", 180),
            new Employee("Ben", "ENG", 180),
            new Employee("Carlos", "OPS", 140)
        );
        System.out.println("First unique: " + firstNonRepeatingChar("swiss").orElse(null));
        System.out.println("2nd salary: " + secondHighestSalary(staff).orElse(-1));
        System.out.println("Top/dept: " + highestPaidByDept(staff));
    }
}`,
    solutionExplanation:
      "Using LinkedHashMap::new in groupingBy ensures encounter order is preserved in O(n) when scanning for count == 1. Applying distinct() prior to reverse sorting and skip(1) avoids returning duplicate max salaries, and maxBy integrates neatly as a downstream collector.",
    expectedOutput: "First unique: w\n2nd salary: 140\nTop/dept: {OPS=Optional[Employee[name=Carlos, dept=OPS, salary=140]], ENG=Optional[Employee[name=Asha, dept=ENG, salary=180]]}",
    runLocally: "javac StreamInterviewSuite.java && java StreamInterviewSuite"
  },

  "collectors-basics": {
    title: "Fix Duplicate Key Crash in toMap() & O(n²) String reduce()",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A summary job crashes in production with IllegalStateException: Duplicate key when two orders share the same SKU, allocates O(n²) strings via reduce(\"\", (a, b) -> a + b), and exposes a mutable list to callers.",
    language: "java",
    starterCode: `import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class OrderCollectors {
    record OrderLine(String sku, int qty) {}

    public static Map<String, Integer> qtyBySku(List<OrderLine> lines) {
        // BUG 1: Throws IllegalStateException on duplicate SKU!
        return lines.stream().collect(Collectors.toMap(OrderLine::sku, OrderLine::qty));
    }

    public static String joinSkusCsv(List<OrderLine> lines) {
        // BUG 2: Immutable string concatenation inside reduce() is O(n^2)
        return lines.stream()
            .map(OrderLine::sku)
            .reduce("", (a, b) -> a + "," + b);
    }

    public static List<String> snapshotSkus(List<OrderLine> lines) {
        // TODO 3: Collect into an unmodifiable list
        return lines.stream().map(OrderLine::sku).collect(Collectors.toList());
    }
}`,
    tasks: [
      "Supply a merge function (Integer::sum) as the 3rd argument to Collectors.toMap(...) so duplicate SKUs sum cleanly.",
      "Replace the O(n²) string reduce concatenation with Collectors.joining(\", \").",
      "Collect snapshotSkus using Collectors.toUnmodifiableList() so callers cannot mutate the returned snapshot."
    ],
    hints: [
      "Collectors.toMap has a 3-arg overload: toMap(keyMapper, valueMapper, mergeFunction).",
      "Collectors.joining wraps a mutable StringBuilder/StringJoiner inside a mutable reduction, running in O(n)."
    ],
    checks: [
      { label: "Remove O(n^2) String concatenation reduce", forbidPattern: "\\.reduce\\(\\s*\"\"\\s*,\\s*\\(a,\\s*b\\)\\s*->\\s*a\\s*\\+\\s*b" },
      { label: "Add merge function to Collectors.toMap()", pattern: "Collectors\\.toMap\\([^;]+,[^;]+,\\s*Integer::sum" },
      { label: "Join CSV using Collectors.joining()", pattern: "Collectors\\.joining\\(" },
      { label: "Return immutable list via Collectors.toUnmodifiableList()", pattern: "Collectors\\.toUnmodifiableList\\(\\)" }
    ],
    solutionCode: `import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class OrderCollectors {
    record OrderLine(String sku, int qty) {}

    public static Map<String, Integer> qtyBySku(List<OrderLine> lines) {
        return lines.stream()
            .collect(Collectors.toMap(OrderLine::sku, OrderLine::qty, Integer::sum));
    }

    public static String joinSkusCsv(List<OrderLine> lines) {
        return lines.stream()
            .map(OrderLine::sku)
            .collect(Collectors.joining(", "));
    }

    public static List<String> snapshotSkus(List<OrderLine> lines) {
        return lines.stream()
            .map(OrderLine::sku)
            .collect(Collectors.toUnmodifiableList());
    }

    public static void main(String[] args) {
        List<OrderLine> lines = List.of(
            new OrderLine("SKU-1", 2),
            new OrderLine("SKU-2", 5),
            new OrderLine("SKU-1", 3)
        );
        System.out.println("Totals: " + qtyBySku(lines));
        System.out.println("CSV: " + joinSkusCsv(lines));
        System.out.println("Snapshot: " + snapshotSkus(lines));
    }
}`,
    solutionExplanation:
      "reduce() folds immutable values repeatedly, whereas collect() performs mutable reduction into StringJoiner/HashMap containers in linear O(n) time. Passing Integer::sum resolves duplicate SKU collisions cleanly, and toUnmodifiableList() prevents downstream mutation bugs (and forbids nulls).",
    expectedOutput: "Totals: {SKU-1=5, SKU-2=5}\nCSV: SKU-1, SKU-2, SKU-1\nSnapshot: [SKU-1, SKU-2, SKU-1]",
    runLocally: "javac OrderCollectors.java && java OrderCollectors"
  },

  "collectors-advanced": {
    title: "Single-Pass Analytics with groupingBy, partitioningBy & teeing",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "An SRE dashboard iterates over ticket records four separate times. Consolidate into clean advanced Collector pipelines: nested grouping, SLA breach partitioning, downstream mapping, and single-pass min/max using Java 12+ Collectors.teeing.",
    language: "java",
    starterCode: `import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class TicketAnalytics {
    record Ticket(String team, String severity, long latencyMs, boolean breached) {}
    record LatencyRange(long minMs, long maxMs) {}

    public static Map<String, Map<String, Long>> countsByTeamAndSeverity(List<Ticket> tickets) {
        // TODO 1: Nested groupingBy -> counting
        return Map.of();
    }

    public static Map<Boolean, List<String>> idsBySlaStatus(List<Ticket> tickets) {
        // TODO 2: Split tickets by SLA breach status mapping each group to team names
        return Map.of();
    }

    public static LatencyRange latencyBounds(List<Ticket> tickets) {
        // TODO 3: Compute min and max latency in a single traversal
        return new LatencyRange(0, 0);
    }
}`,
    tasks: [
      "Implement countsByTeamAndSeverity using nested Collectors.groupingBy with Collectors.counting().",
      "Implement idsBySlaStatus combining Collectors.partitioningBy with downstream Collectors.mapping.",
      "Implement latencyBounds using Collectors.teeing to compute both min and max latency in a single traversal."
    ],
    hints: [
      "partitioningBy always returns a Map<Boolean, ...> containing both true and false keys—even if one bucket is empty.",
      "Collectors.teeing(downstream1, downstream2, (r1, r2) -> ...) feeds each element to both collectors in one pass."
    ],
    checks: [
      { label: "Use nested Collectors.groupingBy()", pattern: "groupingBy\\([\\s\\S]*groupingBy\\(" },
      { label: "Partition SLA breaches via partitioningBy()", pattern: "partitioningBy\\(" },
      { label: "Extract field via downstream Collectors.mapping()", pattern: "Collectors\\.mapping\\(" },
      { label: "Compute min & max in one pass with Collectors.teeing()", pattern: "Collectors\\.teeing\\(" }
    ],
    solutionCode: `import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class TicketAnalytics {
    record Ticket(String team, String severity, long latencyMs, boolean breached) {}
    record LatencyRange(long minMs, long maxMs) {}

    public static Map<String, Map<String, Long>> countsByTeamAndSeverity(List<Ticket> tickets) {
        return tickets.stream().collect(
            Collectors.groupingBy(
                Ticket::team,
                Collectors.groupingBy(Ticket::severity, Collectors.counting())
            )
        );
    }

    public static Map<Boolean, List<String>> idsBySlaStatus(List<Ticket> tickets) {
        return tickets.stream().collect(
            Collectors.partitioningBy(
                Ticket::breached,
                Collectors.mapping(Ticket::team, Collectors.toList())
            )
        );
    }

    public static LatencyRange latencyBounds(List<Ticket> tickets) {
        return tickets.stream().collect(
            Collectors.teeing(
                Collectors.minBy(Comparator.comparingLong(Ticket::latencyMs)),
                Collectors.maxBy(Comparator.comparingLong(Ticket::latencyMs)),
                (min, max) -> new LatencyRange(
                    min.map(Ticket::latencyMs).orElse(0L),
                    max.map(Ticket::latencyMs).orElse(0L)
                )
            )
        );
    }

    public static void main(String[] args) {
        List<Ticket> tickets = List.of(
            new Ticket("PAY", "P1", 850, true),
            new Ticket("PAY", "P2", 120, false),
            new Ticket("AUTH", "P1", 40, false)
        );
        System.out.println("Nested: " + countsByTeamAndSeverity(tickets));
        System.out.println("Partition: " + idsBySlaStatus(tickets));
        System.out.println("Range: " + latencyBounds(tickets));
    }
}`,
    solutionExplanation:
      "Composing downstream collectors lets Java aggregate complex hierarchies in a single stream pass. partitioningBy guarantees both boolean keys exist, mapping avoids intermediate map() allocations before grouping, and teeing eliminates scanning the stream twice to derive min and max.",
    expectedOutput: "Nested: {PAY={P1=1, P2=1}, AUTH={P1=1}}\nPartition: {false=[PAY, AUTH], true=[PAY]}\nRange: LatencyRange[minMs=40, maxMs=850]",
    runLocally: "javac TicketAnalytics.java && java TicketAnalytics"
  },

  "optional-class": {
    title: "Eliminate NoSuchElementException & Eager orElse() DB Hits",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your user-profile lookup hammers the database on every cache HIT because orElse(loadFromDb(id)) evaluates eagerly! It also throws NoSuchElementException on bare .get() calls and produces nested Optional<Optional<String>> values.",
    language: "java",
    starterCode: `import java.util.Map;
import java.util.Optional;

public class ProfileLookup {
    record UserProfile(String id, Optional<String> nickname) {}

    private static final Map<String, UserProfile> CACHE = Map.of(
        "u1", new UserProfile("u1", Optional.of("Aria"))
    );

    public static UserProfile loadFromDb(String id) {
        System.out.println("DB HIT for " + id);
        return new UserProfile(id, Optional.empty());
    }

    public static UserProfile findProfile(String id) {
        // BUG 1: orElse(...) ALWAYS calls loadFromDb(id), even on cache hit!
        return Optional.ofNullable(CACHE.get(id)).orElse(loadFromDb(id));
    }

    public static String displayNickname(String id) {
        Optional<UserProfile> profile = Optional.ofNullable(CACHE.get(id));
        // BUG 2: Calling .get() without checking crashes on missing users
        return profile.get().nickname().orElse("Guest");
    }
}`,
    tasks: [
      "Replace eager .orElse(loadFromDb(id)) with lazy .orElseGet(() -> loadFromDb(id)) so DB hits happen only on cache misses.",
      "Remove every bare .get() call and flatten Optional<UserProfile> -> Optional<String> using .flatMap(UserProfile::nickname).",
      "Return Optional.orElse(\"Guest\") cleanly for absent users or absent nicknames."
    ],
    hints: [
      "orElse(T) takes a value evaluated BEFORE the method is invoked; orElseGet(Supplier<T>) only invokes the lambda when Optional is empty.",
      "Use flatMap whenever the mapper function itself returns an Optional<U>, avoiding Optional<Optional<U>>."
    ],
    checks: [
      { label: "Remove unsafe bare .get() calls", forbidPattern: "\\.get\\(\\)" },
      { label: "Remove eager .orElse(loadFromDb(...)) DB call", forbidPattern: "\\.orElse\\(\\s*loadFromDb\\(" },
      { label: "Use lazy .orElseGet() fallback", pattern: "\\.orElseGet\\(" },
      { label: "Flatten nested Optional via .flatMap()", pattern: "\\.flatMap\\(" }
    ],
    solutionCode: `import java.util.Map;
import java.util.Optional;

public class ProfileLookup {
    record UserProfile(String id, Optional<String> nickname) {}

    private static final Map<String, UserProfile> CACHE = Map.of(
        "u1", new UserProfile("u1", Optional.of("Aria"))
    );

    public static UserProfile loadFromDb(String id) {
        System.out.println("DB HIT for " + id);
        return new UserProfile(id, Optional.empty());
    }

    public static UserProfile findProfile(String id) {
        return Optional.ofNullable(CACHE.get(id))
            .orElseGet(() -> loadFromDb(id));
    }

    public static String displayNickname(String id) {
        return Optional.ofNullable(CACHE.get(id))
            .flatMap(UserProfile::nickname)
            .orElse("Guest");
    }

    public static void main(String[] args) {
        System.out.println("Cached: " + findProfile("u1").id());
        System.out.println("Nick u1: " + displayNickname("u1"));
        System.out.println("Nick u2: " + displayNickname("u2"));
    }
}`,
    solutionExplanation:
      "Switching from orElse to orElseGet removes wasted database queries on every cache hit because the Supplier only fires when the Optional is empty. Chaining flatMap(UserProfile::nickname) collapses Optional<Optional<String>> cleanly without ever calling unsafe .get().",
    expectedOutput: "Cached: u1\nNick u1: Aria\nNick u2: Guest",
    runLocally: "javac ProfileLookup.java && java ProfileLookup"
  },

  "date-time-api": {
    title: "Migrate Corrupt SimpleDateFormat & Date Math to java.time",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Billing invoices occasionally jump years backward under concurrent traffic due to a shared static SimpleDateFormat, and adding 24 * 60 * 60 * 1000 ms to java.util.Date lands on 23:00 or 01:00 across DST boundaries.",
    language: "java",
    starterCode: `import java.text.SimpleDateFormat;
import java.util.Date;

public class BillingSchedule {
    // BUG 1: SimpleDateFormat is NOT thread-safe!
    private static final SimpleDateFormat FMT = new SimpleDateFormat("yyyy-MM-dd HH:mm");

    public static String nextDayLabel(long epochMillis) {
        // BUG 2: Raw millisecond math ignores DST spring-forward/fall-back
        Date next = new Date(epochMillis + 24L * 60 * 60 * 1000);
        return FMT.format(next);
    }

    public static long elapsedMinutes(Date start, Date end) {
        return (end.getTime() - start.getTime()) / 60_000L;
    }
}`,
    tasks: [
      "Replace static SimpleDateFormat with immutable, thread-safe DateTimeFormatter.",
      "Replace java.util.Date millisecond arithmetic with ZonedDateTime.ofInstant(..., ZoneId.of(\"America/New_York\")).plus(Period.ofDays(1)).",
      "Implement elapsedMinutes(Instant start, Instant end) using Duration.between(start, end).toMinutes()."
    ],
    hints: [
      "Period.ofDays(1) preserves wall-clock time across DST transitions (e.g., 09:00 stays 09:00), whereas Duration.ofHours(24) adds exactly 86,400 seconds.",
      "All java.time core types (Instant, ZonedDateTime, DateTimeFormatter, Duration, Period) are immutable and thread-safe."
    ],
    checks: [
      { label: "Eliminate thread-unsafe SimpleDateFormat", forbidPattern: "SimpleDateFormat" },
      { label: "Eliminate legacy new Date()", forbidPattern: "new\\s+Date\\(" },
      { label: "Format with immutable DateTimeFormatter", pattern: "DateTimeFormatter" },
      { label: "Use ZonedDateTime + ZoneId.of() & Duration/Period", pattern: "ZoneId\\.of\\([\\s\\S]*(Duration|Period)" }
    ],
    solutionCode: `import java.time.Duration;
import java.time.Instant;
import java.time.Period;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

public class BillingSchedule {
    private static final ZoneId NY_ZONE = ZoneId.of("America/New_York");
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm z");

    public static String nextDayLabel(Instant instant) {
        ZonedDateTime next = ZonedDateTime.ofInstant(instant, NY_ZONE)
            .plus(Period.ofDays(1));
        return next.format(FMT);
    }

    public static long elapsedMinutes(Instant start, Instant end) {
        return Duration.between(start, end).toMinutes();
    }

    public static void main(String[] args) {
        Instant beforeDst = Instant.parse("2026-03-07T14:00:00Z"); // 09:00 EST
        System.out.println("Next day: " + nextDayLabel(beforeDst));
        System.out.println("Minutes: " + elapsedMinutes(beforeDst, beforeDst.plusSeconds(5400)));
    }
}`,
    solutionExplanation:
      "SimpleDateFormat stores mutable Calendar state internally, corrupting outputs under concurrent access. java.time fixes both thread safety and clarity: Instant captures UTC machine time, ZonedDateTime + Period respects DST wall-clock rules, and Duration models exact elapsed seconds/nanoseconds.",
    expectedOutput: "Next day: 2026-03-08 09:00 EDT\nMinutes: 90",
    runLocally: "javac BillingSchedule.java && java BillingSchedule"
  },

  "java8-jvm-utilities": {
    title: "Modernize Maps, Strings & Null-Safe Comparators",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A reporting helper contains nested null checks for grouping lists into a Map, manual counter increments, a StringBuilder delimiter loop, and a Comparator that throws NullPointerException whenever lastName is null.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Java8Utilities {
    record User(String name, String city) {}

    public static void addUser(Map<String, List<User>> byCity, User u) {
        // TODO 1: Replace manual null-check bucket initialization with Java 8 Map default method
        List<User> list = byCity.get(u.city());
        if (list == null) {
            list = new ArrayList<>();
            byCity.put(u.city(), list);
        }
        list.add(u);
    }

    public static void incrementCount(Map<String, Integer> counts, String key) {
        // TODO 2: Replace manual counter get/put with Java 8 atomic-style Map update method
        Integer prev = counts.get(key);
        counts.put(key, prev == null ? 1 : prev + 1);
    }

    public static String formatTags(List<String> tags) {
        // TODO 3: Format tags as "[tag1, tag2]" using a dedicated Java 8 joining utility
        return tags.toString();
    }

    public static Comparator<User> safeUserComparator() {
        // BUG: NPE if city is null! Wrap comparison to push nulls to the end safely
        return Comparator.comparing(User::city).thenComparing(User::name);
    }
}`,
    tasks: [
      "Replace the manual null-check map insert with computeIfAbsent.",
      "Replace the counter get/put boilerplate with merge(key, 1, Integer::sum).",
      "Format tags with StringJoiner(\", \", \"[\", \"]\") (or String.join) and guard Comparator.comparing(User::city, Comparator.nullsLast(...)) with thenComparing."
    ],
    hints: [
      "StringJoiner accepts (delimiter, prefix, suffix) and skips trailing delimiters automatically.",
      "Comparator.nullsLast(String::compareTo) keeps null-city users safely sorted at the tail instead of crashing."
    ],
    checks: [
      { label: "Use Map.computeIfAbsent()", pattern: "\\.computeIfAbsent\\(" },
      { label: "Use Map.merge() for atomic-style counting", pattern: "\\.merge\\(" },
      { label: "Use StringJoiner or String.join()", pattern: "StringJoiner|String\\.join\\(" },
      { label: "Guard comparator with nullsLast() / nullsFirst()", pattern: "nulls(Last|First)\\(" }
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.StringJoiner;

public class Java8Utilities {
    record User(String name, String city) {}

    public static void addUser(Map<String, List<User>> byCity, User u) {
        byCity.computeIfAbsent(u.city(), k -> new ArrayList<>()).add(u);
    }

    public static void incrementCount(Map<String, Integer> counts, String key) {
        counts.merge(key, 1, Integer::sum);
    }

    public static String formatTags(List<String> tags) {
        StringJoiner joiner = new StringJoiner(", ", "[", "]");
        tags.forEach(joiner::add);
        return joiner.toString();
    }

    public static Comparator<User> safeUserComparator() {
        return Comparator.comparing(User::city, Comparator.nullsLast(String::compareTo))
            .thenComparing(User::name, Comparator.nullsLast(String::compareTo));
    }

    public static void main(String[] args) {
        Map<String, List<User>> byCity = new HashMap<>();
        addUser(byCity, new User("Dev", "Pune"));
        Map<String, Integer> counts = new HashMap<>();
        incrementCount(counts, "Pune");
        incrementCount(counts, "Pune");
        List<User> users = new ArrayList<>(List.of(new User("Zoe", null), new User("Ana", "Austin")));
        users.sort(safeUserComparator());
        System.out.println(formatTags(List.of("java", "stream")) + " counts=" + counts + " sorted=" + users);
    }
}`,
    solutionExplanation:
      "Java 8's Map default methods eliminate double hash lookups and boilerplate null branches (and become atomic on ConcurrentHashMap). StringJoiner handles prefix/suffix delimiters cleanly, and Comparator.nullsLast prevents NPEs during multi-field sorts.",
    expectedOutput: "[java, stream] counts={Pune=2} sorted=[User[name=Ana, city=Austin], User[name=Zoe, city=null]]",
    runLocally: "javac Java8Utilities.java && java Java8Utilities"
  },

  "local-variable-inference": {
    title: "Fix Unsafe var Declarations & Diamond Inference Trap",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A junior PR blindly sprinkled Java 10 var everywhere—introducing a compile error (`var empty = null;`) and a subtle bug where `var names = new ArrayList<>();` silently infers `ArrayList<Object>` instead of `ArrayList<String>`!",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class VarTypeSafety {
    public static void process(Map<String, List<String>> groups) {
        // BUG 1: Cannot infer type from null literal
        var empty = null;

        // BUG 2: Diamond + var infers ArrayList<Object>, losing String type safety!
        var names = new ArrayList<>();
        names.add("Alice");

        // Verbose loop declaration ideal for var:
        for (Map.Entry<String, List<String>> entry : groups.entrySet()) {
            System.out.println(entry.getKey() + " -> " + entry.getValue() + " / " + empty);
        }
    }
}`,
    tasks: [
      "Replace `var empty = null;` with an explicit type (`String empty = \"N/A\";` or `Optional<String> empty = Optional.empty();`).",
      "Fix the diamond inference trap by specifying the element type: `var names = new ArrayList<String>();`.",
      "Use `var entry` cleanly in the Map.Entry enhanced-for loop (remember var is still statically typed at compile time!)."
    ],
    hints: [
      "Never pair var with the empty diamond operator <>—the compiler has zero target type and falls back to Object.",
      "var is allowed only for initialized local variables (and lambda parameters since Java 11), never fields, return types, or uninitialized locals."
    ],
    checks: [
      { label: "Remove invalid var = null", forbidPattern: "var\\s+\\w+\\s*=\\s*null\\s*;" },
      { label: "Remove unsafe var + empty diamond <>", forbidPattern: "new\\s+ArrayList<>\\(\\)" },
      { label: "Provide concrete generic type with var", pattern: "var\\s+\\w+\\s*=\\s*new\\s+ArrayList<String>\\(\\)" },
      { label: "Iterate cleanly with var entry", pattern: "for\\s*\\(\\s*var\\s+\\w+\\s*:" }
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class VarTypeSafety {
    public static void process(Map<String, List<String>> groups) {
        String empty = "N/A";

        var names = new ArrayList<String>();
        names.add("Alice");

        for (var entry : groups.entrySet()) {
            System.out.println(entry.getKey() + " -> " + entry.getValue() + " (sample=" + names.get(0) + ", fallback=" + empty + ")");
        }
    }

    public static void main(String[] args) {
        var sample = Map.of("teamA", List.of("Alice", "Bob"));
        process(sample);
    }
}`,
    solutionExplanation:
      "JEP 286 var is compile-time local variable type inference—NOT dynamic typing. Bytecode is identical to explicit types, so var shines when the RHS clearly reveals the type (like Map.entry loops or new ArrayList<String>()), and breaks or widens to Object when RHS lacks type info.",
    expectedOutput: "teamA -> [Alice, Bob] (sample=Alice, fallback=N/A)",
    runLocally: "javac VarTypeSafety.java && java VarTypeSafety"
  },

  "collections-string-enhancements": {
    title: "Upgrade Legacy Arrays.asList & String Checks to Java 11+",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A config loader uses Arrays.asList(...) (which still allows .set() mutations and nulls), exposes a caller-supplied list directly, and checks blankness with trim().isEmpty() (failing on Unicode whitespace!).",
    language: "java",
    starterCode: `import java.util.Arrays;
import java.util.List;
import java.util.Map;

public class ModernApisDemo {
    // BUG: Arrays.asList allows mutating elements via set(0, "HACK")!
    public static List<String> allowedRoles() {
        return Arrays.asList("ADMIN", "EDITOR", "VIEWER");
    }

    public static Map<String, Integer> statusCodes() {
        // TODO: Use Map.ofEntries(Map.entry(...), ...)
        return Map.of();
    }

    public static List<String> parseNonBlankLines(String rawConfig) {
        // TODO: Replace split/trim with Java 11 lines(), strip(), and isBlank()
        return List.of();
    }

    public static List<String> defensiveSnapshot(List<String> input) {
        // TODO: Use List.copyOf(input)
        return input;
    }
}`,
    tasks: [
      "Replace Arrays.asList(...) with truly immutable List.of(...), and build statusCodes() using Map.ofEntries(...).",
      "Parse rawConfig using Java 11 String.lines(), String.strip(), and filter out entries where String.isBlank() is true.",
      "Wrap defensiveSnapshot(input) in List.copyOf(input) so callers cannot mutate the original list."
    ],
    hints: [
      "List.of / Map.of reject nulls and throw UnsupportedOperationException on add, remove, and set (unlike Arrays.asList which allows set).",
      "String.strip() and isBlank() are Unicode-aware (Character.isWhitespace), whereas trim() only removes code points <= U+0020."
    ],
    checks: [
      { label: "Replace mutable-element Arrays.asList()", forbidPattern: "Arrays\\.asList\\(" },
      { label: "Use immutable List.of() / Map.ofEntries()", pattern: "List\\.of\\([\\s\\S]*Map\\.ofEntries\\(" },
      { label: "Use Unicode-aware String.isBlank()", pattern: "\\.isBlank\\(\\)" },
      { label: "Use String.lines() & String.strip()", pattern: "\\.lines\\(\\)[\\s\\S]*(\\.strip\\(\\)|String::strip)" }
    ],
    solutionCode: `import java.util.List;
import java.util.Map;

public class ModernApisDemo {
    public static List<String> allowedRoles() {
        return List.of("ADMIN", "EDITOR", "VIEWER");
    }

    public static Map<String, Integer> statusCodes() {
        return Map.ofEntries(
            Map.entry("OK", 200),
            Map.entry("CREATED", 201),
            Map.entry("BAD_REQUEST", 400)
        );
    }

    public static List<String> parseNonBlankLines(String rawConfig) {
        return rawConfig.lines()
            .filter(line -> !line.isBlank())
            .map(String::strip)
            .toList();
    }

    public static List<String> defensiveSnapshot(List<String> input) {
        return List.copyOf(input);
    }

    public static void main(String[] args) {
        System.out.println("Roles: " + allowedRoles());
        System.out.println("Codes: " + statusCodes());
        System.out.println("Lines: " + parseNonBlankLines(" host=a \\n\\u2000\\n port=8080 "));
    }
}`,
    solutionExplanation:
      "Factory methods List.of, Map.ofEntries, and List.copyOf return structurally immutable, compact, null-hostile collections (and List.copyOf skips copying if input is already immutable!). String.lines(), strip(), and isBlank() handle cross-platform line endings and Unicode whitespace properly.",
    expectedOutput: "Roles: [ADMIN, EDITOR, VIEWER]\nCodes: {OK=200, CREATED=201, BAD_REQUEST=400}\nLines: [host=a, port=8080]",
    runLocally: "javac ModernApisDemo.java && java ModernApisDemo"
  },

  "http-client-api": {
    title: "Migrate HttpURLConnection to Async Java 11 HttpClient",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "A microservice calls a downstream pricing API using legacy blocking HttpURLConnection with no connect timeout—pinning Tomcat threads whenever the downstream hangs. Rewrite it using java.net.http.HttpClient with HTTP/2 and sendAsync().",
    language: "java",
    starterCode: `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.CompletableFuture;

public class PricingClient {
    // BUG: Legacy blocking HttpURLConnection with zero timeouts!
    public String fetchQuoteBlocking(String url) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setRequestMethod("GET");
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
            return reader.readLine();
        }
    }

    public CompletableFuture<String> fetchQuoteAsync(String url) {
        // TODO: Build reusable async java.net.http client with connect/request timeouts
        return CompletableFuture.failedFuture(new UnsupportedOperationException());
    }
}`,
    tasks: [
      "Replace HttpURLConnection completely with a reusable HttpClient created via HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build().",
      "Build an HttpRequest with URI.create(url), Accept header, and a per-request timeout(Duration.ofSeconds(5)).",
      "Execute asynchronously with sendAsync(request, HttpResponse.BodyHandlers.ofString()), validate status == 200, and return CompletableFuture<String>."
    ],
    hints: [
      "Share a single HttpClient instance across requests so connection pooling and HTTP/2 multiplexing actually work.",
      "Chain .thenApply(res -> { if (res.statusCode() != 200) throw ...; return res.body(); }) onto sendAsync."
    ],
    checks: [
      { label: "Remove legacy HttpURLConnection", forbidPattern: "HttpURLConnection" },
      { label: "Configure reusable HttpClient.newBuilder()", pattern: "HttpClient\\.newBuilder\\(\\)" },
      { label: "Set explicit connectTimeout()", pattern: "\\.connectTimeout\\(" },
      { label: "Execute non-blocking request via sendAsync()", pattern: "\\.sendAsync\\(" }
    ],
    solutionCode: `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.CompletableFuture;

public class PricingClient {
    private final HttpClient client = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_2)
        .connectTimeout(Duration.ofSeconds(3))
        .build();

    public CompletableFuture<String> fetchQuoteAsync(String url) {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(url))
            .timeout(Duration.ofSeconds(5))
            .header("Accept", "application/json")
            .GET()
            .build();

        return client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() != 200) {
                    throw new IllegalStateException("Unexpected HTTP " + response.statusCode());
                }
                return response.body();
            });
    }

    public static void main(String[] args) {
        PricingClient pc = new PricingClient();
        System.out.println("HttpClient initialized: " + (pc.client.version() == HttpClient.Version.HTTP_2));
    }
}`,
    solutionExplanation:
      "java.net.http.HttpClient replaces clunky HttpURLConnection with HTTP/2 multiplexing, immutable builders, first-class connect/request timeouts, and CompletableFuture-based non-blocking I/O—all with zero external dependencies.",
    expectedOutput: "HttpClient initialized: true",
    runLocally: "javac PricingClient.java && java PricingClient"
  },

  "records": {
    title: "Convert Mutable DTO to Validated Java 17 Record",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A 70-line mutable MoneyDto allows negative amounts, null currencies, and accidentally breaks HashMap lookups whenever someone calls setAmount() after inserting it. Convert it into an immutable Java 17 record with a compact constructor.",
    language: "java",
    starterCode: `import java.math.BigDecimal;
import java.util.Objects;

// BUG: Mutable DTO with boilerplate getters/setters and zero invariant checks
public class Money {
    private BigDecimal amount;
    private String currency;

    public Money(BigDecimal amount, String currency) {
        this.amount = amount;
        this.currency = currency;
    }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
}`,
    tasks: [
      "Convert class Money into `public record Money(BigDecimal amount, String currency)`.",
      "Add a compact constructor (`public Money { ... }`) checking Objects.requireNonNull on both fields, rejecting negative amounts with IllegalArgumentException, and normalizing currency to uppercase.",
      "Add an immutable add(Money other) method that rejects mismatched currencies."
    ],
    hints: [
      "Inside a compact constructor you don't repeat the parameter list and you reassign parameters directly (currency = currency.toUpperCase())—Java assigns this.field automatically at the end.",
      "Records automatically generate final fields, canonical constructor, accessors (amount(), currency()), equals(), hashCode(), and toString()."
    ],
    checks: [
      { label: "Declare Java 17 record Money(...)", pattern: "\\brecord\\s+Money\\s*\\(" },
      { label: "Add compact constructor public Money { ... }", pattern: "public\\s+Money\\s*\\{" },
      { label: "Reject nulls via Objects.requireNonNull()", pattern: "Objects\\.requireNonNull\\(" },
      { label: "Enforce non-negative & currency invariants", pattern: "IllegalArgumentException" }
    ],
    solutionCode: `import java.math.BigDecimal;
import java.util.Objects;

public record Money(BigDecimal amount, String currency) {
    public Money {
        Objects.requireNonNull(amount, "amount must not be null");
        Objects.requireNonNull(currency, "currency must not be null");
        if (amount.signum() < 0) {
            throw new IllegalArgumentException("amount must be non-negative: " + amount);
        }
        currency = currency.strip().toUpperCase();
        if (currency.length() != 3) {
            throw new IllegalArgumentException("currency must be 3-letter ISO code: " + currency);
        }
    }

    public Money add(Money other) {
        if (!this.currency.equals(other.currency)) {
            throw new IllegalArgumentException("Currency mismatch: " + this.currency + " vs " + other.currency);
        }
        return new Money(this.amount.add(other.amount), this.currency);
    }

    public static void main(String[] args) {
        Money a = new Money(new BigDecimal("19.50"), "usd");
        Money b = new Money(new BigDecimal("10.50"), "USD");
        System.out.println(a.add(b));
    }
}`,
    solutionExplanation:
      "Records (JEP 395) are implicitly final shallowly-immutable data carriers. A compact constructor validates and normalizes inputs before fields are assigned, making invalid Money states impossible and guaranteeing stable equals()/hashCode() behavior in Sets and Maps.",
    expectedOutput: "Money[amount=30.00, currency=USD]",
    runLocally: "javac Money.java && java Money"
  },

  "sealed-classes": {
    title: "Model a Closed Payment Hierarchy with Sealed Interfaces",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "An open abstract class PaymentEvent lets any team add unexpected subclasses, forcing callers into brittle defensive `else` throws. Seal the hierarchy with JEP 409 so only known payment types exist—plus one explicitly controlled non-sealed partner hook.",
    language: "java",
    starterCode: `// BUG: Open hierarchy allows unknown subclasses anywhere in the codebase
abstract class PaymentEvent {
    public abstract String summary();
}

class CardAuthorized extends PaymentEvent {
    private final String last4;
    CardAuthorized(String last4) { this.last4 = last4; }
    @Override public String summary() { return "Card ****" + last4; }
}

class RefundIssued extends PaymentEvent {
    private final double amount;
    RefundIssued(double amount) { this.amount = amount; }
    @Override public String summary() { return "Refund $" + amount; }
}

class PartnerWebhookEvent extends PaymentEvent {
    @Override public String summary() { return "Partner webhook"; }
}`,
    tasks: [
      "Change abstract class PaymentEvent to `sealed interface PaymentEvent permits CardAuthorized, RefundIssued, PartnerWebhookEvent`.",
      "Mark CardAuthorized and RefundIssued as `final` (or records, which are implicitly final).",
      "Mark PartnerWebhookEvent as `non-sealed class` so external webhook plugins can extend only that controlled branch."
    ],
    hints: [
      "Every direct subtype listed in `permits` MUST declare exactly one of: final, sealed, or non-sealed (records count as final).",
      "Sealing the hierarchy enables exhaustive pattern-matching switch checks without hidden default bugs."
    ],
    checks: [
      { label: "Remove open abstract class PaymentEvent", forbidPattern: "abstract\\s+class\\s+PaymentEvent\\s*\\{" },
      { label: "Declare sealed interface PaymentEvent permits ...", pattern: "sealed\\s+(interface|class)\\s+PaymentEvent\\s+permits" },
      { label: "Close concrete leaves with final or record", pattern: "\\bfinal\\s+class\\s+CardAuthorized|\\brecord\\s+CardAuthorized" },
      { label: "Allow controlled extension via non-sealed class", pattern: "non-sealed\\s+class\\s+PartnerWebhookEvent" }
    ],
    solutionCode: `sealed interface PaymentEvent permits CardAuthorized, RefundIssued, PartnerWebhookEvent {
    String summary();
}

final class CardAuthorized implements PaymentEvent {
    private final String last4;
    CardAuthorized(String last4) { this.last4 = last4; }
    @Override public String summary() { return "Card ****" + last4; }
}

record RefundIssued(double amount) implements PaymentEvent {
    @Override public String summary() { return "Refund $" + amount; }
}

non-sealed class PartnerWebhookEvent implements PaymentEvent {
    @Override public String summary() { return "Partner webhook"; }
}

public class SealedPaymentsDemo {
    public static void main(String[] args) {
        PaymentEvent e1 = new CardAuthorized("4242");
        PaymentEvent e2 = new RefundIssued(19.99);
        System.out.println(e1.summary() + " | " + e2.summary());
    }
}`,
    solutionExplanation:
      "Sealed types (JEP 409) model closed Algebraic Data Types (sum types) in Java. Every permitted subtype explicitly chooses whether to close (`final`/record), refine (`sealed`), or reopen (`non-sealed`) its branch—making domain invariants compiler-enforced.",
    expectedOutput: "Card ****4242 | Refund $19.99",
    runLocally: "javac SealedPaymentsDemo.java && java SealedPaymentsDemo"
  },

  "pattern-matching": {
    title: "Eliminate Manual Casts with Pattern Matching for instanceof",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A notification dispatcher repeats boilerplate `if (x instanceof T) { T t = (T) x; ... }` blocks across CardPayment, BankTransfer, and String payloads, risking copy-paste ClassCastExceptions.",
    language: "java",
    starterCode: `public class PaymentFormatter {
    record CardPayment(String brand, double amount) {}
    record BankTransfer(String iban, double amount) {}

    public static String describe(Object payload) {
        if (payload instanceof CardPayment) {
            CardPayment c = (CardPayment) payload;
            if (c.amount() > 0) {
                return "Card " + c.brand() + ": $" + c.amount();
            }
        }
        if (payload instanceof BankTransfer) {
            BankTransfer b = (BankTransfer) payload;
            return "IBAN " + b.iban() + ": $" + b.amount();
        }
        if (payload instanceof String) {
            String s = (String) payload;
            if (!s.isBlank()) {
                return "Note: " + s.strip();
            }
        }
        return "Unknown payload";
    }
}`,
    tasks: [
      "Replace all explicit `(CardPayment)`, `(BankTransfer)`, and `(String)` casts with JEP 394 pattern variables (`instanceof Type var`).",
      "Combine the `c.amount() > 0` and `!s.isBlank()` guards inline with short-circuit `&&`.",
      "Keep the flow-scoped variables crisp and readable with zero manual casts left."
    ],
    hints: [
      "Java's pattern variable is strictly in scope where the pattern definitely matched (including the RHS of `&&`, and even after a negated early-return `if (!(x instanceof String s)) return;`).",
      "Use `if (payload instanceof CardPayment c && c.amount() > 0)`."
    ],
    checks: [
      { label: "Remove manual (CardPayment) cast", forbidPattern: "\\(\\s*CardPayment\\s*\\)\\s*\\w+" },
      { label: "Use CardPayment pattern variable", pattern: "instanceof\\s+CardPayment\\s+\\w+" },
      { label: "Use BankTransfer pattern variable", pattern: "instanceof\\s+BankTransfer\\s+\\w+" },
      { label: "Use String pattern variable with guard", pattern: "instanceof\\s+String\\s+\\w+" }
    ],
    solutionCode: `public class PaymentFormatter {
    record CardPayment(String brand, double amount) {}
    record BankTransfer(String iban, double amount) {}

    public static String describe(Object payload) {
        if (payload instanceof CardPayment c && c.amount() > 0) {
            return "Card " + c.brand() + ": $" + c.amount();
        }
        if (payload instanceof BankTransfer b) {
            return "IBAN " + b.iban() + ": $" + b.amount();
        }
        if (payload instanceof String s && !s.isBlank()) {
            return "Note: " + s.strip();
        }
        return "Unknown payload";
    }

    public static void main(String[] args) {
        System.out.println(describe(new CardPayment("VISA", 49.5)));
        System.out.println(describe(new BankTransfer("DE89", 250.0)));
        System.out.println(describe("  settled  "));
    }
}`,
    solutionExplanation:
      "Pattern matching for instanceof (JEP 394) fuses type test, cast, and variable binding into one atomic check. Flow-sensitive scoping guarantees the binding variable is available only when the match succeeded—removing ClassCastException boilerplate altogether.",
    expectedOutput: "Card VISA: $49.5\nIBAN DE89: $250.0\nNote: settled",
    runLocally: "javac PaymentFormatter.java && java PaymentFormatter"
  },

  "switch-text-blocks": {
    title: "Fix Switch Fall-Through Bug & Escaped JSON with Text Blocks",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An order-status formatter accidentally dropped a `break;` statement on SHIPPED (falling through into CANCELLED!) and constructs JSON webhooks with unreadable escaped strings.",
    language: "java",
    starterCode: `public class WebhookTemplates {
    enum Status { PENDING, SHIPPED, DELIVERED, CANCELLED }

    public static String label(Status status) {
        String msg;
        switch (status) {
            case PENDING:
                msg = "Preparing order";
                break;
            case SHIPPED:
                msg = "On the way";
                // BUG: Missing break! Falls through to CANCELLED
            case CANCELLED:
                msg = "Order cancelled";
                break;
            default:
                msg = "Delivered";
        }
        return msg;
    }

    public static String jsonPayload(String orderId, Status status) {
        return "{\n  \"orderId\": \"" + orderId + "\",\n  \"status\": \"" + label(status) + "\"\n}";
    }
}`,
    tasks: [
      "Convert the switch statement into a Java 17 switch expression using arrow labels (`->`) with zero `break;` statements.",
      "Use a multi-statement block with `yield` for the CANCELLED case (e.g., logging a warning before yielding the label).",
      "Rewrite jsonPayload using a Java 17 text block (`\"\"\"`) with `.formatted(orderId, label(status))`."
    ],
    hints: [
      "Switch expressions over an enum are checked for exhaustiveness by javac—no default needed when every enum constant is handled!",
      "Text blocks strip incidental leading whitespace automatically based on the closing \"\"\" position."
    ],
    checks: [
      { label: "Remove fall-through prone break statements", forbidPattern: "\\bbreak\\s*;" },
      { label: "Use arrow switch expression labels (->)", pattern: "->" },
      { label: "Return value from block branch with yield", pattern: "\\byield\\b" },
      { label: "Use Java 17 text block (\"\"\")", pattern: "\"\"\"" }
    ],
    solutionCode: `public class WebhookTemplates {
    enum Status { PENDING, SHIPPED, DELIVERED, CANCELLED }

    public static String label(Status status) {
        return switch (status) {
            case PENDING -> "Preparing order";
            case SHIPPED -> "On the way";
            case DELIVERED -> "Delivered";
            case CANCELLED -> {
                System.out.println("[WARN] Order cancelled event emitted");
                yield "Order cancelled";
            }
        };
    }

    public static String jsonPayload(String orderId, Status status) {
        return """
            {
              "orderId": "%s",
              "status": "%s"
            }
            """.formatted(orderId, label(status));
    }

    public static void main(String[] args) {
        System.out.println(jsonPayload("ORD-77", Status.SHIPPED));
    }
}`,
    solutionExplanation:
      "Arrow-form switch expressions (JEP 361) prevent silent fall-through bugs and enforce exhaustiveness at compile time—adding a new enum value instantly flags every switch that forgets it. Text blocks (JEP 378) make embedded JSON/SQL readable without backslash escaping.",
    expectedOutput: "{\n  \"orderId\": \"ORD-77\",\n  \"status\": \"On the way\"\n}",
    runLocally: "javac WebhookTemplates.java && java WebhookTemplates"
  },

  "java-platform-module-system": {
    title: "Lock Down JPMS module-info.java Encapsulation & ServiceLoader",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A billing module's `module-info.java` accidentally exports its private internal implementation package while forgetting to export the public API, opens the whole module indiscriminately, and omits its ServiceLoader `provides` declaration.",
    language: "java",
    starterCode: `// File: src/com.acme.billing/module-info.java
// BUG 1: Whole module is 'open' -> defeats strong encapsulation!
open module com.acme.billing {
    requires java.sql;
    // BUG 2: Leaks internal package instead of public API
    exports com.acme.billing.internal;

    // TODO 1: Export only com.acme.billing.api
    // TODO 2: Open ONLY com.acme.billing.dto to com.fasterxml.jackson.databind
    // TODO 3: Publish TaxCalculator ServiceLoader implementation from internal package
}`,
    tasks: [
      "Remove the blanket `open` modifier and delete `exports com.acme.billing.internal;` so internals stay strongly encapsulated.",
      "Export `com.acme.billing.api;` publicly and grant qualified deep reflection ONLY via `opens com.acme.billing.dto to com.fasterxml.jackson.databind;`.",
      "Publish the ServiceLoader implementation via `provides com.acme.billing.api.TaxCalculator with com.acme.billing.internal.DefaultTaxCalculator;`."
    ],
    hints: [
      "Exports allow compile-time & runtime access to public types; `opens ... to ...` grants runtime-only reflective access to specific consumer modules (like Jackson or Hibernate).",
      "ServiceLoader lets consumers depend only on the API interface while `provides ... with ...` hides the implementation class inside an unexported internal package."
    ],
    checks: [
      { label: "Stop exporting internal implementation package", forbidPattern: "exports\\s+com\\.acme\\.billing\\.internal" },
      { label: "Export public API package only", pattern: "exports\\s+com\\.acme\\.billing\\.api\\s*;" },
      { label: "Use qualified opens for Jackson DTO reflection", pattern: "opens\\s+com\\.acme\\.billing\\.dto\\s+to\\s+com\\.fasterxml\\.jackson\\.databind" },
      { label: "Expose implementation via ServiceLoader provides..with", pattern: "provides\\s+[\\w.]+\\s+with\\s+[\\w.]+" }
    ],
    solutionCode: `// File: src/com.acme.billing/module-info.java
module com.acme.billing {
    requires java.sql;
    requires com.fasterxml.jackson.databind;

    exports com.acme.billing.api;
    opens com.acme.billing.dto to com.fasterxml.jackson.databind;

    provides com.acme.billing.api.TaxCalculator
        with com.acme.billing.internal.DefaultTaxCalculator;
}`,
    solutionExplanation:
      "JPMS (JEP 261) enforces reliable configuration and strong encapsulation across module boundaries. Keeping internal packages unexported prevents accidental coupling, qualified `opens` satisfies frameworks like Jackson narrowly, and `provides ... with ...` decouples API callers via ServiceLoader.",
    expectedOutput: "jdeps & javac --module-source-path compile cleanly with zero leaked internal packages.",
    runLocally: "javac --module-source-path src -d out $(find src -name '*.java')"
  },

  "migration-from-java8-11": {
    title: "Migrate Controller & Entities from Spring Boot 2 / Java 8 to Java 17",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "Upgrading to Spring Boot 3.x / Java 17 fails to compile: javax.servlet and javax.validation packages were renamed to jakarta.* (Jakarta EE 9+), removed constructors like `new Integer(...)` emit warnings/errors, and legacy finalize() cleanup must be replaced.",
    language: "java",
    starterCode: `import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;
import javax.validation.constraints.NotBlank;

public class CustomerController {
    record CustomerReq(@NotBlank String name) {}

    public String create(@Valid CustomerReq req, HttpServletRequest request) {
        // BUG: Deprecated for removal since Java 9 -> use Integer.valueOf
        Integer version = new Integer(17);
        return req.name() + " v" + version + " from " + request.getRemoteAddr();
    }

    // BUG: Finalizers are deprecated for removal (JEP 421)
    @Override
    protected void finalize() throws Throwable {
        super.finalize();
    }
}`,
    tasks: [
      "Migrate `javax.servlet.*` and `javax.validation.*` imports to `jakarta.servlet.*` and `jakarta.validation.*`.",
      "Replace `new Integer(17)` with `Integer.valueOf(17)` (leverages Integer cache for -128..127).",
      "Remove the deprecated `finalize()` override completely (prefer try-with-resources / AutoCloseable / Cleaner)."
    ],
    hints: [
      "Spring Boot 3 enforces Java 17 minimum AND Jakarta EE 9/10 namespaces (`jakarta.*` replacing `javax.*` for servlet, validation, persistence, annotation, mail).",
      "OpenRewrite recipes can automate javax->jakarta imports across large enterprise repos."
    ],
    checks: [
      { label: "Remove javax.servlet / javax.validation imports", forbidPattern: "import\\s+javax\\.(servlet|validation|persistence)\\." },
      { label: "Remove deprecated new Integer() constructor", forbidPattern: "new\\s+Integer\\(" },
      { label: "Migrate to jakarta.validation imports", pattern: "import\\s+jakarta\\.validation\\." },
      { label: "Migrate to jakarta.servlet imports", pattern: "import\\s+jakarta\\.servlet\\." }
    ],
    solutionCode: `import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

public class CustomerController {
    public record CustomerReq(@NotBlank String name) {}

    public String create(@Valid CustomerReq req, HttpServletRequest request) {
        Integer version = Integer.valueOf(17);
        return req.name() + " v" + version + " from " + request.getRemoteAddr();
    }
}`,
    solutionExplanation:
      "Spring Boot 3.x requires Java 17+ and migrates enterprise APIs from javax.* to jakarta.*. Replacing boxed primitive constructors with valueOf() avoids deprecated-for-removal APIs, and dropping finalize() avoids unpredictable GC-dependent resource cleanup (JEP 421).",
    expectedOutput: "Clean compilation under Spring Boot 3.x / JDK 17 baseline.",
    runLocally: "mvn org.openrewrite.maven:rewrite-maven-plugin:run -Drewrite.activeRecipes=org.openrewrite.java.spring.boot3.UpgradeSpringBoot_3_2"
  },

  "java-generics-erasure-pecs": {
    title: "Fix Invariance Compile Errors Using PECS Wildcards",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "A portfolio utility fails to compile when callers pass `List<Integer>` into `sum(List<Number>)` or try to copy `List<SubOrder>` into `List<Order>`, and someone 'fixed' it with raw `List` types—causing ClassCastException in production.",
    language: "java",
    starterCode: `import java.util.List;

public class PortfolioGenerics {
    // BUG 1: Raw types disable compile-time checks -> runtime ClassCastException!
    @SuppressWarnings("unchecked")
    public static void copy(List src, List dest) {
        for (Object item : src) {
            dest.add(item);
        }
    }

    // BUG 2: List<Integer> is NOT a subtype of List<Number> (generics are invariant)
    public static double sumNumbers(List<Number> numbers) {
        double sum = 0.0;
        for (Number n : numbers) {
            sum += n.doubleValue();
        }
        return sum;
    }
}`,
    tasks: [
      "Parameterize copy using PECS: `<T> void copy(List<? extends T> src, List<? super T> dest)`.",
      "Fix sumNumbers to accept any numeric subtype list via `List<? extends Number>`.",
      "Verify `copy(List<Integer>, List<Number>)` and `sumNumbers(List<Double>)` work with zero raw types or casts."
    ],
    hints: [
      "PECS = Producer Extends, Consumer Super. `src` produces T values (read-only), while `dest` consumes T values (write-safe).",
      "Collections.copy in the JDK uses this exact signature: `<T> void copy(List<? super T> dest, List<? extends T> src)`."
    ],
    checks: [
      { label: "Remove raw List parameters", forbidPattern: "List\\s+src|List\\s+dest" },
      { label: "Mark producer with List<? extends T>", pattern: "List<\\?\\s+extends\\s+T>" },
      { label: "Mark consumer with List<? super T>", pattern: "List<\\?\\s+super\\s+T>" },
      { label: "Accept numeric subtypes via List<? extends Number>", pattern: "List<\\?\\s+extends\\s+Number>" }
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.List;

public class PortfolioGenerics {
    public static <T> void copy(List<? extends T> src, List<? super T> dest) {
        for (T item : src) {
            dest.add(item);
        }
    }

    public static double sumNumbers(List<? extends Number> numbers) {
        double sum = 0.0;
        for (Number n : numbers) {
            sum += n.doubleValue();
        }
        return sum;
    }

    public static void main(String[] args) {
        List<Integer> ints = List.of(10, 20, 30);
        List<Number> numbers = new ArrayList<>();
        copy(ints, numbers);
        System.out.println("Sum=" + sumNumbers(numbers));
        System.out.println("Double sum=" + sumNumbers(List.of(1.5, 2.5)));
    }
}`,
    solutionExplanation:
      "Because Java generics are invariant and erased at compile time, List<Integer> is not a List<Number>. Applying PECS (Producer Extends, Consumer Super) unlocks flexible subtype APIs while keeping the compiler guaranteeing zero heap pollution or ClassCastException.",
    expectedOutput: "Sum=60.0\nDouble sum=4.0",
    runLocally: "javac PortfolioGenerics.java && java PortfolioGenerics"
  },

  "java-reflection-annotations-enums": {
    title: "Custom Runtime Annotation + Reflection + State-Machine Enum",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Build a Spring-style mini audit scanner using a runtime-retained `@AuditAction` annotation and Reflection, and encode valid order state transitions inside an `OrderStatus` enum using constant-specific abstract methods.",
    language: "java",
    starterCode: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;

public class AnnotationAuditDemo {
    // TODO 1: Retain this annotation at runtime and restrict target to methods
    @interface AuditAction {
        String value();
    }

    // TODO 2: Add an abstract transition check method implemented by each enum constant
    enum OrderStatus {
        CREATED, PAID, CANCELLED
    }

    @AuditAction("ORDER_SUBMIT")
    public void submitOrder() {}

    public static void scan(Class<?> type) {
        // TODO 3: Inspect declared methods via reflection and print annotated method names + values
    }
}`,
    tasks: [
      "Annotate `@AuditAction` with `@Retention(RetentionPolicy.RUNTIME)` and `@Target(ElementType.METHOD)` so Reflection can read it at runtime.",
      "Implement `canTransitionTo(OrderStatus next)` as a constant-specific abstract method across `CREATED`, `PAID`, and `CANCELLED`.",
      "Implement `scan(Class<?>)` iterating `getDeclaredMethods()` with `isAnnotationPresent(AuditAction.class)` and `getAnnotation(AuditAction.class)`."
    ],
    hints: [
      "Without @Retention(RetentionPolicy.RUNTIME), Java defaults to RetentionPolicy.CLASS—the annotation is stripped before Reflection sees it!",
      "Constant-specific enum methods eliminate fragile `switch (this)` blocks and force every new enum constant to declare its transition rules."
    ],
    checks: [
      { label: "Retain annotation at RUNTIME", pattern: "@Retention\\(\\s*RetentionPolicy\\.RUNTIME\\s*\\)" },
      { label: "Restrict annotation target to METHOD", pattern: "@Target\\(\\s*ElementType\\.METHOD\\s*\\)" },
      { label: "Inspect methods with isAnnotationPresent()", pattern: "isAnnotationPresent\\(\\s*AuditAction\\.class\\s*\\)" },
      { label: "Model transitions on enum OrderStatus", pattern: "enum\\s+OrderStatus[\\s\\S]*canTransitionTo" }
    ],
    solutionCode: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;

public class AnnotationAuditDemo {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface AuditAction {
        String value();
    }

    enum OrderStatus {
        CREATED {
            @Override boolean canTransitionTo(OrderStatus next) {
                return next == PAID || next == CANCELLED;
            }
        },
        PAID {
            @Override boolean canTransitionTo(OrderStatus next) {
                return next == CANCELLED;
            }
        },
        CANCELLED {
            @Override boolean canTransitionTo(OrderStatus next) {
                return false;
            }
        };

        abstract boolean canTransitionTo(OrderStatus next);
    }

    @AuditAction("ORDER_SUBMIT")
    public void submitOrder() {}

    public static void scan(Class<?> type) {
        for (Method m : type.getDeclaredMethods()) {
            if (m.isAnnotationPresent(AuditAction.class)) {
                AuditAction ann = m.getAnnotation(AuditAction.class);
                System.out.println(m.getName() + " -> " + ann.value());
            }
        }
    }

    public static void main(String[] args) {
        scan(AnnotationAuditDemo.class);
        System.out.println("CREATED->PAID: " + OrderStatus.CREATED.canTransitionTo(OrderStatus.PAID));
        System.out.println("CANCELLED->PAID: " + OrderStatus.CANCELLED.canTransitionTo(OrderStatus.PAID));
    }
}`,
    solutionExplanation:
      "Frameworks like Spring and Jackson scan metadata at startup (and cache it to avoid per-request reflection overhead) using RUNTIME-retained annotations. Enum constant-specific methods turn enum singletons into polymorphic state machines guaranteed safe from invalid transitions.",
    expectedOutput: "submitOrder -> ORDER_SUBMIT\nCREATED->PAID: true\nCANCELLED->PAID: false",
    runLocally: "javac AnnotationAuditDemo.java && java AnnotationAuditDemo"
  },

  "java-jdbc-nio-io": {
    title: "Fix SQL Injection, Add JDBC Batching & Copy via NIO FileChannel",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "A security scan flagged critical SQL injection via concatenated Statement SQL, bulk CSV imports perform 50k individual DB round-trips, and a report exporter copies large files byte-by-byte through unbuffered FileInputStream.",
    language: "java",
    starterCode: `import java.io.IOException;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.List;

public class JdbcNioHardening {
    public boolean userExists(Connection conn, String email) throws SQLException {
        // BUG 1: Critical SQL Injection vulnerability!
        String sql = "SELECT 1 FROM users WHERE email = '" + email + "'";
        try (Statement st = conn.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            return rs.next();
        }
    }

    public void insertBatch(Connection conn, List<String> emails) throws SQLException {
        // TODO 2: Insert all emails in one batched JDBC round-trip
    }

    public void copyReport(Path src, Path dest) throws IOException {
        // TODO 3: Copy using Java NIO channel transfer or Files helper
    }
}`,
    tasks: [
      "Replace concatenated SQL Statement with a parameterized `PreparedStatement` (`WHERE email = ?`) and configure `setFetchSize(100)` for large scans.",
      "Implement `insertBatch` using `PreparedStatement.addBatch()` and `executeBatch()` inside try-with-resources.",
      "Implement `copyReport` using zero-copy-friendly NIO `FileChannel.transferTo(...)` (or `Files.copy`)."
    ],
    hints: [
      "PreparedStatement sends SQL and bind parameters separately, preventing attackers from altering query syntax (e.g., `' OR '1'='1`).",
      "FileChannel.transferTo lets the OS use sendfile/zero-copy kernel buffers instead of copying data back and forth across user space."
    ],
    checks: [
      { label: "Eliminate SQL injection string concatenation", forbidPattern: "\"SELECT[^\"]*\"\\s*\\+\\s*email" },
      { label: "Parameterize queries with PreparedStatement", pattern: "PreparedStatement" },
      { label: "Batch inserts via addBatch() + executeBatch()", pattern: "addBatch\\([\\s\\S]*executeBatch\\(" },
      { label: "Use Java NIO FileChannel or Files.copy", pattern: "FileChannel|Files\\.copy" }
    ],
    solutionCode: `import java.io.IOException;
import java.nio.channels.FileChannel;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

public class JdbcNioHardening {
    public boolean userExists(Connection conn, String email) throws SQLException {
        String sql = "SELECT 1 FROM users WHERE email = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setFetchSize(100);
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public int[] insertBatch(Connection conn, List<String> emails) throws SQLException {
        String sql = "INSERT INTO users(email) VALUES (?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (String email : emails) {
                ps.setString(1, email);
                ps.addBatch();
            }
            return ps.executeBatch();
        }
    }

    public long copyReport(Path src, Path dest) throws IOException {
        try (FileChannel in = FileChannel.open(src, StandardOpenOption.READ);
             FileChannel out = FileChannel.open(dest,
                 StandardOpenOption.CREATE, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
            long pos = 0;
            long size = in.size();
            while (pos < size) {
                pos += in.transferTo(pos, size - pos, out);
            }
            return size;
        }
    }
}`,
    solutionExplanation:
      "PreparedStatement neutralizes SQL injection and lets the DB reuse parsed query plans. Batching collapses thousands of network round-trips into bulk sends (pair with rewriteBatchedStatements=true on MySQL/reWriteBatchedInserts on Postgres). FileChannel.transferTo delegates copies directly to the OS kernel when supported.",
    expectedOutput: "Zero SQLi findings; batch inserts cut network round-trips from N to ~1.",
    runLocally: "javac JdbcNioHardening.java"
  },

  "solid-principles": {
    title: "Refactor God OrderService Using SRP, OCP & DIP",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A rigid OrderService directly instantiates `new StripeClient()`, switches on string payment types (`\"CARD\"`), and sends emails itself—forcing edits to core checkout logic whenever a new rail (UPI, PayPal) is added.",
    language: "java",
    starterCode: `class StripeClient {
    void chargeCard(double amount) { System.out.println("Stripe $" + amount); }
}

// BUG: Violates SRP (charging + emailing), OCP (if/else on string), DIP (new StripeClient())
public class OrderService {
    public void checkout(String method, double amount, String email) {
        if (method.equals("CARD")) {
            StripeClient client = new StripeClient();
            client.chargeCard(amount);
        } else {
            throw new IllegalArgumentException("Unsupported: " + method);
        }
        System.out.println("Emailing receipt to " + email);
    }
}`,
    tasks: [
      "Extract a `PaymentProcessor` interface (OCP) and an `OrderNotifier` interface (SRP).",
      "Inject `private final PaymentProcessor processor` and `private final OrderNotifier notifier` through OrderService's constructor (DIP).",
      "Delete direct `new StripeClient()` instantiation and hardcoded `method.equals(\"CARD\")` branching from OrderService."
    ],
    hints: [
      "High-level policy (OrderService) should depend on interfaces, never concrete SDK clients.",
      "With constructor injection, adding a UpiPaymentProcessor requires zero changes to OrderService."
    ],
    checks: [
      { label: "Remove hardcoded new StripeClient()", forbidPattern: "new\\s+StripeClient\\(" },
      { label: "Remove brittle string payment branch", forbidPattern: "equals\\(\\s*\"CARD\"\\s*\\)" },
      { label: "Introduce PaymentProcessor abstraction (OCP)", pattern: "interface\\s+PaymentProcessor" },
      { label: "Inject dependency via private final PaymentProcessor (DIP)", pattern: "private\\s+final\\s+PaymentProcessor" }
    ],
    solutionCode: `interface PaymentProcessor {
    void charge(double amount);
}

interface OrderNotifier {
    void sendReceipt(String email, double amount);
}

class StripePaymentProcessor implements PaymentProcessor {
    @Override
    public void charge(double amount) {
        System.out.println("Stripe $" + amount);
    }
}

class EmailOrderNotifier implements OrderNotifier {
    @Override
    public void sendReceipt(String email, double amount) {
        System.out.println("Emailing receipt for $" + amount + " to " + email);
    }
}

public class OrderService {
    private final PaymentProcessor processor;
    private final OrderNotifier notifier;

    public OrderService(PaymentProcessor processor, OrderNotifier notifier) {
        this.processor = processor;
        this.notifier = notifier;
    }

    public void checkout(double amount, String email) {
        processor.charge(amount);
        notifier.sendReceipt(email, amount);
    }

    public static void main(String[] args) {
        OrderService svc = new OrderService(new StripePaymentProcessor(), new EmailOrderNotifier());
        svc.checkout(99.0, "buyer@example.com");
    }
}`,
    solutionExplanation:
      "SRP isolates checkout orchestration from payment rails and notifications. OCP lets teams add UPI/PayPal implementations without modifying OrderService, and DIP via constructor injection makes unit testing trivial with fakes or Mockito mocks.",
    expectedOutput: "Stripe $99.0\nEmailing receipt for $99.0 to buyer@example.com",
    runLocally: "javac OrderService.java && java OrderService"
  },

  "creational-patterns": {
    title: "Thread-Safe Singleton (Bill Pugh) & Fluent Builder",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "A config registry Singleton creates duplicate instances under concurrent startup threads (no synchronization or holder idiom), and `HttpRequestSpec` has a telescoping 5-argument constructor prone to swapped boolean/String bugs.",
    language: "java",
    starterCode: `public class CreationalDemo {
    // BUG: Race condition creates multiple instances under concurrent calls!
    static class ConfigRegistry {
        private static ConfigRegistry instance;
        private ConfigRegistry() {}
        public static ConfigRegistry getInstance() {
            if (instance == null) {
                instance = new ConfigRegistry();
            }
            return instance;
        }
    }

    // Telescoping constructor hard to read & maintain
    static class HttpRequestSpec {
        final String url;
        final String method;
        final int timeoutMs;
        final boolean retry;

        HttpRequestSpec(String url, String method, int timeoutMs, boolean retry) {
            this.url = url;
            this.method = method;
            this.timeoutMs = timeoutMs;
            this.retry = retry;
        }
    }
}`,
    tasks: [
      "Fix ConfigRegistry with the thread-safe, lock-free Bill Pugh static `Holder` inner class (and guard the private constructor against reflection).",
      "Add a `public static class Builder` inside `HttpRequestSpec` requiring `url` in its constructor.",
      "Expose fluent chained setters (`public Builder method(...)`, `timeoutMs(...)`, `retry(...)`) returning `this`, and `public HttpRequestSpec build()` returning an immutable instance."
    ],
    hints: [
      "The JVM guarantees static class initialization (`Holder.INSTANCE`) happens exactly once and is thread-safe without `synchronized` overhead on reads.",
      "Fluent Builder methods let optional params keep sensible defaults (e.g., GET, 3000ms, retry=false)."
    ],
    checks: [
      { label: "Use Bill Pugh static Holder or enum Singleton", pattern: "private\\s+static\\s+class\\s+Holder|enum\\s+ConfigRegistry" },
      { label: "Define static inner Builder class", pattern: "public\\s+static\\s+class\\s+Builder" },
      { label: "Add fluent Builder setter methods", pattern: "public\\s+Builder\\s+\\w+\\(" },
      { label: "Terminate chain with build()", pattern: "public\\s+HttpRequestSpec\\s+build\\(\\)" }
    ],
    solutionCode: `import java.util.Objects;

public class CreationalDemo {
    public static class ConfigRegistry {
        private ConfigRegistry() {
            if (Holder.INSTANCE != null) {
                throw new IllegalStateException("Singleton already initialized");
            }
        }

        private static class Holder {
            private static final ConfigRegistry INSTANCE = new ConfigRegistry();
        }

        public static ConfigRegistry getInstance() {
            return Holder.INSTANCE;
        }
    }

    public static final class HttpRequestSpec {
        private final String url;
        private final String method;
        private final int timeoutMs;
        private final boolean retry;

        private HttpRequestSpec(Builder b) {
            this.url = b.url;
            this.method = b.method;
            this.timeoutMs = b.timeoutMs;
            this.retry = b.retry;
        }

        public static class Builder {
            private final String url;
            private String method = "GET";
            private int timeoutMs = 3_000;
            private boolean retry = false;

            public Builder(String url) {
                this.url = Objects.requireNonNull(url, "url required");
            }

            public Builder method(String method) { this.method = method; return this; }
            public Builder timeoutMs(int timeoutMs) { this.timeoutMs = timeoutMs; return this; }
            public Builder retry(boolean retry) { this.retry = retry; return this; }

            public HttpRequestSpec build() {
                return new HttpRequestSpec(this);
            }
        }

        @Override public String toString() {
            return method + " " + url + " (timeout=" + timeoutMs + "ms, retry=" + retry + ")";
        }
    }

    public static void main(String[] args) {
        System.out.println("Same singleton: " + (ConfigRegistry.getInstance() == ConfigRegistry.getInstance()));
        HttpRequestSpec req = new HttpRequestSpec.Builder("https://api.revizo.dev/orders")
            .method("POST")
            .timeoutMs(5_000)
            .retry(true)
            .build();
        System.out.println(req);
    }
}`,
    solutionExplanation:
      "The Bill Pugh Holder idiom delivers lazy, lock-free thread safety via the JVM's class-initialization lock (for serialization/reflection absolute immunity, prefer a single-element enum Singleton). The Builder enforces mandatory parameters while keeping optional configs self-documenting and immutable.",
    expectedOutput: "Same singleton: true\nPOST https://api.revizo.dev/orders (timeout=5000ms, retry=true)",
    runLocally: "javac CreationalDemo.java && java CreationalDemo"
  },

  "behavioral-structural-patterns": {
    title: "Compose Strategy, Decorator & Observer in Checkout",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Design a flexible checkout hub where pricing rules swap dynamically (Strategy), logging wraps any notifier without subclass explosion (Decorator), and multiple listeners react to completed orders safely (Observer).",
    language: "java",
    starterCode: `import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

public class CheckoutPatterns {
    // TODO 1: Strategy -> define functional interface for swappable pricing discount rules

    interface Notifier {
        void notifyUser(String msg);
    }

    // TODO 2: Decorator -> wrap any Notifier with logging behavior without subclassing

    // TODO 3: Observer -> create thread-safe OrderEventBus with subscribe() & publish()
    interface OrderListener {
        void onOrderPlaced(String orderId);
    }
}`,
    tasks: [
      "Define `interface DiscountStrategy` (`@FunctionalInterface`) so callers can pass pricing formulas as classes or lambdas.",
      "Implement `class LoggingNotifier implements Notifier` wrapping another `Notifier` to log before delegating.",
      "Implement `OrderEventBus` storing subscribers in a thread-safe `CopyOnWriteArrayList<OrderListener>` with `subscribe(...)` and `publish(...)`."
    ],
    hints: [
      "Strategy changes *what* algorithm executes; Decorator wraps an object of the *same interface* to layer extra behavior (like Java I/O BufferedInputStream).",
      "CopyOnWriteArrayList avoids ConcurrentModificationException when listeners register/unregister while events publish."
    ],
    checks: [
      { label: "Define DiscountStrategy interface", pattern: "interface\\s+DiscountStrategy" },
      { label: "Wrap Notifier via LoggingNotifier Decorator", pattern: "class\\s+LoggingNotifier\\s+implements\\s+Notifier" },
      { label: "Store observers in CopyOnWriteArrayList", pattern: "CopyOnWriteArrayList<" },
      { label: "Expose observer registration via subscribe()", pattern: "void\\s+subscribe\\(" }
    ],
    solutionCode: `import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

public class CheckoutPatterns {
    @FunctionalInterface
    interface DiscountStrategy {
        double apply(double amount);
    }

    interface Notifier {
        void notifyUser(String msg);
    }

    static class ConsoleNotifier implements Notifier {
        @Override public void notifyUser(String msg) { System.out.println("Sent: " + msg); }
    }

    static class LoggingNotifier implements Notifier {
        private final Notifier delegate;
        LoggingNotifier(Notifier delegate) { this.delegate = delegate; }

        @Override
        public void notifyUser(String msg) {
            System.out.println("[LOG] Dispatching notification");
            delegate.notifyUser(msg);
        }
    }

    interface OrderListener {
        void onOrderPlaced(String orderId);
    }

    static class OrderEventBus {
        private final List<OrderListener> listeners = new CopyOnWriteArrayList<>();

        public void subscribe(OrderListener listener) {
            listeners.add(listener);
        }

        public void publish(String orderId) {
            listeners.forEach(l -> l.onOrderPlaced(orderId));
        }
    }

    public static void main(String[] args) {
        DiscountStrategy vip = amount -> amount * 0.85;
        Notifier notifier = new LoggingNotifier(new ConsoleNotifier());
        OrderEventBus bus = new OrderEventBus();
        bus.subscribe(id -> notifier.notifyUser(id + " billed $" + vip.apply(100.0)));
        bus.publish("ORD-42");
    }
}`,
    solutionExplanation:
      "Strategy swaps algorithms cleanly at runtime (often a @FunctionalInterface lambda). Decorator composes cross-cutting concerns (logging, retry, caching) dynamically without class explosion. Observer decouples producers from consumers using a thread-safe listener registry.",
    expectedOutput: "[LOG] Dispatching notification\nSent: ORD-42 billed $85.0",
    runLocally: "javac CheckoutPatterns.java && java CheckoutPatterns"
  },

  "immutability-serialization": {
    title: "Harden Immutable Snapshot & Protect Serialization",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "AccountSnapshot claims to be immutable, yet callers mutate its internal `createdAt` Date and `roles` list directly, subclasses can override getters, no `serialVersionUID` is defined, and a sensitive `apiSecret` field gets written to disk on serialization!",
    language: "java",
    starterCode: `import java.io.Serializable;
import java.util.Date;
import java.util.List;

// BUG: Not final, missing explicit version ID, leaks mutable Date/List, serializes secret!
public class AccountSnapshot implements Serializable {
    private String owner;
    private Date createdAt;
    private List<String> roles;
    private String apiSecret;

    public AccountSnapshot(String owner, Date createdAt, List<String> roles, String apiSecret) {
        this.owner = owner;
        this.createdAt = createdAt;
        this.roles = roles;
        this.apiSecret = apiSecret;
    }

    public Date getCreatedAt() { return createdAt; }
    public List<String> getRoles() { return roles; }
    public String getOwner() { return owner; }
}`,
    tasks: [
      "Declare `public final class AccountSnapshot`, mark all fields `private final`, and add `private static final long serialVersionUID = 1L;`.",
      "Defensively copy `createdAt` in both the constructor and getter (`new Date(createdAt.getTime())`) and wrap `roles` with `List.copyOf(roles)`.",
      "Mark `apiSecret` as `transient` so sensitive secrets never leave the JVM heap during serialization."
    ],
    hints: [
      "If a caller passes an ArrayList or Date into your constructor and mutates it right afterward, shallow assignment breaks immutability silently.",
      "In real deserialization flows, also implement private readObject(ObjectInputStream in) to restore defensive copies and validate invariants against crafted byte streams."
    ],
    checks: [
      { label: "Prevent subclassing via final class AccountSnapshot", pattern: "public\\s+final\\s+class\\s+AccountSnapshot" },
      { label: "Pin explicit serialVersionUID", pattern: "serialVersionUID" },
      { label: "Exclude secret from serialization via transient", pattern: "transient\\s+String\\s+apiSecret|private\\s+final\\s+transient\\s+String\\s+apiSecret" },
      { label: "Copy roles immutably via List.copyOf()", pattern: "List\\.copyOf\\(|Collections\\.unmodifiableList\\(" }
    ],
    solutionCode: `import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.Serializable;
import java.util.Date;
import java.util.List;
import java.util.Objects;

public final class AccountSnapshot implements Serializable {
    private static final long serialVersionUID = 1L;

    private final String owner;
    private Date createdAt;
    private List<String> roles;
    private final transient String apiSecret;

    public AccountSnapshot(String owner, Date createdAt, List<String> roles, String apiSecret) {
        this.owner = Objects.requireNonNull(owner, "owner required");
        this.createdAt = new Date(Objects.requireNonNull(createdAt, "createdAt required").getTime());
        this.roles = List.copyOf(Objects.requireNonNull(roles, "roles required"));
        this.apiSecret = apiSecret;
    }

    public String getOwner() { return owner; }
    public Date getCreatedAt() { return new Date(createdAt.getTime()); }
    public List<String> getRoles() { return roles; }
    public boolean hasSecretInMemory() { return apiSecret != null; }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        this.createdAt = new Date(this.createdAt.getTime());
        this.roles = List.copyOf(this.roles);
    }

    public static void main(String[] args) {
        Date d = new Date(0);
        AccountSnapshot snap = new AccountSnapshot("admin", d, List.of("READ"), "top-secret");
        d.setTime(999_999L);
        System.out.println("Snapshot epoch preserved: " + snap.getCreatedAt().getTime());
        System.out.println("Roles: " + snap.getRoles());
    }
}`,
    solutionExplanation:
      "True immutability requires a final class, private fields, no setters, and deep defensive copies on mutable inputs and outputs (Date, List). Pinning serialVersionUID prevents InvalidClassException across minor deploys, transient strips credentials from byte streams, and readObject re-validates invariants on untrusted input.",
    expectedOutput: "Snapshot epoch preserved: 0\nRoles: [READ]",
    runLocally: "javac AccountSnapshot.java && java AccountSnapshot"
  },

  "testing": {
    title: "Write JUnit 5 & Mockito Tests with ArgumentCaptor & ParameterizedTest",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Write a focused unit test class for OrderCheckoutService using JUnit 5 and Mockito—verifying happy-path persistence fields via ArgumentCaptor, invalid amounts via @ParameterizedTest + assertThrows, and guaranteeing charge() is never invoked on invalid input.",
    language: "java",
    starterCode: `import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

// TODO 1: Wire Mockito JUnit 5 extension onto this test class
class OrderCheckoutServiceTest {
    interface PaymentClient { boolean charge(String id, double amount); }
    interface OrderRepo { void save(String id, double amount); }

    static class OrderCheckoutService {
        private final PaymentClient payment;
        private final OrderRepo repo;
        OrderCheckoutService(PaymentClient payment, OrderRepo repo) {
            this.payment = payment;
            this.repo = repo;
        }
        boolean place(String id, double amount) {
            if (amount <= 0) throw new IllegalArgumentException("amount must be > 0");
            if (!payment.charge(id, amount)) return false;
            repo.save(id, amount);
            return true;
        }
    }

    @Mock PaymentClient payment;
    @Mock OrderRepo repo;
    @InjectMocks OrderCheckoutService service;

    @Test
    void shouldSaveOrderAfterSuccessfulCharge() {
        // TODO 2: Stub payment success, invoke place(), capture saved args to assert exact values
    }

    // TODO 3: Add parameterized test over {0.0, -5.0, -100.0} asserting IllegalArgumentException
    // and verifying payment.charge is never called
}`,
    tasks: [
      "Annotate the test class with `@ExtendWith(MockitoExtension.class)` so `@Mock` and `@InjectMocks` initialize cleanly without Spring context overhead.",
      "Stub `when(payment.charge(...)).thenReturn(true)` and use `ArgumentCaptor<String>` / `ArgumentCaptor<Double>` to assert the exact persisted order values.",
      "Add a `@ParameterizedTest` with `@ValueSource` calling `assertThrows(IllegalArgumentException.class, ...)` and asserting `verify(payment, never()).charge(anyString(), anyDouble())`."
    ],
    hints: [
      "Prefer strict MockitoExtension over MockitoAnnotations.openMocks()—it flags unused stubs automatically.",
      "Using ArgumentCaptor lets you assert on objects constructed internally inside the service rather than brittle any() matchers."
    ],
    checks: [
      { label: "Enable Mockito JUnit 5 extension", pattern: "@ExtendWith\\(\\s*MockitoExtension\\.class\\s*\\)" },
      { label: "Cover invalid inputs with @ParameterizedTest", pattern: "@ParameterizedTest" },
      { label: "Inspect persisted values with ArgumentCaptor", pattern: "ArgumentCaptor<" },
      { label: "Verify payment is never called on invalid input", pattern: "verify\\([\\s\\S]*never\\(\\)" }
    ],
    solutionCode: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderCheckoutServiceTest {
    interface PaymentClient { boolean charge(String id, double amount); }
    interface OrderRepo { void save(String id, double amount); }

    static class OrderCheckoutService {
        private final PaymentClient payment;
        private final OrderRepo repo;
        OrderCheckoutService(PaymentClient payment, OrderRepo repo) {
            this.payment = payment;
            this.repo = repo;
        }
        boolean place(String id, double amount) {
            if (amount <= 0) throw new IllegalArgumentException("amount must be > 0");
            if (!payment.charge(id, amount)) return false;
            repo.save(id, amount);
            return true;
        }
    }

    @Mock PaymentClient payment;
    @Mock OrderRepo repo;
    @InjectMocks OrderCheckoutService service;

    @Test
    void shouldSaveOrderAfterSuccessfulCharge() {
        when(payment.charge("ORD-1", 49.99)).thenReturn(true);

        boolean ok = service.place("ORD-1", 49.99);

        assertTrue(ok);
        ArgumentCaptor<String> idCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Double> amountCaptor = ArgumentCaptor.forClass(Double.class);
        verify(repo).save(idCaptor.capture(), amountCaptor.capture());
        assertEquals("ORD-1", idCaptor.getValue());
        assertEquals(49.99, amountCaptor.getValue());
    }

    @ParameterizedTest
    @ValueSource(doubles = {0.0, -5.0, -100.0})
    void shouldRejectNonPositiveAmountsWithoutCharging(double invalidAmount) {
        assertThrows(IllegalArgumentException.class, () -> service.place("ORD-X", invalidAmount));
        verify(payment, never()).charge(anyString(), anyDouble());
        verify(repo, never()).save(anyString(), anyDouble());
    }
}`,
    solutionExplanation:
      "@ExtendWith(MockitoExtension.class) wires mocks fast without booting Spring. ArgumentCaptor verifies exact arguments passed to collaborators, @ParameterizedTest keeps boundary cases DRY, and verify(..., never()) proves no external payment side-effect fires when validation rejects input.",
    expectedOutput: "Tests run: 4, Failures: 0, Errors: 0, Skipped: 0",
    runLocally: "mvn test -Dtest=OrderCheckoutServiceTest"
  }
};
