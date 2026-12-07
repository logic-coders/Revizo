import { SystemFlowDiagram } from "@/types";

export const javaVisualFlows: Record<string, SystemFlowDiagram> = {
  // === Core Java Fundamentals ===
  "java-fund-3": {
    title: "JVM Startup -> `public static void main(String[] args)` Dispatch",
    subtitle: "Why main must be `public` and `static`",
    steps: [
      { step: 1, title: "OS Launches `java` -> AppClassLoader Loads Main Class", desc: "Runs static initializer blocks (`static {}`) once before `main`", icon: "⚙️" },
      { step: 2, title: "JVM Invokes `public static void main(String[])`", desc: "`static` avoids constructing an object; `public` allows JVM cross-package entry", icon: "🚀", highlight: true }
    ]
  },
  "java-fund-5": {
    title: "Implicit Widening vs Explicit Narrowing & Numeric Promotion",
    subtitle: "Preventing silent overflow and precision truncation",
    steps: [
      { step: 1, title: "Widening (`byte -> short -> int -> long -> float -> double`)", desc: "Automatic compiler promotion with zero cast needed", icon: "📈" },
      { step: 2, title: "Narrowing (`long -> int` or `double -> int`)", desc: "Requires explicit `(int)` cast — drops high bits/decimals (`use Math.toIntExact` to fail fast on overflow!)", icon: "⚠️", highlight: true }
    ]
  },
  "java-fund-7": {
    title: "Constructor Chaining (`this()` vs `super()`) Inside Object Creation",
    subtitle: "Top-down superclass initialization before subclass fields",
    steps: [
      { step: 1, title: "Subclass Constructor Invokes `this(...)` or `super(...)` on Line 1", desc: "Chains through overloaded sibling constructors up to Parent", icon: "🔗" },
      { step: 2, title: "`Object()` Completes -> Parent Fields/Ctor -> Child Fields/Ctor", desc: "Parent invariants ALWAYS finish initializing before Child runs!", icon: "🧱", highlight: true }
    ]
  },
  "java-fund-8": {
    title: "`static` vs `final` Binding & Immutability Guard",
    subtitle: "Class-shared state vs un-reassignable references",
    steps: [
      { step: 1, title: "`static` Belongs to Class Metadata (Shared)", desc: "Initialized once at ClassLoader Linking/Init; never per-instance", icon: "🏛️" },
      { step: 2, title: "`final` Locks Reassignment (`ref = new ...` Blocked)", desc: "Note: `final List` still lets `.add()` mutate contents unless wrapped in `List.copyOf()`!", icon: "🔒", highlight: true }
    ]
  },

  // === OOPs Visual Flows ===
  "java-oop-4": {
    title: "Data Hiding vs True Domain Encapsulation",
    subtitle: "Enforcing invariants and defensive copies instead of blind setters",
    steps: [
      { step: 1, title: "`private` Fields + Validated Constructor", desc: "Prevents negative balances/nulls at creation time", icon: "🔒" },
      { step: 2, title: "Domain Methods + Defensive Getters (`Collections.unmodifiableList`)", desc: "Protects internal mutable lists against external tampering", icon: "🛡️", highlight: true }
    ]
  },
  "java-oop-6": {
    title: "5-Step Bulletproof Immutable Class Construction",
    subtitle: "Locking both reference fields and nested mutable inputs",
    steps: [
      { step: 1, title: "`final class` + All `private final` Fields + No Setters", desc: "Stops subclass overrides from mutating apparent state", icon: "🔐" },
      { step: 2, title: "Defensive Copy Mutable Inputs (`List.copyOf`) in Constructor & Getters", desc: "Guarantees zero shared mutable leaks — thread-safe without locks!", icon: "🧬", highlight: true }
    ]
  },
  "java-oop-9": {
    title: "Exact Initialization Sequence in Java Inheritance",
    subtitle: "Parent static -> Child static -> Parent init/ctor -> Child init/ctor",
    steps: [
      { step: 1, title: "1. Parent `static {}` -> 2. Child `static {}` (Once Only)", desc: "Executed at first active class load", icon: "1️⃣" },
      { step: 2, title: "3. Parent `{}` + Fields -> 4. Parent Constructor", desc: "Runs BEFORE any Child field initializer!", icon: "2️⃣" },
      { step: 3, title: "5. Child `{}` + Fields -> 6. Child Constructor", desc: "Reason why calling overridden methods inside Parent() prints uninitialized 0/null child fields!", icon: "⚠️", highlight: true }
    ]
  },
  "java-oop-10": {
    title: "Runtime Instance Dispatch vs Compile-Time Field/Static Hiding",
    subtitle: "How `Parent ref = new Child()` resolves methods vs variables",
    steps: [
      { step: 1, title: "Inspect Member Access on `Parent ref = new Child()`", desc: "Identify whether target is an instance method, field, or `static` method", icon: "🔍" }
    ],
    branches: {
      condition: "Member Type",
      options: [
        { label: "Overridden Instance Method", color: "green", steps: [{ step: "OBJ", title: "Resolves via Heap Runtime Object (`Child`)", desc: "Dynamic vtable dispatch runs `Child.greet()`", icon: "⚡" }] },
        { label: "Field or `static` Method", color: "amber", steps: [{ step: "REF", title: "Resolves via Reference Type (`Parent`)", desc: "Compile-time binding runs `Parent.label` / `Parent.info()`!", icon: "🏷️" }] }
      ]
    }
  },
  "java-oop-14": {
    title: "Method Overriding Contract Verification (`@Override` Liskov Rules)",
    subtitle: "Covariant return, wider access, narrower checked exceptions",
    steps: [
      { step: 1, title: "Same Name & Exact Parameter List Required", desc: "Changing parameter type silently turns override into an overload!", icon: "📐" },
      { step: 2, title: "Return Covariant | Access Same/Wider | Checked Exceptions Same/Narrower", desc: "Unchecked `RuntimeException` can always be thrown cleanly", icon: "✅", highlight: true }
    ]
  },
  "java-oop-17": {
    title: "Why Abstract Classes Have Constructors (Subclass `super()` Chain)",
    subtitle: "Initializing shared non-static state across concrete subtypes",
    steps: [
      { step: 1, title: "`new ConcreteClient()` Calls `super(baseUrl, timeout)`", desc: "Cannot call `new AbstractBase()` directly, YET `super()` runs Parent constructor!", icon: "🧱" },
      { step: 2, title: "Initializes Shared `final` State & Enforces Template Skeleton", desc: "Holds per-instance fields and `protected` helpers interfaces cannot hold", icon: "⚙️", highlight: true }
    ]
  },
  "java-oop-23": {
    title: "Forgotten `hashCode()` Breaking `HashMap` Lookup",
    subtitle: "Why equal objects land in different hash buckets without matching `hashCode()`",
    steps: [
      { step: 1, title: "`put(new Key('USD'), 1)` Computes `Object.hashCode() = 0x1A`", desc: "Files entry inside Bucket #2", icon: "📦" },
      { step: 2, title: "`get(new Key('USD'))` Computes `Object.hashCode() = 0x9F`", desc: "Looks in Bucket #7 -> empty! Never even calls `equals()`, silently returning `null`!", icon: "🕳️", highlight: true }
    ]
  },

  // === Strings & Collections Visual Flows ===
  "java-str-4": {
    title: "`String.intern()` Resolution Between Heap & String Constant Pool",
    subtitle: "Deduplicating duplicate runtime strings into canonical pooled references",
    steps: [
      { step: 1, title: "`String s = new String(\"Revizo\")` Allocates Heap Copy", desc: "Literal sits in SCP; `new` forces separate outer Heap wrapper", icon: "🧱" },
      { step: 2, title: "`s.intern()` Checks Heap String Pool Table", desc: "If canonical literal exists -> returns SCP reference (`s.intern() == \"Revizo\"` is `true`!)", icon: "♻️", highlight: true }
    ]
  },
  "java-str-5": {
    title: "String Concatenation Inside Loops: `O(N^2) +=` vs `StringBuilder O(N)`",
    subtitle: "Why javac's `StringConcatFactory` optimizes single statements, NOT across loop iterations",
    steps: [
      { step: 1, title: "Loop `s += item`: Allocates New Copy Every Iteration", desc: "Copies `1 + 2 + ... + N` chars -> **O(N^2)** GC storm!", icon: "🐌" },
      { step: 2, title: "Explicit `StringBuilder`: Appends into Resizable Array", desc: "Pre-sized `new StringBuilder(cap)` runs in clean **O(N)** with minimal copies", icon: "⚡", highlight: true }
    ]
  },
  "java-col-11": {
    title: "`ArrayList` Dynamic `1.5x` Growth Mechanics",
    subtitle: "Lazy initial allocation at first `add()` -> `oldCap + (oldCap >> 1)`",
    steps: [
      { step: 1, title: "`new ArrayList<>()` Holds Empty Array (`capacity = 0`)", desc: "First `.add()` grows array cleanly to `10`", icon: "🐣" },
      { step: 2, title: "Element #11 Overflows -> `Arrays.copyOf(old, 15)`", desc: "Amortized `O(1)` append (`pre-size new ArrayList<>(n)` when count known!)", icon: "📈", highlight: true }
    ]
  },
  "java-col-12": {
    title: "`PriorityQueue` Binary Min-Heap Array (`siftUp` & `siftDown`)",
    subtitle: "Why `poll()` returns sorted elements while `for (x : pq)` does NOT",
    steps: [
      { step: 1, title: "`offer(x)`: Append Leaf + `siftUp` (`O(log N)`)", desc: "Swaps upward while child < parent at `(i - 1) / 2`", icon: "⬆️" },
      { step: 2, title: "`poll()`: Pop Root `[0]`, Move Last Leaf to `[0]`, `siftDown` (`O(log N)`)", desc: "Re-establishes heap invariant cleanly; note `contains(x)` is **O(N)**!", icon: "⬇️", highlight: true }
    ]
  },
  "java-col-13": {
    title: "How `TreeMap` Navigates Red-Black Tree Keys via `compareTo()`",
    subtitle: "Why `compareTo == 0` defines key equality (the `BigDecimal 1.0 vs 1.00` trap)",
    steps: [
      { step: 1, title: "Compares Search Key Against Balanced Root (`O(log N)`)", desc: "Branches Left (< 0), Right (> 0), or Matches (== 0)", icon: "🌳" },
      { step: 2, title: "Ignores `hashCode()` & `equals()` Completely!", desc: "`BigDecimal('1.0')` and `('1.00')` have `compareTo == 0` -> TreeSet merges into 1 entry!", icon: "⚠️", highlight: true }
    ]
  },
  "java-col-15": {
    title: "Mutable Key `HashMap` Orphan Bug",
    subtitle: "Why mutating fields used in `hashCode()` loses keys permanently",
    steps: [
      { step: 1, title: "`put(user('Alice'), 'VIP')` -> Filed Under Bucket `hash('Alice')`", desc: "Stored cleanly at Bucket #3", icon: "📥" },
      { step: 2, title: "Caller Mutates `user.name = 'Bob'` In-Place", desc: "`get(user)` checks Bucket `hash('Bob')` -> **null!** Entry leaked forever in Bucket #3!", icon: "🕳️", highlight: true }
    ]
  },

  // === Exception & Additional Java Topics Visual Flows ===
  "java-exc-3": {
    title: "`try-catch-finally` Control Flow & Swallowed Return Trap",
    subtitle: "Why `try` primitive returns freeze BEFORE `finally` runs",
    steps: [
      { step: 1, title: "`try` Evaluates `return x` -> Saves Copy `10` in Return Slot", desc: "Local modifications to `x = 99` inside `finally` leave return value `10` intact!", icon: "📦" },
      { step: 2, title: "`finally` Returns `20` Directly -> Overwrites Slot & Drops Exceptions!", desc: "Never `return` inside `finally` — use `try-with-resources` instead!", icon: "🛑", highlight: true }
    ]
  },
  "java-exc-5": {
    title: "Overriding Exception Compatibility & Custom Exception Decision Flow",
    subtitle: "Choosing Checked recovery vs Unchecked `@Transactional` domain errors",
    steps: [
      { step: 1, title: "Subclass Override Cannot Broaden Parent's Checked `throws`", desc: "Can throw same, narrower subtype, or drop checked exceptions completely (unchecked always allowed)", icon: "📐" },
      { step: 2, title: "Domain Rule Errors -> Extend `RuntimeException`", desc: "Integrates smoothly with Lambdas, Streams, & Spring `@Transactional` rollback defaults", icon: "✅", highlight: true }
    ]
  },
  "java-exc-6": {
    title: "`ClassNotFoundException` vs `NoClassDefFoundError` Failure Paths",
    subtitle: "Dynamic classpath lookup failure vs Missing/Poisoned compile-time link",
    steps: [
      { step: 1, title: "Attempt to Load Class at Runtime", desc: "Trigger via `Class.forName(...)` OR direct bytecode `new Target()`", icon: "🔍" }
    ],
    branches: {
      condition: "Failure Origin",
      options: [
        { label: "Dynamic `Class.forName` Miss", color: "amber", steps: [{ step: "EX", title: "Checked `ClassNotFoundException`", desc: "App can catch & handle missing driver string gracefully", icon: "⚠️" }] },
        { label: "Missing JAR or Failed `static {}`", color: "red", steps: [{ step: "ERR", title: "`NoClassDefFoundError` (Error!)", desc: "Compiled OK, yet absent on runtime classpath OR static initializer crashed earlier (`ExceptionInInitializerError`)", icon: "💥" }] }
      ]
    }
  },
  "java-adv-1": {
    title: "Java Reflection Runtime Inspection vs JPMS & AOT Alternatives",
    subtitle: "Inspecting Metaspace metadata vs compile-time MapStruct / Spring AOT",
    steps: [
      { step: 1, title: "Inspect `Class<?>` Metadata from Metaspace", desc: "`getDeclaredField` / `getDeclaredMethod` discovers private members", icon: "🔬" },
      { step: 2, title: "Java 17+ JPMS Strong Encapsulation Check", desc: "Cross-module `setAccessible(true)` blocked unless `--add-opens`; prefer **MapStruct/MethodHandles** for speed!", icon: "🛡️", highlight: true }
    ]
  },
  "java-adv-2": {
    title: "Annotation Retention Lifecycle (`SOURCE` -> `CLASS` -> `RUNTIME`)",
    subtitle: "Where `@Override`, bytecode tools, and `@Transactional` live",
    steps: [
      { step: 1, title: "`SOURCE`: Stripped by `javac` (`@Override`, Lombok)", desc: "Compile-time checks/APT codegen only", icon: "🔨" },
      { step: 2, title: "`CLASS` (Default): Kept in `.class`, Ignored by Reflection", desc: "Used by static bytecode scanners", icon: "📦" },
      { step: 3, title: "`RUNTIME`: Loaded in JVM & Read via Reflection / Spring AOP", desc: "Powers `@Transactional`, `@RestController`, and custom `@RateLimited`!", icon: "⚡", highlight: true }
    ]
  },
  "java-adv-5": {
    title: "JDBC `PreparedStatement` Parameter Binding vs SQL Injection",
    subtitle: "Separating compiled SQL AST from bound parameter values + 500-row batching",
    steps: [
      { step: 1, title: "`conn.prepareStatement(sql)` Pre-Compiles SQL Plan", desc: "Placeholders `?` lock grammar so user input CANNOT alter SQL keywords!", icon: "🔒", highlight: true },
      { step: 2, title: "`addBatch()` + `executeBatch()` Every 500 Rows (`autoCommit=false`)", desc: "Turns 10,000 individual DB round-trips into 20 high-speed batch bursts", icon: "🚀" }
    ]
  },
  "java-adv-6": {
    title: "Blocking `java.io` Stream-Per-Thread vs `java.nio` Selector & Zero-Copy",
    subtitle: "Scaling 10,000 concurrent sockets cleanly with Channels & `ByteBuffer`",
    steps: [
      { step: 1, title: "`Selector` Polls OS `epoll` for Active Channel Events", desc: "1 event-loop thread handles 10k idle/active sockets cleanly without 10k OS stacks", icon: "🌐", highlight: true },
      { step: 2, title: "Direct Off-Heap `ByteBuffer` / `FileChannel.transferTo`", desc: "Streams file chunks directly from Disk Page Cache -> NIC via OS zero-copy (`sendfile`)!", icon: "⚡" }
    ]
  }
};
