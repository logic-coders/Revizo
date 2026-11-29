import { Category } from "@/types";

export const coreFundamentalsCategory: Category = {
  id: "jc-fundamentals",
  title: "Core Java, OOP & Generics",
  icon: "🔤",
  subTopics: [
    {
      id: "oop-pillars-contracts",
      title: "OOP Pillars, Interfaces & Object Contract",
      questions: [
        {
          id: "jc-core-1",
          question: "What are the 4 pillars of OOP in Java, and why should you favor Composition over Inheritance?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The 4 OOP pillars are Encapsulation (hiding internal state), Abstraction (showing only essential behavior), Inheritance (reusing/extending parent behavior via IS-A), and Polymorphism (one interface, many runtime forms). Prefer Composition (HAS-A) over Inheritance because inheritance locks you into a parent's internal changes (fragile base class), while composition swaps behavior cleanly at runtime.",
            mentalModel: "Inheritance is like a genetic family tree — you are stuck with whatever traits your parents pass down, even the ones you don't want. Composition is like building a car from swappable parts (HAS-A engine, HAS-A braking system) — you can upgrade an electric motor without rebuilding the whole frame.",
            whatItIs: "• **Encapsulation**: Bundling data (`private` fields) and methods together so callers only change state through validated methods (getters/setters or domain methods).\n\n• **Abstraction**: Hiding complex step-by-step details behind simple interfaces or abstract classes (you call `payment.pay()`, without knowing whether Stripe or PayPal runs underneath).\n\n• **Inheritance (`IS-A`)**: A child class extends a parent class (`Dog extends Animal`) to reuse code — limited in Java to single class inheritance.\n\n• **Polymorphism (`Many Forms`)**:\n  - **Compile-time (Overloading)**: Same method name, different parameter types or counts.\n  - **Runtime (Overriding)**: Parent reference (`Animal a = new Dog()`) calls the child's overridden method via JVM dynamic dispatch.\n\n• **Why Favor Composition (`HAS-A`)**:\n  - Parent changes can silently break subclasses (**Fragile Base Class problem**).\n  - Composition lets you swap collaborators via constructor injection (making unit testing and mocking effortless).",
            whyItExists: "Large enterprise applications evolve constantly. Deep inheritance trees become rigid and untestable, whereas composition (the backbone of Spring Dependency Injection and Strategy patterns) keeps modules loosely coupled.",
            flowDiagram: {
              title: "Composition (HAS-A) vs Inheritance (IS-A) Dispatch Flow",
              subtitle: "How polymorphism works cleanly with swappable composed dependencies",
              phase1Label: "PHASE 1: OBJECT WIRING & METHOD CALL",
              steps: [
                {
                  step: 1,
                  icon: "🧩",
                  title: "Inject Collaborator via Interface",
                  desc: "OrderService receives a NotificationSender interface in its constructor (HAS-A relationship)"
                },
                {
                  step: 2,
                  icon: "📞",
                  title: "Caller Invokes High-Level Action",
                  desc: "service.notifyUser(msg) executes without knowing which implementation is attached",
                  highlight: true
                }
              ],
              branches: {
                condition: "Compare Coupling & Extensibility Architecture",
                options: [
                  {
                    label: "Inheritance (IS-A)",
                    color: "red",
                    badgeText: "⚠ TIGHTLY COUPLED",
                    description: "Subclasses inherit parent internals forever",
                    steps: [
                      {
                        step: "I1",
                        icon: "⛓️",
                        title: "Compile-Time Hierarchy Lock",
                        desc: "Java allows extending only 1 superclass; cannot swap parent behavior dynamically"
                      },
                      {
                        step: "I2",
                        icon: "💥",
                        title: "Fragile Base Class Risk",
                        desc: "Adding a hook or changing internal calls in Parent breaks Child overrides"
                      }
                    ]
                  },
                  {
                    label: "Composition (HAS-A)",
                    color: "green",
                    badgeText: "✓ FLEXIBLE & TESTABLE",
                    description: "Delegate work to injected interface field",
                    steps: [
                      {
                        step: "C1",
                        icon: "🔌",
                        title: "Swappable Implementations",
                        desc: "Switch EmailSender, SmsSender, or MockSender without touching OrderService code"
                      },
                      {
                        step: "C2",
                        icon: "🧪",
                        title: "Isolated Unit Testing",
                        desc: "Pass fake/mock NotificationSender in milliseconds during JUnit tests"
                      }
                    ]
                  }
                ]
              },
              convergenceLabel: "✓ RUNTIME POLYMORPHIC EXECUTION",
              phase3Label: "FINAL RESULT: JVM DYNAMIC DISPATCH",
              postBranchSteps: [
                {
                  step: 3,
                  icon: "⚡",
                  title: "JVM Resolves Exact Implementation at Runtime",
                  desc: "invokeinterface / invokevirtual invokes the concrete send() method cleanly"
                }
              ],
              terminalTitle: "LOOSELY COUPLED ARCHITECTURE",
              terminalDesc: "Spring DI, Strategy, and Decorator patterns all build directly on Composition + Polymorphism"
            },
            codeDemo: {
              language: "java",
              code: "// 1. Abstraction: hide delivery mechanics behind an interface\ninterface Notifier {\n    void send(String message);\n}\n\nclass EmailNotifier implements Notifier {\n    @Override public void send(String msg) { System.out.println(\"Email: \" + msg); }\n}\n\nclass SmsNotifier implements Notifier {\n    @Override public void send(String msg) { System.out.println(\"SMS: \" + msg); }\n}\n\n// 2. Composition (HAS-A) + Encapsulation + Runtime Polymorphism\npublic class AlertService {\n    private final Notifier notifier; // private final encapsulated dependency\n\n    public AlertService(Notifier notifier) {\n        this.notifier = notifier;    // Inject any Notifier implementation!\n    }\n\n    public void triggerAlert(String text) {\n        notifier.send(text);         // Polymorphic call resolved at runtime\n    }\n}",
              explanation: "AlertService delegates sending to a Notifier interface instead of extending EmailNotifier, so new channels can be plugged in without modifying AlertService."
            },
            tradeoffs: "• **Inheritance Pros**: Fast code reuse when a genuine strict IS-A hierarchy exists (e.g., `ArrayList extends AbstractList`).\n**Inheritance Cons:**\n• Breaks encapsulation when subclasses depend on parent internals\n• Single-parent limit.\n• **Composition Pros**: Loosely coupled, easily mockable in tests, supports switching implementations at runtime.",
            followUpQuestions: [
              {
                question: "Can static or private methods be overridden in Java for polymorphism?",
                answer: "No. Static methods are resolved at compile time based on the reference type (**method hiding**, not overriding), and private methods are invisible to subclasses."
              },
              {
                question: "What is the Fragile Base Class problem?",
                answer: "If a parent class modifies how its public methods call one another internally, a subclass overriding one of those methods (like Joshua Bloch's classic `InstrumentedHashSet` calling `addAll()` -> `add()` double-counting bug) can silently break."
              }
            ],
            usedInProduction: "Spring Framework's entire Bean architecture uses Composition + Interface Polymorphism (`OrderService` holding a `PaymentGateway` interface) rather than multi-level base-service inheritance.",
            relatedTopics: ["SOLID Principles", "Abstract Class vs Interface", "Strategy Pattern"]
          }
        },
        {
          id: "jc-core-2",
          question: "What is the difference between an Abstract Class and an Interface (including Java 8+ & 9+)?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "An Abstract Class is a partial class template (`extends`) that can hold mutable instance fields, constructors, and shared state for closely related classes. An Interface (`implements`) defines a behavioral contract that any unrelated classes can adopt (multiple inheritance of behavior), supporting `default`, `static` (Java 8+), and `private` helper methods (Java 9+).",
            mentalModel: "An Abstract Class is an unfinished car chassis — it already has wheels and an engine block bolted in (shared fields and constructor), and subclasses finish the body. An Interface is a driver's license or USB-C capability — completely different vehicles (a Truck, a Scooter, a Boat) can all implement `Trackable` without sharing a common ancestor.",
            whatItIs: "• **Inheritance Model**: A class can `extend` only **1 abstract class**, but can `implement` **multiple interfaces**.\n\n• **State & Fields**: Abstract classes can hold `private`, `protected`, or mutable instance fields. Interface fields are implicitly `public static final` constants.\n\n• **Constructors**: Abstract classes have constructors (invoked via `super()` when subclasses instantiate). Interfaces cannot have constructors.\n\n• **Java 8+ Evolution**: Interfaces gained `default` methods (with bodies for backward compatibility) and `static` utility methods.\n\n• **Java 9+ Evolution**: Interfaces also support `private` and `private static` methods so multiple `default` methods can share internal helper logic cleanly.",
            whyItExists: "Interfaces define capability contracts (`Comparable`, `Serializable`, `AutoCloseable`) across unrelated types. Abstract classes prevent duplicating shared base state and lifecycle boilerplate (`AbstractList`, Spring's `OncePerRequestFilter`).",
            comparisonTable: {
              title: "Abstract Class vs Interface (Modern Java 17+)",
              headers: ["Feature", "Abstract Class", "Interface"],
              rows: [
                ["Multiple Inheritance", "No (extends 1 class only)", "Yes (implements many interfaces)"],
                ["Instance Fields / State", "Yes (any visibility, mutable or final)", "No (constants only: public static final)"],
                ["Constructors", "Yes (initializes shared state)", "No"],
                ["Method Types", "Abstract, concrete, static, final", "Abstract, default (Java 8+), static (8+), private (9+)"],
                ["Access Modifiers", "public, protected, package, private", "Members default to public (helpers can be private)"],
                ["When to Choose", "Close IS-A family sharing mutable state", "Contract/capability across unrelated classes; Lambdas"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Interface with Java 8 default/static & Java 9 private helpers\ninterface AuditLogger {\n    void logAction(String user, String action); // abstract contract\n\n    default void logError(String user, String err) {\n        logAction(user, formatMsg(\"ERROR\", err));\n    }\n\n    private String formatMsg(String level, String msg) { // Java 9+ private helper\n        return \"[\" + level + \"] \" + msg;\n    }\n}\n\n// Abstract Class holding shared state & constructor\nabstract class BaseService {\n    protected final String serviceName;\n    protected BaseService(String name) { this.serviceName = name; }\n    public abstract void execute();\n}",
              explanation: "AuditLogger mixes abstract contracts with Java 9 private helper reuse; BaseService holds protected constructor-initialized state that interfaces cannot store."
            },
            tradeoffs: "• **Prefer Interfaces first**: Easier to retrofit onto existing classes and compatible with Functional Interfaces / Lambdas.\n• **Use Abstract Classes**: When you need constructors, `protected` mutable state, or non-public contract methods.",
            followUpQuestions: [
              {
                "question": "If interfaces now support default and private methods, do we still need abstract classes?",
                "answer": "Yes! Interfaces still cannot hold instance state (`non-static` mutable fields), cannot define constructors to validate state at creation, and cannot enforce `protected` package/subclass-only helper methods that callers outside cannot see."
              },
              {
                "question": "Why did Java 8 introduce `default` and `static` methods inside Interfaces without breaking existing concrete implementations?",
                "answer": "Adding `Collection.stream()` cleanly required extending legacy interfaces (`List`, `Set`) without breaking millions of existing custom classes—`default` methods provide inherited implementation defaults while keeping state cleanly outside interfaces."
              }
            ],
            usedInProduction: "Java Collections uses both together: `List` (interface) defines the contract while `AbstractList` (abstract class) provides shared `iterator()`, `equals()`, and `hashCode()` scaffolding.",
            relatedTopics: ["Default Methods", "Diamond Problem", "Functional Interfaces"]
          }
        },
        {
          id: "jc-core-3",
          question: "What is the difference between `==` and `.equals()`, and what is the `equals()` & `hashCode()` contract?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`==` compares primitive values or object memory addresses (whether two references point to the exact same object in heap). `.equals()` compares logical value equality. The `equals`/`hashCode` contract states: if two objects are `.equals() == true`, they MUST return the exact same `hashCode()` — otherwise `HashMap` and `HashSet` lose objects in different buckets.",
            mentalModel: "`==` asks: Are we pointing at the exact same physical twin? `.equals()` asks: Do these two objects hold identical data (like two identical $10 bills)? And `hashCode()` is the street address zip code — two identical keys MUST land in the same bucket first before `.equals()` checks them face-to-face.",
            whatItIs: "• **`==` Operator**: Compares bits directly — primitive value (`5 == 5`), or memory address (`ref1 == ref2` -> true only if both point to the exact same heap object).\n\n• **`.equals(Object)` Method**: Defined on `java.lang.Object` (defaults to `==`). Classes like `String`, `Integer`, and `record` override it to compare field contents.\n\n• **The `equals()` & `hashCode()` Contract**:\n  - Rule 1: If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` MUST be `true`.\n  - Rule 2: If `a.hashCode() == b.hashCode()`, `a.equals(b)` is NOT guaranteed to be `true` (hash collisions can share the same bucket).\n\n• **Why Overriding Only One Breaks Collections**:\n  - Override `equals()` only -> Two equal objects get different default `hashCode()` -> `HashSet.contains()` looks in the wrong bucket and falsely returns `false`!\n  - Override `hashCode()` only -> `HashMap` lands in the right bucket, calls default `equals()` (`==`), sees different addresses, and stores duplicates!",
            whyItExists: "Hash tables (`HashMap`, `HashSet`, `ConcurrentHashMap`) rely on `hashCode()` for O(1) bucket targeting and `equals()` for final confirmation within a bucket.",
            flowDiagram: {
              title: "How HashMap Depends on hashCode() Then equals()",
              subtitle: "Step-by-step lookup contract inside HashMap.get(key)",
              steps: [
                {
                  step: 1,
                  icon: "🔢",
                  title: "Compute key.hashCode()",
                  desc: "Determines which bucket slot index to jump to in O(1) time"
                },
                {
                  step: 2,
                  icon: "📦",
                  title: "Inspect Bucket Entries",
                  desc: "Jumps directly to bucket[index] — skips all other buckets",
                  highlight: true
                }
              ],
              branches: {
                condition: "Does storedKey.hash == searchHash AND storedKey.equals(searchKey)?",
                options: [
                  {
                    label: "hashCode() Missing Override",
                    color: "red",
                    badgeText: "✕ WRONG BUCKET BUG",
                    description: "Same data, different memory addresses",
                    steps: [
                      {
                        step: "B1",
                        icon: "🙈",
                        title: "Jumps to Different Bucket",
                        desc: "Object.hashCode() uses memory address, so equal key lands in wrong slot"
                      },
                      {
                        step: "B2",
                        icon: "❌",
                        title: "map.get(equalKey) returns null!",
                        desc: "Entry exists in map, but equals() is never even reached"
                      }
                    ]
                  },
                  {
                    label: "Both Correctly Implemented",
                    color: "green",
                    badgeText: "✓ CONTRACT SATISFIED",
                    description: "Same hashCode lands in same bucket",
                    steps: [
                      {
                        step: "G1",
                        icon: "🎯",
                        title: "Exact Bucket Match",
                        desc: "Equal objects always produce identical hash -> checks the right bucket"
                      },
                      {
                        step: "G2",
                        icon: "✅",
                        title: "equals() Confirms Match",
                        desc: "Resolves collisions cleanly and returns the stored value"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE RECORDS OR Objects.equals / Objects.hash",
              terminalDesc: "Java 17 Records generate contract-compliant equals() and hashCode() automatically"
            },
            codeDemo: {
              language: "java",
              code: "import java.util.Objects;\nimport java.util.*;\n\nclass UserKey {\n    private final String id;\n    public UserKey(String id) { this.id = id; }\n\n    @Override\n    public boolean equals(Object o) {\n        if (this == o) return true;                  // Fast reference check\n        if (!(o instanceof UserKey other)) return false; // Pattern matching null-safe!\n        return Objects.equals(this.id, other.id);\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(id); // Must match fields used in equals()!\n    }\n}\n\n// Demo: Integer cache trap with ==\nInteger a = 127, b = 127;   // Cached (-128 to 127) -> a == b is TRUE\nInteger c = 200, d = 200;   // Outside cache     -> c == d is FALSE (use .equals()!)",
              explanation: "Always implement equals() and hashCode() using the exact same immutable fields, and never use == on wrapper objects like Integer outside -128..127."
            },
            tradeoffs: "• **JPA `@Entity` pitfall**: Using Lombok `@EqualsAndHashCode` with mutable DB fields or uninitialized `@Id` causes Set/HashMap lookups to vanish after `save()`.\n• **Best fix**: Use Java `record` for value keys or compare stable natural business IDs.",
            followUpQuestions: [
              {
                "question": "Why does `Integer a = 127; Integer b = 127; a == b` return true while `200 == 200` returns false?",
                "answer": "`Integer.valueOf()` caches values from `-128` to `127` in `IntegerCache`, returning the exact same object instance. Values outside that range allocate distinct `Integer` objects on the heap, so `==` compares different addresses and returns `false`."
              },
              {
                "question": "What happens in Spring Data JPA Entities if `equals()/hashCode()` relies solely on auto-generated database `@Id`?",
                "answer": "Before `save()`, two brand-new transient entities both have `id == null` (causing `HashSet` deduplication collisions!), and after `save()`, `id` mutates from `null -> 42` changing `hashCode()` mid-transaction! Always base entity `hashCode()` cleanly on an immutable business UUID or stable class constant (`getClass().hashCode()` for JPA)."
              }
            ],
            usedInProduction: "Caching keys (`Redis`/`Caffeine`), deduplicating JPA entity `Set<Order>` collections, and composite key lookups in microservice routers.",
            relatedTopics: ["HashMap Internals", "Java Records", "IntegerCache", "String Pool"]
          }
        },
        {
          id: "jc-core-4",
          question: "Is Java pass-by-value or pass-by-reference? And what is Overloading vs Overriding?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Java is STRICTLY pass-by-value — always. For primitives, Java copies the raw value; for objects, Java copies the memory address (reference value) onto the method stack. That's why mutating an object's internal fields inside a method updates the caller's object, while reassigning `param = new Object()` never affects the caller's variable.",
            mentalModel: "Imagine handing a friend a sticky note with your house address copied onto it (pass-by-value of the reference). Your friend can walk to your house and paint your living room wall (mutate the object), and you'll see the paint. But if your friend erases the sticky note and writes a different address on it (reassign the parameter), your actual house doesn't move.",
            whatItIs: "**Pass-by-Value (Primitives):**\n• Method receives an independent copy of `int x`\n• Changing `x = 99` leaves caller untouched.\n\n• **Pass-by-Value (Object References)**:\n  - Method receives a **copy of the pointer** to the heap object.\n  - Calling `list.add(\"X\")` modifies the shared heap object (visible to caller).\n  - Reassigning `list = new ArrayList<>()` only overwrites the local stack copy (NOT visible to caller).\n\n• **Method Overloading (Compile-Time Polymorphism)**: Same method name in one class (or subclass) with **different parameter list** (type/count/order). Return type alone cannot overload.\n\n• **Method Overriding (Runtime Polymorphism)**: Subclass redefines an inherited method with the **exact same signature**, covariant (same or subtype) return type, same or wider access modifier, and no broader checked exceptions.",
            whyItExists: "Misunderstanding pass-by-reference vs passing a reference copy leads to subtle bugs when engineers try to write `swap(Object a, Object b)` helpers or mutate passed parameters unexpectedly.",
            flowDiagram: {
              title: "How Java Passes Object References by Value",
              subtitle: "Tracing stack copies pointing to a single shared Heap object",
              steps: [
                {
                  step: 1,
                  icon: "🏠",
                  title: "Caller Holds Reference Copy #1",
                  desc: "callerUser points to Heap address 0xA1 (User{name=\"Alice\"})"
                },
                {
                  step: 2,
                  icon: "📋",
                  title: "Method Call Copies Address 0xA1 to Stack Frame",
                  desc: "Parameter u receives a new local variable storing the exact same 0xA1 address",
                  highlight: true
                }
              ],
              branches: {
                condition: "Inside helperMethod(User u) — What Operation Runs?",
                options: [
                  {
                    label: "Mutate Object: u.setName(\"Bob\")",
                    color: "green",
                    badgeText: "✓ CALLER SEES CHANGE",
                    description: "Follows address 0xA1 to the shared heap object",
                    steps: [
                      {
                        step: "M1",
                        icon: "✏️",
                        title: "Modifies Heap Object at 0xA1",
                        desc: "Both callerUser and u point to 0xA1, so callerUser.getName() is now \"Bob\""
                      }
                    ]
                  },
                  {
                    label: "Reassign Parameter: u = new User(\"Eve\")",
                    color: "red",
                    badgeText: "✕ CALLER UNCHANGED",
                    description: "Only overwrites local stack variable u to 0xB2",
                    steps: [
                      {
                        step: "R1",
                        icon: "🔄",
                        title: "u Points Elsewhere, callerUser Untouched",
                        desc: "callerUser still holds 0xA1 — proving Java never passes caller variables by reference"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "STRICT PASS-BY-VALUE GUARANTEE",
              terminalDesc: "Method parameter reassignment NEVER mutates the caller's variable"
            },
            codeDemo: {
              language: "java",
              code: "public class PassByValueDemo {\n    static class Box { int val = 10; }\n\n    static void mutateAndReassign(Box param) {\n        param.val = 99;        // Mutates shared Heap object -> CALLER SEES 99!\n        param = new Box();     // Reassigns local copy only -> CALLER IGNORES!\n        param.val = 500;\n    }\n\n    public static void main(String[] args) {\n        Box b = new Box();\n        mutateAndReassign(b);\n        System.out.println(b.val); // Prints 99, NOT 500!\n    }\n}",
              explanation: "Changing `param.val` alters the shared heap object, while `param = new Box()` only redirects the local parameter variable inside the method frame."
            },
            tradeoffs: "• **Pass-by-value benefit**: Prevents accidental pointer-aliasing swaps from corrupting caller local variables.\n• **Mutating arguments trap**: Mutating input lists inside utility methods creates hidden side effects — prefer returning new objects or defensive copies.",
            followUpQuestions: [
              {
                "question": "Can an overriding method throw a broader checked exception than the parent method?",
                "answer": "No. An overriding method may throw the same checked exceptions, narrower (subclass) exceptions, fewer exceptions, or no checked exceptions — plus any unchecked `RuntimeException`. Throwing a broader checked exception violates Liskov Substitution and fails compilation."
              },
              {
                "question": "Explain Covariant Return Types in Method Overriding with a clean Java example.",
                "answer": "When overriding a parent method returning `Number getValue()`, a subclass may cleanly narrow its return type to `Integer getValue()` (`covariant subtype`), whereas parameter types MUST match identically (otherwise it becomes **Overloading**, not Overriding!)."
              }
            ],
            usedInProduction: "Explains why defensive copying (in constructors and DTO getters) is essential in multi-layer Spring services so callers cannot mutate shared domain state.",
            relatedTopics: ["JVM Stack vs Heap", "Defensive Copying", "Liskov Substitution"]
          }
        }
      ]
    },
    {
      id: "strings-memory-pool",
      title: "Strings, BigDecimal & Immutability",
      questions: [
        {
          id: "jc-str-1",
          question: "Why is `String` immutable in Java, and how does the String Constant Pool work?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`String` is immutable (`private final byte[] value`, `final` class) for 4 reasons: String Constant Pool memory sharing, automatic HashMap `hashCode` caching, thread safety without locks, and security (class names, URLs, DB credentials cannot change after validation). Since Java 7+, the String Pool lives inside the main Heap (not PermGen) so unused interned strings can be garbage collected.",
            mentalModel: "Think of the String Pool like a shared library dictionary on a table. If 1,000 parts of your app need the word `\"SUCCESS\"`, everyone gets a bookmark pointing to the exact same page instead of printing 1,000 copies. Because the dictionary is locked under glass (immutable), nobody can scribble over `\"SUCCESS\"` and accidentally alter it for everyone else.",
            whatItIs: "1. **String Constant Pool (Memory Efficiency)**: Identical string literals (`\"hello\"`) reuse a single object instance in the String Pool inside the Heap.\n2. **`hashCode()` Caching (`O(1)` Maps)**: Because a String never changes, it calculates and caches its `hash` once on first call — making `String` super fast as a `HashMap` key.\n3. **Thread Safety**: Immutable objects can be read concurrently across threads with zero synchronization.\n4. **Security**: System paths, network hosts, SQL queries, and class names cannot be swapped behind security checks after validation.\n\n• **Java 9+ Compact Strings**: Internal backing changed from `char[]` (2 bytes/char UTF-16) to `byte[]` + 1-byte `coder` (Latin-1 = 1 byte/char, cutting ASCII string heap footprint nearly in half!).",
            whyItExists: "Strings typically account for 25–40% of a production JVM's heap memory. Without immutability + pooling + Compact Strings, microservice JSON payloads would trigger constant GC pressure.",
            flowDiagram: {
              title: "String Constant Pool vs Heap Allocation & .intern()",
              subtitle: "What happens in Heap when using literals vs `new String(...)`",
              steps: [
                {
                  step: 1,
                  icon: "📝",
                  title: "String s1 = \"Revizo\"",
                  desc: "JVM checks String Pool in Heap -> creates 1 pooled instance, returns reference s1"
                },
                {
                  step: 2,
                  icon: "♻️",
                  title: "String s2 = \"Revizo\"",
                  desc: "Finds \"Revizo\" in Pool -> reuses exact same reference (s1 == s2 is TRUE)",
                  highlight: true
                }
              ],
              branches: {
                condition: "Now execute: String s3 = new String(\"Revizo\") vs s3.intern()",
                options: [
                  {
                    label: "new String(\"Revizo\")",
                    color: "amber",
                    badgeText: "⚡ HEAP OBJECT ALLOCATED",
                    description: "Forces brand-new wrapper outside the String Pool",
                    steps: [
                      {
                        step: "H1",
                        icon: "📦",
                        title: "New String Object on Main Heap",
                        desc: "s1 == s3 is FALSE (different memory address), though s1.equals(s3) is TRUE"
                      }
                    ]
                  },
                  {
                    label: "String s4 = s3.intern()",
                    color: "green",
                    badgeText: "✓ RETURN POOLED REF",
                    description: "Checks Pool for equal string and returns pooled reference",
                    steps: [
                      {
                        step: "P1",
                        icon: "🎯",
                        title: "Resolves Back to Pooled \"Revizo\"",
                        desc: "s1 == s4 is TRUE! Avoids keeping duplicate heap string alive"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "STRING POOL MOVED TO HEAP IN JAVA 7+",
              terminalDesc: "Unused interned strings can now be reclaimed by GC (no PermGen OOM)"
            },
            codeDemo: {
              language: "java",
              code: "String s1 = \"Java\";\nString s2 = \"Java\";              // Reuses String Pool entry\nString s3 = new String(\"Java\");  // Forces separate Heap object\nString s4 = s3.intern();         // Returns canonical String Pool reference\n\nSystem.out.println(s1 == s2);    // true  (same pooled object)\nSystem.out.println(s1 == s3);    // false (pool vs heap)\nSystem.out.println(s1 == s4);    // true  (intern returned pool ref)\nSystem.out.println(s1.equals(s3)); // true (same characters)",
              explanation: "Literals share the same String Pool object (`s1 == s2`), `new String()` allocates a distinct Heap copy (`s1 != s3`), and `intern()` resolves back to the pooled canonical instance (`s1 == s4`)."
            },
            tradeoffs: "• **Cost of Immutability**: Concatenating Strings in a loop (`s += item`) creates $O(N^2)$ garbage objects — always use `StringBuilder` inside loops.\n• **`intern()` Warning**: Overusing `.intern()` on millions of unique user strings slows down the JVM global StringTable hash table (`-XX:+UseStringDeduplication` in G1GC is often better).",
            followUpQuestions: [
              {
                "question": "How many objects are created by `String s = new String(\"abc\")`?",
                "answer": "If `\"abc\"` is not already in the String Pool, **2 objects**: one literal in the String Pool and one distinct `String` object on the regular Heap. If `\"abc\"` is already pooled, only **1 object** on the regular Heap is created."
              },
              {
                "question": "Explain Java 9's Compact Strings optimization (`byte[]` + coder byte instead of `char[]`) — how much heap did it save?",
                "answer": "Before Java 9, every ASCII English character wasted `2` UTF-16 bytes (`char[]`); Java 9 detects pure Latin-1 strings storing `1` byte per char with a `LATIN1` flag—shrinking String heap overhead in microservices cleanly by ~`35–45%`!"
              }
            ],
            usedInProduction: "G1 GC's `-XX:+UseStringDeduplication` scans duplicate `byte[]` backing arrays in Strings from JSON deserializers without touching application code.",
            relatedTopics: ["StringBuilder vs StringBuffer", "Compact Strings Java 9", "G1 String Deduplication"]
          }
        },
        {
          id: "jc-str-2",
          question: "What is the difference between `String`, `StringBuilder`, and `StringBuffer`?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`String` is immutable and creates a new object on every concatenation. `StringBuilder` is mutable and fast for single-threaded string building (recommended default inside loops). `StringBuffer` is an older thread-safe version of `StringBuilder` whose methods are `synchronized`, adding locking overhead that is rarely needed today.",
            mentalModel: "`String` is chiseling text in stone — every edit needs a brand-new tablet. `StringBuilder` is a personal whiteboard — fast erasing and rewriting with zero waiting. `StringBuffer` is a whiteboard inside a locked booth — safe if two people write at once, but slower because each must grab the key.",
            whatItIs: "• **`String` (Immutable)**: Safe everywhere, cached in String Pool, but every `+` creates a new object unless combined in a single expression by the compiler.\n\n• **`StringBuilder` (Mutable, Java 5+)**: Not synchronized -> zero locking overhead, backed by a resizable `byte[]` array (`newCap = oldCap * 2 + 2`). Best for building dynamic strings inside methods or loops.\n\n• **`StringBuffer` (Mutable, Java 1.0)**: Every method (`append`, `insert`) is `synchronized`. Mostly legacy today because string assembly almost always happens within a single thread.",
            whyItExists: "Using `String` `+` inside a loop of 10,000 items allocates 10,000 intermediate arrays and burns GC CPU. `StringBuilder` solves this in linear $O(N)$ time with minimal allocations.",
            comparisonTable: {
              title: "String vs StringBuilder vs StringBuffer",
              headers: ["Attribute", "String", "StringBuilder", "StringBuffer"],
              rows: [
                ["Mutability", "Immutable", "Mutable", "Mutable"],
                ["Thread Safety", "Yes (by immutability)", "No (single-thread fast)", "Yes (synchronized methods)"],
                ["Performance in Loops", "Poor O(N^2) copies", "Fastest O(N)", "Slower (lock overhead)"],
                ["Memory Allocation", "New object per change", "Resizable internal buffer", "Resizable internal buffer"],
                ["When to Use", "Constants, keys, DTO fields", "Local loops & SQL/JSON building", "Legacy shared-buffer code"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// BAD: Allocates ~1,000 intermediate Strings & StringBuilders in loop!\nString result = \"\";\nfor (int i = 0; i < 1000; i++) {\n    result += i + \",\";\n}\n\n// GOOD: Pre-sized StringBuilder -> 1 buffer, O(N) performance\nStringBuilder sb = new StringBuilder(4096);\nfor (int i = 0; i < 1000; i++) {\n    sb.append(i).append(',');\n}\nString fast = sb.toString();",
              explanation: "In Java 8, `+=` inside a loop constructs a brand-new StringBuilder per iteration; since Java 9+, `invokedynamic` (`makeConcatWithConstants`) optimizes single statements, but an explicit `StringBuilder` is still required inside loops."
            },
            tradeoffs: "• Pre-size `new StringBuilder(capacity)` when generating large CSV/JSON exports to prevent internal array resizing copies.",
            followUpQuestions: [
              {
                "question": "Does `String s = \"a\" + \"b\" + \"c\"` create 3 objects?",
                "answer": "No! Compile-time constant folding combines string literals directly into `\"abc\"` in the `.class` bytecode, creating zero runtime concatenations."
              },
              {
                "question": "Why didn't Java compile `for (...) { s += item; }` cleanly until Java 9+, and how does `invokedynamic StringConcatFactory` optimize `+` cleanly today?",
                "answer": "Inside loops, old `javac` instantiated a brand-new `StringBuilder` *every iteration* copying growing char arrays (`O(N^2)`—still always declare explicit `StringBuilder` outside loops!). For single-line concatenations (`a + b + c`), Java 9+ uses `makeConcatWithConstants` sizing exact final `byte[]` once with zero wasted intermediate buffers!"
              }
            ],
            usedInProduction: "High-throughput CSV exporters, SQL query builders, and log formatters (`Logback`/`SLF4J` uses thread-local `StringBuilder`s to format log lines with zero GC).",
            relatedTopics: ["String Immutability", "Compact Strings", "invokedynamic Concatenation"]
          }
        },
        {
          id: "jc-str-3",
          question: "What is the difference between Shallow Copy, Deep Copy, and Defensive Copying in Java?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A **Shallow Copy** copies top-level fields and shares references to nested mutable objects (changing the copy's nested list changes the original!). A **Deep Copy** recursively duplicates nested mutable objects so original and copy are 100% independent. **Defensive Copying** duplicates mutable inputs/outputs on class boundaries (`List.copyOf()`, `new Date(...)`) to protect immutability.",
            mentalModel: "A shallow copy is giving someone a spare house key — two keys, ONE house, so rearranging furniture changes it for both of you. A deep copy is building an identical second house with duplicate furniture — changes in one never touch the other.",
            whatItIs: "• **Shallow Copy** (`Object.clone()` default): Copies primitives by value, and copies object **pointers** by address — both instances share the exact same inner mutable collections or objects.\n\n• **Deep Copy**: Duplicates the parent object AND recursively creates independent clones of all mutable sub-objects (`new Address(...)`, `new ArrayList<>(list)`).\n\n• **Why Avoid `Cloneable` / `.clone()`**:\n  - `Cloneable` is a broken marker interface (doesn't declare `clone()`, relies on `Object.clone()`).\n  - `super.clone()` bypasses constructors and breaks on `final` fields.\n  - **Effective Java Recommendation**: Use **Copy Constructors** (`new User(other)`) or **Static Factory Methods** (`User.copyOf(other)`), plus `List.copyOf()` for collections.",
            whyItExists: "Accidental shared references across caches, DTOs, or concurrent tasks cause elusive spooky action at a distance state corruption bugs.",
            comparisonTable: {
              title: "Shallow Copy vs Deep Copy vs Defensive Copy",
              headers: ["Approach", "Nested Objects", "Isolation", "Recommended Java Pattern"],
              rows: [
                ["Shallow Copy", "Shared references", "Changes mutate original!", "Avoid except read-only DTO views"],
                ["Deep Copy", "All nested objects cloned", "100% independent", "Copy constructors / Records + List.copyOf()"],
                ["Defensive Copy", "Copied at constructor / getter edge", "Protects invariants", "`items = List.copyOf(items)`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "import java.util.*;\n\nrecord Address(String city) {} // Immutable already!\n\npublic final class Customer {\n    private final String name;\n    private final List<String> tags;\n\n    // Main constructor with defensive copy\n    public Customer(String name, List<String> tags) {\n        this.name = name;\n        this.tags = new ArrayList<>(tags); // Deep/defensive copy\n    }\n\n    // Copy Constructor (clean replacement for Cloneable!)\n    public Customer(Customer other) {\n        this(other.name, other.tags);\n    }\n\n    public List<String> getTags() {\n        return Collections.unmodifiableList(tags); // Safe unmodifiable view\n    }\n}",
              explanation: "Copy constructors avoid all of `Cloneable`'s checked-exception and `final`-field problems while keeping nested lists isolated."
            },
            tradeoffs: "**Deep Copy cost:**\n• Extra allocations on large graphs\n• Avoid unnecessary cloning of already-immutable objects (`String`, `Instant`, Java `record`s).",
            followUpQuestions: [
              {
                "question": "When does `List.copyOf(list)` throw an exception?",
                "answer": "`List.copyOf()` throws `NullPointerException` if either the list itself OR any element inside the list is `null`!"
              },
              {
                "question": "Why is `Object.clone()` widely avoided in modern Java (`Effective Java Item 13`)?",
                "answer": "`Cloneable` is a broken marker interface lacking `.clone()` cleanly, bypasses constructors (`violating final fields!`), and defaults to shallow field copying—prefer explicit **Copy Constructors** (`new Order(existing)`) or immutable `Java Records`!"
              }
            ],
            usedInProduction: "Domain-Driven Design (DDD) value objects, Redux/event-sourced state snapshots, and concurrent config reloads.",
            relatedTopics: ["Immutable Class", "Java Records", "Cloneable Pitfalls"]
          }
        },
        {
          id: "java-conc-bigdecimal-1",
          question: "Why is BigDecimal preferred over double for monetary calculations?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`double` uses binary floating-point (IEEE 754) which cannot represent base-10 decimals cleanly (`0.1 + 0.2 == 0.30000000000000004`). `BigDecimal` is immutable and stores exact arbitrary-precision decimals with explicit `RoundingMode` — mandatory for money, taxes, and DB `DECIMAL` columns.",
            mentalModel: "Measuring gold dust with a carpenter's inch tape (`double` rounds silently on base-2 conversion) vs a digital microgram scale (`BigDecimal` stores exact decimal digits).",
            whatItIs: "• **Why `double` Corrupts Money**: Base-10 fractions like `0.1` become repeating infinite fractions in binary -> penny drift compounds across millions of ledger rows.\n\n• **Construct Safely (`String` or `valueOf`)**:\n  - **Never** run `new BigDecimal(0.1)` (imports double noise!).\n  - Always run **`new BigDecimal(\"0.1\")`** or `BigDecimal.valueOf(0.1)`.\n\n**Compare Using `.compareTo()`, NOT `.equals()`:**\n• `new BigDecimal(\"1.0\").equals(new BigDecimal(\"1.00\"))` returns **`false`** because `.equals()` compares scale (`1` vs `2` decimal places)\n• `compareTo() == 0` checks numeric equality!\n\n• **Specify Rounding on Division**: Always pass `RoundingMode.HALF_UP` (or `HALF_EVEN` Banker's Rounding) to `.divide()` cleanly to prevent `ArithmeticException`.",
            whyItExists: "Financial regulations and ledger auditing require exact cent reconciliation between SQL `DECIMAL` columns and Java entities.",
            codeDemo: {
              language: "java",
              code: "BigDecimal a = new BigDecimal(\"0.1\");  // NEVER new BigDecimal(0.1)!\nBigDecimal b = new BigDecimal(\"0.2\");\nSystem.out.println(a.add(b));           // Exact 0.3!\n\nBigDecimal one = new BigDecimal(\"1.0\");\nBigDecimal oneZero = new BigDecimal(\"1.00\");\nSystem.out.println(one.equals(oneZero));           // false (scale differs!)\nSystem.out.println(one.compareTo(oneZero) == 0);   // true  (same numeric value!)",
              explanation: "Construct from `String`, supply `RoundingMode` when dividing, and use `compareTo()` when comparing monetary amounts."
            },
            tradeoffs: "• `BigDecimal` is slower and allocates objects compared to primitive `long` cents (e.g., storing minor units in cents) or `double` — never use `double` for currency even so.",
            followUpQuestions: [
              {
                "question": "Why does JPA / PostgreSQL DECIMAL still lose precision if mapped to Java Double?",
                "answer": "Because once the JDBC driver parses the exact database `DECIMAL` into an IEEE-754 Java `Double`, binary rounding already occurs inside JVM memory before calculations run!"
              },
              {
                "question": "Why does `new BigDecimal(0.1)` STILL introduce hidden precision bugs compared to `BigDecimal.valueOf(0.1)`?",
                "answer": "`0.1` literal already converts to IEEE 754 binary approximation `0.10000000000000000555...` *before* entering the `double` constructor! Always construct via **`new BigDecimal(\"0.1\")`** or **`BigDecimal.valueOf(0.1)`** (or store integer minor **cents `long`**!)."
              }
            ],
            usedInProduction: "Stripe, Adyen, PayPal, and Spring Data JPA billing entities (`BigDecimal`).",
            relatedTopics: ["Immutable Classes", "RoundingMode.HALF_EVEN", "Integer Overflow"]
          }
        }
      ]
    },
    {
      id: "exceptions-generics",
      title: "Exceptions, Try-With-Resources & Generics",
      questions: [
        {
          id: "jc-exc-1",
          question: "Explain the Java Exception Hierarchy (`Throwable`, `Error`, Checked vs Unchecked Exceptions)",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Everything throwable extends `Throwable`, which splits into **`Error`** (fatal JVM failures like `OutOfMemoryError` — don't catch) and **`Exception`**. Inside `Exception`, **`RuntimeException` subclasses are Unchecked** (programming bugs like `NullPointerException`, compiler doesn't force catching), while other exceptions are **Checked** (`IOException`, `SQLException` — compiler requires `try-catch` or `throws`).",
            mentalModel: "Checked exceptions are predictable flat tires (`IOException` when a file is missing) — the car manual requires you to carry a spare (`try-catch`). `Error`s are your engine exploding (`OutOfMemoryError`) — don't try to catch and keep driving. Unchecked `RuntimeException`s are forgetting to put fuel in (`NullPointerException`) — fix your bug instead of catching.",
            whatItIs: "• **`Throwable` (Root)**: Parent of all errors and exceptions.\n\n• **`Error` (Unchecked, Fatal)**: JVM/hardware-level failures (`OutOfMemoryError`, `StackOverflowError`). Applications cannot meaningfully recover.\n\n• **Checked Exceptions** (extend `Exception`, NOT `RuntimeException`): Recoverable external problems (`IOException`, `TimeoutException`). Compiler forces callers to handle (`try-catch`) or declare (`throws`).\n\n• **Unchecked Exceptions** (extend `RuntimeException`): Programming defects or business rule violations (`NullPointerException`, `IllegalArgumentException`, Spring `DataAccessException`). Compiler does NOT force `throws` boilerplate.\n\n• **Spring `@Transactional` Rule**: By default, `@Transactional` ONLY rolls back on **Unchecked (`RuntimeException` / `Error`)**! Checked exceptions commit unless `rollbackFor = Exception.class` is configured!",
            whyItExists: "Separates unrecoverable JVM crashes from external recoverable failures and developer logic bugs — though modern Java frameworks (Spring, Hibernate) favor unchecked exceptions to keep signatures clean.",
            flowDiagram: {
              title: "Java Exception Hierarchy & Handling Decision Flow",
              subtitle: "How Throwable branches into Error, Checked, and Unchecked paths",
              steps: [
                {
                  step: 1,
                  icon: "🌳",
                  title: "java.lang.Throwable",
                  desc: "Root superclass of everything that can be thrown in Java"
                }
              ],
              branches: {
                condition: "Which Branch Does the Throwable Extend?",
                options: [
                  {
                    label: "Error",
                    color: "red",
                    badgeText: "✕ FATAL JVM ERROR",
                    description: "OutOfMemoryError, StackOverflowError",
                    steps: [
                      {
                        step: "E1",
                        icon: "💥",
                        title: "Do NOT Catch in App Code",
                        desc: "Process state is unstable; let pod crash/restart and inspect dumps"
                      }
                    ]
                  },
                  {
                    label: "Checked Exception",
                    color: "amber",
                    badgeText: "⚡ COMPILE-TIME CHECKED",
                    description: "IOException, SQLException (non-RuntimeException)",
                    steps: [
                      {
                        step: "C1",
                        icon: "🛠️",
                        title: "Must Handle or Declare throws",
                        desc: "Caller can retry, fallback, or wrap into a domain RuntimeException"
                      }
                    ]
                  },
                  {
                    label: "RuntimeException (Unchecked)",
                    color: "green",
                    badgeText: "✓ CODE DEFECT / DOMAIN RULE",
                    description: "NullPointerException, IllegalArgumentException",
                    steps: [
                      {
                        step: "R1",
                        icon: "🛡️",
                        title: "Triggers Spring @Transactional Rollback",
                        desc: "Caught centrally via @RestControllerAdvice for clean HTTP 4xx/5xx"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "CLEAN EXCEPTION BOUNDARIES",
              terminalDesc: "Translate low-level checked exceptions at boundaries; catch centrally via @RestControllerAdvice"
            },
            comparisonTable: {
              title: "Checked vs Unchecked vs Error Comparison",
              headers: ["Aspect", "Checked Exception", "Unchecked (RuntimeException)", "Error"],
              rows: [
                ["Superclass", "Exception (non-Runtime)", "RuntimeException", "Error"],
                ["Compiler Enforced", "Yes (try-catch / throws)", "No", "No"],
                ["Typical Cause", "File missing, network drop", "Null dereference, invalid arg", "OOM, StackOverflow"],
                ["Spring @Transactional", "Does NOT rollback by default", "Rolls back automatically", "Rolls back automatically"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public Order loadOrder(Path path) {\n    try {\n        String json = Files.readString(path); // Checked IOException\n        return parseOrder(json);\n    } catch (IOException ex) {\n        // Wrap checked exception cleanly at service boundary\n        throw new OrderLoadException(\"Failed to read order: \" + path, ex);\n    }\n}",
              explanation: "Low-level checked exceptions (`IOException`) are wrapped into a domain unchecked exception while preserving `ex` as the root cause."
            },
            tradeoffs: "• Checked exceptions force explicit error awareness, but bloat Stream lambdas (`Function.apply` forbids checked throws) and lead to ugly `catch (Exception e) {}` swallowing.",
            followUpQuestions: [
              {
                "question": "In `try { return 1; } finally { return 2; }`, what does Java return?",
                "answer": "It returns **`2`** (not `1`), and worse, if an exception was thrown inside `try`, a `return` inside `finally` silently **swallows** the exception! Never put `return` inside `finally`."
              },
              {
                "question": "Why do Spring transactions (`@Transactional`) roll back automatically on `RuntimeException` yet COMMIT on Checked Exceptions by default?",
                "answer": "Spring treats Checked exceptions as recoverable business/domain flow unless configured explicitly with **`@Transactional(rollbackFor = Exception.class)`**—a famous production financial bug when file/IO checked exceptions fail mid-transfer!"
              }
            ],
            usedInProduction: "Spring Boot converts checked `SQLException` into unchecked `DataAccessException`, and REST APIs map domain `RuntimeException`s in `@RestControllerAdvice`.",
            relatedTopics: ["Try-With-Resources", "Spring @Transactional Rollback", "@RestControllerAdvice"]
          }
        },
        {
          id: "jc-exc-2",
          question: "How does `try-with-resources` work internally (`AutoCloseable`), and why avoid `finalize()`?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`try-with-resources` (Java 7+) automatically calls `.close()` on any `AutoCloseable` resource in **reverse declaration order** when leaving the `try` block. If both the `try` block AND `close()` throw exceptions, the `try` exception is thrown while the `close()` exception is preserved via **`getSuppressed()`** (instead of hiding the original error like manual `finally` does).",
            mentalModel: "Manual `try-finally` is like tripping over a root and losing your receipt for why you tripped because cleaning up spilled your coffee on the way down. `try-with-resources` guarantees cleanup happens in reverse order AND staples the cleanup error to the main crash report (`getSuppressed()`) so nothing gets hidden.",
            whatItIs: "• **`AutoCloseable` Contract**: Any class implementing `AutoCloseable` (or `Closeable`) works in `try (Res r = ...)`.\n\n• **Reverse Closing Order**: Resources declared `A`, then `B`, close as `B.close()`, then `A.close()` — safely releasing wrappers before underlying streams.\n\n• **Suppressed Exceptions Fix**: In legacy `finally`, an exception inside `close()` overwrote and wiped out the primary exception from `try`. `try-with-resources` attaches `close()` failures with `primaryEx.addSuppressed(closeEx)`.\n\n• **Java 9 Improvement**: Effectively final resource variables declared *before* `try` can be referenced directly (`try (conn)`).\n\n• **Why `finalize()` Was Deprecated (Java 9) & Marked for Removal**: Unpredictable timing (runs on GC thread, or never), slows allocation/GC by creating finalizer queues, and can resurrect dead objects — replaced by `try-with-resources` and `java.lang.ref.Cleaner`.",
            whyItExists: "Resource leaks (`Connection`, `InputStream`, `Socket`) exhaust OS file descriptors and DB pools. `try-with-resources` turns leak-prone cleanup boilerplate into compiler-guaranteed bytecode.",
            flowDiagram: {
              title: "try-with-resources Lifecycle & Exception Suppression",
              subtitle: "Compiler-generated reverse close order and suppressed exception preservation",
              steps: [
                {
                  step: 1,
                  icon: "📂",
                  title: "Open Resources in Order: R1 -> R2",
                  desc: "try (ResourceA r1 = ...; ResourceB r2 = ...)"
                },
                {
                  step: 2,
                  icon: "⚙️",
                  title: "Execute try { ... } Body",
                  desc: "Business logic runs using r1 and r2"
                }
              ],
              branches: {
                condition: "Does an Exception Occur in Body AND/OR close()?",
                options: [
                  {
                    label: "Normal Exit (No Exceptions)",
                    color: "green",
                    badgeText: "✓ REVERSE CLOSE",
                    description: "Clean completion",
                    steps: [
                      {
                        step: "N1",
                        icon: "🔒",
                        title: "r2.close() runs, then r1.close()",
                        desc: "Compiler-generated finally closes in reverse creation order"
                      }
                    ]
                  },
                  {
                    label: "Body Throws + close() Throws",
                    color: "amber",
                    badgeText: "⚡ PRIMARY PRESERVED",
                    description: "Both fail simultaneously",
                    steps: [
                      {
                        step: "S1",
                        icon: "📎",
                        title: "primaryEx.addSuppressed(closeEx)",
                        desc: "Throws real body exception! Cleanup error attached cleanly via getSuppressed()"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "ZERO RESOURCE LEAKS",
              terminalDesc: "Always prefer try-with-resources over manual finally close() or finalize()"
            },
            codeDemo: {
              language: "java",
              code: "// Java 9+: effectively final variable can be passed cleanly\nvar conn = dataSource.getConnection();\ntry (conn; var stmt = conn.prepareStatement(\"SELECT * FROM users\")) {\n    // use stmt...\n} catch (SQLException e) {\n    // Original SQL error stays top-level; any close() error is attached!\n    for (Throwable sup : e.getSuppressed()) {\n        log.warn(\"Suppressed close error: {}\", sup.getMessage());\n    }\n}",
              explanation: "Compiler guarantees `stmt.close()` then `conn.close()` execute cleanly, keeping primary errors intact via `getSuppressed()`."
            },
            tradeoffs: "• Always keep `close()` idempotent so closing twice never crashes (`AutoCloseable` allows idempotent or checked cleanup).",
            followUpQuestions: [
              {
                "question": "In what order are resources closed if `ResourceA` throws during initialization before `ResourceB` is created?",
                "answer": "Only resources that were successfully initialized are closed! `ResourceB` isn't initialized yet, and if `ResourceA` throws inside its constructor, `r1.close()` is not called."
              },
              {
                "question": "What happens inside `try-with-resources` if BOTH the `try` body AND `AutoCloseable.close()` throw exceptions?",
                "answer": "Classic `try-finally` silently **swallowed** the original `try` root exception cleanly replacing it with `close()`'s exception! `try-with-resources` preserves the primary `try` exception and attaches `close()` failures cleanly onto `.getSuppressed()`."
              }
            ],
            usedInProduction: "Mandatory rule in SonarQube (`java:S2095`) across JDBC `Connection`s, HTTP response streams, Zip/File streams, and Kafka consumers.",
            relatedTopics: ["AutoCloseable vs Closeable", "Cleaner API", "HikariCP Connection Leaks"]
          }
        },
        {
          id: "jc-gen-1",
          question: "How do Java Generics and Type Erasure work internally? What are Bridge Methods?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Java Generics exist **only at compile time**. During compilation (**Type Erasure**), the compiler checks types for safety, replaces `<T>` with `Object` (or its upper bound like `Number`), and inserts hidden casts into bytecode. To preserve polymorphism on generic subclasses, the compiler auto-generates **synthetic Bridge Methods**.",
            mentalModel: "Think of Generics like airport TSA baggage tags checked at the entrance (compile time). Once you pass security into the cargo hold (runtime bytecode), every bag is just a plain `Object` box — which is why at runtime `List<String>.class == List<Integer>.class`.",
            whatItIs: "• **Compile-Time Safety**: Rejects `list.add(123)` on a `List<String>` before the code ever runs.\n\n• **Type Erasure Rules**:\n  - Unbounded `<T>` is erased to **`Object`** (`Node<T>` -> `Object data`).\n  - Bounded `<T extends Number>` is erased to **`Number`**.\n  - Compiler automatically inserts `(String)` casts at call sites.\n\n• **Why Erasure Happened**: Introduced in Java 5 so old Java 1.4 JARs (`ArrayList` without generics) remained 100% binary-compatible without breaking existing JVM bytecode.\n\n• **Runtime Limits From Erasure**:\n  - You cannot run `new T()`, `new T[10]`, or `obj instanceof List<String>` (`instanceof List<?>` works).\n  - `List<String>` and `List<Integer>` share ONE `.class` object at runtime.\n\n• **Bridge Methods**: When `MyComparable implements Comparable<String>`, after erasure `Comparable.compareTo` takes `Object`, while your class defines `compareTo(String)`. The compiler generates a hidden synthetic `compareTo(Object o)` **bridge method** that casts `o` to `String` and delegates to your method!",
            whyItExists: "Eliminates manual `ClassCastException` casts across Collections while maintaining 25+ years of Java binary backward compatibility.",
            flowDiagram: {
              title: "Compile-Time Check -> Type Erasure -> Bytecode Execution",
              subtitle: "What javac actually writes into your .class bytecode for Generics",
              steps: [
                {
                  step: 1,
                  icon: "✍️",
                  title: "Source Code: List<String> list = new ArrayList<>();",
                  desc: "Developer writes strongly typed generic parameters"
                },
                {
                  step: 2,
                  icon: "🛡️",
                  title: "javac Enforces Compile-Time Type Check",
                  desc: "list.add(\"Hi\") passes; list.add(42) fails compilation immediately",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "✂️",
                  title: "Type Erasure Strips <String> & Adds Casts",
                  desc: "Bytecode becomes raw List list + implicit (String) list.get(0) cast"
                }
              ],
              branches: {
                condition: "Is Subclass Overriding a Generic Parent Method?",
                options: [
                  {
                    label: "No Override Needed",
                    color: "blue",
                    badgeText: "▸ STANDARD ERASURE",
                    description: "Normal method calls",
                    steps: [
                      {
                        step: "S1",
                        icon: "📦",
                        title: "T Erased to Object or Bound",
                        desc: "Caller receives JVM-inserted checkcast bytecode instruction"
                      }
                    ]
                  },
                  {
                    label: "Implements Generic Interface",
                    color: "green",
                    badgeText: "✓ BRIDGE METHOD GENERATED",
                    description: "e.g., String implements Comparable<String>",
                    steps: [
                      {
                        step: "B1",
                        icon: "🌉",
                        title: "javac Emits Synthetic Bridge Method",
                        desc: "public int compareTo(Object o) { return compareTo((String) o); }"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "BINARY COMPATIBLE SINCE JAVA 1.4",
              terminalDesc: "Zero runtime class explosion; watch out for Heap Pollution and Class<T> tokens"
            },
            codeDemo: {
              language: "java",
              code: "// 1. Erasure in action:\nList<String> strList = new ArrayList<>();\nList<Integer> intList = new ArrayList<>();\nSystem.out.println(strList.getClass() == intList.getClass()); // TRUE!\n\n// 2. Workaround for erased T at runtime: pass Class<T> type token\npublic <T> T deserialize(String json, Class<T> targetClass) {\n    // Cannot do `new T()`, but CAN use targetClass with Jackson!\n    return objectMapper.readValue(json, targetClass);\n}",
              explanation: "Because `List<String>` and `List<Integer>` erase to the exact same `ArrayList.class`, frameworks like Jackson accept `Class<T>` or `TypeReference<T>` tokens to recover runtime types."
            },
            tradeoffs: "• Unlike C# reified generics, Java cannot optimize primitive `List<int>` without boxing (`Integer`) yet (Project Valhalla addresses this).",
            followUpQuestions: [
              {
                "question": "How does Jackson `new TypeReference<List<User>>() {}` bypass Type Erasure?",
                "answer": "Creating an anonymous subclass (`{}`) preserves the concrete superclass generic metadata (`ParameterizedType`) inside the `.class` constant pool, which Jackson reads via `getClass().getGenericSuperclass()`."
              },
              {
                "question": "Why can you NOT create `new T[]` or `instanceof List<String>` inside Java Generics, and what are Super Type Tokens (`ParameterizedTypeReference`)?",
                "answer": "Type Erasure strips `<String>` down into raw `List` inside bytecode so runtime JVM arrays lack concrete component type checks. Libraries like Jackson/Spring capture generic parameters cleanly via anonymous subclasses (`new TypeReference<List<Order>>() {}`) reading reflection metadata baked on superclass!"
              }
            ],
            usedInProduction: "Spring `ParameterizedTypeReference<ResponseDto<User>>` for `RestTemplate`/`WebClient`, and Jackson `TypeReference` for generic JSON lists.",
            relatedTopics: ["PECS Wildcards", "Bridge Methods", "TypeReference Pattern"]
          }
        },
        {
          id: "jc-gen-2",
          question: "What is PECS (`? extends T` vs `? super T`) in Java Generics?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Java Generics are **invariant** (`List<Integer>` is NOT a subtype of `List<Object>`). To accept flexible collections safely, use Joshua Bloch's **PECS** mnemonic: **Producer Extends** (`List<? extends Number>` lets you safely **read** Numbers, not add them) and **Consumer Super** (`List<? super Integer>` lets you safely **write/add** Integers, reading gives `Object`).",
            mentalModel: "A **Producer (`? extends Fruit`)** is a mystery basket guaranteed to hold *some* kind of Fruit — you can safely pull out a `Fruit` (read), but you can't toss an `Apple` inside because it might actually be a `Banana` basket! A **Consumer (`? super Integer`)** is a recycling bin for `Integer` or higher (`Number`, `Object`) — you can safely drop an `Integer` in (write), because every supertype bin accepts an Integer.",
            whatItIs: "• **Why `List<Integer>` != `List<Number>`**: If allowed, you could cast a `List<Integer>` to `List<Number>` and insert a `Double`, corrupting heap safety at runtime (arrays allowed covariance and fail at runtime with `ArrayStoreException`; Generics prevent it at compile time!).\n\n• **Producer Extends (`? extends T`)**:\n  - Use when your method **READS (produces)** items of type `T` from the collection.\n  - Can call `.get()` safely as `T`.\n  - Cannot call `.add()` (except `null`) because the exact subtype is unknown.\n\n• **Consumer Super (`? super T`)**:\n  - Use when your method **WRITES (consumes)** items of type `T` into the collection.\n  - Can call `.add(T)` or subtypes of `T`.\n  - `.get()` returns `Object` only.\n\n• **Unbounded (`?`)**: Use when reading only `Object` behavior (`List<?>` for `printSize` — unlike raw `List`, preserves type safety!).",
            whyItExists: "Powers every clean Java Collections & Stream API signature — e.g., `Collections.copy(List<? super T> dest, List<? extends T> src)` and `Stream.filter(Predicate<? super T>)`.",
            comparisonTable: {
              title: "PECS Cheat Sheet (? extends T vs ? super T)",
              headers: ["Wildcard Form", "Role", "Can Read As", "Can Write/Add T?", "JDK Standard Example"],
              rows: [
                ["Exact `<T>`", "Read & Write", "T", "Yes (exact T)", "List<Integer> list"],
                ["Producer `<? extends T>`", "Reads T out", "T safely", "NO (compile error!)", "dest.addAll(Collection<? extends E> c)"],
                ["Consumer `<? super T>`", "Writes T in", "Object only", "Yes (T & subtypes)", "stream.filter(Predicate<? super T>)"],
                ["Unbounded `<?>`", "Metadata only", "Object only", "NO (except null)", "list.size() / printAll(List<?>)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// JDK Collections.copy literally uses PECS:\npublic static <T> void copyAll(List<? extends T> source, List<? super T> dest) {\n    for (T item : source) {   // source PRODUCES T (? extends T)\n        dest.add(item);       // dest CONSUMES T   (? super T)\n    }\n}\n\nList<Integer> ints = List.of(1, 2, 3);\nList<Number> numbers = new ArrayList<>();\ncopyAll(ints, numbers); // Works cleanly! Integer extends Number, Number is super of Integer",
              explanation: "`source` only needs to produce elements safely read as `T` (`? extends T`), while `dest` needs to consume `T` elements into any broader collection (`? super T`)."
            },
            tradeoffs: "• Overusing wildcards inside method *return types* (`List<? extends Foo>`) annoys callers — only use PECS on **input parameters**.",
            followUpQuestions: [
              {
                "question": "Why does `Predicate<? super T>` in `Stream.filter` use `super` instead of `extends`?",
                "answer": "Because the Predicate **consumes** your stream element `T`! That lets you pass a broader `Predicate<Object>` (`Objects::nonNull`) into a `Stream<String>` without type errors."
              },
              {
                "question": "Why does `Collections.copy(List<? super T> dest, List<? extends T> src)` use BOTH `super` AND `extends` in one signature?",
                "answer": "`src` only **produces** items (`extends T`: safely read as `T`, could be `List<Integer>` for `Number`), while `dest` only **consumes** items (`super T`: safely accepts any `T` written into `List<Object>`) — the textbook PECS (`Producer Extends, Consumer Super`) proof!"
              }
            ],
            usedInProduction: "Used throughout Java's `Collections`, `Stream`, `Comparator.comparing`, and Spring Data utility signatures.",
            relatedTopics: ["Generics Type Erasure", "Array Covariance Trap", "Java Stream Signatures"]
          }
        }
      ]
    }
  ]
};
