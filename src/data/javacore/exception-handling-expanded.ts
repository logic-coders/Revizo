import { Category } from "../../types";

export const exceptionHandlingExpandedCategory: Category = {
  id: "exception-handling-expanded",
  title: "Exception Mechanics, Rules & Production Traps",
  icon: "🚨",
  subTopics: [
    {
      id: "exception-mechanics-rules",
      title: "try-catch-finally, throw/throws, Propagation & Checked Rules",
      questions: [
        {
          id: "java-exc-3",
          question: "How does `try-catch-finally` execute, when does `finally` NOT run, and what happens if BOTH `try` and `finally` execute `return` or `throw`?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "`finally` almost always runs after `try`/`catch`—**even if `try` or `catch` executes a `return` or throws an exception**. If `finally` executes its own `return` or `throw`, it **silently overrides and swallows** any return value or exception thrown inside `try`/`catch`! `finally` fails to run only on `System.exit(...)`, JVM crash (`SIGKILL`/OOM crash), or an unyielding infinite loop/thread termination inside `try`/`catch`.",
            whyItExists:
              "Putting a `return` inside `finally` is a notorious anti-pattern that hides stack traces of real production failures (`NullPointerException` vanishes!).",
            whatItIs:
              "Bytecode control-flow semantics (`jsr` / duplicated handler blocks) behind `try-catch-finally` value slots and exception tables.",
            mentalModel:
              "`finally` is the closing gatekeeper: `try` hands a return envelope (`10`) to the gatekeeper, but if the gatekeeper writes `return 20;` of their own, only `20` leaves the building.",
            codeDemo: {
              language: "java",
              code: `public class FinallyTraps {
    // 1. Primitive saved before finally mutates local var!
    static int primitiveTrap() {
        int x = 10;
        try {
            return x; // Stores copy of 10 into return slot BEFORE finally runs!
        } finally {
            x = 99;   // Modifies local x, NOT return slot! Returns 10!
        }
    }

    // 2. ANTI-PATTERN: finally return swallows RuntimeException!
    @SuppressWarnings("finally")
    static String swallowedExceptionTrap() {
        try {
            throw new IllegalStateException("DB crashed!");
        } finally {
            return "Everything is fine!"; // BUG: IllegalStateException silently disappears!
        }
    }

    public static void main(String[] args) {
        System.out.println(primitiveTrap());          // 10
        System.out.println(swallowedExceptionTrap()); // "Everything is fine!"
    }
}`,
              explanation:
                "Notice `primitiveTrap()` returns `10`, NOT `99`, because `javac` saves the evaluated `try` return value to a hidden local slot before entering the `finally` block."
            },
            tradeoffs:
              "Never write `return` or throw casually inside `finally`; use `try-with-resources` instead so primary exceptions are preserved and secondary close exceptions attach via `addSuppressed()`.",
            usedInProduction:
              "Before Java 7, closing a broken stream in `finally` threw `IOException` and masked the root business exception—which is why `try-with-resources` was invented.",
            importantTakeaways: [
              "`finally` skips execution on `System.exit(0)`, fatal JVM crash (`OutOfMemoryError` terminating process/`Runtime.halt`), or daemon thread death on JVM shutdown.",
              "Never put `return` inside `finally`—it hides exceptions and breaks debugging."
            ],
            followUpQuestions: [
              {
                "question": "What if `try` returns a mutable `StringBuilder` reference and `finally` mutates its content?",
                "answer": "The return reference copied BEFORE `finally` points to the same Heap `StringBuilder`, so calling `sb.append(\"x\")` in `finally` DOES change the returned string—unlike reassigning a primitive variable!"
              },
              {
                "question": "Which executes first: `return` evaluation inside `try` or the `finally` block?",
                "answer": "The expression after `return` evaluates FIRST (saving result into a hidden slot), THEN `finally` executes, THEN the saved value actually returns."
              }
            ],
            relatedTopics: [
              { title: "try-with-resources & Suppressed Exceptions", id: "jc-exc-2" },
              { title: "Exception Anti-Patterns", id: "java-exc-9" }
            ]
          }
        },
        {
          id: "java-exc-4",
          question: "Compare `throw` vs `throws`, and explain Multi-Catch (`catch (A | B e)`) + Exception Propagation in the Call Stack.",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "`throw` is used **inside a method/block** to actively throw a single exception instance (`throw new IllegalArgumentException()`). `throws` is placed on the **method signature** (`void read() throws IOException`) to declare checked exceptions the method may propagate up the Call Stack. **Exception Propagation** unwinds stack frames top-down until a matching `catch` block handles it (otherwise the thread's `UncaughtExceptionHandler` logs and kills the thread).",
            whyItExists:
              "Basic syntax clarity paired with understanding how JVM exception tables unwind frames and why multi-catch variables are effectively `final`.",
            whatItIs:
              "Syntax separation (`throw` vs `throws`), Java 7 multi-catch sibling constraints, and stack-unwinding behavior.",
            mentalModel:
              "`throw` = pulling the fire alarm (`throw new Alert()`); `throws` = posting a sign on the lab door warning visitors (`throws ChemicalLeakException`).",
            comparisonTable: {
              title: "throw vs throws",
              headers: ["Aspect", "throw", "throws"],
              rows: [
                ["Where Used", "Inside method / constructor / block body", "Method / constructor declaration signature"],
                ["Follows With", "An exception **object instance** (`new Ex()`)", "One or more exception **class names**"],
                ["Count Per Statement", "Throws exactly one object", "Can declare multiple (`throws A, B`)"],
                ["Purpose", "Transfers control immediately to nearest handler", "Delegates checked handling obligation to caller"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `import java.io.*;
import java.sql.*;

public class MultiCatchPropagation {
    // Multi-catch: exceptions MUST be disjoint (NO parent-child like FileNotFoundException | IOException!)
    void syncData() {
        try {
            loadConfig(); // propagates checked IOException
        } catch (IOException | SQLException ex) {
            // ex is implicitly final in multi-catch! Reassigning ex = ... fails compile!
            throw new IllegalStateException("Sync failed", ex); // Preserve root cause!
        }
    }

    void loadConfig() throws IOException {
        throw new IOException("Missing config.yml");
    }
}`,
              explanation:
                "In Java 7 multi-catch (`IOException | SQLException`), neither type may inherit the other, and `ex` is implicitly `final` because its static type is their closest common supertype (`Exception`)."
            },
            tradeoffs:
              "Re-throwing a wrapped exception (`throw new CustomEx(msg, e)`) without passing `e` drops the original stack trace—always preserve the `cause` parameter.",
            usedInProduction:
              "Spring MVC `@RestControllerAdvice` acts as the centralized stack-unwinding catch net at the top of HTTP worker threads.",
            importantTakeaways: [
              "Unchecked exceptions (`RuntimeException`) propagate automatically without `throws` declarations; Checked exceptions require `try/catch` or `throws`.",
              "Always order specific `catch` blocks (`FileNotFoundException`) BEFORE general ones (`IOException`)."
            ],
            followUpQuestions: [
              {
                "question": "What happens if an exception escapes `main()` uncaught?",
                "answer": "The JVM invokes the thread's `UncaughtExceptionHandler` (default prints stack trace to `System.err`) and terminates that thread—if `main` was the last non-daemon thread, the JVM process exits."
              },
              {
                "question": "Why does `catch (IOException | FileNotFoundException e)` fail to compile?",
                "answer": "Multi-catch forbids parent-child exception relationships because `FileNotFoundException` is already covered by `IOException`."
              }
            ],
            relatedTopics: [
              { title: "Java Exception Hierarchy", id: "jc-exc-1" },
              { title: "Custom Checked vs Unchecked Exceptions", id: "java-exc-6" }
            ]
          }
        },
        {
          id: "java-exc-5",
          question: "How do Exception rules work with Method Overriding, and when should you create Custom Checked vs Unchecked Exceptions?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "When overriding: if the parent method declares **no exceptions**, the child CANNOT add new checked exceptions—only unchecked (`RuntimeException`). If the parent declares checked `IOException`, the child may throw `IOException`, a subtype (`FileNotFoundException`), or **nothing**—never broader (`Exception`). Design **Custom Checked** exceptions when the caller can realistically recover (retry, fallback); use **Custom Unchecked** exceptions (modern Spring/JDK standard) for domain rule violations, invalid inputs, or unrecoverable failures.",
            whyItExists:
              "Spring `@Transactional` rolls back automatically on **Unchecked (`RuntimeException`)** by default—NOT on Checked exceptions—making custom exception inheritance a huge architecture choice.",
            whatItIs:
              "Overriding variance rules plus industry guidelines for choosing `extends Exception` vs `extends RuntimeException`.",
            mentalModel:
              "Checked exceptions clog streams and lambdas (`list.stream().map(...)` breaks cleanly on checked exceptions). Reserve checked exceptions ONLY for recoverable external contract failures where forcing a `catch` makes callers safer.",
            codeDemo: {
              language: "java",
              code: `// 1. Custom Unchecked Business Exception (Clean with Streams, Lambdas, & @Transactional)
public class InsufficientBalanceException extends RuntimeException {
    private final String accountId;

    public InsufficientBalanceException(String accountId, String msg) {
        super(msg);
        this.accountId = accountId;
    }
    public String getAccountId() { return accountId; }
}

// 2. Overriding Exception Rules
class BaseRepo {
    void save() throws java.io.IOException {}
}
class SqlRepo extends BaseRepo {
    @Override
    void save() throws java.io.FileNotFoundException, IllegalStateException {} // Narrower checked + Unchecked = OK!
    // void save() throws Exception {} -> COMPILE ERROR (Broader checked!)
}`,
              explanation:
                "Enrich custom exceptions with domain metadata fields (`accountId`, error code) rather than stuffing IDs inside unstable string messages."
            },
            tradeoffs:
              "Overusing checked exceptions forces ugly `try { ... } catch (E e) { throw new RuntimeException(e); }` boilerplate inside Java 8 Streams.",
            usedInProduction:
              "Spring Boot REST APIs extend `RuntimeException` for `ResourceNotFoundException`, `ConflictException`, and `BusinessRuleException`, handled uniformly in `@RestControllerAdvice`.",
            importantTakeaways: [
              "Always provide `(String message, Throwable cause)` constructors on custom exceptions.",
              "Java Streams (`Function<T, R>`) disallow checked exceptions cleanly unless wrapped."
            ],
            followUpQuestions: [
              {
                "question": "What happens if a functional lambda throws a checked `IOException` inside `Stream.map(...)`?",
                "answer": "`Function<T, R>` doesn't declare `throws`, so the compiler rejects it—extract a helper wrapping checked into an unchecked domain exception or use `sneakyThrow`/Either wrappers carefully."
              },
              {
                "question": "Should Spring `@RestController` endpoints catch exceptions inside every controller method?",
                "answer": "No—let domain/runtime exceptions propagate cleanly to a centralized **`@RestControllerAdvice`** (`ProblemDetail` RFC 7807) handler for uniform HTTP status mapping."
              }
            ],
            relatedTopics: [
              { title: "Spring @Transactional Rollback Rules", id: "sb-phase1-jpa-tx" },
              { title: "Rules of Method Overriding", id: "java-oop-14" }
            ]
          }
        },
        {
          id: "java-exc-6",
          question: "Compare `ClassNotFoundException` vs `NoClassDefFoundError` and trace real classpath causes for both.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Scenario-Based",
          answer: {
            quickAnswer:
              "`ClassNotFoundException` is a **Checked Exception** thrown when code dynamically attempts to load a class by String name (`Class.forName(...)`, `ClassLoader.loadClass(...)`) and cannot find it on the classpath. `NoClassDefFoundError` is a **serious Error** thrown by the JVM when a class **existed at compile time** (`javac` succeeded), yet is missing at runtime OR failed earlier during its `static` initializer block (`ExceptionInInitializerError`).",
            whyItExists:
              "Top Java troubleshooting question for diagnosing Maven dependency conflicts, missing JARs in fat-JAR packaging, and failed static initialization.",
            whatItIs:
              "Distinction between dynamic reflection lookup failure (`Exception`) and static link-time/init failure (`Error`).",
            mentalModel:
              "`ClassNotFoundException` = dialing a name from the phonebook dynamically and not finding any listing. `NoClassDefFoundError` = you already had a scheduled building blueprint at compile time, arrived on site at runtime, and the building is gone or collapsed during static setup.",
            comparisonTable: {
              title: "ClassNotFoundException vs NoClassDefFoundError",
              headers: ["Attribute", "ClassNotFoundException", "NoClassDefFoundError"],
              rows: [
                ["Hierarchy", "Checked Exception (`extends ReflectiveOperationException`)", "Unchecked Error (`extends LinkageError`)"],
                ["When Thrown", "Dynamic load (`Class.forName`, JDBC driver lookup)", "Direct bytecode class reference (`new Foo()`)"],
                ["Common Cause", "Missing JDBC driver JAR or typo in class name string", "Maven runtime exclusion, dependency clash, or failed `static {}` block"],
                ["Recoverable?", "Yes—can catch & fallback cleanly", "Usually fatal deployment/classpath corruption"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `public class ClassLoadingFailures {
    static class BadStaticInit {
        static int crash = 10 / 0; // Throws ExceptionInInitializerError on 1st load!
    }

    public static void main(String[] args) {
        // 1. Dynamic lookup failure -> ClassNotFoundException
        try {
            Class.forName("com.missing.FakeDriver");
        } catch (ClassNotFoundException e) {
            System.out.println("Dynamic class missing: " + e.getMessage());
        }

        // 2. First attempt triggers ExceptionInInitializerError; SECOND triggers NoClassDefFoundError!
        try { new BadStaticInit(); } catch (Throwable ignored) {}
        new BadStaticInit(); // NoClassDefFoundError: Could not initialize class BadStaticInit!
    }
}`,
              explanation:
                "A classic production surprise: if `static {}` throws once, JVM caches the class as 'erroneous', and every subsequent caller gets `NoClassDefFoundError`!"
            },
            tradeoffs:
              "Swallowing `ExceptionInInitializerError` leaves the entire JVM in a degraded state returning cryptic `NoClassDefFoundError` hours later—always check the *earliest* error in logs.",
            usedInProduction:
              "Usually fixed in Maven/Gradle via `mvn dependency:tree` to resolve conflicting transitive JAR versions or missing `<scope>runtime</scope>` dependencies.",
            importantTakeaways: [
              "`ClassNotFoundException` = Checked Exception (`Class.forName`).",
              "`NoClassDefFoundError` = Error (missing compiled dependency at runtime OR poisoned `static {}` block)."
            ],
            followUpQuestions: [
              {
                "question": "Why did a Docker container work locally in IntelliJ yet fail in production with `NoClassDefFoundError`?",
                "answer": "A dependency marked `<scope>provided</scope>` or `<optional>true</optional>` existed on your IDE compile classpath, yet was omitted from the runtime Fat JAR / container image."
              },
              {
                "question": "What throws `LinkageError` / `NoSuchMethodError` alongside `NoClassDefFoundError`?",
                "answer": "Transitive JAR version skew (compiling against Guava v32 while packaging Guava v20 at runtime)—diagnose via `mvn dependency:tree` and Maven Enforcer plugin."
              }
            ],
            relatedTopics: [
              { title: "JVM ClassLoader Parent Delegation & Linking", id: "jc-jvm-4" },
              { title: "Java Exception Hierarchy", id: "jc-exc-1" }
            ]
          }
        },
        {
          id: "java-exc-7",
          question: "What are the worst Exception Handling Anti-Patterns in Java production systems (and what should you do instead)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Scenario-Based",
          answer: {
            quickAnswer:
              "Key anti-patterns include: (1) **Swallowing exceptions** with empty `catch (Exception e) {}`; (2) **Log-and-rethrow** (spamming the same stack trace 5 times across service layers); (3) **Dropping the `cause`** (`throw new MyEx(e.getMessage())` instead of `(msg, e)`); (4) **Catching `Throwable`/`Exception` blindly** (accidentally catching `InterruptedException` or `OOM`); (5) **Using exceptions for normal control flow** (stack-trace capture costs thousands of CPU cycles).",
            whyItExists:
              "Senior engineers evaluate debugging maturity by seeing whether you prevent lost stack traces, duplicate logs, and corrupted thread interruption state.",
            whatItIs:
              "Actionable defensive checklist for production observability, thread safety, and clean error boundaries.",
            mentalModel:
              "An empty `catch {}` block is like cutting the wire on a car's Check-Engine light while the transmission is overheating.",
            codeDemo: {
              language: "java",
              code: `public class ExceptionBestPractices {
    public void processTask() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException ex) {
            // ANTI-PATTERN: ignoring or just logging breaks graceful shutdown!
            // FIX: Always restore interrupt flag before exiting or wrapping!
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Task interrupted", ex);
        }
    }

    // Performance check: never use NumberFormatException inside tight validation loops
    // if Apache Commons / manual digit scan works in O(N) without filling stack traces!
}`,
              explanation:
                "Catching `InterruptedException` clears the thread's interrupt bit—forgetting `Thread.currentThread().interrupt()` prevents thread pools and Kubernetes SIGTERM handlers from shutting down cleanly."
            },
            tradeoffs:
              "Creating custom `RuntimeException` overrides `fillInStackTrace() { return this; }` ONLY in extreme high-frequency control-flow parsers where stack generation bottlenecks CPU.",
            usedInProduction:
              "Spring `@RestControllerAdvice` centralizes logging ONCE at the boundary, keeping inner domain/repo methods clean without log-and-rethrow duplication.",
            importantTakeaways: [
              "Always restore `Thread.currentThread().interrupt()` when catching `InterruptedException`.",
              "Log ONCE where handled, or wrap WITH `(message, cause)` and let the boundary handler log.",
              "Never use exceptions for normal conditional control flow (`try { arr[i] } catch ArrayIndexOutOfBounds`)."
            ],
            followUpQuestions: [
              {
                "question": "Why is creating exceptions expensive in tight performance loops?",
                "answer": "`new Throwable()` calls native `fillInStackTrace()`, walking the entire active thread call stack! Only skip it in specialized control-flow engines with `writableStackTrace = false`."
              },
              {
                "question": "When catching `Exception e`, why must you treat `InterruptedException` separately?",
                "answer": "Catching `InterruptedException` clears the thread's interrupt status bit; without `Thread.currentThread().interrupt()`, executor pools ignore shutdown signals cleanly."
              }
            ],
            relatedTopics: [
              { title: "try-with-resources & Suppressed Exceptions", id: "jc-exc-2" },
              { title: "try-catch-finally Traps", id: "java-exc-3" }
            ]
          }
        }
      ]
    }
  ]
};
