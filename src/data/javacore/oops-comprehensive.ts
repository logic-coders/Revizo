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
              "Object-Oriented Programming organizes software into self-contained objects that bundle data with the methods allowed to change it. In large systems, it keeps complexity manageable by hiding internal details behind clear boundaries.",
            whyItExists:
              "When procedural codebases grow past tens of thousands of lines, shared data structures and global variables let any function corrupt state anywhere. Changing a single field layout can break dozens of unrelated callers. OOP isolates data and validation rules inside classes so teams can update internals safely without breaking the rest of the application.",
            whatItIs:
              "OOP models domain entities—such as `Invoice`, `Account`, or `PaymentProcessor`—as independent units that protect their own state and collaborate through clear method contracts. It relies on four core pillars:\n\n1. **Encapsulation:** Bundles fields and validation logic inside a class (like ensuring an `Invoice` subtotal is never negative) and blocks direct outside tampering.\n2. **Abstraction:** Exposes only what an object can do (`TaxRule.compute`) while hiding how the calculation actually works.\n3. **Inheritance:** Lets a specialized class reuse and extend the properties and behavior of a general parent class.\n4. **Polymorphism:** Allows callers to invoke one shared interface (`TaxRule`) while different implementations (`UsTaxRule`, `EuTaxRule`) execute their own logic at runtime.",
            mentalModel:
              "Think of an ATM machine. The cash dispenser, vault sensors, and ledger checks are locked inside the cabinet (Encapsulation). You interact only with the card slot and PIN screen (Abstraction). Visa and Mastercard both work through the same terminal slot using different banking rules (Polymorphism), while specialized drive-up ATMs build on the standard ATM design (Inheritance).",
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
                "`Invoice` enforces its own validity rule (`subtotal >= 0`) at construction time and delegates tax math to the `TaxRule` interface. You can plug in new regional tax rules later without changing a single line inside `Invoice`."
            },
            tradeoffs:
              "• **Advantages:** Clear team boundaries, safer refactoring, and easy extensibility without modifying tested callers.\n• **Limitations:** Over-engineering shallow wrapper classes adds unnecessary extra layers and extra heap allocations. High-throughput data pipelines often pair OOP service boundaries with immutable `record` data carriers and functional transforms.",
            usedInProduction:
              "Spring Boot, Apache Kafka, Netty, and the Java standard library all rely on OOP boundaries—such as hiding database connection pool mechanics behind the `javax.sql.DataSource` interface.",
            realWorldApplication:
              "Global checkout systems place country-specific tax, currency rounding, and fraud checks behind polymorphic strategy interfaces so launching in a new country requires zero edits to core checkout logic.",
            importantTakeaways: [
              "OOP binds data together with the rules that keep that data valid.",
              "Abstraction and polymorphism let you add new behavior without editing tested caller code (Open/Closed Principle).",
              "In Java 17+, pair OOP service boundaries with immutable `record` classes for clean value objects."
            ],
            followUpQuestions: [
              {
                question: "Is Java a 100% pure Object-Oriented language?",
                answer:
                  "No. Java includes 8 primitive types (`int`, `long`, `boolean`, etc.) and `static` members that exist outside object instances to keep CPU execution fast and memory overhead low."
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
              "Procedural programming structures software as top-down functions that operate on separate, exposed data structures. OOP organizes software around objects that protect their own state and expose behavior through clear contracts.",
            whyItExists:
              "Picking the wrong style creates either bloated class hierarchies around simple math or sprawling procedural services that mutate shared data everywhere. Understanding how each approach handles state and change helps you keep domain rules safe while keeping stateless utilities simple.",
            whatItIs:
              "The two paradigms differ in how they organize state, enforce rules, and handle future changes:\n\n1. **Where data lives:** In procedural code (like C), structs hold raw public data and external functions read or mutate it directly. In OOP (like Java), objects hide their fields behind `private` access and validate every change.\n2. **How new rules are added:** In procedural style, adding a new `PLATINUM` customer tier forces you to hunt down and edit every `if/else` or `switch` statement checking `o.tier`. In OOP, you add a new `PlatinumTier` class implementing `CustomerTier` without modifying existing tier code.\n3. **Memory and speed:** Procedural structs sit contiguously in memory with zero virtual dispatch overhead, while OOP objects carry an object header and method lookup flexibility.",
            mentalModel:
              "Procedural programming is an assembly-line recipe where every station reaches into the same shared mixing bowl and modifies it. OOP is a kitchen of specialists where each chef owns a private station and accepts explicit orders through a service window.",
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
                "Instead of scattering `if/else` tier checks across service methods, OOP attaches each discount formula directly to its `CustomerTier` type so new tiers plug in cleanly."
            },
            tradeoffs:
              "• **Procedural:** Minimal memory overhead and predictable CPU cache locality, making it ideal for OS kernels, embedded firmware, and tight numerical loops.\n• **OOP:** Stronger data protection and easier team scaling in evolving business applications, at the cost of small object-header and dispatch overhead.",
            usedInProduction:
              "Domain-Driven Design (DDD) backends in Spring Boot avoid 'anemic domain models' (data classes with only getters/setters controlled by giant procedural services) by moving state transitions inside rich domain entities.",
            importantTakeaways: [
              "Data classes with only getters/setters controlled by huge `*Service` classes turn Java into procedural code.",
              "Procedural wins on raw memory layout and low-level speed; OOP wins on domain safety and extensibility."
            ],
            followUpQuestions: [
              {
                "question": "When would you intentionally write a procedural helper inside a Java project?",
                "answer": "Stateless pure calculations—like `Math.max()`, string normalization, or cryptographic hashing—belong in `static` utility methods rather than artificial stateful objects."
              },
              {
                "question": "How do Java 17+ Records help avoid anemic procedural domain models?",
                "answer": "Records let you place compact validation constructors and cohesive domain methods right alongside immutable fields, keeping logic with its data instead of scattering it into `*Utils` classes."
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
              "A class is a blueprint loaded once into JVM memory that defines fields (state) and methods (behavior). An object is a live instance created from that blueprint on the Heap, moving through allocation, initialization, active use, and garbage collection.",
            whyItExists:
              "Memory leaks, unexpected null fields, and high garbage collection pauses often happen when developers mix up class-level state with per-object state or misunderstand when objects are freed. Knowing the lifecycle helps you size memory accurately and release native resources safely.",
            whatItIs:
              "In Java, a **Class** defines the structure (like `Session`), while each **Object** (`new Session(\"u1\")`) gets its own instance state (`userId`, `authenticated`) and shares class-level `static` state (`activeTotal`). Every object moves through 5 clear lifecycle phases:\n\n1. **Class Loading:** The first time `Session` is referenced, the ClassLoader loads its bytecode into Metaspace and runs `static` initializers once.\n2. **Heap Allocation:** Calling `new Session(\"u1\")` reserves memory on the Heap (usually in the fast Eden/TLAB region) for the object header and fields.\n3. **Initialization:** The JVM zeroes out all fields, runs instance initializers, and executes the constructor to establish valid starting state.\n4. **Active Reachability:** While referenced from a thread's stack or a live static variable, the object stays alive and executes methods (`logout()`).\n5. **Garbage Collection:** Once no reachable references point to the object, it becomes dead and is reclaimed during a future GC cycle.",
            mentalModel:
              "A Class is an architectural blueprint stored once in the city archive (Metaspace). Objects are the physical houses built on plots in the neighborhood (Heap)—each house has its own address and paint color (state) and working plumbing (behavior).",
            internalWorking:
              "1. When `new Session(\"u1\")` executes, the JVM verifies that `Session.class` is loaded and linked in Metaspace.\n2. It bumps the thread's local allocation buffer (TLAB) pointer on the Heap to reserve space for the object header plus instance fields.\n3. All field bits are zeroed (`0`, `false`, `null`), then instance field initializers and the constructor bytecode (`<init>`) run.\n4. Finally, the JVM pushes the Heap memory address onto the calling thread's stack variable.",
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
                "`activeTotal` is `static`, so all `Session` instances share one counter. Meanwhile, `userId` and `authenticated` belong separately to each `Session` object on the Heap."
            },
            tradeoffs:
              "• **Advantages:** Short-lived objects are extremely cheap to create because TLAB bump-pointer allocation is nearly as fast as stack allocation, and Minor GC only copies live survivors.\n• **Pitfalls:** Storing object references in unbounded `static` maps or caches keeps them reachable forever, causing Old-Gen memory leaks.",
            usedInProduction:
              "Frameworks like Spring and Jackson instantiate millions of request/DTO objects via `new`, constructors, and reflection, reserving object pooling only for heavy off-heap buffers such as Netty's `ByteBuf`.",
            importantTakeaways: [
              "Class metadata lives in Metaspace; objects and instance fields live on the Heap; local reference variables live on the Thread Stack.",
              "Never rely on deprecated `finalize()`; use `try-with-resources` (`AutoCloseable`) or `java.lang.ref.Cleaner` for native resource cleanup."
            ],
            followUpQuestions: [
              {
                "question": "What sits inside a HotSpot JVM Object Header besides fields?",
                "answer": "Every object header contains a **Mark Word** (storing identity hash code, GC age bits, and lock/monitor state) and a **Klass Pointer** referencing the object's `Class<?>` metadata in Metaspace."
              },
              {
                "question": "How can objects be created in Java without invoking the `new` keyword?",
                "answer": "You can instantiate objects via Reflection (`Constructor.newInstance()`), Deserialization (`ObjectInputStream.readObject()`), `Object.clone()`, or `MethodHandles`."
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
              "Data hiding blocks direct access to fields using `private`, while encapsulation bundles that data with the rules that keep it valid. Blind getters and setters fail because callers can still pass invalid values or mutate returned collections.",
            whyItExists:
              "Many developers mark fields `private` and immediately generate public getters and setters for every field. That gives a false sense of safety: external code can still set `balance = -5000` or call `account.getAuditLog().clear()` to wipe out internal records.",
            whatItIs:
              "True encapsulation protects both the data and the business rules around it through three concrete practices:\n\n1. **Hide raw fields:** Mark `balance` and `auditLog` as `private` so outside classes cannot read or overwrite them directly.\n2. **Validate through domain methods:** Replace blind `setBalance()` with meaningful operations like `withdraw(amount)` that reject negative amounts or overdrafts and record an audit entry atomically.\n3. **Guard mutable internals on getters:** Returning a plain `List` reference lets callers call `.add()` or `.clear()` directly. Wrap it in `Collections.unmodifiableList(auditLog)` or return a copy (`List.copyOf(auditLog)`).",
            mentalModel:
              "Data hiding is locking the pharmacy cabinet (`private`). Encapsulation is hiring a licensed pharmacist (`withdraw` and `deposit` methods) who checks the prescription, updates the inventory, and logs every transaction before handing anything out.",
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
                "Removing `setBalance()` prevents invalid negative balances, and wrapping `auditLog` with `Collections.unmodifiableList(...)` ensures callers cannot delete or forge audit entries."
            },
            tradeoffs:
              "• **Advantages:** Enforces invariants in one place and prevents silent state corruption across the codebase.\n• **Limitations:** Making full defensive copies (`List.copyOf`) on massive collections adds memory allocation cost; use unmodifiable views for read-only snapshots when appropriate.",
            usedInProduction:
              "Well-designed Spring/Hibernate domain entities avoid public setters on status or balance fields, exposing intention-revealing methods like `order.cancel()` or `payment.capture()` instead.",
            importantTakeaways: [
              "Data hiding hides fields (`private`); encapsulation packages data together with invariant-enforcing behavior.",
              "Returning a mutable `List`, array, or `Date` directly from a getter leaks internal state—use `List.copyOf()` or `Collections.unmodifiableList()`."
            ],
            followUpQuestions: [
              {
                "question": "Why is `java.util.Date` considered an encapsulation failure?",
                "answer": "`Date` is mutable via `setTime()`, so storing or returning a `Date` reference directly lets callers change the timestamp without the owning class knowing. Always copy it (`new Date(d.getTime())`) or use immutable `java.time.Instant`."
              },
              {
                "question": "How does `Collections.unmodifiableList()` differ from `List.copyOf()`?",
                "answer": "`Collections.unmodifiableList(src)` only creates a read-only wrapper around `src`—if the owning class modifies `src` later, the caller's view changes too. `List.copyOf(src)` creates an independent immutable snapshot."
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
              "Abstraction hides implementation complexity so callers only see what an object can do, usually through an interface. Encapsulation hides internal data and validation rules inside a class so external code cannot corrupt its state.",
            whyItExists:
              "Mixing up abstraction and encapsulation leads to leaky designs—such as exposing database table details in a service interface, or marking fields `private` while still forcing callers to understand internal setup steps. Keeping 'what a component promises' separate from 'how it protects its data' makes systems modular and safe to change.",
            whatItIs:
              "Abstraction and encapsulation solve two different problems at different layers of your design:\n\n1. **Abstraction (Design / Contract level):** Defines the essential operations callers need (`NotificationSender.send(recipient, message)`). Callers do not care whether emails go out over SMTP, SendGrid HTTP, or AWS SES.\n2. **Encapsulation (Implementation / Data level):** Inside `SmtpNotificationSender`, the `smtpHost`, `apiKey`, and `connectAndTransmit()` socket handshake are marked `private` so no caller can read credentials or misuse the connection.",
            mentalModel:
              "Driving a car relies on Abstraction: the steering wheel and brake pedal hide the complex math of fuel injection and hydraulics. Encapsulation is the locked hood over the engine so passengers cannot touch moving belts or oil lines while driving.",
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
                "Callers depend only on the abstract `NotificationSender` interface, while `SmtpNotificationSender` encapsulates its API key and socket logic behind `private` members."
            },
            tradeoffs:
              "• **Balanced use:** Combining both keeps modules clean and testable.\n• **Pitfalls:** Creating an interface for a class that will only ever have one implementation (`FooService` + `FooServiceImpl`) adds boilerplate without real abstraction benefit, whereas skipping encapsulation immediately exposes mutable state.",
            usedInProduction:
              "Spring's `JdbcTemplate` provides an Abstraction over SQL connection management and error translation, while `HikariDataSource` encapsulates concurrent connection pool queues and thread-safe state internally.",
            importantTakeaways: [
              "Abstraction answers: 'What operations does this component expose?' (Interfaces and abstract classes).",
              "Encapsulation answers: 'How do we protect internal data from invalid access?' (`private` fields and validated methods)."
            ],
            followUpQuestions: [
              {
                "question": "Can you have Encapsulation without Abstraction, or vice versa?",
                "answer": "Yes in isolation: a public interface can offer Abstraction even if a class has poor state hiding, and a concrete class with `private` fields offers Encapsulation without an interface—strong architectures apply both together."
              },
              {
                "question": "How does Java's Package-Private default access aid Modularity?",
                "answer": "Leaving helper classes package-private hides internal implementation details inside a single package while exposing only a clean `public` interface to the rest of the application."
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
              "To make a Java class truly immutable, declare it `final`, mark all fields `private final`, remove all setters, and defensively copy any mutable inputs or outputs. Once constructed, its state can never change, making it inherently thread-safe.",
            whyItExists:
              "Shared objects used as `HashMap` keys, cache entries, or concurrent events cause subtle race conditions and lost map lookups if external code mutates them later. Even marking a `List` field `final` only freezes the reference—the list's contents can still change unless you store an independent copy.",
            whatItIs:
              "Building a deeply immutable domain class like `ImmutableOrder` requires following five strict rules:\n\n1. **Make the class `final`:** Prevents subclasses from overriding getters to return changing values.\n2. **Mark all fields `private final`:** Ensures every field is assigned once in the constructor and cannot be reassigned.\n3. **Provide no setter methods:** Instead of mutating state, methods like `withAddedItem()` return a brand-new `ImmutableOrder` instance.\n4. **Copy mutable constructor inputs:** If a caller passes an `ArrayList`, calling `List.copyOf(itemIds)` prevents `callerList.add(...)` from mutating your object later.\n5. **Return unmodifiable or copied outputs:** Ensure getters for mutable types never hand out a modifiable internal reference.",
            mentalModel:
              "An immutable object is like a notarized contract sealed in glass: nobody can alter the original text, so any amendment requires issuing a brand-new contract version.",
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
                "`List.copyOf()` stores an unmodifiable structural copy during construction, so modifying the caller's list afterward has zero effect on `ImmutableOrder`. Calling `withAddedItem()` returns a new instance with the updated list."
            },
            tradeoffs:
              "• **Advantages:** Completely eliminates data races, synchronization locks, and unexpected side effects when sharing objects across threads.\n• **Limitations:** Every update allocates a new object (like `withAddedItem`), which can increase GC pressure if mutated inside tight loops.",
            usedInProduction:
              "`java.lang.String`, `java.time.Instant`, `BigDecimal`, and domain events published to Kafka topics all rely on strict immutability so multiple consumers can read them safely without locking.",
            importantTakeaways: [
              "`private final List<String> items` only locks the reference variable, not the contents—you must copy via `List.copyOf(...)`.",
              "Prefer immutable `java.time.Instant` or `LocalDate` over legacy mutable `java.util.Date`."
            ],
            followUpQuestions: [
              {
                "question": "Why must immutable classes be declared `final` (or keep all constructors `private`)?",
                "answer": "If subclassing were allowed, a child class could add mutable fields and override getters to return changing values while still passing as the immutable parent type."
              },
              {
                "question": "Are Java `record`s deeply immutable automatically?",
                "answer": "No—records are only shallowly immutable. A `record Team(List<String> members)` still lets callers call `team.members().add(...)` unless you copy via `members = List.copyOf(members)` inside a compact constructor."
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
              "Java supports single, multilevel, and hierarchical inheritance for classes, while allowing multiple inheritance only through interfaces. Allowing a class to extend two parent classes would create the Diamond Problem—ambiguity over which parent's conflicting fields or methods win.",
            whyItExists:
              "In languages that allow multiple class inheritance, a child class inheriting from two parents with a shared ancestor can end up with duplicated state fields and conflicting method implementations. Java restricts classes to a single parent to keep object memory layouts simple and predictable, while using interfaces to share multiple behaviors safely.",
            whatItIs:
              "Java organizes inheritance into five structural patterns:\n\n1. **Single Inheritance:** One child class extends one parent class (`class Dog extends Animal`).\n2. **Multilevel Inheritance:** A chain of classes (`class Puppy extends Dog`, where `Dog extends Animal`).\n3. **Hierarchical Inheritance:** Multiple sibling classes extend the same parent (`Dog` and `Cat` both extend `Animal`).\n4. **Multiple Inheritance (Interfaces only):** One class implements multiple interfaces (`class AuditLogger implements ConsoleLogger, FileLogger`).\n5. **Hybrid Inheritance:** Any combination of the above, achieved safely through interfaces.\n\n**How Java resolves the Interface Diamond Problem:**\n• If `ConsoleLogger` and `FileLogger` both define a `default void log(String msg)` method, `AuditLogger` fails to compile until you override `log()` explicitly.\n• Inside your override, you choose which parent implementation to call using `ConsoleLogger.super.log(msg)` or `FileLogger.super.log(msg)`.",
            mentalModel:
              "Think of inheriting two conflicting family wills from two parents who trace back to the same grandparent. If both parents rewrite the same house rule differently, the child must explicitly sign which rule applies.",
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
                "Because `ConsoleLogger` and `FileLogger` both provide a `default log()` method, Java forces `AuditLogger` to override `log()` and explicitly delegate via `InterfaceName.super.log(msg)`."
            },
            tradeoffs:
              "• **Advantages:** Single class inheritance keeps field offsets and constructors straightforward, while multiple interfaces let classes adopt many capabilities.\n• **Important rule:** Under Java's 'class wins' rule, if a superclass defines a concrete method with the same signature as an interface's `default` method, the superclass method always wins automatically.",
            usedInProduction:
              "Enterprise domain classes routinely extend one JPA base entity (`BaseAuditedEntity`) while implementing multiple capability interfaces like `Comparable`, `Serializable`, or `Persistable`.",
            importantTakeaways: [
              "Every Java class implicitly extends `java.lang.Object` unless it extends another class.",
              "Multiple and hybrid inheritance are supported in Java through interfaces, never through multiple `extends` classes.",
              "Default method priority: (1) Superclass method beats interface default; (2) Sub-interface beats super-interface; (3) Equal siblings require explicit `InterfaceName.super.method()`."
            ],
            followUpQuestions: [
              {
                "question": "What happens if an Interface declares a `default` method with the exact same signature as a Superclass concrete method?",
                "answer": "Under Java's 'class wins' rule, the concrete superclass method always takes priority automatically with no compile error."
              },
              {
                "question": "Can an Interface inherit from multiple Interfaces?",
                "answer": "Yes, for example `interface SmartDevice extends WifiEnabled, BluetoothEnabled`. If both parent interfaces define colliding `default` methods, `SmartDevice` must override and resolve the conflict."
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
              "IS-A (`extends`) models a strict subtype relationship where a child is a specialized kind of parent. HAS-A (composition) delegates work to a held field, making code safer and easier to swap when you only want code reuse.",
            whyItExists:
              "Inheriting from a class purely to reuse its helper methods exposes every parent method to your callers and couples your class to the parent's internals. Classic Java mistakes like `Properties extends Hashtable` and `Stack extends Vector` broke their own rules because callers could still invoke inherited `Hashtable` or `Vector` methods directly.",
            whatItIs:
              "Choosing between inheritance (`extends`) and composition (holding a private field) comes down to three checks:\n\n1. **True subtype check (Liskov Substitution):** Use `extends` only if the child honors every promise of the parent. A `SavingsAccount` is genuinely a `BankAccount`, whereas a `SafeStack` is *not* a `Vector` because stacks must forbid removing items from the middle.\n2. **Coupling and fragility:** Extending a class ties you to its protected internals at compile time; changing the parent can silently break subclasses (the Fragile Base Class problem).\n3. **Runtime flexibility and testing:** Holding an interface field (`HAS-A`) lets you inject mock collaborators in unit tests and swap implementations at runtime without changing the outer class.",
            mentalModel:
              "A `Car` **HAS-A** `Engine`—you can swap a gas engine for an electric motor without changing what a car is. A `TeslaModel3` **IS-A** `Car`.",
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
                "By keeping `ArrayDeque` in a `private` field instead of extending it, `SafeStack` exposes only `push`, `pop`, `peek`, and `isEmpty`—guaranteeing callers can never bypass Last-In-First-Out rules."
            },
            tradeoffs:
              "• **Composition:** Requires writing thin forwarding methods, but prevents accidental API leaks and makes mocking effortless.\n• **Inheritance:** Reduces boilerplate when subclasses share genuine behavior, but breaks easily if the parent was not designed for extension.",
            usedInProduction:
              "Modern Spring Boot services favor constructor-injected composition (`OrderService` holds `PaymentGateway` and `InventoryClient`), while Java 17+ `sealed` classes restrict `extends` strictly to closed domain variants.",
            importantTakeaways: [
              "Classic JDK inheritance mistakes to avoid repeating: `Stack extends Vector` and `Properties extends Hashtable`.",
              "Before using `extends`, ask: 'Can my child safely substitute for the parent in every scenario?' If not, use `HAS-A` composition."
            ],
            followUpQuestions: [
              {
                "question": "Give a classic Liskov Substitution violation example using Inheritance.",
                "answer": "Having `Square extends Rectangle`: overriding `setWidth()` to also change `height` breaks caller code that sets `rect.setWidth(5); rect.setHeight(4);` and expects the area to be `20`."
              },
              {
                "question": "How does `sealed` inheritance in Java 17 fix fragile open inheritance?",
                "answer": "Writing `sealed abstract class Payment permits CardPayment, UpiPayment` restricts subclassing strictly to a fixed list of classes known at compile time."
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
              "When loading and creating `Child extends Parent`, Java runs parent `static` blocks then child `static` blocks once at class load. For every `new Child()`, it runs parent instance initializers and constructor before child instance initializers and constructor.",
            whyItExists:
              "Misunderstanding initialization order causes subtle `NullPointerException` or zero-value bugs—especially when a parent constructor calls an overridable method before the child's own fields have been initialized. Knowing the exact sequence makes object construction predictable.",
            whatItIs:
              "When `new Child()` runs for the first time, Java executes six steps in strict order:\n\n1. **Parent `static` blocks and fields:** Run once when `Parent` is first loaded (`1.P-static`).\n2. **Child `static` blocks and fields:** Run once right after `Parent` finishes static initialization (`2.C-static`).\n3. **Parent instance initializers `{}` and fields:** Run for each new object (`3.P-init`).\n4. **Parent constructor:** Runs next (`4.P-ctor`), finishing the parent foundation.\n5. **Child instance initializers `{}` and fields:** Run only after `super()` returns (`5.C-init`).\n6. **Child constructor:** Runs last (`6.C-ctor`).\n\nOn the second `new Child()`, steps 1 and 2 are skipped completely because `static` initialization happens only once per ClassLoader.",
            mentalModel:
              "You pour a building's concrete foundation once (`static` blocks). Then, for each house built (`new Child()`), crews finish the ground floor (`Parent` initializers and constructor) before building the second floor (`Child` initializers and constructor).",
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
                "The first `new Child()` triggers steps 1 through 6, while the second `new Child()` skips steps 1 and 2. Warning: if `Parent()` calls an overridden method, `Child`'s version runs at step 4 before `Child`'s fields are initialized at step 5."
            },
            tradeoffs:
              "• **Instance initializer blocks `{}`:** Automatically run before every overloaded constructor, which reduces duplication.\n• **Pitfalls:** Overusing `{}` blocks makes constructor flow harder to trace—prefer chaining overloaded constructors via `this(...)` into one primary constructor.",
            usedInProduction:
              "Static analysis tools like SonarQube (rule S1699) flag calls to overridable methods inside constructors; production code marks constructor helpers `private` or `final` to avoid reading uninitialized subclass fields.",
            importantTakeaways: [
              "`static` blocks execute once per ClassLoader in top-to-bottom Parent-then-Child order.",
              "`super(...)` or `this(...)` must appear as the first statement in classic Java constructors, and you cannot use both in the same constructor.",
              "Never call an overridable method from a constructor because subclass fields have not been initialized yet."
            ],
            followUpQuestions: [
              {
                "question": "Why does `super(...)` have to be the first statement in classic Java constructors?",
                "answer": "It guarantees that the parent's fields and invariants are completely initialized before child constructors or instance fields read inherited state (Java 25 JEP 513 cautiously relaxes this to allow simple validation statements before `super()`)."
              },
              {
                "question": "What happens if a parent class only defines a parameterized constructor `Parent(int x)`?",
                "answer": "The compiler stops generating a default no-arg constructor, so every `Child` constructor must explicitly call `super(x)` or the code fails to compile."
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
              "Overriding an instance method lets a subclass keep or widen access (such as `protected` to `public`), never narrow it. In contrast, `static` methods and fields are only hidden, not overridden, so Java picks them using the variable's declared type.",
            whyItExists:
              "Assuming that `static` methods or fields behave polymorphically leads to confusing bugs where `ref.info()` runs the parent's version even though `ref` holds a child object. Also, narrowing a method's visibility in a subclass would break callers that already have permission to call it on the parent.",
            whatItIs:
              "Under inheritance, Java separates dynamic overriding from static hiding:\n\n1. **Visibility widening (Instance methods):** You can broaden access (`protected` to `public`), because any caller allowed to use `Base.greet()` can still use `Derived.greet()`. Narrowing (`public` to `protected`) fails to compile.\n2. **`private` methods are not inherited:** Declaring a `private` method with the same name in a child creates a completely separate method, not an override.\n3. **Method and Field Hiding (`static` & variables):** Fields (`label`) and `static` methods (`info()`) belong to the class declaration, not virtual dispatch. With `Base ref = new Derived()`, `ref.label` and `ref.info()` resolve at compile time to `Base`, while `ref.greet()` resolves at runtime to `Derived`.",
            mentalModel:
              "Instance methods ask the actual object in memory ('Who are you at runtime?'). Fields and `static` methods only look at the label on the reference variable ('What type did the compiler declare here?').",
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
                "Even though `ref` points to a `Derived` instance on the Heap, `ref.label` and `ref.info()` bind statically to `Base` at compile time, while `ref.greet()` dispatches dynamically to `Derived`."
            },
            tradeoffs:
              "• **Best practice:** Always call `static` methods using the class name (`Derived.info()`) instead of an object reference (`ref.info()`), because calling them on a reference hides which implementation actually runs.\n• **Design caution:** Avoid redeclaring fields with the same name in subclasses; it silently shadows the parent field and confuses readers.",
            usedInProduction:
              "Frameworks and libraries preserve Liskov Substitution by keeping or widening access modifiers on overridden hooks (`protected` in abstract templates widened to `public` in concrete beans).",
            importantTakeaways: [
              "Fields and `static` methods never participate in runtime polymorphism.",
              "Valid method overriding requires the same or wider access modifier, the same or covariant return type, and the same or narrower checked exceptions."
            ],
            followUpQuestions: [
              {
                "question": "What happens if you declare a `static` method in Child with the same signature as an instance method in Parent?",
                "answer": "It causes a compile error. Java forbids hiding an instance method with a `static` method, and forbids overriding a `static` method with an instance method."
              },
              {
                "question": "Can you reduce visibility when overriding a `protected` method to package-private?",
                "answer": "No—Java requires the overriding method to have the same or broader visibility (`protected` or `public`) so parent references always remain usable."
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
              "Compile-time polymorphism (method overloading) lets a class define multiple methods with the same name but different parameter lists. The compiler picks the exact method before runtime by checking exact match or widening, then autoboxing, then varargs.",
            whyItExists:
              "Mixing primitive types, wrapper classes (`Integer`), `null` literals, and varargs in overloaded APIs can cause unexpected method calls or sudden compile errors. Understanding the compiler's exact resolution order prevents ambiguous overloads when designing libraries.",
            whatItIs:
              "Method overloading allows two or more methods to share a name as long as their parameter count, types, or order differ—changing only the return type is never enough. When resolving `show(10)`, `javac` follows a strict 3-phase ladder:\n\n1. **Phase 1 — Exact Match or Primitive Widening:** Converts smaller primitives to larger ones with zero heap allocation (`int` widens to `long`, `float`, or `double`).\n2. **Phase 2 — Autoboxing and Upcasting:** Boxes primitives into wrappers (`int` to `Integer`) and walks up the class hierarchy (`Integer` -> `Number` -> `Object`). Note: Java never widens and boxes in one step (`int` cannot automatically become `Long`).\n3. **Phase 3 — Varargs:** Wraps arguments into an array (`int...`) only if Phases 1 and 2 find no match.\n4. **Specificity & Ambiguity:** For `ambig(null)`, `String` is more specific than `Object`, so `ambig(String)` wins. If two unrelated siblings (`String` and `Integer`) both match `null`, compilation fails with an ambiguity error.",
            mentalModel:
              "`javac` always picks the cheapest path for the CPU first: widening a 32-bit `int` into a 64-bit `long` costs zero heap memory (Phase 1), boxing an `Integer` allocates a Heap object (Phase 2), and building a varargs array (`new int[]{...}`) is the slowest last resort (Phase 3).",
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
                "Calling `show(10)` triggers `show(long)` because widening beats autoboxing. Calling `ambig(null)` picks `ambig(String)` because `String` is a subtype of `Object`—adding `ambig(Integer)` would create a tie and fail compilation."
            },
            tradeoffs:
              "• **Advantages:** Gives callers easy-to-use APIs like `Arrays.sort()` for every primitive and object type without inventing dozens of method names.\n• **Pitfalls:** Overloading a method with two different functional interfaces (such as `process(Runnable)` and `process(Supplier<String>)`) often causes lambda ambiguity errors at call sites.",
            usedInProduction:
              "`StringBuilder.append(...)` and `Collections.binarySearch(...)` use overloading for convenience, while SLF4J defines separate 1-arg, 2-arg, and varargs `log.info(...)` overloads to skip varargs array allocation on hot logging paths.",
            importantTakeaways: [
              "Return type alone is not part of the method signature and cannot distinguish overloaded methods.",
              "Java never performs primitive widening and autoboxing together in one implicit step (`int` will not match `Long`).",
              "Resolution priority: exact match -> widening -> autoboxing -> varargs."
            ],
            followUpQuestions: [
              {
                "question": "What happens when calling `foo(1, 2)` if both `foo(int, long)` and `foo(long, int)` exist?",
                "answer": "It fails to compile with an ambiguous method call error because neither overload is strictly more specific across both parameter positions."
              },
              {
                "question": "Can you overload a method by only changing generic type parameters like `void m(List<String>)` and `void m(List<Integer>)`?",
                "answer": "No. Type erasure turns both parameters into raw `List`, giving both methods the exact same erased signature `m(List)` and causing a compile error."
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
              "Yes, you can overload all of them. Because overloading only means defining multiple signatures with the same name and different parameter lists, the compiler resolves every call at compile time—though the JVM launches only `public static void main(String[] args)`.",
            whyItExists:
              "Developers often mix up overloading with overriding and wrongly assume `private`, `static`, or `final` methods cannot be overloaded. Knowing the distinction keeps APIs clean when offering multiple ways to construct an object or call a utility method.",
            whatItIs:
              "Overloading depends purely on parameter lists at compile time, not inheritance or runtime dispatch, so every method type supports it:\n\n1. **Constructors:** Providing `OverloadEverything()` and `OverloadEverything(String mode)` lets callers build objects with defaults or custom settings, chaining via `this(...)`.\n2. **`private` and `final` methods:** Locking a method from subclasses (`final`) or hiding it inside a class (`private`) does not stop that class from having two versions (`log(int)` and `log(String)`).\n3. **`static` methods:** Class-level methods can share a name across different parameter lists just like instance methods.\n4. **`main()`:** You can define `main(int customArg)` alongside `main(String[] args)`, though the JVM launcher always enters at `public static void main(String[] args)`.",
            mentalModel:
              "Overloading is like keeping two wrenches of different sizes (`wrench(Small)` and `wrench(Large)`) on your belt. Even if the toolbelt is locked (`final`) or private (`private`), it can still hold multiple sizes.",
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
                "Every overload compiles and runs cleanly. The JVM starts inside `main(String[] args)`, which calls `log(int)` and then explicitly invokes the overloaded `main(int)`."
            },
            tradeoffs:
              "• **Advantages:** Lets you offer convenient default overloads (`new RestTemplate()` vs `new RestTemplate(factory)`).\n• **Pitfalls:** Overloading a parent method in a subclass with a different parameter type (`Child.foo(String)` vs `Parent.foo(Object)`) creates an overload, not an override—always use `@Override` when you intend to override.",
            usedInProduction:
              "Constructor overloading is standard across Java and Spring libraries (`RestTemplate`, `ArrayList`) for optional defaults, switching to the Builder pattern once optional parameters exceed three or four fields.",
            importantTakeaways: [
              "You can legally overload `main`, `private`, `static`, `final` methods, and constructors.",
              "Always add `@Override` when you mean to override a parent method so the compiler catches accidental overloading."
            ],
            followUpQuestions: [
              {
                "question": "What happens if `private static void main(String[] args)` is defined instead of `public`?",
                "answer": "The file compiles without error, but running `java ClassName` fails at startup because the JVM requires the entry-point `main` method to be `public`."
              },
              {
                "question": "When should constructor overloading transition to the Builder Pattern?",
                "answer": "Switch to a Builder once a class has four or more optional parameters or multiple adjacent parameters of the same type (`String name, String email, String city`), avoiding telescoping constructors and swapped-argument bugs."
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
              "Runtime polymorphism lets a parent or interface reference call an overridden method based on the actual object created on the Heap, not the variable's declared type. The JVM resolves the target method at runtime using the object's virtual method table (vtable).",
            whyItExists:
              "Without dynamic dispatch, callers like `Checkout.finalPrice()` would need `if/else` or `instanceof` checks for every regional tax calculator, forcing edits to core code whenever a new region is added. Understanding how the JVM and JIT optimize virtual calls also clarifies why clean interfaces rarely hurt throughput.",
            whatItIs:
              "Dynamic method dispatch connects a call site to the right implementation in two stages:\n\n1. **At compile time:** `javac` checks that `tax(double)` exists on the declared type `TaxCalculator` and writes an `invokevirtual` instruction into the bytecode.\n2. **At runtime:** When `finalPrice(new EuTaxCalculator(), 100)` runs, the JVM follows the `calc` reference to the `EuTaxCalculator` object on the Heap, reads its hidden class pointer (`Klass`), looks up `tax()` in `EuTaxCalculator`'s **vtable** (a per-class lookup array of method pointers), and runs `amount * 0.20`.\n3. **Why it stays fast:** In HotSpot, if a call site mostly sees one or two implementations, the JIT compiler caches that target and even inlines the method body directly.",
            mentalModel:
              "Every object on the Heap wears an invisible ID badge (`Klass Pointer`) naming its real class. Calling `calc.tax()` reads the badge, looks up `tax()` in that class's directory (the vtable), and jumps straight to the right implementation.",
            internalWorking:
              "1. Every loaded class has a `vtable`—an array mapping each overridable method slot to a concrete memory address.\n2. When `EuTaxCalculator` overrides `tax()`, its `vtable` replaces the inherited `TaxCalculator::tax` slot with `EuTaxCalculator::tax`.\n3. For interface references, `javac` emits `invokeinterface`, and the JVM searches the class's interface table (`itable`).\n4. When HotSpot's C2 JIT notices a call site is monomorphic (only one concrete class seen at runtime), it inserts a fast class-pointer guard and inlines the method, eliminating virtual lookup overhead.",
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
                "`finalPrice` only depends on `TaxCalculator`, yet passing `UsTaxCalculator` prints `108.0` and passing `EuTaxCalculator` prints `120.0` because `calc.tax()` resolves dynamically via each object's runtime vtable."
            },
            tradeoffs:
              "• **Advantages:** Decouples callers from concrete implementations and lets you add new subclasses with zero changes to caller code.\n• **Limitations:** Megamorphic call sites (three or more implementations called in the same tight loop) prevent JIT inline caching and pay a small indirect pointer jump.",
            usedInProduction:
              "Spring dependency injection (`PaymentService` -> `StripePaymentService`) and JDK collection calls like `list.add()` (`ArrayList` vs `LinkedList`) run through `invokeinterface` and `invokevirtual` dynamic dispatch.",
            importantTakeaways: [
              "JVM method instructions: `invokestatic` (static), `invokespecial` (constructors, `private`, `super`), `invokevirtual` (classes), and `invokeinterface` (interfaces).",
              "Runtime polymorphism applies only to instance methods—never to fields or `static` methods."
            ],
            followUpQuestions: [
              {
                "question": "How is `invokeinterface` different from `invokevirtual` inside JVM bytecode?",
                "answer": "`invokevirtual` jumps straight to a fixed slot offset in a single-inheritance vtable, whereas classes can implement multiple interfaces in any order, requiring an interface table (`itable`) lookup plus JIT inline caching."
              },
              {
                "question": "Does declaring a method `final` improve runtime dispatch speed?",
                "answer": "Usually no—HotSpot's C2 JIT automatically devirtualizes and inlines non-overridden hot methods using Class Hierarchy Analysis (CHA), though `final` still communicates design intent clearly."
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
              "To override a method, match its name and parameter list exactly, return the same type or a subtype (covariant return), keep or widen the access modifier, and throw the same, narrower, or fewer checked exceptions. Unchecked exceptions have no restriction.",
            whyItExists:
              "Any caller holding a `DocumentReader` reference relies on three promises: who can call `read()`, what type it returns (`Object`), and which checked exceptions must be caught (`IOException`). Every overriding rule prevents a subclass from breaking those caller expectations at runtime (Liskov Substitution).",
            whatItIs:
              "Java enforces four rules whenever a subclass like `JsonDocumentReader` overrides a parent method like `DocumentReader.read()`:\n\n1. **Identical Signature:** The method name and parameter types must match exactly. Changing a parameter type creates an overload instead of an override.\n2. **Covariant Return Type:** The return type must be identical or a subtype of the parent's return type (changing `Object` to `String` is legal because every `String` is an `Object`).\n3. **Same or Wider Access:** You can broaden visibility (`protected` to `public`), but narrowing (`protected` to `private`) fails to compile.\n4. **Checked Exception Compatibility:** You may throw fewer checked exceptions or narrower subtypes (`IOException` -> `FileNotFoundException`), never broader checked ones like `Exception`. Unchecked `RuntimeException`s can always be added.",
            mentalModel:
              "Think of overriding as a service upgrade contract: you are allowed to deliver a more specific product (covariant return), be easier to reach (wider access), and report fewer failure types (narrower checked exceptions)—never worse.",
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
                "All three changes (`protected` to `public`, `Object` to `String`, and `IOException` to `FileNotFoundException`) compile cleanly because callers expecting `DocumentReader` can handle them safely."
            },
            tradeoffs:
              "• **Advantages:** Covariant returns eliminate tedious type casts when working directly with subclasses.\n• **Limitations:** Covariant return types apply only to reference types, not primitives—overriding a `long` return with `int` causes a compile error.",
            usedInProduction:
              "Covariant return types are widely used in fluent builders (`SubBuilder.name()` returning `SubBuilder` instead of `BaseBuilder`) and custom `clone()` methods returning the concrete class instead of `Object`.",
            importantTakeaways: [
              "Covariant return types work for object references (`Object` -> `String`), never primitives (`double` -> `int`).",
              "Unchecked exceptions (`RuntimeException`, `Error`) can always be added to an overriding method.",
              "Always annotate overrides with `@Override` so accidental signature typos fail immediately at compile time."
            ],
            followUpQuestions: [
              {
                "question": "Does `@Override` change runtime bytecode behavior?",
                "answer": "No—`@Override` has `SOURCE` retention and is stripped after compilation. It tells `javac` to verify you actually overrode a parent method, catching silent typos like `equals(MyClass)` instead of `equals(Object)`."
              },
              {
                "question": "Why can an overriding method return a subclass (`String` instead of `Object`), yet NOT accept a superclass parameter (`Object` instead of `String`)?",
                "answer": "In Java, changing any parameter type turns the method into a separate overload rather than an override, leaving the original parent method un-overridden."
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
              "`private` methods are invisible to subclasses, `static` methods belong to the class rather than an object, `final` methods are locked from change, and constructors initialize their own class. None of them participate in runtime virtual dispatch, so overriding cannot happen.",
            whyItExists:
              "Assuming a `private` or `static` method in a subclass overrides the parent creates silent bugs where Java keeps running the parent's implementation instead. Knowing which bytecode binding each modifier triggers helps you lock down critical logic safely.",
            whatItIs:
              "Four distinct language and JVM rules explain why these constructs cannot be overridden:\n\n1. **`private` methods:** Subclasses cannot see a parent's `private` method, so writing the same method name in `CustomSecurity` creates an unrelated method. Inside `SecurityBase.run()`, `auditInternal()` compiles to `invokespecial` and always calls `SecurityBase`'s copy.\n2. **`static` methods:** Static methods belong to the class, not an instance (`invokestatic`). Declaring `version()` in `CustomSecurity` hides `SecurityBase.version()` rather than overriding it.\n3. **`final` methods:** Explicitly forbid overriding at compile time so subclasses cannot alter critical logic like `verifyToken()`.\n4. **Constructors:** Have the same name as their own class and initialize that class (`SecurityBase()` vs `CustomSecurity()`). Subclasses chain to them with `super()`, never override them.",
            mentalModel:
              "`private` is a secret kept inside one class; `static` is a class-wide billboard; `final` is welded shut by design; and a constructor is a birth certificate tied to one specific class name.",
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
                "Even on a `CustomSecurity` instance, `run()` prints `\"Base private\"` because `SecurityBase` bound `auditInternal()` directly to itself via `invokespecial`."
            },
            tradeoffs:
              "• **Advantages:** Marking skeleton workflow methods `final` (the Template Method pattern) prevents subclasses from accidentally breaking security checks or transaction boundaries.\n• **Caution:** Overusing `final` on every method in an extensible library can make mocking or subclassing harder for callers.",
            usedInProduction:
              "`java.lang.Object.getClass()`, `Object.wait()`, and `java.lang.String` (a `final` class) lock down core methods so untrusted subclasses cannot tamper with object identity, locking, or string immutability.",
            importantTakeaways: [
              "Never put `@Override` on a `static` or `private` method—the compiler immediately rejects it.",
              "Methods called inside a constructor should always be `private` or `final` so a subclass cannot override them and run on uninitialized fields."
            ],
            followUpQuestions: [
              {
                "question": "Can an abstract method be marked `final` or `private` or `static`?",
                "answer": "No. An abstract method exists specifically to be overridden by a subclass, which directly conflicts with `final` (no override), `private` (invisible to subclasses), and `static` (bound to the class)."
              },
              {
                "question": "Can a `final` class contain non-final methods?",
                "answer": "Yes—though every method in a `final` class is already non-overridable in practice because no class can extend a `final` class."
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
              "Overloading picks the method signature at compile time using declared variable types, while overriding picks the implementation at runtime using the actual Heap object. When mixed, the compiler locks the signature first, and the JVM dispatches its overrides at runtime.",
            whyItExists:
              "Mixing overloaded and overridden methods in a subclass frequently surprises developers when a specialized overload (like `check(Dog)`) is skipped at runtime. Knowing that Java dispatches dynamically only on the receiver object, not on method arguments, prevents subtle polymorphism bugs.",
            whatItIs:
              "Tracing `Vet vet = new SpecialistVet(); Animal pet = new Dog(); vet.check(pet);` shows how Java's two-step dispatch works:\n\n1. **Step 1 — Compile-time signature lock (Overloading):** `javac` looks only at the declared variable types (`Vet` for `vet` and `Animal` for `pet`). Since `Vet` only has `check(Animal)`, the compiler locks the target signature to `Vet::check(Animal)`.\n2. **Step 2 — Runtime implementation lookup (Overriding):** At runtime, the JVM checks the actual object behind `vet` (`SpecialistVet`) and looks up `check(Animal)` in its vtable.\n3. **Why `check(Dog)` never runs:** `SpecialistVet.check(Dog)` has a different parameter list, so it is an overload, not an override of `check(Animal)`—meaning it is never considered at runtime.",
            mentalModel:
              "`javac` writes the exact method name and parameter type on a sealed envelope (`check(Animal)`). At runtime, the delivery driver checks which real object lives at `vet`'s Heap address (`SpecialistVet`) and delivers that envelope—ignoring any other mailbox labeled `check(Dog)`.",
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
                "Because `vet` is declared as `Vet` and `pet` is declared as `Animal`, `javac` binds the call to `check(Animal)`. At runtime, dynamic dispatch runs `SpecialistVet`'s override of `check(Animal)`, never `check(Dog)`."
            },
            tradeoffs:
              "• **Single Dispatch:** Java dispatches dynamically only on the receiver object (`vet`), which keeps method calls fast and predictable.\n• **Double Dispatch:** When behavior genuinely depends on the runtime types of both the receiver and the argument, use the **Visitor Design Pattern** (or Java 21 pattern-matching `switch`).",
            usedInProduction:
              "Compiler AST walkers (`javax.lang.model`), JSON serializers, and rule engines use the Visitor pattern to achieve double dispatch across two polymorphic type hierarchies.",
            importantTakeaways: [
              "Overload resolution uses declared compile-time parameter types (`pet` is `Animal`, not `Dog`).",
              "Overriding dispatch uses the actual runtime receiver object (`vet` is `SpecialistVet`)."
            ],
            followUpQuestions: [
              {
                "question": "How do you achieve true Double Dispatch (runtime dispatch on BOTH receiver and argument) in Java?",
                "answer": "Use the **Visitor Pattern**: calling `element.accept(visitor)` dispatches on the runtime type of `element`, and inside `accept`, calling `visitor.visit(this)` dispatches on the runtime type of `visitor`."
              },
              {
                "question": "Why did `Animal a = new Dog(); a.bark();` fail to compile if `bark()` exists only on `Dog`?",
                "answer": "`javac` validates method calls strictly against the declared reference type (`Animal`), not the runtime object created with `new`."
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
              "Yes, an abstract class can have constructors. Even though you cannot call `new` on it directly, every subclass runs that constructor via `super(...)` to validate and initialize shared fields before the child's own fields are set up.",
            whyItExists:
              "Related classes often share mandatory configuration state—like a `baseUrl` or `timeoutMs`—that must be validated before any method runs. Putting a constructor in an abstract class enforces those rules in one place, whereas an interface cannot store per-instance fields at all.",
            whatItIs:
              "Even without direct instantiation, abstract class constructors execute through constructor chaining and remain vital whenever shared state is needed:\n\n1. **How instantiation works:** When you call `new StripeHttpClient()`, its constructor calls `super(\"https://api.stripe.com\", 3000)`, which runs `BaseHttpClient`'s validation (`timeoutMs > 0`) and sets `baseUrl` and `timeoutMs`.\n2. **Shared instance state:** Abstract classes can store `private` or `protected` instance fields; interfaces can only store `public static final` constants.\n3. **Template Method control:** Making `call(String path)` `final` locks down logging and retries while forcing subclasses to implement only the `protected abstract String executeCall(String path)` hook.\n4. **Access control:** Abstract classes support `protected` and package-private members, whereas interface contract methods are `public`.",
            mentalModel:
              "You cannot buy an unfinished car chassis (`abstract class BaseHttpClient`), yet the factory still runs the chassis assembly and safety check (`BaseHttpClient(...)`) before bolting on the `StripeHttpClient` body.",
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
                "`StripeHttpClient` delegates shared validation and field setup to `BaseHttpClient`'s constructor via `super(...)`, while `call()` guarantees logging runs before `executeCall()`."
            },
            tradeoffs:
              "• **Abstract Class:** Ideal for sharing instance fields, constructors, and `protected` template workflows, but restricts subclasses to extending only one parent.\n• **Interface:** Ideal for defining capabilities across unrelated classes (`Comparable`, `AutoCloseable`) because a class can implement many interfaces.",
            usedInProduction:
              "`java.util.AbstractList`, Spring's `AbstractPlatformTransactionManager`, and `OncePerRequestFilter` all use abstract classes with constructors, shared fields, and template methods.",
            importantTakeaways: [
              "Interfaces cannot have constructors or per-instance fields; abstract classes can have both.",
              "Every abstract class constructor runs during subclass instantiation via `super(...)`."
            ],
            followUpQuestions: [
              {
                "question": "Can an `abstract class` exist with zero `abstract` methods?",
                "answer": "Yes—marking a class `abstract` prevents callers from instantiating it directly (`new BaseHelper()`) while still letting subclasses inherit its concrete methods (`HttpServlet` is a classic example)."
              },
              {
                "question": "Can a concrete subclass skip implementing an abstract parent's methods?",
                "answer": "Only if that subclass is also declared `abstract`, passing the obligation down to its own concrete children."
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
              "Java 7 interfaces allowed only abstract methods and constants. Java 8 added `default` methods for backward-compatible upgrades and `static` factories, and Java 9 added `private` helper methods so `default` methods can share logic without polluting the public API.",
            whyItExists:
              "Before Java 8, adding a single new method to a popular interface like `Collection` broke every existing implementation in the world that didn't override it. Backward-compatible evolution required a way to ship new interface methods with built-in fallback behavior and clean internal helpers.",
            whatItIs:
              "Each Java release expanded what interfaces can hold while keeping them stateless contracts:\n\n1. **Java 7 (Pure contracts):** Only `public abstract` methods and `public static final` constants were permitted.\n2. **Java 8 (`default` & `static` methods):** Added `default` methods with concrete bodies (like `validateMasked()` or `Collection.stream()`) so existing classes automatically inherit new features without breaking compilation. Also added `static` factory and utility methods right on the interface (`PaymentValidator.basic()`, `List.of()`).\n3. **Java 9 (`private` & `private static` methods):** Let multiple `default` or `static` methods inside an interface share validation logic (`isValidFormat()`, `isNotBlank()`) without exposing those internal helpers as `public`.",
            mentalModel:
              "`default` is an automatic over-the-air software update pushed to existing implementations; `static` is a built-in toolkit attached to the interface name; `private` is internal wiring tucked safely behind the cover.",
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
                "Without Java 9 `private` helpers, `isValidFormat` would have to be exposed as a `public default` method (cluttering callers' autocomplete) or moved into a separate utility class."
            },
            tradeoffs:
              "• **Advantages:** Interfaces can evolve safely across major library versions and bundle factory helpers alongside the contract.\n• **Limitations:** `default` methods still cannot store instance state (`this.count++`) and cannot override `java.lang.Object` methods (`equals`, `hashCode`, `toString`).",
            usedInProduction:
              "`java.util.Comparator` uses `static` builders (`Comparator.comparing`), `default` combinators (`thenComparing`, `reversed`), and clean composition across modern Java codebases.",
            importantTakeaways: [
              "Interface fields are always `public static final` constants, regardless of Java version.",
              "Java 9 `private` interface methods eliminate code duplication between `default` and `static` methods without exposing internals."
            ],
            followUpQuestions: [
              {
                "question": "Why can an interface NOT define `default boolean equals(Object o)`?",
                "answer": "Java forbids `default` methods from overriding `Object` methods (`equals`, `hashCode`, `toString`) so class-based identity rules always win cleanly without interface conflicts."
              },
              {
                "question": "Are `static` methods inside an Interface inherited by implementing classes?",
                "answer": "No. Interface `static` methods belong only to the interface itself (`PaymentValidator.basic()`) and cannot be called on an implementing class or instance."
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
              "A normal interface defines a multi-method contract, a functional interface declares exactly one abstract method so it can be used with lambdas, and a marker interface has zero methods to tag a capability at compile time or with `instanceof`.",
            whyItExists:
              "Choosing the right interface style keeps extensible systems clean: multi-method contracts decouple service providers like payment gateways, single-method interfaces let callers pass lightweight lambda rules, and marker interfaces enforce capability checks directly through Java's type system.",
            whatItIs:
              "Java uses three distinct interface patterns, all working together in the `CheckoutService` example:\n\n1. **Normal Interface (`PaymentGateway`):** Defines a multi-method behavioral contract (`name()`, `charge(...)`) so you can swap Stripe, PayPal, or Razorpay implementations without changing `CheckoutService`.\n2. **Functional Interface (`@FunctionalInterface FeeCalculator`):** Contains a single abstract method (`calculateFeeCents`), allowing callers to pass a concise lambda like `amt -> amt / 100` directly into `checkout(...)`.\n3. **Marker Interface (`AuditTracked`):** Declares zero methods (`Serializable`, `Cloneable`, `RandomAccess`). It acts as a type-level tag checked at compile time in method parameters or at runtime with `instanceof`.",
            mentalModel:
              "A normal interface is a multi-button TV remote; a functional interface is a single push-button trigger (a lambda); a marker interface is a VIP wristband checked at the door (`instanceof AuditTracked`).",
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
                "`CheckoutService` routes charges to any injected `PaymentGateway` by name, accepts dynamic fee strategies via the `@FunctionalInterface` `FeeCalculator`, and tags every gateway as `AuditTracked`."
            },
            tradeoffs:
              "• **Marker Interfaces vs Annotations:** Unlike `@Entity` annotations, marker interfaces participate in static type checking—so a method can require `save(AuditTracked item)` at compile time.\n• **When to avoid markers:** For purely declarative metadata (like JSON field names or DB table mappings), prefer annotations.",
            usedInProduction:
              "`Collections.binarySearch()` checks `if (list instanceof RandomAccess)` (a JDK marker interface) to switch between O(1) indexed access on `ArrayList` and sequential traversal on `LinkedList`.",
            importantTakeaways: [
              "A `@FunctionalInterface` may still have any number of `default`, `static`, `private`, or `Object`-overriding methods alongside its single abstract method.",
              "Prefer annotations for declarative metadata, and use marker interfaces only when you want compile-time parameter type enforcement."
            ],
            followUpQuestions: [
              {
                "question": "Why does Java 8 allow `Comparator` (`equals(Object)` + `compare(T,T)`) to carry `@FunctionalInterface` even though it declares TWO abstract methods?",
                "answer": "Abstract methods that redeclare public `java.lang.Object` methods (like `equals`, `hashCode`, or `toString`) do not count toward the Single Abstract Method limit."
              },
              {
                "question": "Can an empty marker interface still add compile-time type safety over an `@Annotation`?",
                "answer": "Yes—a method signature can enforce `void persist(AuditTracked item)` at compile time, whereas annotations can only be inspected via runtime reflection or annotation processors."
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
              "Association means independent objects collaborate with each other. Aggregation is a weak HAS-A ownership where the child outlives the parent (`Department` and `Teacher`), while Composition is a strict PART-OF ownership where destroying the parent destroys its children (`House` and `Room`).",
            whyItExists:
              "Confusing Aggregation with Composition causes serious data-loss bugs in Object-Relational Mapping (JPA/Hibernate) and memory management. If you accidentally configure cascade deletion on a shared Aggregation, deleting a `Department` or `Order` could wipe out independent `Teacher` or `Customer` rows.",
            whatItIs:
              "All three represent relationships between objects, ordered from weakest to strongest lifecycle ownership:\n\n1. **Association (Uses / Collaborates):** Two independent objects interact without owning each other—for example, a `Doctor` treats a `Patient`, or a `Service` calls a `Repository`.\n2. **Aggregation (Weak HAS-A):** One object holds references to existing objects created outside it. `Department` receives a `List<Teacher>` via its constructor; if `Department` closes, those `Teacher` objects keep existing.\n3. **Composition (Strong PART-OF):** The parent creates and exclusively owns its children. `House` instantiates `new Room(name)` privately; when `House` is destroyed, its `Room` instances have no independent existence and are garbage-collected with it.",
            mentalModel:
              "Passengers and a taxi are Association. A library and its books are Aggregation (closing one branch moves the books elsewhere). A human body and its heart are Composition (the parts belong strictly to that single whole).",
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
                "`Department` receives `Teacher` objects from outside (Aggregation), whereas `House` creates `Room` objects inside a `private` inner class so no external reference can outlive the `House` (Composition)."
            },
            tradeoffs:
              "• **Aggregation:** Keeps entities reusable across parents, though you must guard against outside code mutating shared collections.\n• **Composition:** Simplifies cleanup and enforces strict invariants, but attaching `CascadeType.REMOVE` to the wrong relationship causes accidental mass deletions.",
            usedInProduction:
              "In e-commerce JPA models, `Order -> OrderLineItem` uses Composition (`CascadeType.ALL, orphanRemoval = true`), whereas `Order -> Customer` uses Association/Aggregation so canceling or deleting a draft order never deletes the customer.",
            importantTakeaways: [
              "Always check whether a child can exist independently before enabling `CascadeType.REMOVE` or `orphanRemoval` in JPA.",
              "Both Aggregation and Composition are specialized forms of Association expressed through `HAS-A` fields."
            ],
            followUpQuestions: [
              {
                "question": "How should JPA cascade attributes differ between Composition and Aggregation?",
                "answer": "Use `CascadeType.ALL` with `orphanRemoval = true` for strict Composition (`Order -> OrderLineItem`), and omit `CascadeType.REMOVE` on shared Aggregation (`Department -> Teacher`)."
              },
              {
                "question": "In UML Class Diagrams, which diamond symbol represents Composition vs Aggregation?",
                "answer": "A filled black diamond (`♦`) on the parent side represents Composition; a hollow white diamond (`◇`) represents Aggregation."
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
              "Cohesion measures how focused a class's responsibilities are—high cohesion means doing one cohesive job well. Coupling measures how heavily classes depend on each other's concrete details—loose coupling relies on interfaces so implementations swap easily.",
            whyItExists:
              "When one class handles SQL queries, HTTP calls, and email formatting together (low cohesion) and hardcodes `new MySqlRepo()` inside business logic (tight coupling), every small change risks breaking unrelated features and makes isolated unit testing nearly impossible.",
            whatItIs:
              "Good object-oriented architecture aims for **High Cohesion** inside each class and **Loose Coupling** between classes:\n\n1. **High Cohesion (Focused responsibility):** Every field and method in a class supports one clear job. Splitting persistence into `PaymentRepo` and notifications into `ReceiptMailer` keeps `CleanCheckoutService` small and readable (matching SOLID's Single Responsibility Principle).\n2. **Loose Coupling (Interface boundaries):** `CleanCheckoutService` accepts `PaymentRepo` and `ReceiptMailer` interfaces via its constructor rather than calling `new MySqlPaymentRepo()`. You can swap MySQL for Postgres or inject fake mocks in unit tests without editing `CleanCheckoutService` (matching Dependency Inversion).",
            mentalModel:
              "High Cohesion is a dedicated kitchen blender designed specifically to blend smoothly. Tight Coupling is soldering your toaster directly into the house wiring; Loose Coupling is plugging it into a standard wall outlet so you can swap appliances anytime.",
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
                "Moving storage into `PaymentRepo` and emails into `ReceiptMailer` gives each type one clear job (high cohesion) and lets tests pass mock implementations into `CleanCheckoutService` (loose coupling)."
            },
            tradeoffs:
              "• **Advantages:** Smaller classes, safer edits, and fast unit tests without booting real databases or mail servers.\n• **Pitfalls:** Over-decoupling trivial pure helpers (creating interfaces for classes like `MathUtils` or one-off value objects) adds extra wrapper layers with zero practical benefit.",
            usedInProduction:
              "Spring Boot applications rely on constructor-injected interfaces between `@RestController`, `@Service`, and `@Repository` layers to maintain loose coupling across services and test suites.",
            importantTakeaways: [
              "Always aim for High Cohesion within classes and Loose Coupling between modules.",
              "Single Responsibility Principle (SRP) drives High Cohesion; Dependency Inversion Principle (DIP) drives Loose Coupling."
            ],
            followUpQuestions: [
              {
                "question": "How do Spring's `@Component` / `@Autowired` reduce coupling?",
                "answer": "Spring wires concrete beans into interface parameters via constructor injection, so business services never call `new ConcreteImplementation()` or care whether a production client or test stub is injected."
              },
              {
                "question": "What is 'Temporal Coupling' in Java classes?",
                "answer": "Temporal coupling occurs when callers must invoke methods in a hidden required order—like `init()`, then `configure()`, then `start()`. Fix it by requiring setup arguments in the constructor or a Builder."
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
              "Implementing `Cloneable` lets `Object.clone()` copy an object's fields bitwise as a shallow copy. Because `Cloneable` bypasses constructors and clashes with `final` fields, modern Java prefers copy constructors or static `copyOf()` factories.",
            whyItExists:
              "Relying on `Object.clone()` for custom classes causes subtle shallow-copy bugs where the clone and original accidentally share the same mutable `List`, and prevents reassigning `final` fields during deep copying. Copy constructors avoid these design flaws while preserving validation.",
            whatItIs:
              "Understanding why `Cloneable` fell out of favor comes down to comparing its mechanics against copy constructors:\n\n1. **How `Object.clone()` works:** `Cloneable` is an empty marker interface. Without it, calling `super.clone()` throws `CloneNotSupportedException`. With it, the JVM allocates a new object and copies every field bit-for-bit.\n2. **Shallow vs Deep Copy problem:** Copying field references bit-for-bit means `original.items` and `cloned.items` point to the *exact same* `ArrayList` in memory unless you manually clone `items` afterward.\n3. **`final` field conflict:** Because `super.clone()` already copied the `final` reference, Java forbids reassigning `cloned.items = new ArrayList<>(...)` inside `clone()`.\n4. **Why Copy Constructors win:** A copy constructor like `CartSnapshot(CartSnapshot other)` runs normal validation, works naturally with `final` fields, avoids checked exceptions, and builds a fresh `new ArrayList<>(other.items)` cleanly.",
            mentalModel:
              "`super.clone()` is like duplicating a car by hotwiring it without running safety inspections (constructors). A copy constructor walks cleanly through the front door with full validation and fresh `final` parts.",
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
                "With `final List<String> items`, `super.clone()` cannot cleanly replace the copied list reference, whereas the `CartSnapshot(CartSnapshot other)` copy constructor copies `items` into a fresh `ArrayList` while keeping `items` `final`."
            },
            tradeoffs:
              "• **Copy Constructors / Static Factories:** Work seamlessly with `final` fields, enforce invariants, and avoid `CloneNotSupportedException`.\n• **Where `clone()` still shines:** Raw Java arrays (`int[] copy = arr.clone()`) natively produce fast, type-safe copies with no checked exceptions.",
            usedInProduction:
              "The JDK itself uses copy constructors and static factories everywhere—such as `new ArrayList<>(collection)`, `new HashMap<>(map)`, and `List.copyOf(collection)`—instead of `.clone()`.",
            importantTakeaways: [
              "`array.clone()` is fast and idiomatic for arrays, but avoid `Cloneable` on custom domain classes.",
              "`Object.clone()` performs a shallow copy by default, sharing nested mutable objects unless copied manually."
            ],
            followUpQuestions: [
              {
                "question": "If `Object.clone()` is `protected`, why do classes implement `Cloneable` AND override `public Object clone()`?",
                "answer": "`Cloneable` has zero methods—it only tells `Object.clone()` not to throw `CloneNotSupportedException`. Overriding `clone()` as `public` is required so external callers can actually invoke it."
              },
              {
                "question": "How do you deep-copy an entire complex object graph cleanly?",
                "answer": "Write explicit copy constructors or static factories that recursively copy mutable child objects (fastest and safest), or reconstruct immutable structures; avoid Java Serialization cloning due to performance and security risks."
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
              "`java.lang.Object` defines 11 core methods for equality, hashing, string display, reflection, cloning, and thread locking. Overriding `equals()` without `hashCode()` breaks `HashMap` and `HashSet`, causing lookups for equal keys to check the wrong bucket and return `null`.",
            whyItExists:
              "Forgetting `hashCode()` when overriding `equals()` is a classic production bug in Java collections and Hibernate/JPA `@ManyToMany` sets. Items appear to vanish from maps or produce duplicate rows because hash-based lookups never inspect objects whose hash codes disagree.",
            whatItIs:
              "**1. All 11 `java.lang.Object` methods grouped by role:**\n• **Identity & Comparison:** `equals(Object)`, `hashCode()`, `toString()`\n• **Metadata & Copying:** `getClass()`, `clone()`\n• **Thread Synchronization:** `wait()`, `wait(long)`, `wait(long, int)`, `notify()`, `notifyAll()`\n• **Deprecated cleanup:** `finalize()` (deprecated for removal)\n\n**2. Tracing the `equals()` / `hashCode()` bug:**\n1. `rates.put(new BrokenKey(\"USD\"), 1)` calls `Object.hashCode()`, which returns a default identity hash (say, `412`), placing the entry in bucket #4.\n2. `rates.get(new BrokenKey(\"USD\"))` creates a second `BrokenKey` instance whose inherited `Object.hashCode()` returns a different number (say, `987`), sending `HashMap` to bucket #9.\n3. Because bucket #9 is empty, `HashMap` never even calls `equals()` and returns `null`.",
            mentalModel:
              "`hashCode()` chooses which filing cabinet drawer to open; `equals()` checks the folders inside that drawer. Overriding `equals()` without updating `hashCode()` files twin invoices into Drawer #4 and then searches Drawer #9—you will never find the match.",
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
                "Even though both `BrokenKey(\"USD\")` objects return `true` for `equals()`, their distinct `Object.hashCode()` values land in different `HashMap` buckets, so `get()` returns `null`. A Java `record` like `FixedCurrencyKey` generates both methods consistently."
            },
            tradeoffs:
              "• **Value objects:** Using `Objects.equals()` and `Objects.hash()` (or Java `record`) keeps the contract bug-free.\n• **JPA Entities:** Avoid basing `hashCode()` on a database-generated `@Id` if entities are added to a `HashSet` *before* saving—when the ID changes from `null` to `42`, the hash code changes and the entity gets lost in the set.",
            usedInProduction:
              "In Hibernate/JPA applications, mismatched `equals()` and `hashCode()` on `Set<OrderItem>` associations frequently causes silent duplicate inserts or failed `remove()` operations.",
            importantTakeaways: [
              "If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` must also be `true`.",
              "Two unequal objects may share the same `hashCode()` (a hash collision), though good distribution avoids `O(N)` bucket scans.",
              "`wait()`, `notify()`, and `notifyAll()` live on `Object` because every Java object carries an intrinsic monitor lock."
            ],
            followUpQuestions: [
              {
                "question": "Why does `getClass()` vs `instanceof` matter when writing `equals()`?",
                "answer": "`instanceof` allows a subclass to equal a superclass (which can break symmetry if the subclass adds extra fields), whereas `getClass() != o.getClass()` enforces strict same-class equality—just watch out for Hibernate runtime proxies, where `instanceof` or `Hibernate.getClass()` is safer."
              },
              {
                "question": "How does `Objects.hash(a, b)` work and does it allocate varargs arrays?",
                "answer": "Yes—`Objects.hash(a, b)` boxes primitives and allocates a small `Object[]` array per call. On ultra-hot paths, compute `31 * Objects.hashCode(a) + Objects.hashCode(b)` directly (though C2 Escape Analysis often eliminates the array anyway)."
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
              "Calling an overridden method from a parent constructor runs child code before child fields are initialized. Downcasting an incompatible parent object throws `ClassCastException` unless guarded by `instanceof`, and `null instanceof Type` safely returns `false`.",
            whyItExists:
              "Mixing inheritance, constructors, type casts, and `null` references causes subtle zero-value bugs and runtime crashes in production code. Tracing how the JVM executes each step ensures safe object setup and casting.",
            whatItIs:
              "Here is the exact step-by-step trace behind each of the three traps in `OopTraps`:\n\n1. **Trap 1 — Constructor Virtual Call (`new Circle()`):**\n   • `Circle()` calls `super()`, entering `Shape()` first.\n   • `Shape()` invokes `draw()`, which dynamically dispatches to `Circle.draw()` because the object on the Heap is a `Circle`.\n   • Because `Circle`'s `private int radius = 5;` initializer has not executed yet, `radius` still holds its zeroed default, printing `Circle radius=0`.\n2. **Trap 2 — Unsafe Downcasting (`ClassCastException`):**\n   • Writing `Circle c = (Circle) new Shape();` compiles because `Circle` is a subtype of `Shape`, but crashes at runtime with `ClassCastException` because the Heap object is a plain `Shape`.\n   • Guarding with Java 16+ pattern matching `if (s1 instanceof Circle c)` checks the runtime type safely before binding `c`.\n3. **Trap 3 — `null instanceof Shape`:**\n   • `instanceof` checks if a live object is an instance of a type. When the reference is `null`, there is no object on the Heap, so Java safely evaluates to `false` without throwing `NullPointerException`.",
            mentalModel:
              "Upcasting (`Shape s = new Circle()`) widens your view and is always safe. Downcasting (`(Circle) s`) narrows your view—so the JVM inspects the object's real runtime type tag first and refuses if it is only a `Shape`.",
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
                "Trap 1 prints `Circle radius=0` because `Shape()` calls `Circle.draw()` before `radius = 5` runs. Trap 2 safely enters the `else` branch, and Trap 3 prints `false` with no exception."
            },
            tradeoffs:
              "• **Safe narrowing:** Pattern matching (`instanceof Circle c` and Java 21 `switch`) eliminates unsafe manual casts.\n• **Design caution:** Long `if/else instanceof` chains across open hierarchies signal missing polymorphism—prefer polymorphic methods or `sealed` types with exhaustive `switch`.",
            usedInProduction:
              "Exception translators and event handlers use pattern matching—such as `if (ex instanceof SQLException sqlEx && sqlEx.getErrorCode() == 1062)`—to inspect and cast safely in a single check.",
            importantTakeaways: [
              "Never call overridable methods inside a constructor—only call `private` or `final` helpers.",
              "`null instanceof AnyType` always evaluates to `false` without throwing `NullPointerException`.",
              "Always protect downcasts with pattern-matching `instanceof` or an exhaustive Java 21 `switch`."
            ],
            followUpQuestions: [
              {
                "question": "Why does `Parent p = new Child();` require explicit casting back to `(Child) p`?",
                "answer": "Upcasting is always safe because every `Child` is a `Parent`. Downcasting might fail at runtime if `p` actually holds a different subclass (`OtherChild`), so Java requires an explicit check or cast."
              },
              {
                "question": "How does Java 21 `switch` pattern matching eliminate `ClassCastException` chains?",
                "answer": "Using `switch (shape) { case Circle c -> ...; case Rect r when r.w() > 0 -> ...; }` combines type checking, safe variable binding, and compile-time exhaustiveness checks on `sealed` hierarchies."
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
