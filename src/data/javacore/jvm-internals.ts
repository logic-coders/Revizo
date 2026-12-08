import { Category } from "@/types";

export const jvmInternalsCategory: Category = {
  id: "jc-jvm",
  title: "JVM Architecture, Memory & GC",
  icon: "⚙️",
  subTopics: [
    {
      id: "jvm-memory-classloading",
      title: "ClassLoader, Heap, Stack & References",
      questions: [
        {
          id: "jc-jvm-4",
          question: "How does the JVM ClassLoader work (Loading, Linking, Initialization & Parent Delegation)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The JVM loads classes on demand in three phases: Loading reads bytecode, Linking verifies safety and prepares static defaults, and Initialization runs `static {}` blocks. Parent Delegation checks built-in loaders first so app code cannot spoof core JDK classes.",
            mentalModel: "Imagine checking an airline security badge at the gate. The local gate agent (**Application ClassLoader**) asks the regional desk (**Platform**), which asks federal headquarters (**Bootstrap**). Only if headquarters doesn't issue that badge does the local gate check its own list—preventing anyone from forging a fake `java.lang.String` passport.",
            whatItIs: "1. **Phase 1 — Loading**:\n  - Reads `.class` binary bytes from JAR files, directories, or modules and builds a `Class<?>` metadata object in Metaspace.\n\n2. **Phase 2 — Linking (Verify, Prepare, Resolve)**:\n  - **Verification**: Checks bytecode structure so malformed or unsafe instructions cannot crash the JVM.\n  - **Preparation**: Allocates memory for `static` fields and assigns zero/default values (`0`, `false`, `null`).\n  - **Resolution**: Replaces symbolic class and method names with direct memory pointers.\n\n3. **Phase 3 — Initialization**:\n  - Assigns the real values written in your code (`static int rate = 10;`) and executes `static {}` initializer blocks once.\n\n4. **The Parent Delegation Hierarchy**:\n  - **Bootstrap ClassLoader** (native C++): Loads core JDK packages (`java.lang.*`, `java.util.*`).\n  - **Platform ClassLoader**: Loads standard JDK platform modules (`java.sql`, `java.xml`).\n  - **Application ClassLoader**: Loads your application classes and third-party JARs on the classpath.\n  - Requests always bubble upward first; a child loader only tries loading if every parent returns not found.",
            whyItExists: "Without Parent Delegation and bytecode verification, a malicious or buggy library JAR could include its own `java.lang.String` and hijack core security checks, or load duplicate copies of the same core class across modules.",
            internalWorking: "1. `ClassLoader.loadClass(name)` checks `findLoadedClass(name)` first to avoid reloading.\n2. If not cached, it delegates up via `parent.loadClass(name)` all the way to the native Bootstrap loader.\n3. Only on `ClassNotFoundException` from the parent does the child call `findClass(name)` -> `defineClass()` to parse bytecode into Metaspace.\n4. Class initialization (`<clinit>`) is guarded by an internal JVM lock so concurrent threads never run `static {}` twice.",
            flowDiagram: {
              title: "JVM ClassLoader Parent Delegation & Lifecycle",
              subtitle: "Top-down delegation prevents duplicate or spoofed core JDK classes",
              steps: [
                {
                  step: 1,
                  icon: "📥",
                  title: "Application ClassLoader Receives loadClass(\"com.app.Order\")",
                  desc: "Triggered on first `new Order()`, static method call, or `Class.forName()`"
                },
                {
                  step: 2,
                  icon: "⬆️",
                  title: "Delegates Up: Platform -> Bootstrap ClassLoader",
                  desc: "Always asks parent ClassLoader first before attempting local load",
                  highlight: true
                }
              ],
              branches: {
                condition: "Did Bootstrap or Platform ClassLoader Find the Class?",
                options: [
                  {
                    label: "Found in Parent (e.g. java.lang.String)",
                    color: "green",
                    badgeText: "✓ BOOTSTRAP LOADS SECURELY",
                    description: "User classpaths cannot override JDK core classes",
                    steps: [
                      {
                        step: "P1",
                        icon: "🛡️",
                        title: "Parent Returns Official Class<?>",
                        desc: "Protects JDK security and stops duplicate core class copies"
                      }
                    ]
                  },
                  {
                    label: "Not in Parents -> Local Application Load",
                    color: "blue",
                    badgeText: "▸ APPLICATION LOADS + LINKS",
                    description: "Loads from app classpath / Spring Fat JAR",
                    steps: [
                      {
                        step: "A1",
                        icon: "🔍",
                        title: "Verify -> Prepare Defaults -> Resolve -> Initialize",
                        desc: "Runs static {} block and registers class inside Metaspace"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "CLASSLOADED ONCE PER (NAME + CLASSLOADER) PAIR",
              terminalDesc: "Spring Boot DevTools & Tomcat WARs break parent delegation intentionally for isolated reloading"
            },
            codeDemo: {
              language: "java",
              code: "System.out.println(String.class.getClassLoader());           // null (Bootstrap in C++)\nSystem.out.println(java.sql.Driver.class.getClassLoader());  // PlatformClassLoader\nSystem.out.println(MyApp.class.getClassLoader());            // AppClassLoader",
              explanation: "`String.class.getClassLoader()` prints `null` because the Bootstrap ClassLoader is implemented natively inside HotSpot C++ rather than as a Java object."
            },
            tradeoffs: "• **Advantages**: Guarantees core JDK security and prevents duplicate class definitions.\n• **Limitations**: `Class.forName(\"com.Foo\")` triggers full Loading + Linking + Initialization (`static {}`), whereas `classLoader.loadClass(\"com.Foo\")` loads lazily without running `static {}` yet—mixing them carelessly can surprise driver registration.",
            importantTakeaways: [
              "Class loading runs in three stages: Loading -> Linking (Verify, Prepare defaults, Resolve) -> Initialization (`static {}`).",
              "Parent Delegation always checks Bootstrap -> Platform -> Application top-down so core `java.*` classes cannot be overridden.",
              "A class's runtime identity is `(ClassName + ClassLoader)`—two loaders loading the same class produce incompatible types."
            ],
            followUpQuestions: [
              {
                "question": "How is `ClassNotFoundException` different from `NoClassDefFoundError`?",
                "answer": "`ClassNotFoundException` is a checked exception thrown when code explicitly asks to load a class by string name (`Class.forName(...)`) and it isn't on the classpath. `NoClassDefFoundError` is a fatal runtime error when the class existed during compilation, but is missing at runtime—or its `static {}` initializer threw an exception on first load."
              },
              {
                "question": "When do frameworks intentionally break Parent Delegation?",
                "answer": "Servlet containers like Tomcat (for isolated WAR deployments), JDBC `ServiceLoader` (Bootstrap/Platform loading app classpath drivers via Thread Context ClassLoader), and Spring Boot DevTools (for fast hot reloads) reverse delegation to load local app classes first."
              }
            ],
            usedInProduction: "Tomcat isolating multiple WAR apps with separate classloaders, OSGi/JPMS plugin isolation, and Spring Boot DevTools fast restarts.",
            relatedTopics: ["JVM Memory Areas", "JPMS Modules", "Metaspace"]
          }
        },
        {
          id: "jc-jvm-5",
          question: "Explain JVM Runtime Memory Areas: Heap vs Stack vs Metaspace vs Code Cache",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Each thread has its own private Stack for method frames and local variables. All threads share the Heap for objects and arrays managed by Garbage Collection, while Metaspace and the Code Cache live in native OS memory for class metadata and JIT-compiled code.",
            mentalModel: "Think of the **Stack** as a chef's small personal prep board (super fast, private to one chef, cleared the moment a dish finishes). The **Heap** is the shared main warehouse holding all ingredient containers (`new Order()`), cleaned periodically by warehouse janitors (**Garbage Collection**).",
            whatItIs: "1. **JVM Stack (Per-Thread)**:\n  - Every thread gets its own private stack (default ~1 MB via `-Xss1m`).\n  - Each method call pushes a stack frame holding local primitives (`int count = 42`), object reference pointers (`ref -> 0xA1`), and return addresses, popping automatically on return.\n  - Infinite or overly deep recursion fills the stack and throws `StackOverflowError`.\n\n2. **JVM Heap (Shared Across All Threads)**:\n  - Stores all `new` object instances, arrays, and the String Constant Pool.\n  - Divided into Young Generation (`Eden` + `Survivor S0/S1`) and Old Generation for long-lived objects.\n  - Controlled by `-Xms` and `-Xmx`; running out of space throws `OutOfMemoryError: Java heap space`.\n\n3. **Metaspace (Shared Native Off-Heap Memory, Java 8+)**:\n  - Stores loaded class definitions, method bytecode metadata, and reflection structures (replacing PermGen).\n  - Grows in native OS RAM, so always cap it with `-XX:MaxMetaspaceSize` inside containers.\n\n4. **Code Cache (Shared Native Off-Heap Memory)**:\n  - Stores native CPU machine instructions generated by the JIT compiler (C1/C2) for frequently executed hot methods.",
            whyItExists: "Total container memory used by a Java service is not just `-Xmx` Heap—it includes thread stacks, Metaspace, Code Cache, and NIO Direct Buffers. Understanding these regions lets you size Kubernetes pods safely without Linux OOM-Kills.",
            flowDiagram: {
              title: "Where Variables, Objects, and Classes Live Inside the JVM",
              subtitle: "Mapping Stack frames, Heap generations, and Native Off-Heap Metaspace",
              steps: [
                {
                  step: 1,
                  icon: "🧵",
                  title: "Per-Thread JVM Stack (Private, ~1MB/thread)",
                  desc: "Holds method frames: local ints, object reference pointers (e.g. ref -> 0xA1)"
                },
                {
                  step: 2,
                  icon: "🗄️",
                  title: "Shared JVM Heap (GC Managed: Young & Old Gen)",
                  desc: "Stores actual `new User()`, arrays, and String Constant Pool objects",
                  highlight: true
                }
              ],
              branches: {
                condition: "Where Does Non-Object JVM & Native Data Live?",
                options: [
                  {
                    label: "Metaspace (Native OS RAM)",
                    color: "blue",
                    badgeText: "▸ CLASS METADATA",
                    description: "Replaced PermGen in Java 8",
                    steps: [
                      {
                        step: "M1",
                        icon: "📘",
                        title: "Loaded Class Definitions & Method Metadata",
                        desc: "Spring CGLIB proxies live here; cap with -XX:MaxMetaspaceSize"
                      }
                    ]
                  },
                  {
                    label: "Code Cache & Direct Buffers",
                    color: "amber",
                    badgeText: "⚡ NATIVE OFF-HEAP",
                    description: "JIT Machine Code & Netty DirectByteBuffers",
                    steps: [
                      {
                        step: "C1",
                        icon: "🚀",
                        title: "JIT Hot Methods + NIO Off-Heap Buffers",
                        desc: "Counts toward OS container RSS! Leave ~25–30% RAM headroom outside -Xmx"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "CONTAINER MEMORY = HEAP (-Xmx) + METASPACE + STACKS + CODE CACHE",
              terminalDesc: "Never set -Xmx to 100% of Docker container RAM — Linux OOM-Killer will kill your pod!"
            },
            comparisonTable: {
              title: "JVM Memory Regions Breakdown",
              headers: ["Region", "Shared or Per-Thread?", "Stores What?", "Error When Full"],
              rows: [
                ["JVM Stack", "Per-Thread", "Stack frames, local primitives, object pointers", "StackOverflowError"],
                ["Heap", "Shared (all threads)", "Objects, arrays, String Pool", "OOM: Java heap space"],
                ["Metaspace", "Shared (Native RAM)", "Class schemas, methods, reflection metadata", "OOM: Metaspace"],
                ["Code Cache", "Shared (Native RAM)", "JIT-compiled native CPU instructions", "JIT disabled warning"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Container-safe Java 17 memory flags (UseContainerSupport is ON by default):\n// java -XX:MaxRAMPercentage=75.0 \\\n//      -XX:MaxMetaspaceSize=512m \\\n//      -Xss512k \\\n//      -jar app.jar\npublic class StackVsHeap {\n    void compute() {\n        int localCount = 42;             // Stored in Thread Stack frame\n        StringBuilder sb = new StringBuilder(); // Pointer `sb` on Stack -> object on Heap!\n    }\n}",
              explanation: "Inside containers, `-XX:MaxRAMPercentage=75.0` caps Heap at 75% of container RAM so the remaining 25% covers Metaspace, thread stacks, Code Cache, and native buffers."
            },
            tradeoffs: "• **Stack vs Heap speed**: Stack allocation is nearly free (pointer move + Escape Analysis can even keep non-escaping objects off the Heap), while Heap allocation requires Garbage Collection.\n• **Sizing pitfall**: Setting `-Xmx` equal to 100% of a Docker container's memory limit leaves zero room for Metaspace and stacks, triggering Linux Exit Code 137 (`OOMKilled`).",
            importantTakeaways: [
              "Stack holds per-thread method frames and references (`StackOverflowError`); Heap holds shared objects (`OOM: Java heap space`).",
              "Metaspace and Code Cache sit in native OS memory outside `-Xmx`.",
              "In Kubernetes, use `-XX:MaxRAMPercentage=75.0` (leaving 25% headroom for native JVM memory)."
            ],
            followUpQuestions: [
              {
                "question": "Why did Java 8 replace PermGen with Metaspace?",
                "answer": "PermGen was a fixed-size region inside the Heap (`-XX:MaxPermSize`) that frequently crashed reflection-heavy Spring and Hibernate apps with `OutOfMemoryError: PermGen space`. Moving class metadata to native OS memory (**Metaspace**) lets it resize dynamically."
              },
              {
                "question": "What does JVM Escape Analysis + Scalar Replacement do cleanly when allocating temporary objects inside loops?",
                "answer": "When the C2 JIT compiler proves an object like `new Point(x, y)` never escapes the method or thread, Scalar Replacement skips Heap allocation altogether and stores `x` and `y` directly in CPU registers or on the stack—creating zero GC pressure."
              }
            ],
            usedInProduction: "Kubernetes pod memory sizing (`MaxRAMPercentage`), thread stack tuning (`-Xss`), and diagnosing Linux `OOMKilled` (Exit Code 137).",
            relatedTopics: ["Garbage Collection", "Escape Analysis", "OutOfMemoryError Debugging"]
          }
        },
        {
          id: "jc-jvm-6",
          question: "What are Strong, Soft, Weak, and Phantom References in Java (`WeakHashMap` & `Cleaner`)?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Strong references keep objects alive as long as reachable. Soft references clear only when memory is low, Weak references clear on the very next GC cycle when no strong reference remains, and Phantom references trigger safe post-mortem cleanup via `Cleaner`.",
            mentalModel: "Imagine holding balloons on four kinds of string: **Strong** is a steel cable GC never cuts while you hold it. **Soft** is weak tape GC cuts only if the room is about to overflow. **Weak** is tissue thread GC snaps on its very next sweep. **Phantom** is an alert bell (`ReferenceQueue`) ringing after the balloon is already gone so you can sweep up native resources.",
            whatItIs: "1. **Strong Reference (Default)**:\n  - Standard assignment (`User u = new User()`). An object stays alive as long as it is reachable from any GC Root.\n\n2. **Soft Reference (`SoftReference<T>`)**:\n  - Kept alive during normal GC runs and reclaimed only when the JVM is under memory pressure right before throwing `OutOfMemoryError`.\n  - Useful for memory-sensitive caches (though explicit LRU/LFU caches like Caffeine are more predictable).\n\n3. **Weak Reference (`WeakReference<T>` & `WeakHashMap`)**:\n  - Reclaimed on the **next GC cycle** as soon as no Strong or Soft references point to the object.\n  - In `WeakHashMap<K, V>`, only the **keys** are weakly referenced—once a key has no external strong reference, GC collects it and `WeakHashMap` removes the entry.\n\n4. **Phantom Reference (`PhantomReference<T>` & `Cleaner`)**:\n  - `.get()` always returns `null`, making it impossible to resurrect the dead object.\n  - Enqueued onto a `ReferenceQueue` after the object becomes unreachable so `java.lang.ref.Cleaner` (Java 9+) can safely release native memory or file handles, replacing deprecated `Object.finalize()`.",
            whyItExists: "Caching metadata or tracking per-thread data with plain strong references keeps objects pinned in memory forever. Weak and Phantom references allow registries and native resource wrappers to clean up automatically without memory leaks or C-style manual `free()`.",
            comparisonTable: {
              title: "Java Reference Types Comparison",
              headers: ["Reference Strength", "When Reclaimed by GC?", "get() Returns Object?", "Primary Production Use"],
              rows: [
                ["Strong (`new T()`)", "Never while reachable from GC Root", "Always", "99% of normal objects"],
                ["Soft (`SoftReference`)", "Only under high heap memory pressure", "Yes (until cleared)", "Memory-sensitive caches"],
                ["Weak (`WeakReference`)", "Next GC cycle once no strong ref exists", "Yes (until collected)", "`WeakHashMap`, `ThreadLocalMap` entries"],
                ["Phantom (`PhantomReference`)", "Scheduled for final cleanup only", "NO (always null!)", "`Cleaner` API for native/off-heap cleanup"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "import java.util.WeakHashMap;\n\npublic class WeakRefDemo {\n    public static void main(String[] args) {\n        WeakHashMap<Object, String> metadata = new WeakHashMap<>();\n        Object key = new Object();\n        metadata.put(key, \"Cached metadata\");\n\n        key = null; // Remove strong reference!\n        System.gc(); // Next GC automatically evicts entry from WeakHashMap!\n    }\n}",
              explanation: "Once `key` is set to `null`, no strong reference remains; the next GC collects the key and `WeakHashMap` drops its entry automatically."
            },
            tradeoffs: "• **Advantages**: Prevents stale metadata maps and native wrappers from leaking memory indefinitely.\n• **Pitfalls**: Using an interned `String` literal as a `WeakHashMap` key defeats eviction because the String Pool keeps a strong reference to literals; also, `WeakHashMap` is not thread-safe.",
            importantTakeaways: [
              "Strong -> never collected while reachable; Soft -> collected under memory pressure; Weak -> collected on next GC; Phantom -> post-collection cleanup only.",
              "In `WeakHashMap`, keys are weak, not values—never let a value strongly reference its own key.",
              "Use `java.lang.ref.Cleaner` (Java 9+) instead of deprecated `finalize()` for native resource cleanup."
            ],
            followUpQuestions: [
              {
                "question": "Why does `ThreadLocalMap` use `WeakReference` for its ThreadLocal keys, yet STILL leak memory?",
                "answer": "In `ThreadLocalMap`, only the **key** (the `ThreadLocal` object) is a `WeakReference`. If the `ThreadLocal` stops being referenced, the key is collected, leaving an entry with a `null` key whose **value** stays strongly referenced by the long-lived pooled thread until `.remove()` is called."
              },
              {
                "question": "Why did Java 9 deprecate `Object.finalize()` cleanly in favor of `java.lang.ref.Cleaner` + PhantomReferences?",
                "answer": "`finalize()` ran unpredictably on a single slow daemon thread, could accidentally resurrect dead objects by assigning `this` to a static field, and delayed GC reclamation. `Cleaner` uses `PhantomReference` callbacks post-mortem with zero resurrection risk."
              }
            ],
            usedInProduction: "`ThreadLocalMap` internals, reflection/class metadata caches (`WeakHashMap`), and Netty/DirectByteBuffer off-heap memory cleanup (`Cleaner`).",
            relatedTopics: ["ThreadLocal Leaks", "try-with-resources & finalize()", "Garbage Collection Roots"]
          }
        },
        {
          id: "j8-util-1",
          question: "What is Metaspace and how does it differ from PermGen?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Metaspace replaced PermGen in Java 8 to store class definitions, methods, and bytecode metadata. Unlike PermGen, which sat inside a fixed slice of the Java Heap, Metaspace uses native OS memory and grows automatically unless capped.",
            mentalModel: "PermGen was a small, fixed-size closet bolted inside the JVM Heap—once dynamic proxies filled it, the entire application crashed. Metaspace is an off-heap storage unit in native OS memory that expands as needed, though you should still put a ceiling on it inside containers.",
            whatItIs: "1. **How PermGen Worked (Java 7 and earlier)**:\n  - PermGen lived inside a contiguous slice of the JVM Heap with a small fixed maximum (`-XX:MaxPermSize`).\n  - Heavy reflection or dynamic proxy generation in Spring and Hibernate easily filled it, triggering `OutOfMemoryError: PermGen space`.\n\n2. **How Metaspace Works (Java 8+)**:\n  - Stores loaded class schemas, method metadata, and runtime constant pools in **native OS off-heap memory** instead of the Heap.\n  - Automatically expands when more classes load and reclaims dead class metadata whenever its `ClassLoader` is garbage collected.\n\n3. **Where Interned Strings & Statics Moved**:\n  - Interned `String` objects and `static` variables were moved out into the regular **Java Heap** (starting in Java 7 and completed in Java 8) so they get collected by normal Heap GC.",
            whyItExists: "Fixed PermGen limits caused frequent production crashes in enterprise frameworks that generate thousands of proxy classes at runtime. Moving class metadata to native memory eliminated brittle PermGen tuning and simplified Heap garbage collection.",
            comparisonTable: {
              title: "PermGen (Java 7) vs Metaspace (Java 8+)",
              headers: ["Dimension", "PermGen", "Metaspace"],
              rows: [
                ["Memory Location", "Contiguous Java Heap", "Native OS Off-Heap Memory"],
                ["Default Limit", "Fixed ~64–82MB max", "Auto-resizes up to OS RAM (cap in containers!)"],
                ["Interned Strings / Statics", "Inside PermGen (pre-7)", "Stored in Main Java Heap"],
                ["Tuning Flags", "-XX:MaxPermSize", "-XX:MetaspaceSize, -XX:MaxMetaspaceSize"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Modern container flags (Java 8–21):\n// -XX:MetaspaceSize=128m     -> Initial GC trigger threshold for class unloading\n// -XX:MaxMetaspaceSize=512m  -> Hard safety ceiling protecting pod RAM",
              explanation: "Setting `-XX:MaxMetaspaceSize` inside Docker or Kubernetes guarantees that runaway class generation throws a clear Java `OutOfMemoryError` instead of getting the entire container killed by the Linux OOM-Killer."
            },
            tradeoffs: "• **Advantages**: Eliminates fixed PermGen crashes and reduces Heap GC complexity.\n• **Pitfall**: Because Metaspace defaults to unlimited native memory, a dynamic proxy or ClassLoader leak can silently consume all OS RAM until the Linux kernel kills the pod.",
            importantTakeaways: [
              "PermGen lived inside the Java Heap with a fixed size; Metaspace lives in native OS memory and auto-expands.",
              "Interned strings and static variables live in the main Java Heap in Java 8+.",
              "Always set `-XX:MaxMetaspaceSize` in containerized services to protect pod memory."
            ],
            followUpQuestions: [
              {
                "question": "What error appears if Metaspace fills completely?",
                "answer": "The JVM throws `java.lang.OutOfMemoryError: Metaspace` when allocated class metadata reaches `-XX:MaxMetaspaceSize` (or native memory runs out)."
              },
              {
                "question": "Can Metaspace still trigger an `OutOfMemoryError` (`OOM: Metaspace`) even though it auto-expands cleanly in native OS RAM?",
                "answer": "Yes. Dynamic proxy generation (CGLIB, Spring AOP, Hibernate, or Groovy scripts) or hot-redeploy ClassLoader leaks can keep creating new classes until Metaspace hits `-XX:MaxMetaspaceSize` or exhausts OS memory."
              }
            ],
            usedInProduction: "Kubernetes JVM pod sizing and diagnosing Spring/Hibernate dynamic proxy or ClassLoader leaks.",
            relatedTopics: ["JVM Runtime Memory Areas", "ClassLoader Delegation", "OOM Debugging"]
          }
        },
        {
          id: "j8-util-2",
          question: "How do you configure and monitor Metaspace (`-XX:MetaspaceSize`) and fix Metaspace OOM?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`-XX:MetaspaceSize` sets the initial threshold that triggers a class-unloading GC—it is not the starting allocation size. `-XX:MaxMetaspaceSize` sets the hard ceiling, and fixing Metaspace OOM means finding leaked ClassLoaders or runaway proxy generation.",
            mentalModel: "`-XX:MetaspaceSize` is a high-water alarm bell that triggers cleanup when crossed, while `-XX:MaxMetaspaceSize` is the roof height that cannot be exceeded.",
            whatItIs: "1. **Configuring `-XX:MetaspaceSize` vs `-XX:MaxMetaspaceSize`**:\n  - `-XX:MetaspaceSize` defaults to roughly 21 MB. Once Spring Boot loads 21 MB of classes at startup, the JVM triggers an early Full GC to try unloading classes and raises the threshold.\n  - Setting `-XX:MetaspaceSize=128m` or `256m` avoids unnecessary startup Full GCs.\n  - `-XX:MaxMetaspaceSize=512m` caps maximum native memory usage.\n\n2. **Monitoring Live Metaspace Usage**:\n  - Run `jcmd <pid> VM.metaspace` or `jcmd <pid> VM.classloader_stats` in production, or inspect `MemoryPoolMXBean` metrics via Micrometer/Prometheus.\n\n3. **Finding and Fixing Metaspace OOM Leaks**:\n  - Look for thousands of repeating generated classes (such as `$$EnhancerBySpringCGLIB` or dynamic Groovy/Nashorn scripts) pinned by ClassLoaders that are never garbage collected.\n  - Fix by caching generated proxies/scripts, closing custom `URLClassLoader`s, or removing `ThreadLocal` references to classes from hot-redeployed modules.",
            whyItExists: "Misreading `-XX:MetaspaceSize` as an initial allocation causes unnecessary startup GC pauses, while leaving Metaspace uncapped in containers risks sudden Exit Code 137 (`OOMKilled`) crashes.",
            codeDemo: {
              language: "java",
              code: "// Inspect Metaspace telemetry inside JVM:\nfor (MemoryPoolMXBean pool : ManagementFactory.getMemoryPoolMXBeans()) {\n    if (pool.getName().contains(\"Metaspace\")) {\n        var u = pool.getUsage();\n        System.out.printf(\"Metaspace used=%dMB max=%dMB%n\", u.getUsed() >> 20, u.getMax() >> 20);\n    }\n}",
              explanation: "Reads live Metaspace committed and max sizes directly from JVM JMX `MemoryPoolMXBean` telemetry."
            },
            tradeoffs: "• **Advantages of tuning**: Prevents warmup GC pauses and enforces strict off-heap safety bounds.\n• **Pitfall**: Setting `-XX:MetaspaceSize` too low triggers repeated Full GCs right during application startup; setting `-XX:MaxMetaspaceSize` too tight causes startup failure if reflection-heavy frameworks load more metadata.",
            importantTakeaways: [
              "`-XX:MetaspaceSize` is the initial GC trigger threshold (not initial memory reserved); `-XX:MaxMetaspaceSize` is the hard cap.",
              "Inspect live classloader counts and Metaspace breakdown with `jcmd <pid> VM.classloader_stats` and `jcmd <pid> VM.metaspace`.",
              "Metaspace OOM is usually caused by ClassLoader leaks or unbounded dynamic proxy/script generation."
            ],
            followUpQuestions: [
              {
                "question": "Which command shows exact loaded class & ClassLoader counts in production?",
                "answer": "Run `jcmd <pid> VM.classloader_stats` to list every ClassLoader and its class count, or `jcmd <pid> VM.metaspace` for detailed native chunk usage."
              },
              {
                "question": "Why does configuring `-XX:MetaspaceSize=256m` prevent early startup Full GCs cleanly even though `MetaspaceSize` isn't a hard maximum?",
                "answer": "Because `-XX:MetaspaceSize` is the initial high-water GC trigger (default ~21 MB), Spring Boot apps quickly cross it during startup and trigger wasted Full GCs while the threshold steps upward. Raising it to `256m` eliminates those warmup pauses."
              }
            ],
            usedInProduction: "Kubernetes JVM container sizing, Micrometer JVM memory dashboards, and auditing CGLIB or scripting engine leaks.",
            relatedTopics: ["Metaspace vs PermGen", "OOM Debugging", "ClassLoader Delegation"]
          }
        }
      ]
    },
    {
      id: "garbage-collection",
      title: "Garbage Collection Mechanics",
      questions: [
        {
          id: "jc-jvm-1",
          question: "How does Garbage Collection work in Java (Generations, Minor/Major GC, GC Roots & STW)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Java GC frees unreachable Heap objects by tracing from GC Roots like thread stacks and static fields. Because most objects die quickly, the Heap splits into Young and Old generations so short-lived objects clear fast during brief Stop-The-World pauses.",
            mentalModel: "GC works like cleaning a busy restaurant kitchen. Most scraps (temporary request DTOs) are tossed out quickly in small countertop bins (**Eden / Minor GC**). Sturdy cookware that survives several sweeps moves to the permanent pantry (**Old Generation**). Briefly calling 'Hands off!' while wiping counters (**Stop-The-World**) keeps everyone's count accurate.",
            whatItIs: "1. **Finding Live Objects via GC Roots**:\n  - An object stays alive only if it can be reached by following references from a **GC Root**: local variables on active thread stacks, `static` fields, active JNI references, or monitor locks.\n  - Anything unreachable is garbage—even two objects pointing to each other in a cycle.\n\n2. **Generational Heap Flow (Why Most Objects Die Young)**:\n  - New objects are allocated in **Eden** (inside Young Gen) using fast thread-local buffers (**TLAB**s) without global locking.\n  - **Minor GC**: When Eden fills up, GC copies only the few surviving objects into a **Survivor** space (`S0` or `S1`), increments their age, and wipes Eden clean in one sweep (`O(live)` work, not `O(heap)`).\n  - **Promotion**: Objects that survive enough Minor GCs (up to `MaxTenuringThreshold`, default 15) are promoted to **Old Generation**.\n  - **Major / Mixed GC**: Collects Old Generation less frequently when long-lived objects fill up.\n\n3. **Stop-The-World (STW) Pauses & Safepoints**:\n  - To scan roots or move objects safely without application threads changing pointers mid-move, the JVM briefly pauses threads at bytecode **Safepoints**.\n  - **G1GC** (default in Java 9–21) aims for bounded ~200 ms pauses, while **Generational ZGC** (Java 21+) keeps STW pauses under 1 ms.",
            whyItExists: "Manual `malloc()` and `free()` in C/C++ cause memory leaks, dangling pointers, and double-free crashes. Automatic generational GC eliminates those bugs while keeping throughput high and tail latencies predictable.",
            internalWorking: "1. **TLAB Allocation**: Each thread grabs a small private chunk of Eden so `new OrderDto()` is a single CPU pointer increment (`top += size`).\n2. **Safepoint Polling**: Application threads check a JVM safepoint poll page at loop backedges and method returns; when GC starts, all threads park cleanly.\n3. **Card Tables & Remembered Sets**: To run a fast Minor GC without scanning the entire Old Gen, GC uses a Card Table / Remembered Set tracking which Old Gen objects point into Young Gen.",
            flowDiagram: {
              title: "Java Object Allocation & Generational GC Lifecycle",
              subtitle: "From Eden allocation through Survivor aging to Old Gen promotion",
              steps: [
                {
                  step: 1,
                  icon: "🐣",
                  title: "Allocate Object in Eden Space (TLAB)",
                  desc: "Fast pointer-bump allocation in Young Generation without locking"
                },
                {
                  step: 2,
                  icon: "🧹",
                  title: "Eden Fills -> Minor GC Runs from GC Roots",
                  desc: "Short STW pause marks only reachable objects (~95% are dead & skipped!)",
                  highlight: true
                }
              ],
              branches: {
                condition: "What Happens to Objects After Minor GC?",
                options: [
                  {
                    label: "Unreachable (Dead Garbage ~95%)",
                    color: "green",
                    badgeText: "✓ RECLAIMED INSTANTLY",
                    description: "Not copied -> Eden wipes clean",
                    steps: [
                      {
                        step: "D1",
                        icon: "💨",
                        title: "Zero Cost Per Dead Object",
                        desc: "Eden flips empty in one sweep without scanning dead objects"
                      }
                    ]
                  },
                  {
                    label: "Reachable Survivor -> Age++",
                    color: "amber",
                    badgeText: "⚡ COPY S0 <-> S1",
                    description: "Survives multiple Minor GCs",
                    steps: [
                      {
                        step: "S1",
                        icon: "📦",
                        title: "Promoted to Old Generation at Age Threshold (15)",
                        desc: "Caches, Spring singletons, and long sessions move to Old Gen"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "G1 TARGETS BOUNDED PAUSES (~200ms) | ZGC KEEPS STW < 1ms",
              terminalDesc: "See Modern Garbage Collectors topic for deep dives into G1, ZGC, and Shenandoah"
            },
            codeDemo: {
              language: "java",
              code: "// Observing object promotion & GC logs in Java 17:\n// java -Xms2g -Xmx2g -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -Xlog:gc* -jar app.jar\npublic void requestHandler() {\n    // Short-lived DTO: dies in Eden during next Minor GC (~microseconds!)\n    var dto = new OrderDto(\"ORD-1\", 42.0);\n    process(dto);\n} // dto becomes unreachable immediately when stack frame pops",
              explanation: "Short-lived request DTOs become unreachable as soon as `requestHandler()` returns, so Minor GC skips copying them and reclaims Eden cleanly without touching Old Gen."
            },
            tradeoffs: "• **Allocation vs Retention**: Creating many short-lived objects is cheap in generational GC, whereas retaining objects in static maps or large caches pushes them into Old Gen and causes expensive Full/Mixed GC pauses.\n• **Collector choice**: G1GC maximizes balanced throughput and memory efficiency, while ZGC delivers sub-millisecond pauses at the cost of slightly more CPU and memory headroom.",
            importantTakeaways: [
              "GC traces reachability from GC Roots (thread stacks, statics, JNI)—circular references between unreachable objects are still collected.",
              "Minor GC only copies live Young Gen objects, so high short-lived allocation rates are cheap.",
              "Keep `-Xms == -Xmx` in production servers to avoid heap resizing pauses, and inspect behavior with `-Xlog:gc*`."
            ],
            followUpQuestions: [
              {
                "question": "Why does `System.gc()` hurt production microservices?",
                "answer": "`System.gc()` is only a hint to the JVM, and by default it triggers a synchronous Stop-The-World Full GC across the entire Heap—freezing request threads for hundreds of milliseconds or seconds. Disable accidental calls with `-XX:+DisableExplicitGC` (or `-XX:+ExplicitGCInvokesConcurrent`)."
              },
              {
                "question": "Compare **G1GC** (Java 9–21 Default) vs **ZGC** (Generational ZGC Java 21+) — when pay ZGC's slight throughput cost?",
                "answer": "G1GC balances strong throughput with ~10–50 ms pauses on typical microservice heaps. Generational ZGC performs concurrent relocation using colored pointers and load barriers to keep pauses under 0.5 ms even on 200 GB+ heaps, making it ideal for ultra-low-latency APIs and matching engines."
              }
            ],
            usedInProduction: "Baseline GC sizing (`-Xms == -Xmx`), tuning G1 pause targets, and adopting Generational ZGC for latency-critical services.",
            relatedTopics: ["G1 GC & ZGC", "JVM Memory Areas", "OutOfMemoryError Debugging"]
          }
        },
        {
          id: "jc-jvm-2",
          question: "Your application suddenly starts throwing OutOfMemoryError. How would you debug it?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "First read the exact `OutOfMemoryError` subtype (`Java heap space`, `Metaspace`, `GC overhead limit exceeded`, or `unable to create new native thread`). Capture a heap dump via `-XX:+HeapDumpOnOutOfMemoryError` and inspect the Dominator Tree in Eclipse MAT to trace the leak to its GC Root.",
            mentalModel: "Debugging an `OutOfMemoryError` without a heap dump is like trying to figure out why a basement flooded after pumping all the water out. Capturing an `.hprof` snapshot freezes the scene so Eclipse MAT's Dominator Tree can point straight to the leaking tank.",
            whatItIs: "1. **Step 1 — Read the Exact Error Subtype**:\n  - `Java heap space`: Heap is full—usually an unbounded `Map`/cache, unpaginated SQL query loading millions of rows, or uncleaned `ThreadLocal`.\n  - `GC overhead limit exceeded`: Over 98% of CPU time is spent in GC reclaiming under 2% of Heap.\n  - `Metaspace`: Native class metadata is full from dynamic proxies or leaked ClassLoaders.\n  - `Unable to create new native thread`: OS thread/PID limit hit by unmanaged thread creation.\n\n2. **Step 2 — Capture a Heap Dump (`.hprof`)**:\n  - Always configure `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/app.hprof` in production.\n  - For a live degraded service before it crashes, run `jcmd <pid> GC.heap_dump /tmp/live.hprof`.\n\n3. **Step 3 — Trace the Leak in Eclipse MAT or VisualVM**:\n  - Open the **Dominator Tree** sorted by **Retained Heap** to find the single object holding gigabytes alive.\n  - Right-click and run **Path to GC Roots (exclude weak/soft refs)** to see which `static` field, Spring singleton, or `ThreadLocal` pins it.\n\n4. **Step 4 — Fix the Root Cause**:\n  - Replace unbounded maps with bounded TTL/size caches (Caffeine), paginate or stream large SQL exports, and always call `ThreadLocal.remove()` in `finally`.",
            whyItExists: "Simply doubling `-Xmx` hides a memory leak only temporarily while making Stop-The-World Full GC pauses much longer. Finding the exact retaining GC Root fixes the leak permanently.",
            flowDiagram: {
              title: "Production OutOfMemoryError Triage Playbook",
              subtitle: "Match the OOM variant -> capture snapshot -> trace GC root leak",
              steps: [
                {
                  step: 1,
                  icon: "🚨",
                  title: "OutOfMemoryError Crash Alert",
                  desc: "Check exact error subtype in stderr / Kubernetes container logs"
                }
              ],
              branches: {
                condition: "Which OOM Message Appeared?",
                options: [
                  {
                    label: "Java heap space / GC overhead",
                    color: "red",
                    badgeText: "📦 HEAP DUMP + MAT",
                    description: "Bounded objects pinned alive",
                    steps: [
                      {
                        step: "H1",
                        icon: "🔍",
                        title: "Analyze .hprof in Eclipse MAT Dominator Tree",
                        desc: "Trace Path to GC Roots -> fix unbounded cache / unpaginated SQL query / ThreadLocal"
                      }
                    ]
                  },
                  {
                    label: "Metaspace / Native Thread OOM",
                    color: "amber",
                    badgeText: "⚙️ OFF-HEAP / OS DIAGNOSTICS",
                    description: "Classloaders or native threads",
                    steps: [
                      {
                        step: "M1",
                        icon: "🧰",
                        title: "Run jcmd VM.classloader_stats or Thread.print",
                        desc: "Fix dynamic proxy generation loops or replace unmanaged threads with bounded pool"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "ADD -XX:+HeapDumpOnOutOfMemoryError IN ALL PODS",
              terminalDesc: "Point HeapDumpPath to an attached persistent volume so k8s crashes don't delete the dump"
            },
            codeDemo: {
              language: "java",
              code: "// Anti-pattern 1: Unbounded static Map without eviction\nprivate static final Map<String, byte[]> LEAKY_CACHE = new ConcurrentHashMap<>();\n\n// Anti-pattern 2: ThreadLocal left behind on pooled Tomcat/worker threads\nprivate static final ThreadLocal<byte[]> CTX = new ThreadLocal<>();\npublic void handleRequest() {\n    try {\n        CTX.set(new byte[1024 * 1024]);\n        // business logic...\n    } finally {\n        CTX.remove(); // MANDATORY cleanup before thread returns to pool!\n    }\n}",
              explanation: "Unbounded in-memory maps and pooled threads holding uncleaned `ThreadLocal` values are the two most common sources of gradual Old Gen Heap exhaustion."
            },
            tradeoffs: "• **Advantages of `.hprof` dumps**: Gives exact class counts, retained sizes, and object reference paths.\n• **Pitfalls**: Writing an 8 GB heap dump pauses the JVM briefly and requires free disk space; in Kubernetes, drain traffic off the pod or write dumps to a mounted volume so pod restarts don't wipe the file.",
            importantTakeaways: [
              "Identify the exact OOM subtype first—Heap, Metaspace, and Native Thread OOMs require different tools.",
              "Enable `-XX:+HeapDumpOnOutOfMemoryError` and analyze the `.hprof` file in Eclipse MAT's Dominator Tree.",
              "Always clean up `ThreadLocal.remove()` in a `finally` block and bound every in-memory cache with Caffeine."
            ],
            followUpQuestions: [
              {
                "question": "What is the difference between Shallow Heap and Retained Heap in Eclipse MAT?",
                "answer": "**Shallow Heap** is the tiny memory occupied directly by one object's header and its own primitive/reference fields. **Retained Heap** is the total memory (that object plus every child object it exclusively keeps alive) that GC would free if that object were deleted—always sort by Retained Heap."
              },
              {
                "question": "How do you capture a Heap Dump (`OOM`) automatically inside Kubernetes containers without crashing pod volumes?",
                "answer": "Configure `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/` pointing to a mounted `emptyDir` or persistent volume with enough disk space, and keep `-XX:MaxRAMPercentage=75.0` so Linux doesn't OOM-kill the pod before the JVM writes the dump."
              }
            ],
            usedInProduction: "Primary SRE P1 runbook for Spring Boot Kubernetes services using `-XX:+HeapDumpOnOutOfMemoryError` and Eclipse MAT.",
            relatedTopics: ["Heap vs Thread Dump", "ThreadLocal Leaks", "Caffeine Cache"]
          }
        }
      ]
    }
  ]
};
