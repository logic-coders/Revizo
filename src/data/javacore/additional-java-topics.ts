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
        "A Java thread transitions through **6 enum states** (`NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, `TERMINATED`). Calling **`thread.start()`** asks the OS/JVM to spawn a new execution thread and call `run()` asynchronously; calling **`thread.run()` directly** runs synchronously on the *caller's current thread* with zero concurrency! **Daemon threads** (`setDaemon(true)`) are background service threads (like GC)—JVM exits automatically once **all non-daemon (user) threads** finish, without waiting for daemons.",
      whyItExists:
        "Calling `t.run()` instead of `t.start()` or forgetting `setDaemon(true)` before `start()` (which throws `IllegalThreadStateException`) are classic concurrency fundamentals bugs.",
      whatItIs:
        "Exact `java.lang.Thread.State` lifecycle, `start()` vs `run()` mechanics, and JVM shutdown daemon semantics.",
      mentalModel:
        "`start()` hires a new worker and gives them a desk; `run()` just reads the instructions aloud yourself. **User threads** keep the restaurant open until everyone leaves; **Daemon threads** (janitors/GC) shut down the moment the last customer leaves.",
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
          "Note: Java maps OS `RUNNING` and `READY` states both into `Thread.State.RUNNABLE`. Calling `start()` twice throws `IllegalThreadStateException`."
      },
      tradeoffs:
        "Do NOT rely on `Thread.setPriority(1..10)` for correctness—OS schedulers treat priority hints loosely and Windows/Linux map them differently; also Daemon threads can terminate mid-`finally` block on JVM exit, so NEVER perform I/O persistence in Daemon threads without shutdown hooks.",
      usedInProduction:
        "Virtual Threads (`Thread.ofVirtual()`) are ALWAYS Daemon threads by specification; Executor pools use `ThreadFactory` to name user vs daemon workers consistently.",
      importantTakeaways: [
        "Calling `t.run()` runs synchronously on the caller's thread (`main`); always call `t.start()`.",
        "`BLOCKED` specifically means waiting to enter a `synchronized` monitor lock; `WAITING` means `Object.wait()`, `LockSupport.park()`, or `Thread.join()`."
      ],
      followUpQuestions: [
        {
          "question": "What happens if a `Callable` throws an exception inside `ExecutorService.submit()` vs `execute()`?",
          "answer": "`submit()` captures exceptions inside the returned `Future` (thrown wrapped in `ExecutionException` only when `.get()` is called), whereas `execute()` sends unhandled exceptions straight to `UncaughtExceptionHandler`."
        },
        {
          "question": "Are Virtual Threads (Java 21) User threads or Daemon threads?",
          "answer": "Virtual Threads are ALWAYS Daemon threads (`setDaemon(false)` throws `IllegalArgumentException`)—always `.join()` or use `ExecutorService.close()` / `StructuredTaskScope` before `main()` exits!"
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
        "**Deadlock**: two+ threads block forever (`BLOCKED`/`WAITING`) holding one resource and waiting for the other's lock. **Livelock**: threads aren't blocked—they stay `RUNNABLE` spinning endlessly reacting politely to each other (like two people stepping left/right in a hallway forever) making zero progress. **Starvation**: a low-priority or unfair-lock thread waits indefinitely while greedy threads repeatedly cut ahead. For locking scope: `synchronized(this)` / non-static synchronized methods acquire the **Object-Level Monitor Lock** (one per instance), whereas `synchronized(Cls.class)` / `static synchronized` acquire the **Class-Level Monitor Lock** (one shared across all instances in that ClassLoader).",
      whyItExists:
        "Candidates often assume a `static synchronized` method blocks non-static `synchronized` methods on the same class—NO, they lock two completely independent monitors (`Cls.class` vs `this`)!",
      whatItIs:
        "Taxonomy of the 3 thread liveness failures alongside JVM monitor lock granularity (`this` vs `Class<?>`).",
      mentalModel:
        "Object-Level Lock = bathroom key unique to Room #101 (`instance1` vs `instance2` never block each other). Class-Level Lock = master building key (`Class.class`) shared across every room simultaneously.",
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
          "Synchronizing on a `private final Object lock` prevents external malicious or accidental callers from running `synchronized(yourService)` and causing unexpected deadlocks."
      },
      tradeoffs:
        "Fair locks (`new ReentrantLock(true)`) eliminate Starvation at the expense of significantly lower overall throughput due to queued thread context switching.",
      usedInProduction:
        "Retry storms in distributed microservices mimic Livelock—solved by **Exponential Backoff + Full Jitter** (`ThreadLocalRandom`).",
      importantTakeaways: [
        "Object lock (`this`) and Class lock (`MyClass.class`) are **two distinct monitors** and NEVER mutually exclude each other.",
        "Synchronize on private final lock objects rather than public `this` or `String` literals."
      ],
      followUpQuestions: [
        {
          "question": "Why shouldn't you ever synchronize on a `String` literal (`synchronized (\"LOCK\")`) or boxed `Integer`?",
          "answer": "Because `String` literals and `Integer.valueOf(-128..127)` are pooled/interned JVM-wide—unrelated libraries synchronizing on the same interned value will deadlock each other!"
        },
        {
          "question": "How do you inspect a live deadlocked JVM in production?",
          "answer": "Run `jcmd <pid> Thread.print` or `jstack <pid>`—HotSpot automatically detects `BLOCKED` monitor cycles and ReentrantLock deadlocks and prints `'Found 1 Java-level deadlock'` at the bottom!"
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
        "HotSpot runs **Tiered Compilation** (Levels 0–4): cold methods start interpreted (Level 0), quickly compile via **C1 (Client JIT)** with profiling counters (Levels 1–3), and hot methods exceeding invocation/back-edge thresholds compile via **C2 (Server JIT)** (Level 4) into aggressive native machine code with **Method Inlining**, loop unrolling, dead-code elimination, and speculative devirtualization. Simultaneously, **Escape Analysis** proves short-lived objects never escape a thread/method—allowing C2's **Scalar Replacement** to explode fields into CPU registers and allocate ZERO Heap memory!",
      whyItExists:
        "Explains *why* JVM warmup matters in latency-sensitive microservices (avoiding cold-start P99 spikes) and *why* small immutable objects like `Optional` or `Point` often cost 0 Heap bytes at runtime.",
      whatItIs:
        "HotSpot runtime adaptive optimization pipeline (`Interpreter -> C1 -> C2` + On-Stack Replacement + Escape Analysis).",
      mentalModel:
        "Java has a smart race engineer watching every lap: cold paths walk cleanly; once a loop runs 10,000 times (`hot spot`), C2 custom-machines that exact CPU assembly for your real runtime data types.",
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
          "Thanks to Escape Analysis + Scalar Replacement (enabled by default with `-XX:+DoEscapeAnalysis`), allocating `Point` 10 million times triggers zero GC cycles once C2 compiles the loop (even mid-loop via **OSR** — On-Stack Replacement!)."
      },
      tradeoffs:
        "Warmup takes several seconds under traffic unless alleviated via Kubernetes readiness traffic warming, **AppCDS**, or Ahead-of-Time (**GraalVM Native Image**, which trades peak C2 profile-guided throughput for millisecond startup).",
      usedInProduction:
        "Inspecting JIT decisions with `-XX:+PrintCompilation` or JITWatch confirms whether critical serialization/pricing methods stay small enough (`<325` bytecode bytes for hot methods) to be inlined by C2.",
      importantTakeaways: [
        "**C1** optimizes fast for quick warmup; **C2** optimizes deeply for peak throughput.",
        "**TLAB** (Thread-Local Allocation Buffer) gives each thread a private slice of Eden so `new` is lock-free bump-pointer allocation.",
        "**Escape Analysis** enables **Scalar Replacement** (stack/register fields) and **Lock Elision** (removing `synchronized` on unshared local objects)."
      ],
      followUpQuestions: [
        {
          "question": "What is On-Stack Replacement (OSR) in HotSpot JIT?",
          "answer": "When a long-running `for` loop heats up BEFORE its enclosing method ever returns, C1/C2 compiles the loop mid-flight and swaps the running stack frame smoothly into optimized native code!"
        },
        {
          "question": "How does GraalVM Native Image trade-off compare against HotSpot C2 JIT?",
          "answer": "GraalVM compiles Ahead-Of-Time for millisecond startup & tiny RSS footprint (great for AWS Lambda), while HotSpot C2 typically achieves higher peak throughput via speculative runtime profiling."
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
              "Reflection (`java.lang.reflect`) lets code inspect and manipulate loaded `Class<?>`, fields, constructors, and methods at runtime via metadata stored in JVM **Metaspace**. Frameworks like Spring (`@Autowired`, `@RequestMapping`) and Jackson (`ObjectMapper`) rely on it for DI and serialization. Trade-offs: slower calls (defeats JIT inlining unless MethodHandles are cached), bypasses compile-time type safety, and breaking `private` fields via `setAccessible(true)` is restricted by **JPMS strong encapsulation** in Java 17+ (`--add-opens` needed).",
            whyItExists:
              "Directly explains why Spring Boot 3 startup errors mention `--add-opens` on Java 17/21 and why GraalVM Native Image needs reachability metadata.",
            whatItIs:
              "Runtime class introspection APIs (`Class`, `Field`, `Method`, `Constructor`) plus modern alternatives (`MethodHandles` / `VarHandles` / compile-time APT).",
            mentalModel:
              "Normally Java reads a sealed blueprint once at compile time. Reflection pulls the blueprint back out at runtime with X-ray goggles to wire beans or JSON fields dynamically.",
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
                "Since Java 16/17 (JEP 403), `setAccessible(true)` fails with `InaccessibleObjectException` on un-opened JDK internals (e.g., `java.lang.String.value`)."
            },
            tradeoffs:
              "For hot invocation loops, prefer `MethodHandles.Lookup` or compile-time annotation processors (MapStruct/Lombok) over `Method.invoke()`—zero runtime reflection penalty and native-image friendly.",
            usedInProduction:
              "Spring IoC container startup scans classes with ASM/ClassReader (without loading every class!) and caches reflection handles; **MapStruct** beats BeanUtils by generating plain getter/setter bytecode at compile time.",
            importantTakeaways: [
              "`Class.forName` loads & runs static initializers; `ClassLoader.loadClass` skips initialization until first active use.",
              "Prefer compile-time code generation (MapStruct, Micronaut/Spring AOT) on latency- or startup-critical paths."
            ],
            followUpQuestions: [
              {
                "question": "How do Spring Boot 3 AOT & GraalVM avoid slow runtime Reflection?",
                "answer": "Spring AOT pre-analyzes `@Configuration`/`@Autowired` beans at **build time** and generates plain Java `BeanDefinition` factory code rather than scanning classpaths reflectively on every boot."
              },
              {
                "question": "Difference between `getMethods()` and `getDeclaredMethods()` in Reflection?",
                "answer": "`getMethods()` returns ONLY `public` methods including inherited ones; `getDeclaredMethods()` returns ALL visibility modifiers (`private`/`protected`/`public`) declared directly on that class (excluding inherited)."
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
              "Annotations (`@interface`) attach declarative metadata to code elements without executing logic themselves—they are processed either at **compile time** (`RetentionPolicy.SOURCE` e.g., `@Override`, Lombok), **class bytecode** (`CLASS` e.g., nullability checkers), or **runtime via Reflection/AOP** (`RUNTIME` e.g., Spring `@Transactional`). Meta-annotations `@Target` (where it can sit) and `@Retention` (how long it survives) control annotation lifecycle.",
            whyItExists:
              "Shows how Spring magic actually works under the hood (spoiler: `@Retention(RUNTIME)` + AOP Proxy intercepting methods annotated with your `@interface`).",
            whatItIs:
              "Meta-annotation rules (`@Target`, `@Retention`) + runtime annotation scanner example.",
            mentalModel:
              "An annotation is a sticky color-coded label on a box—it doesn't lift the box itself; either the compile-time factory worker (`javac` APT) or the runtime inspector (Spring AOP) reads the label and acts.",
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
                "Default retention is `RetentionPolicy.CLASS`—if you forget `@Retention(RetentionPolicy.RUNTIME)`, `getAnnotation(...)` silently returns `null` at runtime!"
            },
            tradeoffs:
              "Custom annotation elements can only return primitives, `String`, `Class`, `enum`, other annotations, or 1D arrays thereof—never null defaults.",
            usedInProduction:
              "Spring AOP custom `@AuditLog` / `@Idempotent` aspects intercept annotated controller/service methods transparently.",
            importantTakeaways: [
              "Always specify `@Retention(RetentionPolicy.RUNTIME)` when reading via Reflection or Spring AOP.",
              "`@Inherited` only copies class-level annotations to subclasses—NOT interface or method annotations!"
            ],
            followUpQuestions: [
              {
                "question": "Why does Spring `@Transactional` on a private method silently do nothing if using standard Spring AOP?",
                "answer": "Standard Spring AOP generates runtime subclass proxies (CGLIB/JDK) which can ONLY intercept `public` (and non-final protected) external calls arriving through the proxy—never `private` or same-class `this.method()` calls."
              },
              {
                "question": "Can custom Annotations inherit fields or extend another annotation?",
                "answer": "No—annotations cannot extend other annotations or classes (all implicitly implement `java.lang.annotation.Annotation`) and only carry compile-time constant method attributes."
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
              "`javac` compiles every `enum` into a `final class` extending `java.lang.Enum<E>`, turning each constant into a `public static final` field initialized inside a `static {}` block, with a **`private` constructor**. Because `Enum` forbids `clone()`, JVM rejects reflective constructor calls (`Constructor.newInstance` throws `IllegalArgumentException: Cannot reflectively create enum objects`), and Java serialization writes ONLY the constant name (re-resolving the exact same instance)—a single-element **`enum` is the bulletproof Singleton**.",
            whyItExists:
              "Connects Java internals cleanly to Effective Java Item 3 (Enum Singleton) and domain-driven strategy enums.",
            whatItIs:
              "Bytecode translation of `enum`, constant-specific behavior, and serialization/reflection immunity.",
            mentalModel:
              "An `enum` isn't just an `int` macro like in C—it is a closed, fixed roster of full Java singleton objects with fields, abstract methods, and built-in thread/serialization armor.",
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
                "Enum constants can override abstract methods individually (constant-specific class bodies), creating ultra-clean closed strategies."
            },
            tradeoffs:
              "Prefer `EnumSet.of(...)` (single `long` bit-vector when <= 64 constants!) instead of `int` bit-flags (`FLAG_A | FLAG_B`), and `EnumMap` over `HashMap`.",
            usedInProduction:
              "HTTP status categories, order state-machine transitions, and JVM-wide singletons where lazy DI isn't needed.",
            importantTakeaways: [
              "Enum constructors are always `private` (cannot be `public` or `protected`).",
              "Compare enum references using `==` directly—it's null-safe (never throws NPE!) and compile-time type-checked."
            ],
            followUpQuestions: [
              {
                "question": "Why does Java `switch` on `Enum` compile safely without exposing `ordinal()` bugs across deploys?",
                "answer": "Always serialize/store enums by `.name()` (string code) in databases/JSON—never `.ordinal()`, because inserting a new enum constant in the middle shifts all subsequent ordinals silently!"
              },
              {
                "question": "Can an `enum` implement an `interface`?",
                "answer": "Yes! `enum TaxRule implements Calculator` lets every constant specialize or implement clean polymorphic contracts."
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
              "Unlike arrays (covariant: `String[]` IS-A `Object[]`, risking runtime `ArrayStoreException`), Java **Generics are Invariant**: `List<String>` is NOT a subtype of `List<Object>`, catching mixed-type insertions at compile time! Use **`? extends T`** (Upper Bounded / **Producer**) to read `T` safely, **`? super T`** (Lower Bounded / **Consumer**) to write `T` safely, and `List<?>` (Unbounded) when only `Object`/size matters. Because of **Type Erasure**, you CANNOT do `new T()`, `T[]`, `instanceof List<String>`, or use primitives (`List<int>`).",
            whyItExists:
              "Clarifies *why* `Arrays` had a runtime hole and *how* `PECS` fixes subtyping flexibly in reusable Java APIs.",
            whatItIs:
              "Covariant arrays vs invariant generics, bounded wildcards, and erasure-driven language restrictions.",
            mentalModel:
              "Arrays are trusted at runtime (`Object[] a = new String[2]; a[0] = 42;` crashes at runtime). Generics lock the cage door at **compile time** (`List<Object> != List<String>`), then unlock safe reading/writing doors with `? extends` / `? super`.",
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
                "Can't add `new Integer(5)` into `List<? extends Number>` because the list might actually be a `List<Double>` at runtime! Only `null` can be added to `? extends`."
            },
            tradeoffs:
              "To instantiate `T` despite erasure, pass a **`Class<T> clazz`** type token (`clazz.getDeclaredConstructor().newInstance()`) or a **`Supplier<T>`** factory.",
            usedInProduction:
              "`Stream.map(Function<? super T, ? extends R>)` and `Collections.copy` demonstrate textbook PECS flexibility across the JDK.",
            importantTakeaways: [
              "Arrays = **Covariant + Reified**; Generics = **Invariant + Type-Erased**.",
              "`? extends T` = read-only producer (`get` gives `T`); `? super T` = write-friendly consumer (`add(T)` works; `get()` returns `Object`)."
            ],
            followUpQuestions: [
              {
                "question": "Why do `List<Integer>` and `List<String>` share the exact same `.getClass()` at runtime?",
                "answer": "Type Erasure removes compile-time type arguments so `new ArrayList<Integer>().getClass() == new ArrayList<String>().getClass()` (`ArrayList.class`) is `true`."
              },
              {
                "question": "What is 'Heap Pollution' with Generics and Varargs (`@SafeVarargs`)?",
                "answer": "Mixing raw/array varargs (`List<String>... items`) lets generic arrays be passed as `Object[]`, risking runtime `ClassCastException`—mark pure read-only generic vararg helpers `@SafeVarargs`."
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
              "`Statement` compiles raw SQL on every execution and exposes apps to **SQL Injection**. **`PreparedStatement`** pre-compiles parameterized SQL (`?`), prevents SQL Injection by binding parameters outside SQL grammar, and enables driver/DB query-plan caching + fast JDBC batching (`addBatch()`/`executeBatch()`). **`CallableStatement`** invokes database stored procedures. In production, ALWAYS wrap JDBC connections in a pool like **HikariCP** because opening raw TCP + TLS + DB auth takes tens of milliseconds.",
            whyItExists:
              "Connects Java foundations directly to Spring JDBC, Hibernate batching (`rewriteBatchedStatements=true`), and OWASP Top-10 security.",
            whatItIs:
              "JDBC execution interfaces, SQL-injection prevention mechanics, and throughput tuning levers (`batch`, `fetchSize`, `pool`).",
            mentalModel:
              "`Statement` writes user text directly into a blank contract sentence (letting hackers write `' OR 1=1`). `PreparedStatement` locks the contract template first and drops user values strictly into isolated data slots.",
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
                "Disabling `autoCommit` + chunking `executeBatch()` every 500 rows + enabling driver `rewriteBatchedStatements=true` (MySQL) / `reWriteBatchedInserts=true` (Postgres) turns 10,000 round-trips into ~20 network bursts."
            },
            tradeoffs:
              "Always close `ResultSet`, `Statement`, and `Connection` via `try-with-resources` (returning pooled connections cleanly back to HikariCP rather than leaking connections until pool exhaustion).",
            usedInProduction:
              "Hibernate/Spring Data JPA sits directly atop `PreparedStatement` + `HikariCP`—which is why `@Id(strategy = GenerationType.IDENTITY)` breaks JDBC insert batching (MySQL must immediately execute & fetch auto-increment ID row by row!).",
            importantTakeaways: [
              "Always use `PreparedStatement` (never string-concatenate SQL with variables).",
              "For huge `SELECT` streams, set `ps.setFetchSize(1000)` + `autoCommit=false` (Postgres) to stream cursor batches instead of loading millions of rows into Heap!"
            ],
            followUpQuestions: [
              {
                "question": "Why does PostgreSQL ignore `ps.setFetchSize(500)` unless `autoCommit` is `false`?",
                "answer": "PostgreSQL's JDBC driver only uses a server-side streaming cursor when inside an active explicit transaction (`conn.setAutoCommit(false)`); with `autoCommit=true`, it loads the entire result set into Heap first!"
              },
              {
                "question": "Does HikariCP check connection liveness before handing out a DB connection?",
                "answer": "Yes—Hikari skips extra `SELECT 1` round-trips if a connection was used within `500ms`, otherwise runs JDBC4 `Connection.isValid()` cleanly within `validationTimeout`."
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
              "Classic **`java.io`** is **stream-oriented and blocking** (1 thread blocks on `InputStream.read()` byte-by-byte), requiring 1 thread per socket connection. **`java.nio`** is **buffer- and channel-oriented** with optional **non-blocking `Selector` multiplexing** (1 event-loop thread handles tens of thousands of sockets via OS `epoll`/`kqueue`), direct off-heap **`ByteBuffer`** support, and OS kernel **zero-copy (`FileChannel.transferTo`)**. **`java.nio.file` (NIO.2)** replaces legacy `java.io.File` with `Path`, `Files`, and `WatchService`.",
            whyItExists:
              "Explains the exact foundation behind Netty, Spring WebFlux, Kafka Brokers (`FileChannel.transferTo` zero-copy), and why Virtual Threads change the I/O scalability trade-off.",
            whatItIs:
              "Architectural shift from blocking stream-per-thread (`java.io`) to multiplexed non-blocking I/O & `Path` APIs (`java.nio`).",
            mentalModel:
              "Blocking IO = hiring one waiter per dining table who stands frozen until that guest finishes ordering. NIO `Selector` = one nimble floor manager walking only to tables whose service light actually turned on (`OP_READ`).",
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
                "`FileChannel.transferTo` delegates to OS `sendfile()`—streaming disk pages directly to NIC/disk DMA buffers without copying bytes back into JVM Heap."
            },
            tradeoffs:
              "Raw `Selector` NIO code is complex (handling partial frames, `flip()`/`clear()` buffer state); use **Netty** for event-loop protocols or **Java 21 Virtual Threads** with simple blocking `java.io` code for readable high-concurrency apps.",
            usedInProduction:
              "Apache Kafka achieves multi-GB/s throughput via Page Cache + `FileChannel.transferTo()` zero-copy; Netty powers gRPC, Spring WebFlux, and Elasticsearch networking.",
            importantTakeaways: [
              "Wrap `InputStream`/`Reader` with `Buffered*` streams when using classic I/O to prevent per-byte OS syscalls.",
              "Always prefer `java.nio.file.Path` & `Files` over `java.io.File` (throws explicit `IOException` instead of silent `boolean false`)."
            ],
            followUpQuestions: [
              {
                "question": "Why does forgetting `byteBuffer.flip()` corrupt NIO Channel writes?",
                "answer": "Writing into a `ByteBuffer` advances `position`; without `flip()` (`limit = position; position = 0`), reading/writing from the buffer sees zeros past `position` up to `capacity`!"
              },
              {
                "question": "When would you pick Java 21 Virtual Threads over Netty/NIO `Selector` callbacks?",
                "answer": "Whenever building standard RPC/DB/HTTP microservices: Virtual Threads transparently park/unpark on JVM internal `Selector`/ForkJoin schedulers while letting you write clean linear blocking Java I/O code!"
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
