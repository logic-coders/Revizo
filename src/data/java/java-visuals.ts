import { SDVisualDiagram } from "@/types";

export const javaVisualDiagrams: Record<string, SDVisualDiagram[]> = {
  "java-fund-2": [
    {
      kind: "resolution-flow",
      title: "JDK vs JRE vs JVM — Compilation to Native Execution",
      subtitle: "How .java source becomes platform-independent bytecode and native machine code",
      steps: [
        {
          step: 1,
          actorLabel: "JDK (javac)",
          actorSub: "Dev Kit",
          actorIcon: "🛠️",
          actionTitle: "Compiles Hello.java -> Hello.class (Bytecode)",
          edgeToNextLabel: "JAR / Classpath",
        },
        {
          step: 2,
          actorLabel: "ClassLoader",
          actorSub: "JRE / JVM",
          actorIcon: "📦",
          actionTitle: "Loading -> Linking (Verify/Prepare/Resolve) -> Init",
          edgeToNextLabel: "Method Area",
        },
        {
          step: 3,
          actorLabel: "JVM Runtime",
          actorSub: "Heap + Stack",
          actorIcon: "🧠",
          actionTitle: "Allocates Objects in Heap & Frames in Thread Stacks",
          edgeToNextLabel: "Bytecode Stream",
        },
        {
          step: 4,
          actorLabel: "Interpreter + JIT",
          actorSub: "C1 / C2 Compiler",
          actorIcon: "⚡",
          actionTitle: "Interprets cold paths; JIT compiles hot loops to Native CPU",
        },
      ],
      footerNote: "JDK = JRE + Dev Tools (javac, jcmd, jfr) | JRE = JVM + Core Libraries (java.base)",
    },
  ],

  "java-oop-13": [
    {
      kind: "sequence",
      title: "Runtime Polymorphism & Dynamic Method Dispatch (vtable)",
      subtitle: "Reference type is checked at compile time; actual Heap object class wins at runtime",
      actors: ["Caller", "Compiler (javac)", "Heap Object (Child)", "vtable"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "Payment p = new UpiPayment(); p.pay()",
          note: "Compile-time: verifies pay() exists on Payment",
          tone: "accent",
        },
        {
          step: 2,
          from: 0,
          to: 2,
          label: "JVM reads object header Klass pointer",
          note: "Finds actual runtime type = UpiPayment",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "invokevirtual -> vtable[slot]",
          note: "Resolves UpiPayment.pay() implementation",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "Executes UpiPayment.pay()",
          note: "Note: static methods & fields bind at compile time!",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "jc-str-1": [
    {
      kind: "dual-topology",
      title: "String Constant Pool (SCP) vs Heap Allocation",
      subtitle: "Why literals share 1 SCP object while `new String()` allocates a separate Heap wrapper",
      leftPanel: {
        label: "String Literal (SCP Reuse)",
        badge: "0 Extra Heap Objects",
        tone: "success",
        nodes: [
          { id: "s1", label: "String a = \"java\"", sub: "Stack Ref #1", shape: "client", x: 65, y: 75 },
          { id: "s2", label: "String b = \"java\"", sub: "Stack Ref #2", shape: "client", x: 65, y: 155 },
          { id: "scp", label: "SCP: \"java\"", sub: "1 Shared Instance", shape: "db", x: 265, y: 115 },
        ],
        edges: [
          { from: "s1", to: "scp", label: "points to", tone: "success" },
          { from: "s2", to: "scp", label: "a == b is true", tone: "success" },
        ],
        caption: "Immutability makes sharing safe across threads and security checks.",
      },
      rightPanel: {
        label: "new String(\"java\")",
        badge: "Heap + SCP",
        tone: "warn",
        nodes: [
          { id: "s3", label: "String c = new ...", sub: "Stack Ref", shape: "client", x: 55, y: 115 },
          { id: "heap", label: "Heap Object", sub: "New Wrapper", shape: "server", x: 185, y: 115 },
          { id: "scp2", label: "SCP: \"java\"", sub: "Pooled Literal", shape: "db", x: 310, y: 115 },
        ],
        edges: [
          { from: "s3", to: "heap", label: "a == c is false", tone: "warn" },
          { from: "heap", to: "scp2", label: "c.intern() -> SCP", dashed: true, tone: "accent" },
        ],
        caption: "Always compare Strings with `.equals()`, never `==`.",
      },
    },
  ],

  "jc-col-1": [
    {
      kind: "resolution-flow",
      title: "HashMap put(k, v) & get(k) Internal Pipeline (Java 8+)",
      subtitle: "From hash perturbation and bucket index to LinkedList and Red-Black Treeification",
      steps: [
        {
          step: 1,
          actorLabel: "hash(key)",
          actorSub: "h ^ (h >>> 16)",
          actorIcon: "🔑",
          actionTitle: "Spreads upper hash bits to reduce low-bit collisions",
          edgeToNextLabel: "Index = (n - 1) & hash",
        },
        {
          step: 2,
          actorLabel: "Bucket[i]",
          actorSub: "Node<K,V>[] table",
          actorIcon: "🗂️",
          actionTitle: "Empty bucket? Insert Node directly in O(1)",
          edgeToNextLabel: "Hash Collision",
        },
        {
          step: 3,
          actorLabel: "LinkedList",
          actorSub: "equals() check",
          actorIcon: "🔗",
          actionTitle: "Traverse nodes; overwrite if key.equals() matches, else append",
          edgeToNextLabel: "Bin >= 8 & cap >= 64",
        },
        {
          step: 4,
          actorLabel: "Red-Black Tree",
          actorSub: "TreeNode<K,V>",
          actorIcon: "🌳",
          actionTitle: "Treeifies bin so worst-case lookup drops from O(n) to O(log n)",
        },
      ],
      bypassPaths: [
        {
          fromStep: 2,
          toStep: 4,
          label: "Resize (2x) when size > capacity * 0.75",
          tone: "warn",
        },
      ],
      footerNote: "Default initial capacity = 16, load factor = 0.75, TREEIFY_THRESHOLD = 8, UNTREEIFY_THRESHOLD = 6.",
    },
  ],

  "java-17-c-coll-2": [
    {
      kind: "sequence",
      title: "ConcurrentHashMap Java 8+ Thread-Safety (CAS + Bin Lock)",
      subtitle: "Lock-free CAS for empty buckets; synchronized only on the colliding bucket head",
      actors: ["Thread 1", "Thread 2", "Bucket[i] (CAS)", "Head Node Lock"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 2,
          label: "put(k1, v1) -> table[i] == null",
          note: "Lock-free CAS (Compare-And-Swap) succeeds!",
          tone: "success",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "put(k2, v2) -> collision at table[i]",
          note: "CAS sees non-null head node",
          tone: "warn",
        },
        {
          step: 3,
          from: 1,
          to: 3,
          label: "synchronized (headNode)",
          note: "Locks ONLY bucket i; other 15+ buckets stay unlocked",
          tone: "accent",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "get(k) reads volatile val/next",
          note: "Reads are 100% lock-free!",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "java-con-extra-1": [
    {
      kind: "resolution-flow",
      title: "Java 6 Thread.State Lifecycle Transitions",
      subtitle: "How a Thread moves from NEW to RUNNABLE, blocked/waiting states, and TERMINATED",
      steps: [
        {
          step: 1,
          actorLabel: "NEW",
          actorSub: "new Thread()",
          actorIcon: "🆕",
          actionTitle: "Object created; OS thread not yet started",
          edgeToNextLabel: "t.start()",
        },
        {
          step: 2,
          actorLabel: "RUNNABLE",
          actorSub: "Ready / Running",
          actorIcon: "🏃",
          actionTitle: "Eligible for or executing on CPU via OS scheduler",
          edgeToNextLabel: "wait() / lock / sleep()",
        },
        {
          step: 3,
          actorLabel: "BLOCKED / WAITING",
          actorSub: "TIMED_WAITING",
          actorIcon: "⏸️",
          actionTitle: "BLOCKED on monitor lock; WAITING on notify()/join()/park()",
          edgeToNextLabel: "notify() / lock acquired",
        },
        {
          step: 4,
          actorLabel: "TERMINATED",
          actorSub: "Dead",
          actorIcon: "🏁",
          actionTitle: "run() returned or threw uncaught exception (cannot restart)",
        },
      ],
      footerNote: "Calling t.run() directly executes synchronously on the caller thread without starting a new OS thread.",
    },
  ],

  "java-17-atom-1": [
    {
      kind: "dual-topology",
      title: "Java Memory Model (JMM): Stale CPU Cache vs `volatile` Happens-Before",
      subtitle: "Why non-volatile writes stay invisible across CPU cores until flushed to Main Memory",
      leftPanel: {
        label: "Without volatile (Data Race)",
        badge: "Stale L1 Cache",
        tone: "danger",
        nodes: [
          { id: "t1", label: "Thread 1 (Core 1)", sub: "ready = true", shape: "server", x: 65, y: 80 },
          { id: "c1", label: "Core 1 L1 Cache", sub: "ready=true (local)", shape: "cache", x: 185, y: 80 },
          { id: "c2", label: "Core 2 L1 Cache", sub: "ready=false (stale!)", shape: "cache", x: 185, y: 160 },
          { id: "t2", label: "Thread 2 (Core 2)", sub: "Infinite loop!", shape: "server", x: 305, y: 160 },
        ],
        edges: [
          { from: "t1", to: "c1", label: "write", tone: "warn" },
          { from: "c2", to: "t2", label: "reads false", tone: "danger" },
        ],
        caption: "JIT hoisting + CPU store buffers hide updates across threads.",
      },
      rightPanel: {
        label: "With volatile / synchronized",
        badge: "Happens-Before",
        tone: "success",
        nodes: [
          { id: "vt1", label: "Thread 1", sub: "data=42; ready=true", shape: "server", x: 65, y: 115 },
          { id: "ram", label: "Main Memory", sub: "StoreLoad Barrier", shape: "db", x: 185, y: 115 },
          { id: "vt2", label: "Thread 2", sub: "Reads ready==true", shape: "server", x: 305, y: 115 },
        ],
        edges: [
          { from: "vt1", to: "ram", label: "flush + fence", tone: "success" },
          { from: "ram", to: "vt2", label: "sees data=42!", tone: "success" },
        ],
        caption: "Volatile write happens-before every subsequent volatile read.",
      },
    },
  ],

  "java-17-loom-1": [
    {
      kind: "dual-topology",
      title: "Platform Threads (1:1 OS) vs Java 21 Virtual Threads (M:N Carrier)",
      subtitle: "How Virtual Threads unmount on blocking I/O to scale to millions of concurrent tasks",
      leftPanel: {
        label: "Platform Threads (1:1)",
        badge: "~1 MB Stack Each",
        tone: "warn",
        nodes: [
          { id: "req", label: "10,000 Requests", sub: "DB / HTTP I/O", shape: "client", x: 65, y: 115 },
          { id: "os", label: "OS Thread Pool", sub: "Blocked Waiting", shape: "server", x: 185, y: 115 },
          { id: "cpu", label: "CPU Cores", sub: "99% Idle / Context Switch", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "req", to: "os", label: "1:1 pinned", tone: "warn" },
          { from: "os", to: "cpu", label: "OOM / exhausted", tone: "danger" },
        ],
        caption: "Capped around a few thousand threads due to ~1MB OS stacks.",
      },
      rightPanel: {
        label: "Virtual Threads (Project Loom)",
        badge: "M:N Continuation",
        tone: "success",
        nodes: [
          { id: "vr", label: "1M Virtual Threads", sub: "Heap Stack Chunks", shape: "client", x: 65, y: 115 },
          { id: "fj", label: "Carrier Pool", sub: "ForkJoinPool (=Cores)", shape: "server", x: 185, y: 115 },
          { id: "io", label: "Blocking I/O", sub: "Unmounts cleanly!", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "vr", to: "fj", label: "mounts on run", tone: "success" },
          { from: "fj", to: "io", label: "yields carrier", tone: "accent" },
        ],
        caption: "Never pool virtual threads; avoid synchronized around blocking I/O (Java 21-23).",
      },
    },
  ],

  "java-17-gc-1": [
    {
      kind: "resolution-flow",
      title: "G1 GC Region-Based Generational Collection",
      subtitle: "How G1 splits the Heap into equal regions and evacuates live objects within MaxGCPauseMillis",
      steps: [
        {
          step: 1,
          actorLabel: "Eden Regions",
          actorSub: "TLAB Allocation",
          actorIcon: "🌱",
          actionTitle: "New objects allocate fast in thread-local TLABs",
          edgeToNextLabel: "Young GC (STW)",
        },
        {
          step: 2,
          actorLabel: "Survivor Regions",
          actorSub: "Age Counter++",
          actorIcon: "♻️",
          actionTitle: "Live objects evacuate; dead objects vanish with zero sweep",
          edgeToNextLabel: "Tenuring Threshold",
        },
        {
          step: 3,
          actorLabel: "Old Regions",
          actorSub: "Concurrent Mark",
          actorIcon: "🏛️",
          actionTitle: "SATB concurrent marking identifies garbage-rich Old regions",
          edgeToNextLabel: "Mixed GC",
        },
        {
          step: 4,
          actorLabel: "Mixed Evacuation",
          actorSub: "Garbage First",
          actorIcon: "🧹",
          actionTitle: "Collects Young + highest-garbage Old regions to meet pause target",
        },
      ],
      footerNote: "Objects > 50% region size allocate in Humongous regions; tune region size if humongous allocations spike.",
    },
  ],

  "j8-stream-3": [
    {
      kind: "sequence",
      title: "Stream API Lazy Evaluation & Vertical Short-Circuiting",
      subtitle: "Elements flow one-by-one through intermediate ops and stop as soon as terminal op is satisfied",
      actors: ["Source (List)", "filter()", "map()", "findFirst()"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "Element #1 (\"a\") -> filter(len > 2)",
          note: "Fails predicate; never reaches map()",
          tone: "warn",
        },
        {
          step: 2,
          from: 0,
          to: 1,
          label: "Element #2 (\"java\") -> filter(len > 2)",
          note: "Passes predicate!",
          tone: "accent",
        },
        {
          step: 3,
          from: 1,
          to: 2,
          label: "map(String::toUpperCase)",
          note: "Transforms ONLY \"java\" -> \"JAVA\"",
          tone: "accent",
        },
        {
          step: 4,
          from: 2,
          to: 3,
          label: "findFirst() returns Optional[\"JAVA\"]",
          note: "Short-circuits! Remaining 1M elements are NEVER touched",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "j8-async-1": [
    {
      kind: "sequence",
      title: "CompletableFuture Non-Blocking Composition Pipeline",
      subtitle: "Chaining async stages without blocking caller threads via Future.get()",
      actors: ["Request Thread", "ForkJoinPool (Async)", "Downstream API", "Fallback"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "supplyAsync(() -> fetchUser(id))",
          note: "Returns CompletableFuture immediately",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "thenCompose(u -> fetchOrdersAsync(u))",
          note: "Flattens nested CompletableFuture<CompletableFuture<T>>",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "exceptionally(ex -> emptyOrders)",
          note: "Recovers gracefully on timeout/error",
          tone: "warn",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "thenAccept(sendResponse)",
          note: "Use a dedicated Executor for blocking I/O!",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "jc-jvm-4": [
    {
      kind: "resolution-flow",
      title: "JVM ClassLoader Parent Delegation & Loading Pipeline",
      subtitle: "Loading -> Linking (Verify, Prepare, Resolve) -> Initialization with Parent-First Security",
      steps: [
        {
          step: 1,
          actorLabel: "AppClassLoader",
          actorSub: "Classpath / JARs",
          actorIcon: "📦",
          actionTitle: "Delegates upward first instead of loading immediately",
          edgeToNextLabel: "Delegates Up",
        },
        {
          step: 2,
          actorLabel: "Platform -> Bootstrap",
          actorSub: "java.base (C++)",
          actorIcon: "🏛️",
          actionTitle: "Bootstrap loads core `java.lang.*` classes (prevents spoofing `java.lang.String`!)",
          edgeToNextLabel: "Found / Fallback",
        },
        {
          step: 3,
          actorLabel: "Linking",
          actorSub: "Verify / Prepare / Resolve",
          actorIcon: "🔍",
          actionTitle: "Verifies bytecode safety, zeroes static fields, resolves symbolic refs",
          edgeToNextLabel: "clinit()",
        },
        {
          step: 4,
          actorLabel: "Initialization",
          actorSub: "static {} blocks",
          actorIcon: "⚡",
          actionTitle: "Executes static initializers & assigns static values once per ClassLoader",
        },
      ],
    },
  ],

  "jc-jvm-5": [
    {
      kind: "dual-topology",
      title: "JVM Runtime Memory Areas: Thread-Shared vs Thread-Private",
      subtitle: "Why Objects live on the shared Heap while local primitives & frames live on per-thread Stacks",
      leftPanel: {
        label: "Thread-Private Memory",
        badge: "1 Stack per Thread",
        tone: "accent",
        nodes: [
          { id: "st", label: "JVM Stack", sub: "Frames + Local Vars", shape: "server", x: 75, y: 115 },
          { id: "pc", label: "PC Register", sub: "Current Bytecode", shape: "cache", x: 205, y: 70 },
          { id: "nat", label: "Native Stack", sub: "JNI Calls", shape: "shield", x: 205, y: 160 },
        ],
        edges: [
          { from: "st", to: "pc", label: "tracks instruction", tone: "accent" },
          { from: "st", to: "nat", label: "deep recursion -> StackOverflowError", tone: "danger" },
        ],
        caption: "Automatically reclaimed when a method frame pops—zero GC overhead.",
      },
      rightPanel: {
        label: "Shared Memory (GC Managed)",
        badge: "All Threads",
        tone: "success",
        nodes: [
          { id: "hp", label: "Heap (Young + Old)", sub: "All Objects + Arrays", shape: "db", x: 105, y: 115 },
          { id: "mt", label: "Metaspace (Native)", sub: "Class Metadata + Bytecode", shape: "server", x: 275, y: 115 },
        ],
        edges: [
          { from: "hp", to: "mt", label: "Klass pointer", tone: "success" },
        ],
        caption: "Heap exhaustion throws OutOfMemoryError: Java heap space.",
      },
    },
  ],

  "jc-col-3": [
    {
      kind: "dual-topology",
      title: "ArrayList (Contiguous Array) vs LinkedList (Doubly-Linked Nodes)",
      subtitle: "Why CPU cache locality makes ArrayList faster in ~95% of real-world workloads",
      leftPanel: {
        label: "ArrayList<E>",
        badge: "O(1) Random Access",
        tone: "success",
        nodes: [
          { id: "arr", label: "Object[] elementData", sub: "Contiguous RAM", shape: "db", x: 115, y: 115 },
          { id: "cpu1", label: "CPU L1 Cache Line", sub: "Prefetches Neighbors", shape: "cache", x: 275, y: 115 },
        ],
        edges: [
          { from: "arr", to: "cpu1", label: "get(i) in O(1)", tone: "success" },
        ],
        caption: "Grows 1.5x on capacity overflow; zero per-element Node wrapper overhead.",
      },
      rightPanel: {
        label: "LinkedList<E>",
        badge: "O(n) Lookup + Node Overhead",
        tone: "warn",
        nodes: [
          { id: "n1", label: "Node 1", sub: "prev | item | next", shape: "server", x: 65, y: 115 },
          { id: "n2", label: "Node 2", sub: "Scattered in Heap", shape: "server", x: 185, y: 115 },
          { id: "n3", label: "Node 3", sub: "Pointer Chasing", shape: "server", x: 305, y: 115 },
        ],
        edges: [
          { from: "n1", to: "n2", label: "cache miss", tone: "warn" },
          { from: "n2", to: "n3", label: "cache miss", tone: "danger" },
        ],
        caption: "Use `ArrayDeque` instead for Stack/Queue workloads.",
      },
    },
  ],

  "jc-exc-2": [
    {
      kind: "sequence",
      title: "`try-with-resources` & Suppressed Exceptions (`AutoCloseable`)",
      subtitle: "Closing resources in reverse order and preserving the primary exception",
      actors: ["try() Block", "Resource A", "Resource B", "Caller"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 2,
          label: "Open A, then B -> body throws IOException #1",
          note: "Primary exception captured",
          tone: "danger",
        },
        {
          step: 2,
          from: 0,
          to: 2,
          label: "Auto-close B first (LIFO reverse order)",
          note: "If B.close() throws #2, #2 is attached via addSuppressed()",
          tone: "warn",
        },
        {
          step: 3,
          from: 0,
          to: 1,
          label: "Auto-close A second",
          note: "Always runs even if B.close() threw!",
          tone: "accent",
        },
        {
          step: 4,
          from: 0,
          to: 3,
          label: "Throws Primary IOException #1 (+ suppressed #2)",
          note: "Plain `finally { close(); }` would silently lose #1!",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "java-conc-sync-1": [
    {
      kind: "dual-topology",
      title: "`synchronized` Intrinsic Monitor vs `ReentrantLock`",
      subtitle: "Simplicity & JVM lock elision vs `tryLock(timeout)`, interruptibility, and fair queues",
      leftPanel: {
        label: "synchronized",
        badge: "JVM Monitor Lock",
        tone: "accent",
        nodes: [
          { id: "t1", label: "Thread", sub: "monitorenter", shape: "client", x: 75, y: 115 },
          { id: "obj", label: "Object Header", sub: "Mark Word + Auto Exit", shape: "shield", x: 255, y: 115 },
        ],
        edges: [
          { from: "t1", to: "obj", label: "blocks uninterruptibly", tone: "warn" },
        ],
        caption: "Zero manual unlock needed, but no timeout or multiple Condition queues.",
      },
      rightPanel: {
        label: "ReentrantLock",
        badge: "Explicit AQS Lock",
        tone: "success",
        nodes: [
          { id: "t2", label: "Thread", sub: "tryLock(50ms)", shape: "client", x: 65, y: 115 },
          { id: "aqs", label: "AQS State + Queue", sub: "Fairness + Interruptible", shape: "shield", x: 185, y: 115 },
          { id: "fin", label: "finally { unlock(); }", sub: "Mandatory Guard", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "t2", to: "aqs", label: "avoids deadlock", tone: "success" },
          { from: "aqs", to: "fin", label: "must release", tone: "warn" },
        ],
        caption: "Essential when you need timed lock acquisition or Virtual-Thread friendliness.",
      },
    },
  ],

  "jc-gen-1": [
    {
      kind: "resolution-flow",
      title: "Java Generics Compile-Time Type Erasure & Bridge Methods",
      subtitle: "How `List<String>` compiles to raw `List` bytecode with compiler-inserted casts",
      steps: [
        {
          step: 1,
          actorLabel: "Source Code",
          actorSub: "List<String>",
          actorIcon: "📝",
          actionTitle: "Compiler enforces String-only inserts at compile time",
          edgeToNextLabel: "Type Erasure",
        },
        {
          step: 2,
          actorLabel: "Erased Bytecode",
          actorSub: "Raw List / Object",
          actorIcon: "⚙️",
          actionTitle: "Replaces `<T>` with `Object` (or upper bound `<T extends Number>` -> `Number`)",
          edgeToNextLabel: "Synthetic Casts",
        },
        {
          step: 3,
          actorLabel: "Checkcast Inserted",
          actorSub: "(String) list.get(0)",
          actorIcon: "🛡️",
          actionTitle: "Compiler inserts safe runtime cast at every call site",
          edgeToNextLabel: "Polymorphism",
        },
        {
          step: 4,
          actorLabel: "Bridge Methods",
          actorSub: "ACC_BRIDGE",
          actorIcon: "🌉",
          actionTitle: "Generates synthetic bridge methods so generic subclasses preserve overriding",
        },
      ],
      footerNote: "Because `<T>` is erased at runtime, `new T()`, `T.class`, and `instanceof List<String>` are illegal.",
    },
  ],

  "java-17-conc-5": [
    {
      kind: "dual-topology",
      title: "`ThreadLocal` Memory Leak in Thread Pools vs `ScopedValue`",
      subtitle: "Why pooled Tomcat threads retain stale `ThreadLocal` values forever if `remove()` is skipped",
      leftPanel: {
        label: "ThreadLocal in Thread Pool",
        badge: "Leak Risk!",
        tone: "danger",
        nodes: [
          { id: "th", label: "Pooled Thread", sub: "Lives Forever", shape: "server", x: 65, y: 115 },
          { id: "map", label: "ThreadLocalMap", sub: "WeakKey -> StrongVal", shape: "cache", x: 185, y: 115 },
          { id: "val", label: "UserContext (5MB)", sub: "Never GC'd!", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "th", to: "map", label: "holds strong ref", tone: "warn" },
          { from: "map", to: "val", label: "leaks if remove() missed", tone: "danger" },
        ],
        caption: "Always call `tl.remove()` inside a `finally` block!",
      },
      rightPanel: {
        label: "Java 21+ ScopedValue",
        badge: "Immutable + Auto-Cleared",
        tone: "success",
        nodes: [
          { id: "sc", label: "ScopedValue.where()", sub: "Bounded Scope", shape: "shield", x: 85, y: 115 },
          { id: "vt", label: "1M Virtual Threads", sub: "Zero Copy Inheritance", shape: "server", x: 265, y: 115 },
        ],
        edges: [
          { from: "sc", to: "vt", label: "auto-freed on scope exit", tone: "success" },
        ],
        caption: "Safe, immutable, and zero memory leak risk across Virtual Threads.",
      },
    },
  ],

  "jc-col-7": [
    {
      kind: "resolution-flow",
      title: "`LinkedHashMap` Internals & O(1) LRU Cache (`accessOrder = true`)",
      subtitle: "Combining HashMap O(1) bucket lookup with a doubly-linked eviction list",
      steps: [
        {
          step: 1,
          actorLabel: "HashMap Table",
          actorSub: "O(1) Lookup",
          actorIcon: "🗂️",
          actionTitle: "Finds Entry<K,V> in constant time via hash bucket",
          edgeToNextLabel: "Doubly-Linked",
        },
        {
          step: 2,
          actorLabel: "get(k) / put(k,v)",
          actorSub: "accessOrder=true",
          actorIcon: "🔗",
          actionTitle: "Moves touched entry to the tail (Most Recently Used)",
          edgeToNextLabel: "size > MAX",
        },
        {
          step: 3,
          actorLabel: "removeEldestEntry()",
          actorSub: "Head = LRU",
          actorIcon: "🧹",
          actionTitle: "Evicts the head node in O(1) when capacity limit is exceeded",
        },
      ],
      footerNote: "Wrap with synchronization or use Caffeine for concurrent production caches.",
    },
  ],
};
