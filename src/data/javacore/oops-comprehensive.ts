import { Category } from "../../types";

export const oopsFundamentalsCategory: Category = {
  id: "oops-fundamentals",
  title: "OOP Fundamentals & Core Concepts",
  icon: "🧩",
  subTopics: [
    {
      id: "oops-core-fundamentals",
      title: "OOP Paradigm, Procedural vs OOP & Object Lifecycle",
      questions: [
        {
          id: "java-oop-1",
          question: "What is Object-Oriented Programming (OOP) and why is it needed in large enterprise systems?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "Object-Oriented Programming organizes software around objects—cohesive units combining state (fields) and behavior (methods) behind well-defined contracts—rather than disconnected functions and global mutable data. It solves scale problems like brittle global state, code duplication, and tight coupling through Encapsulation, Inheritance, Polymorphism, and Abstraction.",
            whyItExists:
              "As procedural codebases grow past tens of thousands of lines, shared structs and global variables allow any function to corrupt state anywhere. Changing a data layout breaks dozens of unrelated callers. OOP localizes invariants inside classes so teams can evolve implementations safely behind stable interfaces.",
            whatItIs:
              "OOP models business domain entities (`Order`, `PaymentProcessor`, `Account`) as self-contained software objects that communicate via explicit method calls while hiding internal representation and enforcing invariants.",
            mentalModel:
              "Think of an ATM machine: the cash dispenser mechanism, ledger validation, and vault sensors are locked inside (Encapsulation); you interact only through card-slot + PIN buttons (Abstraction); Visa and Mastercard cards run through the same terminal interface differently (Polymorphism); specialized ATM variants extend common base terminal behavior (Inheritance).",
            codeDemo: {
              language: "java",
              code: `public interface TaxRule {
    double compute(double amount);
}

public final class Invoice {
    private final String id;
    private final double subtotal;

    public Invoice(String id, double subtotal) {
        if (subtotal < 0) throw new IllegalArgumentException("Subtotal cannot be negative");
        this.id = id;
        this.subtotal = subtotal;
    }

    public double totalWithTax(TaxRule rule) {
        return subtotal + rule.compute(subtotal);
    }

    public String getId() { return id; }
}`,
              explanation:
                "Invoice protects its state invariant (`subtotal >= 0`) and delegates tax calculation to the `TaxRule` abstraction so new regional tax rules can be plugged in without touching `Invoice`."
            },
            tradeoffs:
              "OOP improves modularity and team boundaries, but over-engineering shallow wrappers (`AbstractSingletonProxyFactoryBean` syndrome) adds indirection and GC object churn. High-throughput data pipelines often blend OOP boundaries with immutable data carriers (Java `record`) and functional transforms.",
            usedInProduction:
              "Every Spring Boot, Kafka, Netty, and JDK standard library API uses OOP boundaries—separating `Service` interfaces from repository implementations and hiding connection pool internals behind `javax.sql.DataSource`.",
            realWorldApplication:
              "Payment systems isolate region-specific tax, currency rounding, and fraud checks behind polymorphic strategy classes so adding a new country requires zero edits to core checkout orchestration.",
            importantTakeaways: [
              "OOP binds data together with the rules that keep that data valid.",
              "Polymorphism + Abstraction enable extending behavior without editing tested caller code (Open/Closed Principle).",
              "In modern Java (17/21), combine OOP service boundaries with immutable `record` DTOs for value objects."
            ],
            followUpQuestions: [
              {
                question: "Is Java a 100% pure Object-Oriented language?",
                answer:
                  "No. Java supports 8 primitive types (`int`, `long`, `boolean`, etc.) and `static` members that exist outside object instances for raw CPU efficiency and minimal memory overhead."
              }
            ],
            relatedTopics: [
              { title: "Procedural vs OOP Comparison", id: "java-oop-2" },
              { title: "What are the 4 pillars of OOP?", id: "jc-core-1" }
            ]
          }
        },
        {
          id: "java-oop-2",
          question: "Compare Procedural Programming vs Object-Oriented Programming (OOP) with architectural trade-offs.",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "Procedural programming follows a top-down sequence of functions operating on exposed shared data structures (e.g., C), whereas OOP follows a bottom-up model of autonomous objects protecting private state and collaborating via interfaces (e.g., Java).",
            whyItExists:
              "Interviewers ask this to verify whether you understand *why* Java avoids global mutable structs in enterprise backends while C/systems code uses procedural layouts for deterministic cache locality.",
            whatItIs:
              "A structural comparison across data protection, modularity, extensibility, memory overhead, and suitability across system domains.",
            mentalModel:
              "Procedural is an assembly-line recipe (Step 1 mutates shared bowl -> Step 2 mutates shared bowl). OOP is a team of specialists—each specialist owns their own workbench and exposes only request/response doors.",
            comparisonTable: {
              title: "Procedural Programming vs Object-Oriented Programming",
              headers: ["Dimension", "Procedural (e.g., C)", "Object-Oriented (e.g., Java)"],
              rows: [
                ["Primary Unit", "Functions / Procedures", "Classes & Objects"],
                ["Data Security", "Global/struct data easily exposed", "Access modifiers (`private`/`protected`) enforce invariants"],
                ["Approach", "Top-down functional decomposition", "Bottom-up domain entity modeling"],
                ["Extensibility", "Adding new behavior often edits central `switch` statements", "Polymorphism lets new subclasses plug in safely"],
                ["Overload / Reuse", "Function reuse via libraries; no method overloading", "Inheritance, Composition, Overloading, Overriding"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Procedural style inside Java (Anemic model - anti-pattern for complex domains)
class OrderData { public double amount; public String tier; }
double discountProcedural(OrderData o) {
    if ("VIP".equals(o.tier)) return o.amount * 0.2;
    return 0;
}

// OOP style: Behavior travels with validated domain object
public sealed interface CustomerTier permits RegularTier, VipTier {
    double discount(double amount);
}
public record VipTier() implements CustomerTier {
    public double discount(double amount) { return amount * 0.20; }
}`,
              explanation:
                "Instead of scattering `if/else` tier switches across utility classes, OOP attaches discount rules directly to the `CustomerTier` type hierarchy."
            },
            tradeoffs:
              "Procedural style minimizes object allocation and virtual dispatch overhead—preferred in OS kernels or tight SIMD kernels—while OOP dramatically reduces maintenance bugs in evolving business domains.",
            usedInProduction:
              "DDD-based Spring Boot backends avoid 'anemic domain models' (procedural services manipulating public getters/setters) by pushing state transitions inside rich aggregate entities.",
            importantTakeaways: [
              "Anemic classes with only getters/setters plus giant `*Service` classes degenerate Java into procedural code.",
              "Procedural wins on minimal memory overhead; OOP wins on domain safety and extensibility."
            ],
            followUpQuestions: [
              {
                "question": "When would you intentionally write a procedural helper inside a Java project?",
                "answer": "Stateless pure calculations (`Math`, string normalization, cryptographic transforms) belong in `final` utility classes or static methods rather than forcing fake object state."
              },
              {
                "question": "How do Java 17+ Records help avoid anemic procedural domain models?",
                "answer": "Records can hold compact validation constructors and cohesive domain computation methods right alongside immutable fields—preventing scattered procedural `*Utils` functions."
              }
            ],
            relatedTopics: [
              { title: "What is OOP and why is it needed?", id: "java-oop-1" },
              { title: "Class vs Object & Object Lifecycle", id: "java-oop-3" }
            ]
          }
        },
        {
          id: "java-oop-3",
          question: "Explain Class vs Object, State vs Behavior, and the complete Object Lifecycle in Java.",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "A Class is a compile-time blueprint loaded once into JVM Metaspace defining fields (state) and methods (behavior). An Object is a runtime Heap instance created from that blueprint via `new` (or deserialization/reflection/clone), holding its own field values, progressing through creation, active reachability, unreachability, and Garbage Collection.",
            whyItExists:
              "Understanding how class metadata, object headers, heap memory, and GC interact answers memory-footprint and initialization-order questions.",
            whatItIs:
              "The lifecycle spans 6 phases: Class Loading (once per classloader), Heap Allocation (`Eden`/`TLAB`), Field/Constructor Initialization, In-Use (reachable from GC Roots), Unreachable (dead), and GC Reclamation.",
            mentalModel:
              "A Class is an architectural CAD blueprint stored once in the city archive (Metaspace). Objects are the physical houses built on plots in the neighborhood (Heap). Each house has its own paint color (`state`) and working plumbing (`behavior`).",
            internalWorking:
              "When `new Order()` executes, the JVM ensures `Order.class` is loaded/linked/initialized, bumps the thread-local TLAB pointer on the Heap for object header + fields, zeroes all bits, runs instance initializers and constructor bytecode (`<init>`), and returns the heap reference to the Stack variable.",
            flowDiagram: {
              title: "Java Object Lifecycle from Blueprint to GC Reclamation",
              subtitle: "From Metaspace class loading to Eden allocation and Garbage Collection",
              steps: [
                { step: 1, title: "Class Loaded in Metaspace", desc: "ClassLoader verifies bytecode; static fields initialized once", icon: "📐" },
                { step: 2, title: "Heap Allocation (Eden / TLAB)", desc: "`new` allocates memory + Object Header (Mark Word + Klass Pointer)", icon: "🧱" },
                { step: 3, title: "Zeroing & `<init>` Execution", desc: "Defaults assigned (0/null/false), super() and instance fields/constructor run", icon: "⚙️" },
                { step: 4, title: "Reachable / Active Usage", desc: "Referenced from Stack frame or static/thread GC Roots", icon: "🚀", highlight: true },
                { step: 5, title: "Unreachable & Reclaimed", desc: "No GC Root path remains; Minor/Mixed GC sweeps Eden or Old Gen", icon: "♻️" }
              ]
            },
            codeDemo: {
              language: "java",
              code: `public class Session {
    private static int activeTotal = 0; // Class-level state (Metaspace/Heap mirror)
    private final String userId;        // Object State (Heap per instance)
    private boolean authenticated;      // Object State

    public Session(String userId) {
        this.userId = userId;
        this.authenticated = true;      // Valid initial state guaranteed
        activeTotal++;
    }

    public void logout() {              // Object Behavior mutates state safely
        this.authenticated = false;
        activeTotal--;
    }
}`,
              explanation:
                "Static variables belong to the Class (`Session`), shared across all objects; instance fields belong individually to each `Session` object on the Heap."
            },
            tradeoffs:
              "Creating millions of short-lived objects in Java is remarkably cheap thanks to TLAB bump-pointer allocation and Minor GC copying only survivors, whereas holding unnecessary object references on static caches causes Old-Gen memory leaks.",
            usedInProduction:
              "Object creation patterns (`Object.clone`, Jackson reflection, Spring Bean instantiation) all end up allocating Heap instances; frameworks use Flyweight/Object Pools only for heavyweight buffers (e.g., Netty `ByteBuf`).",
            importantTakeaways: [
              "Class metadata lives in Metaspace; objects + instance fields live on the Heap; local reference variables live on the Thread Stack.",
              "Never use deprecated `finalize()` (removed for removal in modern Java); use `try-with-resources` (`AutoCloseable`) or `java.lang.ref.Cleaner` for native resource cleanup."
            ],
            followUpQuestions: [
              {
                "question": "What sits inside a HotSpot JVM Object Header besides fields?",
                "answer": "A **Mark Word** (hash code, GC age bits, lock/monitor state) and a **Klass Word** pointer referencing the `Class<?>` metadata in Metaspace."
              },
              {
                "question": "How can objects be created in Java without invoking the `new` keyword?",
                "answer": "Via `Constructor.newInstance()` (Reflection), `ObjectInputStream.readObject()` (Deserialization), `Object.clone()`, and `MethodHandles`."
              }
            ],
            relatedTopics: [
              { title: "Where Variables, Objects, and Classes Live Inside JVM", id: "jc-jvm-5" },
              { title: "Constructor Execution Order in Inheritance", id: "java-oop-9" }
            ]
          }
        }
      ]
    }
  ]
};

export const oopsEncapsulationCategory: Category = {
  id: "oops-encapsulation",
  title: "Encapsulation & Data Hiding",
  icon: "🔒",
  subTopics: [
    {
      id: "oops-encapsulation-internals",
      title: "Data Hiding, Getters/Setters & Encapsulation vs Abstraction",
      questions: [
        {
          id: "java-oop-4",
          question: "What is Encapsulation, how does it differ from Data Hiding, and why are naive getters/setters insufficient?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "Data Hiding restricts direct access to fields via `private` modifiers so external code cannot silently corrupt internal state. Encapsulation is the broader design principle of bundling data together with the methods/rules that manipulate it cleanly while enforcing domain invariants.",
            whyItExists:
              "Many developers mark fields `private` and immediately generate blind `getX()` / `setX()` for everything—which breaks domain safety because callers can still set `balance = -5000` or mutate internal collections returned by getters.",
            whatItIs:
              "True encapsulation combines `private` fields, validation inside constructors/domain methods, and defensive copying on mutable fields (`Date`, `List`, arrays).",
            mentalModel:
              "Data Hiding is locking the pharmacy cabinet (`private`). Encapsulation is hiring a licensed pharmacist (`deposit`/`withdraw` methods) who verifies prescriptions and logs every dose before dispensing.",
            codeDemo: {
              language: "java",
              code: `import java.math.BigDecimal;
import java.util.*;

public final class BankAccount {
    private BigDecimal balance; // Data Hiding
    private final List<String> auditLog;

    public BankAccount(BigDecimal initial) {
        if (initial == null || initial.signum() < 0)
            throw new IllegalArgumentException("Initial balance must be >= 0");
        this.balance = initial;
        this.auditLog = new ArrayList<>();
    }

    // Behavioral encapsulation (no blind setBalance!)
    public synchronized void withdraw(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0)
            throw new IllegalArgumentException("Invalid withdrawal");
        if (balance.compareTo(amount) < 0)
            throw new IllegalStateException("Insufficient funds");
        balance = balance.subtract(amount);
        auditLog.add("WITHDRAW:" + amount);
    }

    // Defensive unmodifiable view preserves encapsulation
    public List<String> getAuditLog() {
        return Collections.unmodifiableList(auditLog);
    }

    public BigDecimal getBalance() { return balance; }
}`,
              explanation:
                "Removing `setBalance()` and wrapping `auditLog` with `Collections.unmodifiableList(...)` guarantees no external caller can forge balances or delete audit entries."
            },
            tradeoffs:
              "Excessive defensive copying on huge lists adds allocation cost (`List.copyOf`); prefer immutable `List.of` snapshots or read-only views depending on mutation frequency.",
            usedInProduction:
              "Domain entities in Spring/Hibernate often avoid public setters on status/balance fields, exposing intention-revealing methods (`order.cancel()`, `payment.capture()`) instead.",
            importantTakeaways: [
              "Data Hiding = hiding fields (`private`); Encapsulation = packaging state + invariant-enforcing behavior.",
              "Returning a mutable `List` or `Date` directly from a getter violates encapsulation—use `List.copyOf()` or `Collections.unmodifiableList()`."
            ],
            followUpQuestions: [
              {
                "question": "Why is `java.util.Date` considered an encapsulation failure?",
                "answer": "`Date` is mutable (`setTime()`), so any class holding `private Date createdAt` leaks internal mutability unless callers defensively copy `new Date(createdAt.getTime())` in both constructors and getters."
              },
              {
                "question": "How does `Collections.unmodifiableList()` differ from `List.copyOf()`?",
                "answer": "`unmodifiableList(src)` only wraps `src`—mutating `src` afterward STILL mutates the view! `List.copyOf(src)` creates an independent shallow immutable copy."
              }
            ],
            relatedTopics: [
              { title: "Encapsulation vs Abstraction Comparison", id: "java-oop-5" },
              { title: "Shallow Copy vs Deep Copy vs Defensive Copy", id: "jc-str-3" }
            ]
          }
        },
        {
          id: "java-oop-5",
          question: "Compare Encapsulation vs Abstraction with concrete interview examples.",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "Abstraction focuses on **what** an object does at the design/interface level by hiding unnecessary implementation complexity, whereas Encapsulation focuses on **how** an object protects and wraps its internal data and code at the implementation level.",
            whyItExists:
              "Interviewers frequently pair this question because candidates confuse hiding internal data (`private`) with hiding implementation complexity (`interface` / `abstract class`).",
            whatItIs:
              "Complementary OOP mechanisms operating at different layers: Abstraction is outward-facing contract design; Encapsulation is inward-facing state protection.",
            mentalModel:
              "Driving a car uses Abstraction (steering wheel + brake pedal hide engine combustion math). Encapsulation is the sealed hood bolted over the pistons and oil lines so passengers cannot poke moving parts mid-drive.",
            comparisonTable: {
              title: "Encapsulation vs Abstraction",
              headers: ["Aspect", "Encapsulation", "Abstraction"],
              rows: [
                ["Core Goal", "Protect internal state & enforce invariants", "Hide complexity & expose essential contract"],
                ["Primary Mechanism", "`private`/`protected` fields + validated methods", "`interface`, `abstract class`, facade APIs"],
                ["Level of Focus", "Implementation / internal representation", "Architecture / caller contract"],
                ["Example", "Making `pinHash` `private` inside `UserAccount`", "`PaymentGateway.charge()` hiding Stripe vs Razorpay SDKs"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Abstraction: caller only sees what NotificationSender can do
public interface NotificationSender {
    void send(String recipient, String message);
}

// Encapsulation: implementation hides SMTP credentials and connection pool internally
public final class SmtpNotificationSender implements NotificationSender {
    private final String smtpHost;   // Hidden internal state
    private final String apiKey;     // Never exposed via getter

    public SmtpNotificationSender(String smtpHost, String apiKey) {
        this.smtpHost = Objects.requireNonNull(smtpHost);
        this.apiKey = Objects.requireNonNull(apiKey);
    }

    @Override
    public void send(String recipient, String message) {
        connectAndTransmit(recipient, message); // Details concealed
    }

    private void connectAndTransmit(String to, String msg) { /* SMTP handshake */ }
}`,
              explanation:
                "Callers depend on the abstract `NotificationSender` interface, while `SmtpNotificationSender` encapsulates credentials and socket setup behind `private` members."
            },
            tradeoffs:
              "Over-abstracting a single implementation wastes boilerplate (`FooService` + `FooServiceImpl` with 1 impl forever), whereas skipping encapsulation immediately leaks mutable invariants.",
            usedInProduction:
              "Spring JDBC (`JdbcTemplate`) is an Abstraction over connection acquisition/statement cleanup, while `HikariDataSource` encapsulates concurrent connection pool queues internally.",
            importantTakeaways: [
              "Abstraction answers *'What service does this expose?'* (Interfaces/Abstract classes).",
              "Encapsulation answers *'How do we shield data from misuse?'* (`private` + validated behavior)."
            ],
            followUpQuestions: [
              {
                "question": "Can you have Encapsulation without Abstraction, or vice versa?",
                "answer": "Yes in small doses: an interface (`PaymentGateway`) provides Abstraction even if its DTO exposes public fields, while wrapping mutable fields privately achieves Encapsulation—great systems apply both together."
              },
              {
                "question": "How does Java's Package-Private default access aid Modularity?",
                "answer": "Package-private classes hide internal helper implementations cleanly inside a package while exposing only a small `public` facade interface across module boundaries."
              }
            ],
            relatedTopics: [
              { title: "What is Encapsulation vs Data Hiding?", id: "java-oop-4" },
              { title: "Abstract Class vs Interface", id: "jc-core-2" }
            ]
          }
        },
        {
          id: "java-oop-6",
          question: "How do you design a real-world fully encapsulated Immutable Domain Class in Java?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "Make the class `final` (prevents subclass mutability), mark all fields `private final`, omit setters, deep-copy any mutable constructor inputs, and return defensive copies (or unmodifiable views) from getters. For pure data carriers in Java 17+, `record` handles `final`, `equals`, `hashCode`, and `toString` automatically—though mutable components still need compact-constructor copying.",
            whyItExists:
              "Thread-safe caching, HashMap keys, and financial events rely on strict immutability. Missing even one defensive copy on a `List` or `Date` breaks thread safety.",
            whatItIs:
              "The 5-rule contract required to guarantee deep immutability in Java.",
            mentalModel:
              "An immutable object is like a stamped notarized contract cast in glass: nobody can alter it after creation; any amendment produces a brand-new contract version.",
            codeDemo: {
              language: "java",
              code: `import java.time.Instant;
import java.util.*;

public final class ImmutableOrder {
    private final String orderId;
    private final Instant createdAt;       // Instant is already immutable
    private final List<String> itemIds;    // Mutable input type!

    public ImmutableOrder(String orderId, Instant createdAt, List<String> itemIds) {
        this.orderId = Objects.requireNonNull(orderId);
        this.createdAt = Objects.requireNonNull(createdAt);
        // Defensive immutable copy breaks reference to caller's mutable ArrayList
        this.itemIds = List.copyOf(Objects.requireNonNull(itemIds));
    }

    public String getOrderId() { return orderId; }
    public Instant getCreatedAt() { return createdAt; }
    public List<String> getItemIds() { return itemIds; } // Already unmodifiable via List.copyOf

    public ImmutableOrder withAddedItem(String itemId) {
        List<String> next = new ArrayList<>(this.itemIds);
        next.add(itemId);
        return new ImmutableOrder(orderId, createdAt, next);
    }
}`,
              explanation:
                "`List.copyOf()` creates an unmodifiable structural copy in the constructor so modifying the caller's list afterward cannot mutate `ImmutableOrder`."
            },
            tradeoffs:
              "Immutable objects eliminate data races and defensive locking completely, at the cost of allocating new objects on updates (`withAddedItem`).",
            usedInProduction:
              "`java.lang.String`, `java.time.LocalDate`, `BigDecimal`, and domain events pushed to Kafka topics use strict immutability.",
            importantTakeaways: [
              "`private final List<String> list` only locks the *reference*, NOT the list elements—you MUST copy via `List.copyOf(...)`.",
              "Prefer `java.time.Instant`/`LocalDateTime` (immutable) over legacy mutable `java.util.Date`."
            ],
            followUpQuestions: [
              {
                "question": "Why must immutable classes be declared `final` (or keep all constructors `private`)?",
                "answer": "Otherwise a subclass could extend the class, add mutable fields, and override getters to return inconsistent values while masquerading as an immutable supertype."
              },
              {
                "question": "Are Java `record`s deeply immutable automatically?",
                "answer": "No—records are **shallowly immutable**. A `record Team(List<String> members)` still allows `team.members().add(...)` unless you copy via `members = List.copyOf(members)` in a compact constructor."
              }
            ],
            relatedTopics: [
              { title: "How does String immutability work?", id: "jc-str-1" },
              { title: "Java 17 Records Internals", id: "java-17-rec-1" }
            ]
          }
        }
      ]
    }
  ]
};

