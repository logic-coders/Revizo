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
              "Java is platform-independent because your source code is not compiled directly for one operating system. Instead, Java compiles your code into universal bytecode (`.class` files), and the JVM installed on Windows, macOS, or Linux translates that bytecode for the local machine at runtime.",
            mentalModel:
              "Think of bytecode as sheet music and the JVM as local musicians around the world. A composer writes one musical score, and pianists in India, Japan, or Germany can all read that exact same score and play it on their own instrument. You write your Java program once, and each operating system's JVM plays it natively on that computer.",
            whyItExists:
              "In older languages like C and C++, a compiler converts source code straight into machine instructions meant for a specific CPU and operating system. If you compile a C program on Windows, it will not run on a Linux server or an Apple Silicon Mac without recompiling it separately for each platform. Java solves this by putting a lightweight runtime translator—the JVM—between your compiled program and the operating system.",
            whatItIs:
              "Java runs every program in two main stages: compiling once into portable bytecode, and executing inside a local Java Virtual Machine (JVM).\n\n1. **Writing and Compiling (`javac`):** You write human-readable `.java` files. The Java compiler (`javac`) checks your syntax, variable types, and access rules, then converts your code into a `.class` file containing **bytecode** (compact, CPU-neutral instructions).\n2. **Platform Independence (Write Once, Run Anywhere):** Because `.class` bytecode does not target Windows, macOS, or Linux directly, the exact same compiled `.jar` file can run on any operating system that has a compatible JVM.\n3. **Safety Checks Before Running:** Before any code executes, the JVM runs a bytecode verifier to ensure the file was not corrupted and cannot illegally overwrite random memory addresses.\n4. **Fast Runtime Performance (Interpreter + JIT Compiler):** Starting purely by reading instructions line by line (interpreting) would be slow, so the JVM watches which methods run most often. A **JIT (Just-In-Time) compiler** converts those hot methods directly into fast native machine code for your CPU.",
            internalWorking:
              "When you launch a Java application, three components execute your code step by step:\n\n1. **Compilation (`javac`):** Parses your `.java` source into a syntax tree, enforces static typing, removes generic type parameters (type erasure), and outputs `.class` bytecode along with a Constant Pool (a lookup table for strings, class names, and method names).\n2. **Class Loading (`Bootstrap -> Platform -> App`):** At runtime, ClassLoaders load `.class` files on demand, verify their stack and type rules, allocate memory for `static` variables with default values, and run `static` blocks.\n3. **Execution Engine:** Initially runs bytecode via the **Interpreter**. As method invocation counters exceed `-XX:CompileThreshold`, the **C1** (quick startup optimization) and **C2** (deep optimization like method inlining and escape analysis) JIT compilers translate frequent code paths straight into CPU instructions stored in the JVM Code Cache.",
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
              explanation: "Running `javap -c` prints the portable `.class` bytecode instructions inside your compiled file. Notice instructions like `iadd` work identically on Intel, AMD, and ARM processors.",
            },
            tradeoffs:
              "• **Advantages:** Compile once and deploy to any OS; built-in security verification and automatic memory cleanup (Garbage Collection); the JIT compiler optimizes code specifically for the exact server CPU running it.\n• **Limitations:** Starting the JVM and warming up the JIT compiler uses more memory and takes slightly longer at startup than ahead-of-time compiled languages like C++ or Go (which modern Java mitigates using AppCDS or GraalVM Native Image).",
            usedInProduction:
              "A backend developer typically writes and compiles a Spring Boot service on a macOS laptop, packages it into a `.jar` file, and deploys that exact same artifact onto Linux ARM64 or x86 Kubernetes containers in AWS without recompiling.",
            importantTakeaways: [
              "Bytecode (`.class`) is platform-independent; the JVM itself is specific to each operating system.",
              "Java is both compiled (`javac` creates bytecode) and interpreted/JIT-compiled at runtime.",
              "The JIT compiler gives long-running Java servers C-like speed on frequently executed code.",
            ],
            followUpQuestions: [
              {
                question: "If Java is platform-independent, why are there separate JDK downloads for Windows, macOS, and Linux?",
                answer: "Because bytecode cannot talk to hardware directly. Each operating system uses different system calls for opening files, allocating memory, and creating network sockets, so you need a native JVM built for Windows, macOS, or Linux to translate the same `.class` bytecode for that OS.",
              },
              {
                question: "Is Java a compiled language or an interpreted language?",
                answer: "It is both. First, `javac` compiles your `.java` source code ahead of time into `.class` bytecode. Then, at runtime, the JVM starts by interpreting that bytecode and uses the JIT compiler to turn hot methods into native machine code.",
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
              "The **JVM** is the engine that actually runs Java bytecode. The **JRE** bundles the JVM together with Java's core libraries (`String`, `List`, networking) so an app can run. The **JDK** includes the full JRE plus developer tools like the `javac` compiler and debuggers needed to build and troubleshoot Java apps.",
            mentalModel:
              "Picture three nested layers:\n• **JVM** = The car engine (powers the vehicle, but cannot drive on its own).\n• **JRE** = A complete working car (engine + wheels + dashboard). Anyone can drive an existing car, though you cannot manufacture new ones.\n• **JDK** = The entire car factory (car + tools + assembly machinery) used by engineers to build, test, and inspect software.",
            whyItExists:
              "Keeping build tools (compilers, profilers, documentation generators) separate from runtime libraries helps keep production servers small, fast, and secure. A production container only needs what is required to run compiled code—not developer compilers.",
            whatItIs:
              "Each layer adds a distinct set of responsibilities:\n\n1. **JVM (Java Virtual Machine):** The runtime execution engine. It loads `.class` files, verifies bytecode safety, runs Garbage Collection to clean unused memory, and executes instructions on your CPU.\n2. **JRE (Java Runtime Environment = JVM + Core Libraries):** Gives the JVM standard Java classes like `ArrayList`, `HashMap`, file I/O (`java.io`), and math utilities so a compiled application actually works.\n   - *Modern Java note:* Starting in Java 11, Oracle stopped shipping a separate public JRE installer. Instead, teams use the `jlink` tool inside the JDK to bundle only the modules an app actually uses into a tiny custom runtime.\n3. **JDK (Java Development Kit = JRE + Dev Tools):** Everything a developer installs on a laptop or CI/CD server. It includes `javac` (compiler), `jar` (packager), `javap` (bytecode inspector), `jstack`/`jcmd` (diagnostics), and `jlink`.",
            internalWorking:
              "In Java 17 and 21, standard libraries are stored in a modular format (`lib/modules`) instead of one giant `rt.jar`. When building minimal Docker containers, `jlink` inspects your module dependencies (for example, just `java.base` and `java.sql`), copies only those compiled modules alongside `libjvm.so`, and omits unused libraries like desktop GUI (`java.desktop`) to shrink runtime images dramatically.",
            comparisonTable: {
              title: "JDK vs JRE vs JVM Comparison",
              headers: ["Component", "What It Contains", "What It Does", "Where You Use It"],
              rows: [
                ["JVM", "ClassLoader, Execution Engine (JIT), Garbage Collector, Memory Areas", "Runs bytecode and manages RAM safely", "Active inside every running Java process"],
                ["JRE", "JVM + Standard Libraries (`java.*`)", "Provides everything required to run compiled Java apps", "Legacy runtimes / custom `jlink` production images"],
                ["JDK", "JRE + `javac`, `jar`, `jcmd`, `jstack`, `jlink`", "Compiles, debugs, profiles, and packages Java code", "Developer machines and CI/CD build pipelines"],
              ],
            },
            codeDemo: {
              language: "bash",
              code: `# Multi-stage Docker workflow: build with JDK, ship a small custom runtime
# 1. Compile source using the JDK compiler
javac -d out src/Main.java

# 2. Package a minimal runtime containing only the modules our app uses
jlink --add-modules java.base,java.logging --strip-debug --compress=2 --output /custom-jre

# 3. Run using the slim ~45MB runtime image (no javac shipped!)
/custom-jre/bin/java -cp out Main`,
              explanation: "Using the full JDK to compile in CI and shipping a custom runtime or JRE image in production cuts Docker image size from ~400MB down to ~50–150MB.",
            },
            tradeoffs:
              "• **Full JDK in production:** Convenient if you want diagnostic commands like `jstack` and `jcmd` directly inside a running container, but makes images heavier (~350MB+).\n• **Slim JRE / `jlink` runtime in production:** Reduces download times, memory overhead, and security vulnerabilities, while relying on sidecar containers or remote tools for deep debugging.",
            usedInProduction:
              "Multi-stage Docker builds for Spring Boot apps commonly use `eclipse-temurin:21-jdk` in the build stage to run Maven/Gradle, and `eclipse-temurin:21-jre-alpine` in the final production stage.",
            importantTakeaways: [
              "Think of containment: JDK includes JRE, and JRE includes the JVM (`JDK ⊃ JRE ⊃ JVM`).",
              "You need the JDK (`javac`) to compile code, while users or production servers only need a runtime (JRE/JVM).",
              "Since Java 11, standalone JRE downloads were retired in favor of custom minimal runtimes built with `jlink`.",
            ],
            followUpQuestions: [
              {
                question: "Why did Java 11 stop providing a separate standalone JRE download?",
                answer: "Java 9 split the monolithic JDK into small modules (such as `java.base`, `java.sql`, `java.net.http`). Instead of shipping one fixed, bulky JRE to everyone, Java 11 lets you run `jlink` to create a tailor-made minimal runtime with only the modules your app requires.",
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
              "`public static void main(String[] args)` is the exact starting point the JVM looks for when launching a Java program. You can overload `main` with other parameter lists inside the same class, but the JVM will automatically run only the `main(String[] args)` (or `String... args`) version—and if `public` or `static` is missing, the program compiles but fails to start.",
            mentalModel:
              "When your Java application starts, zero objects exist in memory yet. The JVM stands outside your class and needs a reliable, unlocked entry door (`public`), usable without building an object first (`static`), that returns nothing when the app shuts down (`void`), with one standard name (`main`) and a bag for startup inputs (`String[] args`).",
            whyItExists:
              "Unlike scripting languages that start reading a file from line 1, a large Java project can contain hundreds of classes. The JVM needs one unambiguous, standardized method signature so it always knows exactly where execution begins—without having to guess which class constructor to call first.",
            whatItIs:
              "Every word in the signature gives the JVM a specific instruction on how to start your application:\n\n• **`public`:** Makes the method accessible from anywhere. Because the JVM lives *outside* your class and package, it needs `public` visibility to locate and run `main`.\n• **`static`:** Lets the JVM call `main` **without creating an object** of your class first. When a program starts, no objects exist in memory yet—and your class might not even have a zero-argument constructor—so `static` solves that chicken-and-egg problem.\n• **`void`:** Tells the JVM this method does not return a value when it finishes. Once `main` completes (and any non-daemon threads end), the program exits.\n• **`main`:** The fixed method name hardcoded inside the JVM launcher. You can overload it with different arguments (like `main(int x)`), and the code will compile, but the JVM ignores overloads at startup.\n• **`String[] args` (or `String... args`):** Captures any **command-line arguments** passed when starting the program. For example, running `java MyApp hello prod` passes `\"hello\"` and `\"prod\"` into `args[0]` and `args[1]`.\n• **Modern Java (Java 21+ / 25):** Unnamed/compact source classes allow a shorter `void main()` syntax for quick learning scripts, though production services still use `public static void main(String[] args)`.",
            internalWorking:
              "Under the hood, the C++ `java` launcher binary starts the JVM and looks up your class using JNI (Java Native Interface) calls:\n\n1. Calls `FindClass` to load your target `.class` file.\n2. Searches strictly for a `public static` method named `main` with the exact bytecode signature `([Ljava/lang/String;)V` (meaning: accepts a `String[]` array and returns `void`).\n3. Invokes `CallStaticVoidMethod` to run that method on the initial `main` thread.\n\nIf `static` is missing or the parameter is `int` instead of `String[]`, `javac` still compiles your file without errors, because technically it is just another valid Java method—the error only happens when you run `java YourClass`.",
            codeDemo: {
              language: "java",
              code: `public class MainOverloadDemo {
    // 1. Standard entry point called automatically by the JVM
    // (varargs String... args compiles to the exact same String[] bytecode!)
    public static void main(String... args) {
        System.out.println("JVM started here. Arg count: " + args.length);
        main(42); // You can call an overloaded main manually like any method
    }

    // 2. Valid overload: compiles cleanly, but the JVM will NOT call it at startup
    public static void main(int code) {
        System.out.println("Overloaded main called with: " + code);
    }

    // Tip: Keyword order can vary (e.g., 'static public final synchronized void main(String[] args)')
}`,
              explanation: "Overloading `main` works just like overloading any normal method. Removing `public` or `static` passes `javac` compilation, but fails at runtime with an error telling you the `main` method is missing or not `static`.",
            },
            tradeoffs:
              "• **Standard signature compatibility:** Always keep `public static void main(String[] args)` in production applications so Maven, Gradle, Docker entrypoints, and IDEs detect your main class reliably.\n• **Common interview trap:** Removing `static` is a **runtime error** in the `java` launcher, NOT a compile-time error in `javac`.",
            usedInProduction:
              "In Spring Boot executable JARs, the `MANIFEST.MF` file points the JVM to `JarLauncher.main(String[] args)`. That launcher sets up Spring's fat-JAR classloader and then invokes your `@SpringBootApplication` class's `main(String[] args)` method.",
            importantTakeaways: [
              "`public` lets the external JVM reach your method; `static` lets it run without creating an object first.",
              "`main` can be overloaded, but the JVM always starts only at `main(String[] args)` or `main(String... args)`.",
              "A `static { ... }` initializer block in the main class runs during class loading right before `main()` starts.",
            ],
            followUpQuestions: [
              {
                question: "Can a Java program execute code before `main()` runs?",
                answer: "Yes. Any `static { ... }` initializer block inside your main class runs when the JVM loads and initializes the class—just before `main()` executes. However, since Java 7, you still must include a valid `main` method or the JVM will refuse to start the class.",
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
              "Java has 8 lightweight primitive types (`int`, `long`, `boolean`, etc.) that store raw values directly, and 8 matching Wrapper classes (`Integer`, `Long`, `Boolean`) that wrap those values inside objects. Because `Integer.valueOf()` caches objects for `-128` to `127`, `==` returns `true` inside that range and `false` outside it.",
            mentalModel:
              "Primitives are loose coins in your pocket—fast to count and taking up minimal space. Wrappers are labeled gift boxes that hold one coin each. Because numbers from `-128` to `127` are used constantly in loops and status codes, Java keeps pre-packed gift boxes on a shared shelf (`IntegerCache`) and reuses them instead of building new boxes every time.",
            whyItExists:
              "Java collections and generics like `List<Integer>` or `Map<Long, User>` can only hold objects, not raw primitives like `int`. Wrapper classes bridge that gap, while the Integer Cache prevents your program from allocating millions of throwaway objects for small, everyday numbers.",
            whatItIs:
              "Java separates raw numbers from object-based types so you can choose between raw speed and collection compatibility:\n\n1. **The 8 Primitive Types:** `byte` (1 byte), `short` (2 bytes), `char` (2 bytes for a single UTF-16 character), `int` (4 bytes), `long` (8 bytes), `float` (4 bytes), `double` (8 bytes), and `boolean` (`true` or `false`). They live directly in variables with zero object overhead and cannot be `null`.\n2. **The 8 Wrapper Classes:** `Byte`, `Short`, `Character`, `Integer`, `Long`, `Float`, `Double`, and `Boolean`. Each is an immutable object (its value cannot change after creation) stored on the heap, which means it can hold `null` and fit inside `List<T>` or `Optional<T>`.\n3. **Autoboxing and Unboxing:** Java automatically converts between primitives and wrappers behind the scenes. Writing `Integer x = 5;` boxes `5` into an `Integer` object, while `int y = x;` unboxes it back to a primitive.\n4. **The Integer Cache Trap:** When boxing values from `-128` to `127`, Java hands out the same cached `Integer` object. For `128` or higher, it creates a brand-new object each time—so `==` (which checks if two variables point to the exact same object) behaves differently depending on the number size.",
            internalWorking:
              "Under the hood, the compiler rewrites `Integer a = 100;` into `Integer.valueOf(100)`, and `int x = a;` into `a.intValue()`:\n\n1. Inside `Integer.IntegerCache`, a `static final Integer[]` array pre-creates objects for `-128` through `127` when the class loads (the upper bound can be raised via `-XX:AutoBoxCacheMax`).\n2. For `a = 127` and `b = 127`, `valueOf(127)` returns the exact same cached array slot, so `a == b` is `true`.\n3. For `c = 128` and `d = 128`, `valueOf(128)` allocates two separate `new Integer(128)` objects on the heap, so `c == d` is `false` even though `c.equals(d)` is `true`.\n4. If a wrapper reference is `null` and Java tries to unbox it automatically (for example, `int x = nullInt;`), calling `.intValue()` on `null` immediately throws a `NullPointerException`.",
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
              explanation: "The first block shows why `==` passes for `127` but fails for `128`. The second block shows how using a boxed `Long` accumulator inside a loop silently creates and discards 100,000 objects.",
            },
            tradeoffs:
              "• **Advantages:** Primitives use about 4x less memory and avoid garbage collection completely, while wrappers let you represent missing (`null`) database values and use generic collections.\n• **Limitations:** Comparing wrapper IDs with `==` often passes in local tests with small IDs (`1`, `2`) and fails in production once IDs pass `127`. Boxing inside tight loops also slows down your app and creates unnecessary garbage.",
            usedInProduction:
              "In JPA and Hibernate entities, primary keys are usually `Long` so an unsaved entity can have `id = null`. A common production bug occurs when someone writes `order.getUserId() == currentUserId`—it works in dev with `userId = 1L`, then silently fails authorization checks in production once `userId` reaches `128L`.",
            importantTakeaways: [
              "Always compare wrapper objects with `.equals()` or `Objects.equals(a, b)`, never `==`.",
              "`Integer.valueOf()` caches `-128` to `127` (`Byte`, `Short`, `Long`, and `Character` `0..127` also cache).",
              "Watch out for hidden unboxing: assigning a `null` wrapper to a primitive throws `NullPointerException`, and boxed accumulators (`Long sum`) inside loops waste memory.",
            ],
            followUpQuestions: [
              {
                question: "Why does a ternary expression like `Integer z = flag ? intVal : nullInt;` sometimes throw a `NullPointerException`?",
                answer: "When one branch of a ternary expression is a primitive (`int`) and the other is a wrapper (`Integer`), Java promotes the expression to `int` by unboxing the `Integer` branch first. If `nullInt` is `null`, unboxing it throws a `NullPointerException` before the value is even assigned back to `z`.",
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
              "Widening converts a smaller type into a larger type (`int` to `long` or `double`) automatically. Narrowing converts a larger type into a smaller one (`double` to `int`) and requires an explicit `(type)` cast because it can truncate decimals or wrap around on overflow.",
            mentalModel:
              "Pouring water from a small cup into a big bucket (widening) never spills, so Java lets you do it without asking. Pouring from a bucket into a shot glass (narrowing) can overflow and lose water, so Java forces you to write an explicit `(cast)` to confirm you accept the risk.",
            whyItExists:
              "Strict casting rules stop your code from accidentally chopping off decimal cents or large numeric IDs without you noticing, while still letting smaller integers participate smoothly in everyday math.",
            whatItIs:
              "Java handles conversions between numeric types using three core rules:\n\n1. **Implicit Widening:** Moving from a narrower range to a wider range (`byte` → `short` → `int` → `long` → `float` → `double`, and `char` → `int`) happens automatically. Note that converting a very large `long` to `float` or `double` can still lose minor precision in the lowest digits.\n2. **Explicit Narrowing:** Converting a wider type to a smaller one requires an explicit cast like `(int) 9.99`, which drops the fractional part and produces `9`. If a value is larger than the target type can hold, Java simply keeps the lower bits and wraps around.\n3. **Binary Numeric Promotion:** Whenever you perform math (`+`, `-`, `*`) on `byte`, `short`, or `char`, Java automatically promotes both operands to `int` first. That is why `byte a = 1, b = 2; byte c = a + b;` fails to compile—`a + b` produces an `int`, not a `byte`.\n4. **Compound Assignment Gotcha (`+=`):** Writing `b += 1` on a `byte` *does* compile because compound operators (`+=`, `*=`) silently insert an implicit `(byte)` cast, which can wrap around without warning.",
            internalWorking:
              "Inside the JVM, bytecode has no arithmetic instructions for `byte`, `short`, or `char`—only for `int` (`iadd`), `long` (`ladd`), `float` (`fadd`), and `double` (`dadd`). Whenever a `byte` or `short` is pushed onto the method's operand stack, the JVM widens it to a 32-bit `int` before running `iadd`. An explicit narrowing cast emits instructions like `i2b` or `d2i`, which truncate bits directly without throwing an exception.",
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
              explanation: "Notice that `a + b` requires an explicit `(byte)` cast, whereas `a += 120` silently wraps `130` around to `-126`. Using `Math.addExact()` catches integer overflow immediately instead of letting numbers wrap negative.",
            },
            tradeoffs:
              "• **Advantages:** Automatic widening and `+=` keep everyday arithmetic clean and concise without constant casting.\n• **Limitations:** Standard Java integer math never warns you on overflow—`Integer.MAX_VALUE + 1` silently flips to `-2,147,483,648`. For financial totals, timestamps, or quantities, use `long`, `BigDecimal`, or `Math.addExact()`.",
            usedInProduction:
              "A classic timestamp bug occurs when converting Unix seconds to milliseconds with `int seconds * 1000`. The multiplication runs in 32-bit `int` first, overflows into negative dates, and only then gets widened—writing `seconds * 1000L` forces 64-bit `long` math from the start.",
            importantTakeaways: [
              "Arithmetic on `byte`, `short`, or `char` automatically promotes the result to `int`.",
              "Compound operators (`+=`, `*=`) add an implicit narrowing cast and can silently wrap on overflow.",
              "Use `long` literals (`1000L`) and `Math.addExact()` whenever numbers could approach `2^31 - 1`.",
            ],
            followUpQuestions: [
              {
                question: "Why does `float f = 1.5;` fail to compile while `float f = 1.5f;` compiles?",
                answer: "Decimal literals in Java default to 64-bit `double`. Assigning a `double` into a 32-bit `float` is a narrowing conversion, so Java requires either the `f` suffix (`1.5f`) or an explicit `(float)` cast.",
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
              "Local variables live inside a method on the thread's stack and must be assigned before use. Instance variables belong to each object on the heap and get default values (`0`, `false`, `null`). Static variables belong to the class itself and are shared by every instance.",
            mentalModel:
              "Picture an office building: local variables are sticky notes on one employee's desk (private to that task and tossed when done), instance fields are the details printed on each employee's personal ID badge, and static variables are the shared whiteboard in the hallway that everyone reads and edits.",
            whyItExists:
              "In multi-threaded web servers, dozens of requests run inside the same class at the same time. Separating private per-call local variables from shared object or class fields keeps request data isolated and prevents race conditions.",
            whatItIs:
              "Where you declare a variable determines where it lives, how long it survives, and who can see it:\n\n1. **Local Variables:** Declared inside a method, constructor, or `{ }` block. They have **no default value**—the compiler rejects reading an unassigned local variable. Because each method call gets its own stack space, local variables are naturally thread-safe.\n2. **Instance Variables (Fields):** Declared inside a class but outside methods. Every object created with `new` gets its own copy on the heap, initialized automatically to `0`, `false`, or `null` if you don't assign them. They live as long as the object is reachable.\n3. **Static Variables (Class Fields):** Marked with `static` so only one copy exists per loaded class, shared across all objects in the application.\n4. **Variable Shadowing:** When a method parameter or local variable shares the same name as an instance field (e.g., `int count`), the local name temporarily hides (shadows) the field. Use `this.count` to refer to the object's field explicitly.",
            internalWorking:
              "Each running thread stores local primitives and object references inside a private stack frame array (for instance methods, slot `0` always holds `this`). Actual object instances and their non-static fields reside in heap memory, while `static` fields are attached to the `java.lang.Class` mirror object created when the class loads.",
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
              explanation: "Reading `localCount` before assigning it fails to compile, while `instanceValue` and `sharedCounter` automatically start at `0`. Inside `compute`, `this.instanceValue` reaches the object's field instead of the parameter.",
            },
            tradeoffs:
              "• **Advantages:** Local variables give you fast, thread-safe scratch space that cleans up automatically when a method returns.\n• **Limitations:** Mutable `static` fields—or mutable instance fields on shared objects—create hidden global state that causes race conditions and flaky tests.",
            usedInProduction:
              "In Spring Boot, `@Service` and `@Controller` beans are singletons shared by every incoming HTTP request. Storing a logged-in user ID in a service's instance field leaks one user's data into another user's request—request-specific state must always stay in local variables.",
            importantTakeaways: [
              "Local variables never get default values; instance and static fields always default to `0`, `false`, or `null`.",
              "Parameters or local variables with the same name shadow fields—use `this.field` to disambiguate.",
              "Avoid mutable `static` fields or mutable instance fields inside singleton Spring beans.",
            ],
            followUpQuestions: [
              {
                question: "Where do objects referenced by local variables live?",
                answer: "The reference variable itself (the pointer) sits on the thread's stack, while the actual object created with `new` lives on the heap (unless the JIT compiler optimizes a short-lived object away via Escape Analysis).",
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
              "A constructor is a special block with the same name as its class and no return type that sets up a new object's initial state. Overloading provides multiple ways to create an object, while `this(...)` chains to another constructor in the same class and `super(...)` calls the parent constructor—always on line 1.",
            mentalModel:
              "Building a house requires laying the foundation (`super()` parent constructor) before framing the walls (`this` subclass fields). You cannot place both `this(...)` and `super(...)` in the same constructor because there can only be one first line.",
            whyItExists:
              "If a subclass could run its own setup logic before the parent class finished initializing, inherited fields could be `null` or invalid. Java's top-down constructor chaining guarantees the parent object is completely ready before the child builds on top of it.",
            whatItIs:
              "Java follows strict rules whenever a new object comes to life:\n\n1. **How Objects Are Created:** Most objects are created with the `new` keyword (for example, `new Account(\"123\")`), though frameworks also create objects using Reflection (`Constructor.newInstance()`), deserialization (`ObjectInputStream`), `Object.clone()`, or low-level `Unsafe.allocateInstance()`.\n2. **The Default Constructor Rule:** If you write zero constructors in a class, `javac` silently creates a no-argument default constructor for you. The moment you write *any* custom constructor (like `Account(String id)`), Java stops generating the automatic no-arg constructor.\n3. **Constructor Overloading:** A class can define multiple constructors with different parameter lists—such as `Account(String id)` and `Account(String id, double balance)`—so callers can pass either minimal or complete inputs.\n4. **Constructor Chaining (`this(...)` vs `super(...)`):** The very first statement in every constructor must call either another constructor in the same class (`this(...)`) or the parent class constructor (`super(...)`). If you omit both, the compiler automatically inserts `super()` as line 1.",
            internalWorking:
              "In compiled bytecode, constructors are named `<init>` and are never inherited, `static`, `final`, or `abstract`. When you run `new Account(\"A1\")`, the JVM runs three steps:\n\n1. Allocates zeroed heap memory for the object.\n2. Duplicates the object reference on the stack (`dup`).\n3. Calls `invokespecial Account.<init>()`, which chains up to `Object.<init>()` before executing field initializers and constructor bodies back down the hierarchy.",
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
              explanation: "The one-argument constructor delegates to the two-argument canonical constructor via `this(id, 0.0)`, so validation rules (`balance < 0`) live in a single place.",
            },
            tradeoffs:
              "• **Advantages:** Delegating overloaded constructors keeps validation centralized and guarantees required `final` fields are always initialized.\n• **Limitations:** Writing many overloaded constructors (the telescoping constructor pattern) becomes hard to read past 4 or 5 parameters—switch to static factory methods (`Money.of(...)`) or the Builder pattern (`jc-pat-2`) when options grow.",
            usedInProduction:
              "Hibernate and JPA entity classes require a `public` or `protected` no-argument constructor because the framework creates entity proxies dynamically via Reflection (`Constructor.newInstance()`) before populating database columns.",
            importantTakeaways: [
              "Adding any parameterized constructor removes Java's automatic no-argument constructor.",
              "`this(...)` and `super(...)` can never both appear in the same constructor; whichever is used must be line 1.",
              "Prefer delegating convenience constructors to one main constructor that validates invariants.",
            ],
            followUpQuestions: [
              {
                question: "Why can't a constructor be declared `static`, `final`, or `abstract`?",
                answer: "A constructor's job is to initialize a brand-new concrete instance (`this`), so it cannot be `static`. Because constructors are never inherited or overridden by subclasses, `final` and `abstract` have no meaning on them.",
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
              "`this` points to the current object instance, while `super` accesses the parent class's members or constructor. `static` ties a member to the class itself rather than any instance, and `final` locks a variable's value, stops a method from being overridden, or prevents a class from being subclassed.",
            mentalModel:
              "Imagine an apartment building: `static` is the shared lobby owned by the building, `this` is your own apartment, `super` is the original parent blueprint your unit extends, and `final` is a welded lock—you cannot swap the reference, override the method, or inherit from the class.",
            whyItExists:
              "Without clear keywords separating instance identity (`this`/`super`), class-wide utilities (`static`), and unchangeable contracts (`final`), large codebases could not safely share constants, enforce immutability, or predictably initialize parent-child hierarchies.",
            whatItIs:
              "Each keyword controls a different part of how classes and objects behave:\n\n1. **`this`:** Refers to the current object. You use it to resolve shadowed parameters (`this.name = name`), chain constructors (`this(...)`), or return the current instance in a fluent builder (`return this;`). It cannot be used inside a `static` method.\n2. **`super`:** Refers to the immediate parent class. Use `super.save()` to call an overridden parent method or `super(arg)` to invoke the parent constructor.\n3. **`static`:** Marks fields, methods, blocks, or nested classes as belonging to the class rather than individual objects. `static` members load once per ClassLoader and exist even if zero objects are created.\n4. **`final`:** Locks down changes in three ways:\n   • **`final` variable:** You cannot reassign the variable to a different value or object—though if it points to a mutable `List`, you can still call `.add()` on that list.\n   • **`final` method:** Subclasses cannot override it.\n   • **`final` class:** No class can extend it (for example, `String`, `Integer`, and `LocalDate`).",
            internalWorking:
              "When you create an object for the first time, Java always initializes the hierarchy in this exact 6-step order:\n\n1. Parent `static` fields and `static { }` blocks (runs once when the class loads, top to bottom)\n2. Child `static` fields and `static { }` blocks (runs once when the class loads)\n3. Parent instance fields and `{ }` initializer blocks\n4. Parent constructor body\n5. Child instance fields and `{ }` initializer blocks\n6. Child constructor body",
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
              explanation: "Static blocks run once top-down (Parent then Child) when the classes load. After that, each `new InitOrderDemo()` runs Parent's instance block and constructor before Child's instance block and constructor.",
            },
            tradeoffs:
              "• **Advantages:** Marking fields `private final` gives you safe thread-visibility guarantees in the Java Memory Model—once a constructor finishes, other threads always see the initialized `final` value.\n• **Limitations:** Putting `final` on Spring `@Service` classes or `@Transactional` methods blocks CGLIB from generating subclasses at runtime, which silently disables proxies or breaks startup.",
            usedInProduction:
              "Spring Boot creates dynamic subclasses (CGLIB proxies) around `@Service` beans to add transaction management and caching. Production teams avoid putting `final` on service classes or `@Transactional` methods so Spring's proxy subclass can override them cleanly.",
            importantTakeaways: [
              "Static initializers run once (Parent then Child) before any instance initializer or constructor runs.",
              "`final List<String> list = new ArrayList<>()` stops reassigning `list`, not mutating items inside it.",
              "Never mark Spring `@Service` classes or `@Transactional` methods as `final` because CGLIB needs to subclass and override them.",
            ],
            followUpQuestions: [
              {
                question: "What is a blank final variable, and when must it be initialized?",
                answer: "A blank final variable is declared `final` without an initial value (for example, `private final String id;`). An instance blank final must be assigned in every constructor (or an instance initializer block), while a `static` blank final must be assigned inside a `static { }` block.",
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
              "Java controls visibility using 4 access levels from narrowest to widest: `private` (same class only), package-private (no keyword—same package only), `protected` (same package plus subclasses in other packages), and `public` (accessible everywhere).",
            mentalModel:
              "Think of visibility as four rings of trust: `private` is your personal diary, package-private is your family living room, `protected` is your family plus grown children living in other cities (subclasses), and `public` is the town square open to anyone.",
            whyItExists:
              "If every helper class and internal field in a large codebase were `public`, any module could reach into another module's internals, making safe refactoring nearly impossible. Access modifiers let you expose clean APIs while hiding implementation details.",
            whatItIs:
              "Java enforces visibility both when compiling (`javac`) and when linking classes at runtime:\n\n1. **Top-Level Classes:** A top-level class can only be `public` or package-private (no modifier). You cannot mark a top-level class `private` or `protected`.\n2. **Class Members (Fields, Methods, Constructors):** Can use all 4 modifiers (`private`, package-private, `protected`, `public`).\n3. **The `protected` Subclass Trap:** A subclass sitting in a *different* package can access a `protected` member only through `this` or a subclass reference—not by creating a `new Parent()` instance and calling `parent.protectedMethod()`.\n4. **Packages & Standard Naming:** Packages organize code in reverse-domain lowercase (`com.company.billing`). By convention, classes and interfaces use `PascalCase`, methods and variables use `camelCase`, and constants use `UPPER_SNAKE_CASE`.",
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
              explanation: "`internalTaxRate` is hidden inside `Invoice`, `packageAuditTag` is visible only to classes in `com.revizo.billing`, `applyDiscount` extends to subclasses, and `getTotal` is open to all callers.",
            },
            tradeoffs:
              "• **Advantages:** Keeping helper classes and internal methods package-private or `private` lets your team refactor internals freely without breaking external callers.\n• **Limitations:** Making everything `public` by habit leaks internal domain logic across package boundaries and creates tight coupling.",
            usedInProduction:
              "Modern Spring Boot services organized by feature (`com.app.orders`, `com.app.payments`) keep repositories, mappers, and internal helpers package-private—exposing only a `public` service API—and verify those boundaries automatically in CI with **ArchUnit** or **Spring Modulith**.",
            importantTakeaways: [
              "Package-private (no keyword) sits between `private` and `protected`—not narrower than `private`.",
              "A subclass in another package can access `protected` members through inheritance (`this`), not on a raw `Parent` reference.",
              "With Java 9 Modules (`module-info.java`), even `public` classes are hidden from other modules unless their package is explicitly listed in `exports`.",
            ],
            followUpQuestions: [
              {
                question: "Can an overriding method in a subclass narrow the access modifier of the parent method?",
                answer: "No. An overriding method can keep the same visibility or widen it (for example, `protected` to `public`), never narrow it (for example, `public` to `protected`), so callers holding a parent reference never lose access.",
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
              "Logical `&&` and `||` short-circuit—meaning they stop early as soon as the result is known—whereas `&` and `|` always evaluate both sides. For bit shifting, `>>` keeps the negative sign bit, while `>>>` shifts zeros in from the left regardless of sign.",
            mentalModel:
              "Think of `&&` as a security guard who stops checking IDs the moment the first guard says `null` (`user != null && user.isActive()`). Single `&` forces every guard to check even after the first check fails, which crashes if `user` is `null`.",
            whyItExists:
              "Short-circuiting guards prevent `NullPointerException` crashes and skip expensive database or network calls when an earlier check already decides the condition. Meanwhile, unsigned `>>>` makes bitmasks, hashing, and midpoint math safe from negative-sign overflow bugs.",
            whatItIs:
              "Four operator and control-flow details trip up developers regularly:\n\n1. **Short-Circuit (`&&`, `||`) vs Eager (`&`, `|`):** With `a && b`, if `a` is `false`, Java skips `b` completely. With `a || b`, if `a` is `true`, Java skips `b`. By contrast, `&` and `|` work on both integers (bitwise AND/OR) and booleans, and always evaluate both sides.\n2. **Signed (`>>`) vs Unsigned (`>>>`) Right Shift:** `>>` shifts bits right and fills the leftmost bit with the original sign bit (`1` for negative numbers, keeping them negative). `>>>` always fills the leftmost bit with `0`, treating the bits as an unsigned number.\n3. **Overflow-Safe Midpoint:** In binary search, `(low + high) / 2` overflows into a negative index if `low + high` exceeds `Integer.MAX_VALUE`. Writing `(low + high) >>> 1` shifts the summed bits right with a `0` fill, returning the true positive midpoint.\n4. **Classic `switch` vs Modern `switch ->`:** Traditional `switch` statements fall through to the next `case` unless you write `break`, and they do not accept `long`, `float`, `double`, or `boolean`. Modern Java 14+ arrow `switch` expressions (`case 1 -> ...`) never fall through.",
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
              explanation: "`s != null && s.length() > 0` safely skips `s.length()` when `s` is `null`. Below it, `(low + high) >>> 1` computes `1,750,000,000` accurately instead of wrapping negative.",
            },
            tradeoffs:
              "• **Advantages:** Short-circuiting keeps null guards concise on one line, and `>>>` prevents classic overflow bugs in low-level hashing and binary search.\n• **Limitations:** Legacy `switch` statements with missing `break` keywords still cause silent fall-through bugs—prefer Java 14+ arrow `switch ->` syntax whenever possible.",
            usedInProduction:
              "The JDK itself relies on `>>>` in `Arrays.binarySearch` (fixing a famous 9-year-old integer overflow bug) and inside `HashMap.hash()` (`(h = key.hashCode()) ^ (h >>> 16)`).",
            importantTakeaways: [
              "`&&` and `||` short-circuit; `&` and `|` always evaluate both sides even with booleans.",
              "`(low + high) >>> 1` avoids integer overflow when computing midpoints.",
              "Traditional `switch` rejects `long`, `float`, and `double`, and falls through if `break` is omitted.",
            ],
            followUpQuestions: [
              {
                question: "Why does `HashMap` use `h ^ (h >>> 16)` instead of `h >> 16`?",
                answer: "Because `hashCode()` can return negative integers. Using `>>> 16` fills the upper 16 bits with zeros instead of `1`s, cleanly mixing the high bits into the lower bucket index bits without sign distortion.",
              },
            ],
            relatedTopics: ["java-fund-5", "jc-col-1", "java-17-switch-1"],
          },
        },
      ],
    },
  ],
};
