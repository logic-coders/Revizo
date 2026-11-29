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
            quickAnswer: "The JVM loads classes lazily on demand through **3 phases**: **Loading** (reads `.class` bytecode into a `Class<?>` object), **Linking** (Verify bytecode safety -> Prepare static fields with zero defaults -> Resolve symbolic references), and **Initialization** (runs static initializers and `static {}` blocks). Java follows **Parent Delegation**, asking Bootstrap -> Platform -> Application ClassLoader top-down so custom user code can never fake `java.lang.String`.",
            mentalModel: "Imagine verifying an airline badge at airport security.\n• When a badge is presented, the gate agent (**Application ClassLoader**) asks their boss (**Platform**), who asks federal headquarters (**Bootstrap**).\n• Only if headquarters doesn't issue that badge (`java.*`) does the local gate handle it — preventing anyone from forging a fake `java.lang.String` passport!",
            whatItIs: "1. **Step 1 — Loading**: Reads `.class` binary bytes from JARs, files, or network and creates a `java.lang.Class` metadata object inside Metaspace.\n2. **Step 2 — Linking (3 Sub-steps)**:\n  - **Verification**: Ensures bytecode is valid and obeys JVM stack/type safety rules.\n  - **Preparation**: Allocates memory for `static` variables and sets **default values** (`0`, `false`, `null`).\n  - **Resolution**: Replaces symbolic names (`java/lang/Object`) with direct memory references.\n3. **Step 3 — Initialization**: Assigns actual coded static values (`static int x = 10`) and runs `static {}` blocks.\n\n• **Parent Delegation Hierarchy**:\n  - **Bootstrap ClassLoader** (native C++): Loads core JDK classes (`java.lang.*`, `java.util.*`).\n  - **Platform ClassLoader** (formerly Extension): Loads JDK extension/platform modules (`java.sql`, `java.xml`).\n  - **Application ClassLoader**: Loads your classpath JARs and Spring classes.",
            whyItExists: "Prevents security spoofing (`java.lang.*` hijacking), avoids duplicate core class loading, and catches corrupt bytecode cleanly before execution.",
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
              explanation: "`String.class.getClassLoader()` returns `null` because the Bootstrap ClassLoader is implemented natively inside HotSpot C++."
            },
            tradeoffs: "• `Class.forName(\"com.Foo\")` triggers **Loading + Linking + Initialization (`static {}`)**, whereas `classLoader.loadClass(\"com.Foo\")` loads lazily without running `static {}` yet.",
            followUpQuestions: [
              {
                "question": "How is `ClassNotFoundException` different from `NoClassDefFoundError`?",
                "answer": "`ClassNotFoundException` is a checked exception when dynamically loading a class by string name (`Class.forName`) fails. `NoClassDefFoundError` is a fatal linkage error when a class existed at compile time (or failed inside its `static {}` initializer!), but is missing or broken at runtime."
              },
              {
                "question": "What causes `NoClassDefFoundError` vs `ClassNotFoundException` in production deployments?",
                "answer": "`ClassNotFoundException` (Checked) triggers when explicitly loading by string name (`Class.forName`) fails; `NoClassDefFoundError` (Error) happens when a class compiled cleanly yet is missing on runtime classpath (`OR its static initializer threw an exception on load 1 causing subsequent calls to abort!`)."
              }
            ],
            usedInProduction: "Tomcat isolates WAR apps with custom classloaders, OSGi/JPMS modularizes plugins, and Spring DevTools restarts modified classes cleanly.",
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
            quickAnswer: "**Stack** is per-thread memory holding method call frames, primitives, and object references (LIFO, fast, auto-freed on return; overflow throws `StackOverflowError`). **Heap** is shared memory storing all object instances, arrays, and the String Pool (managed by Garbage Collector; full throws `OutOfMemoryError: Java heap space`). **Metaspace** lives in native OS memory storing class metadata (replaced PermGen in Java 8).",
            mentalModel: "Think of **Stack** as a chef's small prep counter right next to them (super fast, private to one chef, throws out scratch notes as soon as one dish returns). **Heap** is the main shared warehouse pantry holding every large container (`new Order()`), cleaned periodically by warehouse janitors (**GC**).",
            whatItIs: "• **Thread-Private Stack (JVM Stack)**:\n  - Created 1-per-thread (typically `1MB` default via `-Xss1m`).\n  - Stores method **frames**: local primitives, object reference pointers, and return addresses.\n  - Deep unchecked recursion blows up with `StackOverflowError`.\n\n• **Shared Heap (`-Xms` / `-Xmx`)**:\n  - Stores ALL objects (`new Object()`), arrays, and the String Constant Pool.\n  - Split logically into **Young Gen** (`Eden` + `Survivor S0/S1`) and **Old Gen** (long-lived objects).\n  - Managed by GC (G1 / ZGC).\n\n• **Metaspace (Native Off-Heap Memory, Java 8+)**:\n  - Stores class bytecode schemas, method metadata, and runtime constant pool.\n  - Replaced PermGen! Grows dynamically in native OS memory (cap with `-XX:MaxMetaspaceSize` in containers).\n\n• **Code Cache**: Native off-heap area where JIT compiler (C1/C2) caches compiled native machine instructions for hot loops.",
            whyItExists: "Understanding what lives in Stack vs Heap vs Off-Heap lets you tune Kubernetes pod memory limits safely (pod RAM != `-Xmx` alone!) and diagnose `OOM` vs `StackOverflow`.",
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
              explanation: "Inside containers, `-XX:MaxRAMPercentage=75.0` reserves 25% native RAM cleanly for Metaspace, thread stacks, GC structures, and Netty direct buffers."
            },
            tradeoffs: "• **Escape Analysis Optimization**: Modern HotSpot JIT can notice a local `new Point()` never leaves the method and allocate its fields directly on the **Stack / CPU registers** (Scalar Replacement), bypassing the Heap completely!",
            followUpQuestions: [
              {
                "question": "Why did Java 8 replace PermGen with Metaspace?",
                "answer": "PermGen had a fixed tiny heap cap (`-XX:MaxPermSize`) that triggered frequent OOM crashes in reflection-heavy apps (Spring, Hibernate) and complicated GC pauses. Moving class metadata to native OS memory (**Metaspace**) allows auto-resizing."
              },
              {
                "question": "What does JVM Escape Analysis + Scalar Replacement do cleanly when allocating temporary objects inside loops?",
                "answer": "If JIT (`C2 compiler`) proves an object (`new Point(x, y)`) never escapes the current thread/method, it eliminates Heap allocation completely (**Scalar Replacement**), storing `x` and `y` directly inside zero-GC CPU registers!"
              }
            ],
            usedInProduction: "Kubernetes pod resource tuning (`requests`/`limits` vs `MaxRAMPercentage`), thread stack sizing, and diagnosing native Linux OOM-Kills (Exit Code 137).",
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
            quickAnswer: "**Strong** references are normal variables (`User u = new User()`) — GC never collects them while reachable. **Soft (`SoftReference`)** objects survive until the JVM desperately needs memory (before OOM — useful for sensitive caches). **Weak (`WeakReference` / `WeakHashMap`)** objects get collected on the **very next GC cycle** once no strong reference remains. **Phantom (`PhantomReference` / `Cleaner`)** lets you run safe native cleanup after an object becomes unreachable.",
            mentalModel: "Imagine holding balloons on strings:\n• **Strong**: Tied with steel cable — GC never cuts it while you hold it.\n• **Soft**: Weak tape — GC cuts it ONLY if the warehouse is about to burst (low memory).\n• **Weak**: Tissue thread — GC cuts it cleanly on its very next sweep.\n• **Phantom**: Already unreachable; only sends you an alert bell (`ReferenceQueue`) so you can clean up native off-heap handles safely.",
            whatItIs: "• **Strong Reference**: Default `Object obj = new Object()`. Kept alive as long as reachable from any GC Root.\n\n• **`SoftReference<T>`**: Collected **only when Heap pressure is high** right before throwing `OutOfMemoryError`.\n\n• **`WeakReference<T>` & `WeakHashMap<K,V>`**: Collected on the **next GC run** as soon as no strong reference points to the key (note: in `WeakHashMap`, **keys** are weak, NOT values!).\n\n• **`PhantomReference<T>` & `Cleaner` (Java 9+)**: `.get()` always returns `null` (cannot resurrect object!). Paired with `ReferenceQueue` / `java.lang.ref.Cleaner` to safely release native OS resources, replacing deprecated `finalize()`.",
            whyItExists: "Eliminates subtle memory leaks inside metadata registries, caches, and ThreadLocal internal tables without manual C-style `free()`.",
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
              explanation: "Once `key` loses its strong reference (`key = null`), the next GC collects it and `WeakHashMap` removes the stale mapping automatically."
            },
            tradeoffs: "• **`WeakHashMap` trap**: Storing a `String` literal as a key won't get GC'd easily because the String Constant Pool still holds a strong reference to literals!",
            followUpQuestions: [
              {
                "question": "Why does `ThreadLocalMap` use `WeakReference` for its ThreadLocal keys, yet STILL leak memory?",
                "answer": "In `ThreadLocalMap`, the **key** (the `ThreadLocal` object) is a `WeakReference`, so if the `ThreadLocal` stops being used it gets collected — BUT the **value** stays strongly referenced by the Entry inside the long-lived pooled thread unless `.remove()` is called!"
              },
              {
                "question": "Why did Java 9 deprecate `Object.finalize()` cleanly in favor of `java.lang.ref.Cleaner` + PhantomReferences?",
                "answer": "`finalize()` suffered unpredictable GC pauses, allowed accidental object resurrection (`this` leaked back out during finalization!), and single finalizer threads choked easily—`Cleaner` tracks Phantom reachability cleanly post-reclamation without resurrection!"
              }
            ],
            usedInProduction: "`ThreadLocalMap` internals, reflection/class metadata caches (`WeakHashMap`), and Netty/DirectBuffer native cleanup (`Cleaner`).",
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
            quickAnswer: "**Metaspace** replaced PermGen in Java 8. Instead of living inside the fixed JVM Heap (`-XX:MaxPermSize`), Metaspace stores class definitions, methods, and runtime metadata in **native OS memory**, growing dynamically unless capped with `-XX:MaxMetaspaceSize`.",
            mentalModel: "PermGen was a rigid small closet bolted inside the JVM Heap — once dynamic proxies filled it, the whole app crashed. Metaspace is a native cloud storage locker outside the Heap that grows as classes load (cap it cleanly inside Docker!).",
            whatItIs: "• **PermGen (Java 7 & Earlier)**: Fixed slice inside Java Heap (`-XX:MaxPermSize`), frequently throwing `OutOfMemoryError: PermGen space` under heavy Spring/CGLIB reflection.\n\n• **Metaspace (Java 8+)**: Native OS off-heap RAM (`-XX:MaxMetaspaceSize`), reclaiming dead class metadata automatically whenever dynamic ClassLoaders are garbage collected.\n\n• **Interned Strings & Statics**: Moved out into the main **Java Heap** (Strings moved cleanly in Java 7+).",
            whyItExists: "Eliminated brittle fixed PermGen crashes in reflection-heavy servers and simplified Heap Garbage Collection.",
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
              explanation: "Always cap `-XX:MaxMetaspaceSize` in Docker/Kubernetes so runaway dynamic class generation triggers an exception cleanly rather than Linux OOM-killing the whole container."
            },
            tradeoffs: "• Unbounded Metaspace can eat container RAM silently -> always cap `-XX:MaxMetaspaceSize` in Kubernetes.",
            followUpQuestions: [
              {
                "question": "What error appears if Metaspace fills completely?",
                "answer": "`java.lang.OutOfMemoryError: Metaspace`."
              },
              {
                "question": "Can Metaspace still trigger an `OutOfMemoryError` (`OOM: Metaspace`) even though it auto-expands cleanly in native OS RAM?",
                "answer": "Yes! Dynamic proxy generation (`CGLIB / Spring AOP / Hibernate` classloader leaks on hot Tomcat/OSGi redeploys) fills native OS RAM endlessly until hitting `-XX:MaxMetaspaceSize` or triggering OS Linux OOM Killer (`always cap -XX:MaxMetaspaceSize cleanly in Docker containers!`)."
              }
            ],
            usedInProduction: "Kubernetes JVM pod sizing and diagnosing Spring/Hibernate dynamic proxy leaks.",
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
            quickAnswer: "`-XX:MetaspaceSize` sets the initial **GC trigger threshold** (high-water mark, NOT initial allocation), while `-XX:MaxMetaspaceSize` enforces a hard ceiling. Metaspace OOM usually comes from dynamic proxy/reflection generators (`CGLIB`, `ByteBuddy`, dynamic Groovy scripts) pinned by leaked ClassLoaders.",
            mentalModel: "`MetaspaceSize` is a water alarm bell triggering cleanup; `MaxMetaspaceSize` is the roof height before overflowing.",
            whatItIs: "• **`-XX:MetaspaceSize`**: Initial bytes allocated before triggering a Full/Class-unloading GC (set ~`128m–256m` in Spring Boot to avoid extra startup GCs).\n\n• **`-XX:MaxMetaspaceSize`**: Hard off-heap safety cap preventing OS pod OOM-kills.\n\n• **Diagnosing Metaspace Leaks**: Check `jcmd <pid> VM.classloader_stats` or Eclipse MAT **ClassLoader Explorer** to spot duplicate generated proxy classes (`$$EnhancerBySpringCGLIB`) never unloading.",
            whyItExists: "Protects Docker pods from Exit Code 137 (`OOMKilled`) caused by unbounded off-heap growth.",
            codeDemo: {
              language: "java",
              code: "// Inspect Metaspace telemetry inside JVM:\nfor (MemoryPoolMXBean pool : ManagementFactory.getMemoryPoolMXBeans()) {\n    if (pool.getName().contains(\"Metaspace\")) {\n        var u = pool.getUsage();\n        System.out.printf(\"Metaspace used=%dMB max=%dMB%n\", u.getUsed() >> 20, u.getMax() >> 20);\n    }\n}",
              explanation: "Inspect live native Metaspace pools programmatically via `ManagementFactory.getMemoryPoolMXBeans()` or `jcmd <pid> VM.metaspace`."
            },
            tradeoffs: "• Setting `-XX:MetaspaceSize` too low triggers repeated Full GCs right during application warmup.",
            followUpQuestions: [
              {
                "question": "Which command shows exact loaded class & ClassLoader counts in production?",
                "answer": "`jcmd <pid> VM.classloader_stats` or `jcmd <pid> VM.metaspace`."
              },
              {
                "question": "Why does configuring `-XX:MetaspaceSize=256m` prevent early startup Full GCs cleanly even though `MetaspaceSize` isn't a hard maximum?",
                "answer": "`-XX:MetaspaceSize` sets the *initial high-water GC trigger threshold* (default tiny ~`21MB`!)—every time dynamic Spring classes cross 21MB, JVM fires unnecessary Metaspace Full GCs expanding upward; setting initial `MetaspaceSize == MaxMetaspaceSize` removes warm-up pauses!"
              }
            ],
            usedInProduction: "Kubernetes JVM container sizing and auditing CGLIB/reflection leaks.",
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
            quickAnswer: "Java GC automatically frees unreachable Heap objects starting from **GC Roots** (live thread stacks, static fields, active JNI refs). Because ~95% of objects die young (**Weak Generational Hypothesis**), the Heap is split into **Young Gen** (`Eden` + `Survivor S0/S1` for fast frequent Minor GCs) and **Old Gen** (long-lived objects collected less often via Major/Mixed GC). During **Stop-The-World (STW)** pauses, application threads freeze briefly so object references stay consistent.",
            mentalModel: "GC works like clearing a busy kitchen:\n• Most scraps (95% of temporary DTOs/loop objects) are tossed out quickly in small countertop bins (**Eden / Minor GC**).\n• Durable tools that survive several sweeps get moved to the permanent pantry (**Old Generation**).\n• Briefly shouting Hands off! while wiping counters (**Stop-The-World**) keeps references accurate.",
            whatItIs: "1. **Reachability Analysis (GC Roots)**: An object stays alive ONLY if reachable from a **GC Root**:\n  - Local variables & parameters on active Thread Stacks.\n  - `static` class variables.\n  - Synchronized monitor locks & active JNI references.\n2. **Generational Heap Flow (Mark-Copy & Compact)**:\n  - New objects start in **Eden** (inside Young Gen via fast Thread-Local Allocation Buffers — TLAB).\n**Minor GC:**\n• When Eden fills up, surviving objects copy into Survivor `To` (`S0` <-> `S1`), incrementing their age\n• Dead objects simply vanish (`O(live)`, NOT `O(heap)`!).\n  - **Promotion**: Surviving `MaxTenuringThreshold` (default 15) sweeps promotes an object to **Old Generation**.\n3. **Stop-The-World (STW) & Safepoints**: JVM pauses mutator threads at clean bytecode **Safepoints** during root scanning or compaction — G1 targets bounded pauses (`200ms`), while **ZGC** keeps STW `< 1ms`.",
            whyItExists: "Eliminates manual `free()`, dangling pointers, and double-free crashes while letting G1, ZGC, and Shenandoah specialize for throughput vs sub-millisecond tail latency.",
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
              explanation: "Most request-scoped DTOs die right inside Eden before ever touching Old Generation — avoiding expensive Full GCs."
            },
            tradeoffs: "• **High Allocation Rate:** Allocating lots of short-lived objects cleanly isn't a leak (Minor GC handles them cheaply)\n• **Leaks:** Holding references in static caches or lists forces objects into Old Gen -> Full GC stalls!",
            followUpQuestions: [
              {
                "question": "Why does `System.gc()` hurt production microservices?",
                "answer": "`System.gc()` is only a hint, and by default triggers a full synchronous **Stop-The-World Full GC** across the entire heap! Always block accidental library calls using `-XX:+DisableExplicitGC` (or `-XX:+ExplicitGCInvokesConcurrent`)."
              },
              {
                "question": "Compare **G1GC** (Java 9–21 Default) vs **ZGC** (Generational ZGC Java 21+) — when pay ZGC's slight throughput cost?",
                "answer": "G1GC balances high throughput with short ~`10–50ms` target region pauses comfortably; **Generational ZGC** runs concurrent colored-pointer relocation achieving **`< 0.5ms` sub-millisecond pauses even on `200 GB+` heaps**, ideal for low-latency matching engines & gateways."
              }
            ],
            usedInProduction: "Baseline GC sizing (`-Xms == -Xmx`), diagnosing high Young allocation spikes, and choosing G1 vs ZGC for Spring Boot microservices.",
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
            quickAnswer: "Check the exact `OutOfMemoryError` message first (`Java heap space`, `Metaspace`, `GC overhead limit exceeded`, or `unable to create new native thread`). Always enable `-XX:+HeapDumpOnOutOfMemoryError` so the JVM saves an `.hprof` snapshot automatically, open it in **Eclipse MAT** (**Dominator Tree** + **Path to GC Roots**), and locate the collection or uncleaned `ThreadLocal` keeping objects alive.",
            mentalModel: "Debugging an OOM without a heap dump is guessing why a basement flooded after pumping all the water away. Always capture the snapshot (`-XX:+HeapDumpOnOutOfMemoryError`) first, then open Eclipse MAT's **Dominator Tree** — it highlights the exact leaking tank holding 80% of the water!",
            whatItIs: "1. **Step 1 — Read the Exact OOM Message**:\n  - `Java heap space`: Heap full (`-Xmx`) from unbounded lists/caches or huge unpaginated SQL queries.\n  - `Metaspace`: Native class metadata exhausted from dynamic CGLIB/ByteBuddy proxy leaks or hot-redeploy classloaders.\n  - `GC overhead limit exceeded`: >98% CPU spent in GC reclaiming <2% heap.\n  - `Unable to create new native thread`: OS thread/PID limit hit from unmanaged thread pools.\n2. **Step 2 — Capture Heap Dump Automatically**: Always add `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/dumps/app.hprof` (or trigger live dump via `jcmd <pid> GC.heap_dump file.hprof`).\n3. **Step 3 — Inspect in Eclipse MAT / VisualVM**:\n  - Check **Dominator Tree**: Reveals the top 1–2 objects holding gigabytes of **Retained Heap**.\n  - Trace **Shortest Path to GC Roots**: Shows which static field, Bean, or `ThreadLocal` pins the leak.\n4. **Step 4 — Patch Common Root Causes**:\n  - Add eviction/TTL (`Caffeine`) to unbounded `Map` caches.\n  - Paginate huge DB exports using JDBC streaming or Spring `Slice`/`Page`.\n  - Call `ThreadLocal.remove()` in `finally` blocks.",
            whyItExists: "Blindly doubling `-Xmx` hides memory leaks only for a few hours while making Stop-The-World pauses even longer.",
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
              explanation: "Static unbounded maps and uncleaned `ThreadLocal` values in thread pools are the #1 cause of gradual Old Gen leaks in Spring Boot services."
            },
            tradeoffs: "• Writing an 8GB `.hprof` file freezes the container briefly while dumping — ensure enough disk space or route traffic off that pod first with `jcmd`.",
            followUpQuestions: [
              {
                "question": "What is the difference between Shallow Heap and Retained Heap in Eclipse MAT?",
                "answer": "**Shallow Heap** is just the tiny bytes of the object header + its own fields. **Retained Heap** is the massive total memory (object + all exclusive child arrays/maps) that GC can reclaim once that single object dies — always sort Dominator Tree by **Retained Heap**!"
              },
              {
                "question": "How do you capture a Heap Dump (`OOM`) automatically inside Kubernetes containers without crashing pod volumes?",
                "answer": "Set `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/` backed by an ephemeral volume + inspect retained dominator trees cleanly inside **Eclipse MAT** (note: **Container-aware `-XX:MaxRAMPercentage=75.0`** leaves 25% native OS headroom for Metaspace/stacks!)."
              }
            ],
            usedInProduction: "Primary SRE P1 runbook across Spring Boot Kubernetes clusters using `-XX:+HeapDumpOnOutOfMemoryError` and Eclipse MAT.",
            relatedTopics: ["Heap vs Thread Dump", "ThreadLocal Leaks", "Caffeine Cache"]
          }
        }
      ]
    }
  ]
};
