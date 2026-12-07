import { Category } from "@/types";

export const coreJavaFundamentalsPlatformCategory: Category = {
  id: "core-java-platform",
  title: "Java Platform, JVM Architecture & Execution",
  icon: "⚙️",
  subTopics: [
    {
      id: "jdk-jre-jvm-bytecode",
      title: "JDK vs JRE vs JVM & Bytecode Execution",
      questions: [
        {
          id: "java-fund-1",
          question: "What are the key features of Java, and how do Bytecode and Platform Independence work?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "Java achieves platform independence ('Write Once, Run Anywhere') by compiling `.java` source files into architecture-neutral `.class` bytecode, which each OS-specific JVM translates into native machine instructions at runtime.",
            mentalModel:
              "Think of Java bytecode as sheet music and the JVM as local musicians in every country: the composer writes one score (`.class`), and local orchestras (Windows, Linux, macOS JVMs) translate the exact same notes into sound natively on their instruments.",
            whyItExists:
              "In C and C++, compiled binaries embed OS system calls and CPU-specific opcodes (x86 vs ARM), requiring separate builds per platform. Java was engineered so enterprise server code compiled once on a developer laptop runs unchanged across Linux containers, macOS machines, and cloud VMs.",
            whatItIs:
              "Java combines **object orientation, static type safety, automatic memory management (GC), and platform independence**.\n\n• **Compile-time safety:** `javac` checks types, generics, checked exceptions, and access rules before emitting `.class` bytecode.\n• **Bytecode format:** Stack-oriented virtual opcodes (`aload_0`, `invokevirtual`, `ireturn`) standardized in the Java Virtual Machine Specification.\n• **Portability vs native performance:** Bytecode starts fast via the interpreter, then hot loops are compiled to native CPU instructions by the JIT (Just-In-Time) compiler.",
            internalWorking:
              "1. **`javac` Compilation (`Source -> Bytecode`):** Lexical/syntax AST parsing, semantic attribution, type erasure, and emission of `.class` files containing a constant pool and bytecode instructions.\n2. **Class Loading (`Bootstrap -> Platform -> App`):** At runtime, the ClassLoader loads `.class` bytes, verifies bytecode safety (stack map frames, type bounds), prepares static fields, and initializes static blocks.\n3. **Execution Engine (`Interpreter + JIT`):** The JVM initially interprets bytecode while profiling method invocation counters; once a method exceeds the threshold (`-XX:CompileThreshold`), C1/C2 JIT compilers emit optimized native machine code into the Code Cache (including inlining and escape analysis).",
            flowDiagram: {
              title: "Java Compilation & Runtime Execution Pipeline",
              subtitle: "From HelloWorld.java to OS-native machine code",
              steps: [
                { step: 1, title: "HelloWorld.java", desc: "Human-readable source written once", icon: "📝" },
                { step: 2, title: "javac Compiler", desc: "Produces OS-agnostic .class bytecode", icon: "🔨" },
                { step: 3, title: "ClassLoader + Verifier", desc: "Loads & validates bytecode safety", icon: "🛡️" },
                { step: 4, title: "Interpreter + C1/C2 JIT", desc: "Compiles hot loops to CPU machine code", icon: "⚡", highlight: true },
              ],
              terminalTitle: "WORA Principle",
              terminalDesc: "Bytecode is portable across architectures; the JVM binary itself is platform-specific.",
            },
            codeDemo: {
              language: "java",
              code: `public class BytecodeDemo {
    public static int add(int a, int b) {
        return a + b;
    }

    public static void main(String[] args) {
        System.out.println(add(10, 20));
    }
}
/* Disassemble with: javap -c BytecodeDemo
   public static int add(int, int);
     0: iload_0   // push int arg 0 onto operand stack
     1: iload_1   // push int arg 1 onto operand stack
     2: iadd      // pop 2 ints, push sum
     3: ireturn   // return int from method
*/`,
              explanation: "Inspecting any compiled `.class` file with `javap -c` reveals the exact platform-neutral opcodes executed by the JVM.",
            },
            tradeoffs:
              "**Advantages:** Compile once for Linux/macOS/Windows; built-in bytecode verification prevents raw pointer corruption; JIT optimizes specifically for the target server CPU.\n\n**Limitations:** Higher startup latency and memory footprint than AOT-compiled binaries (C++/Go/Rust), mitigated today by AppCDS and GraalVM Native Image.",
            usedInProduction:
              "Cloud-native microservices built with Spring Boot compile into `.jar` files on macOS developer laptops and run identically on Linux ARM64/x86 Kubernetes pods without recompiling.",
            importantTakeaways: [
              "Bytecode (`.class`) is platform-independent; the JVM itself is platform-dependent.",
              "Java achieves C-like peak throughput via JIT compilation of hot paths, not purely interpretation.",
              "Bytecode verification guarantees memory safety before execution begins.",
            ],
            followUpQuestions: [
              {
                question: "If Java is platform-independent, why are there separate JDK downloads for Windows, macOS, and Linux?",
                answer: "Because the JVM executable that reads bytecode and issues OS syscalls (threads, sockets, file descriptors) must be compiled natively for each operating system and CPU architecture.",
              },
              {
                question: "Is Java a compiled language or an interpreted language?",
                answer: "Both: `javac` compiles source to bytecode ahead of time, and the JVM executes that bytecode using both an interpreter (for cold code) and a JIT compiler (for hot methods).",
              },
            ],
            relatedTopics: ["java-fund-2", "jc-jvm-4", "java-17-diag-5"],
          },
        },
        {
          id: "java-fund-2",
          question: "What is the exact difference between JDK, JRE, and JVM?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "JVM is the abstract execution engine that runs bytecode; JRE = JVM + core runtime libraries (`java.base`); JDK = JRE + developer tools (`javac`, `jcmd`, `jstack`, `javadoc`, `jlink`).",
            mentalModel:
              "Think of nested Russian dolls: **JVM** is the engine, **JRE** is the car with engine + wheels + fuel tank (can drive, cannot build cars), and **JDK** is the full manufacturing factory (can both build and run).",
            whyItExists:
              "Separating build tooling (`javac`, profilers, packagers) from runtime libraries keeps production Docker images minimal and reduces attack surface.",
            whatItIs:
              "• **JVM (Java Virtual Machine):** Executes `.class` bytecode, manages Heap/Stack/GC, and handles JNI bridges.\n• **JRE (Java Runtime Environment):** Bundles the JVM plus standard class libraries (`String`, `Collections`, `java.nio`). Note: since Java 11, Oracle stopped shipping standalone JRE downloads—production runtimes are generated per app using `jlink`.\n• **JDK (Java Development Kit):** Complete SDK containing `javac`, `javap`, `jcmd`, `jfr`, `jar`, plus the runtime.",
            internalWorking:
              "Inside a modern JDK (`JDK 17/21`), compiled modular libraries live inside `lib/modules` (jimage format). `jlink` extracts only the subset of modules declared in `module-info.java` plus the JVM shared library (`libjvm.so`) into a custom slim JRE image.",
            comparisonTable: {
              title: "JDK vs JRE vs JVM Comparison",
              headers: ["Component", "Contains", "Primary Purpose", "Used In"],
              rows: [
                ["JVM", "ClassLoader, Execution Engine (JIT), GC, Runtime Data Areas", "Executes bytecode and manages memory", "Inside every running Java process"],
                ["JRE", "JVM + Core Class Libraries (`java.*`)", "Minimum environment needed to run compiled Java apps", "Legacy runtimes / `jlink` custom images"],
                ["JDK", "JRE + `javac`, `jcmd`, `jstack`, `jmap`, `jlink`", "Develop, compile, debug, and package Java apps", "Developer laptops & CI/CD build stages"],
              ],
            },
            codeDemo: {
              language: "bash",
              code: `# Multi-stage Docker build separating JDK (build) vs minimal jlink JRE (runtime)
# Stage 1: Build with full JDK
javac -d out src/Main.java

# Stage 2: Build custom 40MB JRE with only required modules
jlink --add-modules java.base,java.logging --strip-debug --compress=2 --output /custom-jre
/custom-jre/bin/java -cp out Main`,
              explanation: "Using JDK in CI build stages and a minimal jlink JRE in production drops container images from ~400MB to ~50MB.",
            },
            tradeoffs:
              "**Shipping full JDK in production** gives debugging tools (`jcmd`, `jstack`) on pods directly, at the cost of larger image size (~350MB) and attack surface.\n\n**Shipping slim `jlink` runtime** minimizes image size and CVE surface, so heap/thread dumps should be extracted via sidecars or ephemeral debug containers.",
            usedInProduction:
              "Spring Boot Dockerfiles use `eclipse-temurin:21-jdk` in builder stages and `eclipse-temurin:21-jre-alpine` or distroless JRE in runtime stages.",
            importantTakeaways: [
              "JDK ⊃ JRE ⊃ JVM (containment hierarchy).",
              "Standalone JRE installers ended after Java 8; Java 11+ uses `jlink` to produce minimal runtimes.",
              "JDK provides `javac` (compiler); JRE/JVM only runs already-compiled bytecode.",
            ],
            followUpQuestions: [
              {
                question: "Why did Java 11 remove standalone JRE distributions?",
                answer: "Because JPMS (Java Platform Module System, Java 9) modularized the JDK so teams can generate custom, stripped-down runtime images containing only needed modules via `jlink`.",
              },
            ],
            relatedTopics: ["java-fund-1", "java-17-mod-6", "jc-jvm-5"],
          },
        },
        {
          id: "java-fund-3",
          question: "How does `public static void main(String[] args)` work, and can `main` be overloaded or lack `public`/`static`?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "The JVM starts execution by calling `main(String[] args)` via reflection without creating an instance (`static`), returning nothing (`void`), and accessible outside the package (`public`). `main` can be overloaded cleanly, though the JVM only invokes the canonical `String[]` (or `String...`) signature.",
            mentalModel:
              "Think of `main` as the front door lock the JVM looks for at startup: you can install extra side doors (overloaded `main(int)`), but the delivery driver (`java` launcher) knocks only on `public static void main(String[])`.",
            whyItExists:
              "Before any application objects exist, the JVM launcher needs a deterministic entry point callable directly on the loaded `Class` object.",
            whatItIs:
              "• **`public`:** Accessible to the JVM launcher outside the class's package.\n• **`static`:** Callable without instantiating the main class (no zero-arg constructor assumption).\n• **`void`:** JVM exit status comes from `System.exit(code)` or unhandled exceptions, not a return value.\n• **`String[] args` / `String... args`:** Captures CLI flags passed after the class name.\n• **Java 21+ preview/25 feature:** Unnamed classes allow `void main()` for teaching, while standard production services use canonical `public static void main`.",
            internalWorking:
              "The C++ `java` launcher embeds JNI calls: `FindClass` loads the target class, `GetStaticMethodID(env, cls, \"main\", \"([Ljava/lang/String;)V\")` locates exact bytecode descriptor `([Ljava/lang/String;)V`, and `CallStaticVoidMethod` starts the `main` thread.",
            codeDemo: {
              language: "java",
              code: `public class MainOverloadDemo {
    // 1. Canonical entry point invoked by JVM
    public static void main(String... args) {
        System.out.println("JVM entry point");
        main(42); // calling overloaded main manually
    }

    // 2. Valid overload — compiles cleanly, NOT called automatically by JVM
    public static void main(int code) {
        System.out.println("Overloaded main with code: " + code);
    }

    // Also valid: static public synchronized final void main(String[] args)
}`,
              explanation: "Overloading `main` is valid Java; removing `static` compiles (`javac`) but fails at runtime with `NoSuchMethodError / Main method is not static`.",
            },
            tradeoffs:
              "**Canonical signature** guarantees cross-tool compatibility with Spring Boot Maven/Gradle plugins and IDEs.\n\n**Non-static or missing `main`** only triggers runtime `Error` in `java` launcher—never a compile-time error—making it a classic output/gotcha interview question.",
            usedInProduction:
              "Spring Boot executable JARs launch `JarLauncher.main(String[] args)` via `MANIFEST.MF` `Main-Class`, which builds a custom `LaunchedURLClassLoader` and then reflects onto your `@SpringBootApplication` `main(String[] args)`.",
            importantTakeaways: [
              "`static` lets the JVM invoke `main` before constructing any object.",
              "You CAN overload `main`, and you CAN declare `main(String... args)` or `final synchronized public static void main`.",
              "Static initializer blocks (`static { ... }`) execute during class initialization right before `main` runs.",
            ],
            followUpQuestions: [
              {
                question: "Can a Java program execute code before `main()` runs?",
                answer: "Yes — `static` initialization blocks in the main class execute during JVM class initialization (`<clinit>`) immediately before `main` is invoked. (In Java 6 and earlier, a `static` block alone could exit without `main`; Java 7+ strictly requires `main` to exist before running.)",
              },
            ],
            relatedTopics: ["java-fund-1", "java-fund-9"],
          },
        },
      ],
    },
    {
      id: "primitives-wrappers-casting",
      title: "Data Types, Wrappers, Casting & Scope",
      questions: [
        {
          id: "java-fund-4",
          question: "What are Java's 8 Primitive Types vs Wrapper Classes, and how does the Integer Cache (`[-128, 127]`) work?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Java has 8 stack-friendly value primitives (`byte`, `short`, `int`, `long`, `float`, `double`, `boolean`, `char`) and heap-allocated immutable Wrapper objects (`Integer`, `Long`, etc.) required for Generics and nullability. `Integer.valueOf()` caches objects for `-128..127`, making `==` return `true` inside that range and `false` outside it.",
            mentalModel:
              "Primitives are raw coins in your hand (exact value, zero wrapper overhead). Wrappers are labeled gift boxes holding one coin each—and for common denominations `-128` to `127`, the mint reuses pre-boxed gift boxes from a shared shelf (`IntegerCache`).",
            whyItExists:
              "Java Generics (`List<Integer>`, `Map<Long, User>`) operate only on reference types (`Object`), not raw primitives (`int`). Caching small wrapper instances prevents massive GC pressure from boxing loop counters and common status codes.",
            whatItIs:
              "• **8 Primitives:** `byte` (1B), `short` (2B), `char` (2B unsigned UTF-16), `int` (4B), `long` (8B), `float` (4B), `double` (8B), `boolean` (JVM-dependent).\n• **Wrappers:** `Byte`, `Short`, `Character`, `Integer`, `Long`, `Float`, `Double`, `Boolean` (`immutable`, `final` classes).\n• **Autoboxing / Unboxing:** Compiler inserts `Integer.valueOf(x)` for boxing and `.intValue()` for unboxing.",
            internalWorking:
              "When you write `Integer a = 100;`, `javac` emits `Integer.valueOf(100)`. Inside `Integer.IntegerCache`, a `static final Integer[] cache` pre-allocates objects from `-128` to `127` (high bound configurable via `-XX:AutoBoxCacheMax`). Values inside `[-128, 127]` return the exact same object reference (`a == b` is `true`); values like `200` allocate distinct `new Integer(200)` heap objects (`a == b` is `false`). Also, unboxing a `null` `Integer` (`int x = nullInt;`) throws `NullPointerException`!",
            comparisonTable: {
              title: "Primitive vs Wrapper Classes",
              headers: ["Aspect", "Primitive (`int`, `long`, etc.)", "Wrapper (`Integer`, `Long`, etc.)"],
              rows: [
                ["Memory Footprint", "Exact bit width (4 bytes for `int`)", "16 bytes on 64-bit JVM (12B object header + 4B value)"],
                ["Default Value (Field)", "`0`, `0L`, `0.0`, `false`", "`null` (can throw `NullPointerException` on unbox)"],
                ["Generics & Collections", "Not allowed (`List<int>` won't compile)", "Required (`List<Integer>`)"],
                ["Equality Check", "Use `==`", "Always use `.equals()`, NEVER `==`"],
              ],
            },
            codeDemo: {
              language: "java",
              code: `public class WrapperCacheTrap {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;

        System.out.println(a == b);      // true  (both from IntegerCache)
        System.out.println(c == d);      // false (distinct heap objects!)
        System.out.println(c.equals(d)); // true  (value equality)

        // Hidden performance killer: autoboxing in loop
        Long sum = 0L; // WRONG: allocates millions of Long objects!
        for (long i = 0; i < 100_000; i++) {
            sum += i; // unboxes sum -> adds i -> reboxes new Long!
        }
        // Fix: always use primitive 'long sum = 0L;' for numeric accumulation
    }
}`,
              explanation: "Two classic interview traps: `128 == 128` returning `false` on `Integer`, and accidental `Long sum` re-boxing inside hot loops.",
            },
            tradeoffs:
              "**Primitives** deliver 4x smaller memory and zero heap allocation; **Wrappers** are required for `null` domain fields (optional DB columns) and generic collections.\n\n**Pitfall:** Comparing two `Long`/`Integer` IDs with `==` works in small unit tests (`id = 1, 2`) and silently fails in production when DB IDs cross `128`!",
            usedInProduction:
              "A notorious JPA/Hibernate production bug happens when developers write `if (order.getUserId() == currentUserId)` on `Long` fields: tests pass with `userId = 1L`, then authorization fails in prod once `userId >= 128L`.",
            importantTakeaways: [
              "Always compare Wrappers with `.equals()` or `Objects.equals(a, b)`, never `==`.",
              "`Integer.valueOf()` caches `-128..127`; `Byte`, `Short`, `Long`, `Character (0..127)` also cache.",
              "Avoid boxed accumulators (`Long sum`) in tight loops—use primitives (`long sum`).",
            ],
            followUpQuestions: [
              {
                question: "Why does `Integer x = null; int y = (x != null ? x : 0);` vs ternary `Integer z = flag ? intVal : nullInt;` sometimes throw NPE?",
                answer: "In Java ternary expressions where one branch is primitive `int` and the other is `Integer`, binary numeric promotion unboxes the `Integer` branch automatically! If the `Integer` branch evaluates to `null`, Java throws `NullPointerException` at runtime even though the result may be assigned to `Integer`.",
              },
            ],
            relatedTopics: ["jc-core-3", "java-fund-5", "java-conc-bigdecimal-1"],
          },
        },
        {
          id: "java-fund-5",
          question: "How do Widening vs Narrowing Type Casting, Numeric Promotion, and Overflow work in Java?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Widening (`byte -> short -> int -> long -> float -> double`) happens implicitly without data loss (except precision loss in `long -> float`); Narrowing (`double -> int -> byte`) requires an explicit cast `(type)` and silently truncates/wraps on overflow.",
            mentalModel:
              "Pouring water from a small cup into a bucket (widening) needs no care; pouring from a bucket into a shot glass (narrowing) requires your explicit `(cast)` sign-off because overflow spills out silently.",
            whyItExists:
              "Strict primitive width rules prevent accidental silent truncation of large financial totals or timestamps while keeping smaller arithmetic ergonomic.",
            whatItIs:
              "• **Implicit Widening:** `int -> long -> float -> double`, and `char -> int`.\n• **Explicit Narrowing:** `(int) 9.99` truncates toward zero -> `9`.\n• **Binary Numeric Promotion:** Arithmetic on `byte`, `short`, or `char` promotes BOTH operands to `int` (`byte a = 1, b = 2; byte c = a + b;` fails to compile without `(byte)`!).\n• **Compound Assignment Gotcha:** `b += 1` compiles on a `byte` because `+=` inserts an implicit `(byte)` cast!",
            internalWorking:
              "At the JVM bytecode level, there are no arithmetic opcodes for `byte` or `short`—only `iadd`, `ladd`, `fadd`, `dadd`. Every `byte`/`short`/`char` loaded onto the operand stack is sign- or zero-extended to a 32-bit `int` slot before arithmetic (`iadd`), and narrowing emits `i2b` / `d2i` opcodes.",
            codeDemo: {
              language: "java",
              code: `public class CastingTrapDemo {
    public static void main(String[] args) {
        byte a = 10, b = 20;
        // byte sum = a + b;      // COMPILE ERROR: possible lossy conversion from int to byte
        byte sum = (byte) (a + b); // OK: explicit narrowing cast -> 30
        a += 120;                  // Compiles! Implicit cast -> wraps (10 + 120 = 130 -> -126)

        int overflow = Integer.MAX_VALUE + 1; // wraps silently to Integer.MIN_VALUE (-2147483648)
        int safe = Math.addExact(Integer.MAX_VALUE, 1); // throws ArithmeticException on overflow
    }
}`,
              explanation: "`Math.addExact()` and `Math.multiplyExact()` catch silent 32/64-bit integer wraparounds that standard `+` / `*` ignore.",
            },
            tradeoffs:
              "**Implicit `+=` casting** simplifies loop accumulation (`count += delta`), yet silently wraps on overflow.\n\n**In financial/quantity code**, use `long`, `BigDecimal`, or `Math.addExact()` to fail fast rather than corrupt balances with two's-complement wraparound.",
            usedInProduction:
              "Epoch timestamps multiplied by 1000 (`int seconds * 1000`) overflow 32-bit `int` cleanly into negative dates unless widened first (`seconds * 1000L`).",
            importantTakeaways: [
              "`byte + byte` produces an `int`, not a `byte`.",
              "Compound operators (`+=`, `*=`) inject an implicit narrowing cast and can silently overflow.",
              "Use `long` literals (`1000L`) and `Math.addExact()` whenever values might approach `2^31 - 1`.",
            ],
            followUpQuestions: [
              {
                question: "Why does `float f = 1.5;` fail to compile while `float f = 1.5f;` compiles?",
                answer: "Floating-point literals default to 64-bit `double` in Java. Assigning a `double` to a 32-bit `float` is narrowing, so Java requires either `1.5f` or an explicit `(float)` cast.",
              },
            ],
            relatedTopics: ["java-fund-4", "java-conc-bigdecimal-1"],
          },
        },
        {
          id: "java-fund-6",
          question: "How do Variable Types (Local, Instance, Static), Scope, Lifetime, and Shadowing work?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "Local variables live on a thread's Stack frame (uninitialized until assigned); instance variables live inside each Heap object (`default = 0/null/false`); static variables belong to the `Class` object in Metaspace and are shared across all instances.",
            mentalModel:
              "Local variables are scratch paper on a worker's desk (thrown away when the method returns); instance fields are attributes printed on each employee badge; static variables are the company-wide office whiteboard everyone shares.",
            whyItExists:
              "Separating per-call stack state from per-object heap state and class-wide shared state makes multi-threaded memory safety and garbage collection predictable.",
            whatItIs:
              "• **Local variables (Stack):** Declared inside methods/blocks; NO default value (compiler forbids reading before initialization); thread-safe by isolation.\n• **Instance fields (Heap):** Declared inside class outside methods; receive zero/null defaults; lifetime equals the owning object.\n• **Static fields (Class/Metaspace):** Shared singleton-per-ClassLoader state; initialized once during class loading.\n• **Shadowing:** A local variable or method parameter with the same name hides an instance field—resolve with `this.field` or `ClassName.staticField`.",
            internalWorking:
              "Local primitives and local object *references* sit inside the current thread's Stack frame (`local variable array` indexed `0, 1, ...`); `this` is always slot `0` in non-static methods. Heap object instances store non-static fields sequentially in memory, while `static` fields are stored on the heap `java.lang.Class` mirror referenced from Metaspace.",
            comparisonTable: {
              title: "Local vs Instance vs Static Variables",
              headers: ["Variable Kind", "Memory Location", "Default Value?", "Thread Safety"],
              rows: [
                ["Local", "Thread Stack Frame", "No (compile error if uninitialized)", "Inherently thread-safe per call"],
                ["Instance", "Heap (inside object)", "Yes (`0`, `false`, `null`)", "Shared if object is shared across threads"],
                ["Static", "Class object (`Class<?>`) / Heap", "Yes (`0`, `false`, `null`)", "Globally shared — synchronize or make `final` immutable"],
              ],
            },
            codeDemo: {
              language: "java",
              code: `public class VariableScopeDemo {
    private static int sharedCounter = 0; // class-level (1 per ClassLoader)
    private int instanceValue;            // defaults to 0 on Heap

    public void compute(int instanceValue) { // shadows this.instanceValue
        int localCount;
        // System.out.println(localCount); // COMPILE ERROR: might not have been initialized
        localCount = 10;
        this.instanceValue = instanceValue + localCount;
        sharedCounter++;
    }
}`,
              explanation: "Reading an unassigned local variable is rejected by the Java compiler, whereas unassigned instance and static fields automatically receive zero/null defaults.",
            },
            tradeoffs:
              "**Mutable static variables** act as hidden global state that causes race conditions and test pollution in Spring singletons.\n\n**Prefer local variables and immutable (`private final`) instance fields** whenever possible.",
            usedInProduction:
              "Spring `@Service` beans are singletons by default: storing user-specific state in an instance field leaks data across concurrent HTTP requests; request state must stay in method-local variables.",
            importantTakeaways: [
              "Local variables have no default value; instance and static fields always get defaults.",
              "Method parameters shadow instance fields of the same name unless qualified with `this.`.",
              "Non-final `static` fields are global mutable state—avoid them in concurrent web applications.",
            ],
            followUpQuestions: [
              {
                question: "Where do objects referenced by local variables live?",
                answer: "The reference variable itself sits on the thread's Stack (unless scalar-replaced by Escape Analysis), while the actual object instance lives on the Heap.",
              },
            ],
            relatedTopics: ["jc-jvm-5", "java-fund-8", "sb-bean-scopes"],
          },
        },
      ],
    },
    {
      id: "objects-constructors-keywords",
      title: "Object Creation, Constructors & Core Keywords",
      questions: [
        {
          id: "java-fund-7",
          question: "How do Object Creation, Constructors, Constructor Overloading, and Constructor Chaining (`this()` vs `super()`) work?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "Constructors initialize newly allocated objects and share the exact class name with no return type. Overloading lets a class offer multiple construction signatures, while `this(...)` chains within the same class and `super(...)` invokes the parent constructor—always as the very first statement.",
            mentalModel:
              "Building a house requires laying the foundation (`super()` parent constructor) before framing the walls (`this` subclass fields). You cannot call both `this()` and `super()` in one constructor because there is only one first line.",
            whyItExists:
              "Guaranteed top-down constructor chaining ensures parent class invariants are completely initialized before child constructor code touches inherited fields.",
            whatItIs:
              "• **5 Ways to Create Objects:** (1) `new` keyword, (2) Reflection (`Constructor.newInstance()`), (3) `Object.clone()`, (4) Deserialization (`ObjectInputStream.readObject()`), (5) `Unsafe.allocateInstance()`.\n• **Default Constructor:** Synthesized by `javac` ONLY if you write zero constructors—adding any parameterized constructor removes the implicit no-arg default.\n• **Chaining Rule:** Every constructor's first statement must be `this(...)` or `super(...)` (compiler inserts `super()` implicitly if omitted).",
            internalWorking:
              "In bytecode, `new Order()` emits `new` (allocates zeroed Heap memory), `dup`, and `invokespecial Order.<init>()`. Constructors are named `<init>` internally—they never inherit, cannot be `abstract`, `static`, or `final`, and always emit an invocation to either `this(...)` or `super(...)` first.",
            codeDemo: {
              language: "java",
              code: `public class Account {
    private final String id;
    private final double balance;

    // Constructor 1: convenience overload delegating to canonical constructor
    public Account(String id) {
        this(id, 0.0); // calls Constructor 2; must be first line
    }

    // Constructor 2: canonical constructor enforcing invariants
    public Account(String id, double balance) {
        super(); // optional explicit Object() call
        if (balance < 0) throw new IllegalArgumentException("Negative balance");
        this.id = id;
        this.balance = balance;
    }
}`,
              explanation: "Delegating telescopic constructors via `this(...)` to one canonical constructor keeps validation rules in a single place.",
            },
            tradeoffs:
              "**Many overloaded constructors** (telescoping constructor pattern) become unreadable beyond 4–5 parameters.\n\n**Alternative:** Switch to Static Factory Methods (`Money.of(...)`) or the Builder pattern (`jc-pat-2`) when parameters grow.",
            usedInProduction:
              "JPA entities require a no-arg constructor (`protected` or `public`) because Hibernate instantiates proxy entities reflectively via `Constructor.newInstance()` before populating fields.",
            importantTakeaways: [
              "Defining a parameterized constructor suppresses the compiler-generated no-arg constructor.",
              "`this()` and `super()` cannot both appear in the same constructor; whichever is used must be statement #1.",
              "Always prefer constructor injection/initialization for mandatory `final` invariants.",
            ],
            followUpQuestions: [
              {
                question: "Why can't a constructor be declared `static`, `final`, or `abstract`?",
                answer: "A constructor initializes a concrete instance (`this`), so it cannot be `static`; constructors are never inherited or overridden, so `final` and `abstract` have no meaning for them.",
              },
            ],
            relatedTopics: ["java-oop-inh-5", "jc-pat-2", "java-fund-8"],
          },
        },
        {
          id: "java-fund-8",
          question: "Explain `this`, `super`, `static`, and `final` keywords in Java with initialization order traps.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "`this` refers to the current object instance; `super` accesses parent members/constructors; `static` binds a member to the Class rather than instances; `final` makes variables reassign-proof, methods un-overridable, and classes un-subclassable.",
            mentalModel:
              "`static` = shared building lobby; `this` = my apartment; `super` = the parent floor's blueprint; `final` = welded shut (cannot reassign reference, override method, or extend class).",
            whyItExists:
              "These four keywords control object identity, inheritance boundaries, shared utility state, and immutability contracts across Java codebases.",
            whatItIs:
              "• **`this`:** Disambiguates shadowed fields, returns current builder instance (`return this;`), chains constructors (`this(...)`). Cannot be used inside `static` context.\n• **`super`:** Calls overridden parent method (`super.save()`) or parent constructor (`super(arg)`).\n• **`static`:** Variables/methods/blocks/nested classes owned by the Class. Loaded once per ClassLoader.\n• **`final`:**\n  - `final` variable: Reference cannot change (though a `final List` can still be mutated via `.add()`!).\n  - `final` method: Prevents subclass overriding.\n  - `final` class: Prevents inheritance (`String`, `Integer`, `LocalDate`).",
            internalWorking:
              "**Exact Java Class & Object Initialization Order:**\n1. Parent `static` fields & `static { }` blocks (once on first class load, in textual order)\n2. Child `static` fields & `static { }` blocks (once on first load)\n3. Parent instance fields & `{ }` initializer blocks\n4. Parent constructor body\n5. Child instance fields & `{ }` initializer blocks\n6. Child constructor body",
            codeDemo: {
              language: "java",
              code: `class Parent {
    static { System.out.print("1 "); }
    { System.out.print("3 "); }
    Parent() { System.out.print("4 "); }
}

public class InitOrderDemo extends Parent {
    static { System.out.print("2 "); }
    { System.out.print("5 "); }
    InitOrderDemo() {
        super();
        System.out.print("6");
    }

    public static void main(String[] args) {
        new InitOrderDemo(); // Output: 1 2 3 4 5 6
    }
}`,
              explanation: "Static blocks run once top-down (Parent -> Child) before instance blocks and constructors run.",
            },
            tradeoffs:
              "`final` on fields unlocks JVM safe-publication guarantees in the Java Memory Model (threads see initialized `final` fields cleanly without extra synchronization).\n\nOverusing `final` on classes/methods can hinder legacy CGLIB proxies (Spring `@Transactional` fails on `final` classes/methods!).",
            usedInProduction:
              "Spring Boot CGLIB proxies subclass your `@Service` classes at runtime—declaring a `@Service` class or `@Transactional` method `final` silently breaks proxying or fails startup.",
            importantTakeaways: [
              "Static initialization runs once (Parent -> Child) before any instance initializer or constructor.",
              "`final List<String> list = new ArrayList<>()` prevents reassigning `list`, NOT mutating elements inside it.",
              "Never declare Spring `@Service` or `@Transactional` methods `final` because CGLIB needs to subclass and override them.",
            ],
            followUpQuestions: [
              {
                question: "What is a blank final variable, and when must it be initialized?",
                answer: "A `final` field left unassigned at declaration (`private final String id;`). An instance blank final MUST be assigned in every constructor (or instance initializer block); a static blank final MUST be assigned in a `static` block.",
              },
            ],
            relatedTopics: ["java-fund-7", "java-oop-inh-5", "sb-aop-internals"],
          },
        },
        {
          id: "java-fund-9",
          question: "What are Java's 4 Access Modifiers, Packages, and Naming Conventions?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "Java enforces encapsulation at compile time and JVM runtime through 4 access levels from narrowest to widest: `private` (class only), package-private (omitted keyword — same package only), `protected` (same package + subclasses in other packages), and `public` (everywhere).",
            mentalModel:
              "`private` = personal diary; package-private = family house; `protected` = house + grown children living abroad (`subclass` inheritance); `public` = town square.",
            whyItExists:
              "Strong module/package boundaries prevent callers from coupling to internal helper classes, making large enterprise refactors safe without breaking external contracts.",
            whatItIs:
              "• **Top-level classes:** Only `public` or package-private (default); cannot be `private` or `protected`.\n• **Members (fields/methods/constructors):** All 4 modifiers allowed.\n• **`protected` nuance:** A subclass in another package can access `protected` members ONLY via `this` or a subclass reference—NOT through a raw `new Parent()` reference!\n• **Packages & Naming:** Reverse-domain lowercase packages (`com.company.billing`), `PascalCase` classes/interfaces, `camelCase` methods/variables, `UPPER_SNAKE_CASE` constants.",
            comparisonTable: {
              title: "Java Access Modifiers Visibility Matrix",
              headers: ["Modifier", "Same Class", "Same Package", "Subclass (Diff Pkg)", "World (Other Pkg)"],
              rows: [
                ["`private`", "Yes", "No", "No", "No"],
                ["default (no keyword)", "Yes", "Yes", "No", "No"],
                ["`protected`", "Yes", "Yes", "Yes (via inheritance)", "No"],
                ["`public`", "Yes", "Yes", "Yes", "Yes"],
              ],
            },
            codeDemo: {
              language: "java",
              code: `package com.revizo.billing;

public class Invoice {
    private double internalTaxRate = 0.18; // class only
    String packageAuditTag = "INTERNAL";   // package-private
    protected void applyDiscount() {}      // package + subclasses
    public double getTotal() { return 100 * (1 + internalTaxRate); }
}`,
              explanation: "Default (package-private) is great for keeping domain helper classes invisible outside their feature package.",
            },
            tradeoffs:
              "Making everything `public` leaks internal architecture and prevents clean modularization.\n\nKeep domain entities and Spring package-feature classes package-private (`class BillingCalculator`) where only the `public` service facade is exported.",
            usedInProduction:
              "Package-by-feature Spring Boot projects hide repository/mapper details using package-private visibility, enforced automatically via **ArchUnit** or **Spring Modulith** tests.",
            importantTakeaways: [
              "Package-private (default) sits BETWEEN `private` and `protected`—not narrower than `private`.",
              "Subclasses in another package cannot access `protected` members on a `Parent` instance directly, only via subclass inheritance.",
              "Java 9 Modules (`module-info.java`) add another outer boundary: `public` no longer means exported across modules unless listed in `exports`.",
            ],
            followUpQuestions: [
              {
                question: "Can an overriding method in a subclass narrow the access modifier of the parent method?",
                answer: "No. Overriding can keep the same visibility or widen it (e.g., `protected` -> `public`), never narrow it (e.g., `public` -> `protected`), to preserve the Liskov Substitution Principle.",
              },
            ],
            relatedTopics: ["java-oop-encap-1", "java-oop-poly-3", "java-17-mod-1"],
          },
        },
        {
          id: "java-fund-10",
          question: "What are Java Operators (Short-Circuit `&&`/`||` vs Bitwise `&`/`|`, `>>>` vs `>>`) and Control Flow Pitfalls?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Logical `&&` and `||` short-circuit (skipping right-hand evaluation once outcome is decided, preventing NPEs), while `&` and `|` always evaluate both sides. `>>` is arithmetic signed right-shift (preserves sign bit); `>>>` is unsigned zero-fill shift.",
            mentalModel:
              "`&&` is a guarded checkpoint: if `user == null`, stop before touching `user.isActive()`. `&` checks every guard regardless, crashing if `user` is null.",
            whyItExists:
              "Short-circuiting prevents null dereferences and redundant DB calls, while unsigned `>>>` makes binary hashing, mid-point `(low + high) >>> 1`, and bitmasks overflow-safe.",
            whatItIs:
              "• **`&&` / `||` vs `&` / `|`:** Short-circuit logical vs eager boolean/bitwise evaluation.\n• **`>>` vs `>>>`:** Signed shift fills top bits with sign bit (`1` for negatives); `>>>` always shifts `0` into the MSB.\n• **Switch Control Flow:** Traditional `switch` statements fall through without `break` (unlike modern Java 14+ `->` switch expressions); `switch` accepts `int`, `char`, `byte`, `short`, `String`, `enum`, and pattern types in Java 21+ (`long`/`double`/`boolean` rejected in traditional `switch`).",
            codeDemo: {
              language: "java",
              code: `public class OperatorsDemo {
    public static void main(String[] args) {
        String s = null;
        if (s != null && s.length() > 0) { // safe: right side never executes
            System.out.println(s);
        }

        // Binary search overflow-safe midpoint using unsigned right shift:
        int low = 1_500_000_000, high = 2_000_000_000;
        int midBad = (low + high) / 2;    // OVERFLOWS to negative!
        int midSafe = (low + high) >>> 1; // 1_750_000_000 (correct!)
        System.out.println(midBad + " vs " + midSafe);
    }
}`,
              explanation: "`(low + high) >>> 1` became famous for fixing a 9-year-old binary search overflow bug inside `Arrays.binarySearch` in the JDK.",
            },
            tradeoffs:
              "`>>>` works seamlessly for non-negative array/binary indices; avoid classic fall-through `switch` statements in favor of arrow `switch ->` expressions to prevent missing-`break` bugs.",
            usedInProduction:
              "JDK's `Arrays.binarySearch` and `HashMap.hash` (`(h = key.hashCode()) ^ (h >>> 16)`) rely directly on `>>>` zero-fill shifts.",
            importantTakeaways: [
              "`&&` and `||` short-circuit; `&` and `|` evaluate both operands even on booleans.",
              "`(low + high) >>> 1` prevents integer overflow in midpoint math.",
              "Traditional `switch` does NOT accept `long`, `float`, or `double`—and leaks fall-through if `break` is missing.",
            ],
            followUpQuestions: [
              {
                question: "Why does `HashMap` use `h ^ (h >>> 16)` instead of `h >> 16`?",
                answer: "Because `h >>> 16` fills the upper 16 bits with zeros cleanly regardless of whether `hashCode()` was negative, mixing high entropy bits into low bucket bits safely.",
              },
            ],
            relatedTopics: ["java-fund-5", "jc-col-1", "java-17-switch-1"],
          },
        },
      ],
    },
  ],
};
