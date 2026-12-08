import { Category, Question, SubTopic } from "../../types";

export const concurrencyExtrasQuestions: Question[] = [
  {
    id: "java-con-extra-1",
    question: "Explain all 6 Java Thread States (`Thread.State`), `start()` vs `run()`, Thread Priority, and User vs Daemon Threads.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Fundamentals",
    answer: {
      quickAnswer:
        "A Java thread moves through 6 states: `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, and `TERMINATED`. Always call `start()` to spawn a real thread (`run()` runs synchronously), and use daemon threads only for background work since the JVM exits without waiting for them.",
      whyItExists:
        "Calling `t.run()` by mistake executes tasks synchronously on the main thread with zero concurrency, while calling `setDaemon(true)` after `start()` crashes with `IllegalThreadStateException`. Knowing thread states and daemon rules prevents subtle startup and shutdown bugs.",
      whatItIs:
        "1. **The 6 `Thread.State` Enum Values**:\n  - **`NEW`**: `new Thread(task)` has been created, before `.start()` is invoked.\n  - **`RUNNABLE`**: `.start()` was called—Java combines both 'ready in OS queue' and 'currently running on a CPU core' into `RUNNABLE`.\n  - **`BLOCKED`**: Waiting specifically to acquire a `synchronized` monitor lock held by another thread.\n  - **`WAITING`**: Paused indefinitely until another thread notifies or unparks it (`Object.wait()`, `Thread.join()`, or `LockSupport.park()`).\n  - **`TIMED_WAITING`**: Paused for a bounded duration (`Thread.sleep(500)`, `wait(500)`, `tryLock(500, ms)`).\n  - **`TERMINATED`**: `run()` has finished or exited with an uncaught exception (cannot be restarted).\n\n2. **`start()` vs `run()`**:\n  - `thread.start()` asks the JVM and OS to allocate a new thread stack and invoke `run()` asynchronously.\n  - Calling `thread.run()` directly is just a normal method call on the current thread—no parallelism happens.\n\n3. **User vs Daemon Threads & Priority**:\n  - **User threads** keep the JVM alive until they finish. **Daemon threads** (`setDaemon(true)` before `start()`) run background work like GC and terminate immediately when the last user thread exits.\n  - **Thread priority (`1`–`10`)** is only an advisory hint that modern OS schedulers largely ignore.",
      mentalModel:
        "`start()` hires a new worker and gives them their own desk; `run()` just reads the instructions aloud yourself. **User threads** keep the store open until every customer leaves; **Daemon threads** (the night janitors) shut down the moment the last customer walks out.",
      flowDiagram: {
        title: "Java Thread Lifecycle (6 Thread.State Enum Values)",
        subtitle: "Transitions from `new Thread()` to `TERMINATED`",
        steps: [
          { step: 1, title: "NEW", desc: "new Thread(task) allocated — start() not called yet", icon: "🐣" },
          { step: 2, title: "RUNNABLE", desc: "Ready or actively running on OS CPU (Thread.start() runs here)", icon: "🏃", highlight: true },
          { step: 3, title: "BLOCKED / WAITING / TIMED_WAITING", desc: "Waiting on monitor lock (BLOCKED), wait()/join()/park() (WAITING), or sleep(ms) (TIMED_WAITING)", icon: "⏸️" },
          { step: 4, title: "TERMINATED", desc: "run() returned or uncaught exception terminated thread (cannot re-start!)", icon: "🏁" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `public class ThreadBasics {
    public static void main(String[] args) {
        Thread bgCleanup = new Thread(() -> {
            System.out.println("Running on: " + Thread.currentThread().getName());
        }, "cleanup-worker");

        bgCleanup.setDaemon(true); // MUST be set BEFORE start()!
        bgCleanup.setPriority(Thread.MIN_PRIORITY); // Advisory hint to OS only (1..10)
        bgCleanup.start(); // Spawns OS thread; calling bgCleanup.start() a 2nd time throws IllegalThreadStateException!
    }
}`,
        explanation:
          "Configure `setDaemon(true)` before calling `start()`, and note that Java maps both OS `READY` and `RUNNING` states to `Thread.State.RUNNABLE`."
      },
      tradeoffs:
        "• **Advantages of Daemon threads**: Cleanly stops background monitoring or GC threads from blocking JVM shutdown.\n• **Pitfalls**: Daemon threads can be killed abruptly mid-execution (skipping `finally` blocks) when user threads exit—never write database commits or file writes in a daemon thread without graceful shutdown coordination. Also never depend on `Thread.setPriority()` for correctness.",
      usedInProduction:
        "Java 21 Virtual Threads (`Thread.ofVirtual()`) are always Daemon threads by specification; production `ThreadFactory` implementations explicitly name threads and set user vs daemon behavior.",
      importantTakeaways: [
        "Calling `t.run()` executes synchronously on the caller's thread (`main`); always call `t.start()`.",
        "`BLOCKED` means waiting on a `synchronized` monitor lock; `WAITING` means `wait()`, `join()`, or `LockSupport.park()`.",
        "Call `setDaemon(true)` before `start()`, and never use daemon threads for unguarded I/O writes."
      ],
      followUpQuestions: [
        {
          "question": "What happens if a `Callable` throws an exception inside `ExecutorService.submit()` vs `execute()`?",
          "answer": "`submit()` catches any thrown exception and stores it inside the returned `Future` (rethrown wrapped in `ExecutionException` when you call `.get()`), whereas `execute()` sends uncaught exceptions straight to the thread's `UncaughtExceptionHandler`."
        },
        {
          "question": "Are Virtual Threads (Java 21) User threads or Daemon threads?",
          "answer": "Virtual Threads are always Daemon threads (`setDaemon(false)` throws `IllegalArgumentException`). Always call `.join()`, close `Executors.newVirtualThreadPerTaskExecutor()`, or use `StructuredTaskScope` so `main()` waits for them to finish."
        }
      ],
      relatedTopics: [
        { title: "Virtual Threads (Project Loom) vs Platform Threads", id: "java-17-loom-1" },
        { title: "How to Prevent & Diagnose Deadlocks", id: "jc-con-2" }
      ]
    }
  },
  {
    id: "java-con-extra-2",
    question: "Compare **Deadlock vs Livelock vs Starvation**, and explain **Object-Level Lock vs Class-Level Lock** in `synchronized`.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "Deadlock freezes threads (`0%` CPU), Livelock spins them politely without progress (`100%` CPU), and Starvation keeps a thread waiting while others cut ahead. Instance `synchronized` locks the object (`this`), while `static synchronized` locks the shared `Class`.",
      whyItExists:
        "Mixing `static synchronized` and instance `synchronized` methods on the same class looks thread-safe, yet they lock two completely separate monitors (`MyClass.class` vs `this`). Knowing lock scopes and liveness failures prevents silent data races and hangs.",
      whatItIs:
        "1. **The Three Thread Liveness Failures**:\n  - **Deadlock**: Two or more threads block forever (`BLOCKED` or `WAITING`), each holding one lock while waiting for another held by the peer.\n  - **Livelock**: Threads are not blocked—they stay `RUNNABLE` and keep reacting to each other (such as two threads repeatedly backing off `tryLock()` at the exact same instant), burning CPU with zero forward progress. Fix it with randomized retry jitter.\n  - **Starvation**: One thread never gets CPU or lock access because greedy higher-priority or non-fair threads keep jumping ahead.\n\n2. **Object-Level Lock vs Class-Level Lock**:\n  - **Object-Level Lock (`synchronized void work()` or `synchronized (this)`)**: Acquires the monitor attached to that specific instance. Two threads on `objA` and `objB` run in parallel; two threads on the same `objA` take turns.\n  - **Class-Level Lock (`static synchronized void globalWork()` or `synchronized (MyClass.class)`)**: Acquires the single monitor on the `Class<?>` object in Metaspace—serializing across ALL instances of that class.\n  - **Key rule**: Object locks and Class locks are separate monitors and **never block each other**. For cleaner encapsulation, synchronize on a `private final Object lock = new Object()`.",
      mentalModel:
        "Object-Level Lock is the key to Room #101 (`instance1` and `instance2` each have their own key and don't block each other). Class-Level Lock is the single master key for the entire building (`Class.class`), shared across every room.",
      comparisonTable: {
        title: "Deadlock vs Livelock vs Starvation",
        headers: ["Failure Mode", "Thread State", "CPU Usage", "Typical Fix"],
        rows: [
          ["Deadlock", "`BLOCKED` / `WAITING`", "0% (frozen)", "Consistent global lock ordering, `tryLock(timeout)`"],
          ["Livelock", "`RUNNABLE`", "High (100% spinning)", "Randomized backoff / jitter before retrying"],
          ["Starvation", "`RUNNABLE` / `WAITING`", "Normal for lucky threads", "Fair locks (`new ReentrantLock(true)`), bounded queues"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `public class LockScopes {
    private final Object privateLock = new Object(); // Preferred over synchronized(this)!

    // 1. Object-level lock: T1 on objA and T2 on objB run in parallel!
    public synchronized void instanceWork() {}

    // 2. Class-level lock: T1 and T2 serialize EVEN on different instances (objA & objB)!
    // NOTE: Does NOT block instanceWork() because Class lock != Object lock!
    public static synchronized void staticGlobalWork() {}

    public void saferLock() {
        synchronized (privateLock) { /* External code cannot hijack this lock! */ }
    }
}`,
        explanation:
          "Using a `private final Object privateLock` stops external callers from accidentally running `synchronized(yourService)` and deadlocking your internal locks."
      },
      tradeoffs:
        "• **Advantages of private lock objects**: Prevents external lock hijacking.\n• **Pitfalls of fair locks**: `new ReentrantLock(true)` prevents starvation with strict FIFO ordering, but reduces throughput significantly because queued threads must context-switch instead of barging.",
      usedInProduction:
        "Distributed retry storms behave like Livelock and are fixed in production with Exponential Backoff + Full Jitter (`ThreadLocalRandom`).",
      importantTakeaways: [
        "Object lock (`this`) and Class lock (`MyClass.class`) are two distinct monitors and never exclude each other.",
        "Deadlock freezes threads at 0% CPU; Livelock spins `RUNNABLE` threads without progress.",
        "Synchronize on `private final Object` fields rather than `this`, `String` literals, or boxed `Integer`s."
      ],
      followUpQuestions: [
        {
          "question": "Why shouldn't you ever synchronize on a `String` literal (`synchronized (\"LOCK\")`) or boxed `Integer`?",
          "answer": "Because `String` literals and small boxed `Integer` values (`-128..127`) are pooled and shared across the entire JVM. Completely unrelated classes or libraries locking on the same literal string will unexpectedly block or deadlock each other."
        },
        {
          "question": "How do you inspect a live deadlocked JVM in production?",
          "answer": "Run `jcmd <pid> Thread.print` or `jstack <pid>`. HotSpot checks monitor and `ReentrantLock` cycles automatically and appends `Found 1 Java-level deadlock:` with exact thread stacks and lock addresses."
        }
      ],
      relatedTopics: [
        { title: "How does synchronized work internally?", id: "jc-con-1" },
        { title: "ReentrantLock vs Synchronized", id: "java-17-conc-2" }
      ]
    }
  }
];

export const jvmJitQuestions: Question[] = [
  {
    id: "java-jvm-extra-1",
    question: "How does HotSpot **JIT Compilation** (`C1` vs `C2` Tiered Compilation, Method Inlining, OSR) and **Escape Analysis / TLAB** make Java nearly as fast as C++?",
    difficulty: "Hard",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "HotSpot starts by interpreting bytecode for fast startup, then compiles hot methods with C1 and C2 JIT compilers into optimized native machine code. Combined with method inlining and Escape Analysis, temporary objects can live in CPU registers instead of the Heap.",
      whyItExists:
        "Knowing how JIT warmup and Escape Analysis work explains why Java services show higher tail latency right after startup until warmed up, and why small immutable wrapper objects like `Point` or `Optional` often cost zero Heap memory at runtime.",
      whatItIs:
        "1. **Tiered Compilation (Levels 0 to 4)**:\n  - **Tier 0 (Interpreter)**: Executes `.class` bytecode immediately on startup while collecting call counts and runtime type profiles.\n  - **Tier 1–3 (C1 Client Compiler)**: Quickly compiles warm methods into native code while continuing to gather detailed branch and type statistics.\n  - **Tier 4 (C2 Server Compiler)**: Once a method or loop crosses hot thresholds (~10,000 invocations), C2 generates aggressively optimized machine code—inlining small methods, unrolling loops, and assuming the most common runtime subclass.\n\n2. **On-Stack Replacement (OSR) & Deoptimization**:\n  - If a single long `for` loop gets hot before its method ever returns, OSR compiles the loop mid-execution and swaps the running stack frame to native code.\n  - If a new subclass later breaks C2's type assumption, an **Uncommon Trap** safely deoptimizes back to the interpreter.\n\n3. **TLAB & Escape Analysis**:\n  - **TLAB (Thread-Local Allocation Buffer)**: Gives every thread its own small slice of Eden so `new` is a lock-free pointer bump.\n  - **Escape Analysis + Scalar Replacement**: If C2 proves an object like `new Point(x, y)` never escapes the method or thread, it skips Heap allocation completely and places `x` and `y` in CPU registers (and removes unshared `synchronized` locks via **Lock Elision**).",
      mentalModel:
        "Java acts like a race engineer watching every lap: cold paths walk smoothly through the interpreter, and once a loop runs thousands of times, C2 custom-machines dedicated CPU assembly for your exact runtime data types.",
      internalWorking:
        "1. HotSpot tracks two counters per method: an invocation counter and a loop back-edge counter.\n2. Hot methods under 325 bytecode bytes (or trivial getters under 35 bytes) are inlined directly into callers by C2, eliminating call overhead and unlocking Escape Analysis across method boundaries.",
      flowDiagram: {
        title: "HotSpot Tiered JIT Compilation & Escape Analysis Pipeline",
        subtitle: "Adaptive optimization from interpreted bytecode to register-allocated machine code",
        steps: [
          { step: 1, title: "Tier 0: Bytecode Interpreter", desc: "Fast startup; collects branch/type profiling stats", icon: "🐢" },
          { step: 2, title: "Tier 1–3: C1 Compiler", desc: "Quick native compile + ongoing call-site profiling", icon: "⚙️" },
          { step: 3, title: "Tier 4: C2 Optimizing Compiler", desc: "Inlines hot calls, Scalar Replacement (Escape Analysis), SIMD vectorization", icon: "🚀", highlight: true },
          { step: 4, title: "Deoptimization Trap (Uncommon Trap)", desc: "If a new subclass invalidates monomorphic guess, safely falls back to Interpreter", icon: "🔄" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `record Point(int x, int y) {}

public class EscapeAnalysisDemo {
    public static long computeHotLoop() {
        long sum = 0;
        for (int i = 0; i < 10_000_000; i++) {
            // Point NEVER escapes this method -> C2 Scalar Replacement allocates
            // p.x and p.y directly in CPU registers (0 Heap allocations, 0 GC!)
            Point p = new Point(i, i + 1);
            sum += p.x() + p.y();
        }
        return sum;
    }
}`,
        explanation:
          "With Escape Analysis and Scalar Replacement enabled (`-XX:+DoEscapeAnalysis`), allocating `Point` 10 million times triggers zero GC cycles once C2 compiles the loop mid-flight via OSR."
      },
      tradeoffs:
        "• **Advantages**: Runtime profile-guided C2 optimizations often beat static ahead-of-time compilation on long-running server workloads.\n• **Pitfalls**: Requires several seconds of warmup traffic before reaching peak speed—mitigate cold starts with readiness warmup probes, **AppCDS**, or **GraalVM Native Image** (which trades peak C2 throughput for millisecond startup).",
      usedInProduction:
        "Inspecting JIT logs with `-XX:+PrintCompilation` or JITWatch to verify hot serialization and pricing methods stay small enough (`< 325` bytecode bytes) to inline.",
      importantTakeaways: [
        "C1 compiles quickly for warmup; C2 uses runtime profiling for peak throughput via method inlining and loop optimizations.",
        "TLAB gives each thread a private slice of Eden so object allocation is lock-free.",
        "Escape Analysis enables Scalar Replacement (0 Heap allocations for non-escaping objects) and Lock Elision."
      ],
      followUpQuestions: [
        {
          "question": "What is On-Stack Replacement (OSR) in HotSpot JIT?",
          "answer": "When a long-running `for` loop becomes hot before its enclosing method returns, OSR compiles just the loop body mid-flight and transitions the running stack frame seamlessly into optimized native machine code."
        },
        {
          "question": "How does GraalVM Native Image trade-off compare against HotSpot C2 JIT?",
          "answer": "GraalVM Native Image compiles Ahead-Of-Time for millisecond startup and tiny memory footprint (ideal for AWS Lambda/serverless), while HotSpot C2 usually reaches higher peak throughput on long-running microservices thanks to runtime speculative profiling."
        }
      ],
      relatedTopics: [
        { title: "AppCDS, Metaspace & JVM Architecture", id: "java-17-arch-1" },
        { title: "Dynamic Method Dispatch (vtable & Inlining)", id: "java-oop-13" }
      ]
    }
  }
];

export const additionalJavaTopicsCategory: Category = {
  id: "additional-java-topics",
  title: "Generics, Reflection, Annotations, Enum, JDBC & NIO",
  icon: "🧰",
  subTopics: [
    {
      id: "java-reflection-annotations-enums",
      title: "Reflection, Custom Annotations & Enum Internals",
      questions: [
        {
          id: "java-adv-1",
          question: "How does Java Reflection work internally, what are its real use cases (Spring/Jackson), and what are its security & performance risks?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "Reflection lets Java code inspect and call classes, fields, and methods dynamically at runtime using metadata stored in Metaspace. Frameworks like Spring and Jackson rely on it, though it adds runtime overhead and faces strict module access limits in Java 17+.",
            whyItExists:
              "Frameworks like Spring Boot and Jackson don't know your class names when they are compiled. Reflection lets them discover annotations, wire dependencies, and serialize JSON fields dynamically—while also explaining why Java 17+ apps sometimes need `--add-opens` flags or Spring AOT.",
            whatItIs:
              "1. **How Reflection Works Step by Step**:\n  - When the JVM loads a class, it stores class structure (fields, constructors, annotations, method signatures) in native **Metaspace** and exposes a `Class<?>` mirror object.\n  - Through `java.lang.reflect`, code calls `clazz.getDeclaredFields()`, `getDeclaredMethod()`, or `getConstructor().newInstance()` to inspect or invoke members by name at runtime.\n\n2. **Real-World Framework Uses**:\n  - **Spring IoC**: Scans `@Component` classes, inspects constructors for `@Autowired`, and builds `@Transactional` dynamic proxies.\n  - **Jackson / Hibernate**: Reads and sets private fields directly when mapping JSON or SQL rows into Java objects.\n\n3. **Performance & Java 17+ Security Risks**:\n  - **Performance**: `Method.invoke()` checks access permissions and boxes primitives, making uncached reflection slower and harder for JIT to inline.\n  - **Strong Encapsulation (Java 16/17+)**: Calling `setAccessible(true)` on internal JDK fields throws `InaccessibleObjectException` unless explicitly permitted via `--add-opens`.",
            mentalModel:
              "Normally Java compiles against a sealed blueprint whose structure is fixed ahead of time. Reflection pulls that blueprint back out at runtime with X-ray goggles so frameworks can wire beans or read JSON fields dynamically.",
            internalWorking:
              "1. HotSpot generates reflection metadata from the JVM's `Klass` structure in Metaspace.\n2. In modern JDKs (Java 18+, JEP 416), `Method.invoke()` delegates internally to `MethodHandles` (`MethodHandleAccessorFactory`) instead of spinning custom bytecode classes, allowing JIT to optimize cached handles much better.",
            codeDemo: {
              language: "java",
              code: `import java.lang.reflect.*;

public class ReflectionDemo {
    static class SecretBox {
        private final String token = "revizo-secret";
    }

    public static void main(String[] args) throws Exception {
        SecretBox box = new SecretBox();
        Field f = SecretBox.class.getDeclaredField("token");
        f.setAccessible(true); // Blocked across encapsulated JDK modules in Java 17+!
        System.out.println("Reflected value: " + f.get(box));
    }
}`,
              explanation:
                "Calling `setAccessible(true)` bypasses `private` checks within your own module, but throws `InaccessibleObjectException` on encapsulated JDK internals in Java 17+."
            },
            tradeoffs:
              "• **Advantages**: Enables flexible dependency injection, ORM mapping, and serialization without manual boilerplate.\n• **Pitfalls**: Bypasses compile-time type checks, slows startup if scanning large classpaths, and complicates GraalVM Native Image builds—for hot paths, prefer cached `MethodHandles` or compile-time code generation (MapStruct, Lombok, Spring AOT).",
            usedInProduction:
              "Spring IoC scans classes using ASM bytecode readers (without loading every class first) and caches reflection handles; MapStruct replaces slow reflection bean copiers with compile-time getter/setter calls.",
            importantTakeaways: [
              "`Class.forName` loads and runs `static {}` initializers; `ClassLoader.loadClass` defers initialization until first active use.",
              "Java 17+ blocks `setAccessible(true)` into internal JDK classes unless `--add-opens` is specified.",
              "Use MapStruct or Spring AOT instead of runtime reflection on startup- or latency-critical paths."
            ],
            followUpQuestions: [
              {
                "question": "How do Spring Boot 3 AOT & GraalVM avoid slow runtime Reflection?",
                "answer": "Spring AOT inspects `@Configuration` and `@Autowired` annotations at **build time** and generates plain Java `BeanDefinition` factory code, eliminating classpath scanning and most reflection at startup."
              },
              {
                "question": "Difference between `getMethods()` and `getDeclaredMethods()` in Reflection?",
                "answer": "`getMethods()` returns only `public` methods, including inherited ones from superclasses and interfaces. `getDeclaredMethods()` returns methods of all visibility levels (`private`, `protected`, package, `public`) declared directly on that class, excluding inherited ones."
              }
            ],
            relatedTopics: [
              { title: "JPMS Strong Encapsulation (--add-opens)", id: "java-17-mod-1" },
              { title: "Custom Annotations (@Target, @Retention)", id: "java-adv-2" }
            ]
          }
        },
        {
          id: "java-adv-2",
          question: "How do Java Annotations work (`@Target`, `@Retention`, `@Inherited`, `@Repeatable`), and how do you build a Custom Runtime Annotation?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "Annotations (`@interface`) attach declarative metadata to code without executing logic themselves. Meta-annotations like `@Target` (where it sits) and `@Retention` (source, class bytecode, or runtime) tell compilers and frameworks when to read them.",
            whyItExists:
              "Annotations power modern Java frameworks like Spring (`@Transactional`), Jackson (`@JsonProperty`), and Lombok (`@Getter`). Understanding `@Target` and `@Retention` reveals how custom `@AuditLog` or `@RateLimited` behaviors work without magic.",
            whatItIs:
              "1. **Annotations Are Passive Metadata**:\n  - Declaring `@RateLimited` on a method does nothing on its own; either `javac` (compile time) or a runtime scanner like Spring AOP reads the label and applies behavior.\n\n2. **Key Meta-Annotations**:\n  - **`@Target`**: Restricts placement (`ElementType.METHOD`, `TYPE`, `FIELD`, `PARAMETER`).\n  - **`@Retention`**: Controls lifespan—`SOURCE` (discarded by `javac`, e.g., `@Override`, Lombok), `CLASS` (default—stored in `.class` file but invisible to Reflection), or `RUNTIME` (retained by the JVM for Reflection and Spring AOP).\n  - **`@Inherited`**: Copies a class-level annotation onto subclasses (does not copy interface or method annotations).\n  - **`@Repeatable`**: Allows applying the same annotation multiple times on one element using a container annotation.\n\n3. **Building a Custom Runtime Annotation**:\n  - Define `@Retention(RetentionPolicy.RUNTIME)` + `@Target(ElementType.METHOD)` on `@interface RateLimited`, then read it via `method.getAnnotation(RateLimited.class)` or a Spring `@Aspect`.",
            mentalModel:
              "An annotation is a color-coded sticker on a shipping box—the sticker itself doesn't move the box; either the packing machine at compile time (`javac`) or the inspector at runtime (Spring AOP) reads the sticker and acts on it.",
            codeDemo: {
              language: "java",
              code: `import java.lang.annotation.*;

@Target(ElementType.METHOD)           // Allowed only on methods
@Retention(RetentionPolicy.RUNTIME)   // Preserved in .class & readable via Reflection!
@interface RateLimited {
    int maxPerMinute() default 60;
}

public class CustomAnnotationDemo {
    @RateLimited(maxPerMinute = 10)
    public void callApi() {}

    public static void main(String[] args) throws Exception {
        var m = CustomAnnotationDemo.class.getMethod("callApi");
        RateLimited rl = m.getAnnotation(RateLimited.class);
        if (rl != null) System.out.println("Limit: " + rl.maxPerMinute()); // 10
    }
}`,
              explanation:
                "Because the default retention policy is `RetentionPolicy.CLASS`, omitting `@Retention(RetentionPolicy.RUNTIME)` causes `getAnnotation(...)` to silently return `null` at runtime."
            },
            tradeoffs:
              "• **Advantages**: Keeps cross-cutting concerns (transactions, caching, auditing) declarative and clean.\n• **Pitfalls**: Annotation attributes only support compile-time constants (primitives, `String`, `Class`, `enum`, other annotations, or 1D arrays) and never allow `null` defaults.",
            usedInProduction:
              "Spring AOP custom `@AuditLog`, `@RateLimited`, and `@Idempotent` aspects that intercept controller or service calls transparently.",
            importantTakeaways: [
              "Always add `@Retention(RetentionPolicy.RUNTIME)` if Reflection or Spring AOP needs to read your annotation.",
              "Always specify `@Target(...)` so developers don't misplace a method annotation onto a field or class.",
              "`@Inherited` applies only to class-level annotations inherited by subclasses—not interfaces or methods."
            ],
            followUpQuestions: [
              {
                "question": "Why does Spring `@Transactional` on a private method silently do nothing if using standard Spring AOP?",
                "answer": "Standard Spring AOP wraps beans in runtime JDK or CGLIB proxies that can only intercept external calls arriving on `public` (or non-final `protected`) methods—calls to `private` methods or same-class `this.helper()` self-invocations bypass the proxy completely."
              },
              {
                "question": "Can custom Annotations inherit fields or extend another annotation?",
                "answer": "No. Every `@interface` implicitly extends `java.lang.annotation.Annotation` and cannot extend another annotation or class; it can only declare compile-time constant attribute methods."
              }
            ],
            relatedTopics: [
              { title: "How Java Reflection Works", id: "java-adv-1" },
              { title: "Spring AOP Proxies & Self-Invocation", id: "sb-aop-1" }
            ]
          }
        },
        {
          id: "java-adv-3",
          question: "How do Java `enum`s work internally (methods, constructors, `EnumSet`), and why is an Enum the safest Singleton?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "The Java compiler turns an `enum` into a `final class` extending `Enum<E>` with `public static final` instances and a `private` constructor. Because the JVM blocks reflection and serialization from creating duplicate constants, an `enum` makes a bulletproof Singleton.",
            whyItExists:
              "Unlike C/C++ integer constants, Java `enum`s are type-safe objects that can carry fields, constructors, and polymorphic behavior—while natively preventing the thread, reflection, and serialization bugs that break traditional Singletons.",
            whatItIs:
              "1. **How `javac` Compiles an `enum`**:\n  - `enum Status { OPEN, CLOSED }` compiles into `final class Status extends Enum<Status>`.\n  - Each constant (`OPEN`, `CLOSED`) becomes a `public static final Status` field instantiated once inside a `static {}` block, using a strictly `private` constructor.\n\n2. **Rich Methods & Constant-Specific Behavior**:\n  - Enum constants can hold fields (like `rate`), implement interfaces, and override abstract methods per constant—creating compact, closed Strategy patterns.\n\n3. **Why an Enum Is the Safest Singleton**:\n  - **Thread-safe**: Initialized atomically by the JVM during class loading.\n  - **Reflection-proof**: `Constructor.newInstance()` throws `IllegalArgumentException: Cannot reflectively create enum objects`.\n  - **Serialization-proof**: Java serialization writes only the constant's name and looks up the exact existing instance on read, never calling a constructor.\n\n4. **`EnumSet` & `EnumMap`**:\n  - `EnumSet` packs constants into a single `long` bit-vector (up to 64 constants), making membership checks vastly faster and smaller than `HashSet`.",
            mentalModel:
              "A Java `enum` is not just an integer label—it is a sealed roster of pre-built singleton objects guarded by the JVM so nobody can clone, reflect, or deserialize an extra copy.",
            internalWorking:
              "1. `javac` synthesizes two static methods on every enum: `values()` (returning a fresh clone of the internal `$VALUES` array) and `valueOf(String name)`.\n2. `Enum.clone()` throws `CloneNotSupportedException`, and `ObjectInputStream` handles `TC_ENUM` tags by calling `Enum.valueOf()` instead of allocating a new object.",
            codeDemo: {
              language: "java",
              code: `public enum FeePolicy {
    STANDARD(0.02) {
        @Override public long compute(long cents) { return Math.round(cents * rate); }
    },
    ENTERPRISE(0.005) {
        @Override public long compute(long cents) { return Math.max(50, Math.round(cents * rate)); }
    };

    protected final double rate;
    FeePolicy(double rate) { this.rate = rate; } // Implicitly private!
    public abstract long compute(long cents);
}

// Bulletproof Singleton (immune to Reflection, Serialization, Multi-threading)
enum MetricsRegistry {
    INSTANCE;
    public void record(String key) { /* ... */ }
}`,
              explanation:
                "Each `FeePolicy` constant overrides `compute()` cleanly, while `MetricsRegistry.INSTANCE` gives a zero-boilerplate, reflection-proof Singleton."
            },
            tradeoffs:
              "• **Advantages**: Type safety, null-safe `==` comparisons, built-in Singleton armor, and ultra-fast `EnumSet`/`EnumMap` collections.\n• **Pitfalls**: Because `enum` already extends `java.lang.Enum`, it cannot extend another class (though it can implement interfaces), and it isn't lazy-loaded with constructor parameters like Spring DI beans.",
            usedInProduction:
              "HTTP status codes, order state-machine transitions, closed fee/tax calculation policies, and JVM-wide pure-Java Singletons.",
            importantTakeaways: [
              "Enum constructors are always `private` (explicit `public` or `protected` fails to compile).",
              "Compare enums with `==` directly—it is compile-time type-checked and never throws `NullPointerException`.",
              "Prefer `EnumSet` and `EnumMap` over `HashSet`/`HashMap` when keys are enum constants."
            ],
            followUpQuestions: [
              {
                "question": "Why does Java `switch` on `Enum` compile safely without exposing `ordinal()` bugs across deploys?",
                "answer": "Always persist or serialize enums by `.name()` (string value) in databases and JSON—never `.ordinal()`, because inserting a new enum constant in the middle shifts every subsequent ordinal integer silently."
              },
              {
                "question": "Can an `enum` implement an `interface`?",
                "answer": "Yes. An `enum` can implement one or more interfaces (`enum TaxRule implements Calculator`), allowing all constants to share a contract or each constant to specialize it."
              }
            ],
            relatedTopics: [
              { title: "Singleton Safety: DCL vs Enum vs Bill Pugh", id: "jc-pat-1" },
              { title: "EnumMap & Specialized Maps", id: "java-col-14" }
            ]
          }
        }
      ]
    },
    {
      id: "java-generics-jdbc-nio",
      title: "Generics Edge Cases, JDBC Performance & Java NIO vs I/O",
      questions: [
        {
          id: "java-adv-4",
          question: "Deep-dive Java Generics: Invariance (`List<Object>` vs `List<String>`), Unbounded/Upper/Lower Wildcards, and Type Erasure limitations.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Unlike arrays, Java generics are invariant—`List<String>` is not a subtype of `List<Object>`, catching mixed-type bugs at compile time. Use `? extends T` to read safely, `? super T` to write safely, and remember Type Erasure removes generic types at runtime.",
            whyItExists:
              "Java arrays allow assigning a `String[]` to `Object[]`, which compiles cleanly and then crashes at runtime with `ArrayStoreException` if you insert an `Integer`. Generics close that safety hole at compile time while wildcards (`PECS`) keep reusable APIs flexible.",
            whatItIs:
              "1. **Arrays (Covariant) vs Generics (Invariant)**:\n  - `Object[] arr = new String[2]; arr[0] = 42;` compiles and crashes at runtime.\n  - `List<Object> list = new ArrayList<String>();` fails at compile time because `List<String>` is not a subtype of `List<Object>`.\n\n2. **Wildcards & the PECS Rule (Producer Extends, Consumer Super)**:\n  - **`? extends T` (Upper Bounded / Producer)**: Reads out values as `T` (`for (Number n : src)`), but you cannot add elements (except `null`) because the list might actually be a `List<Double>`.\n  - **`? super T` (Lower Bounded / Consumer)**: Accepts adding `T` (`dest.add(item)`), while reading returns only `Object` because the list might be a `List<Object>`.\n  - **`List<?>` (Unbounded)**: Used when only `size()`, `clear()`, or `Object` operations are needed.\n\n3. **Type Erasure Limitations**:\n  - At compile time, `javac` replaces `T` with `Object` (or its bound like `Number`) and inserts casts.\n  - Because `T` no longer exists at runtime, you cannot run `new T()`, `new T[10]`, `x instanceof List<String>`, or use primitives like `List<int>`.",
            mentalModel:
              "Arrays trust you at compile time and blow up at runtime if you put an `Integer` in a `String[]`. Generics lock the cage door at compile time (`List<Object> != List<String>`), and wildcards (`? extends` / `? super`) give you safe read-only or write-only hatches.",
            internalWorking:
              "1. During compilation, `javac` erases type parameters (`List<String>` becomes raw `List`), inserts bytecode `checkcast` instructions at read sites, and generates synthetic bridge methods when a subclass overrides a generic method with a concrete parameter type.\n2. To instantiate `T` at runtime despite erasure, pass a `Class<T>` type token or a `Supplier<T>` factory.",
            codeDemo: {
              language: "java",
              code: `import java.util.*;

public class GenericsInvarianceAndWildcards {
    // Copy from Producer (extends) into Consumer (super) -> JDK Collections.copy pattern!
    public static <T> void copy(List<? super T> dest, List<? extends T> src) {
        for (T item : src) {
            dest.add(item); // Safe read T from src; safe write T into dest!
        }
    }

    public static void main(String[] args) {
        List<Integer> ints = List.of(1, 2, 3);
        List<Number> nums = new ArrayList<>();
        copy(nums, ints); // Integer extends Number -> Number is super of Integer!
        System.out.println(nums); // [1, 2, 3]
    }
}`,
              explanation:
                "`src` produces `T` (`? extends T`) and `dest` consumes `T` (`? super T`), matching the exact signature of `Collections.copy()`."
            },
            tradeoffs:
              "• **Advantages**: Catches type mismatches at compile time and preserves backward compatibility with pre-Java 5 bytecode.\n• **Pitfalls**: Type Erasure prevents runtime `new T()`, `instanceof List<String>`, and primitive type arguments (`List<int>`)—work around `new T()` by passing `Class<T>` or `Supplier<T>`.",
            usedInProduction:
              "`Stream.map(Function<? super T, ? extends R>)`, `Collections.copy()`, and Spring `ParameterizedTypeReference<List<Order>>` (anonymous subclass trick capturing generic types for Jackson/RestClient).",
            importantTakeaways: [
              "Arrays are covariant and reified; Generics are invariant and type-erased.",
              "Remember PECS: Producer Extends (`? extends T` to read), Consumer Super (`? super T` to write).",
              "You cannot do `new T()`, `T[]`, or `instanceof List<String>` because type arguments are erased at compile time."
            ],
            followUpQuestions: [
              {
                "question": "Why do `List<Integer>` and `List<String>` share the exact same `.getClass()` at runtime?",
                "answer": "Type Erasure removes compile-time type arguments when generating `.class` bytecode, so at runtime both are simply `ArrayList.class` (`new ArrayList<Integer>().getClass() == new ArrayList<String>().getClass()` is `true`)."
              },
              {
                "question": "What is 'Heap Pollution' with Generics and Varargs (`@SafeVarargs`)?",
                "answer": "Because varargs (`List<String>... items`) compile into an array (`List[]`), mixing raw types or arrays can put a `List<Integer>` into a `List<String>[]` slot and trigger a delayed `ClassCastException` later. Annotate varargs helpers that only read elements safely with `@SafeVarargs`."
              }
            ],
            relatedTopics: [
              { title: "Type Erasure & Synthetic Bridge Methods", id: "jc-gen-1" },
              { title: "PECS Cheat Sheet (? extends vs ? super)", id: "jc-gen-2" }
            ]
          }
        },
        {
          id: "java-adv-5",
          question: "Compare `Statement` vs `PreparedStatement` vs `CallableStatement` in JDBC, plus Batching, FetchSize & Connection Pooling.",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "`Statement` runs raw SQL strings and is vulnerable to SQL Injection. `PreparedStatement` pre-compiles parameterized SQL (`?`) to block SQL Injection and enable query-plan caching and batching, while `CallableStatement` calls stored procedures.",
            whyItExists:
              "String-concatenating user input into a `Statement` opens your database to SQL Injection attacks, and opening fresh TCP database connections per request takes tens of milliseconds. Understanding `PreparedStatement`, batching, `fetchSize`, and HikariCP keeps JDBC services fast and secure.",
            whatItIs:
              "1. **`Statement` vs `PreparedStatement` vs `CallableStatement`**:\n  - **`Statement`**: Sends raw SQL text every time. Safe only for static DDL like `CREATE TABLE` with zero user input.\n  - **`PreparedStatement`**: Uses `?` placeholders so the database parses the SQL structure separately from parameter values—eliminating SQL Injection, caching execution plans, and supporting bulk batching (`addBatch()` / `executeBatch()`).\n  - **`CallableStatement`**: Invokes database stored procedures (`{call sp(?)}`) with `IN`/`OUT` parameters.\n\n2. **Throughput Tuning (`Batch`, `FetchSize`, `HikariCP`)**:\n  - **JDBC Batching**: Turn off `autoCommit`, queue rows with `addBatch()`, and flush every ~500 rows with `executeBatch()` (enable `rewriteBatchedStatements=true` on MySQL or `reWriteBatchedInserts=true` on Postgres).\n  - **Streaming Large Reads (`fetchSize`)**: Set `ps.setFetchSize(1000)` with `autoCommit=false` in Postgres so huge `SELECT` queries stream in chunks instead of loading millions of rows into Heap at once.\n  - **Connection Pooling (HikariCP)**: Keeps warm TCP/TLS database connections ready so queries borrow a connection in microseconds instead of ~20–50 ms per handshake.",
            mentalModel:
              "`Statement` lets users write directly inside your SQL contract sentence (allowing `' OR 1=1`). `PreparedStatement` locks the contract template first and drops user values into sealed data boxes.",
            comparisonTable: {
              title: "Statement vs PreparedStatement vs CallableStatement",
              headers: ["Interface", "Use Case", "SQL Injection Safe?", "Performance / Plan Cache"],
              rows: [
                ["Statement", "Static DDL (`CREATE TABLE`) without params", "NO (unsafe with user input)", "Parses & plans SQL every call"],
                ["PreparedStatement", "Parameterized OLTP queries & batch inserts", "YES (parameter binding)", "Pre-compiled plan reused across runs"],
                ["CallableStatement", "Stored procedures (`{call sp(?)}`) with OUT params", "YES (when parameterized)", "Stored-proc execution plan cached in DB"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `import java.sql.*;
import java.util.List;

public class JdbcBatchExample {
    public void bulkInsert(Connection conn, List<String> emails) throws SQLException {
        conn.setAutoCommit(false); // Single commit for entire batch!
        String sql = "INSERT INTO subscribers(email) VALUES (?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            int count = 0;
            for (String email : emails) {
                ps.setString(1, email);
                ps.addBatch();
                if (++count % 500 == 0) ps.executeBatch();
            }
            ps.executeBatch();
            conn.commit();
        } catch (SQLException ex) {
            conn.rollback();
            throw ex;
        }
    }
}`,
              explanation:
                "Disabling `autoCommit` and flushing `executeBatch()` every 500 rows (with `rewriteBatchedStatements=true` / `reWriteBatchedInserts=true`) cuts 10,000 individual network round-trips down to 20 batch bursts."
            },
            tradeoffs:
              "• **Advantages**: Prevents SQL Injection and dramatically cuts network round-trips for bulk writes.\n• **Pitfalls**: Forgetting `try-with-resources` on `ResultSet`, `Statement`, or `Connection` leaks pooled connections until HikariCP times out (`Connection is not available`). Also note Hibernate `GenerationType.IDENTITY` disables insert batching because the DB must return each auto-increment ID immediately.",
            usedInProduction:
              "Spring Data JPA, Hibernate, and jOOQ all run atop `PreparedStatement` and `HikariCP` connection pools.",
            importantTakeaways: [
              "Always use `PreparedStatement` with `?` bindings—never concatenate variables into SQL strings.",
              "Always close `Connection`, `Statement`, and `ResultSet` with `try-with-resources` to return connections to HikariCP.",
              "Use `setFetchSize(1000)` + `autoCommit=false` (Postgres) when streaming large result sets."
            ],
            followUpQuestions: [
              {
                "question": "Why does PostgreSQL ignore `ps.setFetchSize(500)` unless `autoCommit` is `false`?",
                "answer": "PostgreSQL's JDBC driver only opens a server-side cursor to stream rows in batches when running inside an explicit transaction (`conn.setAutoCommit(false)`). With `autoCommit=true`, it fetches the entire result set into Heap memory at once."
              },
              {
                "question": "Does HikariCP check connection liveness before handing out a DB connection?",
                "answer": "Yes. HikariCP skips extra validation if the connection was active within the last 500 ms; otherwise it runs JDBC4 `Connection.isValid()` within `validationTimeout` before handing it to your thread."
              }
            ],
            relatedTopics: [
              { title: "HikariCP Connection Pool Tuning", id: "sb-hikari-1" },
              { title: "JPA ID Generation & Batching Traps", id: "sb-phase1-jpa-ids" }
            ]
          }
        },
        {
          id: "java-adv-6",
          question: "Compare Classic **Java I/O (`java.io`) vs Java NIO (`java.nio` / `NIO.2`)**: Streams vs Channels, Buffers, Selectors, and Zero-Copy File Transfer.",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "Classic `java.io` uses blocking, one-way streams requiring one thread per connection. Java NIO uses bidirectional `Channel`s, `ByteBuffer`s, non-blocking `Selector` event loops, and OS zero-copy (`transferTo`), while NIO.2 replaces `File` with `Path` and `Files`.",
            whyItExists:
              "Blocking one OS thread per open socket collapses at tens of thousands of idle connections. Java NIO's `Selector` multiplexing and zero-copy transfers explain how Netty, Spring WebFlux, and Apache Kafka scale to huge concurrency and multi-GB/s throughput.",
            whatItIs:
              "1. **Classic `java.io` (Blocking Streams)**:\n  - Reads and writes sequentially through unidirectional `InputStream` / `OutputStream`.\n  - A thread calling `read()` blocks until data arrives, historically forcing 1 thread per socket.\n\n2. **Java NIO (`Channel`, `ByteBuffer`, `Selector`)**:\n  - **`Channel` + `ByteBuffer`**: Bidirectional channels read into or write out of reusable `ByteBuffer`s (including off-heap `allocateDirect` buffers that avoid extra Heap copies).\n  - **`Selector` Multiplexing**: One event-loop thread registers thousands of sockets and wakes up via OS `epoll`/`kqueue` only for sockets that actually have data ready (`OP_READ` / `OP_WRITE`).\n  - **Zero-Copy (`FileChannel.transferTo`)**: Asks the OS kernel (`sendfile()`) to copy file bytes straight from disk Page Cache to the network card DMA buffer, bypassing JVM Heap entirely.\n\n3. **Java NIO.2 (`java.nio.file`)**:\n  - Replaces `java.io.File` with `Path`, `Files.readString()`, `WatchService`, and atomic file operations that throw clear `IOException`s instead of returning silent `false` booleans.",
            mentalModel:
              "Blocking I/O is hiring one waiter per dining table who stands frozen until that table finishes ordering. An NIO `Selector` is one floor manager walking only to tables whose service light actually turns on.",
            internalWorking:
              "1. A `ByteBuffer` tracks three pointers: `position`, `limit`, and `capacity`. After writing data into the buffer, calling `flip()` sets `limit = position` and resets `position = 0` so a channel can read back those exact bytes.\n2. `FileChannel.transferTo()` invokes Linux `sendfile()`, cutting context switches from 4 to 2 and eliminating user-space CPU copies.",
            comparisonTable: {
              title: "Classic Java I/O vs Java NIO",
              headers: ["Aspect", "Classic IO (`java.io`)", "Java NIO (`java.nio` / `NIO.2`)"],
              rows: [
                ["Data Model", "Unidirectional Stream (`InputStream`/`OutputStream`)", "Bidirectional `Channel` + `ByteBuffer`"],
                ["Blocking Behavior", "Blocking per thread (`read()` blocks)", "Blocking OR Non-Blocking (`Selector` event loop)"],
                ["Memory Copy", "Kernel -> JVM Heap copy per read", "Direct off-heap `ByteBuffer` + OS Zero-Copy (`sendfile`)"],
                ["File API", "Legacy `java.io.File` (poor error booleans)", "`Path`, `Files.readString()`, `WatchService`, atomic move"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.*;

public class NioZeroCopyDemo {
    public static void main(String[] args) throws IOException {
        Path src = Path.of("app.log");
        Path dst = Path.of("backup.log");

        // Zero-copy kernel transfer (Kafka uses this to send segments from disk to socket!):
        try (FileChannel in = FileChannel.open(src, StandardOpenOption.READ);
             FileChannel out = FileChannel.open(dst, StandardOpenOption.CREATE, StandardOpenOption.WRITE)) {
            in.transferTo(0, in.size(), out);
        }

        // Modern NIO.2 one-liner text I/O (Java 11+)
        String content = Files.readString(src);
        ByteBuffer buf = ByteBuffer.allocateDirect(1024); // Off-heap native buffer
        buf.flip(); // Switch write -> read mode (limit = pos; pos = 0)
    }
}`,
              explanation:
                "`FileChannel.transferTo` delegates to OS `sendfile()` so disk pages move directly to destination buffers without copying bytes into the JVM Heap."
            },
            tradeoffs:
              "• **Advantages**: Extreme connection scalability with `Selector`, fast zero-copy transfers, and cleaner NIO.2 `Path`/`Files` APIs.\n• **Pitfalls**: Raw `Selector` + `ByteBuffer` (`flip()`/`clear()`) code is tricky to maintain directly—use **Netty** for custom network protocols, or **Java 21 Virtual Threads** if you want simple blocking `java.io` code that still scales to 100k+ connections.",
            usedInProduction:
              "Apache Kafka uses OS Page Cache + `FileChannel.transferTo()` zero-copy for multi-GB/s throughput; Netty powers gRPC, Spring WebFlux, and Elasticsearch networking.",
            importantTakeaways: [
              "Wrap `java.io` streams in `Buffered*` decorators to avoid per-byte OS system calls.",
              "Always use NIO.2 `Path` and `Files` instead of legacy `java.io.File`.",
              "Use Netty for event-loop protocols, `FileChannel.transferTo()` for zero-copy file streaming, or Java 21 Virtual Threads for clean high-concurrency blocking I/O."
            ],
            followUpQuestions: [
              {
                "question": "Why does forgetting `byteBuffer.flip()` corrupt NIO Channel writes?",
                "answer": "Writing into a `ByteBuffer` advances `position` to the end of the written bytes. Without calling `flip()` (`limit = position; position = 0`), a subsequent channel write reads from `position` up to `capacity`—sending empty/stale trailing bytes instead of your data."
              },
              {
                "question": "When would you pick Java 21 Virtual Threads over Netty/NIO `Selector` callbacks?",
                "answer": "For standard REST, RPC, and database microservices: Virtual Threads use the JVM's internal NIO poller to park and resume automatically during socket waits, giving you NIO-level concurrency while keeping linear, easy-to-debug blocking code."
              }
            ],
            relatedTopics: [
              { title: "Virtual Threads (Project Loom) vs Reactive/NIO", id: "java-17-loom-2" },
              { title: "JVM Direct Off-Heap Memory & NIO Buffers", id: "jc-jvm-5" }
            ]
          }
        }
      ]
    }
  ]
};