export const oopsInheritanceCategory: Category = {
  id: "oops-inheritance",
  title: "Inheritance & Object Relationships",
  icon: "🧬",
  subTopics: [
    {
      id: "oops-inheritance-types-diamond",
      title: "Types of Inheritance, Multiple Inheritance & IS-A vs HAS-A",
      questions: [
        {
          id: "java-oop-7",
          question: "Explain all types of Inheritance in Java, why Java disallows multiple class inheritance, and how the Diamond Problem is solved.",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "Java supports Single (`B extends A`), Multilevel (`C extends B extends A`), Hierarchical (`B, C extends A`), and Multiple/Hybrid inheritance *for type/behavior via interfaces only*. Java prohibits `class C extends A, B` to avoid the **Diamond Problem**—ambiguity over which parent's conflicting method implementation and duplicated state fields to inherit.",
            whyItExists:
              "Multiple implementation inheritance creates C++-style state duplication and fragile constructor resolution. Java kept single class inheritance for a deterministic single-parent memory layout while allowing multiple interfaces (and explicitly forcing conflict resolution on colliding `default` methods since Java 8).",
            whatItIs:
              "Inheritance taxonomy across Java classes vs interfaces, and the exact compiler rule (`InterfaceName.super.method()`) resolving default-method diamonds.",
            mentalModel:
              "Imagine inheriting two conflicting family wills (`Grandparent -> ParentA & ParentB -> Child`): if both rewrite the same house rule differently, the child must explicitly sign which clause wins.",
            flowDiagram: {
              title: "The Diamond Problem: Classes (Blocked) vs Java 8+ Interfaces (Resolved)",
              subtitle: "How Java prevents ambiguous state and enforces explicit default-method disambiguation",
              steps: [
                { step: 1, title: "Base Contract `Logger`", desc: "Declares default void log()", icon: "📄" },
                { step: 2, title: "`ConsoleLogger` & `FileLogger`", desc: "Both override `default void log()` with distinct implementations", icon: "🔀" }
              ],
              branches: {
                condition: "Class `AuditLogger` implements both interfaces",
                options: [
                  {
                    label: "No Override in AuditLogger",
                    color: "red",
                    steps: [{ step: "FAIL", title: "Compile-Time Error!", desc: "unrelated defaults for log() from ConsoleLogger and FileLogger", icon: "🛑" }]
                  },
                  {
                    label: "Explicit Disambiguation",
                    color: "green",
                    steps: [{ step: "OK", title: "`ConsoleLogger.super.log()`", desc: "Developer explicitly chooses target super-interface implementation", icon: "✅" }]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: `interface ConsoleLogger {
    default void log(String msg) { System.out.println("CONSOLE: " + msg); }
}

interface FileLogger {
    default void log(String msg) { System.out.println("FILE: " + msg); }
}

// Multiple interface inheritance with explicit diamond resolution
public class AuditLogger implements ConsoleLogger, FileLogger {
    @Override
    public void log(String msg) {
        ConsoleLogger.super.log(msg);
        FileLogger.super.log(msg);
    }
}`,
              explanation:
                "If a class inherits two colliding `default` methods, Java refuses to guess and forces an `@Override` that optionally delegates via `InterfaceName.super.method()`."
            },
            tradeoffs:
              "Note the 'class wins' rule: if a superclass concrete method and an interface `default` method share the same signature, the superclass method ALWAYS takes precedence automatically without a compile error.",
            usedInProduction:
              "Mixins in enterprise libraries (like `Auditable`, `Serializable`, `Comparable`) let domain entities acquire multiple behavioral roles while keeping a single JPA/class parent.",
            importantTakeaways: [
              "Every Java class implicitly inherits `java.lang.Object` unless it extends another class.",
              "Java supports Multiple & Hybrid inheritance **through interfaces**, never through multiple `extends` classes.",
              "Three resolution rules for interface defaults: (1) Class method beats interface default; (2) More specific sub-interface beats super-interface; (3) Equal siblings require explicit `X.super.m()`."
            ],
            followUpQuestions: [
              {
                "question": "What happens if an Interface declares a `default` method with the exact same signature as a Superclass concrete method?",
                "answer": "By Java's **'Class Wins' rule**, the concrete superclass method ALWAYS takes priority automatically with zero compile ambiguity."
              },
              {
                "question": "Can an Interface inherit from multiple Interfaces?",
                "answer": "Yes (`interface SmartDevice extends WifiEnabled, BluetoothEnabled`), and if both parent interfaces define colliding `default` methods, `SmartDevice` must override and disambiguate."
              }
            ],
            relatedTopics: [
              { title: "IS-A vs HAS-A & Composition vs Inheritance", id: "java-oop-8" },
              { title: "Java 8 Default & Static Interface Methods", id: "java-oop-18" }
            ]
          }
        },
        {
          id: "java-oop-8",
          question: "Compare IS-A (Inheritance) vs HAS-A (Composition/Aggregation) and explain when Inheritance becomes an anti-pattern.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "**IS-A (`extends`)** models rigid subtype specialization (e.g., `SavingsAccount extends BankAccount`), whereas **HAS-A (Composition/Aggregation)** delegates work to a held dependency field (e.g., `OrderService` HAS-A `PaymentGateway`). Inheritance becomes an anti-pattern when used purely for code reuse across unrelated types—causing the Fragile Base Class problem and Liskov Substitution violations.",
            whyItExists:
              "The classic JDK mistake `java.util.Properties extends Hashtable<Object,Object>` exposed `put(Object, Object)` on a String-only property map—proving why inheriting for implementation reuse breaks contracts.",
            whatItIs:
              "Architectural criteria (`LSP`, coupling, runtime swapping, testing) determining whether `extends` or field delegation is appropriate.",
            mentalModel:
              "A `Car` **HAS-A** `Engine` (you can swap a PetrolEngine for an ElectricEngine without mutating Car's identity). A `TeslaModel3` **IS-A** `Car`.",
            comparisonTable: {
              title: "IS-A (Inheritance) vs HAS-A (Composition)",
              headers: ["Criteria", "IS-A (`extends`)", "HAS-A (Field Delegation)"],
              rows: [
                ["Binding Time", "Compile-time static hierarchy", "Runtime flexible (via Dependency Injection)"],
                ["Encapsulation", "Exposes parent's `protected` internals", "Interacts strictly via public interface"],
                ["Coupling", "Tight (Parent refactor breaks children)", "Loose (Swap implementation anytime)"],
                ["Testing", "Hard to mock parent behavior", "Trivial to inject mock/stub collaborator"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// BAD IS-A: Stack extending Vector exposes removeElementAt(0) breaking LIFO!
// GOOD HAS-A: Wrapper exposes ONLY valid Stack operations via delegation
public class SafeStack<T> {
    private final Deque<T> backingStore = new ArrayDeque<>();

    public void push(T item) { backingStore.push(item); }
    public T pop() { return backingStore.pop(); }
    public T peek() { return backingStore.peek(); }
    public boolean isEmpty() { return backingStore.isEmpty(); }
}`,
              explanation:
                "Composing `ArrayDeque` privately hides arbitrary index removal methods (`remove(int)`), preserving strict LIFO guarantees."
            },
            tradeoffs:
              "Composition requires a few thin delegation lines, whereas Inheritance removes boilerplate—use Inheritance ONLY when a true semantic `IS-A` relation holds AND Liskov Substitution (`B` behaves everywhere `A` is expected) is 100% preserved.",
            usedInProduction:
              "Modern Spring Boot (`RestClient`, `SecurityFilterChain`) and Java 17 `sealed` hierarchies restrict inheritance strictly to closed domain variants.",
            importantTakeaways: [
              "Classic interview red flag example from JDK: `Stack extends Vector` and `Properties extends Hashtable`.",
              "Always ask: *Does subclass B honor EVERY precondition/postcondition of A?* If not, replace `extends` with `HAS-A`."
            ],
            followUpQuestions: [
              {
                "question": "Give a classic Liskov Substitution violation example using Inheritance.",
                "answer": "`Square extends Rectangle`: overriding `setWidth()` to also mutate `height` breaks caller code assuming `rect.setWidth(5); rect.setHeight(4); assert area == 20`!"
              },
              {
                "question": "How does `sealed` inheritance in Java 17 fix fragile open inheritance?",
                "answer": "`sealed abstract class Payment permits CardPayment, UpiPayment` restricts subclasses strictly to an explicit closed set controlled by the API author."
              }
            ],
            relatedTopics: [
              { title: "What are the 4 pillars of OOP? Composition vs Inheritance", id: "jc-core-1" },
              { title: "Liskov Substitution Principle (LSP)", id: "jc-pat-6" }
            ]
          }
        }
      ]
    },
    {
      id: "oops-inheritance-execution",
      title: "Constructor Chaining, Initialization Order & Access Rules",
      questions: [
        {
          id: "java-oop-9",
          question: "Trace the exact Constructor and Block Execution Order in Java Inheritance (including Static & Instance Initializers).",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "When loading & instantiating `Child extends Parent`, Java runs blocks strictly top-down for class loading and constructor chaining: **1. Parent `static` -> 2. Child `static` (only once at class load) -> 3. Parent instance `{}` + field init -> 4. Parent constructor -> 5. Child instance `{}` + field init -> 6. Child constructor**.",
            whyItExists:
              "Output-prediction rounds love mixing `static {}`, `{}` (instance initializer), `super()`, and overridden methods inside constructors (which subtly reads uninitialized child fields!).",
            whatItIs:
              "The JVM initialization guarantee defined by JLS §12.5 (`super()` invocation always executes before subclass instance fields).",
            mentalModel:
              "You lay the building's ground foundation once (`static`), then for every floor built (`new Child()`), concrete is poured bottom-up: Ground floor walls (`Parent {}` + constructor), then Upper floor walls (`Child {}` + constructor).",
            codeDemo: {
              language: "java",
              code: `class Parent {
    static { System.out.print("1.P-static "); }
    { System.out.print("3.P-init "); }
    Parent() { System.out.print("4.P-ctor "); }
}

class Child extends Parent {
    static { System.out.print("2.C-static "); }
    { System.out.print("5.C-init "); }
    Child() {
        super(); // compiler injects automatically if omitted
        System.out.print("6.C-ctor ");
    }
    public static void main(String[] args) {
        new Child(); // Output: 1.P-static 2.C-static 3.P-init 4.P-ctor 5.C-init 6.C-ctor
        System.out.print("| ");
        new Child(); // Static blocks do NOT re-run! Output: 3.P-init 4.P-ctor 5.C-init 6.C-ctor
    }
}`,
              explanation:
                "Bonus Trap: if `Parent()` calls an overridden method `draw()`, `Child.draw()` executes BEFORE `Child`'s instance fields are initialized—meaning `childField` prints `0` or `null`!"
            },
            tradeoffs:
              "Instance initializer blocks `{}` run across all overloaded constructors automatically, but abusing them makes control flow obscure—prefer constructor chaining (`this(...)`) into one canonical constructor.",
            usedInProduction:
              "Never call an overridable non-final method inside a constructor (SonarQube rule S1699 / Effective Java Item 19); mark helper methods called in constructors `private` or `final`.",
            importantTakeaways: [
              "`static` blocks execute once per ClassLoader in top-to-bottom Parent -> Child order.",
              "`super(...)` or `this(...)` MUST be the very first statement in a constructor; both cannot appear together.",
              "Java 22+ preview / Java 25 (JEP 447/482/513) introduces flexible constructor bodies allowing validation statements before `super(...)`."
            ],
            followUpQuestions: [
              {
                "question": "Why does `super(...)` have to be the first statement in classic Java constructors?",
                "answer": "To guarantee parent invariants and fields are completely initialized before child constructors or fields read inherited state (being cautiously relaxed in Java 25 flexible constructor bodies for validation before `super()`)."
              },
              {
                "question": "What happens if a parent class only defines a parameterized constructor `Parent(int x)`?",
                "answer": "The compiler does NOT generate a no-arg constructor, so every `Child` constructor MUST explicitly call `super(x)` or fail to compile."
              }
            ],
            relatedTopics: [
              { title: "Constructors, Overloading & Chaining", id: "java-fund-7" },
              { title: "this, super, static & final Keywords", id: "java-fund-8" }
            ]
          }
        },
        {
          id: "java-oop-10",
          question: "How do Access Modifiers, Method Hiding (`static`), and Field Hiding behave under Inheritance?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "When overriding an instance method, a subclass can **widen** visibility (`protected -> public`) but NEVER narrow it (`public -> protected` causes a compile error). `private` methods are invisible to subclasses (redeclaring creates a separate method). `static` methods and fields are **hidden, NOT overridden**—so calls resolve using the **reference type at compile time**, not the runtime object.",
            whyItExists:
              "Catching the difference between dynamic instance dispatch and static/field compile-time binding is a staple tricky Java coding round question.",
            whatItIs:
              "JLS binding and visibility rules differentiating overriding (instance methods) from hiding (`static` methods & variables).",
            mentalModel:
              "Instance methods ask the actual *runtime object* ('Who are you in memory?'). Fields and `static` methods ask the *reference variable label* ('What type does the compiler see here?').",
            codeDemo: {
              language: "java",
              code: `class Base {
    String label = "BaseField";
    static void info() { System.out.println("Base.static"); }
    protected void greet() { System.out.println("Base.instance"); }
}

class Derived extends Base {
    String label = "DerivedField"; // Hides field, does NOT override
    static void info() { System.out.println("Derived.static"); } // Hides static
    @Override
    public void greet() { System.out.println("Derived.instance"); } // Widened protected -> public OK
}

public class BindingTrap {
    public static void main(String[] args) {
        Base ref = new Derived();
        System.out.println(ref.label); // BaseField (Reference type!)
        ref.info();                    // Base.static (Reference type!)
        ref.greet();                   // Derived.instance (Runtime object!)
    }
}`,
              explanation:
                "Even though `ref` holds a `Derived` object on the Heap, `ref.label` and `ref.info()` bind statically to `Base` at compile time."
            },
            tradeoffs:
              "Always invoke `static` methods using the class name (`Derived.info()`) instead of an object reference—IDEs flag `ref.info()` as confusing bad style.",
            usedInProduction:
              "Maintaining Liskov Substitution requires allowing subclasses to keep or broaden access (`protected -> public`) so callers holding a `Base` reference can never unexpectedly lose permission to invoke a method.",
            importantTakeaways: [
              "Fields and `static` methods NEVER participate in runtime polymorphism.",
              "Overriding rules: same/wider access modifier, same/covariant return type, same/narrower checked exceptions."
            ],
            followUpQuestions: [
              {
                "question": "What happens if you declare a `static` method in Child with the same signature as an instance method in Parent?",
                "answer": "Compile error! Java forbids overriding an instance method with a `static` method, and forbids overriding a `static` method with an instance method."
              },
              {
                "question": "Can you reduce visibility when overriding a `protected` method to package-private?",
                "answer": "No—Java enforces same or broader visibility (`protected -> protected` or `public`), preserving substitutability."
              }
            ],
            relatedTopics: [
              { title: "Runtime Polymorphism & Dynamic Method Dispatch", id: "java-oop-13" },
              { title: "Access Modifiers & Packages", id: "java-fund-9" }
            ]
          }
        }
      ]
    }
  ]
};

export const oopsPolymorphismCategory: Category = {
  id: "oops-polymorphism",
  title: "Polymorphism & Binding Internals",
  icon: "🎭",
  subTopics: [
    {
      id: "oops-compile-time-poly",
      title: "Compile-Time Polymorphism & Method Overloading Rules",
      questions: [
        {
          id: "java-oop-11",
          question: "Explain Compile-Time Polymorphism, Method Overloading rules, and the exact Overload Resolution order (Widening vs Boxing vs Varargs).",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Compile-Time Polymorphism (Method Overloading / Static Binding) lets a class declare multiple methods with the same name but **different parameter lists** (number, type, or order of parameters)—the return type alone CANNOT distinguish overloads. `javac` resolves the target method strictly at compile time in 3 phases: **1. Exact Match / Widening (`int -> long`) -> 2. Autoboxing (`int -> Integer`) -> 3. Varargs (`int...`)**.",
            whyItExists:
              "Interviewers test subtle ambiguity bugs like calling `print(null)` when both `print(String)` and `print(Integer)` exist, or why `int` cannot widen-then-box directly to `Long`.",
            whatItIs:
              "JLS §15.12.2 3-phase overload resolution order governing backward compatibility with pre-Java 5 code.",
            mentalModel:
              "`javac` prefers the cheapest CPU path first: widening a 32-bit `int` to 64-bit `long` costs zero heap allocation (Phase 1), allocating a boxed `Integer` costs heap memory (Phase 2), and allocating a varargs array `new int[]{...}` is last resort (Phase 3).",
            flowDiagram: {
              title: "javac Method Overload Resolution Order",
              subtitle: "Step-by-step compiler matching sequence when invoking `foo(arg)`",
              steps: [
                { step: 1, title: "Phase 1: Exact Match or Primitive Widening", desc: "e.g., byte -> short -> int -> long -> float -> double (NO boxing)", icon: "1️⃣", highlight: true },
                { step: 2, title: "Phase 2: Autoboxing / Unboxing + Upcasting", desc: "e.g., int -> Integer -> Number -> Object (NEVER widen + box like int -> Long)", icon: "2️⃣" },
                { step: 3, title: "Phase 3: Varargs Matching", desc: "e.g., T... or primitive... array wrapping", icon: "3️⃣" },
                { step: 4, title: "Ambiguity Check", desc: "Multiple most-specific sibling candidates (e.g., `foo(null)` with String & Integer) -> Compile Error!", icon: "🛑" }
              ]
            },
            codeDemo: {
              language: "java",
              code: `public class OverloadTraps {
    static void show(long x)    { System.out.println("1. widening long"); }
    static void show(Integer x) { System.out.println("2. boxing Integer"); }
    static void show(int... x)  { System.out.println("3. varargs int..."); }

    static void ambig(String s)  { System.out.println("String"); }
    static void ambig(Object o)  { System.out.println("Object"); }
    // If we added static void ambig(Integer i), calling ambig(null) fails to compile!

    public static void main(String[] args) {
        show(10);      // Prints "1. widening long" (Widening beats Boxing!)
        ambig(null);   // Prints "String" (Most specific type wins: String < Object)
    }
}`,
              explanation:
                "Widening (`int -> long`) ALWAYS beats Autoboxing (`int -> Integer`). For `ambig(null)`, `String` is more specific than `Object`, so `String` wins—but `String` vs `Integer` are unrelated siblings, causing an ambiguous method call compile error."
            },
            tradeoffs:
              "Overloading improves ergonomics (`Arrays.sort` for primitives/objects), but overloading with related interfaces (`process(Executor)` and `process(Consumer)`) breaks lambda call sites with ambiguity errors.",
            usedInProduction:
              "Standard library APIs like `StringBuilder.append(...)` and `Collections.binarySearch(...)` use overloading for ergonomics, while SLF4J provides separate 1-arg, 2-arg, and varargs `log.info(...)` overloads to avoid array allocation on hot logging paths.",
            importantTakeaways: [
              "Return type alone is NOT part of the method signature and cannot overload a method.",
              "Java will NEVER implicitly perform Widening + Autoboxing in one step (`int` cannot pass to `Long`).",
              "`int` -> `long` -> `Integer` -> `Number` -> `Object` -> `int...` is the exact resolution ladder."
            ],
            followUpQuestions: [
              {
                "question": "What happens when calling `foo(1, 2)` if both `foo(int, long)` and `foo(long, int)` exist?",
                "answer": "Compile-time error: ambiguous method call—neither overload is strictly more specific than the other across both parameter positions."
              },
              {
                "question": "Can you overload a method by only changing generic type parameters like `void m(List<String>)` and `void m(List<Integer>)`?",
                "answer": "No! After Type Erasure, both erase to identical signature `m(List)`, causing a duplicate erasure compile error."
              }
            ],
            relatedTopics: [
              { title: "Can main(), static, private & constructors be overloaded?", id: "java-oop-12" },
              { title: "Compile-Time vs Runtime Polymorphism", id: "java-oop-16" }
            ]
          }
        },
        {
          id: "java-oop-12",
          question: "Can we overload `main()`, `private`, `static`, `final` methods, and Constructors in Java?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Follow-Up",
          answer: {
            quickAnswer:
              "**Yes—ALL of them can be overloaded!** Overloading happens within the same class (or subclass adding new parameter signatures) and is resolved at compile time, so `private`, `static`, `final`, `main()`, and constructors are all legally overloadable. However, JVM only invokes `public static void main(String[] args)` as the program entry point.",
            whyItExists:
              "Candidates confuse **overloading** (same name, different params -> allowed on everything) with **overriding** (runtime dispatch -> impossible on `private`/`static`/`final`/constructors).",
            whatItIs:
              "A clear boundary rule separating compile-time signature selection from runtime inheritance dispatch.",
            mentalModel:
              "Overloading is just naming two tools on your belt differently by size (`hammer(Small)` and `hammer(Large)`). Even a sealed `final` toolbelt can hold multiple hammer sizes.",
            codeDemo: {
              language: "java",
              code: `public class OverloadEverything {
    // 1. Overloaded Constructors
    public OverloadEverything() { this("default"); }
    public OverloadEverything(String mode) { System.out.println("Ctor: " + mode); }

    // 2. Overloaded final / private / static methods
    private final void log(int code) { System.out.println("int: " + code); }
    private final void log(String msg) { System.out.println("str: " + msg); }

    // 3. Overloaded main()
    public static void main(String[] args) {
        new OverloadEverything().log(200);
        main(42);
    }
    public static void main(int customArg) {
        System.out.println("Overloaded main: " + customArg);
    }
}`,
              explanation:
                "All overloads compile and execute cleanly; JVM starts strictly at `main(String[])` unless your code calls `main(42)` explicitly."
            },
            tradeoffs:
              "Overloading across inheritance boundaries (`Parent.foo(Object)` and `Child.foo(String)`) is legal overloading—NOT overriding—so keep `@Override` on intended overrides to catch parameter mismatches.",
            usedInProduction:
              "Constructor overloading is widely used for default configuration fallbacks (`new RestTemplate()` vs `new RestTemplate(factory)`), though Builder pattern scales better past 3–4 optional fields.",
            importantTakeaways: [
              "Overloading works on `main`, `private`, `static`, `final`, and constructors.",
              "Adding `@Override` guarantees compiler verification whenever you actually intend overriding instead of accidental overloading."
            ],
            followUpQuestions: [
              {
                "question": "What happens if `private static void main(String[] args)` is defined instead of `public`?",
                "answer": "The code compiles cleanly, but running `java ClassName` fails at runtime with an error stating `main` method must be `public`."
              },
              {
                "question": "When should constructor overloading transition to the Builder Pattern?",
                "answer": "Once a class has 4+ optional parameters or multiple parameters of the same type (`String name, String email, String city`)—preventing telescoping constructors and swapped-argument bugs."
              }
            ],
            relatedTopics: [
              { title: "Why private, static, final & constructors cannot be overridden", id: "java-oop-15" },
              { title: "Overload Resolution Rules", id: "java-oop-11" }
            ]
          }
        }
      ]
    },
    {
      id: "oops-runtime-poly",
      title: "Runtime Polymorphism, Dynamic Dispatch & Overriding Rules",
      questions: [
        {
          id: "java-oop-13",
          question: "How does Runtime Polymorphism and Dynamic Method Dispatch work inside the JVM (vtable / invokevirtual)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "Runtime Polymorphism allows a parent/interface reference (`PaymentProcessor p = new StripeProcessor()`) to invoke an overridden method whose exact implementation is chosen at **runtime** based on the actual object on the Heap—NOT the reference variable type. Internally, `javac` emits `invokevirtual` (or `invokeinterface`), and the JVM resolves the implementation via the object's class **virtual method table (vtable)**.",
            whyItExists:
              "Interviewers push beyond the surface phrase 'Parent ref = new Child()' to check whether you know *what* bytecode instruction runs (`invokevirtual` vs `invokestatic`) and how JIT optimizes monomorphic dispatch.",
            whatItIs:
              "JVM late-binding mechanism inspecting the Klass pointer inside the Heap Object Header at execution time.",
            mentalModel:
              "Every Heap object wears an invisible ID badge (`Klass Pointer`) naming its real class. Calling `p.pay()` via `invokevirtual` looks at the badge, flips to `pay()` in that class's vtable directory, and jumps there directly.",
            internalWorking:
              "Each loaded class keeps a `vtable` (array of method pointers). When `StripeProcessor` overrides `pay()`, its vtable replaces `PaymentProcessor::pay` slot #3 with `StripeProcessor::pay`. In HotSpot JIT (C2), if 99% of calls at a site hit one class (monomorphic/bimorphic inline cache), JIT emits a fast pointer guard and even **inlines** the method for zero virtual-call overhead!",
            flowDiagram: {
              title: "Dynamic Method Dispatch Inside HotSpot JVM",
              subtitle: "Tracing `PaymentProcessor p = new StripeProcessor(); p.pay();`",
              steps: [
                { step: 1, title: "Compile Time (`javac`)", desc: "Verifies `pay()` exists on declared type `PaymentProcessor`; emits `invokevirtual` bytecode", icon: "🔨" },
                { step: 2, title: "Runtime Stack -> Heap Dereference", desc: "Follows reference `p` to Heap Object and reads Object Header Klass Pointer", icon: "🏷️" },
                { step: 3, title: "vtable Lookup (`StripeProcessor`)", desc: "Reads fixed slot offset for `pay()` inside `StripeProcessor` vtable", icon: "📋", highlight: true },
                { step: 4, title: "Target Method Executes (or C2 Inlined)", desc: "`StripeProcessor.pay()` runs; C2 JIT inlines monomorphic hot calls", icon: "⚡" }
              ]
            },
            codeDemo: {
              language: "java",
              code: `abstract class TaxCalculator {
    abstract double tax(double amount);
}
class UsTaxCalculator extends TaxCalculator {
    @Override double tax(double amount) { return amount * 0.08; }
}
class EuTaxCalculator extends TaxCalculator {
    @Override double tax(double amount) { return amount * 0.20; }
}

public class Checkout {
    public static double finalPrice(TaxCalculator calc, double amount) {
        // Compile time only sees TaxCalculator; JVM dispatches via actual Heap object vtable!
        return amount + calc.tax(amount);
    }
    public static void main(String[] args) {
        System.out.println(finalPrice(new UsTaxCalculator(), 100)); // 108.0
        System.out.println(finalPrice(new EuTaxCalculator(), 100)); // 120.0
    }
}`,
              explanation:
                "`finalPrice` needs zero changes when `UkTaxCalculator` is added tomorrow—because `calc.tax(amount)` dynamically binds at runtime."
            },
            tradeoffs:
              "Virtual dispatch prevents accidental static coupling, while megamorphic call sites (3+ distinct implementations hit equally in a tight loop) defeat C2 inline caching and cost an indirect jump.",
            usedInProduction:
              "Spring's entire dependency injection (`Service` -> `ServiceImpl`) and JDK `List.add()` (`ArrayList` vs `LinkedList`) rely on `invokeinterface` / `invokevirtual` dynamic dispatch.",
            importantTakeaways: [
              "Bytecode dispatch instructions: `invokestatic` (static), `invokespecial` (constructors/`private`/`super.`), `invokevirtual` (classes), `invokeinterface` (interfaces).",
              "Runtime polymorphism applies strictly to **instance methods**—never to fields or static methods."
            ],
            followUpQuestions: [
              {
                "question": "How is `invokeinterface` different from `invokevirtual` inside JVM bytecode?",
                "answer": "`invokevirtual` jumps straight via a fixed vtable offset in linear class inheritance, whereas classes implement arbitrary interfaces at varying offsets requiring an interface table (`itable`) search + JIT inline cache."
              },
              {
                "question": "Does declaring a method `final` improve runtime dispatch speed?",
                "answer": "Modern C2 JIT automatically devirtualizes and inlines non-overridden hot methods anyway via Class Hierarchy Analysis (`CHA`), though `final` still communicates design immutability cleanly."
              }
            ],
            relatedTopics: [
              { title: "Method Overriding Rules & Covariant Return Types", id: "java-oop-14" },
              { title: "Field & Static Method Hiding Trap", id: "java-oop-10" }
            ]
          }
        },
        {
          id: "java-oop-14",
          question: "List all Rules of Method Overriding, Covariant Return Types, and Checked Exception compatibility.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "To override a parent method cleanly: (1) Method name and parameter list must match identically; (2) Return type must be identical OR a **covariant subtype** (e.g., parent returns `Number`, child returns `Integer`); (3) Access modifier must be **same or wider**; (4) Checked exceptions thrown must be **same, subtype, or fewer/none**—never broader checked exceptions (unchecked `RuntimeException` has no restriction).",
            whyItExists:
              "Every single rule enforces Liskov Substitution: a caller holding `Parent` expects an `Object`/`Number`, expects at most `IOException`, and expects at least `Parent`'s access level—so `Child` cannot break those promises.",
            whatItIs:
              "The complete compiler verification contract enforced whenever overriding or annotating `@Override`.",
            mentalModel:
              "Overriding is a service upgrade contract: you can accept **fewer** failure modes (narrower exceptions), deliver a **more specific** product (covariant return type), and be **more accessible** (`protected -> public`), never worse.",
            codeDemo: {
              language: "java",
              code: `import java.io.*;

class DocumentReader {
    protected Object read() throws IOException {
        return "RawObject";
    }
}

class JsonDocumentReader extends DocumentReader {
    @Override
    public String read() throws FileNotFoundException { // 1. Wider access (protected->public)
        return "{\"ok\":true}";                          // 2. Covariant return (Object->String)
    }                                                   // 3. Narrower exception (IOException->FileNotFoundException)
    // Note: throwing Exception instead of IOException -> COMPILE ERROR!
    // Throwing IllegalStateException (unchecked) -> ALLOWED!
}`,
              explanation:
                "All three upgrades (`public`, `String`, `FileNotFoundException`) are 100% legal because any caller handling `Object` and `IOException` handles `String` and `FileNotFoundException` safely."
            },
            tradeoffs:
              "Note: Covariant return types apply ONLY to reference types, NOT primitives—overriding `long get()` with `int get()` is a compile error.",
            usedInProduction:
              "Covariant returns shine in Fluent Builders and `clone()` implementations (returning `Order` directly instead of forcing callers to cast from `Object`).",
            importantTakeaways: [
              "Covariant return type works for reference types (`Parent -> Child`), NOT primitives (`double -> int`).",
              "Unchecked exceptions (`RuntimeException`, `Error`) can ALWAYS be added in an overridden method.",
              "Always place `@Override` so typos (`equals(MyClass)` instead of `equals(Object)`) fail fast at compile time."
            ],
            followUpQuestions: [
              {
                "question": "Does `@Override` change runtime bytecode behavior?",
                "answer": "No—`@Override` has `RetentionPolicy.SOURCE`; it instructs `javac` at compile time to verify you genuinely overrode a supertype method and catches silent signature typos."
              },
              {
                "question": "Why can an overriding method return a subclass (`String` instead of `Object`), yet NOT accept a superclass parameter (`Object` instead of `String`)?",
                "answer": "Because a parameter widening turns overriding into an **overload** in Java—keeping the original parent method un-overridden!"
              }
            ],
            relatedTopics: [
              { title: "Why private, static, final & constructors cannot be overridden", id: "java-oop-15" },
              { title: "Checked vs Unchecked Exception Overriding", id: "java-exc-6" }
            ]
          }
        },
        {
          id: "java-oop-15",
          question: "Why can `private`, `static`, `final` methods and Constructors NOT be overridden in Java?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "**`private`**: invisible outside the declaring class, so subclasses declare a brand-new unrelated method (`invokespecial`). **`static`**: belongs to the Class, not Heap instances (`invokestatic` binds at compile time -> Method Hiding). **`final`**: explicitly locked against behavioral change by design (`compile error`). **Constructors**: belong strictly to their own class name to initialize that class (`Parent()` != `Child()`), so they are invoked via `super()`, never inherited or overridden.",
            whyItExists:
              "Tests whether a candidate understands JVM bytecode dispatch (`invokespecial`/`invokestatic` vs `invokevirtual`) rather than merely memorizing 'no'.",
            whatItIs:
              "4 distinct language and JVM reasons why these constructs bypass dynamic vtable dispatch.",
            mentalModel:
              "`private` = family secret invisible to children; `static` = shared billboard tied to the class name; `final` = welded shut; Constructor = birth certificate unique to each class.",
            codeDemo: {
              language: "java",
              code: `class SecurityBase {
    private void auditInternal() { System.out.println("Base private"); }
    public final void verifyToken() { System.out.println("Immutable crypto check"); }
    public static void version() { System.out.println("v1"); }

    public void run() {
        auditInternal(); // Always binds statically (invokespecial) to SecurityBase!
    }
}

class CustomSecurity extends SecurityBase {
    // NOT an override! Putting @Override here fails to compile!
    private void auditInternal() { System.out.println("Child private"); }
    // public void verifyToken() {} -> COMPILE ERROR: cannot override final method
    public static void version() { System.out.println("v2 (hides v1)"); }
}

// new CustomSecurity().run() prints "Base private", NOT "Child private"!`,
              explanation:
                "Calling `new CustomSecurity().run()` still prints `'Base private'` because `SecurityBase` compiled `auditInternal()` with `invokespecial`."
            },
            tradeoffs:
              "Marking template skeleton methods `final` (Template Method Pattern) prevents subclasses from accidentally breaking security checks or transaction boundaries.",
            usedInProduction:
              "JDK `Object.getClass()`, `Object.wait()`, and `String` entire `final` class prevent untrusted subclasses from tampering with identity/security invariants.",
            importantTakeaways: [
              "Never put `@Override` on a `static` or `private` method—`javac` immediately rejects it.",
              "If a parent constructor executes a non-final method, subclass overrides CAN run prematurely before subclass initialization completes—avoid it!"
            ],
            followUpQuestions: [
              {
                "question": "Can an abstract method be marked `final` or `private` or `static`?",
                "answer": "No—an abstract method MUST be overridden to exist, directly contradicting `final` (no override), `private` (invisible to child), and `static` (class-bound)."
              },
              {
                "question": "Can a `final` class contain non-final methods?",
                "answer": "Yes—in fact every method in a `final` class is effectively non-overridable anyway since zero subclasses can exist."
              }
            ],
            relatedTopics: [
              { title: "Can we overload main/private/static/final?", id: "java-oop-12" },
              { title: "Dynamic Method Dispatch (vtable)", id: "java-oop-13" }
            ]
          }
        },
        {
          id: "java-oop-16",
          question: "Compare Compile-Time vs Runtime Polymorphism with a tricky mixed Overloading + Overriding interview puzzle.",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Compile-Time Polymorphism (Overloading) selects the **method signature** using the compile-time reference type, while Runtime Polymorphism (Overriding) selects the **concrete implementation** using the runtime Heap object. When mixed, `javac` locks the parameter signature using the reference type FIRST, and the JVM dispatches dynamically among overrides of THAT exact signature at runtime.",
            whyItExists:
              "Double-dispatch misunderstandings trip up even senior engineers when a subclass overloads instead of overriding (`process(Child)` vs `process(Parent)`).",
            whatItIs:
              "Two-step dispatch: Compile-time signature resolution followed by Runtime vtable lookup.",
            mentalModel:
              "`javac` writes the exact method name + parameter types on the envelope (`process(Parent)`). At runtime, the postal carrier checks who actually lives at the heap address and hands them that envelope—even if they have another mailbox named `process(Child)`.",
            comparisonTable: {
              title: "Compile-Time vs Runtime Polymorphism",
              headers: ["Dimension", "Compile-Time (Overloading)", "Runtime (Overriding)"],
              rows: [
                ["Binding Time", "Compile time (`javac`)", "Runtime (JVM vtable)"],
                ["Bytecode", "Fixed exact signature picked at compile time", "`invokevirtual` / `invokeinterface`"],
                ["Signature Rule", "Parameters MUST differ; return irrelevant", "Parameters MUST match identically; covariant return OK"],
                ["Inheritance Needed?", "No (same class or subclass)", "Yes (Parent/Interface + Subclass)"],
                ["`static`/`private`/`final`", "Supported", "NOT supported"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `class Animal {}
class Dog extends Animal {}

class Vet {
    void check(Animal a) { System.out.println("Vet.check(Animal)"); }
}

class SpecialistVet extends Vet {
    @Override
    void check(Animal a) { System.out.println("Specialist.check(Animal)"); } // Override!
    void check(Dog d)    { System.out.println("Specialist.check(Dog)"); }    // Overload!
}

public class MixedDispatch {
    public static void main(String[] args) {
        Vet vet = new SpecialistVet();
        Animal pet = new Dog();
        vet.check(pet); // Prints "Specialist.check(Animal)" — NOT check(Dog)!
    }
}`,
              explanation:
                "Because `vet` has declared type `Vet` and `pet` has declared type `Animal`, `javac` binds `Vet::check(Animal)`. At runtime, JVM checks `SpecialistVet`'s vtable entry for `check(Animal)`—so `Specialist.check(Animal)` runs, never the `Dog` overload!"
            },
            tradeoffs:
              "Java natively uses single dispatch (runtime type of receiver only). To dispatch dynamically on BOTH receiver AND argument type, use the **Visitor Design Pattern** (double dispatch).",
            usedInProduction:
              "Compiler AST walkers (`javax.lang.model`), JSON serializers, and rule engines use Visitor double-dispatch when behavior depends on two polymorphic hierarchies.",
            importantTakeaways: [
              "Overload resolution uses **declared parameter types at compile time** (`pet` is `Animal`, NOT `Dog`).",
              "Overriding dispatch uses the **runtime receiver object** (`vet` is `SpecialistVet`)."
            ],
            followUpQuestions: [
              {
                "question": "How do you achieve true Double Dispatch (runtime dispatch on BOTH receiver and argument) in Java?",
                "answer": "Using the **Visitor Pattern**: `element.accept(visitor)` dispatches dynamically on `element`, and inside `accept`, `visitor.visit(this)` dispatches dynamically on `visitor`!"
              },
              {
                "question": "Why did `Animal a = new Dog(); a.bark();` fail to compile if `bark()` exists only on `Dog`?",
                "answer": "`javac` checks method existence strictly against the declared compile-time reference type (`Animal`), never guessing the runtime object."
              }
            ],
            relatedTopics: [
              { title: "Method Overloading Resolution Rules", id: "java-oop-11" },
              { title: "Dynamic Method Dispatch", id: "java-oop-13" }
            ]
          }
        }
      ]
    }
  ]
};

export const oopsAbstractionCategory: Category = {
  id: "oops-abstraction",
  title: "Abstraction: Abstract Classes & Interfaces",
  icon: "📐",
  subTopics: [
    {
      id: "oops-abstraction-mechanisms",
      title: "Abstract Classes, Interfaces (Java 7/8/9+) & Real-World Contracts",
      questions: [
        {
          id: "java-oop-17",
          question: "Can an Abstract Class have a Constructor if you cannot instantiate it directly, and when does Abstract Class beat Interface?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "**Yes!** An `abstract class` can (and usually does) have constructors—and even if omitted, `javac` injects a no-arg constructor. You cannot call `new AbstractBase()`, but every concrete subclass invokes `super(...)` during object creation to initialize shared mutable/immutable `final` fields defined in the abstract base. Abstract classes beat interfaces whenever you need **shared instance state (`final` fields), non-public helper state, or a skeletal Template Method**.",
            whyItExists:
              "Wait-a-second follow-up favorite: 'If I can't call `new Base()`, why does Java let me write `Base()` constructor?' Testing constructor chaining & shared state guarantees.",
            whatItIs:
              "Abstract class instantiation mechanics (`super()` chain) and architectural criteria comparing Abstract Classes with Interfaces (even after Java 8 `default` methods).",
            mentalModel:
              "You can't buy an unfinished car chassis (`abstract class Vehicle`), yet the factory still runs the chassis assembly step (`Vehicle(vin)`) before adding the `Sedan` or `Truck` body.",
            codeDemo: {
              language: "java",
              code: `public abstract class BaseHttpClient {
    protected final String baseUrl;
    private final int timeoutMs; // Shared instance state (interfaces CANNOT have instance fields!)

    protected BaseHttpClient(String baseUrl, int timeoutMs) {
        if (timeoutMs <= 0) throw new IllegalArgumentException("timeoutMs > 0");
        this.baseUrl = baseUrl;
        this.timeoutMs = timeoutMs;
    }

    // Template Method: enforces retry/auth logging while subclasses implement executeCall
    public final String call(String path) {
        System.out.println("Calling " + baseUrl + path + " timeout=" + timeoutMs);
        return executeCall(path);
    }

    protected abstract String executeCall(String path);
}

final class StripeHttpClient extends BaseHttpClient {
    public StripeHttpClient() { super("https://api.stripe.com", 3000); }
    @Override protected String executeCall(String path) { return "{ok:true}"; }
}`,
              explanation:
                "Interfaces can only declare `public static final` constants—never per-instance `timeoutMs` or `protected` helper methods."
            },
            tradeoffs:
              "An abstract class locks subclasses into single inheritance (`extends`), whereas an interface lets a class implement multiple capabilities cleanly.",
            usedInProduction:
              "`java.util.AbstractList`, Spring `AbstractPlatformTransactionManager`, and `OncePerRequestFilter` all use abstract classes with template methods and shared state.",
            importantTakeaways: [
              "Interfaces CANNOT hold non-static instance fields or constructors; Abstract Classes CAN.",
              "Every Java interface method is implicitly `public` (unless `private` helper in Java 9+), whereas abstract classes support `protected` / package-private members."
            ],
            followUpQuestions: [
              {
                "question": "Can an `abstract class` exist with zero `abstract` methods?",
                "answer": "Yes—to prevent direct instantiation (`new BaseHelper()`) while offering concrete inherited helpers (`HttpServlet` is the classic example)."
              },
              {
                "question": "Can a concrete subclass skip implementing an abstract parent's methods?",
                "answer": "Only if the subclass itself is ALSO marked `abstract`, passing the contract obligation down to its children."
              }
            ],
            relatedTopics: [
              { title: "Abstract Class vs Interface Matrix", id: "jc-core-2" },
              { title: "Interface Evolution (Java 8 & 9)", id: "java-oop-18" }
            ]
          }
        },
        {
          id: "java-oop-18",
          question: "Explain how Java Interfaces evolved across Java 7, Java 8 (`default` & `static`), and Java 9 (`private` methods)—and why each was added.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "**Java 7**: Interfaces allowed only `public abstract` methods and `public static final` constants. **Java 8**: Added `default` methods (with bodies) so JDK collections could add `.stream()` / `forEach()` without breaking millions of existing custom implementations, plus `static` utility factory methods (`List.of`, `Comparator.comparing`). **Java 9**: Added `private` and `private static` helper methods inside interfaces so multiple `default` methods can share DRY logic without exposing internal helpers as `public`.",
            whyItExists:
              "Backwards-compatible API evolution in Java 8 required adding new behaviors to `Collection` without forcing every library on Maven Central to implement `.stream()` immediately.",
            whatItIs:
              "Modern Java interface capabilities balancing strict stateless contracts with backwards compatibility and internal code reuse.",
            mentalModel:
              "`default` = safe fallback upgrade pushed over-the-air to old devices; `static` = attached toolkit living right on the interface (`Comparator.naturalOrder()`); `private` = internal wiring tucked behind the interface cover.",
            codeDemo: {
              language: "java",
              code: `public interface PaymentValidator {
    boolean validate(String cardNumber);

    // Java 8: Backward-compatible default extension
    default boolean validateMasked(String maskedCard) {
        return isValidFormat(maskedCard) && validate(maskedCard);
    }

    // Java 8: Static helper right on the contract
    static PaymentValidator basic() {
        return card -> isNotBlank(card) && card.length() >= 12;
    }

    // Java 9: Private helpers keep default/static code DRY without leaking to callers!
    private boolean isValidFormat(String s) {
        return isNotBlank(s) && s.chars().allMatch(c -> Character.isDigit(c) || c == '*');
    }
    private static boolean isNotBlank(String s) {
        return s != null && !s.isBlank();
    }
}`,
              explanation:
                "Prior to Java 9, `isValidFormat` had to be `public default` (polluting callers' API) or pushed to a separate `*Utils` class."
            },
            tradeoffs:
              "`default` methods cannot hold instance state (`this.count++`) and cannot override `java.lang.Object` methods (`equals`, `hashCode`, `toString`)—keeping classes in control of identity.",
            usedInProduction:
              "`java.util.Comparator` uses static (`comparing`), default (`thenComparing`, `reversed`), and clean composition—setting the gold standard for fluent Java interfaces.",
            importantTakeaways: [
              "All interface variables remain implicitly `public static final` constants.",
              "Java 9 `private` interface methods reduce duplication across `default` methods cleanly."
            ],
            followUpQuestions: [
              {
                "question": "Why can an interface NOT define `default boolean equals(Object o)`?",
                "answer": "Java forbids interface `default` methods from overriding `Object` methods (`equals`, `hashCode`, `toString`) so class inheritance identity rules always win cleanly."
              },
              {
                "question": "Are `static` methods inside an Interface inherited by implementing classes?",
                "answer": "No! Interface static methods (`Comparator.comparing`) must be invoked strictly on the interface name itself (`MyInterface.helper()`), never via `implInstance.helper()`."
              }
            ],
            relatedTopics: [
              { title: "Multiple Inheritance & Diamond Problem", id: "java-oop-7" },
              { title: "Marker vs Functional Interfaces", id: "java-oop-19" }
            ]
          }
        },
        {
          id: "java-oop-19",
          question: "Compare Normal, Functional (`@FunctionalInterface`), and Marker Interfaces—plus how to design a real-world Payment Gateway abstraction.",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "A **Normal Interface** defines a multi-method contract (`List`, `PaymentGateway`); a **Functional Interface** has **exactly one abstract method** (SAM) so it can be targeted by lambdas/method references (`Predicate`, `Callable`); a **Marker Interface** has **zero methods** (`Serializable`, `Cloneable`, `RandomAccess`) used as a compile-time/runtime metadata tag (largely superseded by Annotations in modern Java, except where type safety is desired).",
            whyItExists:
              "Connects OOP interface categories directly to lambdas, JVM performance hints (`RandomAccess`), and real extensible system architecture.",
            whatItIs:
              "Taxonomy of the 3 Java interface roles paired with a decoupled Payment Gateway implementation.",
            mentalModel:
              "Normal interface = multi-button remote; Functional interface = single-click trigger (lambda); Marker interface = VIP wristband stamped at compile time (`instanceof Serializable`).",
            codeDemo: {
              language: "java",
              code: `// Marker interface: zero methods, compile-time + instanceof capability tag
public interface AuditTracked {}

// Functional interface: SAM enabling clean lambda strategies
@FunctionalInterface
public interface FeeCalculator {
    long calculateFeeCents(long amountCents);
}

// Normal abstraction for extensible Payment Gateways
public interface PaymentGateway extends AuditTracked {
    String name();
    PaymentReceipt charge(String orderId, long amountCents);
}

public record PaymentReceipt(String txId, boolean success) {}

public class CheckoutService {
    private final Map<String, PaymentGateway> gateways;
    public CheckoutService(List<PaymentGateway> list) {
        this.gateways = list.stream().collect(
            java.util.stream.Collectors.toMap(PaymentGateway::name, g -> g));
    }
    public PaymentReceipt checkout(String provider, String orderId, long cents, FeeCalculator fee) {
        long total = cents + fee.calculateFeeCents(cents);
        return gateways.get(provider).charge(orderId, total);
    }
}`,
              explanation:
                "`CheckoutService` delegates cleanly to runtime-injected `PaymentGateway` implementations and accepts lambda fee policies via `@FunctionalInterface` `FeeCalculator`."
            },
            tradeoffs:
              "Unlike annotations (`@Entity`), marker interfaces participate in Java's static type system—so method signatures can require `void save(AuditTracked entity)` at compile time.",
            usedInProduction:
              "`Collections.binarySearch` checks `if (list instanceof RandomAccess)` at runtime to choose O(1) indexed search (`ArrayList`) vs O(N) iterator walk (`LinkedList`).",
            importantTakeaways: [
              "`@FunctionalInterface` can still have unlimited `default`, `static`, `private`, and `Object` methods alongside its 1 abstract method.",
              "Prefer Annotations over Marker Interfaces for purely declarative metadata, unless you want compile-time parameter type enforcement."
            ],
            followUpQuestions: [
              {
                "question": "Why does Java 8 allow `Comparator` (`equals(Object)` + `compare(T,T)`) to carry `@FunctionalInterface` even though it declares TWO abstract methods?",
                "answer": "Abstract methods overriding `java.lang.Object` public methods (`equals`, `toString`, `hashCode`) do NOT count against the Single Abstract Method (`SAM`) limit!"
              },
              {
                "question": "Can an empty marker interface still add compile-time type safety over an `@Annotation`?",
                "answer": "Yes—a method can require `void persist(AuditTracked item)` at compile time, whereas annotations require runtime reflection/checks."
              }
            ],
            relatedTopics: [
              { title: "Core Java 8 Functional Interfaces", id: "j8-fi-1" },
              { title: "Abstract Class vs Interface", id: "jc-core-2" }
            ]
          }
        }
      ]
    }
  ]
};

export const oopsAdvancedCategory: Category = {
  id: "oops-advanced",
  title: "Advanced OOP, Coupling & Scenarios",
  icon: "🧠",
  subTopics: [
    {
      id: "oops-relationships-architecture",
      title: "Association, Aggregation, Composition, Coupling, Cohesion & Cloning",
      questions: [
        {
          id: "java-oop-20",
          question: "Differentiate Association, Aggregation, and Composition with lifecycle rules and Java code.",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "**Association** is any general relationship where independent objects collaborate (`Doctor` <-> `Patient`). **Aggregation** is a weak **HAS-A** ownership where the child can outlive the parent (`Department` holds `List<Professor>`—deleting the Department leaves Professors alive). **Composition** is a strict **PART-OF** ownership where the child's lifecycle is tied exclusively to the parent (`Order` owns `OrderLineItem`—deleting `Order` destroys its `OrderLineItem`s).",
            whyItExists:
              "Directly shapes JPA cascade types (`CascadeType.ALL` + `orphanRemoval = true` for Composition vs reference lookup for Aggregation) and UML Class Diagrams in LLD rounds.",
            whatItIs:
              "Three degrees of structural relationship strength along the lifecycle ownership spectrum.",
            mentalModel:
              "Library & Books = Aggregation (closing one branch moves books elsewhere). Human & Heart = Composition (cannot exist independently in domain). Passengers & Taxi = Association.",
            comparisonTable: {
              title: "Association vs Aggregation vs Composition",
              headers: ["Relationship", "Strength / Semantics", "Child Lifecycle", "JPA / Java Pattern"],
              rows: [
                ["Association", "Uses / Communicates", "Fully independent", "Method parameter or service reference"],
                ["Aggregation", "Weak HAS-A (shared)", "Survives parent deletion", "Injected external `List<T>` via constructor"],
                ["Composition", "Strong PART-OF (exclusive)", "Created & destroyed with parent", "Created privately inside parent; `orphanRemoval=true`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Aggregation: Teacher exists independently of Department
class Department {
    private final List<Teacher> teachers;
    public Department(List<Teacher> teachers) { this.teachers = teachers; }
}
class Teacher {}

// Composition: House creates and exclusively owns its Room objects
class House {
    private final List<Room> rooms = new ArrayList<>();
    public void addRoom(String name) {
        rooms.add(new Room(name)); // Room lifecycle bound strictly to House
    }
    private static final class Room {
        final String name;
        Room(String name) { this.name = name; }
    }
}`,
              explanation:
                "Injecting `teachers` externally means `Department` deletion won't destroy `Teacher` references, while `House` instantiating private `Room` objects ties their lifetimes together."
            },
            tradeoffs:
              "Modeling true Aggregations as Composition causes accidental data loss (`CascadeType.REMOVE` wiping shared `Tag` or `Category` rows!).",
            usedInProduction:
              "Order -> `OrderItems` (Composition with `orphanRemoval = true`) vs Order -> `Customer` (Association/Aggregation—deleting an unpaid draft order must NEVER delete the Customer!).",
            importantTakeaways: [
              "Always verify lifecycle ownership before adding `CascadeType.REMOVE` in Hibernate.",
              "Both Aggregation and Composition are forms of **Association** (both manifest as HAS-A fields)."
            ],
            followUpQuestions: [
              {
                "question": "How should JPA cascade attributes differ between Composition and Aggregation?",
                "answer": "Use `CascadeType.ALL` + `orphanRemoval = true` on strict Composition (`Order -> OrderItem`), and avoid `REMOVE` cascades on shared Aggregation (`Department -> Professor`)."
              },
              {
                "question": "In UML Class Diagrams, which diamond symbol represents Composition vs Aggregation?",
                "answer": "**Filled black diamond (`♦`)** on the owning parent side = Composition; **hollow white diamond (`◇`)** = Aggregation."
              }
            ],
            relatedTopics: [
              { title: "Coupling & Cohesion", id: "java-oop-21" },
              { title: "IS-A vs HAS-A", id: "java-oop-8" }
            ]
          }
        },
        {
          id: "java-oop-21",
          question: "Explain Tight vs Loose Coupling and High vs Low Cohesion with refactoring examples.",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "**Cohesion** measures how focused a single class's responsibilities are (**High Cohesion** = focused, good; Low Cohesion = 'God Class' doing SQL + Email + Tax). **Coupling** measures how dependent classes are on each other's concrete details (**Loose Coupling** = interface/DI boundaries, good; Tight Coupling = hardcoding `new MySqlRepo()` inside business logic).",
            whyItExists:
              "Every SOLID principle (`SRP` boosts Cohesion; `DIP` reduces Coupling) rests directly on maximizing Cohesion while minimizing Coupling.",
            whatItIs:
              "The dual architectural metrics used to judge code maintainability and unit testability.",
            mentalModel:
              "High Cohesion = a specialized kitchen blender that only blends smoothies superbly. Tight Coupling = soldering your toaster directly into your house wall wires instead of using a universal wall plug (Loose Coupling).",
            codeDemo: {
              language: "java",
              code: `// BAD: Tight Coupling + Low Cohesion ("God Service")
class BadCheckout {
    void process(String card) {
        // Hardcoded new MySQL(), HTTP call, SMTP formatting ALL inside one class!
    }
}

// GOOD: High Cohesion (focused responsibilities) + Loose Coupling (interface injection)
interface PaymentRepo { void saveTx(String id); }
interface ReceiptMailer { void send(String id); }

public class CleanCheckoutService {
    private final PaymentRepo repo;
    private final ReceiptMailer mailer;

    public CleanCheckoutService(PaymentRepo repo, ReceiptMailer mailer) {
        this.repo = repo;
        this.mailer = mailer;
    }

    public void complete(String txId) {
        repo.saveTx(txId);
        mailer.send(txId);
    }
}`,
              explanation:
                "Splitting persistence (`PaymentRepo`) and messaging (`ReceiptMailer`) yields high cohesion per class and enables mocking both interfaces in unit tests."
            },
            tradeoffs:
              "Excessive decoupling (creating interfaces for simple pure value utilities like `MathUtils`) hurts readability with zero benefit.",
            usedInProduction:
              "Spring's `@Autowired` / constructor injection targets loose coupling across controllers, services, and repositories.",
            importantTakeaways: [
              "Goal in every LLD & Java design interview: **High Cohesion, Loose Coupling**.",
              "Single Responsibility Principle (`SRP`) -> High Cohesion; Dependency Inversion (`DIP`) -> Loose Coupling."
            ],
            followUpQuestions: [
              {
                "question": "How do Spring's `@Component` / `@Autowired` reduce coupling?",
                "answer": "By wiring interface types through Constructor Injection so your business services never call `new ConcreteImplementation()` or know which DB/HTTP client runs at test vs prod time."
              },
              {
                "question": "What is 'Temporal Coupling' in Java classes?",
                "answer": "When callers MUST call `obj.init()`, then `obj.configure()`, then `obj.start()` in an undocumented magic order—solved by moving required setup into constructor/Builder validation."
              }
            ],
            relatedTopics: [
              { title: "SOLID Design Principles", id: "jc-pat-5" },
              { title: "Dependency Inversion & Interface Segregation", id: "jc-pat-6" }
            ]
          }
        },
        {
          id: "java-oop-22",
          question: "How does Object Cloning (`Cloneable` / `Object.clone()`) work in Java, and why do modern engineers prefer Copy Constructors or Static Factories?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "Implementing the empty marker interface `Cloneable` enables `Object.clone()` to copy fields bitwise (**shallow copy**)—throwing `CloneNotSupportedException` if omitted. However, `Cloneable` is considered broken by design (Effective Java Item 13): it bypasses constructors, breaks `final` field assignment during deep cloning, requires checked exception boilerplate, and fails cleanly across inheritance hierarchies. Prefer **Copy Constructors** or static `copyOf()` factories.",
            whyItExists:
              "Tests practical awareness of Effective Java best practices and shallow vs deep mutable reference bugs.",
            whatItIs:
              "Comparison of legacy `Cloneable` bitwise duplication against clean constructor-based copying.",
            mentalModel:
              "`super.clone()` is like hotwiring a car ignition without running safety checks (constructors); a Copy Constructor walks cleanly through the front door with validation.",
            codeDemo: {
              language: "java",
              code: `import java.util.*;

// RECOMMENDED: Clean Copy Constructor + Static Factory (works seamlessly with final fields!)
public final class CartSnapshot {
    private final String userId;
    private final List<String> items;

    public CartSnapshot(String userId, List<String> items) {
        this.userId = userId;
        this.items = new ArrayList<>(items);
    }

    // Copy Constructor guarantees deep copy safely
    public CartSnapshot(CartSnapshot other) {
        this(other.userId, other.items);
    }

    public static CartSnapshot deepCopy(CartSnapshot other) {
        return new CartSnapshot(other);
    }
}`,
              explanation:
                "With `final List<String> items`, `super.clone()` wouldn't let you reassign `cloned.items = new ArrayList<>(...)` cleanly, whereas Copy Constructors handle `final` fields naturally."
            },
            tradeoffs:
              "`Cloneable` remains safe only on raw Java arrays (`int[] copy = arr.clone()`), which natively produce type-safe fast copies without `CloneNotSupportedException`.",
            usedInProduction:
              "JDK `ArrayList(Collection<? extends E> c)`, `HashMap(Map)`, and `List.copyOf()` all implement copy-constructor / factory patterns instead of relying on `.clone()`.",
            importantTakeaways: [
              "`array.clone()` is fast and preferred for arrays; avoid `Cloneable` for custom domain classes.",
              "`Object.clone()` does shallow field copy by default—sharing nested mutable references unless manually deep-cloned."
            ],
            followUpQuestions: [
              {
                "question": "If `Object.clone()` is `protected`, why do classes implement `Cloneable` AND override `public Object clone()`?",
                "answer": "`Cloneable` itself contains ZERO methods—it just switches `Object.clone()` from throwing `CloneNotSupportedException` to executing a shallow field copy, while overriding `public` exposes it externally."
              },
              {
                "question": "How do you deep-copy an entire complex object graph cleanly?",
                "answer": "Prefer explicit **Copy Constructors** calling defensive copies recursively on sub-objects (cleanest & fastest), or JSON/record reconstruction; avoid `ObjectInputStream` serialization cloning due to speed and security flaws."
              }
            ],
            relatedTopics: [
              { title: "Shallow Copy vs Deep Copy vs Defensive Copy", id: "jc-str-3" },
              { title: "Designing an Immutable Class", id: "java-oop-6" }
            ]
          }
        }
      ]
    },
    {
      id: "oops-interview-scenarios",
      title: "Object Contract Scenarios & Polymorphic Output Puzzles",
      questions: [
        {
          id: "java-oop-23",
          question: "Walk through all `java.lang.Object` methods and trace a real production bug caused by forgetting `hashCode()` after overriding `equals()`.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Scenario-Based",
          answer: {
            quickAnswer:
              "`java.lang.Object` defines 11 methods (9 core public/protected non-overloaded behaviors: `getClass`, `hashCode`, `equals`, `clone`, `toString`, `notify`, `notifyAll`, 3 `wait` overloads, and deprecated `finalize`). If you override `equals()` on an entity/key without overriding `hashCode()`, two logically equal objects inherit distinct native identity hash codes—causing `HashMap.get()` / `HashSet.contains()` to look in the **wrong bucket** and silently return `null`/`false`.",
            whyItExists:
              "One of the most frequent real-world Java production bugs (especially with JPA `@Entity` objects placed inside a `Set<OrderItem>` across sessions).",
            whatItIs:
              "Complete inventory of `Object` methods plus exact failure reproduction for violated `equals`/`hashCode` symmetry.",
            mentalModel:
              "`hashCode()` picks the filing cabinet drawer; `equals()` inspects folders inside that drawer. Changing `equals()` without updating `hashCode()` files twin invoices into Drawer #3 and Drawer #9—you will never find the twin when checking Drawer #9!",
            codeDemo: {
              language: "java",
              code: `import java.util.*;

record FixedCurrencyKey(String code) {} // Records generate BOTH equals() & hashCode()!

class BrokenKey {
    final String code;
    BrokenKey(String code) { this.code = code; }

    @Override
    public boolean equals(Object o) {
        return (o instanceof BrokenKey bk) && Objects.equals(code, bk.code);
    }
    // BUG: Forgot hashCode()! Uses Object.hashCode() (distinct memory/identity hash)
}

public class MapContractBug {
    public static void main(String[] args) {
        Map<BrokenKey, Integer> rates = new HashMap<>();
        rates.put(new BrokenKey("USD"), 1);

        // Prints null! Bucket mismatch skips equals() check completely!
        System.out.println("Broken lookup: " + rates.get(new BrokenKey("USD")));
    }
}`,
              explanation:
                "Note the asymmetric rule too: equal objects MUST return the same `hashCode()`, while unequal objects CAN collide on the same `hashCode()` (though good distribution avoids O(N) collisions)."
            },
            tradeoffs:
              "Using `Objects.equals`/`Objects.hash` keeps implementations bug-free; for JPA Entities, avoid basing `hashCode()` on mutable database-generated IDs if entities enter a `HashSet` *before* `persist()` (return constant class hash or use natural business key).",
            usedInProduction:
              "In Hibernate/JPA, broken `equals`/`hashCode` on `@ManyToMany` `Set<>` collections triggers silent duplicate persistence or failed entity removal.",
            importantTakeaways: [
              "`equals()` true => `hashCode()` MUST be identical. Converse (`hashCode()` equal) does NOT guarantee `equals()` true.",
              "`Object` methods also provide intrinsic monitor locks (`wait`, `notify`, `notifyAll`) because every object header holds a monitor word."
            ],
            followUpQuestions: [
              {
                "question": "Why does `getClass()` vs `instanceof` matter when writing `equals()`?",
                "answer": "`instanceof` permits subclass equality (risking symmetry violation if subclass adds fields); `getClass() != o.getClass()` guarantees strict same-class symmetry (careful with Hibernate runtime proxies—use `Hibernate.getClass()` or `instanceof`!)."
              },
              {
                "question": "How does `Objects.hash(a, b)` work and does it allocate varargs arrays?",
                "answer": "Yes—`Objects.hash(a, b)` allocates a small `Object[]` on each call; for extreme hot-path keys, compute `31 * Objects.hashCode(a) + Objects.hashCode(b)` directly (which C2 Escape Analysis optimizes easily too)."
              }
            ],
            relatedTopics: [
              { title: "How HashMap Depends on hashCode() Then equals()", id: "jc-core-3" },
              { title: "Mutable Key HashMap Bug Scenario", id: "java-col-14" }
            ]
          }
        },
        {
          id: "java-oop-24",
          question: "Solve these 3 Classic Java OOP Output Traps: Upcasting/Downcasting `ClassCastException`, Constructor Virtual Call, and `Covariant + Generics` Override.",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Trap 1 (**Constructor calling overridden method**): Child's overridden method runs BEFORE child field initializers, printing `0`/`null`. Trap 2 (**Downcasting a plain Parent**): `Child c = (Child) new Parent()` compiles cleanly but crashes at runtime with `ClassCastException`—guard with Java 16 pattern matching `if (p instanceof Child c)`. Trap 3 (**`null instanceof Class`**): ALWAYS evaluates safely to `false`, never throws `NullPointerException`.",
            whyItExists:
              "Live coding interviews routinely present short 15-line snippets mixing upcasting, downcasting, initialization order, and `instanceof` edge cases.",
            whatItIs:
              "Annotated walkthrough of 3 tricky OOP execution traps and their exact stdout/exception results.",
            mentalModel:
              "Upcasting (`Parent p = new Child()`) widens the lens (always safe). Downcasting (`(Child) p`) narrows the lens—JVM checks the object's real runtime birth certificate (`Klass`) before letting you treat a `Parent` as a `Child`.",
            codeDemo: {
              language: "java",
              code: `class Shape {
    Shape() { draw(); } // TRAP 1: Non-final call inside constructor!
    void draw() { System.out.println("Shape"); }
}

class Circle extends Shape {
    private int radius = 5; // Runs AFTER super() returns!
    @Override
    void draw() {
        System.out.println("Circle radius=" + radius);
    }
}

public class OopTraps {
    public static void main(String[] args) {
        new Circle();
        // Prints: "Circle radius=0" (NOT 5, because Shape() invoked Circle.draw before radius=5 ran!)

        Shape s1 = new Shape();
        if (s1 instanceof Circle c) { // TRAP 2: Safe pattern matching prevents ClassCastException
            c.draw();
        } else {
            System.out.println("Not a Circle — avoided ClassCastException!");
        }

        Shape sNull = null;
        System.out.println(sNull instanceof Shape); // TRAP 3: Prints false (NO NPE!)
    }
}`,
              explanation:
                "Trap 1 prints `0` because `super()` runs before `Circle`'s field initializer (`radius = 5`). Trap 3 safely returns `false` because `null` is not an instance of any type."
            },
            tradeoffs:
              "Relying heavily on `instanceof` chains outside closed algebraic models violates OOP polymorphism—replace chains with polymorphic methods or Java 21 exhaustive `switch` over `sealed` types.",
            usedInProduction:
              "Pattern matching `if (ex instanceof SQLException sqlEx && sqlEx.getErrorCode() == 1062)` cleanly combines safety check + cast in exception translators.",
            importantTakeaways: [
              "NEVER invoke overridable methods inside a constructor (`private` or `final` only).",
              "`null instanceof Anything` is always `false`.",
              "Always guard manual downcasts with pattern matching `instanceof` or sealed exhaustive `switch`."
            ],
            followUpQuestions: [
              {
                "question": "Why does `Parent p = new Child();` require explicit casting back to `(Child) p`?",
                "answer": "Upcasting widens type safety implicitly; downcasting could fail at runtime if `p` actually holds `OtherChild`, so Java demands an explicit check (`if (p instanceof Child c)`)."
              },
              {
                "question": "How does Java 21 `switch` pattern matching eliminate `ClassCastException` chains?",
                "answer": "`switch (shape) { case Circle c -> ...; case Rect r when r.w() > 0 -> ...; }` performs safe type checks, destructuring bindings, and sealed exhaustiveness checks at compile time."
              }
            ],
            relatedTopics: [
              { title: "Constructor Execution Order in Inheritance", id: "java-oop-9" },
              { title: "Java 17/21 Sealed Classes & Pattern Matching", id: "java-17-seal-1" }
            ]
          }
        }
      ]
    }
  ]
};
