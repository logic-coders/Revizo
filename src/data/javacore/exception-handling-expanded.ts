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
              "`finally` runs after `try` and `catch` even when they execute a `return` or throw an exception. If `finally` has its own `return` or `throw`, it silently overrides whatever `try` or `catch` produced—and `finally` only skips running if the JVM exits (`System.exit`), crashes, or gets stuck in an infinite loop.",
            whyItExists:
              "Resources like file handles and database connections must close whether a method succeeds or fails. Putting `return` inside `finally` is a dangerous anti-pattern because it erases real exceptions (like a `NullPointerException`), making production failures vanish without a stack trace.",
            whatItIs:
              "Here is the exact execution order of `try-catch-finally` and its edge cases:\n\n1. **Normal and exception flow:**\n   • If `try` finishes without an error, `finally` runs right after `try`.\n   • If `try` throws an exception and `catch` handles it, `finally` runs right after `catch`.\n   • Even if `catch` does not match, `finally` still runs before the exception unwinds up the call stack.\n\n2. **What happens when `try` executes `return x`:**\n   • Suppose `int x = 10;`, `try { return x; }`, and `finally { x = 99; }`.\n   • Java evaluates `return x` first and copies `10` into a hidden return slot. Then `finally` changes local `x` to `99`, and the method still returns **`10`**.\n   • *Watch out for mutable objects:* if `try` returns a `StringBuilder`, that hidden slot holds a copy of the **reference**, so `sb.append(\"x\")` inside `finally` *does* mutate the returned object.\n\n3. **What happens when `finally` also runs `return` or `throw`:**\n   • Any `return` or `throw` inside `finally` overwrites the pending result or exception from `try`/`catch`—silently swallowing crashes!\n\n4. **When `finally` does NOT run:**\n   • Calling `System.exit(status)` or `Runtime.getRuntime().halt()`, a fatal JVM crash (`SIGKILL`), power loss, an infinite loop in `try`/`catch`, or a daemon thread exiting when all non-daemon threads finish.",
            mentalModel:
              "`finally` is like a closing security guard at a building exit: `try` hands the guard a sealed envelope (`10`) to deliver, and even if `try` changes its local notes afterward, `10` leaves the building. Only if the guard rips up the envelope and writes their own `return 20;` does `20` replace everything—including any fire alarm (`Exception`) from inside.",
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
                "`primitiveTrap()` returns `10` rather than `99` because `javac` saves the evaluated `try` return value into a hidden slot before entering `finally`, whereas `swallowedExceptionTrap()` hides the `IllegalStateException` completely."
            },
            tradeoffs:
              "• **Advantage of `finally`:** Guarantees cleanup code executes regardless of early returns or thrown exceptions.\n• **Limitation & modern alternative:** Writing cleanup in `finally` risks hiding the root exception if `close()` throws too, and putting `return` in `finally` swallows errors—prefer **`try-with-resources`** so primary exceptions stay intact and secondary close errors attach via `addSuppressed()`.",
            usedInProduction:
              "Before Java 7, closing a broken stream in `finally` threw `IOException` and masked the real business failure, which led to `try-with-resources` becoming standard across JDBC, file I/O, and HTTP clients.",
            importantTakeaways: [
              "`finally` skips execution only on `System.exit()`, `Runtime.halt()`, fatal JVM crash (`SIGKILL`), infinite loops in `try`/`catch`, or daemon thread shutdown.",
              "Never write `return` or throw carelessly inside `finally`—it silently discards exceptions from `try` and `catch`.",
              "Java evaluates `try`'s `return` expression before running `finally`, saving primitives by value and objects by reference."
            ],
            followUpQuestions: [
              {
                question: "What if `try` returns a mutable `StringBuilder` reference and `finally` mutates its content?",
                answer: "The hidden return slot saves a copy of the reference pointing to the same heap `StringBuilder`, so calling `sb.append(\"x\")` inside `finally` does change the returned text—unlike reassigning a primitive variable."
              },
              {
                question: "Which executes first: `return` evaluation inside `try` or the `finally` block?",
                answer: "The expression after `return` evaluates first and is saved into a hidden local slot; then `finally` executes; finally, the method returns the saved value."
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
              "`throw` actively throws a single exception object inside a method body, while `throws` declares checked exceptions on a method signature that callers must handle. When an exception is thrown, the JVM unwinds the call stack until a matching `catch` handles it.",
            whyItExists:
              "Lower-level helper methods often lack enough context to recover from errors like missing files or broken sockets. Exception propagation and `throws` let methods pass errors cleanly up to a layer that can retry, translate, or log them.",
            whatItIs:
              "Here is how `throw`, `throws`, multi-catch, and call-stack propagation work together:\n\n1. **`throw` vs `throws`:**\n   • **`throw` (inside a method):** Immediately throws one exception instance, such as `throw new IllegalArgumentException(\"Invalid ID\");`.\n   • **`throws` (on a method signature):** Warns callers that the method might propagate checked exceptions (like `void load() throws IOException`) so the caller must either catch them or declare `throws` too.\n\n2. **How Exception Propagation unwinds the Call Stack:**\n   • Suppose `main()` calls `service()`, which calls `loadConfig()`, and `loadConfig()` executes `throw new IOException()`.\n   • The JVM checks `loadConfig()`'s exception table for a matching `catch`. Finding none, it pops `loadConfig()` off the stack and checks `service()`, then `main()`, stopping at the first matching `catch`.\n   • If nothing catches it, the thread's `UncaughtExceptionHandler` logs the stack trace and terminates that thread.\n\n3. **Multi-Catch rules (`catch (IOException | SQLException ex)`):**\n   • Introduced in Java 7 to avoid duplicating identical handler code across multiple exception types.\n   • **Rule 1:** The exception types must be unrelated (you cannot write `FileNotFoundException | IOException` because one extends the other).\n   • **Rule 2:** The variable `ex` is implicitly `final`, so you cannot reassign `ex = ...` inside the `catch` block.",
            mentalModel:
              "`throw` is pulling the fire alarm inside a room; `throws` is posting a warning sign on the door so anyone entering knows what alarms might go off inside.",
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
                "In Java 7 multi-catch (`IOException | SQLException`), neither type can be a subclass of the other, and `ex` is implicitly `final` while wrapping the original `ex` preserves the root stack trace."
            },
            tradeoffs:
              "• **Advantage of multi-catch & propagation:** Eliminates duplicate `catch` blocks and keeps low-level code free of premature error handling.\n• **Pitfall — Dropping the root cause:** Re-throwing `throw new CustomEx(ex.getMessage())` without passing `ex` as the `cause` erases the original stack trace, making debugging much harder.",
            usedInProduction:
              "Spring MVC `@RestControllerAdvice` acts as a centralized catch net at the top of HTTP request threads, converting propagated exceptions into clean JSON error responses.",
            importantTakeaways: [
              "`throw` sends one exception object inside code; `throws` declares checked exception types on a method signature.",
              "Unchecked exceptions (`RuntimeException`) propagate automatically without `throws`, while checked exceptions require `try-catch` or `throws`.",
              "Order specific `catch` blocks (`FileNotFoundException`) before general ones (`IOException`), and always pass the original exception as `cause` when wrapping."
            ],
            followUpQuestions: [
              {
                question: "What happens if an exception escapes `main()` uncaught?",
                answer: "The JVM calls the thread's `UncaughtExceptionHandler` (which prints the stack trace to `System.err` by default) and terminates that thread. If `main` was the last non-daemon thread, the JVM exits."
              },
              {
                question: "Why does `catch (IOException | FileNotFoundException e)` fail to compile?",
                answer: "Multi-catch forbids parent-child exception types in the same `catch` clause because `FileNotFoundException` is already a subclass of `IOException`."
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
              "When overriding a method, a child class can throw the same checked exception, a narrower subtype, or none at all—never a broader checked exception (though it can always throw unchecked exceptions). Use custom unchecked exceptions (`RuntimeException`) for most modern business/API errors, and reserve checked exceptions for recoverable external failures.",
            whyItExists:
              "Callers coding against a parent interface expect only the checked exceptions declared on that contract, so allowing a subclass to throw broader checked exceptions would break existing `try-catch` blocks. Also, Spring `@Transactional` rolls back automatically on unchecked `RuntimeException`s by default, not checked exceptions.",
            whatItIs:
              "Here are the rules for exception overriding and choosing custom exception base classes:\n\n1. **Method overriding rules for exceptions:**\n   • **Parent declares NO checked exception:** Child cannot add any checked exception (compile error), but can declare any unchecked `RuntimeException`.\n   • **Parent declares checked `IOException`:** Child may throw `IOException`, a narrower subtype like `FileNotFoundException`, or **nothing**—never a broader checked type like `Exception`.\n   • **Why:** Polymorphic callers only catch what the parent method promised (`IOException`), so a narrower or empty `throws` list stays 100% compatible.\n\n2. **Custom Checked (`extends Exception`) vs Custom Unchecked (`extends RuntimeException`):**\n   • **Use Unchecked (`RuntimeException`):** For domain validation errors (`InsufficientBalanceException`), missing records (`ResourceNotFoundException`), or unrecoverable bugs. Works cleanly with Java Streams, lambdas, and Spring `@Transactional`.\n   • **Use Checked (`Exception`):** Only when the immediate caller can realistically recover (for example, retrying a network timeout or falling back to a default config file).\n\n3. **Design best practices for custom exceptions:**\n   • Include constructors accepting `(String message, Throwable cause)` and attach structured metadata fields (like `accountId` or `errorCode`) instead of embedding values only inside text strings.",
            mentalModel:
              "Think of a parent method's `throws` clause as a safety guarantee on a contract: a subclass can promise fewer risks or more specific ones, never bigger surprises. Meanwhile, checked exceptions are like mandatory roadblocks—great when a driver can take a detour, frustrating when every Stream lambda has to stop and wrap them.",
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
                "Custom unchecked exceptions attach domain context like `accountId` cleanly while keeping overriding subclasses compatible with the parent's `throws` contract."
            },
            tradeoffs:
              "• **Advantage of unchecked custom exceptions:** Keep service code, Java Streams, and `@Transactional` rollback rules clean without forced `try-catch` boilerplate.\n• **Limitation:** Callers are not forced by the compiler to handle them, so you should document error cases clearly and map them uniformly in a global boundary handler.",
            usedInProduction:
              "Spring Boot APIs define `RuntimeException` subclasses such as `ResourceNotFoundException` and `BusinessRuleException`, mapped once to HTTP status codes in `@RestControllerAdvice`.",
            importantTakeaways: [
              "Overriding methods may throw the same, narrower, or no checked exceptions—never broader checked exceptions than the parent.",
              "Unchecked (`RuntimeException`) exceptions have no overriding restrictions and trigger Spring `@Transactional` rollbacks automatically.",
              "Always provide `(String message, Throwable cause)` constructors on custom exceptions so root causes are never lost."
            ],
            followUpQuestions: [
              {
                question: "What happens if a functional lambda throws a checked `IOException` inside `Stream.map(...)`?",
                answer: "`Function<T, R>` does not declare `throws`, so the compiler rejects checked exceptions inside lambdas. Extract a helper method that wraps the checked exception into an unchecked domain exception."
              },
              {
                question: "Should Spring `@RestController` endpoints catch exceptions inside every controller method?",
                answer: "No. Let domain and runtime exceptions propagate out of controllers to a centralized `@RestControllerAdvice` handler (returning RFC 7807 `ProblemDetail`) for consistent HTTP status mapping."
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
              "`ClassNotFoundException` is a checked exception thrown when code tries to load a class dynamically by string name (such as `Class.forName()`) and cannot find it. `NoClassDefFoundError` is a serious JVM `Error` thrown when a class existed at compile time, yet is missing at runtime or failed its `static` initialization.",
            whyItExists:
              "Build works locally and then production crashes at startup or on first request. Knowing which failure you are seeing tells you whether to fix a dynamic plugin/driver name or hunt down a missing runtime JAR, dependency conflict, or broken `static` block.",
            whatItIs:
              "Here is how both failures happen and how to trace their causes:\n\n1. **`ClassNotFoundException` (Checked Exception — dynamic lookup):**\n   • Your code explicitly asks a `ClassLoader` to load a class by string name at runtime using `Class.forName(\"com.mysql.cj.jdbc.Driver\")` or `classLoader.loadClass(...)`.\n   • If that class is not on the classpath (or the class name has a typo), Java throws `ClassNotFoundException`.\n\n2. **`NoClassDefFoundError` (Error — static compile-time reference missing at runtime):**\n   • Your code directly references a class (`new PaymentClient()`), so `javac` compiled against it successfully.\n   • **Cause A (Missing runtime dependency):** The JAR was available during compile (`provided` scope or IDE classpath) but left out of the deployed Fat JAR or Docker image.\n   • **Cause B (Poisoned `static` block):** The very first time the JVM tried to load the class, its `static {}` block or static field initializer threw an exception (`ExceptionInInitializerError`). The JVM marks that class as unusable, and **every later call** to `new BadStaticInit()` throws `NoClassDefFoundError`!",
            mentalModel:
              "`ClassNotFoundException` is looking up a name in a phonebook dynamically and finding no listing. `NoClassDefFoundError` is arriving at a building whose blueprint passed inspection at compile time, only to find the building missing on site—or already collapsed during its initial setup.",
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
                "Shows both dynamic lookup failure (`ClassNotFoundException`) and the classic `static {}` trap where the first load throws `ExceptionInInitializerError` and every later reference gets `NoClassDefFoundError`."
            },
            tradeoffs:
              "• **Recoverability difference:** `ClassNotFoundException` is a checked `Exception` you can catch to try an alternate driver or plugin, whereas `NoClassDefFoundError` is a `LinkageError` indicating broken packaging or failed initialization.\n• **Debugging pitfall:** Swallowing `ExceptionInInitializerError` leaves the class marked erroneous, causing misleading `NoClassDefFoundError` failures later—always inspect the *earliest* error in startup logs.",
            usedInProduction:
              "Teams diagnose these errors in CI/CD and containers by running `mvn dependency:tree` or `./gradlew dependencies` to spot conflicting transitive JAR versions or missing `runtime` dependencies.",
            importantTakeaways: [
              "`ClassNotFoundException` is a checked `Exception` from dynamic string loading (`Class.forName`, `loadClass`).",
              "`NoClassDefFoundError` is an `Error` thrown when a compiled dependency is missing at runtime OR its `static {}` block failed earlier.",
              "If you see `NoClassDefFoundError: Could not initialize class X`, scroll up in logs to find the original `ExceptionInInitializerError`."
            ],
            followUpQuestions: [
              {
                question: "Why did a Docker container work locally in IntelliJ yet fail in production with `NoClassDefFoundError`?",
                answer: "A dependency marked `<scope>provided</scope>` or `<optional>true</optional>` was present on your IDE compile classpath, yet excluded from the packaged runtime Fat JAR or container image."
              },
              {
                question: "What throws `LinkageError` / `NoSuchMethodError` alongside `NoClassDefFoundError`?",
                answer: "Transitive JAR version skew—for example, compiling against Guava v32 while packaging Guava v20 at runtime. Diagnose it with `mvn dependency:tree` and prevent it with the Maven Enforcer plugin."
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
              "The biggest exception anti-patterns are swallowing errors in empty `catch` blocks, logging and rethrowing the same error across every layer, dropping the original `cause`, catching `Throwable` blindly (which breaks thread interrupts), and using exceptions for normal control flow.",
            whyItExists:
              "Poor exception handling turns simple outages into hours-long investigations—missing stack traces hide root causes, duplicate logs bury real alerts, and swallowed `InterruptedException`s prevent servers from shutting down gracefully.",
            whatItIs:
              "Here are the five worst production anti-patterns and what to do instead:\n\n1. **Swallowing exceptions (`catch (Exception e) {}`):**\n   • Hides real bugs while letting code continue in a broken state. Either handle and recover explicitly, or wrap and rethrow.\n\n2. **Log-and-rethrow across every layer:**\n   • Logging the same exception in the repository, service, and controller prints the identical stack trace three times. Log **once** at the boundary where the error is actually handled.\n\n3. **Dropping the root `cause`:**\n   • Writing `throw new OrderException(e.getMessage())` loses the original line numbers and stack frames. Always pass `e` (`throw new OrderException(\"Order failed\", e)`).\n\n4. **Catching `Throwable` or ignoring `InterruptedException`:**\n   • Catching `Throwable` traps fatal JVM `Error`s like `OutOfMemoryError`, and catching `InterruptedException` clears the thread's interrupt flag. Always restore it with `Thread.currentThread().interrupt()`.\n\n5. **Using exceptions for normal control flow:**\n   • Creating an exception calls `fillInStackTrace()`, which walks the entire thread stack and wastes CPU cycles. Validate input with normal `if` checks instead of catching `NumberFormatException` or `ArrayIndexOutOfBoundsException` inside hot loops.",
            mentalModel:
              "An empty `catch {}` block is like cutting the wire on your car's Check-Engine light while the engine overheats—everything looks quiet on the dashboard until the system breaks completely.",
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
                "Catching `InterruptedException` clears the thread's interrupt flag, so calling `Thread.currentThread().interrupt()` before wrapping or exiting lets thread pools and shutdown hooks terminate cleanly."
            },
            tradeoffs:
              "• **Advantage of clean boundary handling:** Keeps inner business code readable, preserves full stack traces, and produces one clear log entry per failure.\n• **Special-case exception:** Only suppress stack-trace generation (`writableStackTrace = false` or overriding `fillInStackTrace()`) in specialized high-throughput parsers where exceptions are strictly internal signals and never cross service boundaries.",
            usedInProduction:
              "Spring Boot services centralize error logging and HTTP mapping once inside `@RestControllerAdvice` instead of repeating `try-catch-log` blocks in every controller and service method.",
            importantTakeaways: [
              "Always restore `Thread.currentThread().interrupt()` when catching `InterruptedException`.",
              "Log once where handled—or wrap with `(message, cause)` and let the boundary handler log.",
              "Never swallow exceptions silently or use `try-catch` for normal `if/else` control flow."
            ],
            followUpQuestions: [
              {
                question: "Why is creating exceptions expensive in tight performance loops?",
                answer: "`new Throwable()` calls native `fillInStackTrace()`, which walks every active frame on the thread call stack. Skip stack capture with `writableStackTrace = false` only in specialized internal control-flow engines."
              },
              {
                question: "When catching `Exception e`, why must you treat `InterruptedException` separately?",
                answer: "Catching `InterruptedException` clears the thread's interrupt status bit; without restoring it via `Thread.currentThread().interrupt()`, executor pools and shutdown hooks miss the cancellation signal."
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
