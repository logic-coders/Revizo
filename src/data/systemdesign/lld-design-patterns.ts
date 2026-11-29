import { Category } from "@/types";

export const lldDesignPatternsCategory: Category = {
  id: "lld-design-patterns",
  title: "Low-Level Design (LLD) & Design Patterns",
  subTopics: [
    {
      id: "solid-principles",
      title: "SOLID Principles & Clean Architecture",
      questions: [
        {
          id: "lld-solid-1",
          question: "What is the Single Responsibility Principle (SRP) and how do you spot and refactor violations?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Single Responsibility Principle (SRP) states a class should have one clear job and only one stakeholder reason to change. Mixing SQL persistence, tax math, and email formatting inside one class creates fragile coupling that breaks unrelated features during edits.",
            mentalModel: "A dedicated chef's knife beats an awkward multi-tool — sharpening the blade never risks breaking the corkscrew.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`InvoiceFacade ◇── InvoiceCalculator / InvoiceRepository / InvoiceNotifier`)**: `InvoiceFacade` has-a reference to three independent specialists instead of owning their logic directly.\n• **Dependency (`InvoiceCalculator --> Invoice`)**: `InvoiceCalculator` reads `Invoice` subtotal data to compute tax without persisting or emailing it.\n\n**How the Example Works Step-by-Step (Invoice Checkout):**\n\n1. **Request Enters `InvoiceFacade.process(inv)`**: Acts as a thin coordinator with zero business math or SQL inside.\n2. **Calculate Total (`InvoiceCalculator`)**: Applies the 18% tax formula cleanly and sets `inv.total`.\n3. **Persist Record (`InvoiceRepository`)**: Runs PostgreSQL insert logic independently.\n4. **Send Receipt (`InvoiceNotifier`)**:\n  - Formats and emails the receipt\n  - Future email template edits touch only this class.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Define the Rule:** Say SRP means a class should have one stakeholder reason to change—not literally one method.\n2. **Step 2 — Show Bad vs Good:** Point out an `InvoiceService` doing tax math + SQL + HTML emails forces Finance, DBAs, and Marketing to edit one risky file.\n3. **Step 3 — Draw the UML:** Sketch `InvoiceFacade` coordinating `InvoiceCalculator`, `InvoiceRepository`, and `InvoiceNotifier`.\n4. **Step 4 — Close With Impact:** Testing tax rounding takes 1ms in unit tests with zero database or SMTP mocks.",
            whyItExists: "High cohesion makes each class effortless to unit test in isolation, reuse cleanly, and merge without constant Git conflicts.",
            comparisonTable: {
              "title": "Single Responsibility (SRP) Before vs After",
              "headers": [
                "Aspect",
                "Before (`InvoiceService` God Class)",
                "After (`Calculator + Repo + Notifier`)"
              ],
              "rows": [
                [
                  "Reasons to Change",
                  "3+ (Tax law, SQL schema, HTML email)",
                  "1 single responsibility per class"
                ],
                [
                  "Unit Testing",
                  "Must mock DB & SMTP just to test tax rounding",
                  "Test `InvoiceCalculator` in 1ms with pure objects"
                ],
                [
                  "Git Merge Conflicts",
                  "Frequent across Finance, DB, & Marketing teams",
                  "Isolated edits with near-zero collisions"
                ]
              ]
            },
            codeDemo: {
              "language": "java",
              "code": "// ✅ Clean SRP: Each class has 1 clear job matching the UML diagram\npublic class InvoiceCalculator {\n    public BigDecimal calculateTotal(Invoice inv) {\n        return inv.getSubtotal().multiply(new BigDecimal(\"1.18\")); // 18% tax rule only\n    }\n}\n\npublic class InvoiceRepository {\n    public void save(Invoice inv) {\n        System.out.println(\"Saving invoice #\" + inv.getId() + \" to PostgreSQL\");\n    }\n}\n\npublic class InvoiceNotifier {\n    public void sendNotification(Invoice inv) {\n        System.out.println(\"Emailing receipt for $\" + inv.getTotal());\n    }\n}\n\npublic class InvoiceFacade {\n    private final InvoiceCalculator calculator = new InvoiceCalculator();\n    private final InvoiceRepository repository = new InvoiceRepository();\n    private final InvoiceNotifier notifier = new InvoiceNotifier();\n\n    public void process(Invoice inv) {\n        inv.setTotal(calculator.calculateTotal(inv));\n        repository.save(inv);\n        notifier.sendNotification(inv);\n    }\n}",
              "explanation": "Tax updates only edit InvoiceCalculator; DB switches only touch InvoiceRepository."
            },
            tradeoffs: "• **Avoid Over-Fragmentation**: Splitting into dozens of tiny 5-line wrapper files adds indirection — keep tightly coupled steps for one actor cohesive.",
            theyMightAskNext: [
              {
                "question": "How does SRP relate to Microservices?",
                "answer": "SRP applies at the architectural service level as well: a microservice should model a single business domain capability (e.g. Order Service vs Notification Service vs Payment Service) with one team ownership."
              },
              {
                "question": "How do you tell when splitting a class goes too far?",
                "answer": "If extracting helpers creates tiny 1-line passthrough classes that always change together on the exact same requirement, keep them cohesive in one class—SRP groups by *reason to change*, not method count."
              }
            ],
            usedInProduction: "Standard code review requirement in enterprise Java: services never contain raw database SQL, and controllers never contain business calculations.",
            relatedTopics: ["Open/Closed Principle", "Interface Segregation", "Dependency Inversion"]
          }
        },
        {
          id: "lld-solid-2",
          question: "How do you implement the Open/Closed Principle (OCP) using the Strategy Pattern to eliminate switch-cases?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Open/Closed Principle (OCP) states software modules should be open for extension when requirements grow, yet closed to editing battle-tested existing code. Replacing growing switch/if-else chains with Strategy interfaces lets you add behaviors purely by creating new classes.",
            mentalModel: "Like a standard wall outlet: you plug in a lamp, toaster, or charger cleanly without tearing open drywall to rewire house circuits.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`PaymentService ◇── PaymentStrategy`)**: `PaymentService` holds a `Map<String, PaymentStrategy>` injected by Spring (`has-a`), eliminating `if/switch` checks.\n• **Implementation (`CreditCardPayment ··▷ PaymentStrategy`, `CryptoPayment ··▷ PaymentStrategy`)**: Concrete handlers implement the exact same `pay(amount)` contract independently.\n\n**How the Example Works Step-by-Step (Payment Checkout):**\n\n1. **App Startup (Spring Auto-Wiring)**: Spring registers `CreditCardPayment` under key `\"CREDIT_CARD\"` and `CryptoPayment` under `\"CRYPTO\"` inside `PaymentService`'s map.\n2. **Client Calls `execute(\"CREDIT_CARD\", 500)`**: `PaymentService` performs an `O(1)` lookup on `strategies.get(type)`.\n3. **Polymorphic Execution**: Calls `.pay(500)` directly on `CreditCardPayment`—zero conditionals needed.\n4. **Add UPI Tomorrow Safely**:\n  - Create `UpiPayment implements PaymentStrategy`\n  - `PaymentService` stays completely closed to edits.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Define the Rule:** Classes should be open to new behavior via extension, yet closed to modifying tested core code.\n2. **Step 2 — Show Bad vs Good:** Explain how a 200-line `switch(paymentType)` risks regression bugs on every new feature.\n3. **Step 3 — Draw the UML:** Draw `PaymentService ◇── PaymentStrategy` with concrete implementations branching beneath.\n4. **Step 4 — Close With Impact:** Mention Spring's `Map<String, Strategy>` injection as the real production pattern.",
            whyItExists: "Editing a 200-line branching method risks breaking existing working flows and forces full regression re-testing.",
            codeDemo: {
              "language": "java",
              "code": "public interface PaymentStrategy {\n    void pay(double amount);\n}\n\n@Component(\"CREDIT_CARD\")\npublic class CreditCardPayment implements PaymentStrategy {\n    public void pay(double amount) { System.out.println(\"Charged card: $\" + amount); }\n}\n\n@Component(\"CRYPTO\")\npublic class CryptoPayment implements PaymentStrategy {\n    public void pay(double amount) { System.out.println(\"Sent USDC: $\" + amount); }\n}\n\n@Service\npublic class PaymentService {\n    private final Map<String, PaymentStrategy> strategies;\n    public PaymentService(Map<String, PaymentStrategy> strategies) { this.strategies = strategies; }\n\n    public void execute(String type, double amount) {\n        strategies.get(type).pay(amount); // New payment methods need ZERO edits here!\n    }\n}",
              "explanation": "Spring injects every PaymentStrategy bean by name so new payment classes plug in cleanly."
            },
            tradeoffs: "• **YAGNI Guard**: Don't wrap trivial static 2-branch rules that never change in extra interfaces — apply OCP at true churn points.",
            theyMightAskNext: [
              {
                "question": "What design patterns naturally promote OCP?",
                "answer": "Strategy Pattern, Factory Method, Decorator Pattern, and Observer Pattern."
              },
              {
                "question": "How does Spring automatically discover Strategy beans without a manual switch?",
                "answer": "Inject `Map<String, PaymentStrategy>` or `List<PaymentStrategy>` in constructor—Spring auto-populates every `@Component` bean implementing `PaymentStrategy`, completely removing factory switch-cases."
              }
            ],
            usedInProduction: "Used in discount calculation engines (Black Friday discounts, VIP coupons) and shipping rate calculators across e-commerce giants.",
            relatedTopics: ["Strategy Pattern", "Factory Method", "Single Responsibility"]
          }
        },
        {
          id: "lld-solid-3",
          question: "What is the Liskov Substitution Principle (LSP) and why is the Square-Rectangle problem the classic violation?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Liskov Substitution Principle (LSP) requires every subclass to honor its parent type's behavioral contracts seamlessly anywhere the parent is expected. Modeling Square as a subclass of Rectangle violates LSP because setting a Square's width silently overrides height and breaks caller postconditions.",
            mentalModel: "A wind-up rubber duck looks like a Duck, yet calling `fly()` throws `UnsupportedOperationException` — taxonomy tricks fail behavioral contracts.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Implementation (`Rectangle ··▷ Shape`, `Square ··▷ Shape`)**: Both shapes honor `getArea()` cleanly without forcing `Square extends Rectangle`.\n• **Dependency (`ShapeCalculator --> Shape`)**: `ShapeCalculator` sums areas safely across any `Shape` subtype with zero unexpected side effects.\n\n**How the Example Works Step-by-Step (Why Inheritance Broke):**\n\n1. **Classic Bug (`Square extends Rectangle`)**: A test calls `r.setWidth(5)` then `r.setHeight(4)` expecting `area == 20`, but `Square.setHeight(4)` silently overwrites width to `4` and returns `16`!\n2. **Remove Bad Inheritance**: Stop equating real-world math taxonomy (*a square is-a rectangle*) with mutable OOP subtyping.\n3. **Introduce Clean `Shape` Interface**: Keep `width`/`height` immutable inside `Rectangle(5, 4)` and `side` inside `Square(4)`.\n4. **Verify Substitution**: `ShapeCalculator.sumAreas(...)` computes `20 + 16 = 36` reliably for every subtype.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Define the Rule:** Any subtype must substitute cleanly for its parent without breaking caller assumptions, preconditions, or postconditions.\n2. **Step 2 — Walk the Famous Proof:** Quote `setWidth(5); setHeight(4); assert area == 20` failing on `Square`.\n3. **Step 3 — Draw the Fix UML:** Show `Rectangle` and `Square` siblings implementing `Shape` instead of subclassing each other.\n4. **Step 4 — Bonus Sign:** Flag `throw new UnsupportedOperationException()` in child classes as an instant LSP red flag.",
            whyItExists: "Prevents silent polymorphic bugs when factory code passes concrete subtypes into generic business pipelines.",
            codeDemo: {
              "language": "java",
              "code": "public interface Shape {\n    int getArea();\n}\n\npublic class Rectangle implements Shape {\n    private final int width, height;\n    public Rectangle(int width, int height) { this.width = width; this.height = height; }\n    public int getArea() { return width * height; } // 5 * 4 = 20\n}\n\npublic class Square implements Shape {\n    private final int side;\n    public Square(int side) { this.side = side; }\n    public int getArea() { return side * side; }   // 4 * 4 = 16 cleanly!\n}"
            },
            tradeoffs: "• **Composition Over Inheritance**: Respecting LSP often eliminates deep inheritance trees in favor of small composed capability interfaces.",
            theyMightAskNext: [
              {
                "question": "What are the rules regarding Exceptions under LSP?",
                "answer": "A subclass method should NOT throw checked exceptions that are broader or unhandled by the superclass method signature."
              },
              {
                "question": "Why does Java `List<String>` vs `List<Object>` enforce invariance cleanly for LSP?",
                "answer": "If `List<Dog>` were a subtype of `List<Animal>`, inserting a `Cat` via `List<Animal>` reference would corrupt type safety—so generics enforce invariance to protect Liskov contracts."
              }
            ],
            usedInProduction: "Standard principle in API and SDK design: collections in the Java standard library (`List`, `Set`) must be seamlessly interchangeable.",
            relatedTopics: ["Interface Segregation", "Open/Closed Principle", "Composition over Inheritance"]
          }
        },
        {
          id: "lld-solid-4",
          question: "What is the Interface Segregation Principle (ISP) and how does it prevent Fat Interfaces?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Interface Segregation Principle (ISP) states no client should be forced to depend on methods it never calls. Splitting bloated fat interfaces into small role-specific ones prevents classes from writing empty stubs or throwing UnsupportedOperationException.",
            mentalModel: "Splitting an awkward printer-scanner-coffee-maker machine into focused `Printer`, `Scanner`, and `Fax` stations so simple printers aren't forced to brew espresso.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Segregated Role Contracts (`Workable`, `Feedable`)**: Instead of one fat `Worker` interface bundling `work()` and `eat()`, capabilities sit in tiny focused contracts.\n• **Multiple Implementation (`HumanWorker ··▷ Workable` & `Feedable`)**: Humans opt into both contracts.\n• **Minimal Implementation (`RobotWorker ··▷ Workable`)**: Robots implement ONLY `Workable`—zero dummy `eat()` methods.\n\n**How the Example Works Step-by-Step (Factory Floor Shifts):**\n\n1. **Split Fat Interface**: Break bloated `Worker` into single-purpose role interfaces `Workable` and `Feedable`.\n2. **Wire Human Shift**: `HumanWorker` executes assembly inside `work()` and lunch breaks inside `eat()`.\n3. **Wire Robot Shift cleanly**: `RobotWorker` runs `work()` continuously without writing empty methods or throwing `UnsupportedOperationException`.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Define the Rule:** Never force a class to depend on methods it does not use.\n2. **Step 2 — Show Bad vs Good:** Contrast a `RobotWorker` forced to stub out `eat()` and `sleep()` vs segregated `Workable`/`Feedable` roles.\n3. **Step 3 — Draw the UML:** Draw two small interfaces on top, `HumanWorker` pointing up to both, and `RobotWorker` pointing only to `Workable`.\n4. **Step 4 — Java Examples:** Cite JDK's `Closeable`, `Comparable`, and `Runnable` as real-world ISP interfaces.",
            whyItExists: "Decouples callers from unnecessary dependencies, preventing harmless edits on one capability from forcing recompilation across unrelated classes.",
            codeDemo: {
              "language": "java",
              "code": "public interface Workable { void work(); }\npublic interface Feedable { void eat(); }\n\npublic class HumanWorker implements Workable, Feedable {\n    public void work() { System.out.println(\"Human assembling part\"); }\n    public void eat()  { System.out.println(\"Human taking lunch break\"); }\n}\n\npublic class RobotWorker implements Workable {\n    public void work() { System.out.println(\"Robot welding continuously\"); } // Clean! No dummy eat()\n}"
            },
            tradeoffs: "**Avoid 1-Method Explosion:**\n• Don't turn every getter into its own interface\n• Group cohesive operations commonly used by the same client role.",
            theyMightAskNext: [
              {
                "question": "How does the Java Standard Library demonstrate ISP?",
                "answer": "Interfaces like `Readable`, `Appendable`, `Closeable`, `AutoCloseable`, and `Serializable` are clean, single-purpose interfaces that can be mixed and matched."
              },
              {
                "question": "How does ISP help microservices and DTO contracts as well?",
                "answer": "Splitting one bloated 80-field `UserDTO` or giant `UserServiceClient` into clean read/command endpoints stops downstream services from breaking whenever unrelated billing fields change."
              }
            ],
            usedInProduction: "Critical in clean architecture ports-and-adapters (Hexagonal architecture) where repository interfaces only expose operations needed by specific use-cases.",
            relatedTopics: ["Single Responsibility", "Liskov Substitution", "Adapter Pattern"]
          }
        },
        {
          id: "lld-solid-5",
          question: "What is the Dependency Inversion Principle (DIP) and how does it differ from Dependency Injection (DI)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Dependency Inversion Principle (DIP) dictates that high-level business logic must depend on abstract interfaces rather than concrete low-level drivers. Dependency Injection (DI) is the concrete technique of supplying those interface implementations via constructors at runtime.",
            mentalModel: "• **DIP (Rule)**: Appliances plug into a standardized wall socket (interface) rather than soldering into power cables.\n• **DI (Action)**: Plugging the actual cord into the socket from outside.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`NotificationService ◇── UserRepository`)**: High-level business logic holds the `UserRepository` interface injected via constructor—never `new PostgresUserRepository()`.\n• **Inverted Implementation (`PostgresUserRepository ··▷ UserRepository`, `MockUserRepository ··▷ UserRepository`)**: Low-level database drivers depend UPWARD on the domain interface.\n\n**How the Example Works Step-by-Step (Constructor DI Swap):**\n\n1. **Domain Owns Contract**: Core package defines `UserRepository.findById(id)` with zero SQL/JDBC imports.\n2. **High-Level Service Takes Interface**: `NotificationService(UserRepository repo)` calls `userRepo.findById(id)` cleanly.\n3. **Runtime Wiring (Production)**: Spring passes `PostgresUserRepository` into constructor.\n4. **Unit Test Wiring (`< 1ms`)**: JUnit passes `MockUserRepository` without booting PostgreSQL or Docker.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Separate DIP vs DI:**\n  - DIP is the *rule* (depend on abstractions, not concretions)\n  - DI is the *technique* (passing dependencies via constructor).\n2. **Step 2 — Highlight Arrow Inversion:** Point to the UML arrow flipping UP from `PostgresUserRepository` into domain `UserRepository`.\n3. **Step 3 — Trace Testing Impact:** Show how swapping `Postgres` for `MockUserRepository` takes one constructor argument.",
            whyItExists: "Shields critical business rules from database migrations, cloud SDK swaps, and slow integration dependencies during fast unit testing.",
            comparisonTable: {
              title: "Dependency Inversion Principle (DIP) vs Dependency Injection (DI) vs Inversion of Control (IoC)",
              headers: ["Concept", "Nature / Level", "Definition & Focus", "Example in Code / Framework"],
              rows: [
                ["Dependency Inversion Principle (DIP)", "High-level architectural PRINCIPLE (SOLID)", "Modules should depend on abstractions (interfaces), not concrete classes", "`NotificationService` depends on `UserRepository` interface"],
                ["Inversion of Control (IoC)", "Broad architectural PHILOSOPHY", "Inverts control of execution flow from caller to runtime framework", "Spring ApplicationContext manages lifecycle & calls methods"],
                ["Dependency Injection (DI)", "Concrete design PATTERN / Technique", "Objects receive dependencies from external callers rather than creating them", "`public NotificationService(UserRepository repo)` constructor injection"],
                ["IoC Container", "Concrete TOOL / Framework Library", "Automates dependency instantiation, wiring, and lifecycle scoping", "Spring BeanFactory, Google Guice, Dagger"]
              ]
            },
            codeDemo: {
              "language": "java",
              "code": "public interface UserRepository {\n    User findById(String id);\n}\n\n@Service\npublic class NotificationService {\n    private final UserRepository userRepo;\n\n    // Constructor DI: high-level class depends ONLY on interface\n    public NotificationService(UserRepository userRepo) {\n        this.userRepo = userRepo;\n    }\n\n    public void sendWelcome(String id) {\n        User u = userRepo.findById(id);\n        System.out.println(\"Welcome \" + u.name());\n    }\n}\n\n@Repository\npublic class PostgresUserRepository implements UserRepository {\n    public User findById(String id) { return new User(id, \"Alice\"); }\n}"
            },
            tradeoffs: "• **Boilerplate on Trivial Code**: Adding interfaces when a helper will clearly never have a second implementation or mock adds pointless indirection.",
            theyMightAskNext: [
              {
                "question": "What is Inversion of Control (IoC)?",
                "answer": "A broader architectural concept where the framework controls the program's execution flow (Hollywood Principle: Don't call us, we'll call you), implemented via DI containers like Spring."
              },
              {
                "question": "Why is Constructor Injection preferred over Field Injection (`@Autowired`)?",
                "answer": "Constructor injection allows `private final` immutable fields, makes missing dependencies impossible to instantiate, and works seamlessly with plain JUnit `new Service(mockRepo)` without Spring startup."
              }
            ],
            usedInProduction: "Fundamental backbone of Spring Framework, NestJS, and Hexagonal / Clean Architecture across enterprise codebases.",
            relatedTopics: ["Dependency Injection", "Single Responsibility", "Factory Method"]
          }
        },
        {
          id: "lld-solid-6",
          question: "What is the Law of Demeter (Principle of Least Knowledge) and why is train-wreck method chaining dangerous?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Law of Demeter (Principle of Least Knowledge) says a method should only invoke operations on its own fields, arguments, locally created objects, or itself—never reaching through long chains like `order.getCustomer().getAddress().getCity()`. Such train-wrecks create brittle coupling and frequent null crashes.",
            mentalModel: "Handing cash to a delivery clerk directly instead of reaching into their coat pocket, opening their wallet, and pulling change yourself.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Dependency (`ShippingClient --> Order`)**: Client talks ONLY to its immediate friend `Order` (`order.getCustomerCity()`).\n• **Delegation (`Order ◇── Customer ◆── Address`)**: Each object encapsulates its own internal collaborator instead of exposing getter chains.\n\n**How the Example Works Step-by-Step (Shipping Label):**\n\n1. **Eliminate Train-Wreck Chaining**: Replace `order.getCustomer().getAddress().getCity()` (three null-pointer risks).\n2. **Tell, Don't Ask**: `ShippingClient` asks `order.getCustomerCity()` cleanly.\n3. **Internal Delegation**: `Order` forwards to `customer.getCity()`, which reads `address.getCity()` safely.\n4. **Refactor Shield**: If `Customer` later changes `Address` into `List<Address>`, only `Customer` changes—`ShippingClient` never breaks.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Define the Rule:** An object should only talk to immediate friends, never reach through nested getter chains (`a.getB().getC()`).\n2. **Step 2 — Show the Bug:** One null `Address` in a train-wreck crashes callers everywhere and couples 50 files to `Address`.\n3. **Step 3 — Mention Clarification:** Explicitly note Fluent Builders and Java `Stream.filter().map()` are NOT violations because they stay within one pipeline type.",
            whyItExists: "Stops minor internal model refactors from shattering dozens of unrelated services across large codebases.",
            codeDemo: {
              language: "java",
              code: "// ❌ LAW OF DEMETER VIOLATION ('Train Wreck' chaining)\npublic String getCustomerCity(Order order) {\n    return order.getCustomer().getAddress().getCity(); // NullPointer risk & high coupling!\n}\n\n// ✅ FIX via Delegation ('Tell, Don't Ask'):\npublic class Order {\n    private Customer customer;\n    public String getCustomerCity() {\n        return customer.getCity(); // Order delegates to Customer\n    }\n}\npublic class Customer {\n    private Address address;\n    public String getCity() {\n        return address.getCity(); // Customer delegates to Address\n    }\n}\n\n// Client code:\nString city = order.getCustomerCity(); // Clean, encapsulated!"
            },
            tradeoffs: "• **Thin Wrapper Delegation Boilerplate**: Over-applying Tell, Don't Ask across DTO layers can add repetitive forwarding methods on container models.",
            theyMightAskNext: [
              {
                "question": "What does Tell, Don't Ask mean?",
                "answer": "Instead of querying an object's internal state and making decisions on its behalf, tell the object what you want it to do and let it manage its own internal state."
              },
              {
                "question": "Why are Java Streams and Builders NOT Law of Demeter violations?",
                "answer": "Law of Demeter forbids reaching into internal child guts of unrelated entities (`order.getCustomer().getAddress()`). Method chaining on Builders or Streams stays strictly inside the same abstraction type."
              }
            ],
            usedInProduction: "Enforced by static analysis tools (PMD / SonarQube) to eliminate deeply nested NullPointerExceptions and refactor domain models.",
            relatedTopics: ["Single Responsibility", "Builder Pattern", "Clean Code"]
          }
        }
      ]
    },
    {
      id: "creational-patterns",
      title: "Creational Design Patterns",
      questions: [
        {
          id: "lld-create-1",
          question: "How do you implement a thread-safe Singleton pattern in Java, and why is volatile mandatory in Double-Checked Locking?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Build thread-safe Java Singletons cleanly with Enum Singletons (reflection-proof and serialization-safe), Bill Pugh static holder classes (lazy with zero sync locks), or Double-Checked Locking. In Double-Checked Locking, `volatile` prevents JVM instruction reordering from exposing half-initialized instances.",
            mentalModel: "Without `volatile`, locking the bakery kitchen stops two chefs from baking two cakes—yet instruction reordering could place a frosted hollow box onto the display counter before baking finishes.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Dependency (`ServiceConsumer --> DclSingleton / BillPughSingleton / EnumSingleton`)**: Callers invoke static `getInstance()` or `Enum.INSTANCE` because constructors stay `private`.\n• **Composition (`BillPughSingleton ◆── SingletonHolder`)**: Private static inner class loads lazily only when `getInstance()` runs.\n\n**How the Example Works Step-by-Step (`DCL` vs `Bill Pugh`):**\n\n1. **Double-Checked Locking (`volatile`)**: Checks `instance == null` outside lock (`0ms` fast path) -> locks `synchronized` once -> checks again -> `volatile` guarantees constructor completes before reference becomes visible.\n2. **Bill Pugh Static Holder**: JVM ClassLoader guarantees thread-safe lazy initialization of `SingletonHolder.INSTANCE` with zero `synchronized` keywords.\n3. **Enum Singleton**: `EnumSingleton.INSTANCE` prevents Java Reflection and Deserialization attacks automatically.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Name the Winner First:** Recommend **Enum Singleton** (bulletproof) or **Bill Pugh Holder** (lazy, lock-free), or **Spring `@Service` bean** in production.\n2. **Step 2 — Explain `volatile` Clearly:** When asked about Double-Checked Locking, draw `alloc -> ctor -> assign` vs reordered `alloc -> assign -> ctor` showing how a second thread reads an uninitialized object without `volatile`.",
            whyItExists: "Shared registries, config caches, and pools require safe once-only initialization under heavy multi-threaded startup bursts.",
            comparisonTable: {
              "title": "Java Singleton Implementations Compared",
              "headers": [
                "Approach",
                "Lazy Init?",
                "Thread-Safe?",
                "Reflection & Serialization Proof?"
              ],
              "rows": [
                [
                  "Double-Checked Locking (`volatile`)",
                  "Yes",
                  "Yes (`volatile` required)",
                  "No (must guard constructor & `readResolve`)"
                ],
                [
                  "Bill Pugh Static Inner Class",
                  "Yes (JVM class-loading)",
                  "Yes (lock-free)",
                  "No (private ctor vulnerable to reflection)"
                ],
                [
                  "Enum Singleton (`INSTANCE`)",
                  "At first Enum reference",
                  "Yes (JVM built-in)",
                  "Yes (JVM throws exception on reflection!)"
                ],
                [
                  "Spring `@Service` Bean",
                  "Supports `@Lazy`",
                  "Yes (IoC container)",
                  "Test-friendly DI (preferred in production!)"
                ]
              ]
            },
            codeDemo: {
              "language": "java",
              "code": "// Approach 1: Double-Checked Locking ('volatile' prevents half-constructed object reads!)\npublic class DclSingleton {\n    private static volatile DclSingleton instance;\n    private DclSingleton() {}\n\n    public static DclSingleton getInstance() {\n        if (instance == null) {\n            synchronized (DclSingleton.class) {\n                if (instance == null) instance = new DclSingleton();\n            }\n        }\n        return instance;\n    }\n}\n\n// Approach 2: Bill Pugh Static Holder (Lazy + Thread-Safe + Zero Locks)\npublic class BillPughSingleton {\n    private BillPughSingleton() {}\n    private static class SingletonHolder {\n        private static final BillPughSingleton INSTANCE = new BillPughSingleton();\n    }\n    public static BillPughSingleton getInstance() { return SingletonHolder.INSTANCE; }\n}\n\n// Approach 3: Enum Singleton (Best protection against Reflection & Serialization)\npublic enum EnumSingleton {\n    INSTANCE;\n    public void doWork() { System.out.println(\"Running shared singleton task\"); }\n}"
            },
            tradeoffs: "• **Global Mutable State Anti-Pattern**: Manual static Singletons hide dependencies and hurt mock testing — prefer **Spring `@Service` singletons** injected via constructors.",
            theyMightAskNext: [
              {
                "question": "How can reflection break a private constructor Singleton?",
                "answer": "Using `constructor.setAccessible(true)` to instantiate a new instance. Defend by throwing an exception inside the constructor if an instance already exists, or use Enum singletons (the JVM prevents reflection instantiation on Enums)."
              },
              {
                "question": "Why is a Spring `@Service` bean better than static `Singleton.getInstance()`?",
                "answer": "Static globals bind callers permanently to concrete instances making unit test mocking difficult. Spring manages single-instance lifecycle cleanly while still allowing normal constructor DI and mocking."
              }
            ],
            usedInProduction: "• Enum singletons are used for shared lookup registries\n• Spring IoC singletons power 99% of business service beans.",
            relatedTopics: ["Java Memory Model", "Spring Bean Scopes", "Factory Method"]
          }
        },
        {
          id: "lld-create-2",
          question: "How does the Factory Method Pattern work and how does it decouple object creation from client code?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Factory Method encapsulates object instantiation behind a creator interface or method so subclasses decide which concrete product class to build. Callers depend purely on the product interface, decoupling business logic from hardcoded `new ConcreteClass()` calls.",
            mentalModel: "Ordering an economy rental car at the counter: you receive standard keys and drive cleanly without stepping onto the factory floor to pick Sedans vs Hybrids.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`AlertService ◇── NotificationFactory`)**: `AlertService` asks the factory for a `Notification` instead of hardcoding `new EmailNotification()`.\n• **Dependency (`NotificationFactory --> Notification`)**: Factory instantiates the matching subtype cleanly.\n• **Implementation (`EmailNotification / SmsNotification ··▷ Notification`)**: Concrete senders implement one uniform `send(message)` contract.\n\n**How the Example Works Step-by-Step (Sending an OTP Alert):**\n\n1. **Caller Triggers `AlertService.notifyUser(\"SMS\", \"OTP: 4812\")`**: Caller stays completely ignorant of Twilio vs SMTP.\n2. **Factory Resolves Type**: `NotificationFactory.createNotification(\"SMS\")` matches `\"SMS\"` and returns `new SmsNotification()`.\n3. **Uniform Execution**: `AlertService` calls `notification.send(\"OTP: 4812\")` against the interface.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Core Purpose:** Centralize `new` decisions in one factory so client business services stay decoupled from concrete classes.\n2. **Step 2 — Draw the UML:** Show `AlertService` calling `NotificationFactory`, which creates `Notification` implemented by `Email` and `SMS`.\n3. **Step 3 — Bonus Contrast:** Be ready to distinguish **Factory Method** (1 product) from **Abstract Factory** (matching families of products).",
            whyItExists: "Scattering `new SmsClient(apiKey, region)` across 40 controllers locks code to one concrete provider.",
            codeDemo: {
              language: "java",
              code: "// Product Interface\npublic interface Notification {\n    void send(String message);\n}\n\npublic class EmailNotification implements Notification {\n    public void send(String msg) { /* Send via SMTP */ }\n}\npublic class SmsNotification implements Notification {\n    public void send(String msg) { /* Send via Twilio */ }\n}\n\n// Factory Method Pattern\npublic class NotificationFactory {\n    public Notification createNotification(String channel) {\n        if (channel == null || channel.isEmpty()) return null;\n        return switch (channel.toUpperCase()) {\n            case \"EMAIL\" -> new EmailNotification();\n            case \"SMS\" -> new SmsNotification();\n            default -> throw new IllegalArgumentException(\"Unknown channel: \" + channel);\n        };\n    }\n}"
            },
            tradeoffs: "• **Extra Class Overhead**: Adds interfaces/subclasses overkill for stable simple objects whose constructors never vary.",
            theyMightAskNext: [
              {
                "question": "How does Factory Method differ from Abstract Factory?",
                "answer": "Factory Method creates ONE product using a single method or subclass. Abstract Factory is a factory of factories: it creates FAMILIES of related products (e.g. MacButton + MacCheckbox vs WindowsButton + WindowsCheckbox) without specifying their concrete classes."
              },
              {
                "question": "What is Static Factory Method vs GoF Factory Method?",
                "answer": "Effective Java Static Factory Methods (`List.of()`, `Optional.of()`, `Integer.valueOf()`) are named constructors returning cached/subtyped instances directly, while GoF Factory Method delegates creation across extensible factory classes/subclasses."
              }
            ],
            usedInProduction: "Standard in logging frameworks (`LoggerFactory.getLogger()`), Java Collections (`List.of()`), and database connection pools.",
            relatedTopics: ["Abstract Factory", "Builder Pattern", "Open/Closed Principle"]
          }
        },
        {
          id: "lld-create-3",
          question: "What is the Builder Pattern and how do you implement validation and immutability with it?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Builder Pattern constructs complex objects with many optional parameters step-by-step via readable fluent method chaining before locking an immutable instance inside `build()`. It removes error-prone telescoping constructors and centralizes cross-field validation.",
            mentalModel: "Building a custom sandwich along a counter (`withBread().withCheese().build()`) instead of shouting 15 positional flags in one breath.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Dependency (`RegistrationController --> UserProfileBuilder`)**: Caller sets optional fields fluently on the Builder.\n• **Creation (`UserProfileBuilder --> UserProfile`)**: `build()` checks cross-field invariants once and invokes `UserProfile`'s private constructor.\n\n**How the Example Works Step-by-Step (Immutable Profile Creation):**\n\n1. **Chain Fluent Setters**: `new UserProfile.Builder().username(\"alice\").email(\"a@b.com\").age(25)` stores mutable staging values.\n2. **Centralized Validation in `build()`**: Checks `username != blank` and `age >= 18` before instantiating.\n3. **Lock Immutability**: `new UserProfile(this)` copies values into `private final` fields—completely thread-safe.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — State the Pain:** Solving telescoping 10-arg constructors (`new User(a, null, null, true, 0, ...)`) where boolean/String arguments swap easily.\n2. **Step 2 — Trace the UML:** Show mutable `UserProfileBuilder` assembling and validating state once before locking immutable `UserProfile`.\n3. **Step 3 — Mention Java Evolution:** Note `@Builder` (Lombok) or Step Builders for compile-time mandatory fields.",
            whyItExists: "Constructors like `new User(id, name, null, null, true, 0, null)` invite subtle parameter-swap bugs across matching primitive types.",
            codeDemo: {
              language: "java",
              code: "public class UserProfile {\n    private final String username; // Immutable\n    private final String email;\n    private final int age;\n\n    private UserProfile(Builder builder) {\n        this.username = builder.username;\n        this.email = builder.email;\n        this.age = builder.age;\n    }\n\n    public static class Builder {\n        private String username;\n        private String email;\n        private int age;\n\n        public Builder username(String username) { this.username = username; return this; }\n        public Builder email(String email) { this.email = email; return this; }\n        public Builder age(int age) { this.age = age; return this; }\n\n        public UserProfile build() {\n            // Centralized Validation before object instantiation\n            if (username == null || username.isBlank()) throw new IllegalStateException(\"Username required\");\n            if (age < 18) throw new IllegalStateException(\"User must be 18+\");\n            return new UserProfile(this);\n        }\n    }\n}"
            },
            tradeoffs: "• **Boilerplate Cost**: Doubles class code verbally — use Lombok `@Builder` carefully (adding custom `build()` validation when invariants matter) or Java 17 Records for small aggregates.",
            theyMightAskNext: [
              {
                "question": "Can a Builder return different concrete subclasses based on configuration?",
                "answer": "Yes, the `build()` method can inspect configured parameters and return different polymorphic implementations of an interface."
              },
              {
                "question": "How can Step Builder Pattern enforce mandatory fields at compile time?",
                "answer": "Instead of throwing runtime `IllegalStateException` in `build()`, chain sequential interfaces (`UsernameStep -> EmailStep -> BuildStep`) so IDE autocomplete guides callers cleanly and missing required fields don't compile."
              }
            ],
            usedInProduction: "Standard across HTTP request builders (`HttpRequest.newBuilder()`), Spring `RestClient.builder()`, and Protocol Buffers generated classes.",
            relatedTopics: ["Factory Method", "Prototype Pattern", "Clean Code"]
          }
        },
        {
          id: "lld-create-4",
          question: "What is the Prototype Pattern and how do Deep Copy and Shallow Copy differ in object cloning?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Prototype creates new instances by copying an initialized template object rather than rebuilding from scratch. Shallow copies share nested object references (risking shared mutation side effects), while Deep copies clone the full nested graph independently.",
            mentalModel: "• **Shallow Copy**: Photocopying a sheet containing a shared Google Doc URL—editing the linked doc changes it for everyone.\n• **Deep Copy**: Downloading and printing full offline snapshots of all linked sheets.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`CharacterSpawner ◇── GameCharacter`)**: Spawner caches pre-built prototypes and clones them fast.\n• **Composition (`GameCharacter ◆── Item`)**: Deep copy constructor creates brand-new `Item` copies for each clone's `inventory`.\n\n**How the Example Works Step-by-Step (Spawning Game Units):**\n\n1. **Pre-Load Heavy Template**: `CharacterSpawner` builds one expensive `Archer` loaded with gear once.\n2. **Shallow Trap Avoided**: Plain reference copy (`this.inventory = proto.inventory`) would make dropping `Archer #2`'s sword delete `Archer #1`'s sword!\n3. **Run Deep Copy Constructor**: `new GameCharacter(proto)` loops through items adding `new Item(item)` so each spawned clone owns isolated gear.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — When to Use:** When building objects from scratch costs heavy DB queries/XML parsing, clone a warmed template.\n2. **Step 2 — Highlight Shallow vs Deep:** Explicitly sketch nested `List<Item>` pointing to same heap address vs new duplicated `Item` instances.\n3. **Step 3 — Effective Java Tip:** Recommend Copy Constructors over Java's broken `Object.clone()`.",
            whyItExists: "Cloning pre-initialized objects avoids slow constructor parsing or DB lookups when spawning thousands of nearly identical templates.",
            comparisonTable: {
              title: "Shallow Copy vs Deep Copy in Object Cloning",
              headers: ["Dimension", "Shallow Copy", "Deep Copy"],
              rows: [
                ["Primitive Fields", "Copied by value (independent primitive copies in memory)", "Copied by value (independent primitive copies in memory)"],
                ["Nested Reference Objects", "Copies ONLY memory address pointers (shared references)", "Recursively allocates brand-new objects and copies state"],
                ["Mutation Side-Effects", "Modifying nested object in clone MUTATES the original!", "Completely isolated: modifying clone NEVER affects original"],
                ["Cloning Performance", "Blazing fast (single shallow bitwise memory copy)", "Slower (traverses and re-allocates entire object graph)"],
                ["Cyclic Reference Handling", "Trivial (only copies references)", "Requires visited identity map to avoid infinite recursion stack overflow"],
                ["Java Implementation", "`Object.clone()` default, `new ArrayList<>(original)`", "Copy constructors, Apache SerializationUtils, Jackson/Gson"],
                ["Best Use Cases", "Immutable nested objects (e.g. `String`, `Integer`, records)", "Mutable nested collections, game state, complex domain aggregates"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public class GameCharacter implements Cloneable {\n    private String name;\n    private List<Item> inventory; // Nested mutable object\n\n    // Deep Copy Constructor (Recommended over Java clone())\n    public GameCharacter(GameCharacter prototype) {\n        this.name = prototype.name;\n        // Deep copy nested list so modifying clone inventory does NOT affect original:\n        this.inventory = new ArrayList<>();\n        for (Item item : prototype.inventory) {\n            this.inventory.add(new Item(item));\n        }\n    }\n}"
            },
            tradeoffs: "• **Cyclic Reference Trap**: Naive deep-copy traversal loops forever (`StackOverflowError`) on cyclic graphs unless tracked with an `IdentityHashMap`.",
            theyMightAskNext: [
              {
                "question": "How do you achieve deep copying of complex cyclic object graphs?",
                "answer": "Use JSON/Kryo serialization, or recursive copy constructors with an identity map tracking already-visited objects to prevent infinite recursion."
              },
              {
                "question": "Why does Effective Java advise avoiding `Object.clone()`?",
                "answer": "`Cloneable` is a broken marker interface with no method, `super.clone()` skips constructors silently, and handling `final` mutable fields or checked `CloneNotSupportedException` causes bugs—prefer explicit Copy Constructors."
              }
            ],
            usedInProduction: "Game development (spawning thousands of NPC monsters with preset stats), and chessboard game engines simulating future move trees.",
            relatedTopics: ["Builder Pattern", "Factory Method", "Memory Management"]
          }
        },
        {
          id: "lld-create-5",
          question: "How does the Object Pool Pattern work and how do HikariCP and Thread Pools manage resource reuse?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Object Pool maintains a bounded cache of expensive pre-warmed resources—such as JDBC connections, Netty byte buffers, or OS threads—that clients borrow and return rather than repeatedly allocating and destroying.",
            mentalModel: "Renting bowling shoes at the counter instead of manufacturing brand-new shoes for every bowler and throwing them in the trash 60 minutes later.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`WorkerService ◇── GenericObjectPool`)**: Worker threads borrow and return shared objects instead of allocating new TCP sockets.\n• **Composition (`GenericObjectPool ◆── PooledConnection`)**: Pool owns a fixed bounded `BlockingQueue` of pre-warmed connections.\n\n**How the Example Works Step-by-Step (Borrow & Return):**\n\n1. **Boot Pre-Warming**: `GenericObjectPool(5, creator)` opens `5` live database sockets upfront.\n2. **Acquire Handle (`pool.take()`)**:\n  - Thread 1 grabs an idle socket in microseconds (skipping `30ms` TLS handshakes)\n  - If all 5 are busy, Thread 6 waits cleanly.\n3. **Execute & Guaranteed Return (`release()`)**: Inside `try/finally`, `pool.offer(conn)` returns the healthy socket for the next caller.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — State the Resource Cost:** Creating DB connections/threads repeatedly wastes tens of milliseconds and exhausts OS sockets.\n2. **Step 2 — Contrast With Flyweight:**\n  - Object Pool lends mutable resources to ONE borrower at a time (`acquire/release`)\n  - Flyweight shares immutable objects concurrently.\n3. **Step 3 — Production Example:** Cite HikariCP's lock-free `ConcurrentBag` and `leakDetectionThreshold`.",
            whyItExists: "Establishing a fresh TLS DB handshake costs `20–50ms` and memory spikes; borrowing warm pooled handles finishes in microseconds.",
            codeDemo: {
              language: "java",
              code: "// Conceptual Generic Object Pool using BlockingQueue\npublic class GenericObjectPool<T> {\n    private final BlockingQueue<T> pool;\n    private final Supplier<T> creator;\n\n    public GenericObjectPool(int size, Supplier<T> creator) {\n        this.pool = new ArrayBlockingQueue<>(size);\n        this.creator = creator;\n        for (int i = 0; i < size; i++) pool.offer(creator.get());\n    }\n\n    public T acquire() throws InterruptedException {\n        return pool.take(); // Blocks if pool is empty\n    }\n\n    public void release(T object) {\n        if (object != null) pool.offer(object); // Returns to pool\n    }\n}"
            },
            tradeoffs: "• **Leak Exhaustion Risk**: Forgetting `try-with-resources` leaks borrowed slots permanently unless `leakDetectionThreshold` reclaims zombie handles.",
            theyMightAskNext: [
              {
                "question": "How does HikariCP achieve faster connection pooling than Apache DBCP?",
                "answer": "Using `ConcurrentBag` (lock-free thread-local caching of connections), bytecode-level micro-optimizations, and `FastList` to eliminate `ArrayList` bounds checks."
              },
              {
                "question": "What metrics should you monitor on an Object Pool like HikariCP?",
                "answer": "Track **active connections**, **pending waiting threads** (pool exhaustion warning!), **connection acquire p99 time**, and **leak detection warnings**."
              }
            ],
            usedInProduction: "Core engine of HikariCP (JDBC), Netty ByteBuf pools, and Java `ThreadPoolExecutor`.",
            relatedTopics: ["HikariCP Connection Pool", "Concurrency LLD", "Singleton Pattern"]
          }
        },
        {
          id: "lld-create-6",
          question: "When should you use the Abstract Factory Pattern over the Factory Method Pattern?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Use Factory Method to build one single abstract product type cleanly. Use Abstract Factory when the system needs entire matching families of co-dependent products—guaranteeing components from Windows vs Mac UI kits or AWS vs GCP cloud SDKs never accidentally mismatch.",
            mentalModel: "Ordering an entire matching Modern Furniture Room Set (`Glass Table + Mesh Chair`) from one factory rather than mismatching a Victorian table with a neon gaming chair.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`ApplicationUI ◇── GUIFactory`)**: App talks ONLY to `GUIFactory`, `Button`, and `Checkbox` interfaces.\n• **Implementation (`MacFactory / WindowsFactory ··▷ GUIFactory`)**: Each factory creates one cohesive family of widgets.\n\n**How the Example Works Step-by-Step (Rendering Theme Family):**\n\n1. **Configure Factory Once at Startup**: Boot sets `GUIFactory factory = new MacFactory()` on macOS.\n2. **Render Screen (`ApplicationUI.renderScreen()`)**: Calls `factory.createButton()` and `factory.createCheckbox()`.\n3. **Strict Family Consistency**: Returns `MacButton` + `MacCheckbox` together—impossible to accidentally render a Windows button beside a Mac checkbox.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Key Contrast:**\n  - Factory Method makes ONE product\n  - Abstract Factory makes matching **FAMILIES** of related products.\n2. **Step 2 — Draw the Grid UML:** Top interfaces (`GUIFactory`, `Button`, `Checkbox`), two concrete family factories (`MacFactory`, `WindowsFactory`) below.\n3. **Step 3 — Trade-Off:** Note adding a brand-new product widget (`Slider`) forces adding `createSlider()` across every factory.",
            whyItExists: "Prevents fatal runtime incompatibility when related components across storage, messaging, or UI themes must come from the same provider family.",
            comparisonTable: {
              "title": "Factory Method vs Abstract Factory",
              "headers": [
                "Dimension",
                "Factory Method",
                "Abstract Factory"
              ],
              "rows": [
                [
                  "Scope",
                  "Creates ONE product type",
                  "Creates an entire FAMILY of matching products"
                ],
                [
                  "Mechanism",
                  "Single factory method / subclass override",
                  "Factory interface bundling multiple factory methods"
                ],
                [
                  "Guarantees",
                  "Decouples caller from single concrete class",
                  "Prevents cross-family mismatches (e.g. S3 + GCP PubSub)"
                ],
                [
                  "Example",
                  "`LoggerFactory.getLogger()`",
                  "Cross-cloud SDK provider (`AwsFactory` vs `GcpFactory`)"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Abstract Products\npublic interface Button { void render(); }\npublic interface Checkbox { void render(); }\n\n// Abstract Factory for Product Family\npublic interface GUIFactory {\n    Button createButton();\n    Checkbox createCheckbox();\n}\n\n// Concrete Factory 1: Mac\npublic class MacFactory implements GUIFactory {\n    public Button createButton() { return new MacButton(); }\n    public Checkbox createCheckbox() { return new MacCheckbox(); }\n}\n\n// Concrete Factory 2: Windows\npublic class WindowsFactory implements GUIFactory {\n    public Button createButton() { return new WinButton(); }\n    public Checkbox createCheckbox() { return new WinCheckbox(); }\n}"
            },
            tradeoffs: "• **Rigid Family Extension**: Adding a brand-new product (`CloudCache cache()`) requires updating the `AbstractFactory` interface and every concrete provider class.",
            theyMightAskNext: [
              {
                "question": "How does Spring use Abstract Factory?",
                "answer": "`BeanFactory` acts as an Abstract Factory producing beans of various types across different scopes."
              },
              {
                "question": "How do Factory Method, Abstract Factory, and Builder often combine cleanly?",
                "answer": "Use **Abstract Factory** to pick an infrastructure family (AWS vs GCP), **Factory Method** inside services for dynamic message types, and **Builder** for constructing complex immutable configuration/request payloads."
              }
            ],
            usedInProduction: "Cross-platform UI toolkits (Qt, Swing), multi-cloud storage abstraction layers (supporting S3 + SQS vs GCS + PubSub).",
            relatedTopics: ["Factory Method", "Builder Pattern", "Interface Segregation"]
          }
        }
      ]
    },
    {
      id: "structural-patterns",
      title: "Structural Design Patterns",
      questions: [
        {
          id: "lld-struct-1",
          question: "How does the Adapter Pattern work and how does it bridge incompatible interfaces?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Adapter Pattern wraps an incompatible third-party or legacy class to match your application's clean domain interface. Unlike rewriting callers when swapping SDKs, you write one thin translation wrapper mapping requests and responses cleanly.",
            mentalModel: "A $10 travel power adapter lets your US 2-prong laptop plug cleanly into a UK 3-pin hotel outlet without rewiring either your laptop or the hotel.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`CheckoutService ◇── PaymentGateway`)**: Business logic speaks strictly in domain `BigDecimal` amounts.\n• **Implementation (`StripePaymentAdapter ··▷ PaymentGateway`)**: Adapter implements your clean internal contract.\n• **Composition (`StripePaymentAdapter ◆── StripeApi`)**: Adapter wraps the incompatible third-party SDK privately.\n\n**How the Example Works Step-by-Step (Dollars -> Cents):**\n\n1. **Client Calls Domain Interface**: `CheckoutService` invokes `gateway.charge(\"cust_1\", new BigDecimal(\"10.50\"))`.\n2. **Adapter Translates Units**: `StripePaymentAdapter` multiplies `$10.50` by `100` -> `1050L` cents.\n3. **Delegate to Vendor SDK**: Calls `stripeApi.makePayment(\"cust_1\", 1050L)` seamlessly.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Purpose:** Bridge two incompatible interfaces without letting external vendor classes pollute domain services.\n2. **Step 2 — Draw the UML:** Draw `CheckoutService -> PaymentGateway <|.. StripePaymentAdapter ◆── StripeApi` left-to-right.\n3. **Step 3 — Why Object Over Class Adapter:** Java bans multi-class inheritance, and composition works cleanly with any `StripeApi` subclass.",
            whyItExists: "Stops quirky external SDK signatures and vendor DTO names from leaking throughout clean domain business logic.",
            comparisonTable: {
              "title": "Structural Wrappers: Adapter vs Decorator vs Facade vs Proxy",
              "headers": [
                "Pattern",
                "Core Intent",
                "Interface Changes?",
                "Cardinal Mapping"
              ],
              "rows": [
                [
                  "Adapter",
                  "Convert incompatible API into expected interface",
                  "Yes (Adaptee != Target)",
                  "Wraps 1 incompatible service"
                ],
                [
                  "Decorator",
                  "Dynamically add extra behaviors/layers",
                  "No (Same interface wrapped)",
                  "Stackable (`A(B(C))`) runtime enhancement"
                ],
                [
                  "Facade",
                  "Provide simplified entry over messy subsystem",
                  "Yes (Unified simpler API)",
                  "Coordinates N subsystem classes together"
                ],
                [
                  "Proxy",
                  "Control access (auth, lazy load, cache, RPC)",
                  "No (Identical contract)",
                  "1-to-1 gatekeeper managing subject access"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Target interface expected by our application domain\npublic interface PaymentGateway {\n    void charge(String customerId, BigDecimal amount);\n}\n\n// 2. Incompatible 3rd-party vendor SDK class\npublic class StripeApi {\n    public void makePayment(String stripeToken, long amountInCents) { /* Stripe logic */ }\n}\n\n// 3. Adapter bridging the two\npublic class StripePaymentAdapter implements PaymentGateway {\n    private final StripeApi stripeApi;\n    public StripePaymentAdapter(StripeApi stripeApi) { this.stripeApi = stripeApi; }\n\n    @Override\n    public void charge(String customerId, BigDecimal amount) {\n        long cents = amount.multiply(BigDecimal.valueOf(100)).longValue();\n        stripeApi.makePayment(customerId, cents); // Translates dollars -> cents and method call\n    }\n}"
            },
            tradeoffs: "• **Indirection Overhead**: Adds wrapper mapping code — skip wrapping stable internal standard libraries that never swap.",
            theyMightAskNext: [
              {
                "question": "How does Adapter differ from Facade?",
                "answer": "Adapter makes an existing interface WORK with an incompatible expected interface (1-to-1 translation). Facade defines a SIMPLIFIED high-level interface over a complex subsystem of many classes."
              },
              {
                "question": "When would you use Class Adapter (inheritance) vs Object Adapter (composition)?",
                "answer": "Always favor **Object Adapter** (composition)—Java forbids multiple class inheritance anyway, and composition lets you adapt entire adaptee subclasses cleanly without inheriting internal vendor methods."
              }
            ],
            usedInProduction: "Standard pattern in payment processing adapters, legacy SOAP-to-REST wrappers, and `Arrays.asList()` in the JDK.",
            relatedTopics: ["Facade Pattern", "Proxy Pattern", "Decorator Pattern"]
          }
        },
        {
          id: "lld-struct-2",
          question: "How does the Decorator Pattern allow dynamic behavior extension without class explosion?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Decorator Pattern attaches new responsibilities dynamically at runtime by wrapping an object inside layers sharing the same interface. It avoids combinatorial subclass explosion when stacking combinations like encryption, compression, buffering, and logging.",
            mentalModel: "Customizing coffee dynamically: wrap `BaseEspresso` with `MilkDecorator(CaramelDecorator(BaseEspresso))` instead of baking 32 static subclasses.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Implementation (`SimpleCoffee ··▷ Coffee`, `CoffeeDecorator ··▷ Coffee`)**: Both base item and wrappers implement `Coffee`.\n• **Double Link on `CoffeeDecorator` (`implements` + `wraps ◇── Coffee`)**: The decorator *is-a* `Coffee` AND *has-a* wrapped `Coffee` inside!\n• **Inheritance (`MilkDecorator ──▷ CoffeeDecorator`)**: Concrete add-ons call `super.getCost()` + own surcharge.\n\n**How the Example Works Step-by-Step (Coffee Price Stacking):**\n\n1. **Start With Base (`SimpleCoffee`)**: `getCost()` returns `2.00`, `getDescription()` returns `\"Coffee\"`.\n2. **Wrap Runtime Layer (`new MilkDecorator(coffee)`)**: Stores base `SimpleCoffee` inside `decoratedCoffee`.\n3. **Recursive Delegation Chain**: Calling `myOrder.getCost()` executes `decoratedCoffee.getCost() + 0.50 = 2.50` (`\"Coffee, Milk\"`).\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Solve Subclass Explosion:**\n  - Stacking 5 toppings via inheritance requires `2^5 = 32` subclasses\n  - Decorators need only 5 classes.\n2. **Step 2 — Highlight the Magic Double Arrow:** In the UML diagram, point out `CoffeeDecorator` BOTH implements `Coffee` AND holds a `Coffee` reference.\n3. **Step 3 — Cite JDK Proof:** `new BufferedReader(new InputStreamReader(new FileInputStream(...)))`.",
            whyItExists: "Combining just 5 toggleable behaviors via static inheritance requires up to `2^5 = 32` rigid subclasses.",
            codeDemo: {
              language: "java",
              code: "// Base Component Interface\npublic interface Coffee {\n    double getCost();\n    String getDescription();\n}\npublic class SimpleCoffee implements Coffee {\n    public double getCost() { return 2.0; }\n    public String getDescription() { return \"Coffee\"; }\n}\n\n// Abstract Decorator\npublic abstract class CoffeeDecorator implements Coffee {\n    protected final Coffee decoratedCoffee;\n    public CoffeeDecorator(Coffee coffee) { this.decoratedCoffee = coffee; }\n    public double getCost() { return decoratedCoffee.getCost(); }\n    public String getDescription() { return decoratedCoffee.getDescription(); }\n}\n\n// Concrete Decorator\npublic class MilkDecorator extends CoffeeDecorator {\n    public MilkDecorator(Coffee coffee) { super(coffee); }\n    @Override public double getCost() { return super.getCost() + 0.5; }\n    @Override public String getDescription() { return super.getDescription() + \", Milk\"; }\n}\n\n// Usage: Nesting decorators dynamically at runtime!\nCoffee myOrder = new MilkDecorator(new SimpleCoffee()); // Cost: 2.50"
            },
            tradeoffs: "• **Deep Stack Debugging & Identity**: Nesting 8 wrappers obscures stack traces and breaks `instanceof` or object identity checks against inner classes.",
            theyMightAskNext: [
              {
                "question": "Where is the Decorator Pattern used in Java standard library?",
                "answer": "The `java.io` stream hierarchy: `new BufferedReader(new InputStreamReader(new FileInputStream(\"data.txt\")))`."
              },
              {
                "question": "Why does wrapping decorators hurt object equality (`equals()`) or `instanceof` checks?",
                "answer": "An outer `MilkDecorator` wrapper is NOT `instanceof SimpleCoffee` and hides the wrapped pointer—if identity or downstream concrete types matter, expose unwrapped capabilities carefully."
              }
            ],
            usedInProduction: "HTTP request/response wrappers in Servlet filters (`HttpServletRequestWrapper`), Spring WebClient filters, and UI window borders.",
            relatedTopics: ["Proxy Pattern", "Adapter Pattern", "Open/Closed Principle"]
          }
        },
        {
          id: "lld-struct-3",
          question: "What is the difference between the Proxy Pattern and the Decorator Pattern?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Both Proxy and Decorator wrap a target object behind the same interface, yet serve opposite intents: Decorator stacks extra dynamic features onto an existing object passed in by the client, whereas Proxy intercepts and controls access (auth, lazy init, caching, remote RPC).",
            mentalModel: "• **Decorator**: Adding whipped cream and caramel syrup onto an ice cream cone.\n• **Proxy**: VIP bodyguard checking badges at the door before letting anyone speak to the celebrity inside.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Implementation (`ProxyImage ··▷ Image`, `RealImage ··▷ Image`)**: Client sees identical `Image.display()` contract.\n• **Composition (`ProxyImage ◆── RealImage [0..1]`)**: Proxy keeps `realImage = null` initially and lazily constructs `RealImage` only on demand.\n\n**How the Example Works Step-by-Step (Lazy Image Gallery):**\n\n1. **Fast Init (`new ProxyImage(\"4k_photo.png\")`)**: Stores just a lightweight filename string (`0ms`, zero disk I/O).\n2. **User Scrolls Image Into View**: Calls `image.display()`.\n3. **Gatekeeper Intercepts & Loads Once**: Proxy sees `realImage == null`, runs `new RealImage(filename)` (`loadFromDisk()`), caches it, and delegates `realImage.display()`.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Contrast Proxy vs Decorator:** Both wrap the same interface, but **Decorator adds features** while **Proxy controls access** (lazy load, auth check, caching, remote RPC).\n2. **Step 2 — Name 4 Proxy Types:** Virtual (lazy), Protection (RBAC), Caching, and Remote (gRPC stubs).\n3. **Step 3 — Production Example:** Mention Spring `@Transactional` / Hibernate lazy proxies (and the `this.method()` self-invocation caveat!).",
            whyItExists: "Keeps security gates, lazy fetching, caching, and transaction commits completely separate from core domain code.",
            comparisonTable: {
              title: "Proxy Pattern vs Decorator Pattern Comparison",
              headers: ["Dimension", "Proxy Pattern", "Decorator Pattern"],
              rows: [
                ["Primary Intent", "CONTROL ACCESS to the underlying subject", "ENHANCE BEHAVIOR dynamically without subclassing"],
                ["Lifecycle Management", "Proxy often creates and manages lifecycle of real object", "Decorator accepts pre-created instance passed into constructor"],
                ["Relationship to Subject", "Typically 1-to-1 relationship with target subject", "Can be chained/nested recursively (Decorator of Decorator)"],
                ["Interface Consistency", "Implements same interface; rarely adds new public methods", "Implements same interface; may add new helper methods"],
                ["Common Variants", "Virtual (lazy loading), Protection (auth), Remote (RPC), Caching", "Logging, buffering, encryption, compression, visual borders"],
                ["Real-World Examples", "Hibernate Lazy Proxy, Spring `@Transactional` proxy", "`new BufferedReader(new InputStreamReader(in))` in `java.io`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Virtual Proxy for High-Resolution Image (Lazy Loading)\npublic interface Image { void display(); }\n\npublic class RealImage implements Image {\n    private final String filename;\n    public RealImage(String filename) { this.filename = filename; loadFromDisk(); }\n    private void loadFromDisk() { System.out.println(\"Heavy disk loading...\"); }\n    public void display() { System.out.println(\"Displaying: \" + filename); }\n}\n\npublic class ProxyImage implements Image {\n    private final String filename;\n    private RealImage realImage; // Lazy loaded!\n\n    public ProxyImage(String filename) { this.filename = filename; }\n    public void display() {\n        if (realImage == null) realImage = new RealImage(filename); // Instantiated on-demand\n        realImage.display();\n    }\n}"
            },
            tradeoffs: "• **Self-Invocation Trap in Proxies**: With Spring/CGLIB proxies, internal `this.method()` calls bypass the outer proxy wrapper — missing `@Transactional` or `@Async` interception silently.",
            theyMightAskNext: [
              {
                "question": "How does Spring Framework use Dynamic Proxies?",
                "answer": "Spring wraps beans in JDK Dynamic Proxies (for interface-based beans) or CGLIB proxies (for class-based beans) to intercept method calls for `@Transactional`, `@Async`, and `@Secured`."
              },
              {
                "question": "How do Spring AOP JDK Dynamic Proxies vs CGLIB proxies work at runtime?",
                "answer": "When a class implements an interface, Spring can use lightweight `java.lang.reflect.Proxy`; otherwise CGLIB generates a dynamic subclass bytecode wrapper intercepting `@Transactional` and `@Async` calls."
              }
            ],
            usedInProduction: "Hibernate lazy loading proxies (`LazyInitializationException`), Spring AOP, and gRPC generated client stubs.",
            relatedTopics: ["Decorator Pattern", "Adapter Pattern", "Spring AOP"]
          }
        },
        {
          id: "lld-struct-4",
          question: "How does the Facade Pattern simplify complex subsystem interactions?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Facade Pattern exposes a clean, simplified high-level method over a complex multi-class subsystem. Clients make one readable call instead of coordinating initialization order, error cleanup, and wiring across a dozen internal classes.",
            mentalModel: "Pressing Watch Movie on a universal remote turns on the projector, lowers the screen, switches HDMI, and dims lights in sequence with one button.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Dependency (`ClientApp --> VideoConverterFacade`)**: Caller interacts strictly with one clean high-level method.\n• **Orchestration (`VideoConverterFacade --> AudioCodec / VideoCodec / BitrateOptimizer`)**: Facade wires internal sequence cleanly while power callers can still call codecs directly.\n\n**How the Example Works Step-by-Step (Video Export):**\n\n1. **Caller Invokes `converter.convertVideo(\"vacation.mov\", \"mp4\")`**: One single readable line.\n2. **Facade Orchestrates Internal Plumbing**: Runs `audio.decode()` -> `video.compress()` -> `opt.optimize()` in mandatory order.\n3. **Returns Output cleanly**: Shielding callers even if codec APIs refactor later.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Distinguish From Adapter:**\n  - **Adapter** makes incompatible 1-to-1 interfaces match\n  - **Facade** puts one simplified entry API over `N` complex classes.\n2. **Step 2 — Cite Java Standard Example:** `SLF4J` logging (`logger.info(...)`) hiding Logback / Log4j2 internals.\n3. **Step 3 — Guardrail:** Warn against turning Facade into a bloated 2,000-line God Object.",
            whyItExists: "Lowers cognitive load, removes duplicated workflow boilerplate across callers, and isolates UI/controllers from subsystem refactors.",
            codeDemo: {
              language: "java",
              code: "// Complex Subsystem Classes\nclass AudioCodec { void decode() {} }\nclass VideoCodec { void compress() {} }\nclass BitrateOptimizer { void optimize() {} }\n\n// Facade providing simple 1-line API for clients\npublic class VideoConverterFacade {\n    public File convertVideo(String filename, String format) {\n        AudioCodec audio = new AudioCodec();\n        VideoCodec video = new VideoCodec();\n        BitrateOptimizer opt = new BitrateOptimizer();\n        \n        audio.decode();\n        video.compress();\n        opt.optimize();\n        return new File(filename + \".\" + format);\n    }\n}\n\n// Client usage: Simple & clean\nVideoConverterFacade converter = new VideoConverterFacade();\nFile mp4 = converter.convertVideo(\"vacation.mov\", \"mp4\");"
            },
            tradeoffs: "• **Watch for God Facades**: Do not dump unrelated methods from 15 domains into one monolithic `AppFacade` — split cohesive facades per subdomain.",
            theyMightAskNext: [
              {
                "question": "How does SLF4J act as a Facade?",
                "answer": "SLF4J (Simple Logging Facade for Java) is a facade that provides a standard logging interface (`Logger.info()`), routing calls to underlying logging engines like Logback, Log4j2, or java.util.logging."
              },
              {
                "question": "How does Facade differ from Mediator Pattern?",
                "answer": "Facade offers a simple one-way API over a subsystem (subsystems never talk back to Facade). Mediator coordinates multi-directional peer communication (`ChatRoom`, `AirTrafficTower`) to avoid peer-to-peer mesh coupling."
              }
            ],
            usedInProduction: "Order placement facade (coordinating inventory reservation, payment charging, tax calculation, and order saving in a single `placeOrder()` call).",
            relatedTopics: ["Adapter Pattern", "Single Responsibility", "Clean Architecture"]
          }
        },
        {
          id: "lld-struct-5",
          question: "How does the Composite Pattern allow treating individual objects and compositions uniformly?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Composite Pattern organizes objects into recursive tree hierarchies so clients call the exact same operations identically on individual leaves and nested containers.",
            mentalModel: "Right-clicking Get Folder Size on your desktop computes recursively whether the selection is one tiny text file (Leaf) or a folder holding 50 nested subfolders (Composite).",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Implementation (`FileItem ··▷ FileSystemItem`, `DirectoryItem ··▷ FileSystemItem`)**: Files and folders share one uniform `getSize()` contract.\n• **Recursive Composition (`DirectoryItem ◆── 0..* FileSystemItem`)**: Directories hold a list of `FileSystemItem`s—which can contain both `FileItem` leaves and nested `DirectoryItem` subtrees!\n\n**How the Example Works Step-by-Step (Recursive Folder Size):**\n\n1. **Leaf Call (`resume.pdf`)**: `FileItem.getSize()` returns its fixed `size` bytes (`50 KB`).\n2. **Composite Call (`docsFolder.getSize()`)**: `DirectoryItem` streams `children.mapToLong(FileSystemItem::getSize).sum()`.\n3. **Zero `instanceof` Branches**: Nested subfolders automatically recurse all the way to leaves uniformly.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Spot Tree Hierarchies:** Use Composite whenever part-whole trees (files/folders, UI React/Swing containers, org charts) need uniform client operations.\n2. **Step 2 — Point Out Recursive Loop:** Explain the double relation on `DirectoryItem` (implements `Component` AND holds `List<Component>`).",
            whyItExists: "Essential for modeling recursive part-whole structures like directory trees, UI view hierarchies, org charts, and expression ASTs.",
            codeDemo: {
              language: "java",
              code: "// Component\npublic interface FileSystemItem {\n    long getSize();\n    void print(String indent);\n}\n\n// Leaf\npublic class FileItem implements FileSystemItem {\n    private final String name;\n    private final long size;\n    public FileItem(String name, long size) { this.name = name; this.size = size; }\n    public long getSize() { return size; }\n    public void print(String indent) { System.out.println(indent + \"- File: \" + name); }\n}\n\n// Composite (Holds children)\npublic class DirectoryItem implements FileSystemItem {\n    private final String name;\n    private final List<FileSystemItem> children = new ArrayList<>();\n    public DirectoryItem(String name) { this.name = name; }\n    public void add(FileSystemItem item) { children.add(item); }\n\n    public long getSize() {\n        return children.stream().mapToLong(FileSystemItem::getSize).sum(); // Recursive calculation!\n    }\n    public void print(String indent) {\n        System.out.println(indent + \"+ Directory: \" + name);\n        children.forEach(c -> c.print(indent + \"  \"));\n    }\n}"
            },
            tradeoffs: "• **Weak Compile-Time Child Restrictions**: A general `Component` list accepts any child unless runtime validation restricts leaf/container rules.",
            theyMightAskNext: [
              {
                "question": "What UI architectures rely on the Composite Pattern?",
                "answer": "DOM tree in HTML browsers, UI component hierarchies in React/Swing/Flutter (where a `Container` can hold buttons, text, or nested containers)."
              },
              {
                "question": "Should `add(child)` and `remove(child)` live on `Component` interface or only `Composite`?",
                "answer": "Keeping `add()` strictly on `DirectoryItem` (Composite) prevents nonsensical calls on `FileItem` (Leaf) at compile time, whereas putting it on `Component` gives full uniformity with runtime Leaf checks."
              }
            ],
            usedInProduction: "Organization charts, file systems, graphical drawing editors, and XML/JSON DOM parsers.",
            relatedTopics: ["Iterator Pattern", "Decorator Pattern", "Flyweight Pattern"]
          }
        },
        {
          id: "lld-struct-6",
          question: "How does the Flyweight Pattern achieve extreme memory optimization for massive numbers of objects?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Flyweight Pattern cuts massive memory footprints by sharing immutable Intrinsic State across hundreds of thousands of objects while passing lightweight varying Extrinsic State as method arguments at render or compute time.",
            mentalModel: "Rendering 1,000,000 forest trees in a game: keep ONE shared 50MB pine texture/mesh model (Intrinsic), and pass cheap `(x, y, scale)` coordinates (Extrinsic) at draw calls.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Composition (`TreeFactory ◆── TreeType`)**: Factory caches ONE shared immutable `TreeType` (`name`, `color`, `50MB texture3D`) per species.\n• **Aggregation (`Tree ◇── TreeType`)**: Millions of lightweight `Tree(x, y, type)` objects store only coordinates and point to the shared `TreeType`.\n\n**How the Example Works Step-by-Step (Rendering 1M Trees):**\n\n1. **Split State:**\n  - Heavy immutable 3D mesh goes into `TreeType` (Intrinsic)\n  - Unique `(x, y)` goes into `Tree` (Extrinsic).\n2. **Shared Lookup:** `TreeFactory.getTreeType(\"Oak\", ...)` checks cache map and reuses the exact single `Oak` object.\n3. **Draw With Method Context:** `tree.render()` passes its lightweight `(x, y)` coordinates into `sharedType.draw(x, y)`.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Use Exact Keywords:** Clearly define **Intrinsic State** (shared, immutable) vs **Extrinsic State** (unique per instance, passed as args).\n2. **Step 2 — Show RAM Math:** `1M x 50MB = 50TB OOM crash` -> `1 x 50MB + 1M x 16B = ~66MB total`.\n3. **Step 3 — Java Core Example:** Mention `Integer.valueOf(-128..127)` cache and Java `String.intern()` pool.",
            whyItExists: "Prevents instant `OutOfMemoryError` when rendering millions of fine-grained text glyphs, map markers, or particle effects.",
            codeDemo: {
              language: "java",
              code: "// Intrinsic Shared State (Heavy, Immutable)\npublic record TreeType(String name, String color, byte[] texture3D) {\n    public void draw(int x, int y) {\n        // Uses intrinsic texture + extrinsic x, y coordinates\n        System.out.println(\"Drawing \" + name + \" at (\" + x + \",\" + y + \")\");\n    }\n}\n\n// Flyweight Factory ensuring instances are shared\npublic class TreeFactory {\n    private static final Map<String, TreeType> types = new HashMap<>();\n    public static TreeType getTreeType(String name, String color, byte[] texture) {\n        return types.computeIfAbsent(name, k -> new TreeType(name, color, texture));\n    }\n}\n\n// Extrinsic Context (Lightweight)\npublic class Tree {\n    private int x, y;\n    private TreeType type; // Shared reference!\n    public Tree(int x, int y, TreeType type) { this.x = x; this.y = y; this.type = type; }\n    public void render() { type.draw(x, y); }\n}"
            },
            tradeoffs: "• **RAM:** Only use past `100,000+` heavy objects\n• **CPU & Complexity Trade-Off:** Computing extrinsic contexts adds CPU indirection.",
            theyMightAskNext: [
              {
                "question": "How does Java use Flyweight in core classes?",
                "answer": "`Integer.valueOf(int)` caches integer objects between -128 and 127; Java String Interning (`String.intern()`) shares identical string literals in the JVM String Pool."
              },
              {
                "question": "How does Flyweight compare with Object Pool?",
                "answer": "**Flyweight** shares immutable read-only objects **concurrently across millions of callers at the same time**; **Object Pool** lends mutable heavy handles exclusively **one borrower at a time**."
              }
            ],
            usedInProduction: "Word processors (Google Docs caching character glyph fonts), 3D game engines, and map tile rendering in Google Maps.",
            relatedTopics: ["Singleton Pattern", "Object Pool Pattern", "Composite Pattern"]
          }
        }
      ]
    },
    {
      id: "behavioral-concurrency-patterns",
      title: "Behavioral & Concurrency Patterns",
      questions: [
        {
          id: "lld-behav-1",
          question: "How does the Strategy Pattern work and when should you choose it over the State Pattern?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Strategy Pattern encapsulates a family of interchangeable algorithms behind one interface so clients can swap approaches at runtime. While structurally similar to State, Strategy lets external clients pick an independent algorithm (such as FedEx vs UPS shipping), whereas State transitions internally across lifecycle stages.",
            mentalModel: "• **Strategy**: Picking Subway vs Bike vs Car to commute — choices stay independent.\n• **State**: Water turning dynamically into Ice -> Liquid -> Steam as temperature crosses thresholds.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`Navigator ◇── RouteStrategy`)**: `Navigator` holds a swappable `RouteStrategy` chosen dynamically at runtime via `setStrategy()`.\n• **Implementation (`Walking / Driving / Transit ··▷ RouteStrategy`)**: Independent routing algorithms stay isolated in separate classes.\n\n**How the Example Works Step-by-Step (Maps Mode Switch):**\n\n1. **User Picks Driving Mode**: Client sets `navigator.setStrategy(new DrivingRouteStrategy())` -> `calculate(A, B)` returns `\"Highway route (6 mins)\"`.\n2. **User Switches Mid-Session to Walk**: Calls `navigator.setStrategy(new WalkingRouteStrategy())` -> `calculate(A, B)` immediately returns `\"Footpath route (25 mins)\"`.\n3. **Zero Edits to `Navigator`**: Navigator simply delegates `strategy.buildRoute(a, b)`.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Compare Strategy vs State:** Both delegate to an interface via composition, yet **Client picks Strategy** deliberately (Walk vs Drive) while **State auto-transitions internally** (`Created -> Paid`).\n2. **Step 2 — Draw the UML:**\n  - Context aggregates Strategy interface\n  - Concrete strategies implement it.\n3. **Step 3 — Java 8 Bonus:** Note single-method strategies simplify directly to `@FunctionalInterface` lambdas.",
            whyItExists: "Eliminates bloated conditional blocks inside core orchestrators and satisfies Open/Closed Principle cleanly.",
            comparisonTable: {
              "title": "Strategy vs State vs Template Method",
              "headers": [
                "Dimension",
                "Strategy Pattern",
                "State Pattern",
                "Template Method"
              ],
              "rows": [
                [
                  "Mechanism",
                  "Composition (swappable interface)",
                  "Composition (state object reference)",
                  "Inheritance (subclass overrides hooks)"
                ],
                [
                  "Who Switches Behavior?",
                  "Client explicitly picks algorithm",
                  "Context or current State auto-transitions on events",
                  "Compile-time subclass bound upfront"
                ],
                [
                  "Awareness Between Peers?",
                  "Strategies don't know each other exist",
                  "States know valid next transitions (`Paid -> Shipped`)",
                  "Subclasses only fill fixed parent steps"
                ],
                [
                  "Best Use Case",
                  "Sorting, payment providers, shipping quotes",
                  "Order lifecycles, ATM/vending FSM, TCP states",
                  "ETL jobs, Spring `JdbcTemplate` boilerplate"
                ]
              ]
            },
            codeDemo: {
              "language": "java",
              "code": "public interface RouteStrategy {\n    String buildRoute(String start, String end);\n}\n\npublic class WalkingRouteStrategy implements RouteStrategy {\n    public String buildRoute(String a, String b) { return \"Footpath route: \" + a + \" -> \" + b + \" (25 mins)\"; }\n}\npublic class DrivingRouteStrategy implements RouteStrategy {\n    public String buildRoute(String a, String b) { return \"Highway route: \" + a + \" -> \" + b + \" (6 mins)\"; }\n}\n\npublic class Navigator {\n    private RouteStrategy strategy;\n    public void setStrategy(RouteStrategy strategy) { this.strategy = strategy; }\n    public String calculate(String a, String b) { return strategy.buildRoute(a, b); }\n}"
            },
            tradeoffs: "• **Client Must Understand Choices**: Callers must know enough about concrete strategies to choose the appropriate one.",
            theyMightAskNext: [
              {
                "question": "How does Strategy compare with Template Method?",
                "answer": "Strategy uses object COMPOSITION to swap an entire algorithm at runtime. Template Method uses INHERITANCE to let subclasses override specific steps of an algorithm while keeping the overarching skeleton fixed."
              },
              {
                "question": "How can Java Lambdas replace boilerplate single-method Strategy classes?",
                "answer": "When a Strategy interface is `@FunctionalInterface` (`PricingStrategy`), callers pass lambdas cleanly (`amount -> amount * 0.9`) eliminating dozens of tiny 5-line concrete classes."
              }
            ],
            usedInProduction: "Spring `PasswordEncoder`, layout managers in UI frameworks, and route navigation engines in Google Maps/Uber.",
            relatedTopics: ["Open/Closed Principle", "State Pattern", "Template Method"]
          }
        },
        {
          id: "lld-behav-2",
          question: "How does the Observer Pattern work and how do you prevent Memory Leaks with Weak References?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Observer Pattern builds a one-to-many publish-subscribe notification mechanism where subjects notify all registered listeners automatically on state changes. Prevent the classic Lapsed Listener memory leak using explicit unsubscribe hooks, WeakReferences (`WeakHashMap`), or managed event bus lifecycles.",
            mentalModel: "Subscribing to a YouTube channel: creators broadcast uploads to all subscribers automatically, yet closing an app window without unsubscribing leaves zombie references pinned unless cleared.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Aggregation (`StockTicker ◇── * StockObserver`)**: Publisher keeps registered subscribers without owning their lifecycle.\n• **Implementation (`MobileAlertObserver / TradingDashboard ··▷ StockObserver`)**: Completely independent listeners react cleanly to `onPriceUpdate(stock, price)`.\n\n**How the Example Works Step-by-Step (Pub-Sub Ticker + Leak Guard):**\n\n1. **Subscribe:** Dashboard registers via `ticker.register(dashboard)` (stored in `CopyOnWriteArrayList` preventing mid-loop crashes).\n2. **Broadcast Change:** Calling `ticker.updatePrice(\"AAPL\", 215.0)` loops and invokes `o.onPriceUpdate(...)` cleanly.\n3. **Prevent Lapsed Listener Leak:** When user closes dashboard, call `ticker.unregister(dashboard)` (or store `WeakReference`s) so GC reclaims memory!\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Decoupled Pub-Sub:** Publishers push events without knowing concrete subscriber classes.\n2. **Step 2 — Always Highlight the Trap:** Interviewers love hearing about **Lapsed Listener Memory Leaks** (`unregister` / `WeakHashMap`) and **async dispatch** so slow email observers never freeze hot publishers.",
            whyItExists: "Decouples core publishers (`OrderPlaced`) cleanly from analytics, loyalty points, inventory, and email handlers.",
            comparisonTable: {
              "title": "Observer Pattern Pitfalls & Fixes",
              "headers": [
                "Pitfall",
                "Symptom in Production",
                "Clean Fix"
              ],
              "rows": [
                [
                  "Lapsed Listener Leak",
                  "Closed screens never GC'd -> `OutOfMemoryError`",
                  "Explicit `unregister()` or `WeakHashMap` refs"
                ],
                [
                  "Synchronous Slow Listener",
                  "Email delay stalls core stock ticker loop",
                  "Dispatch listener notifications async onto pool/Kafka"
                ],
                [
                  "Self-Unsubscribe Crash",
                  "`ConcurrentModificationException` mid-loop",
                  "Iterate over `CopyOnWriteArrayList`"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public interface StockObserver {\n    void onPriceUpdate(String stock, double price);\n}\n\npublic class StockTicker {\n    // Strong reference list can cause memory leaks if listeners never unsubscribe!\n    // Set<StockObserver> observers = Collections.newSetFromMap(new WeakHashMap<>());\n    private final List<StockObserver> observers = new CopyOnWriteArrayList<>();\n\n    public void register(StockObserver o) { observers.add(o); }\n    public void unregister(StockObserver o) { observers.remove(o); }\n\n    public void updatePrice(String stock, double price) {\n        for (StockObserver o : observers) {\n            o.onPriceUpdate(stock, price); // Notify all registered observers\n        }\n    }\n}"
            },
            tradeoffs: "• **Hidden Side-Effect Chains**: Cascading synchronous listeners make execution order unpredictable and stack debugging harder.",
            theyMightAskNext: [
              {
                "question": "What is the difference between Push and Pull observer models?",
                "answer": "Push passes all detailed event data directly in the callback parameters (`update(temp, humidity, pressure)`). Pull passes only a reference to the subject, letting observers fetch only the specific fields they care about."
              },
              {
                "question": "Why should Subject notify observers using `CopyOnWriteArrayList` or defensive copies?",
                "answer": "If an observer unregisters itself mid-notification callback, iterating a regular `ArrayList` throws `ConcurrentModificationException`! `CopyOnWriteArrayList` prevents runtime crashes cleanly."
              }
            ],
            usedInProduction: "Spring `ApplicationEventPublisher`, Java Swing `ActionListener`, and RxJava / Project Reactor observable streams.",
            relatedTopics: ["Spring Application Events", "Strategy Pattern", "Mediator Pattern"]
          }
        },
        {
          id: "lld-behav-3",
          question: "How does the State Pattern eliminate complex switch-case statements in Finite State Machines (FSM)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The State Pattern replaces tangled multi-hundred-line switch statements in Finite State Machines by encapsulating each distinct state—and its valid outgoing transitions—into an independent polymorphic class.",
            mentalModel: "A smartphone power button acts completely differently depending on internal state (`ScreenOff` wakes phone; `Ringing` silences call; `Locked` turns screen dark).",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Composition (`OrderContext ◆── OrderState`)**: Context delegates every call (`pay()`, `ship()`) straight to its active `OrderState` object.\n• **Implementation (`CreatedState / PaidState / ShippedState ··▷ OrderState`)**: Each state defines legal moves and throws cleanly on illegal calls.\n• **Transition Dependency (`CreatedState --> OrderContext`)**: Concrete states advance the FSM via `ctx.setState(new PaidState())`.\n\n**How the Example Works Step-by-Step (Order Lifecycle):**\n\n1. **Start in `CreatedState`**:\n  - Calling `ship()` throws `\"Cannot ship unpaid order!\"` immediately\n  - Calling `pay()` transitions `ctx.setState(new PaidState())`.\n2. **Now in `PaidState`**:\n  - Duplicate `pay()` fails\n  - Calling `ship()` promotes state cleanly to `ShippedState`.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Motivation:** Replace brittle `if (status == PAID && !cancelled ...)` flags across 20 methods.\n2. **Step 2 — Trace State Transition in UML:** Show `OrderContext` holding `OrderState` and each concrete state calling `ctx.setState(next)`.\n3. **Step 3 — Memory Bonus:** Mention stateless State Singletons (`PaidState.INSTANCE`) avoid unnecessary GC allocation.",
            whyItExists: "Adding a new state (like `REFUNDING` or `OUT_OF_STOCK`) stops forcing brittle edits across 20 separate `switch(state)` blocks.",
            codeDemo: {
              language: "java",
              code: "// State Interface\npublic interface OrderState {\n    void pay(OrderContext ctx);\n    void ship(OrderContext ctx);\n    void cancel(OrderContext ctx);\n}\n\npublic class CreatedState implements OrderState {\n    public void pay(OrderContext ctx) {\n        System.out.println(\"Payment processed.\");\n        ctx.setState(new PaidState()); // Transition to next state!\n    }\n    public void ship(OrderContext ctx) { throw new IllegalStateException(\"Cannot ship unpaid order!\"); }\n    public void cancel(OrderContext ctx) { ctx.setState(new CancelledState()); }\n}\n\npublic class PaidState implements OrderState {\n    public void pay(OrderContext ctx) { throw new IllegalStateException(\"Already paid!\"); }\n    public void ship(OrderContext ctx) { ctx.setState(new ShippedState()); }\n    public void cancel(OrderContext ctx) { /* trigger refund */ ctx.setState(new RefundedState()); }\n}"
            },
            tradeoffs: "• **Class Count Growth**: Don't build 6 state classes for a trivial 2-state boolean toggle — reserve State Pattern for complex multi-event transition machines.",
            theyMightAskNext: [
              {
                "question": "Where should state transitions be defined: in the Context or in the Concrete States?",
                "answer": "If transitions are fixed and sequential, states transitioning themselves promotes autonomy. If transitions are dynamic or driven by external business rules, managing transitions in the Context or an orchestrator is cleaner."
              },
              {
                "question": "Should Concrete States be shared Singletons (stateless) or instantiated per transition?",
                "answer": "If Concrete States hold zero per-instance fields (`CreatedState`, `PaidState`), reuse static stateless flyweight instances (`PaidState.INSTANCE`) to avoid GC churn across millions of transitions."
              }
            ],
            usedInProduction: "Vending machines, ATM controllers, e-commerce order status lifecycles, and TCP connection state machines (`LISTEN`, `SYN_SENT`, `ESTABLISHED`).",
            relatedTopics: ["Strategy Pattern", "Command Pattern", "Open/Closed Principle"]
          }
        },
        {
          id: "lld-behav-4",
          question: "How does the Command Pattern enable Undo/Redo operations and Transactional Queues?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "The Command Pattern wraps a method invocation—target receiver, method, and arguments—into an autonomous Command object with `execute()` and `undo()`. Reifying actions as objects lets systems queue tasks, log audit trails, retry failures, and power multi-level Undo/Redo stacks.",
            mentalModel: "Waiter paper order tickets:\n• Turning a verbal dinner request into a physical slip lets the kitchen queue it, prioritize VIP slips, log it, or cancel it before plating.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Composition (`CommandManager ◆── * Command`)**: Invoker executes requests as objects and pushes them onto its LIFO `history` stack.\n• **Implementation (`BoldCommand ··▷ Command`)**: Encapsulates `execute()` and inverse `undo()`.\n• **Aggregation (`BoldCommand ◇── TextEditor`)**: Command captures `previousState` snapshot and mutates/reverts the `TextEditor` receiver.\n\n**How the Example Works Step-by-Step (`Ctrl+Z` Undo):**\n\n1. **Execute:** `CommandManager.executeCommand(new BoldCommand(editor))` saves `previousState = \"Hello\"`, updates text to `\"<b>Hello</b>\"`, and pushes command onto `history`.\n2. **Undo:** User hits `Ctrl+Z` -> `CommandManager.undo()` pops `BoldCommand` and calls `undo()`, restoring `\"Hello\"` cleanly.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Core Idea:** Turn a method action into a standalone object containing receiver + args + undo logic.\n2. **Step 2 — Show 3 Roles (`Invoker -> Command -> Receiver`):** Walk through `CommandManager -> BoldCommand -> TextEditor`.\n3. **Step 3 — Pair With Memento:** Note heavy pixel/canvas edits save full state snapshots via Memento when inverse arithmetic is impossible.",
            whyItExists: "Decouples UI toolbars, shortcuts, and background task runners cleanly from concrete editor or transaction engines.",
            comparisonTable: {
              "title": "Command Pattern vs Memento Pattern (Often Paired)",
              "headers": [
                "Aspect",
                "Command Pattern",
                "Memento Pattern"
              ],
              "rows": [
                [
                  "What It Stores",
                  "An executable operation + arguments + receiver",
                  "A passive opaque snapshot of object internal state"
                ],
                [
                  "Primary Purpose",
                  "Queue, schedule, log, and undo/redo actions",
                  "Restore exact prior object state without breaking encapsulation"
                ],
                [
                  "Memory Cost",
                  "Compact when inverse delta (`+x` / `-x`) is stored",
                  "Higher if full state snapshots are saved frequently"
                ],
                [
                  "Best Combined Usage",
                  "Editor executes `InsertCommand` onto history stack",
                  "Heavy graphic operation saves canvas `Memento` checkpoint"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public interface Command {\n    void execute();\n    void undo();\n}\n\npublic class BoldCommand implements Command {\n    private final TextEditor editor;\n    private String previousState;\n\n    public BoldCommand(TextEditor editor) { this.editor = editor; }\n\n    public void execute() {\n        previousState = editor.getText();\n        editor.setText(\"<b>\" + previousState + \"</b>\");\n    }\n    public void undo() {\n        editor.setText(previousState); // Reverts back to snapshot!\n    }\n}\n\n// Invoker managing Undo/Redo history stack:\npublic class CommandManager {\n    private final Deque<Command> history = new ArrayDeque<>();\n    public void executeCommand(Command c) {\n        c.execute();\n        history.push(c);\n    }\n    public void undo() {\n        if (!history.isEmpty()) history.pop().undo();\n    }\n}"
            },
            tradeoffs: "• **Memory Growth on Long History**: Unbounded undo stacks leak RAM — cap stack depth (e.g. last 100 actions) or save compact deltas rather than full object copies.",
            theyMightAskNext: [
              {
                "question": "How does Command Pattern relate to the Memento Pattern?",
                "answer": "The Command pattern encapsulates the action to be performed, while the Memento pattern captures and externalizes an object's internal state snapshot without violating encapsulation, often used together for undo history."
              },
              {
                "question": "How does Command Pattern enable Distributed Job Queues & Crash Recovery?",
                "answer": "Serializing Command payloads into JSON inside a Kafka/DB job table lets worker clusters delay, retry, rate-limit, audit, and replay failed actions cleanly after process crashes."
              }
            ],
            usedInProduction: "GUI text editors (Ctrl+Z), database transaction commit/rollback managers, and task queues in distributed workflow engines.",
            relatedTopics: ["State Pattern", "Chain of Responsibility", "Transactional Outbox Pattern"]
          }
        },
        {
          id: "lld-behav-5",
          question: "How does the Chain of Responsibility Pattern work in middleware and Servlet Filters?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Chain of Responsibility routes a request sequentially through decoupled handler objects where each step can process, enrich, forward down the chain, or short-circuit immediately—powering HTTP middleware pipelines, Spring Security filters, and multi-level approval workflows.",
            mentalModel: "Airport security gates: Boarding Pass Check -> Baggage X-Ray -> Passport Customs. Any checkpoint can reject immediately without bothering later stations.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Self-Aggregation (`Middleware ◇── 0..1 Middleware`)**: Abstract `Middleware` holds a `next` pointer forming a linked filter chain.\n• **Inheritance (`RateLimitMiddleware / RoleCheckMiddleware ──▷ Middleware`)**: Concrete steps run focused checks and forward via `checkNext()`.\n\n**How the Example Works Step-by-Step (Security Filter Chain):**\n\n1. **Link Pipeline:** Build `Middleware.link(new RateLimitMiddleware(), new RoleCheckMiddleware())`.\n2. **Request Enters Step 1:** `RateLimitMiddleware` checks quota—if exceeded, immediately returns `false` (short-circuit!).\n3. **Pass Downstream:** Valid callers execute `checkNext(user, role)`, advancing into `RoleCheckMiddleware` -> Controller.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Core Idea:** Pass a request sequentially along handlers where each step can transform, forward, or reject early.\n2. **Step 2 — Highlight Self-Link in UML:** Point to `Middleware -> next: Middleware` + subclasses.\n3. **Step 3 — Production Example:** Cite `Spring SecurityFilterChain` and Express middleware (reminding never to forget `chain.doFilter()`!).",
            whyItExists: "Lets teams add, reorder, or feature-flag middleware steps (`Logging -> CORS -> RateLimit -> Auth`) without modifying business controllers.",
            flowDiagram: {
              "title": "Chain of Responsibility Request Pipeline (Middleware / Auth)",
              "subtitle": "Sequential interception with fast short-circuiting on invalid requests",
              "steps": [
                {
                  "step": 1,
                  "title": "Rate Limit Filter",
                  "desc": "Rejects abusers early with HTTP 429 before burning auth CPU"
                },
                {
                  "step": 2,
                  "title": "JWT Signature Filter",
                  "desc": "Validates Bearer token; short-circuits 401 if invalid"
                },
                {
                  "step": 3,
                  "title": "RBAC Permission Filter",
                  "desc": "Verifies user role owns requested tenant scope (or 403)"
                },
                {
                  "step": 4,
                  "title": "Business Controller Target",
                  "desc": "Runs pure domain logic on verified request context"
                }
              ],
              "terminalTitle": "Clean Separation",
              "terminalDesc": "Controllers receive only pre-authenticated, rate-checked, sanitized requests."
            },
            codeDemo: {
              language: "java",
              code: "public abstract class Middleware {\n    private Middleware next;\n\n    public static Middleware link(Middleware first, Middleware... chain) {\n        Middleware head = first;\n        for (Middleware nextInChain : chain) {\n            head.next = nextInChain;\n            head = nextInChain;\n        }\n        return first;\n    }\n\n    public abstract boolean check(String user, String role);\n\n    protected boolean checkNext(String user, String role) {\n        if (next == null) return true;\n        return next.check(user, role);\n    }\n}\n\npublic class RateLimitMiddleware extends Middleware {\n    public boolean check(String user, String role) {\n        if (isRateLimited(user)) return false; // Short-circuit!\n        return checkNext(user, role); // Forward down the chain\n    }\n}"
            },
            tradeoffs: "• **Unhandled Silent Drop Risk**: Ensure a default terminal handler logs or returns `404`/`500` so requests don't silently drop off the end.",
            theyMightAskNext: [
              {
                "question": "How do Spring Security Filters implement Chain of Responsibility?",
                "answer": "Via `SecurityFilterChain`: requests flow through `CorsFilter`, `CsrfFilter`, `JwtAuthFilter`, and `AuthorizationFilter`, each invoking `filterChain.doFilter(request, response)`."
              },
              {
                "question": "What happens if an HTTP Servlet Filter forgets to call `chain.doFilter(req, res)`?",
                "answer": "Execution short-circuits silently right at that filter—controllers never execute and callers receive a blank `200 OK` unless the filter explicitly sets `401/403` error status!"
              }
            ],
            usedInProduction: "Java Servlet `FilterChain`, Express.js middleware, Spring Security, and multi-tier corporate expense approval systems ($100 manager -> $1,000 director -> $10,000 VP).",
            relatedTopics: ["Spring Security Filter Chain", "Decorator Pattern", "Command Pattern"]
          }
        },
        {
          id: "lld-behav-6",
          question: "How do you implement a Thread-Safe Producer-Consumer Queue in Java using ReentrantLock and Condition?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Implement a bounded Producer-Consumer queue cleanly with a `ReentrantLock` paired with two separate `Condition` queues—`notFull` for blocked producers and `notEmpty` for blocked consumers—guarding waits inside `while` loops against spurious wakeups.",
            mentalModel: "A restaurant pass counter with 10 slots:\n• When all 10 slots are full, chefs nap on `notFull`\n• Waiters picking up a plate tap `notFull.signal()` and vice versa.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Dependencies (`ProducerWorker / ConsumerWorker --> CustomBlockingQueue`)**: Workers share one bounded buffer safely without `Thread.sleep()` or busy CPU spinning.\n• **Composition (`CustomBlockingQueue ◆── ReentrantLock`)**: Protects ring indices with ONE lock spawning TWO distinct Condition queues (`notFull`, `notEmpty`).\n\n**How the Example Works Step-by-Step (Bounded Queue Sync):**\n\n1. **Producer Calls `put(item)`:** Acquires `lock`; loops `while (count == items.length) notFull.await()` (loop guards against spurious wakeups!).\n2. **Insert & Targeted Signal:** Writes slot, increments `count`, and calls `notEmpty.signal()` waking ONE sleeping consumer.\n3. **Consumer Calls `take()`:** Loops `while (count == 0) notEmpty.await()`, removes item, signals `notFull.signal()`, and releases lock inside `finally`.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Why `ReentrantLock` > `synchronized`:**\n  - `wait()/notifyAll()` mixes producers and consumers in one queue\n  - `ReentrantLock` separates `notFull` and `notEmpty` for targeted `signal()`!\n2. **Step 2 — Mandatory Interview Trap:** Always explain **`while` (NOT `if`)** against spurious wakeups and stolen slots.",
            whyItExists: "Coordinates producers and consumers running at mismatched speeds without busy-spinning CPU cores at 100%.",
            flowDiagram: {
              "title": "ReentrantLock Dual-Condition Producer-Consumer Queue",
              "subtitle": "Zero busy-waiting synchronization inside ArrayBlockingQueue",
              "steps": [
                {
                  "step": 1,
                  "title": "Producer Acquires Lock",
                  "desc": "Enters critical section safely"
                },
                {
                  "step": 2,
                  "title": "while (count == cap) -> notFull.await()",
                  "desc": "Releases lock atomically & sleeps if buffer is full"
                },
                {
                  "step": 3,
                  "title": "Insert Item + count++",
                  "desc": "Updates circular ring array tail safely"
                },
                {
                  "step": 4,
                  "title": "notEmpty.signal() + unlock()",
                  "desc": "Wakes one sleeping consumer thread cleanly"
                }
              ],
              "terminalTitle": "Why Two Conditions?",
              "terminalDesc": "`synchronized` wait/notify shares one wait-set (waking wrong thread types); ReentrantLock splits producers and consumers cleanly."
            },
            codeDemo: {
              language: "java",
              code: "public class CustomBlockingQueue<T> {\n    private final Object[] items;\n    private int count, putIndex, takeIndex;\n    private final ReentrantLock lock = new ReentrantLock();\n    private final Condition notEmpty = lock.newCondition();\n    private final Condition notFull = lock.newCondition();\n\n    public CustomBlockingQueue(int capacity) { this.items = new Object[capacity]; }\n\n    public void put(T item) throws InterruptedException {\n        lock.lock();\n        try {\n            while (count == items.length) {\n                notFull.await(); // Buffer full: wait for consumers\n            }\n            items[putIndex] = item;\n            if (++putIndex == items.length) putIndex = 0;\n            count++;\n            notEmpty.signal(); // Notify waiting consumers\n        } finally { lock.unlock(); }\n    }\n\n    @SuppressWarnings(\"unchecked\")\n    public T take() throws InterruptedException {\n        lock.lock();\n        try {\n            while (count == 0) {\n                notEmpty.await(); // Buffer empty: wait for producers\n            }\n            T item = (T) items[takeIndex];\n            if (++takeIndex == items.length) takeIndex = 0;\n            count--;\n            notFull.signal(); // Notify waiting producers\n            return item;\n        } finally { lock.unlock(); }\n    }\n}"
            },
            tradeoffs: "• **Single Lock:** One `ReentrantLock` is clean and sufficient up to medium contention\n• **Split Lock:** `LinkedBlockingQueue` splits `putLock` and `takeLock` to let producers and consumers operate concurrently.",
            theyMightAskNext: [
              {
                "question": "Why is signal() preferred over signalAll() in this blocking queue?",
                "answer": "Because adding 1 item only creates capacity for 1 waiting consumer; `signalAll()` wakes up 50 threads only for 49 of them to immediately re-enter sleep, causing wasteful context-switching thundering herd overhead."
              },
              {
                "question": "Why did `ArrayBlockingQueue` historically have lower peak throughput than `LinkedBlockingQueue`?",
                "answer": "`ArrayBlockingQueue` shares one single lock between `put` and `take` (Waiters block each other), whereas `LinkedBlockingQueue` uses independent `putLock` and `takeLock` so producers and consumers advance concurrently."
              }
            ],
            usedInProduction: "Core engine of Java's `ArrayBlockingQueue`, thread pool work queues, and event dispatchers.",
            relatedTopics: ["ReentrantLock vs Synchronized", "Object Pool Pattern", "Observer Pattern"]
          }
        },
        {
          id: "lld-behav-7",
          question: "What is the Template Method Pattern and how does it enforce the Hollywood Principle (Don't call us, we'll call you)?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "Template Method locks the fixed skeleton sequence of an algorithm inside a `final` base-class method while deferring variable steps to subclass overrides—enforcing the Hollywood Principle (don't call us, the framework calls your hooks).",
            mentalModel: "A master cake recipe: `preheat() -> mixCustomBatter() -> bake30Min() -> addCustomFrosting()` keeps timing locked while letting bakers swap Chocolate vs Vanilla.",
            whatItIs: "**UML Relationships Explained (Diagram Below):**\n• **Final Skeleton Parent (`DataParserTemplate`)**: Declares `public final void processData()` so subclasses can NEVER reorder read -> parse -> validate -> save.\n• **Inheritance (`CsvParser / JsonParser ──▷ DataParserTemplate`)**: Subclasses override ONLY the `abstract parse()` hook.\n\n**How the Example Works Step-by-Step (ETL Ingestion):**\n\n1. **Caller Invokes `parser.processData()`**: Parent runs `readRawData()` first.\n2. **Framework Calls Child Hook:** Parent invokes `CsvParser.parse()` or `JsonParser.parse()` (**Hollywood Principle**: don't call us, we'll call your override!).\n3. **Shared Cleanup Guaranteed:** Parent finishes `validate()` and `saveToDatabase()` consistently for every file format.\n\n**How to Explain This in an Interview:**\n1. **Step 1 — Core Purpose:** Share fixed algorithm boilerplate safely across workflows while deferring custom middle steps.\n2. **Step 2 — Crucial Detail:** Emphasize marking the template method **`final`** so subclasses cannot break step ordering.\n3. **Step 3 — Compare With Strategy:** Template Method uses **inheritance** (compile-time fixed skeleton), whereas Strategy uses **composition** (swaps whole algorithms dynamically at runtime).",
            whyItExists: "Eliminates copied try-catch-finally resource plumbing across dozens of similar ETL importers, parsers, or report generators.",
            codeDemo: {
              language: "java",
              code: "public abstract class DataParserTemplate {\n    // Template method: Marked final to preserve invariant step ordering!\n    public final void processData() {\n        readRawData();\n        parse();       // Hook overridden by subclasses\n        validate();\n        saveToDatabase();\n    }\n\n    protected abstract void parse(); // Subclass provides concrete parsing\n    private void readRawData() { System.out.println(\"Reading file from disk\"); }\n    private void validate() { System.out.println(\"Validating schema\"); }\n    private void saveToDatabase() { System.out.println(\"Saving records to DB\"); }\n}\n\npublic class CsvParser extends DataParserTemplate {\n    @Override protected void parse() { System.out.println(\"Parsing CSV columns\"); }\n}\npublic class JsonParser extends DataParserTemplate {\n    @Override protected void parse() { System.out.println(\"Parsing JSON nodes\"); }\n}"
            },
            tradeoffs: "**Compile-Time Inheritance Rigidity:**\n• Binds classes via inheritance\n• When runtime dynamic strategy swapping is needed, swap inheritance for **Strategy Pattern** composition.",
            theyMightAskNext: [
              {
                "question": "How does Spring Framework use Template Method?",
                "answer": "`JdbcTemplate`, `RestTemplate`, and `TransactionTemplate`: they handle connection acquisition, transaction commit/rollback, and cleanup, letting you supply only the query or row mapper callback."
              },
              {
                "question": "How do Spring's `JdbcTemplate` and `TransactionTemplate` eliminate Template Method inheritance?",
                "answer": "Instead of making your DAO subclass `AbstractJdbcOperation` to override `doInSql()`, Spring mixes **Template Method + Strategy Callback** (`jdbcTemplate.query(sql, rowMapperLambda)`), giving clean flow guarantees with lambda ergonomics!"
              }
            ],
            usedInProduction: "ETL pipelines, data import processors, and Spring `AbstractController` lifecycles.",
            relatedTopics: ["Strategy Pattern", "Factory Method", "Open/Closed Principle"]
          }
        }
      ]
    }
  ]
};
