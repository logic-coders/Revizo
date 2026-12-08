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
            quickAnswer: "The 4 OOP pillars are Encapsulation (protecting state), Abstraction (hiding complexity), Inheritance (extending a parent class), and Polymorphism (same method call, different runtime behavior). Favor Composition (holding a helper object) over Inheritance because deep parent hierarchies are rigid and fragile.",
            mentalModel: "Inheritance is like a genetic family tree—you inherit every trait from your parent class whether you need it or not. Composition is like building a car from swappable parts: if you hold a `Motor` interface instead of extending `GasEngine`, you can swap in an electric motor later without rebuilding the chassis.",
            whatItIs: "Each of the 4 pillars solves a different part of structuring maintainable Java code:\n\n1. **Encapsulation:** Keeping an object's fields `private` and exposing controlled methods (like `deposit(amount)`) so callers cannot put the object into an invalid state.\n2. **Abstraction:** Hiding messy step-by-step work behind a simple contract. When you call `notifier.send(msg)`, you don't need to know whether an email server or SMS gateway runs underneath.\n3. **Inheritance (`IS-A`):** A child class reuses and extends a parent class (`Dog extends Animal`). Java allows extending only one class, so inheritance creates a permanent compile-time bond.\n4. **Polymorphism (Many Forms):** Lets one piece of code work with many implementations:\n   • **Compile-time (Overloading):** Same method name in a class, different parameter lists.\n   • **Runtime (Overriding):** A parent or interface reference (`Notifier n = new EmailNotifier()`) runs the actual object's overridden method at runtime.\n5. **Why Composition (`HAS-A`) Usually Wins:** Instead of subclassing `EmailNotifier`, `AlertService` holds a `Notifier` field. If the parent class changes internally, subclasses can silently break (the **Fragile Base Class** problem), whereas composition lets you swap or mock collaborators cleanly.",
            whyItExists: "Real-world software requirements change constantly. Deep inheritance trees lock classes together and break easily when a base class evolves, whereas composition lets teams add new features, swap providers, and write fast unit tests without rewriting existing code.",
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
              explanation: "`AlertService` delegates delivery to a `Notifier` interface instead of extending `EmailNotifier`, so you can plug in SMS, Slack, or a mock in tests without changing `AlertService`.",
            },
            tradeoffs: "• **Advantages of Composition:** Keeps classes loosely coupled, easy to unit test with mocks, and flexible enough to swap implementations at runtime.\n• **Advantages of Inheritance:** Useful when a genuine, stable `IS-A` relationship exists (such as `ArrayList extends AbstractList`) and you want shared base scaffolding.\n• **Limitations of Inheritance:** Limited to a single superclass in Java, exposes parent internals to subclasses, and risks breaking children when the parent changes.",
            followUpQuestions: [
              {
                question: "Can static or private methods be overridden in Java for polymorphism?",
                answer: "No. `static` methods belong to the class and are resolved at compile time using the variable's declared type (known as method hiding, not overriding). `private` methods are invisible to subclasses, so they cannot be overridden either.",
              },
              {
                question: "What is the Fragile Base Class problem?",
                answer: "It happens when a seemingly safe change to a parent class's internal implementation silently breaks subclasses. For example, if a parent's `addAll()` starts calling `add()` internally, a subclass that overrides both methods to count added items will double-count every element.",
              }
            ],
            usedInProduction: "Spring Framework's Dependency Injection relies entirely on composition and interface polymorphism—for example, an `OrderService` receives a `PaymentGateway` interface in its constructor rather than extending a concrete `StripePaymentService`.",
            importantTakeaways: [
              "Encapsulation protects state, Abstraction hides details, Inheritance reuses code, and Polymorphism dispatches behavior dynamically.",
              "Prefer Composition (`HAS-A`) over Inheritance (`IS-A`) unless a true, permanent subtype relationship exists.",
              "Runtime polymorphism works only on instance methods—`static` and `private` methods are never overridden.",
            ],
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
            quickAnswer: "An Abstract Class is a partial base class that can hold mutable instance fields, constructors, and shared state for closely related subclasses. An Interface defines a capability contract that any class can implement alongside other interfaces, supporting `default`, `static`, and `private` helper methods.",
            mentalModel: "An Abstract Class is a partially built car chassis—it already has wheels and shared wiring bolted in (instance fields and constructors), and subclasses finish the body. An Interface is like a USB-C port or a driver's license: completely unrelated devices (a laptop, a lamp, a phone) can all implement the same plug contract.",
            whatItIs: "Choose between an Abstract Class and an Interface based on state, inheritance limits, and contract style:\n\n1. **Inheritance Rules:** A class can `extend` only **one** abstract class, but it can `implement` **many** interfaces.\n2. **Fields and State:** Abstract classes can store mutable `private` or `protected` instance fields (like a `serviceName` or connection reference). Interfaces can only declare `public static final` constants.\n3. **Constructors:** Abstract classes have constructors that run via `super()` when a subclass is created to validate or set up shared state. Interfaces cannot have constructors.\n4. **Modern Interface Methods (Java 8 & 9+):**\n   • **Java 8 `default` and `static` methods:** Let interfaces add new methods with default implementations without breaking older classes that implement the interface.\n   • **Java 9 `private` methods:** Let `default` methods inside the same interface share internal helper code without exposing it publicly.",
            whyItExists: "Interfaces let unrelated classes share common capabilities (such as `Comparable` or `AutoCloseable`) without forcing them into one family tree, while abstract classes prevent duplicating shared fields, constructors, and lifecycle logic across closely related subclasses.",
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
              explanation: "`AuditLogger` defines a public contract plus `default` and `private` helper logic with no instance state, while `BaseService` holds a `protected final` field initialized through its constructor—something an interface cannot do.",
            },
            tradeoffs: "• **Advantages of Interfaces:** Flexible (classes can implement multiple), easy to mock or retrofit onto existing classes, and compatible with lambdas when they have one abstract method.\n• **Advantages of Abstract Classes:** Can share mutable state, constructors, and `protected` methods across a tight family of subclasses.\n• **Limitations:** Choosing an abstract class locks subclasses out of extending any other base class.",
            followUpQuestions: [
              {
                question: "If interfaces now support `default` and `private` methods, do we still need abstract classes?",
                answer: "Yes. Interfaces still cannot store instance fields (mutable per-object state), cannot define constructors to validate state on creation, and cannot expose `protected` methods visible only to subclasses."
              },
              {
                question: "Why did Java 8 add `default` and `static` methods to interfaces?",
                answer: "When Java 8 introduced Streams, Oracle needed to add `.stream()` to `Collection` without breaking millions of existing custom `List` and `Set` classes in the wild. `default` methods let interfaces provide a built-in fallback implementation automatically."
              }
            ],
            usedInProduction: "Java's own Collections Framework pairs both: `List` (interface) defines the contract callers depend on, while `AbstractList` (abstract class) provides shared `iterator()`, `equals()`, and `hashCode()` scaffolding.",
            importantTakeaways: [
              "A class can extend only 1 abstract class, but can implement multiple interfaces.",
              "Use an abstract class when subclasses share instance fields or constructor initialization; use an interface for capabilities and contracts.",
              "Java 8 added `default` and `static` methods to interfaces; Java 9 added `private` helper methods.",
            ],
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
            quickAnswer: "`==` checks whether two variables hold the same primitive value or point to the exact same object in memory. `.equals()` checks whether two objects have the same logical content. By contract, if `a.equals(b)` is `true`, both objects must return the exact same `hashCode()`.",
            mentalModel: "Think of a library organized by first letter (`hashCode()`): it points you straight to the right shelf (bucket). Once you reach that shelf, `.equals()` compares the book titles one by one. If two identical books have different `hashCode()` numbers, the librarian puts them on different shelves and can never find your copy.",
            whatItIs: "Understanding `==`, `.equals()`, and `hashCode()` prevents subtle collection lookup bugs:\n\n1. **`==` Operator:** Compares raw values directly—for primitives (`5 == 5`), it compares numbers; for objects (`ref1 == ref2`), it checks if both references point to the exact same memory address on the heap.\n2. **`.equals(Object)` Method:** Inherited from `java.lang.Object`, where it originally just runs `==`. Value classes like `String`, `Integer`, and Java `record`s override it to compare their actual contents.\n3. **The `equals()` & `hashCode()` Contract:**\n   • **Rule 1:** If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` **must** be `true`.\n   • **Rule 2:** Having the same `hashCode()` does *not* force `equals()` to be `true`—unrelated keys can collide in the same bucket.\n4. **What Breaks If You Override Only One:**\n   • **Override `equals()` without `hashCode()`:** Two logically equal keys get different default memory-based hash codes, so `HashMap.get(key)` looks in the wrong bucket and returns `null`.\n   • **Override `hashCode()` without `equals()`:** Both keys land in the same bucket, but `Object.equals()` (`==`) sees different memory addresses and treats them as separate duplicates.",
            whyItExists: "Hash-based collections (`HashMap`, `HashSet`, `ConcurrentHashMap`) use `hashCode()` to jump straight to one bucket in `O(1)` time and then use `.equals()` to confirm the exact key inside that bucket. Breaking the contract silently breaks lookups and deduplication.",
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
              explanation: "Always implement `equals()` and `hashCode()` using the exact same immutable fields (here `id`), and compare wrapper objects like `Integer` with `.equals()` instead of `==`.",
            },
            tradeoffs: "• **Advantages:** Following the contract keeps `HashMap` and `HashSet` lookups fast (`O(1)`) and reliable, and Java `record`s generate both methods cleanly for value objects.\n• **Limitations / Pitfalls:** Never base `hashCode()` on mutable fields—if a field changes after inserting an object into a `HashSet`, its hash changes and the object becomes unreachable inside the set.",
            followUpQuestions: [
              {
                question: "Why does `Integer a = 127; Integer b = 127; a == b` return `true` while `200 == 200` returns `false`?",
                answer: "`Integer.valueOf()` caches values from `-128` to `127` in `IntegerCache`, returning the exact same object instance. Numbers outside that range allocate distinct `Integer` objects on the heap, so `==` compares two different memory addresses and returns `false`."
              },
              {
                question: "What happens in Spring Data JPA entities if `equals()` and `hashCode()` rely solely on an auto-generated database `@Id`?",
                answer: "Before saving, two brand-new entities both have `id == null`, making a `HashSet` treat them as duplicates. Worse, after `save()`, the `id` changes from `null` to `42`, which changes `hashCode()` mid-transaction and loses the entity inside any `Set` or `Map`. Base entity equality on an immutable business UUID or a fixed class hash instead."
              }
            ],
            usedInProduction: "Services use `equals()` and `hashCode()` on composite cache keys in Redis/Caffeine, on deduplicated `Set<Order>` associations in JPA, and on Java `record` DTOs in request routing.",
            importantTakeaways: [
              "Always override `equals()` and `hashCode()` together using the exact same immutable fields.",
              "Compare `String`, `Integer`, `Long`, and domain objects with `.equals()` or `Objects.equals()`, never `==`.",
              "Prefer Java `record`s for value keys because the compiler generates a contract-compliant `equals()` and `hashCode()` automatically.",
            ],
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
            quickAnswer: "Java is strictly pass-by-value—always. For primitives, Java copies the raw number; for objects, it copies the memory address (the reference value) into the method. That is why mutating an object's fields affects the caller, while reassigning `param = new Object()` never changes the caller's variable.",
            mentalModel: "Imagine handing a friend a copy of your house address on a sticky note. Your friend can drive to your house and paint your living room wall (mutating the object), and you will see the new paint. But if your friend crosses out the address on their sticky note and writes a new one (reassigning the parameter), your actual house does not move.",
            whatItIs: "Here is how parameter passing and method signatures work in Java:\n\n1. **Pass-by-Value for Primitives:** Passing `int x` copies the number into the method's parameter. Changing `x = 99` inside the method leaves the caller's variable untouched.\n2. **Pass-by-Value for Object References:** Passing an object copies its pointer (memory address) into the method:\n   • Calling `box.val = 99` follows that pointer to the shared object on the heap, so the caller sees `99`.\n   • Reassigning `box = new Box()` only points the method's local copy at a new object, leaving the caller's reference pointing to the original one.\n3. **Method Overloading (Compile-Time Polymorphism):** Defining multiple methods with the same name in a class using **different parameter lists** (count, types, or order). Changing only the return type does not count as overloading.\n4. **Method Overriding (Runtime Polymorphism):** Redefining a parent class's method in a subclass with the **exact same name and parameters**, the same or narrower subtype return type, the same or wider visibility, and no broader checked exceptions.",
            whyItExists: "If developers mistakenly think Java is pass-by-reference, they try to write `swap(a, b)` helpers that fail silently or accidentally mutate caller-owned lists inside utility methods. Understanding reference copying clarifies both parameter behavior and defensive copying.",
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
              explanation: "Changing `param.val` mutates the shared `Box` object on the heap so `main` prints `99`, whereas `param = new Box()` only redirects the local parameter inside `mutateAndReassign`.",
            },
            tradeoffs: "• **Advantages:** Passing references by value guarantees a helper method can never accidentally reassign a caller's local variable.\n• **Limitations / Pitfalls:** Because both caller and callee share the same heap object, mutating input collections inside a helper causes unexpected side effects—prefer returning new objects or taking defensive copies.",
            followUpQuestions: [
              {
                question: "Can an overriding method throw a broader checked exception than the parent method?",
                answer: "No. An overriding method may throw the same checked exceptions, narrower subclass exceptions, fewer exceptions, or none at all (plus any unchecked `RuntimeException`). Throwing a broader checked exception would break callers catching only the parent's declared exception."
              },
              {
                question: "What is a Covariant Return Type in Method Overriding?",
                answer: "When overriding a parent method that returns `Number getValue()`, a subclass can narrow the return type to a subtype like `Integer getValue()`. Notice that parameter types must still match identically—changing parameter types creates an overload, not an override."
              }
            ],
            usedInProduction: "Spring service layers and domain constructors use defensive copying (`List.copyOf(items)`) on passed-in collections because callers retain a copy of the original list reference and could otherwise mutate it later.",
            importantTakeaways: [
              "Java always passes by value: primitives pass a value copy; objects pass a copy of the memory reference.",
              "You can mutate a passed object's fields, but reassigning the parameter variable never affects the caller.",
              "Overloading varies parameter lists at compile time; overriding matches the signature at runtime and allows narrower return types.",
            ],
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
            quickAnswer: "`String` is immutable (a `final` class holding a private `byte[]` array that cannot be modified) for four main reasons: memory sharing in the String Pool, fast cached `hashCode()` lookups, automatic thread safety, and security.",
            mentalModel: "Think of the String Pool as a shared master dictionary on a library table. If 1,000 parts of your app need the word `\"SUCCESS\"`, every variable holds a bookmark pointing to the exact same page. Because the dictionary is sealed under glass (immutable), nobody can scribble over `\"SUCCESS\"` and corrupt it for everyone else.",
            whatItIs: "Making `String` unchangeable unlocks four major benefits across the JVM:\n\n1. **String Constant Pool Sharing:** When multiple variables hold the same literal (`\"Java\"`), Java stores just one copy in the String Pool inside the heap and points every reference to it.\n2. **Cached `hashCode()` for Fast Maps:** Because a `String`'s characters never change, Java computes its hash code once and caches it—making `String` keys fast in `HashMap` and `ConcurrentHashMap`.\n3. **Built-in Thread Safety:** Multiple threads can read and pass the same `String` around simultaneously without locks or synchronization.\n4. **Security for Sensitive Inputs:** File paths, database URLs, and class names cannot be silently modified after a security check approves them.",
            internalWorking: "Under the hood, two JVM optimizations keep `String` memory lean:\n\n1. **Heap String Pool (Java 7+):** The String Pool (`StringTable`) moved out of fixed-size PermGen into the main heap, so unused pooled strings can be garbage collected.\n2. **Compact Strings (Java 9+):** Instead of always storing 2 bytes per character (`char[]`), `String` now stores a `private final byte[] value` plus a 1-byte `coder` flag (`0` for 1-byte Latin-1/ASCII, `1` for 2-byte UTF-16)—cutting string heap usage by roughly 35–45% in typical backend apps.",
            whyItExists: "Strings routinely take up 25–40% of a Java server's heap memory. Without immutability, pooling, and Compact Strings, processing JSON payloads and HTTP headers would waste huge amounts of RAM and trigger frequent garbage collection pauses.",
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
              explanation: "Literals `s1` and `s2` share the same pooled object (`s1 == s2`), `new String(\"Java\")` allocates a separate heap object (`s1 != s3`), and `intern()` returns the pooled reference (`s1 == s4`).",
            },
            tradeoffs: "• **Advantages:** Safe sharing across threads, zero-cost defensive copies (you never need to clone a `String`), and `O(1)` cached hash codes in maps.\n• **Limitations:** Concatenating strings with `+=` inside a loop creates `O(N^2)` throwaway objects—always use `StringBuilder` in loops. Also avoid calling `.intern()` on millions of unique user strings, which bloats the global `StringTable` (use G1GC's `-XX:+UseStringDeduplication` instead).",
            followUpQuestions: [
              {
                question: "How many objects are created by `String s = new String(\"abc\")`?",
                answer: "If `\"abc\"` is not yet in the String Pool, **2 objects** are created: one pooled literal `\"abc\"` and one separate `String` object on the regular heap. If `\"abc\"` is already in the pool, only **1 heap object** is created."
              },
              {
                question: "How does Java 9's Compact Strings optimization save memory?",
                answer: "Before Java 9, every character used a 2-byte `char`, wasting half the space for standard ASCII text. Java 9 checks if a string fits in 1-byte Latin-1 characters and stores it in a `byte[]` with a `coder` flag, shrinking string memory in typical microservices by around 35–45%."
              }
            ],
            usedInProduction: "Production JVM flags like G1GC's `-XX:+UseStringDeduplication` inspect duplicate `byte[]` arrays inside `String` objects parsed from JSON payloads and point them to a single shared array automatically.",
            importantTakeaways: [
              "`String` is immutable for String Pool sharing, cached `hashCode()`, thread safety, and security.",
              "Since Java 7, the String Pool lives in the main heap so unused pooled strings can be garbage collected.",
              "Java 9+ Compact Strings store ASCII/Latin-1 text at 1 byte per character instead of 2 bytes.",
            ],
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
            quickAnswer: "`String` is immutable and creates a new object whenever modified. `StringBuilder` is mutable and fast for building strings inside a single thread (the default choice for loops). `StringBuffer` is an older, thread-safe version of `StringBuilder` whose `synchronized` methods add unnecessary locking overhead in most modern code.",
            mentalModel: "`String` is carving words into stone—every edit requires a brand-new tablet. `StringBuilder` is your personal whiteboard where you erase and append freely with zero waiting. `StringBuffer` is a whiteboard inside a locked room—safe for two people at once, but slower because each person must grab and release the key.",
            whatItIs: "All three represent text, but they differ in mutability, thread safety, and speed:\n\n1. **`String` (Immutable):** Safe to share anywhere and cached in the String Pool, making it ideal for map keys, constants, and DTO fields. However, modifying it in a loop forces Java to keep copying all prior characters.\n2. **`StringBuilder` (Mutable, Unsynchronized):** Introduced in Java 5 as a fast, resizable text buffer (`newCapacity = oldCapacity * 2 + 2`). Because its methods have no synchronization locks, it is the fastest way to assemble strings inside loops or methods.\n3. **`StringBuffer` (Mutable, Synchronized):** Around since Java 1.0, every method (`append`, `insert`) uses `synchronized` for thread safety. In practice, building strings almost always happens inside a single thread's local variable, so `StringBuffer`'s locks are rarely needed.",
            whyItExists: "Using `String` with `+=` inside a 10,000-item loop allocates 10,000 temporary buffers and wastes CPU copying characters repeatedly (`O(N^2)`). `StringBuilder` solves this by appending into a single buffer in linear `O(N)` time.",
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
              explanation: "In a loop, `result += i + \",\"` allocates and copies a growing string on every pass (`O(N^2)`), while a pre-sized `StringBuilder` reuses one internal buffer in `O(N)` time.",
            },
            tradeoffs: "• **Advantages:** `StringBuilder` avoids synchronization overhead and delivers `O(N)` performance in loops (especially when pre-sized with `new StringBuilder(capacity)`).\n• **Limitations:** `StringBuilder` is not thread-safe if shared across threads—use `StringBuffer` only for legacy shared buffers, or build locally and return an immutable `String`.",
            followUpQuestions: [
              {
                question: "Does `String s = \"a\" + \"b\" + \"c\"` create 3 objects?",
                answer: "No. When joining constant literals, the Java compiler folds them at compile time directly into `\"abc\"` in the `.class` file, creating zero extra runtime objects."
              },
              {
                question: "How does modern Java optimize `+` on one line, and why is `+=` in a loop still slow?",
                answer: "For a single statement like `a + b + c`, Java 9+ uses `invokedynamic` (`StringConcatFactory.makeConcatWithConstants`) to calculate the final size once and allocate a single buffer. Inside a `for` loop, however, each iteration still copies the entire accumulated `result` string from scratch (`O(N^2)`), so always declare `StringBuilder` outside the loop."
              }
            ],
            usedInProduction: "High-throughput CSV exporters, dynamic SQL builders, and logging frameworks like Logback/SLF4J use local or thread-local `StringBuilder` instances to format text with minimal garbage collection.",
            importantTakeaways: [
              "Use `String` for fixed values and map keys, `StringBuilder` for loops and dynamic assembly, and avoid `StringBuffer` in new code.",
              "Single-line `+` is fast in Java 9+, but `+=` inside loops is always `O(N^2)`.",
              "Pass an estimated capacity to `new StringBuilder(capacity)` for large outputs to avoid array resizing copies.",
            ],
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
            quickAnswer: "A Shallow Copy copies top-level fields and shares references to nested mutable objects, so editing a nested list in the copy edits the original too. A Deep Copy duplicates nested objects recursively so both are independent. Defensive Copying clones mutable inputs or outputs at class boundaries to protect immutability.",
            mentalModel: "A shallow copy is like making a spare key to your house—there are two keys, but only one house, so if someone rearranges the living room, both keyholders see it. A deep copy is building an identical second house with duplicate furniture so changes in one never affect the other.",
            whatItIs: "Controlling how objects are copied prevents unintended shared-state bugs:\n\n1. **Shallow Copy:** Copies primitive fields (`int`, `boolean`) by value, and copies object references (pointers) by address. If a `Customer` holds a `List<String> tags`, both the original and shallow copy point to the exact same `ArrayList`.\n2. **Deep Copy:** Creates a new parent object *and* recursively duplicates every mutable nested object (for example, `new ArrayList<>(other.tags)`), making the original and copy 100% independent.\n3. **Defensive Copying:** Copying mutable parameters inside a constructor—and returning unmodifiable views or copies from getters—so callers cannot secretly mutate your object's internal state afterward.\n4. **Why Modern Java Avoids `Cloneable` / `.clone()`:** `Cloneable` is an awkward marker interface that does not even declare a `clone()` method, `super.clone()` bypasses constructors (causing issues with `final` fields), and it defaults to shallow copies. Instead, use **Copy Constructors** (`new Customer(other)`), static factory methods, or `List.copyOf()`.",
            whyItExists: "When two parts of an application (such as a cache and an HTTP handler, or two concurrent threads) accidentally share a pointer to the same mutable list or `Date`, a mutation in one place silently corrupts data in the other.",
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
              explanation: "`Customer` defensively copies `tags` in its constructor, offers a clean copy constructor instead of `Cloneable`, and returns an unmodifiable view from `getTags()` so callers cannot mutate its internal list.",
            },
            tradeoffs: "• **Advantages:** Deep and defensive copying guarantee strong isolation and thread safety for domain objects.\n• **Limitations:** Deep copying large object graphs allocates extra memory—skip copying fields that are already immutable (`String`, `Instant`, or Java `record`s containing immutable fields).",
            followUpQuestions: [
              {
                question: "When does `List.copyOf(list)` throw an exception?",
                answer: "`List.copyOf(list)` throws a `NullPointerException` if the input list itself is `null` or if any element inside the list is `null`."
              },
              {
                question: "Why is `Object.clone()` avoided in modern Java?",
                answer: "`Cloneable` does not declare a `clone()` method, forces checked `CloneNotSupportedException` handling, bypasses constructors (making `final` fields awkward), and defaults to shallow copying. Explicit copy constructors (`new Order(existing)`) or Java `record`s with `List.copyOf()` are cleaner and safer."
              }
            ],
            usedInProduction: "Domain-Driven Design value objects, configuration snapshots, and multi-threaded caches rely on copy constructors and `List.copyOf()` so callers cannot mutate cached state.",
            importantTakeaways: [
              "Shallow copy shares nested mutable references; deep copy duplicates nested mutable objects completely.",
              "Defensive copying at constructors and getters protects immutable classes from external mutations.",
              "Prefer copy constructors (`new Foo(other)`) and `List.copyOf()` over `Cloneable` and `.clone()`.",
            ],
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
            quickAnswer: "`double` uses binary floating-point arithmetic, which cannot represent exact base-10 decimals like `0.1` (`0.1 + 0.2` equals `0.30000000000000004`). `BigDecimal` stores exact decimal digits with explicit rounding rules, making it mandatory for money, taxes, and ledger totals.",
            mentalModel: "Calculating money with `double` is like weighing gold dust on a bathroom scale that rounds in binary—tiny fractions vanish or appear out of nowhere. `BigDecimal` is a precision laboratory scale that records every decimal digit and lets you specify the exact rounding rule.",
            whatItIs: "Using `BigDecimal` safely requires following four simple habits:\n\n1. **Why `double` Fails for Money:** Base-10 fractions like `0.1` or `0.2` are repeating infinite decimals in base-2 binary (just like `1/3 = 0.333...` in base 10). Those tiny rounding errors compound across invoices, interest calculations, and tax splits.\n2. **Construct from `String` or `valueOf()`:** Never pass a `double` literal to `new BigDecimal(0.1)`—that pulls in binary noise before `BigDecimal` even starts! Always use `new BigDecimal(\"0.1\")` or `BigDecimal.valueOf(0.1)`.\n3. **Compare with `.compareTo()`, Not `.equals()`:** `new BigDecimal(\"1.0\").equals(new BigDecimal(\"1.00\"))` returns `false` because `.equals()` checks both value *and* decimal scale (`1` vs `2` decimal places). Use `a.compareTo(b) == 0` for numeric equality.\n4. **Always Pass a `RoundingMode` to `.divide()`:** Dividing `1` by `3` produces an infinite decimal and throws an `ArithmeticException` unless you supply scale and rounding, such as `.divide(divisor, 2, RoundingMode.HALF_UP)` (or `HALF_EVEN` for banker's rounding).",
            whyItExists: "Accounting ledgers, payment gateways, and tax engines must reconcile to the exact cent against SQL `DECIMAL` columns. Even a fraction-of-a-cent binary rounding drift across millions of transactions breaks financial audits.",
            codeDemo: {
              language: "java",
              code: "BigDecimal a = new BigDecimal(\"0.1\");  // NEVER new BigDecimal(0.1)!\nBigDecimal b = new BigDecimal(\"0.2\");\nSystem.out.println(a.add(b));           // Exact 0.3!\n\nBigDecimal one = new BigDecimal(\"1.0\");\nBigDecimal oneZero = new BigDecimal(\"1.00\");\nSystem.out.println(one.equals(oneZero));           // false (scale differs!)\nSystem.out.println(one.compareTo(oneZero) == 0);   // true  (same numeric value!)",
              explanation: "Constructing from `String` keeps `0.1 + 0.2` exact (`0.3`), and `compareTo()` treats `1.0` and `1.00` as equal even though their decimal scales differ.",
            },
            tradeoffs: "• **Advantages:** Exact base-10 arithmetic, immutable objects, and explicit control over decimal scale and `RoundingMode`.\n• **Limitations:** `BigDecimal` allocates heap objects and is slower than primitives—for ultra-high-frequency trading or simple single-currency pricing, teams sometimes store integer minor units (`long cents`), though `double` must never be used for money.",
            followUpQuestions: [
              {
                question: "Why does a PostgreSQL `DECIMAL` column still lose precision if mapped to a Java `Double`?",
                answer: "Because the JDBC driver converts the exact database `DECIMAL` value into an IEEE-754 binary `Double` as soon as it enters JVM memory, introducing floating-point approximation errors before your Java code even runs."
              },
              {
                question: "Why does `new BigDecimal(0.1)` introduce precision bugs compared to `BigDecimal.valueOf(0.1)`?",
                answer: "The Java literal `0.1` is already converted into the imprecise binary `double` `0.10000000000000000555...` before the `new BigDecimal(double)` constructor runs. `BigDecimal.valueOf(0.1)` calls `Double.toString(0.1)` first (`\"0.1\"`), and `new BigDecimal(\"0.1\")` avoids binary conversion altogether."
              }
            ],
            usedInProduction: "Payment processors (Stripe, Adyen, PayPal) and Spring Data JPA billing entities map SQL `NUMERIC`/`DECIMAL` columns directly to `BigDecimal` (or integer minor currency units in `long`).",
            importantTakeaways: [
              "Never use `float` or `double` for money, prices, or percentages.",
              "Always construct `BigDecimal` from a `String` (`new BigDecimal(\"0.1\")`) or `BigDecimal.valueOf(...)`.",
              "Use `compareTo() == 0` instead of `.equals()` when comparing numeric values, and always specify `RoundingMode` in `.divide()`.",
            ],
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
            quickAnswer: "Everything throwable extends `Throwable`, which branches into `Error` (severe JVM failures you shouldn't catch) and `Exception`. Within `Exception`, subclasses of `RuntimeException` are unchecked (no `throws` required), while all others are checked (`IOException`, `SQLException`) and must be handled at compile time.",
            mentalModel: "A checked exception is a predictable flat tire (`IOException` when a file goes missing)—the compiler checks that you packed a spare (`try-catch` or `throws`). An unchecked `RuntimeException` is forgetting to put fuel in the tank (`NullPointerException`)—you fix the bug rather than wrapping every line in `try-catch`. An `Error` is the engine catching fire (`OutOfMemoryError`)—you cannot safely catch it and keep driving.",
            whatItIs: "Java organizes failures into a clear hierarchy under `java.lang.Throwable`:\n\n1. **`Error` (Fatal JVM Problems):** Serious system failures like `OutOfMemoryError` or `StackOverflowError`. Your app cannot meaningfully recover from these, so let the process fail cleanly.\n2. **Checked Exceptions (`Exception` excluding `RuntimeException`):** External, recoverable issues such as `IOException`, `SQLException`, or `TimeoutException`. The compiler forces you either to catch them with `try-catch` or declare them with `throws`.\n3. **Unchecked Exceptions (`RuntimeException` subclasses):** Code bugs or business-rule failures such as `NullPointerException`, `IllegalArgumentException`, or Spring's `DataAccessException`. The compiler does not force `try-catch` clutter on every caller.\n4. **Spring `@Transactional` Trap:** By default, Spring rolls back a database transaction **only** on unchecked (`RuntimeException` or `Error`) exceptions. If a method throws a checked exception (like `IOException`), Spring commits the partial transaction unless you explicitly write `@Transactional(rollbackFor = Exception.class)`.",
            whyItExists: "Separating unrecoverable JVM crashes from external I/O errors and programming bugs helps keep error handling intentional—and lets modern frameworks like Spring translate low-level checked exceptions into clean domain `RuntimeException`s handled centrally.",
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
              explanation: "The low-level checked `IOException` is caught at the file-reading boundary and wrapped into a domain unchecked `OrderLoadException` with `ex` attached so the original stack trace is preserved.",
            },
            tradeoffs: "• **Advantages of Checked Exceptions:** Make external failure modes explicit in method signatures so callers remember to handle or retry them.\n• **Limitations:** Excessive checked exceptions bloat method signatures, break Java Stream lambdas (since `Function` and `Consumer` do not allow checked exceptions), and tempt developers into swallowing errors with empty `catch (Exception e) {}` blocks.",
            followUpQuestions: [
              {
                question: "In `try { return 1; } finally { return 2; }`, what does Java return?",
                answer: "It returns `2`, not `1`. Worse, if an exception was thrown inside the `try` block, a `return` inside `finally` silently swallows that exception and hides the crash—so never put `return` inside a `finally` block."
              },
              {
                question: "Why does Spring `@Transactional` roll back on `RuntimeException` yet commit on checked exceptions by default?",
                answer: "Spring follows classic EJB conventions that treat checked exceptions as expected business outcomes rather than system failures. To roll back on checked exceptions too, configure `@Transactional(rollbackFor = Exception.class)`."
              }
            ],
            usedInProduction: "Spring Boot wraps checked `SQLException`s into unchecked `DataAccessException`s, and REST services handle domain `RuntimeException`s globally in `@RestControllerAdvice` to return clean HTTP 4xx/5xx responses.",
            importantTakeaways: [
              "`Throwable` splits into `Error` (don't catch) and `Exception` (checked vs unchecked `RuntimeException`).",
              "Wrap low-level checked exceptions at service boundaries while keeping the original cause (`new DomainException(msg, ex)`).",
              "Remember Spring's `@Transactional` only rolls back on unchecked exceptions unless `rollbackFor = Exception.class` is set.",
            ],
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
            quickAnswer: "`try-with-resources` automatically closes any `AutoCloseable` resource (like a file stream or database connection) in reverse creation order when exiting the block. If both the `try` body and `close()` throw errors, the main `try` exception is thrown and the `close()` error is attached via `getSuppressed()`.",
            mentalModel: "Manual `try-finally` is like tripping over a root and losing your medical receipt because you spilled your coffee while cleaning up. `try-with-resources` closes everything cleanly in reverse order and staples any cleanup error onto the main crash report (`getSuppressed()`) so the root cause is never lost.",
            whatItIs: "Here is why `try-with-resources` (Java 7+) replaced manual `finally` cleanup and `finalize()`:\n\n1. **The `AutoCloseable` Contract:** Any class implementing `AutoCloseable` (or `Closeable`) can be declared inside `try (...)`—for example, `Connection`, `PreparedStatement`, or `BufferedReader`.\n2. **Reverse Closing Order:** If you open `r1` and then `r2`, Java closes `r2.close()` first and `r1.close()` second—safely closing outer wrappers before the underlying stream or connection.\n3. **Preserving the Real Exception (`getSuppressed()`):** In an old `try-finally` block, if both `try` and `finally { r.close(); }` threw exceptions, the `close()` exception overwrote and erased the original error. `try-with-resources` throws the original `try` exception and attaches any `close()` errors with `primaryEx.addSuppressed(closeEx)`.\n4. **Java 9 Variable Shorthand:** Variables declared before the `try` block (as long as they are effectively final) can be passed directly as `try (conn; var stmt = ...)`.\n5. **Why `finalize()` Was Deprecated (Java 9+):** `finalize()` runs unpredictably on a background GC thread (or never runs at all), slows down object creation and GC, and can accidentally resurrect dead objects. Always use `try-with-resources` (or `java.lang.ref.Cleaner` for native memory).",
            internalWorking: "The `javac` compiler desugars `try (R r = open()) { work(); }` into nested `try-catch-finally` bytecode automatically:\n\n1. Saves any exception thrown by `work()` in a local variable (`primaryEx`).\n2. Calls `r.close()` inside a compiler-generated `finally` block (checking `r != null`).\n3. If `r.close()` throws while `primaryEx` already exists, it catches `closeEx` and calls `primaryEx.addSuppressed(closeEx)` before rethrowing `primaryEx`.",
            whyItExists: "Forgetting to close a JDBC connection, file handle, or HTTP stream—or losing the real stack trace when `close()` fails—leads directly to exhausted connection pools, OS `Too many open files` crashes, and impossible-to-debug incidents.",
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
              explanation: "The compiler automatically closes `stmt` first and `conn` second when exiting the block, while keeping the original `SQLException` at the top level and attaching any `close()` failures via `getSuppressed()`."
            },
            tradeoffs: "• **Advantages:** Eliminates resource-leak boilerplate, guarantees reverse close order, and never hides the root cause exception.\n• **Limitations:** Custom `AutoCloseable.close()` methods should be written idempotently (safe if called twice) and avoid throwing generic `Exception` when a narrower type like `IOException` fits.",
            followUpQuestions: [
              {
                question: "In what order are resources closed if `ResourceA` throws during initialization before `ResourceB` is created?",
                answer: "Only resources that finished opening are closed. Because `ResourceA`'s constructor threw an exception, `ResourceB` is never created and `r1.close()` is not called on an uninitialized object."
              },
              {
                question: "What happens inside `try-with-resources` if both the `try` body and `close()` throw exceptions?",
                answer: "Unlike a manual `try-finally` block (where the `close()` error silently overwrites the `try` error), `try-with-resources` throws the original `try` body exception and attaches the `close()` failure onto `e.getSuppressed()`."
              }
            ],
            usedInProduction: "Static analysis rules like SonarQube (`java:S2095`) enforce `try-with-resources` across every JDBC `Connection`, `PreparedStatement`, HTTP response body, file stream, and Kafka client.",
            importantTakeaways: [
              "Resources in `try (A; B)` always close in reverse order (`B.close()`, then `A.close()`).",
              "If both `try` and `close()` fail, the primary `try` exception wins and `close()` errors are stored in `getSuppressed()`.",
              "Never override `finalize()` in modern Java—use `try-with-resources` (or `Cleaner` for native resources).",
            ],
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
            quickAnswer: "Java Generics are checked by the compiler and removed before runtime through Type Erasure. The compiler verifies types, replaces `<T>` with `Object` (or an upper bound like `Number`), inserts invisible casts in bytecode, and creates hidden Bridge Methods to keep generic inheritance working.",
            mentalModel: "Think of Generics as airport TSA baggage tags checked at the gate (compile time). Once bags pass security into the cargo hold (runtime bytecode), every bag is just a plain `Object` box—which is why at runtime `List<String>.class` and `List<Integer>.class` are the exact same class.",
            whatItIs: "Understanding Type Erasure explains why Generics behave the way they do:\n\n1. **Compile-Time Safety:** If you declare `List<String> names`, `javac` blocks `names.add(123)` immediately before your program can run.\n2. **What Type Erasure Changes:** After type-checking succeeds, `javac` strips `<String>`:\n   • An unbounded parameter `<T>` becomes `Object`.\n   • A bounded parameter `<T extends Number>` becomes `Number`.\n   • Wherever you read `String s = names.get(0)`, `javac` inserts an automatic `(String)` cast in bytecode.\n3. **Why Java Chose Type Erasure:** Introduced in Java 5 so newly compiled generic code remained 100% binary-compatible with existing Java 1.4 libraries (`ArrayList` without generics) without changing JVM bytecode.\n4. **Runtime Limitations You Hit:** Because `<T>` is erased at runtime, you cannot write `new T()`, `new T[10]`, or `obj instanceof List<String>` (though `obj instanceof List<?>` works). Likewise, `strList.getClass() == intList.getClass()` is `true`.\n5. **Synthetic Bridge Methods:** Suppose a class implements `Comparable<String>` with `compareTo(String s)`. After erasure, `Comparable` expects `compareTo(Object o)`. To keep overriding intact, `javac` secretly generates a **bridge method** `compareTo(Object o)` that casts `o` to `String` and calls your `compareTo(String)`.",
            internalWorking: "When compiling a generic class or method, `javac` performs three steps:\n\n1. **Type Checking & Inference:** Resolves all type arguments (`List<String>`) and rejects unsafe assignments at compile time.\n2. **Erasure & `checkcast` Insertion:** Rewrites generic slots to their erased bound (`Object` or `Number`) and inserts `checkcast` opcodes at caller read sites (`String x = list.get(0)`).\n3. **Metadata & Bridge Generation:** Stores the erased signature in normal bytecode while keeping generic metadata in the `.class` `Signature` attribute (so reflection tools like Jackson can inspect field types), and emits `ACC_BRIDGE` synthetic methods wherever subclass overriding signatures diverge after erasure.",
            whyItExists: "Generics eliminate manual type casts and catch `ClassCastException` bugs at compile time across collections and APIs, while Type Erasure preserved seamless backward compatibility with pre-Java 5 codebases.",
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
              explanation: "Because `List<String>` and `List<Integer>` erase to the same `ArrayList.class` at runtime, frameworks like Jackson accept a `Class<T>` or `TypeReference<T>` token to know which target type to construct."
            },
            tradeoffs: "• **Advantages:** Strong compile-time type safety with zero JVM class explosion and complete backward compatibility with legacy Java libraries.\n• **Limitations:** You cannot pass primitive types directly (`List<int>` does not compile—you must box into `List<Integer>`), and frameworks need `Class<T>` or `TypeReference` workarounds to recover erased generic types at runtime.",
            followUpQuestions: [
              {
                question: "How does Jackson's `new TypeReference<List<User>>() {}` bypass Type Erasure?",
                answer: "The `{}` creates an anonymous subclass of `TypeReference<List<User>>`. Because Java stores concrete superclass type parameters in the `.class` metadata, Jackson inspects `getClass().getGenericSuperclass()` at runtime and recovers `List<User>`."
              },
              {
                question: "Why can you not write `new T[]` or `instanceof List<String>` in Java, and how do Super Type Tokens help?",
                answer: "Java arrays check their element type at runtime, and Type Erasure strips `<String>` down to raw `List` so the JVM does not know what `T` is at runtime. Super Type Tokens like Spring's `ParameterizedTypeReference<List<Order>>` `{}` capture the generic type on an anonymous subclass so frameworks can read it via reflection."
              }
            ],
            usedInProduction: "Spring uses `ParameterizedTypeReference<ResponseDto<User>>` in `RestClient`/`WebClient`, and Jackson uses `TypeReference<List<Order>>` to deserialize generic JSON payloads accurately.",
            importantTakeaways: [
              "Type Erasure enforces generics at compile time and replaces `<T>` with `Object` (or its bound) in bytecode.",
              "`List<String>` and `List<Integer>` have the exact same `.class` at runtime.",
              "Pass `Class<T>` or anonymous `TypeReference<T>` subclasses whenever frameworks need generic type info at runtime.",
            ],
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
            quickAnswer: "Java Generics are invariant—meaning `List<Integer>` is not a subtype of `List<Number>`. To write flexible APIs, follow PECS (Producer Extends, Consumer Super): use `? extends T` when a parameter only provides `T` items to read, and `? super T` when it accepts `T` items to write.",
            mentalModel: "Think of `? extends Fruit` as a sealed fruit crate you only unpack—you know every item you pull out is a `Fruit`, but you cannot drop an `Apple` inside because the crate might belong to `Banana`s only. Think of `? super Integer` as a recycling bin labeled `Integer` or broader (`Number`, `Object`)—you can safely drop an `Integer` in because every broader bin accepts it.",
            whatItIs: "Wildcards solve the strict invariance of Java Generics cleanly:\n\n1. **Why `List<Integer>` Is Not a `List<Number>`:** If Java allowed assigning `List<Integer>` to `List<Number>`, someone could call `numbers.add(3.14)` and corrupt an integer list. Generics block this at compile time (whereas arrays allow it and crash at runtime with `ArrayStoreException`).\n2. **Producer Extends (`? extends T`):** Use when your method **reads (produces)** elements of type `T` from a parameter, such as summing a `List<? extends Number>`:\n   • You can safely read items as `T` (for example, `Number n = list.get(0)`).\n   • You cannot add items (except `null`), because the list might actually be a `List<Double>` or `List<Integer>`.\n3. **Consumer Super (`? super T`):** Use when your method **writes (consumes)** elements of type `T` into a parameter, such as appending integers into `List<? super Integer>`:\n   • You can safely call `.add(42)` because the underlying list is guaranteed to hold `Integer`, `Number`, or `Object`.\n   • Reading returns `Object` only, since the exact supertype is unknown.\n4. **Unbounded Wildcard (`List<?>`):** Use when you only need `Object` methods like `.size()` or `.isEmpty()`, keeping type safety without falling back to raw `List`.",
            whyItExists: "Without `? extends` and `? super`, reusable library methods like `Collections.copy()`, `List.addAll()`, and `Stream.filter()` would only accept exact type matches, forcing callers to copy lists manually everywhere.",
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
              explanation: "`source` only produces `T` items to read (`? extends T`), while `dest` only consumes `T` items being written into it (`? super T`)—allowing `List<Integer>` to copy cleanly into `List<Number>`."
            },
            tradeoffs: "• **Advantages:** Makes APIs and utility methods flexible enough to accept subtypes and supertypes safely at compile time.\n• **Limitations:** Avoid putting wildcards in method *return types* (like returning `List<? extends User>`)—that forces callers to deal with restricted wildcard variables instead of a clean `List<User>`.",
            followUpQuestions: [
              {
                question: "Why does `Stream.filter(Predicate<? super T>)` use `super` instead of `extends`?",
                answer: "Because the `Predicate` **consumes** each `T` element from your stream to test it. Using `? super T` lets you pass a general `Predicate<Object>` (such as `Objects::nonNull`) into a `Stream<String>`."
              },
              {
                question: "Why does `Collections.copy(List<? super T> dest, List<? extends T> src)` use both `super` and `extends`?",
                answer: "`src` only **produces** elements for the method to read (`? extends T`, so a `List<Integer>` works when `T` is `Number`), while `dest` only **consumes** elements written into it (`? super T`, so a `List<Object>` works too)."
              }
            ],
            usedInProduction: "Used across the Java standard library in `Collections.copy()`, `Collection.addAll()`, `Stream.filter()`, `Comparator.comparing()`, and Spring Data helper APIs.",
            importantTakeaways: [
              "Remember **PECS**: **P**roducer **`extends`** (read from it), **C**onsumer **`super`** (write into it).",
              "Generic types are invariant (`List<Integer>` is not a `List<Number>`), preventing runtime type corruption.",
              "Use wildcards on method parameters, not on method return types.",
            ],
            relatedTopics: ["Generics Type Erasure", "Array Covariance Trap", "Java Stream Signatures"]
          }
        }
      ]
    }
  ]
};
