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
            quickAnswer: "The Single Responsibility Principle (SRP) states that a class should have one clear job and only one reason to change. Keeping tax math, database saves, and email alerts separate ensures that updating one feature never accidentally breaks another.",
            mentalModel: "Think of a restaurant kitchen: the chef cooks, the cashier handles payments, and the server delivers food. If one person tried to do all three at once, changing the menu prices would slow down cooking and cause billing mistakes.",
            whatItIs: "A common misconception is that SRP means \"a class can only have one method.\" In reality, it means all methods in a class should serve **one stakeholder or business capability**.\n\n**Before vs. After (Invoice Checkout Example):**\n• **Before (Violation):** A single `InvoiceService` class calculates 18% tax, runs a PostgreSQL `INSERT`, and formats an HTML receipt email. Now Finance, Database Admins, and Marketing all have to edit the same file—one CSS tweak in the email template can accidentally break tax rounding or database commits.\n• **After (Clean SRP):** Split those three jobs into focused specialists coordinated by a thin `InvoiceFacade`.\n\n**How It Works Step-by-Step:**\n1. **Coordinate (`InvoiceFacade.process`):** Receives an `Invoice` and calls the three specialists in order without holding any math or SQL itself.\n2. **Calculate (`InvoiceCalculator`):** Applies the 18% tax formula to compute the total—easy to test in 1 millisecond with zero database mocks.\n3. **Persist (`InvoiceRepository`):** Saves the invoice record to PostgreSQL.\n4. **Notify (`InvoiceNotifier`):** Formats and sends the customer email receipt.\n\n**How to Spot Violations:** Watch for classes named `*Manager` or `*Helper` that import unrelated libraries (like SQL + SMTP + JSON) or trigger frequent Git merge conflicts across different teams.",
            whyItExists: "When unrelated responsibilities share one class, a small change in one area risks breaking other features, forces heavy mocking in unit tests, and causes constant Git merge conflicts between teams.",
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
              "code": "// ✓ Clean SRP: Each class has 1 clear job matching the UML diagram\npublic class InvoiceCalculator {\n    public BigDecimal calculateTotal(Invoice inv) {\n        return inv.getSubtotal().multiply(new BigDecimal(\"1.18\")); // 18% tax rule only\n    }\n}\n\npublic class InvoiceRepository {\n    public void save(Invoice inv) {\n        System.out.println(\"Saving invoice #\" + inv.getId() + \" to PostgreSQL\");\n    }\n}\n\npublic class InvoiceNotifier {\n    public void sendNotification(Invoice inv) {\n        System.out.println(\"Emailing receipt for $\" + inv.getTotal());\n    }\n}\n\npublic class InvoiceFacade {\n    private final InvoiceCalculator calculator = new InvoiceCalculator();\n    private final InvoiceRepository repository = new InvoiceRepository();\n    private final InvoiceNotifier notifier = new InvoiceNotifier();\n\n    public void process(Invoice inv) {\n        inv.setTotal(calculator.calculateTotal(inv));\n        repository.save(inv);\n        notifier.sendNotification(inv);\n    }\n}",
              "explanation": "Each specialist owns one changing concern—tax updates touch only InvoiceCalculator, while database swaps touch only InvoiceRepository."
            },
            tradeoffs: "• **Advantages:** High cohesion, fast 1ms unit tests without heavy mocks, and clean team ownership.\n• **Pitfalls:** Over-splitting a tiny 5-line step into dozens of wrapper files adds pointless extra layers—keep operations that always change together in the same class.",
            theyMightAskNext: [
              {
                "question": "How does SRP relate to Microservices?",
                "answer": "SRP applies at the service level too: each microservice should own a single business capability (such as Order Service vs. Payment Service vs. Notification Service) so teams can deploy independently."
              },
              {
                "question": "How do you tell when splitting a class goes too far?",
                "answer": "If extracting helpers creates tiny one-line passthrough classes that always change together for the exact same requirement, keep them together—SRP groups code by *reason to change*, not method count."
              }
            ],
            usedInProduction: "Enterprise Spring applications separate `@RestController` (HTTP handling), `@Service` (business rules), `@Repository` (database SQL), and dedicated notification clients so each layer evolves independently.",
            importantTakeaways: [
              "SRP means one **reason to change** (one stakeholder or business actor), not literally one method per class.",
              "Separate business math, database persistence, and external I/O (email, HTTP) so unit tests need zero mocks.",
              "Avoid over-fragmenting cohesive logic that always changes together."
            ],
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
            quickAnswer: "The Open/Closed Principle (OCP) says code should be open for adding new features, yet closed to modifying existing tested code. Replacing growing `switch` or `if-else` chains with a Strategy interface lets you add new behaviors simply by creating new classes.",
            mentalModel: "Think of a standard wall outlet: you can plug in a lamp, toaster, or phone charger anytime without tearing open the drywall to rewire your house.",
            whatItIs: "**Before vs. After (Payment Checkout Example):**\n• **Before (Violation):** `PaymentService` has a giant `if (type.equals(\"CARD\")) ... else if (type.equals(\"CRYPTO\")) ...` block. Every time the business adds Apple Pay or UPI, developers must edit `PaymentService` and risk breaking existing card payments.\n• **After (Clean OCP with Strategy):** Define a shared `PaymentStrategy` interface with a `pay(amount)` method, and let each payment method live in its own class.\n\n**How It Works Step-by-Step:**\n1. **Define the Contract:** `PaymentStrategy` declares `void pay(double amount)`.\n2. **Create Concrete Handlers:** `CreditCardPayment` (`@Component(\"CREDIT_CARD\")`) and `CryptoPayment` (`@Component(\"CRYPTO\")`) each implement `PaymentStrategy` independently.\n3. **Wire Automatically via Map:** Spring collects every `PaymentStrategy` bean into a `Map<String, PaymentStrategy>` inside `PaymentService`.\n4. **Execute in Constant Time:** Calling `execute(\"CREDIT_CARD\", 500)` looks up the handler in `O(1)` time and runs `.pay(500)` with zero `if/switch` checks.\n5. **Extend Safely Later:** Adding `UpiPayment` requires only one new class—`PaymentService` is never touched.",
            whyItExists: "Editing a 200-line `switch` statement every time a new requirement arrives introduces regression bugs in working features and forces QA to re-test every branch.",
            codeDemo: {
              "language": "java",
              "code": "public interface PaymentStrategy {\n    void pay(double amount);\n}\n\n@Component(\"CREDIT_CARD\")\npublic class CreditCardPayment implements PaymentStrategy {\n    public void pay(double amount) { System.out.println(\"Charged card: $\" + amount); }\n}\n\n@Component(\"CRYPTO\")\npublic class CryptoPayment implements PaymentStrategy {\n    public void pay(double amount) { System.out.println(\"Sent USDC: $\" + amount); }\n}\n\n@Service\npublic class PaymentService {\n    private final Map<String, PaymentStrategy> strategies;\n    public PaymentService(Map<String, PaymentStrategy> strategies) { this.strategies = strategies; }\n\n    public void execute(String type, double amount) {\n        strategies.get(type).pay(amount); // New payment methods need ZERO edits here!\n    }\n}",
              "explanation": "Spring injects every PaymentStrategy bean into a map keyed by bean name, letting new payment classes plug in without editing PaymentService."
            },
            tradeoffs: "• **Advantages:** Adding new variants never risks breaking old code, and each strategy is small and easy to test.\n• **Pitfalls:** Wrapping a static two-branch rule that will never change in extra interfaces adds unnecessary boilerplate—apply OCP where requirements actually grow.",
            theyMightAskNext: [
              {
                "question": "What design patterns naturally promote OCP?",
                "answer": "Strategy, Factory Method, Decorator, and Observer all allow adding new behavior through new classes instead of editing core orchestration code."
              },
              {
                "question": "How does Spring automatically discover Strategy beans without a manual switch?",
                "answer": "When a constructor asks for `Map<String, PaymentStrategy>` or `List<PaymentStrategy>`, Spring automatically finds every `@Component` implementing that interface and wires them in."
              }
            ],
            usedInProduction: "Powers e-commerce discount engines (seasonal coupons, VIP tiers), multi-provider payment gateways, and regional shipping rate calculators.",
            importantTakeaways: [
              "Open for extension (add new classes), closed for modification (do not edit stable core code).",
              "Replace growing `switch(type)` chains with polymorphism and a `Map<String, Strategy>` lookup.",
              "Apply OCP at real points of change, not on trivial rules that never vary."
            ],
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
            quickAnswer: "The Liskov Substitution Principle (LSP) states that any subclass must work safely everywhere its parent class is expected without breaking caller assumptions. Making `Square` extend `Rectangle` violates LSP because changing a square's width silently alters its height too.",
            mentalModel: "A toy rubber duck looks like a Duck, yet calling `fly()` throws an error or does nothing. Real-world similarity does not automatically mean two types behave the same in code.",
            whatItIs: "Inheritance is not just about \"is-a\" relationships in English—it is about **behavioral contracts**. If callers rely on a parent class guarantee, every child class must keep that promise.\n\n**Why `Square extends Rectangle` Breaks (Before vs. After):**\n• **Before (Violation):** A caller writes `rect.setWidth(5); rect.setHeight(4);` and expects `rect.getArea()` to return `20`. If someone passes a `Square` disguised as a `Rectangle`, `setHeight(4)` secretly overwrites the width to `4` as well, returning `16` and breaking the caller's math.\n• **After (Clean LSP):** Drop the `Square extends Rectangle` hierarchy. Make both `Rectangle` and `Square` immutable siblings that implement a shared `Shape` interface.\n\n**How It Works Step-by-Step:**\n1. **Define a Shared Contract:** `Shape` exposes only `int getArea()`, which both shapes can honor honestly.\n2. **Keep Dimensions Independent:** `Rectangle(5, 4)` returns `20`; `Square(4)` returns `16`.\n3. **Substitute Safely:** Any method accepting `Shape` (like a total-area calculator) gets accurate results from both classes with zero surprises.\n\n**Red Flag to Watch For:** Any subclass method that throws `UnsupportedOperationException` or leaves an empty stub is usually an LSP violation.",
            whyItExists: "When a subclass breaks its parent's behavioral promises, generic code that works on parent references fails silently with corrupted state or unexpected runtime crashes.",
            codeDemo: {
              "language": "java",
              "code": "public interface Shape {\n    int getArea();\n}\n\npublic class Rectangle implements Shape {\n    private final int width, height;\n    public Rectangle(int width, int height) { this.width = width; this.height = height; }\n    public int getArea() { return width * height; } // 5 * 4 = 20\n}\n\npublic class Square implements Shape {\n    private final int side;\n    public Square(int side) { this.side = side; }\n    public int getArea() { return side * side; }   // 4 * 4 = 16 cleanly!\n}",
              "explanation": "Making Rectangle and Square immutable siblings implementing Shape avoids broken setter assumptions while keeping both types interchangeable."
            },
            tradeoffs: "• **Advantages:** Guarantees safe polymorphism so callers never need defensive `instanceof` checks.\n• **Pitfalls:** Honoring LSP often means replacing deep inheritance trees with smaller interfaces and composition, which creates a few more interfaces upfront.",
            theyMightAskNext: [
              {
                "question": "What are the rules regarding Exceptions under LSP?",
                "answer": "A subclass method must not throw new or broader checked exceptions than the parent method declares, because callers only handle the parent's contract."
              },
              {
                "question": "Why does Java `List<String>` vs `List<Object>` enforce invariance cleanly for LSP?",
                "answer": "If `List<Dog>` were treated as a `List<Animal>`, someone could insert a `Cat` through the `List<Animal>` reference and corrupt the `List<Dog>`. Java keeps generic collections invariant to protect type safety."
              }
            ],
            usedInProduction: "Core principle in standard library design: every `List` implementation (`ArrayList`, `LinkedList`, `CopyOnWriteArrayList`) honors the exact same `List` contract so callers can swap them freely.",
            importantTakeaways: [
              "Subclasses must honor the parent's behavioral promises—not just share method names.",
              "`Square extends Rectangle` fails whenever mutable setters assume width and height vary independently.",
              "Throwing `UnsupportedOperationException` in a subclass is a classic sign to split the hierarchy."
            ],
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
            quickAnswer: "The Interface Segregation Principle (ISP) states that no class should be forced to implement methods it does not use. Splitting large \"fat\" interfaces into small, role-specific ones prevents empty dummy methods and `UnsupportedOperationException` hacks.",
            mentalModel: "Instead of forcing every employee to sign up for a giant all-in-one \"Drive, Cook, and Code\" job contract, split those duties into separate roles so a chef doesn't have to pretend to write software.",
            whatItIs: "**Before vs. After (Factory Worker Example):**\n• **Before (Fat Interface):** A single `Worker` interface defines both `work()` and `eat()`. `HumanWorker` uses both, but `RobotWorker` does not eat—so it is forced to write an empty `eat()` stub or throw an exception.\n• **After (Segregated Interfaces):** Split `Worker` into two focused role contracts: `Workable` and `Feedable`.\n\n**How It Works Step-by-Step:**\n1. **Create Focused Roles:** Put `work()` inside `Workable` and `eat()` inside `Feedable`.\n2. **Opt Into Needed Contracts:** `HumanWorker` implements both `Workable, Feedable`, handling assembly shifts and lunch breaks.\n3. **Keep Simple Classes Clean:** `RobotWorker` implements only `Workable`, with zero dead code or fake `eat()` methods.\n\nThis also protects callers: a shift scheduler only depends on `Workable`, so changing lunch rules in `Feedable` never affects robot scheduling.",
            whyItExists: "Bloated interfaces force classes to implement dummy methods they never need and cause unrelated clients to recompile or break whenever an unused method signature changes.",
            codeDemo: {
              "language": "java",
              "code": "public interface Workable { void work(); }\npublic interface Feedable { void eat(); }\n\npublic class HumanWorker implements Workable, Feedable {\n    public void work() { System.out.println(\"Human assembling part\"); }\n    public void eat()  { System.out.println(\"Human taking lunch break\"); }\n}\n\npublic class RobotWorker implements Workable {\n    public void work() { System.out.println(\"Robot welding continuously\"); } // Clean! No dummy eat()\n}",
              "explanation": "Splitting Worker into Workable and Feedable lets RobotWorker implement only what it actually supports."
            },
            tradeoffs: "• **Advantages:** Zero dummy methods, cleaner mocks in unit tests, and tighter coupling boundaries.\n• **Pitfalls:** Do not turn every single method into its own interface—group operations that the same client always uses together.",
            theyMightAskNext: [
              {
                "question": "How does the Java Standard Library demonstrate ISP?",
                "answer": "Interfaces like `Readable`, `Appendable`, `Closeable`, `AutoCloseable`, and `Comparable` each model one focused capability that classes can mix and match."
              },
              {
                "question": "How does ISP help microservices and DTO contracts as well?",
                "answer": "Splitting an 80-field `UserDTO` or giant `UserClient` into smaller read and command interfaces prevents downstream services from breaking when unrelated billing fields change."
              }
            ],
            usedInProduction: "Used heavily in Clean / Hexagonal Architecture, where repository ports expose only the query methods required by a specific use case instead of a giant 40-method CRUD interface.",
            importantTakeaways: [
              "Never force a class to depend on methods it does not use.",
              "Split fat interfaces by client role (for example, `Readable` vs. `Writable`) rather than one interface per method.",
              "Small role interfaces make unit testing and mocking much simpler."
            ],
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
            quickAnswer: "The Dependency Inversion Principle (DIP) is a design rule stating that business logic should depend on abstract interfaces rather than concrete low-level classes. Dependency Injection (DI) is the technique of passing those concrete implementations in from the outside, usually through a constructor.",
            mentalModel: "**DIP** is the rule that wall appliances must use a standardized plug socket instead of being soldered directly into the house wiring. **DI** is the act of plugging a specific lamp or toaster cord into that socket.",
            whatItIs: "**Why \"Inversion\"?**\nIn traditional layered code, a high-level service directly calls `new PostgresUserRepository()`, tying your core business logic to PostgreSQL. DIP flips that arrow: the domain defines a `UserRepository` interface, and the PostgreSQL driver implements it—so low-level details depend on high-level domain contracts.\n\n**How DIP and DI Work Together (Notification Example):**\n1. **Domain Owns the Interface (DIP):** Core code defines `UserRepository.findById(id)` with zero SQL or JDBC imports.\n2. **Service Accepts the Interface (DI):** `NotificationService` takes `UserRepository` through its constructor and saves it as a `private final` field.\n3. **Production Wiring:** At runtime, Spring passes `PostgresUserRepository` into the constructor.\n4. **Fast Unit Testing:** In a JUnit test, you pass a lightweight `MockUserRepository` directly—no database container or network needed.",
            whyItExists: "When business services instantiate concrete database or cloud SDK drivers directly, swapping vendors or writing fast offline unit tests becomes nearly impossible without rewriting core logic.",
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
              "code": "public interface UserRepository {\n    User findById(String id);\n}\n\n@Service\npublic class NotificationService {\n    private final UserRepository userRepo;\n\n    // Constructor DI: high-level class depends ONLY on interface\n    public NotificationService(UserRepository userRepo) {\n        this.userRepo = userRepo;\n    }\n\n    public void sendWelcome(String id) {\n        User u = userRepo.findById(id);\n        System.out.println(\"Welcome \" + u.name());\n    }\n}\n\n@Repository\npublic class PostgresUserRepository implements UserRepository {\n    public User findById(String id) { return new User(id, \"Alice\"); }\n}",
              "explanation": "NotificationService depends only on the UserRepository interface, while PostgresUserRepository implements that contract and is injected via the constructor."
            },
            tradeoffs: "• **Advantages:** Decouples business logic from infrastructure, enables instant in-memory unit tests, and makes vendor swaps painless.\n• **Pitfalls:** Creating an interface for a simple internal helper that will never have a second implementation or mock adds unnecessary files.",
            theyMightAskNext: [
              {
                "question": "What is Inversion of Control (IoC)?",
                "answer": "IoC is the broader architectural idea where a framework (like Spring) creates objects and drives execution flow (\"Don't call us, we'll call you\"), rather than your code manually calling `new` everywhere."
              },
              {
                "question": "Why is Constructor Injection preferred over Field Injection (`@Autowired`)?",
                "answer": "Constructor injection lets you mark fields `private final` for immutability, makes missing dependencies fail loudly at startup, and lets unit tests call `new Service(mockRepo)` without booting Spring."
              }
            ],
            usedInProduction: "The backbone of Spring Boot, NestJS, and Clean / Hexagonal Architecture—allowing services to switch from MySQL to DynamoDB or test with fake repositories effortlessly.",
            importantTakeaways: [
              "**DIP** is the design principle (depend on interfaces, not concrete classes); **DI** is the wiring technique (pass dependencies in via constructor).",
              "The domain layer owns the interface, and the infrastructure layer implements it—inverting the usual dependency arrow.",
              "Always prefer constructor injection with `private final` fields over field injection."
            ],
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
            quickAnswer: "The Law of Demeter says an object should only call methods on its own fields, arguments, locally created objects, or itself—never reaching through long chains like `order.getCustomer().getAddress().getCity()`. Those \"train-wreck\" chains create brittle coupling and frequent null crashes.",
            mentalModel: "When paying a delivery driver, you hand the cash to the driver instead of reaching into their coat pocket, opening their wallet, and pulling out change yourself.",
            whatItIs: "**Before vs. After (Shipping Label Example):**\n• **Before (Train-Wreck Violation):** `order.getCustomer().getAddress().getCity()` reaches through three separate objects. If `customer` or `address` is `null`, it throws a `NullPointerException`. Worse, if `Customer` later changes `Address` to a `List<Address>`, every caller using that chain breaks.\n• **After (Tell, Don't Ask):** Instead of pulling out nested internals, ask `Order` directly for what you need: `order.getCustomerCity()`.\n\n**How It Works Step-by-Step:**\n1. **Talk Only to Immediate Friends:** `ShippingClient` only calls `order.getCustomerCity()`.\n2. **Delegate Internally:** `Order` delegates to `customer.getCity()`, and `Customer` reads `address.getCity()` (handling any null checks safely inside).\n3. **Contain Future Changes:** If `Customer` stores multiple addresses later, only `Customer.getCity()` needs an update—`ShippingClient` never breaks.\n\n**Important Exception:** Fluent Builders (`User.builder().name(\"A\").build()`) and Java Streams (`list.stream().filter(...).map(...)`) are **not** violations because every chained call stays within the same object type or pipeline rather than digging into unrelated domain entities.",
            whyItExists: "Reaching deep into nested getter chains couples callers to internal data structures across your entire codebase, causing widespread breakage and `NullPointerException` crashes during minor refactors.",
            codeDemo: {
              language: "java",
              code: "// ✗ LAW OF DEMETER VIOLATION ('Train Wreck' chaining)\npublic String getCustomerCity(Order order) {\n    return order.getCustomer().getAddress().getCity(); // NullPointer risk & high coupling!\n}\n\n// ✓ FIX via Delegation ('Tell, Don't Ask'):\npublic class Order {\n    private Customer customer;\n    public String getCustomerCity() {\n        return customer.getCity(); // Order delegates to Customer\n    }\n}\npublic class Customer {\n    private Address address;\n    public String getCity() {\n        return address.getCity(); // Customer delegates to Address\n    }\n}\n\n// Client code:\nString city = order.getCustomerCity(); // Clean, encapsulated!" ,
              "explanation": "Replacing deep getter chains with delegation methods on Order and Customer hides internal structure and prevents callers from breaking when nested models change."
            },
            tradeoffs: "• **Advantages:** Protects callers from internal model changes and centralizes null-safety checks.\n• **Pitfalls:** Over-applying delegation on simple data-transfer objects (DTOs) can create tedious one-line wrapper methods that just forward getters.",
            theyMightAskNext: [
              {
                "question": "What does Tell, Don't Ask mean?",
                "answer": "Instead of pulling internal data out of an object to make decisions on its behalf, tell the object what operation to perform and let it manage its own internal state."
              },
              {
                "question": "Why are Java Streams and Builders NOT Law of Demeter violations?",
                "answer": "Law of Demeter forbids reaching into the internal guts of distinct domain objects (`order.getCustomer().getAddress()`). Method chaining on a Builder or Stream stays within the same abstraction."
              }
            ],
            usedInProduction: "Flagged by static analysis rules in SonarQube and PMD (`LawOfDemeter`) to eliminate brittle nested getter chains and reduce `NullPointerException` hotspots.",
            importantTakeaways: [
              "Talk only to immediate collaborators; avoid `a.getB().getC().getD()` chains across different domain entities.",
              "Use delegation (\"Tell, Don't Ask\") so internal model changes stay localized.",
              "Fluent Builders and Java Streams are safe exceptions because they return the same pipeline/builder abstraction."
            ],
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
            quickAnswer: "Your backend loads feature flags, rate-limit rules, or a metrics registry at startup — and 50 HTTP threads call `getInstance()` at the exact same millisecond after a deploy. How do you guarantee **exactly 1 instance** exists without double-loading files, splitting counters, or exposing a half-built object?",
            mentalModel: "Without `volatile` in Double-Checked Locking, Thread A can assign the `instance` reference *before* the constructor finishes populating its `Map` of config rules — so Thread B reads a non-null `ConfigRegistry` whose internal fields are still `null` (`NullPointerException` on the first spike of traffic!).",
            whatItIs: "**Shape:** `Caller ──▸ ClassName.getInstance() ──▸ [Single Shared Instance]`\n\n### 1. What It Is\nSingleton ensures **only one instance** of a class exists per JVM (or container) and gives everyone the same shared entry point.\n\n### 2. Where You Actually Use It at Work\n• **Config / Feature-Flag Registries:** Load rules once at boot instead of re-reading files/DB on every request.\n• **Metrics / Audit Counters:** Every thread increments one shared `MeterRegistry`, not 20 separate copies.\n• **Spring Boot Default Beans:** Every `@Service`, `@Repository`, and `ObjectMapper` bean in Spring is already singleton-scoped.\n\n### 3. How It Is Used (3 Thread-Safe Java Ways)\n1. **Double-Checked Locking (`volatile`):**\n   • Check `instance == null` outside the lock so normal reads stay fast.\n   • If `null`, lock, check again, and construct.\n   • `volatile` is **mandatory** — `new DclSingleton()` runs 3 steps (allocate memory, run constructor, assign reference). Without `volatile`, the JVM can reorder step 3 before step 2, letting another thread hit a half-built object.\n2. **Bill Pugh Static Holder (Best Lazy):** Put `INSTANCE` inside a `private static class SingletonHolder`. The JVM loads it only on the first call — thread-safe and lock-free.\n3. **Enum Singleton (Most Bulletproof):** `public enum EnumSingleton { INSTANCE; }` blocks reflection and deserialization from creating a second copy.\n\n### 4. Why It Is the Best Fit Here (vs Dependency Injection)\n• Use manual static Singleton only for tiny pure JDK utilities with zero external dependencies.\n• In Spring/production backends, use **singleton-scoped `@Service` beans** injected via constructor — you get 1 shared instance *plus* easy mocking in tests.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Prevents duplicate expensive setup and unifies shared registries/caches.\n• **Watch-Out:** Static `getInstance()` hides dependencies like a global variable and makes unit testing hard.\n• **Say it in 1 line:** *\"I know DCL needs `volatile` to stop half-constructed reads, and Enum/Holder are safer — in real Spring apps I let DI manage singleton beans.\"*",
            whyItExists: "At work, creating duplicate `ConfigRegistry`, `MetricsCollector`, or `ThreadPoolExecutor` objects wastes sockets/RAM and splits counters across disconnected objects — while unsynchronized lazy setup causes race conditions under startup traffic bursts. (And in Spring Boot, you normally let `@Service` singleton beans handle this cleanly via DI instead of manual static globals.)",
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
              "code": "// Approach 1: Double-Checked Locking ('volatile' prevents half-constructed object reads!)\npublic class DclSingleton {\n    private static volatile DclSingleton instance;\n    private DclSingleton() {}\n\n    public static DclSingleton getInstance() {\n        if (instance == null) {\n            synchronized (DclSingleton.class) {\n                if (instance == null) instance = new DclSingleton();\n            }\n        }\n        return instance;\n    }\n}\n\n// Approach 2: Bill Pugh Static Holder (Lazy + Thread-Safe + Zero Locks)\npublic class BillPughSingleton {\n    private BillPughSingleton() {}\n    private static class SingletonHolder {\n        private static final BillPughSingleton INSTANCE = new BillPughSingleton();\n    }\n    public static BillPughSingleton getInstance() { return SingletonHolder.INSTANCE; }\n}\n\n// Approach 3: Enum Singleton (Best protection against Reflection & Serialization)\npublic enum EnumSingleton {\n    INSTANCE;\n    public void doWork() { System.out.println(\"Running shared singleton task\"); }\n}",
              "explanation": "Double-Checked Locking relies on volatile to prevent half-built object visibility, while Bill Pugh and Enum let the JVM guarantee thread safety natively."
            },
            tradeoffs: "• **Advantages:** Controls shared resource usage and avoids duplicate heavyweight initialization.\n• **Pitfalls:** Manual static Singletons act like hidden global state and are hard to mock in unit tests—in Spring applications, prefer regular `@Service` beans (singleton-scoped by default) injected via constructors.",
            theyMightAskNext: [
              {
                "question": "How can reflection break a private constructor Singleton?",
                "answer": "Reflection can call `constructor.setAccessible(true)` and invoke the private constructor a second time. You can defend by throwing an exception inside the constructor if `instance != null`, or by using an `enum` (the JVM forbids reflective enum instantiation)."
              },
              {
                "question": "Why is a Spring `@Service` bean better than static `Singleton.getInstance()`?",
                "answer": "Calling a static `getInstance()` method hardcodes callers to one concrete class, making unit tests painful. A Spring `@Service` gives you one shared instance per application context while still letting tests pass mocks into the constructor."
              }
            ],
            usedInProduction: "Enum singletons power shared lookup registries and hardware/driver facades, while Spring's singleton-scoped `@Service` and `@Component` beans power nearly all backend services.",
            importantTakeaways: [
              "In Double-Checked Locking, `volatile` prevents instruction reordering from leaking a half-constructed object.",
              "Prefer **Bill Pugh Static Holder** for lock-free lazy loading or **Enum** for reflection and serialization safety.",
              "In modern frameworks like Spring, let the IoC container manage singletons rather than writing static `getInstance()` globals."
            ],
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
            quickAnswer: "The Factory Method Pattern moves object creation behind a dedicated factory method or creator interface instead of scattering `new` calls everywhere. Callers only interact with the returned interface, keeping business logic completely independent of concrete classes.",
            mentalModel: "Instead of hardcoding Twilio inside every OTP endpoint, `AlertService` asks `NotificationFactory.createNotification(\"SMS\")` and calls `.send()` — swapping Twilio for AWS SNS happens inside that single factory.",
            whatItIs: "**Shape:** `Caller ──▸ Factory.create(type) ──▸ Interface (Email | SMS | Push)`\n\n### 1. What It Is\nFactory Method hides `new ConcreteClass(...)` behind one creation method that returns an **interface** (`Notification`).\n\n### 2. Why You Need It (The Pain Without It)\nWithout it, 15 services copy-paste `if (\"SMS\".equals(type)) new TwilioSmsClient(key, region); else new SmtpEmailClient(...);`. Switching from Twilio to AWS SNS forces editing all 15 files — and missing one leaves production broken.\n\n### 3. How It Is Used (Step-by-Step)\n1. Define a shared contract: `Notification` with `void send(String msg)`.\n2. Implement concrete products: `EmailNotification`, `SmsNotification`.\n3. Centralize selection inside `NotificationFactory.createNotification(channel)`.\n4. `AlertService` asks the factory for `Notification` and calls `.send(...)` — it never imports `Twilio` or `Smtp`.\n\n### 4. Why It Is the Best Fit Here (vs Abstract Factory & Builder)\n• **Factory Method:** Picks **1 object type** among several implementations (`Email` vs `SMS`).\n• **Abstract Factory:** Creates a **matching family** of objects together (`MacButton + MacCheckbox`).\n• **Builder:** Assembles **1 complex object** with many optional fields (`HttpRequest.newBuilder()`).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Provider swaps touch 1 factory file; business code depends only on interfaces (easy to mock).\n• **Watch-Out:** Skip it if a type never varies — `new User()` is simpler than wrapping everything in a factory.\n• **Say it in 1 line:** *\"Factory Method keeps `new` decisions in one place so business logic stays decoupled from concrete vendor classes.\"*",
            whyItExists: "Scattering `new ConcreteClient(apiKey, region)` across dozens of controllers tightly couples business logic to specific third-party libraries and makes provider migrations risky.",
            codeDemo: {
              language: "java",
              code: "// Product Interface\npublic interface Notification {\n    void send(String message);\n}\n\npublic class EmailNotification implements Notification {\n    public void send(String msg) { /* Send via SMTP */ }\n}\npublic class SmsNotification implements Notification {\n    public void send(String msg) { /* Send via Twilio */ }\n}\n\n// Factory Method Pattern\npublic class NotificationFactory {\n    public Notification createNotification(String channel) {\n        if (channel == null || channel.isEmpty()) return null;\n        return switch (channel.toUpperCase()) {\n            case \"EMAIL\" -> new EmailNotification();\n            case \"SMS\" -> new SmsNotification();\n            default -> throw new IllegalArgumentException(\"Unknown channel: \" + channel);\n        };\n    }\n}",
              explanation: "NotificationFactory centralizes which concrete Notification class is built so callers only depend on the Notification interface."
            },
            tradeoffs: "• **Advantages:** Centralizes constructor wiring, simplifies swapping implementations, and keeps business services clean.\n• **Pitfalls:** Adds extra interfaces and factory classes that are unnecessary for simple objects whose types never vary.",
            theyMightAskNext: [
              {
                "question": "How does Factory Method differ from Abstract Factory?",
                "answer": "Factory Method builds **one** product type through a single creation method. Abstract Factory builds **families** of matching products together (such as `MacButton` + `MacCheckbox` vs. `WinButton` + `WinCheckbox`)."
              },
              {
                "question": "What is Static Factory Method vs GoF Factory Method?",
                "answer": "Effective Java Static Factory Methods (`List.of()`, `Optional.of()`, `Integer.valueOf()`) are named static constructors that can return cached or subtyped objects directly, whereas the GoF Factory Method pattern delegates creation across extensible creator classes or subclasses."
              }
            ],
            usedInProduction: "Used across Java standard libraries and frameworks (`LoggerFactory.getLogger()`, `List.of()`, `Calendar.getInstance()`) as well as payment and notification provider routers.",
            importantTakeaways: [
              "Centralize `new` decisions in one factory so business code depends only on interfaces.",
              "Swapping a provider (such as Twilio to SNS) only touches the factory and new implementation class.",
              "Use **Factory Method** for one product type and **Abstract Factory** for families of related products."
            ],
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
            quickAnswer: "The Builder Pattern constructs objects with many optional fields step-by-step using readable chained methods, then validates and locks them into an immutable instance inside `build()`. It eliminates confusing multi-argument constructors and half-configured objects.",
            mentalModel: "Building `UserProfile` with `.username(\"alice\").email(\"a@b.com\").age(25).build()` names every field explicitly and runs validation once before returning an immutable object.",
            whatItIs: "**Shape:** `new Builder().fieldA(x).fieldB(y).build() ──▸ Immutable Valid Object`\n\n### 1. What It Is\nBuilder constructs objects with many optional parameters step-by-step using named methods, then validates and locks everything inside `build()`.\n\n### 2. Why You Need It (The Pain Without It)\n`new UserProfile(\"alice\", \"a@b.com\", null, true, false, 25, null)` is unreadable — swapping two `String` or `boolean` arguments compiles fine and ships silent bugs. Using setters instead lets callers accidentally pass half-filled invalid objects.\n\n### 3. How It Is Used (Step-by-Step)\n1. Mark all `UserProfile` fields `private final` and make its constructor `private`.\n2. Chain readable named setters on a static `Builder` (`.username(\"alice\").email(\"a@b.com\").age(25)`).\n3. Validate single- and cross-field rules **once** inside `build()` (`username` not blank, `age >= 18`) before calling `new UserProfile(this)`.\n\n### 4. Why It Is the Best Fit Here (vs Telescoping Constructor & Record)\n• **Record / simple constructor:** Best for **2–3 required fields**.\n• **Builder:** Best for **4+ fields**, optional combos, or strict cross-field validation + immutability.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Self-documenting call sites, zero argument-swap bugs, guaranteed thread-safe immutable objects.\n• **Watch-Out:** Extra boilerplate (use Lombok `@Builder` or Java Records where sufficient).\n• **Say it in 1 line:** *\"Builder trades a little boilerplate for readable creation, one validation gate in `build()`, and fully immutable objects.\"*",
            whyItExists: "Constructors with six or more parameters—especially matching types like strings and booleans—cause subtle argument-swap bugs, while setter-based POJOs leave objects temporarily in invalid half-built states.",
            codeDemo: {
              language: "java",
              code: "public class UserProfile {\n    private final String username; // Immutable\n    private final String email;\n    private final int age;\n\n    private UserProfile(Builder builder) {\n        this.username = builder.username;\n        this.email = builder.email;\n        this.age = builder.age;\n    }\n\n    public static class Builder {\n        private String username;\n        private String email;\n        private int age;\n\n        public Builder username(String username) { this.username = username; return this; }\n        public Builder email(String email) { this.email = email; return this; }\n        public Builder age(int age) { this.age = age; return this; }\n\n        public UserProfile build() {\n            // Centralized Validation before object instantiation\n            if (username == null || username.isBlank()) throw new IllegalStateException(\"Username required\");\n            if (age < 18) throw new IllegalStateException(\"User must be 18+\");\n            return new UserProfile(this);\n        }\n    }\n}",
              explanation: "The Builder collects named fields step-by-step, validates invariants once in build(), and returns an immutable UserProfile."
            },
            tradeoffs: "• **Advantages:** Self-documenting call sites, centralized validation, and guaranteed thread-safe immutability.\n• **Pitfalls:** Doubles the lines of boilerplate code—use Lombok `@Builder` (with custom `build()` validation when needed) or Java Records for small 2–3 field objects.",
            theyMightAskNext: [
              {
                "question": "Can a Builder return different concrete subclasses based on configuration?",
                "answer": "Yes—`build()` can inspect the configured parameters and return different implementations of a shared interface."
              },
              {
                "question": "How can Step Builder Pattern enforce mandatory fields at compile time?",
                "answer": "By returning sequential step interfaces (`UsernameStep` -> `EmailStep` -> `BuildStep`) from each method, callers literally cannot invoke `.build()` in code until every required field has been provided."
              }
            ],
            usedInProduction: "Standard across Java and Spring APIs including `HttpRequest.newBuilder()`, `RestClient.builder()`, `StringBuilder`, and Protocol Buffers generated objects.",
            importantTakeaways: [
              "Use Builder when a class has 4+ parameters, optional fields, or needs immutability with validation.",
              "Keep the target class's constructor `private` and fields `private final` so state cannot mutate after `build()`.",
              "Centralize multi-field validation inside `build()` so invalid objects can never exist."
            ],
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
            quickAnswer: "Prototype clones a pre-configured golden template (`VmTemplate`) instead of repeating expensive setup from scratch. Always use a **deep copy constructor** so nested mutable lists like `List<FirewallRule>` never leak changes across cloned VMs.",
            mentalModel: "**Shallow copy** shares the same `List<FirewallRule>` pointer — opening port `22` on a staging VM accidentally opens port `22` on every production VM too. **Deep copy** clones every rule object so each VM owns an isolated list.",
            whatItIs: "**Shape:** `Golden VmTemplate (cached in VmAutoscaler) ──deep copy──▸ Isolated New VmTemplate`\n\n### 1. What It Is\nPrototype creates new objects by **copying a pre-built golden template** instead of repeating expensive setup (loading OS images, TLS certs, base policies) every time.\n\n### 2. Why You Need It (The Pain Without It)\nAn autoscaler launches 500 identical VMs during a traffic spike. Re-loading base images and configs from scratch stalls scale-out. Worse, a naive **shallow copy** shares the same `List<FirewallRule>` reference — when Team B calls `stagingVm.allowPort(22, \"0.0.0.0/0\")`, it silently opens SSH on **all 499 production VMs**!\n\n### 3. How It Is Used (Step-by-Step)\n1. `VmAutoscaler` caches one hardened golden `VmTemplate` at startup.\n2. When scaling out, `launchFrom(\"web-prod\")` calls the **Deep Copy Constructor** `new VmTemplate(source)` (avoiding Java's error-prone `Object.clone()`).\n3. The constructor loops through `source.firewallRules` and copies `new FirewallRule(rule)` into a **brand-new `ArrayList`** so every VM mutates only its own rules.\n\n### 4. Why It Is the Best Fit Here (vs `new` & Factory)\n• **Factory:** Decouples *which subclass* to construct from scratch.\n• **Prototype:** Clones an *already-configured, expensive template* quickly without re-running heavy initialization.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Fast VM cloning + zero cross-instance security mutation bugs.\n• **Watch-Out:** Circular graphs (`A → B → A`) need an `IdentityHashMap` to avoid `StackOverflowError`.\n• **Say it in 1 line:** *\"Prototype clones a hardened golden VM template fast — and deep-copying `List<FirewallRule>` prevents one staging edit from mutating production VMs.\"*",
            whyItExists: "Re-initializing expensive golden templates from scratch slows autoscaling, while shallow cloning mutable fields like firewall rules leaks dangerous mutations across instances.",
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
              code: "public class FirewallRule {\n    private int port;\n    private String cidr;\n    public FirewallRule(int port, String cidr) { this.port = port; this.cidr = cidr; }\n    public FirewallRule(FirewallRule other) { this(other.port, other.cidr); } // Copy ctor\n}\n\npublic class VmTemplate {\n    private final String osImage;\n    private final List<FirewallRule> firewallRules; // Mutable nested list!\n\n    public VmTemplate(String osImage, List<FirewallRule> rules) {\n        this.osImage = osImage;\n        this.firewallRules = rules;\n    }\n\n    // Deep Copy Constructor (preferred over Object.clone())\n    public VmTemplate(VmTemplate source) {\n        this.osImage = source.osImage;\n        this.firewallRules = new ArrayList<>();\n        for (FirewallRule r : source.firewallRules) {\n            this.firewallRules.add(new FirewallRule(r)); // Isolate every rule!\n        }\n    }\n\n    public void allowPort(int port, String cidr) {\n        firewallRules.add(new FirewallRule(port, cidr));\n    }\n}",
              explanation: "The deep copy constructor allocates a new ArrayList and copies every FirewallRule so opening port 22 on a cloned staging VM never touches the golden template or sibling production VMs."
            },
            tradeoffs: "• **Advantages:** Skips expensive setup work when spawning many similar objects.\n• **Pitfalls:** Deep copying objects with circular references (`A -> B -> A`) causes a `StackOverflowError` unless you track visited instances in an `IdentityHashMap`.",
            theyMightAskNext: [
              {
                "question": "How do you achieve deep copying of complex cyclic object graphs?",
                "answer": "Track already-cloned objects in an `IdentityHashMap<Object, Object>` during recursive copy constructors so repeated references reuse the already-copied instance, or use serialization libraries like Kryo that handle object graphs."
              },
              {
                "question": "Why does Effective Java advise avoiding `Object.clone()`?",
                "answer": "`Cloneable` has no `clone()` method of its own, `super.clone()` bypasses constructors, it breaks on `final` mutable fields, and it throws a checked `CloneNotSupportedException`. Explicit copy constructors or factory methods are safer and clearer."
              }
            ],
            usedInProduction: "Used in game engines to spawn thousands of NPC units from templates, board-game AI engines simulating future move trees, and configuration snapshot cloning.",
            importantTakeaways: [
              "Shallow copy shares nested mutable references; deep copy allocates independent copies all the way down.",
              "Prefer explicit **Copy Constructors** over Java's error-prone `Object.clone()`.",
              "Guard deep copies of cyclic graphs with an `IdentityHashMap` to avoid infinite recursion."
            ],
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
            quickAnswer: "The Object Pool Pattern keeps a bounded cache of expensive, ready-to-use resources—like database connections, byte buffers, or OS threads—that callers borrow and return instead of creating and destroying them on every request.",
            mentalModel: "A JDBC pool like HikariCP keeps 10 live PostgreSQL sockets warm inside a bounded queue — request threads borrow one in microseconds, run SQL, and return it in `finally` instead of paying 30 ms for a fresh TCP/TLS handshake.",
            whatItIs: "**Shape:** `Worker ──acquire()──▸ [Bounded Pool of Live Resources] ──release()──▸ Reusable`\n\n### 1. What It Is\nObject Pool keeps a **bounded set of expensive live resources** (DB sockets, threads, direct byte buffers) ready to borrow and return.\n\n### 2. Why You Need It (The Pain Without It)\nOpening a TCP + TLS PostgreSQL connection takes **20–50 ms**. At 1,000 req/s, creating a fresh connection per request burns CPU, exhausts OS sockets, and crashes the DB with too many sessions.\n\n### 3. How It Is Used (Step-by-Step)\n1. Pre-warm `N` connections at startup inside a bounded queue (`ArrayBlockingQueue` or HikariCP `ConcurrentBag`).\n2. Caller borrows a warm connection via `acquire()` in microseconds; if all slots are busy, extra callers wait cleanly.\n3. Caller **always** calls `release()` in `finally` (or `try-with-resources`) to return it for reuse.\n\n### 4. Why It Is the Best Fit Here (vs Flyweight & Singleton)\n• **Singleton:** 1 instance shared by everyone.\n• **Flyweight:** Read-only *immutable* objects shared simultaneously.\n• **Object Pool:** *Mutable* handles lent to **1 caller at a time** (with a hard capacity cap).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Cuts DB setup latency from ~30 ms to microseconds and protects databases from connection storms.\n• **Watch-Out:** Forgetting `release()` leaks slots until the app freezes — always enable leak detection & acquire timeouts.\n• **Say it in 1 line:** *\"Object Pool turns slow connection creation into microsecond reuse while enforcing backpressure on downstream systems like PostgreSQL.\"*",
            whyItExists: "Repeatedly opening and closing heavyweight resources like database connections or OS threads wastes tens of milliseconds per call and quickly exhausts OS sockets and memory.",
            codeDemo: {
              language: "java",
              code: "// Conceptual Generic Object Pool using BlockingQueue\npublic class GenericObjectPool<T> {\n    private final BlockingQueue<T> pool;\n    private final Supplier<T> creator;\n\n    public GenericObjectPool(int size, Supplier<T> creator) {\n        this.pool = new ArrayBlockingQueue<>(size);\n        this.creator = creator;\n        for (int i = 0; i < size; i++) pool.offer(creator.get());\n    }\n\n    public T acquire() throws InterruptedException {\n        return pool.take(); // Blocks if pool is empty\n    }\n\n    public void release(T object) {\n        if (object != null) pool.offer(object); // Returns to pool\n    }\n}",
              explanation: "A bounded BlockingQueue hands out pre-warmed resources in microseconds and blocks safely when all slots are checked out."
            },
            tradeoffs: "• **Advantages:** Cuts connection latency from tens of milliseconds to microseconds and puts a hard cap on resource usage.\n• **Pitfalls:** If code forgets to return a resource (missing `finally` or `try-with-resources`), the pool gradually leaks until every thread hangs waiting—always enable leak detection and acquire timeouts.",
            theyMightAskNext: [
              {
                "question": "How does HikariCP achieve faster connection pooling than Apache DBCP?",
                "answer": "HikariCP uses `ConcurrentBag` (checking thread-local cached connections first to avoid global lock contention), `FastList` without bounds-check overhead, and minimal bytecode synchronization."
              },
              {
                "question": "What metrics should you monitor on an Object Pool like HikariCP?",
                "answer": "Watch **active connections**, **pending waiting threads** (a spike means pool exhaustion or slow SQL), **connection acquire p99 latency**, and **leak detection warnings**."
              }
            ],
            usedInProduction: "Powers HikariCP (Spring Boot's default JDBC connection pool), Netty's pooled `ByteBuf` allocator, and Java's `ThreadPoolExecutor`.",
            importantTakeaways: [
              "Always pair `acquire()` with `release()` inside `finally` (or `try-with-resources`) so exceptions never leak slots.",
              "Pool sizes should be bounded to protect downstream databases from connection storms.",
              "**Object Pool** lends mutable resources to *one caller at a time*; **Flyweight** shares immutable data across *many callers simultaneously*."
            ],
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
            quickAnswer: "Use Factory Method when you need to create **one** product type cleanly. Use Abstract Factory when you need an entire **family of matching products** that must belong together—like Mac vs. Windows UI widgets or AWS vs. GCP cloud clients.",
            mentalModel: "Injecting one `GUIFactory` (`MacFactory` or `WindowsFactory`) at app boot ensures every created `Button` and `Checkbox` belongs to the exact same OS family — never mixing a Mac button with a Windows checkbox.",
            whatItIs: "**Shape:** `App ──▸ CloudFactory / GUIFactory ──▸ [Matching Family: A1 + A2 | B1 + B2]`\n\n### 1. What It Is\nAbstract Factory groups multiple factory methods into one interface so you always create a **matching family of related objects** together.\n\n### 2. Why You Need It (The Pain Without It)\nIf `createStorage()` and `createQueue()` live in separate factories, a misconfiguration can mix **AWS S3** with **GCP Pub/Sub** — or render a `MacButton` beside a `WinCheckbox`. Bugs appear only at runtime.\n\n### 3. How It Is Used (Step-by-Step)\n1. Declare one family interface: `GUIFactory { createButton(); createCheckbox(); }` (or `CloudFactory { storage(); queue(); }`).\n2. Build one concrete factory per family: `MacFactory` / `WindowsFactory` (or `AwsFactory` / `GcpFactory`).\n3. Inject the chosen factory **once at startup** — app code builds every widget/client from that single factory.\n\n### 4. Why It Is the Best Fit Here (vs Factory Method)\n• **Factory Method:** Creates **1 product** (`Notification`).\n• **Abstract Factory:** Enforces compatibility across a **whole suite of products** (`Button + Checkbox`, `S3 + SQS + DynamoDB`).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Cross-family mismatches become impossible; switching AWS → GCP is a 1-line config change.\n• **Watch-Out:** Adding a new *family* (`LinuxFactory`) is easy, but adding a new *product* (`createSlider()`) changes every factory class.\n• **Say it in 1 line:** *\"Abstract Factory guarantees related components always belong to the same compatible family, swapping entire suites cleanly at startup.\"*",
            whyItExists: "When related components must come from the same provider or theme—such as AWS S3 + SQS versus GCP Cloud Storage + Pub/Sub—mixing parts across families causes silent runtime failures.",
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
              code: "// Abstract Products\npublic interface Button { void render(); }\npublic interface Checkbox { void render(); }\n\n// Abstract Factory for Product Family\npublic interface GUIFactory {\n    Button createButton();\n    Checkbox createCheckbox();\n}\n\n// Concrete Factory 1: Mac\npublic class MacFactory implements GUIFactory {\n    public Button createButton() { return new MacButton(); }\n    public Checkbox createCheckbox() { return new MacCheckbox(); }\n}\n\n// Concrete Factory 2: Windows\npublic class WindowsFactory implements GUIFactory {\n    public Button createButton() { return new WinButton(); }\n    public Checkbox createCheckbox() { return new WinCheckbox(); }\n}",
              explanation: "Each GUIFactory implementation produces a matching family of UI widgets so callers can never mix Mac and Windows components."
            },
            tradeoffs: "• **Advantages:** Enforces strict family consistency and makes swapping an entire infrastructure suite (like AWS to GCP) a single startup change.\n• **Pitfalls:** Adding a *new product type* (such as `createSlider()`) requires editing the `GUIFactory` interface and every concrete factory class.",
            theyMightAskNext: [
              {
                "question": "How does Spring use Abstract Factory?",
                "answer": "`BeanFactory` and `ApplicationContext` act like an Abstract Factory, creating and wiring families of collaborating beans based on active profiles (such as `dev` vs. `prod`)."
              },
              {
                "question": "How do Factory Method, Abstract Factory, and Builder often combine cleanly?",
                "answer": "Use **Abstract Factory** to pick an environment suite (AWS vs. GCP), **Factory Method** for individual dynamic event types, and **Builder** to assemble complex immutable request payloads."
              }
            ],
            usedInProduction: "Powers cross-platform UI toolkits (Swing Look-and-Feel, Qt) and multi-cloud abstraction layers (pairing S3 + SQS + DynamoDB vs. GCS + Pub/Sub + Firestore).",
            importantTakeaways: [
              "**Factory Method** creates one product; **Abstract Factory** creates a coordinated family of products.",
              "Adding a new *family* (like `LinuxFactory`) is easy; adding a new *product* (like `Slider`) requires updating every factory.",
              "Ideal for multi-cloud providers, database dialect suites, and themed UI kits."
            ],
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
            quickAnswer: "The Adapter Pattern wraps an incompatible third-party or legacy class so it matches the interface your application already expects. Instead of rewriting callers whenever you adopt a new SDK, you write one thin translation layer between them.",
            mentalModel: "`CheckoutService` calls your own `PaymentGateway.charge(customerId, dollars)` while `StripePaymentAdapter` quietly converts dollars → cents and calls `StripeApi.makePayment(token, cents)` — letting you switch Stripe to Razorpay without editing checkout.",
            whatItIs: "**Shape:** `CheckoutService ──▸ PaymentGateway (yours) ──▸ StripeAdapter ──▸ StripeApi (vendor)`\n\n### 1. What It Is\nAdapter is a thin **translator** that wraps an incompatible third-party or legacy class so it matches the interface your code already expects.\n\n### 2. Why You Need It (The Pain Without It)\nYour code expects `charge(customerId, BigDecimal dollars)`. Stripe's SDK takes `makePayment(token, long cents)`. Calling Stripe directly leaks vendor method names and cent rounding across 20 services — making a Stripe → Razorpay switch painful and risky.\n\n### 3. How It Is Used (Step-by-Step)\n1. Keep your clean domain interface `PaymentGateway`.\n2. Write `StripePaymentAdapter implements PaymentGateway` holding a `private final StripeApi stripeApi` field (**Object Adapter** — composition, never inheritance).\n3. Inside `charge()`, convert dollars → cents and call `stripeApi.makePayment(...)`. Wrap vendor exceptions into your domain exception.\n\n### 4. Why It Is the Best Fit Here (vs Facade, Decorator & Proxy)\n• **Adapter:** Fixes a **1-to-1 interface mismatch** (*different interface*).\n• **Facade:** Simplifies **many subsystem classes** into 1 clean call.\n• **Decorator:** Keeps the *same interface* and adds new features.\n• **Proxy:** Keeps the *same interface* and controls access (lazy/auth/cache).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Vendor SDK quirks stay trapped in 1 tiny class; switching providers adds 1 new adapter with zero domain edits.\n• **Watch-Out:** Don't wrap clean internal classes that already match your interface.\n• **Say it in 1 line:** *\"Adapter is a translator between our domain interface and a third-party SDK so vendor breaking changes never ripple through core logic.\"*",
            whyItExists: "Calling quirky external SDKs directly spreads vendor-specific types, units, and error formats across your domain logic, turning any future vendor switch into a risky codebase-wide rewrite.",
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
              code: "// 1. Target interface expected by our application domain\npublic interface PaymentGateway {\n    void charge(String customerId, BigDecimal amount);\n}\n\n// 2. Incompatible 3rd-party vendor SDK class\npublic class StripeApi {\n    public void makePayment(String stripeToken, long amountInCents) { /* Stripe logic */ }\n}\n\n// 3. Adapter bridging the two\npublic class StripePaymentAdapter implements PaymentGateway {\n    private final StripeApi stripeApi;\n    public StripePaymentAdapter(StripeApi stripeApi) { this.stripeApi = stripeApi; }\n\n    @Override\n    public void charge(String customerId, BigDecimal amount) {\n        long cents = amount.multiply(BigDecimal.valueOf(100)).longValue();\n        stripeApi.makePayment(customerId, cents); // Translates dollars -> cents and method call\n    }\n}",
              explanation: "StripePaymentAdapter implements the application's PaymentGateway interface and translates dollar amounts into cents for StripeApi."
            },
            tradeoffs: "• **Advantages:** Shields core business code from external vendor breaking changes and keeps legacy libraries usable.\n• **Pitfalls:** Adds an extra wrapper layer—do not wrap stable internal APIs or standard JDK classes that already fit cleanly.",
            theyMightAskNext: [
              {
                "question": "How does Adapter differ from Facade?",
                "answer": "Adapter translates one incompatible interface into an expected interface (1-to-1 compatibility). Facade builds a brand-new simplified entry point over an entire multi-class subsystem."
              },
              {
                "question": "When would you use Class Adapter (inheritance) vs Object Adapter (composition)?",
                "answer": "Always favor **Object Adapter** (composition). Java does not support multiple class inheritance, and composition lets you adapt any subclass of the third-party class without exposing vendor methods."
              }
            ],
            usedInProduction: "Used in payment gateway integrations (Stripe, Razorpay, Adyen behind one interface), legacy SOAP-to-REST wrappers, and JDK bridges like `Arrays.asList()` and `InputStreamReader`.",
            importantTakeaways: [
              "Adapter converts an incompatible interface into the interface your domain already expects.",
              "Prefer **Object Adapter** (composition) over inheritance so vendor methods stay hidden.",
              "Keeps third-party SDK quirks from leaking into business services."
            ],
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
            quickAnswer: "Decorator wraps a base object like `S3DataWriter` inside stackable layers (`new EncryptedWriter(new CompressedWriter(s3))`) that all share the same `DataWriter` interface — letting you combine compression and encryption at runtime without a subclass explosion.",
            mentalModel: "Think of a backup upload pipeline: raw PII bytes pass through `EncryptedWriter` (AES-256), then `CompressedWriter` (GZIP), then `S3DataWriter` (upload) — every layer implements `DataWriter`, so you toggle layers per bucket with zero new combo classes.",
            whatItIs: "**Shape:** `EncryptedWriter( CompressedWriter( S3DataWriter ) )` — every layer shares the **same** `DataWriter` interface\n\n### 1. What It Is\nDecorator wraps an object inside stackable layers sharing the **same interface**, adding compression, encryption, or logging dynamically at runtime.\n\n### 2. Why You Need It (The Pain Without It)\nUploading backups to S3 needs optional features per bucket: **Encryption** (PII), **GZIP Compression** (big logs), **Checksum**, **Retry**, **Audit Log**. Modeling every combo via inheritance creates up to **2⁵ = 32 rigid classes** (`EncryptedCompressedLoggedS3Writer`, …). Decorator needs just **5 small classes** stacked in any order.\n\n### 3. How It Is Used (Step-by-Step)\n1. Both `S3DataWriter` and `DataWriterDecorator` implement `DataWriter.write(key, bytes)`.\n2. `DataWriterDecorator` holds a `protected final DataWriter wrapped` field (*is-a* `DataWriter` AND *has-a* `DataWriter`).\n3. `CompressedWriter` GZIP-compresses the bytes and calls `wrapped.write(key, compressed)`.\n4. `EncryptedWriter` AES-encrypts the bytes and calls `wrapped.write(key, cipher)`. Toggle layers per bucket via `new EncryptedWriter(new CompressedWriter(s3))`.\n\n### 4. Why It Is the Best Fit Here (vs Proxy & Subclassing)\n• **Subclassing:** Fixed at compile time, explodes into `2^N` classes.\n• **Proxy:** Usually 1-to-1 gatekeeper managing *access/lifecycle* (auth, lazy load).\n• **Decorator:** **Stackable runtime layers** transforming or enhancing behavior on the object passed in.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Cuts `2^N` subclasses to `N` composable wrappers; exact pattern used by `java.io` (`BufferedReader(InputStreamReader(...))`).\n• **Watch-Out:** Deep nesting complicates stack traces and breaks `instanceof S3DataWriter` checks — code strictly to `DataWriter`.\n• **Say it in 1 line:** *\"Decorator lets our S3 writer stack compression and encryption dynamically per bucket with N classes instead of 2^N subclasses.\"*",
            whyItExists: "Using inheritance to combine optional pipeline stages like compression, encryption, and audit logging creates an exponential `2^N` subclass explosion locked at compile time.",
            codeDemo: {
              language: "java",
              code: "public interface DataWriter {\n    void write(String key, byte[] bytes);\n}\n\npublic class S3DataWriter implements DataWriter {\n    public void write(String key, byte[] bytes) { /* Upload bytes to S3 bucket */ }\n}\n\npublic abstract class DataWriterDecorator implements DataWriter {\n    protected final DataWriter wrapped;\n    protected DataWriterDecorator(DataWriter wrapped) { this.wrapped = wrapped; }\n    public void write(String key, byte[] bytes) { wrapped.write(key, bytes); }\n}\n\npublic class CompressedWriter extends DataWriterDecorator {\n    public CompressedWriter(DataWriter wrapped) { super(wrapped); }\n    @Override public void write(String key, byte[] bytes) {\n        super.write(key, gzip(bytes)); // Compress then forward\n    }\n    private byte[] gzip(byte[] b) { return b; /* GZIP impl */ }\n}\n\npublic class EncryptedWriter extends DataWriterDecorator {\n    public EncryptedWriter(DataWriter wrapped) { super(wrapped); }\n    @Override public void write(String key, byte[] bytes) {\n        super.write(key, aesEncrypt(bytes)); // Encrypt then forward\n    }\n    private byte[] aesEncrypt(byte[] b) { return b; /* AES-256 impl */ }\n}\n\n// Compose per bucket at runtime — zero combo subclasses!\nDataWriter piiWriter = new EncryptedWriter(new CompressedWriter(new S3DataWriter()));\npiiWriter.write(\"audit/2027-01.log\", rawBytes);",
              explanation: "DataWriterDecorator implements DataWriter while wrapping another DataWriter, so CompressedWriter and EncryptedWriter compose freely around S3DataWriter at runtime."
            },
            tradeoffs: "• **Advantages:** Mix and match behaviors at runtime with linear class count instead of exponential subclasses.\n• **Pitfalls:** Nesting many wrappers makes debugging stack traces noisy and breaks `instanceof` or object-identity checks against the inner concrete class.",
            theyMightAskNext: [
              {
                "question": "Where is the Decorator Pattern used in Java standard library?",
                "answer": "In `java.io` streams: `new BufferedReader(new InputStreamReader(new FileInputStream(\"data.txt\")))` wraps buffering and character decoding around a raw file byte stream."
              },
              {
                "question": "Why does wrapping decorators hurt object equality (`equals()`) or `instanceof` checks?",
                "answer": "An outer `EncryptedWriter` wrapper is not an `instanceof S3DataWriter`, and `equals()` fails if callers compare wrapper identity to the unwrapped writer—keep callers coding strictly against `DataWriter`."
              }
            ],
            usedInProduction: "Used in `java.io` stream wrappers, Servlet `HttpServletRequestWrapper` filters, Spring WebClient filters, and gRPC client interceptors.",
            importantTakeaways: [
              "A Decorator both **implements** the target interface and **wraps** an instance of that same interface.",
              "Replaces `2^N` combinatorial subclasses with `N` composable wrapper classes.",
              "Ideal for layering logging, caching, compression, or pricing modifiers dynamically."
            ],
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
            quickAnswer: "Both Proxy and Decorator wrap an object behind the same interface, but their goals are different. A Decorator adds extra behavior onto an object you pass in, while a Proxy acts as a gatekeeper that controls access (such as lazy loading, caching, or auth checks).",
            mentalModel: "A media gallery creates lightweight `ProxyImage(\"4k_photo.png\")` placeholders on initial load — disk I/O only fires when a user actually scrolls that photo into view.",
            whatItIs: "**Shape:** `Caller ──▸ Proxy (same interface: gatekeeper) ──▸ RealObject (created/guarded)`\n\n### 1. What It Is\nProxy stands in front of a real object using the **exact same interface** to **control access** — lazy loading, auth checks, caching, transactions, or remote RPC.\n\n### 2. Why You Need It (The Pain Without It)\nPutting permission checks, Redis caching, DB transaction begin/commit, or lazy disk reads directly inside domain classes clutters business logic and duplicates boilerplate across every method.\n\n### 3. How It Is Used (Step-by-Step)\n1. `ProxyImage` implements `Image` just like `RealImage`.\n2. At startup, `new ProxyImage(\"4k.png\")` stores only the path string — **zero disk read**.\n3. On first `display()`, `ProxyImage` lazily creates `new RealImage(path)`, caches it, and forwards the call.\n4. **4 Classic Proxy Types:** Virtual (lazy load), Protection (auth/RBAC), Caching, Remote (gRPC/Feign stub).\n\n### 4. Why It Is the Best Fit Here (vs Decorator)\nTheir UML looks identical — the difference is **intent & ownership**:\n• **Decorator:** *You* pass in a live object and stack extra **features** (`new Milk(new Coffee())`).\n• **Proxy:** Often **creates/owns** the real object itself and guards **access** (Hibernate lazy entities, Spring `@Transactional`).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Clean separation of cross-cutting concerns (auth, caching, TX, RPC) from core business logic.\n• **Watch-Out (Spring Self-Invocation Bug):** Calling `this.method()` inside the same bean bypasses the Spring proxy, silently skipping `@Transactional` and `@Async`!\n• **Say it in 1 line:** *\"Proxy wraps a target behind the same interface to control access and lifecycle — like Hibernate lazy loading and Spring `@Transactional` — whereas Decorator stacks extra behaviors.\"*",
            whyItExists: "Mixing cross-cutting access rules—like permission checks, lazy initialization, caching, or transaction boundaries—directly into domain classes clutters business logic and makes code hard to maintain.",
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
              code: "// Virtual Proxy for High-Resolution Image (Lazy Loading)\npublic interface Image { void display(); }\n\npublic class RealImage implements Image {\n    private final String filename;\n    public RealImage(String filename) { this.filename = filename; loadFromDisk(); }\n    private void loadFromDisk() { System.out.println(\"Heavy disk loading...\"); }\n    public void display() { System.out.println(\"Displaying: \" + filename); }\n}\n\npublic class ProxyImage implements Image {\n    private final String filename;\n    private RealImage realImage; // Lazy loaded!\n\n    public ProxyImage(String filename) { this.filename = filename; }\n    public void display() {\n        if (realImage == null) realImage = new RealImage(filename); // Instantiated on-demand\n        realImage.display();\n    }\n}",
              explanation: "ProxyImage defers expensive disk loading in RealImage until display() is actually called for the first time."
            },
            tradeoffs: "• **Advantages:** Keeps lazy loading, security checks, and transaction handling cleanly separated from core business code.\n• **Pitfalls (Self-Invocation Trap):** In Spring AOP and CGLIB proxies, calling `this.otherMethod()` from inside the same bean bypasses the outer proxy—causing `@Transactional` or `@Async` annotations on `otherMethod()` to be silently skipped.",
            theyMightAskNext: [
              {
                "question": "How does Spring Framework use Dynamic Proxies?",
                "answer": "Spring wraps beans in dynamic proxy objects at startup so annotations like `@Transactional`, `@Async`, `@Cacheable`, and `@PreAuthorize` execute automatically before and after your method runs."
              },
              {
                "question": "How do Spring AOP JDK Dynamic Proxies vs CGLIB proxies work at runtime?",
                "answer": "If a bean implements an interface, Spring can use `java.lang.reflect.Proxy`; otherwise, CGLIB generates a dynamic subclass at runtime that overrides non-final methods to intercept calls."
              }
            ],
            usedInProduction: "Powers Hibernate lazy-loaded entities, Spring `@Transactional` and `@Cacheable` proxies, and generated gRPC/Feign network client stubs.",
            importantTakeaways: [
              "**Decorator** adds stackable features to an existing object; **Proxy** controls access and often owns the target's lifecycle.",
              "Know the four proxy roles: Virtual (lazy), Protection (auth), Caching, and Remote (RPC).",
              "In Spring, internal `this.method()` calls bypass the proxy—breaking `@Transactional` and `@Async`."
            ],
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
            quickAnswer: "Facade puts **one clean, high-level entry point** in front of a complex multi-class subsystem — like `checkoutFacade.placeOrder(cart)` orchestrating Inventory, Fraud, Payment, Order DB, and Email — so callers never wire those steps themselves.",
            mentalModel: "One call to `checkoutFacade.placeOrder(userId, sku, qty, cents)` runs Fraud Check → Reserve Stock → Charge Card (releasing stock if payment fails) → Save Order → Email Receipt in the exact right order for Web, Mobile, and Cron callers.",
            whatItIs: "**Shape:** `Controller / CLI / Batch Job ──▸ CheckoutFacade.placeOrder() ──▸ [Inventory, Fraud, Payment, OrderRepo, Email]`\n\n### 1. What It Is\nFacade provides a **single, simple method** that coordinates a complex multi-class subsystem behind the scenes — without hiding those internal classes from power users who still need direct access.\n\n### 2. Why You Need It (The Pain Without It)\nSuppose web checkout, mobile checkout, and a subscription cron job all place orders directly. Each caller has to wire **5 services in the exact right order** (`checkFraud → reserveStock → chargeCard → saveOrder → sendEmail`). One team forgets `checkFraud`; another charges the card before checking stock; renaming `reserveStock()` breaks **all 3 callers**.\n\n### 3. How It Is Used (Step-by-Step)\n1. Expose one clean entry method: `CheckoutFacade.placeOrder(OrderRequest req)`.\n2. Internally run the strict sequence: fraud check → reserve stock → charge card (**release stock automatically if payment fails!**) → persist order → send confirmation.\n3. Controllers become crisp 1-liners: `return ResponseEntity.ok(checkoutFacade.placeOrder(req));`.\n\n### 4. Why It Is the Best Fit Here (vs Adapter, Mediator & Proxy)\n• **Facade:** Simplifies **many subsystem classes** behind 1 simpler API (1-way: subsystem doesn't know Facade exists).\n• **Adapter:** Translates **1 incompatible class** to match your existing interface.\n• **Mediator:** Coordinates **2-way chat** between peers (e.g., `ChatRoom`) so peers don't reference each other.\n• **Proxy:** Keeps the **exact same interface** as 1 object to control access (auth, lazy load, cache).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Zero duplicated orchestration, guaranteed step order + rollback in **one place**, one spot for metrics/tracing/timeouts, and internal subsystem refactors don't break callers.\n• **Watch-Out:** Never dump unrelated domains into one 2,000-line `AppFacade` (God Object) — split per subdomain (`CheckoutFacade`, `RefundFacade`).\n• **Say it in 1 line:** *\"Facade hides a fragile multi-service workflow behind one clean API so every caller gets the exact right sequence, rollback, and observability — while keeping internal classes decoupled and refactor-safe.\"*",
            whyItExists: "Without a Facade, every caller repeats fragile multi-service wiring, skips subtle edge-case steps like rollback on payment failure, and breaks whenever internal services evolve.",
            codeDemo: {
              language: "java",
              code: "// Subsystem services (each owns ONE focused job — high cohesion)\nclass FraudService { boolean isSafe(String userId, long cents) { return cents < 500_000; } }\nclass InventoryService {\n    void reserve(String sku, int qty) { /* atomic stock lock */ }\n    void release(String sku, int qty) { /* compensating undo */ }\n}\nclass PaymentService { String charge(String userId, long cents) { return \"tx_\" + userId; } }\nclass OrderRepo { String save(String userId, String txId) { return \"ord_\" + txId; } }\nclass EmailService { void sendReceipt(String userId, String orderId) { /* async event */ } }\n\n// Facade: ONE simple, safe entry point for Web, Mobile & Batch callers\npublic class CheckoutFacade {\n    private final FraudService fraud = new FraudService();\n    private final InventoryService inventory = new InventoryService();\n    private final PaymentService payment = new PaymentService();\n    private final OrderRepo orders = new OrderRepo();\n    private final EmailService emails = new EmailService();\n\n    public String placeOrder(String userId, String sku, int qty, long cents) {\n        if (!fraud.isSafe(userId, cents)) throw new SecurityException(\"Flagged by fraud check\");\n        inventory.reserve(sku, qty);\n        String txId;\n        try {\n            txId = payment.charge(userId, cents);\n        } catch (RuntimeException ex) {\n            inventory.release(sku, qty); // Always undo reservation on payment failure!\n            throw ex;\n        }\n        String orderId = orders.save(userId, txId);\n        emails.sendReceipt(userId, orderId);\n        return orderId;\n    }\n}\n\n// Caller (Web / Mobile / Cron): 1 clean line, zero subsystem coupling!\nString orderId = checkoutFacade.placeOrder(\"u_42\", \"SKU-9\", 1, 2999);",
              explanation: "CheckoutFacade owns the exact 5-step sequence and automatic stock rollback on payment failure, so Web, Mobile, and Cron callers each make one safe call."
            },
            tradeoffs: "• **Advantages:** Reduces caller boilerplate, hides subsystem complexity, and shields clients from internal refactors.\n• **Pitfalls:** Avoid turning a Facade into a 2,000-line \"God Object\" that handles unrelated domains—create focused facades per subdomain (such as `OrderFacade` vs. `BillingFacade`).",
            theyMightAskNext: [
              {
                "question": "How does SLF4J act as a Facade?",
                "answer": "SLF4J (Simple Logging Facade for Java) gives your code one clean `Logger.info()` API while routing calls underneath to Logback, Log4j2, or `java.util.logging`."
              },
              {
                "question": "How does Facade differ from Mediator Pattern?",
                "answer": "Facade provides a one-way simplified entry point over a subsystem (the subsystem classes do not know the facade exists). Mediator coordinates two-way communication between peer objects (like a `ChatRoom` or `AirTrafficTower`) so peers don't reference each other directly."
              }
            ],
            usedInProduction: "Used in SLF4J logging, e-commerce `CheckoutFacade.placeOrder()` workflows (coordinating inventory, payments, tax, and persistence), and SDK convenience wrappers.",
            importantTakeaways: [
              "Facade simplifies a multi-class subsystem into one clean high-level API without blocking advanced direct access.",
              "**Adapter** fixes a 1-to-1 interface mismatch; **Facade** simplifies an entire subsystem.",
              "Keep facades cohesive per domain so they don't grow into God Objects."
            ],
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
            quickAnswer: "The Composite Pattern organizes objects into a tree structure where both individual items (leaves) and containers holding nested items (composites) implement the same interface. This lets callers run one operation uniformly without `if/instanceof` checks.",
            mentalModel: "Calling `root.getSize()` on a nested S3/folder tree sums single `FileItem` leaves and nested `DirectoryItem` folders with one recursive call — zero `if (item instanceof Directory)` branching anywhere in your caller.",
            whatItIs: "**Shape:** `Component ◄── Leaf (File) | Composite (Directory holding List<Component>)`\n\n### 1. What It Is\nComposite lets you treat a **single item** and a **nested group of items** identically through one shared interface — ideal for trees.\n\n### 2. Why You Need It (The Pain Without It)\nWithout it, every caller writes ugly `if (x instanceof File) ... else if (x instanceof Folder) { recurse }` checks across size math, printing, permissions, and search.\n\n### 3. How It Is Used (Step-by-Step)\n1. Both `FileItem` (leaf) and `DirectoryItem` (container) implement `FileSystemItem { getSize(); print(); }`.\n2. `FileItem.getSize()` returns its own byte size.\n3. `DirectoryItem` stores `List<FileSystemItem>` and recursively sums `c.getSize()` across files *and* nested folders.\n4. Call `root.getSize()` once — zero `instanceof` checks anywhere.\n\n### 4. Why It Is the Best Fit Here (vs Decorator & Flat Lists)\n• **Decorator:** Linear 1-to-1 wrapper chain adding features (`A(B(C))`).\n• **Composite:** Branching **tree** (`1-to-N` part-whole hierarchy like DOM, folders, org charts, pricing bundles).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Deletes `instanceof` branching across tree code; adding new leaf/container types takes 1 class.\n• **Watch-Out:** Keeping `add()` only on `Composite` prevents invalid calls like `file.add(...)` at compile time.\n• **Say it in 1 line:** *\"Composite models tree hierarchies so callers run the same method on a single leaf or an entire nested subtree without type checks.\"*",
            whyItExists: "Without a shared interface for leaves and containers, any code walking tree structures—such as folders, UI views, org charts, or math expressions—becomes cluttered with manual type checks and duplicate traversal logic.",
            codeDemo: {
              language: "java",
              code: "// Component\npublic interface FileSystemItem {\n    long getSize();\n    void print(String indent);\n}\n\n// Leaf\npublic class FileItem implements FileSystemItem {\n    private final String name;\n    private final long size;\n    public FileItem(String name, long size) { this.name = name; this.size = size; }\n    public long getSize() { return size; }\n    public void print(String indent) { System.out.println(indent + \"- File: \" + name); }\n}\n\n// Composite (Holds children)\npublic class DirectoryItem implements FileSystemItem {\n    private final String name;\n    private final List<FileSystemItem> children = new ArrayList<>();\n    public DirectoryItem(String name) { this.name = name; }\n    public void add(FileSystemItem item) { children.add(item); }\n\n    public long getSize() {\n        return children.stream().mapToLong(FileSystemItem::getSize).sum(); // Recursive calculation!\n    }\n    public void print(String indent) {\n        System.out.println(indent + \"+ Directory: \" + name);\n        children.forEach(c -> c.print(indent + \"  \"));\n    }\n}",
              explanation: "DirectoryItem implements FileSystemItem while containing a list of FileSystemItem children, enabling recursive size calculation without instanceof checks."
            },
            tradeoffs: "• **Advantages:** Eliminates `instanceof` conditionals and makes adding new leaf or container types effortless.\n• **Pitfalls:** A generic `List<Component>` makes it harder for the compiler to enforce rules like \"folder X can only contain files, not subfolders\"—those rules require runtime checks.",
            theyMightAskNext: [
              {
                "question": "What UI architectures rely on the Composite Pattern?",
                "answer": "Browser HTML DOM trees and UI component trees in React, Flutter, and Swing, where a `Container` or `Panel` renders nested buttons, text nodes, or sub-containers uniformly."
              },
              {
                "question": "Should `add(child)` and `remove(child)` live on `Component` interface or only `Composite`?",
                "answer": "Putting `add()` only on `DirectoryItem` (Composite) prevents nonsensical calls like `file.add(...)` at compile time, while putting it on `Component` gives complete uniformity at the cost of throwing on leaves."
              }
            ],
            usedInProduction: "Powers file system trees, UI component hierarchies, company org charts, nested pricing bundles (products inside discount packs), and compiler Abstract Syntax Trees (ASTs).",
            importantTakeaways: [
              "Use Composite whenever you have a recursive part-whole tree (files/folders, UI widgets, org charts).",
              "The Composite class both **implements** `Component` and **holds** a `List<Component>`.",
              "Eliminates `if/instanceof` type checks across client traversal code."
            ],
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
            quickAnswer: "Flyweight cuts RAM across millions of similar map pins by sharing heavy immutable data (`MapPinType`: icon SVG + category color) in `PinTypeFactory`, while each `MapPin` stores only `(lat, lng, placeId)` and a reference.",
            mentalModel: "Google Maps shows **1,000,000** restaurants, ATMs, and EV chargers at once — instead of copying a 40 KB icon SVG into every pin (**40 GB OOM**), every restaurant pin shares **one** cached `MapPinType` record.",
            whatItIs: "**Shape:** `1M Tiny MapPin(lat, lng, placeId) ──share──▸ Few Cached Immutable MapPinType(iconSvg, color)`\n\n### 1. What It Is\nFlyweight slashes RAM across hundreds of thousands of similar objects by sharing **immutable heavy state** (intrinsic) and keeping only **unique lightweight state** (extrinsic) per object.\n\n### 2. Why You Need It (The Pain Without It)\nLoading 1,000,000 map pins where each `MapPin` copies its own 40 KB SVG icon and styling metadata hits **40 GB RAM** and OOM-crashes mobile devices immediately.\n\n### 3. How It Is Used (Step-by-Step)\n1. Extract unchanging heavy fields (`category`, `colorHex`, `iconSvg`) into one immutable `MapPinType` record.\n2. Cache one `MapPinType` per category inside `PinTypeFactory` (`ConcurrentHashMap` / `computeIfAbsent`).\n3. Each `MapPin` stores only `(lat, lng, placeId)` + a shared pointer — passing coordinates into `type.renderAt(lat, lng, placeId)`.\n4. **Memory drop:** `10 categories × 40 KB` + `1M × ~32 B` ≈ **32 MB** instead of **40 GB**!\n\n### 4. Why It Is the Best Fit Here (vs Object Pool & Normal Cache)\n• **Object Pool:** Lends *mutable* objects (DB sockets) to **1 caller at a time**.\n• **Flyweight:** Shares *immutable* objects **simultaneously across millions of pins**.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Orders-of-magnitude RAM drop (same idea powers Google Maps markers, Google Docs font glyphs, and `Integer.valueOf(-128..127)`).\n• **Watch-Out:** Intrinsic `MapPinType` **must** stay immutable — changing one pin's color mutates all 500k restaurants!\n• **Say it in 1 line:** *\"Flyweight keeps 1M map pins inside ~32 MB by sharing immutable `MapPinType` icons from a factory instead of duplicating 40 KB per pin.\"*",
            whyItExists: "Duplicating heavy icons, font glyphs, or styling metadata inside millions of map pins or document characters quickly exhausts heap memory and causes `OutOfMemoryError`.",
            codeDemo: {
              language: "java",
              code: "// Shared Immutable Intrinsic State (cached once per category)\npublic record MapPinType(String category, String colorHex, byte[] iconSvg) {\n    public void renderAt(double lat, double lng, String placeId) {\n        System.out.println(\"Pin \" + category + \" [\" + placeId + \"] at (\" + lat + \",\" + lng + \")\");\n    }\n}\n\n// Flyweight Factory caching shared MapPinType instances\npublic class PinTypeFactory {\n    private static final Map<String, MapPinType> cache = new ConcurrentHashMap<>();\n    public static MapPinType getPinType(String category, String colorHex, byte[] iconSvg) {\n        return cache.computeIfAbsent(category, c -> new MapPinType(c, colorHex, iconSvg));\n    }\n}\n\n// Lightweight Extrinsic Context (1M instances, tiny RAM footprint)\npublic class MapPin {\n    private final double lat, lng;\n    private final String placeId;\n    private final MapPinType type; // Shared reference!\n\n    public MapPin(double lat, double lng, String placeId, MapPinType type) {\n        this.lat = lat; this.lng = lng; this.placeId = placeId; this.type = type;\n    }\n    public void draw() { type.renderAt(lat, lng, placeId); }\n}",
              explanation: "PinTypeFactory caches one immutable MapPinType per category while 1M MapPin objects store only (lat, lng, placeId) and a shared reference."
            },
            tradeoffs: "• **Advantages:** Cuts RAM usage by orders of magnitude when managing hundreds of thousands of similar objects.\n• **Pitfalls:** Adds extra lookup layers and slightly more CPU work to pass extrinsic state around—only use Flyweight when profiling shows massive object-count memory pressure, and keep intrinsic state strictly immutable.",
            theyMightAskNext: [
              {
                "question": "How does Java use Flyweight in core classes?",
                "answer": "`Integer.valueOf(int)` caches and reuses `Integer` instances from `-128` to `127`, and the JVM String Pool (`String.intern()`) shares identical string literals across memory."
              },
              {
                "question": "How does Flyweight compare with Object Pool?",
                "answer": "**Flyweight** shares *immutable* read-only objects concurrently across millions of callers at the same time. **Object Pool** lends *mutable* handles (like database connections) exclusively to one borrower at a time."
              }
            ],
            usedInProduction: "Used in document editors (Google Docs sharing character font glyphs), 3D game engines (forests, particles, bullets), and Java's `Integer.valueOf()` cache.",
            importantTakeaways: [
              "Separate **Intrinsic State** (shared, immutable, cached in a factory) from **Extrinsic State** (unique, passed as method args).",
              "Intrinsic objects must be immutable—mutating a shared flyweight would corrupt every reference.",
              "Only introduce Flyweight for large object counts (`100,000+`) where RAM is a real bottleneck."
            ],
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
            quickAnswer: "The Strategy Pattern puts interchangeable algorithms behind one interface so callers can swap behavior at runtime. Unlike the State Pattern—which transitions itself automatically across lifecycle stages—Strategy lets the caller explicitly pick an independent algorithm.",
            mentalModel: "**Strategy** lets the user explicitly swap `DrivingRouteStrategy`, `WalkingRouteStrategy`, or `PublicTransitRouteStrategy` inside `Navigator`. **State** lets `OrderContext` advance itself automatically (`Created → Paid → Shipped`).",
            whatItIs: "**Shape:** `Navigator ──has-a──▸ RouteStrategy (Driving | Walking | Transit)`\n\n### 1. What It Is\nStrategy wraps interchangeable algorithms behind one interface so the **caller** can pick or swap behavior at runtime without `if/else` chains.\n\n### 2. Why You Need It (The Pain Without It)\nPutting every pricing rule or routing mode inside one `if (mode.equals(\"WALK\")) ... else if (\"DRIVE\") ...` bloats `Navigator`. Every new mode forces modifying tested code and breaks the Open/Closed Principle.\n\n### 3. How It Is Used (Step-by-Step)\n1. Define `RouteStrategy { String buildRoute(String a, String b); }`.\n2. Implement independent classes: `WalkingRouteStrategy`, `DrivingRouteStrategy`.\n3. Inject the chosen strategy into `Navigator` (or pass a lambda when there's 1 method).\n4. Call `navigator.calculate(a, b)` — swapping modes takes 1 setter/arg change.\n\n### 4. Why It Is the Best Fit Here (vs State & Template Method)\n• **Strategy:** *Caller* explicitly picks an independent algorithm (algorithms don't know each other).\n• **State:** Object *auto-transitions itself* across lifecycle stages (`Created → Paid → Shipped`).\n• **Template Method:** Uses *inheritance* to swap single steps inside a fixed parent skeleton.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Adding a new algorithm touches 0 existing lines; unit-test each strategy independently.\n• **Watch-Out:** Overkill for 2 tiny fixed `if` branches — use a plain helper or lambda instead.\n• **Say it in 1 line:** *\"Strategy replaces growing `if/else` algorithm branches with swappable interface implementations — ideal for pricing, routing, and payment rules.\"*",
            whyItExists: "Embedding multiple algorithms inside one orchestrator with `if-else` blocks bloats core classes, breaks the Open/Closed Principle, and makes testing individual algorithms harder.",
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
              "code": "public interface RouteStrategy {\n    String buildRoute(String start, String end);\n}\n\npublic class WalkingRouteStrategy implements RouteStrategy {\n    public String buildRoute(String a, String b) { return \"Footpath route: \" + a + \" -> \" + b + \" (25 mins)\"; }\n}\npublic class DrivingRouteStrategy implements RouteStrategy {\n    public String buildRoute(String a, String b) { return \"Highway route: \" + a + \" -> \" + b + \" (6 mins)\"; }\n}\n\npublic class Navigator {\n    private RouteStrategy strategy;\n    public void setStrategy(RouteStrategy strategy) { this.strategy = strategy; }\n    public String calculate(String a, String b) { return strategy.buildRoute(a, b); }\n}",
              "explanation": "Navigator delegates route building to whichever RouteStrategy is currently injected, allowing runtime algorithm swaps without conditionals."
            },
            tradeoffs: "• **Advantages:** Satisfies Open/Closed Principle, isolates each algorithm for clean unit testing, and allows runtime switching.\n• **Pitfalls:** Callers must understand the available strategies well enough to select the right one—if there is only one or two static rules, a simple helper method is simpler.",
            theyMightAskNext: [
              {
                "question": "How does Strategy compare with Template Method?",
                "answer": "Strategy uses **composition** to swap an entire algorithm at runtime. Template Method uses **inheritance** so subclasses can override individual steps while the parent class keeps the overall sequence fixed."
              },
              {
                "question": "How can Java Lambdas replace boilerplate single-method Strategy classes?",
                "answer": "If a Strategy interface has one abstract method (`@FunctionalInterface`), callers can pass a lambda like `amount -> amount * 0.9` directly instead of creating separate one-method classes."
              }
            ],
            usedInProduction: "Used in Spring Security's `PasswordEncoder`, Java's `Comparator` sorting strategies, discount/pricing engines, and route navigation engines in Uber and Google Maps.",
            importantTakeaways: [
              "**Strategy** swaps algorithms chosen by the caller; **State** transitions automatically based on internal lifecycle events.",
              "Isolates each algorithm into its own class so adding a new option never modifies the context.",
              "Single-method strategies can be replaced cleanly with Java lambdas."
            ],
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
            quickAnswer: "The Observer Pattern lets one publisher (subject) notify many registered listeners automatically whenever its state changes. To prevent the classic \"Lapsed Listener\" memory leak, listeners must explicitly unregister on close, or the publisher can store them using `WeakReference` (`WeakHashMap`).",
            mentalModel: "When `StockTicker` receives a new price, it pushes `onPriceUpdate()` to every subscribed widget in `CopyOnWriteArrayList`. If a widget closes without calling `unregister()`, the ticker's strong reference keeps it pinned in heap memory forever (memory leak).",
            whatItIs: "**Shape:** `Subject (StockTicker) ──notify──▸ [Observer1, Observer2, Observer3]`\n\n### 1. What It Is\nObserver lets one **subject** automatically broadcast state changes to any number of subscribed **listeners** without knowing who they are.\n\n### 2. Why You Need It (The Pain Without It)\nWithout it, `OrderService` or `StockTicker` must hardcode `email.send()`, `sms.send()`, `analytics.track()`. Adding one new consumer forces editing the core service — and forgetting to remove closed UI listeners leaks memory forever (**Lapsed Listener Leak**).\n\n### 3. How It Is Used (Step-by-Step)\n1. Maintain listeners in a thread-safe `CopyOnWriteArrayList<StockObserver>` (prevents `ConcurrentModificationException` if a listener unsubscribes mid-loop).\n2. When state changes (`updatePrice`), loop and call `o.onPriceUpdate(...)`.\n3. **Prevent memory leaks:** Either call `unregister()` in `close()` / `@PreDestroy`, or store weak refs via `Collections.newSetFromMap(new WeakHashMap<>())`.\n\n### 4. Why It Is the Best Fit Here (vs Pub/Sub Broker & Direct Calls)\n• **Direct calls:** Tightly couple publisher to every downstream consumer.\n• **Observer:** Best for **in-process** decoupling inside 1 JVM.\n• **Kafka / Redis Pub/Sub:** Best **across microservices** with durability, retries, and independent scaling.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** New reactions subscribe with 0 publisher edits.\n• **Watch-Out:** Synchronous slow listeners stall the publisher — offload email/HTTP listeners to an async pool or queue.\n• **Say it in 1 line:** *\"Observer decouples in-process event publishers from listeners — just protect against lapsed-listener leaks, `ConcurrentModificationException`, and slow synchronous callbacks.\"*",
            whyItExists: "Without Observer, a core component like `StockTicker` or `OrderService` must hardcode direct calls to analytics, email, and mobile alerts—tightly coupling unrelated modules and risking memory leaks when listeners come and go.",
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
              code: "public interface StockObserver {\n    void onPriceUpdate(String stock, double price);\n}\n\npublic class StockTicker {\n    // Strong reference list can cause memory leaks if listeners never unsubscribe!\n    // Set<StockObserver> observers = Collections.newSetFromMap(new WeakHashMap<>());\n    private final List<StockObserver> observers = new CopyOnWriteArrayList<>();\n\n    public void register(StockObserver o) { observers.add(o); }\n    public void unregister(StockObserver o) { observers.remove(o); }\n\n    public void updatePrice(String stock, double price) {\n        for (StockObserver o : observers) {\n            o.onPriceUpdate(stock, price); // Notify all registered observers\n        }\n    }\n}",
              explanation: "StockTicker broadcasts price changes to all registered StockObserver instances using CopyOnWriteArrayList to allow safe concurrent iteration and unsubscription."
            },
            tradeoffs: "• **Advantages:** Cleanly decouples event publishers from subscribers so new reactions plug in without changing publisher code.\n• **Pitfalls:** Synchronous listener chains hide execution order and let one slow observer (like sending an email) stall the publisher—offload slow observers to async queues or thread pools.",
            theyMightAskNext: [
              {
                "question": "What is the difference between Push and Pull observer models?",
                "answer": "In the **Push** model, the subject passes event details directly in the callback (`onPriceUpdate(stock, price)`). In the **Pull** model, the subject passes only a reference to itself, and observers query only the fields they need."
              },
              {
                "question": "Why should Subject notify observers using `CopyOnWriteArrayList` or defensive copies?",
                "answer": "If an observer calls `ticker.unregister(this)` while `updatePrice()` is looping over a regular `ArrayList`, Java throws `ConcurrentModificationException`. `CopyOnWriteArrayList` iterates over a snapshot safely."
              }
            ],
            usedInProduction: "Powers Spring's `ApplicationEventPublisher`, UI event listeners (Swing, DOM `addEventListener`), and reactive streams in RxJava and Project Reactor.",
            importantTakeaways: [
              "Always prevent **Lapsed Listener** leaks via explicit `unregister()` hooks or `WeakReference` collections.",
              "Use `CopyOnWriteArrayList` (or a snapshot copy) when listeners might unregister during callbacks.",
              "Dispatch slow I/O observers asynchronously so they never block the core publisher."
            ],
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
            quickAnswer: "The State Pattern replaces huge `switch(status)` statements in state machines by turning each state into its own class. Each state class implements only the behavior and legal transitions valid for that stage.",
            mentalModel: "Calling `order.ship()` behaves differently depending on `OrderState`: in `CreatedState` it throws `\"Cannot ship unpaid order!\"`, in `PaidState` it advances to `ShippedState`.",
            whatItIs: "**Shape:** `OrderContext ──delegates──▸ OrderState (Created → Paid → Shipped)`\n\n### 1. What It Is\nState turns each lifecycle stage of a finite state machine into its own class so each state owns **only the actions and transitions valid right now**.\n\n### 2. Why You Need It (The Pain Without It)\nWithout it, `pay()`, `ship()`, and `cancel()` each repeat huge `if (status == CREATED) ... else if (status == PAID) ...` blocks. Adding `REFUNDING` forces edits across every method — miss one branch and your app ships an unpaid order!\n\n### 3. How It Is Used (Step-by-Step)\n1. Define `OrderState { pay(ctx); ship(ctx); cancel(ctx); }`.\n2. `OrderContext` holds one `currentState` field and forwards calls directly to it.\n3. `CreatedState.ship()` throws immediately; `CreatedState.pay()` moves to `ctx.setState(new PaidState())`.\n4. Reuse stateless singletons (`PaidState.INSTANCE`) when states hold no per-order fields to cut GC churn.\n\n### 4. Why It Is the Best Fit Here (vs Strategy & Boolean Flags)\n• **Boolean flags:** Allow impossible states (`isPaid=false, isShipped=true`).\n• **Strategy:** Caller swaps independent algorithms manually.\n• **State:** Object **auto-transitions itself** and enforces legal lifecycle rules.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Impossible transitions fail fast in one class; adding a state adds 1 class instead of editing every `switch`.\n• **Watch-Out:** Overkill for a simple 2-state toggle (`ON`/`OFF`) — use State for 3+ stages.\n• **Say it in 1 line:** *\"State turns scattered `switch(status)` lifecycle code into focused per-stage classes that enforce legal transitions cleanly.\"*",
            whyItExists: "Managing state transitions with nested `if-else` or `switch` statements scatters transition rules across dozens of methods, making it easy to allow illegal jumps (like shipping an unpaid order) when adding new states.",
            codeDemo: {
              language: "java",
              code: "// State Interface\npublic interface OrderState {\n    void pay(OrderContext ctx);\n    void ship(OrderContext ctx);\n    void cancel(OrderContext ctx);\n}\n\npublic class CreatedState implements OrderState {\n    public void pay(OrderContext ctx) {\n        System.out.println(\"Payment processed.\");\n        ctx.setState(new PaidState()); // Transition to next state!\n    }\n    public void ship(OrderContext ctx) { throw new IllegalStateException(\"Cannot ship unpaid order!\"); }\n    public void cancel(OrderContext ctx) { ctx.setState(new CancelledState()); }\n}\n\npublic class PaidState implements OrderState {\n    public void pay(OrderContext ctx) { throw new IllegalStateException(\"Already paid!\"); }\n    public void ship(OrderContext ctx) { ctx.setState(new ShippedState()); }\n    public void cancel(OrderContext ctx) { /* trigger refund */ ctx.setState(new RefundedState()); }\n}",
              explanation: "Each OrderState class encapsulates what actions are legal in that stage and transitions OrderContext to the next valid state."
            },
            tradeoffs: "• **Advantages:** Keeps each state's rules isolated, guarantees invalid transitions fail cleanly, and satisfies the Open/Closed Principle.\n• **Pitfalls:** Overkill for a simple two-state flag (like `OPEN` vs. `CLOSED`)—reserve State Pattern for workflows with 3+ states and distinct transition rules.",
            theyMightAskNext: [
              {
                "question": "Where should state transitions be defined: in the Context or in the Concrete States?",
                "answer": "If transitions are fixed and local to each stage, letting concrete states call `ctx.setState(next)` keeps rules cohesive. If transitions depend on complex external rules or lookup tables, keeping a transition table in the Context or workflow engine is cleaner."
              },
              {
                "question": "Should Concrete States be shared Singletons (stateless) or instantiated per transition?",
                "answer": "If state classes hold no per-instance fields, reuse stateless singleton instances (like `PaidState.INSTANCE`) to avoid unnecessary object allocation across millions of transitions."
              }
            ],
            usedInProduction: "Used in e-commerce order lifecycles, vending machines, ATM controllers, workflow engines, and TCP connection state machines (`LISTEN`, `SYN_SENT`, `ESTABLISHED`).",
            importantTakeaways: [
              "Each state class owns its valid behaviors and rejects illegal operations for that stage.",
              "Adding a new lifecycle state means adding one new class rather than editing multiple `switch` blocks.",
              "Reuse stateless state instances (`INSTANCE`) to avoid GC churn under high throughput."
            ],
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
            quickAnswer: "The Command Pattern turns a method call—along with its target object and arguments—into a standalone Command object with `execute()` and `undo()` methods. Treating actions as objects lets you push them onto Undo/Redo stacks, queue them for background workers, or log audit trails.",
            mentalModel: "Wrapping `editor.setText(\"<b>...\")` inside a `BoldCommand` object lets `CommandManager` save `previousState`, execute it, push it onto an Undo stack, or serialize it to a background job queue for retries and audit logs.",
            whatItIs: "**Shape:** `Invoker (Button/Queue) ──▸ Command(execute/undo) ──▸ Receiver (TextEditor)`\n\n### 1. What It Is\nCommand wraps a method call (target + arguments) inside a standalone object with `execute()` and `undo()` — turning **actions into data**.\n\n### 2. Why You Need It (The Pain Without It)\nIf a button calls `editor.makeBold()` directly, you can't push it onto an Undo/Redo stack, queue it for a background worker, delay it, retry it after a crash, or log an audit trail.\n\n### 3. How It Is Used (Step-by-Step)\n1. Create `BoldCommand implements Command` storing the `TextEditor` receiver and `previousState`.\n2. `CommandManager.executeCommand(cmd)` calls `cmd.execute()` and pushes `cmd` onto a LIFO `Deque<Command>` stack.\n3. On `Ctrl+Z`, `undo()` pops the top command and invokes `cmd.undo()`, restoring `previousState`.\n\n### 4. Why It Is the Best Fit Here (vs Direct Call & Memento)\n• **Command:** Stores the **action** (`execute` / `undo`) — compact for reversible deltas and great for job queues.\n• **Memento:** Stores a full **state snapshot** — pair it inside a Command for complex edits like blurring an image canvas.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Unlocks Undo/Redo, macros, retries, audit logs, and serialized background job queues.\n• **Watch-Out:** Cap history depth (e.g., last 100 actions) so undo stacks don't grow forever and leak RAM.\n• **Say it in 1 line:** *\"Command turns actions into queueable, undoable objects — decoupling who triggers an operation from who executes it.\"*",
            whyItExists: "When UI buttons or task schedulers invoke business logic directly, you cannot easily store actions in an undo stack, delay them in a queue, retry them after a crash, or log an audit history.",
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
              code: "public interface Command {\n    void execute();\n    void undo();\n}\n\npublic class BoldCommand implements Command {\n    private final TextEditor editor;\n    private String previousState;\n\n    public BoldCommand(TextEditor editor) { this.editor = editor; }\n\n    public void execute() {\n        previousState = editor.getText();\n        editor.setText(\"<b>\" + previousState + \"</b>\");\n    }\n    public void undo() {\n        editor.setText(previousState); // Reverts back to snapshot!\n    }\n}\n\n// Invoker managing Undo/Redo history stack:\npublic class CommandManager {\n    private final Deque<Command> history = new ArrayDeque<>();\n    public void executeCommand(Command c) {\n        c.execute();\n        history.push(c);\n    }\n    public void undo() {\n        if (!history.isEmpty()) history.pop().undo();\n    }\n}",
              explanation: "BoldCommand captures the previous text before modifying TextEditor, allowing CommandManager to pop and revert actions on undo()."
            },
            tradeoffs: "• **Advantages:** Decouples who triggers an action from what executes it, enabling undo/redo, queuing, retries, and macro recording.\n• **Pitfalls:** Unbounded undo stacks will leak memory over long editing sessions—cap history depth (for example, the last 100 actions) or store compact deltas instead of full copies.",
            theyMightAskNext: [
              {
                "question": "How does Command Pattern relate to the Memento Pattern?",
                "answer": "Command encapsulates the **action** being executed (`execute`/`undo`), while Memento captures a **snapshot** of internal object state without exposing private fields—often stored inside a Command to make complex edits reversible."
              },
              {
                "question": "How does Command Pattern enable Distributed Job Queues & Crash Recovery?",
                "answer": "Serializing Command payloads (task type + arguments) as JSON into Kafka or a database outbox table allows worker clusters to delay, rate-limit, retry, and replay actions reliably after server crashes."
              }
            ],
            usedInProduction: "Powers Undo/Redo stacks in text and design editors, database transaction logs, and serialized background job queues in distributed workflow engines.",
            importantTakeaways: [
              "Wrap actions as objects with `execute()` and `undo()` to unlock history stacks, queuing, and retries.",
              "Separate the three roles: **Invoker** (`CommandManager`), **Command** (`BoldCommand`), and **Receiver** (`TextEditor`).",
              "Cap history stack size or store compact deltas to prevent memory growth."
            ],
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
            quickAnswer: "Chain of Responsibility passes a request sequentially through a linked pipeline of handlers. Each handler inspects or enriches the request and either forwards it to the next handler or stops the chain early (short-circuiting) on failure.",
            mentalModel: "Every HTTP request walks through `RateLimitMiddleware → RoleCheckMiddleware → Controller` — just like Spring Security's `SecurityFilterChain`. Cheap checks reject bad traffic early (`429`/`401`) so controllers only see verified requests.",
            whatItIs: "**Shape:** `Request ──▸ RateLimit ──▸ JwtAuth ──▸ RBAC ──▸ Controller` (any step can stop early)\n\n### 1. What It Is\nChain of Responsibility links independent handlers into a pipeline. Each handler checks **one rule**, then either **stops early** (short-circuit) or forwards to `next`.\n\n### 2. Why You Need It (The Pain Without It)\nCopy-pasting rate limiting, JWT checks, CORS, and RBAC guards into 50 controllers duplicates security logic and guarantees someone forgets a check on a new endpoint.\n\n### 3. How It Is Used (Step-by-Step)\n1. Wire handlers with `Middleware.link(rateLimit, jwtAuth, rbac)`.\n2. Put cheap rejections **first** (`RateLimit` returns `429` before wasting CPU on JWT crypto or DB lookups).\n3. Valid requests call `checkNext(...)` to advance cleanly down the chain to the controller.\n\n### 4. Why It Is the Best Fit Here (vs Decorator & Nested `if`s)\n• **Nested `if`s:** Rigid order, tangled in one giant method.\n• **Decorator:** Usually enhances a *result* while forwarding through every layer.\n• **Chain of Responsibility:** Designed to **stop early (short-circuit)** or hand off to the first handler that owns the request (Spring `SecurityFilterChain`).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Add, remove, or reorder filters without touching controllers; clean single-responsibility checks.\n• **Watch-Out:** Never forget `chain.doFilter()` in Servlet filters — forgetting it silently swallows the request!\n• **Say it in 1 line:** *\"Chain of Responsibility splits pipeline checks into pluggable handlers that either short-circuit early or pass the request forward — just like Spring Security's `FilterChain`.\"*",
            whyItExists: "Hardcoding cross-cutting checks like logging, CORS, rate limiting, and authentication inside controllers duplicates fragile boilerplate and makes reordering or toggling pipeline steps risky.",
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
              code: "public abstract class Middleware {\n    private Middleware next;\n\n    public static Middleware link(Middleware first, Middleware... chain) {\n        Middleware head = first;\n        for (Middleware nextInChain : chain) {\n            head.next = nextInChain;\n            head = nextInChain;\n        }\n        return first;\n    }\n\n    public abstract boolean check(String user, String role);\n\n    protected boolean checkNext(String user, String role) {\n        if (next == null) return true;\n        return next.check(user, role);\n    }\n}\n\npublic class RateLimitMiddleware extends Middleware {\n    public boolean check(String user, String role) {\n        if (isRateLimited(user)) return false; // Short-circuit!\n        return checkNext(user, role); // Forward down the chain\n    }\n}",
              explanation: "Each Middleware checks one concern and either short-circuits on failure or calls checkNext() to pass control down the chain."
            },
            tradeoffs: "• **Advantages:** Easy to add, remove, or reorder filters without touching business controllers, and isolates each cross-cutting concern.\n• **Pitfalls:** Requests can silently disappear if no terminal handler catches unhandled cases, and long chains add minor stack depth.",
            theyMightAskNext: [
              {
                "question": "How do Spring Security Filters implement Chain of Responsibility?",
                "answer": "Through `SecurityFilterChain`: requests travel sequentially through `CorsFilter`, `CsrfFilter`, `JwtAuthFilter`, and `AuthorizationFilter`, where each calls `filterChain.doFilter(request, response)` to continue."
              },
              {
                "question": "What happens if an HTTP Servlet Filter forgets to call `chain.doFilter(req, res)`?",
                "answer": "The request stops right at that filter—the controller never runs, and unless the filter explicitly writes an error status (like 401 or 403), the client receives an empty 200 OK response."
              }
            ],
            usedInProduction: "Powers Java Servlet `FilterChain`, Spring Security filters, Express.js / Netty middleware pipelines, and multi-tier expense approval workflows ($100 manager -> $1,000 director -> $10,000 VP).",
            importantTakeaways: [
              "Each handler focuses on one check and either **short-circuits** early or **forwards** to `next`.",
              "Order matters: put cheap rejections (like rate limiting) before expensive ones (like database RBAC lookups).",
              "In Servlet/Spring filters, always call `chain.doFilter()` unless intentionally rejecting the request."
            ],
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
            quickAnswer: "Build a bounded Producer-Consumer queue using a single `ReentrantLock` paired with two separate `Condition` queues: `notFull` for waiting producers and `notEmpty` for waiting consumers. Always guard `await()` inside a `while` loop to protect against spurious wakeups.",
            mentalModel: "`CustomBlockingQueue` bounds in-flight tasks in a fixed ring buffer: when full, producers park on the `notFull` condition until a consumer frees a slot; when empty, consumers park on `notEmpty` until a producer pushes work — zero busy-waiting CPU burn.",
            whatItIs: "**Shape:** `Producers ──put()──▸ [Bounded Ring Buffer | Lock + notFull / notEmpty] ──take()──▸ Consumers`\n\n### 1. What It Is\nProducer-Consumer decouples fast producers from slower consumers using a **bounded blocking queue** guarded by a `ReentrantLock` and **two separate `Condition` queues**.\n\n### 2. Why You Need It (The Pain Without It)\n• Unbounded queues let traffic spikes pile millions of tasks into RAM → `OutOfMemoryError`.\n• Busy-wait polling loops burn 100% CPU.\n• `synchronized` `wait()`/`notifyAll()` puts producers and consumers in **one shared wait-set**, waking wrong threads and wasting CPU.\n\n### 3. How It Is Used (Step-by-Step)\n1. `put(item)` locks, runs **`while (count == items.length) notFull.await()`** (`while`, never `if` — defends against spurious wakeups & stolen slots!), inserts at tail, calls `notEmpty.signal()`, and unlocks in `finally`.\n2. `take()` locks, runs **`while (count == 0) notEmpty.await()`**, reads head, calls `notFull.signal()`, and unlocks in `finally`.\n\n### 4. Why It Is the Best Fit Here (vs `synchronized` & Unbounded Queues)\n• Separate `notFull`/`notEmpty` queues let `signal()` wake **1 exact matching thread** instead of `notifyAll()` thundering herd.\n• Under extreme contention, split `putLock` and `takeLock` (like `LinkedBlockingQueue`) so producers and consumers progress concurrently.\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Zero busy-waiting, bounded memory backpressure, exact targeted thread wakeups.\n• **Watch-Out:** Always put `lock.unlock()` in `finally` and `await()` inside `while`.\n• **Say it in 1 line:** *\"Using one `ReentrantLock` with separate `notFull` and `notEmpty` conditions gives bounded backpressure and avoids `notifyAll()` thundering herds.\"*",
            whyItExists: "Without bounded blocking coordination, fast producers overwhelm slow consumers (causing `OutOfMemoryError`), while naive polling loops burn 100% CPU checking an empty queue.",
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
              code: "public class CustomBlockingQueue<T> {\n    private final Object[] items;\n    private int count, putIndex, takeIndex;\n    private final ReentrantLock lock = new ReentrantLock();\n    private final Condition notEmpty = lock.newCondition();\n    private final Condition notFull = lock.newCondition();\n\n    public CustomBlockingQueue(int capacity) { this.items = new Object[capacity]; }\n\n    public void put(T item) throws InterruptedException {\n        lock.lock();\n        try {\n            while (count == items.length) {\n                notFull.await(); // Buffer full: wait for consumers\n            }\n            items[putIndex] = item;\n            if (++putIndex == items.length) putIndex = 0;\n            count++;\n            notEmpty.signal(); // Notify waiting consumers\n        } finally { lock.unlock(); }\n    }\n\n    @SuppressWarnings(\"unchecked\")\n    public T take() throws InterruptedException {\n        lock.lock();\n        try {\n            while (count == 0) {\n                notEmpty.await(); // Buffer empty: wait for producers\n            }\n            T item = (T) items[takeIndex];\n            if (++takeIndex == items.length) takeIndex = 0;\n            count--;\n            notFull.signal(); // Notify waiting producers\n            return item;\n        } finally { lock.unlock(); }\n    }\n}",
              explanation: "CustomBlockingQueue uses one ReentrantLock and two Condition queues (notFull, notEmpty) inside while loops to coordinate bounded buffer access without busy-waiting."
            },
            tradeoffs: "• **Advantages:** Zero CPU busy-waiting, bounded memory backpressure, and targeted wakeups via separate `Condition` queues.\n• **Pitfalls:** Sharing one lock between `put` and `take` creates contention at very high concurrency—`LinkedBlockingQueue` solves this by splitting `putLock` and `takeLock` so producers and consumers run concurrently.",
            theyMightAskNext: [
              {
                "question": "Why is signal() preferred over signalAll() in this blocking queue?",
                "answer": "Adding 1 item only creates work for 1 consumer. Calling `signalAll()` wakes up 50 sleeping threads only for 49 of them to immediately go back to sleep, wasting CPU on context switches (thundering herd)."
              },
              {
                "question": "Why did `ArrayBlockingQueue` historically have lower peak throughput than `LinkedBlockingQueue`?",
                "answer": "`ArrayBlockingQueue` uses a single lock shared by both `put` and `take`, whereas `LinkedBlockingQueue` separates `putLock` and `takeLock` so producers and consumers can make progress at the same time."
              }
            ],
            usedInProduction: "This exact pattern powers Java's `ArrayBlockingQueue`, `ThreadPoolExecutor` task queues, and internal bounded event buffers.",
            importantTakeaways: [
              "Always check the buffer condition inside a **`while` loop** (never `if`) to guard against spurious wakeups and stolen slots.",
              "Separate `notFull` and `notEmpty` `Condition` queues allow targeted `signal()` instead of waking all threads.",
              "Always call `lock.unlock()` inside a `finally` block so exceptions never deadlock the queue."
            ],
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
            quickAnswer: "The Template Method Pattern locks the fixed step-by-step skeleton of an algorithm inside a `final` base-class method while letting subclasses override specific variable steps. This enforces the Hollywood Principle: your subclass does not drive the flow—the parent framework calls your hooks.",
            mentalModel: "`DataParserTemplate.processData()` locks the 4-step pipeline (`read → parse → validate → save`) as `final`; `CsvParser` and `JsonParser` only plug in their custom `parse()` step.",
            whatItIs: "**Shape:** `AbstractBase.final processData(): [readRaw() → abstract parse() → validate() → save()]`\n\n### 1. What It Is\nTemplate Method locks an algorithm's **fixed step order** inside a `final` parent method and lets subclasses fill in only the steps that vary.\n\n### 2. Why You Need It (The Pain Without It)\n`CsvImporter` and `JsonImporter` both duplicate file reading, schema validation, transaction commit, and cleanup — only `parse()` differs. Over time one copy skips validation or leaks a file handle.\n\n### 3. How It Is Used (Step-by-Step)\n1. Put the fixed pipeline inside `public final void processData()` (`read → parse → validate → save`).\n2. Mark it **`final`** so no subclass can reorder steps or skip `validate()`.\n3. Leave only `protected abstract void parse()` for `CsvParser` / `JsonParser` to override — the parent drives execution (**Hollywood Principle**: *\"Don't call us, we'll call you\"*).\n\n### 4. Why It Is the Best Fit Here (vs Strategy)\n• **Template Method:** Uses **inheritance** — locks the skeleton, swaps individual steps (compile-time).\n• **Strategy:** Uses **composition** — swaps the entire algorithm at runtime (or uses lambda callbacks like Spring's `JdbcTemplate`).\n\n### 5. Real Impact & What to Say in an Interview\n• **Wins:** Zero duplicated plumbing; invariant safety checks (`validate`, `close`) can never be skipped.\n• **Watch-Out:** Inheritance couples subclasses tightly to the parent — prefer lambda callbacks when runtime flexibility matters.\n• **Say it in 1 line:** *\"Template Method locks invariant workflow steps in a `final` base method and lets subclasses plug in only what varies — and in Spring I pair it with Strategy lambdas like `JdbcTemplate`.\"*",
            whyItExists: "Without a shared template skeleton, multiple importers or workflows copy-paste identical resource-opening, validation, and cleanup plumbing—leading to drift and missed error handling.",
            codeDemo: {
              language: "java",
              code: "public abstract class DataParserTemplate {\n    // Template method: Marked final to preserve invariant step ordering!\n    public final void processData() {\n        readRawData();\n        parse();       // Hook overridden by subclasses\n        validate();\n        saveToDatabase();\n    }\n\n    protected abstract void parse(); // Subclass provides concrete parsing\n    private void readRawData() { System.out.println(\"Reading file from disk\"); }\n    private void validate() { System.out.println(\"Validating schema\"); }\n    private void saveToDatabase() { System.out.println(\"Saving records to DB\"); }\n}\n\npublic class CsvParser extends DataParserTemplate {\n    @Override protected void parse() { System.out.println(\"Parsing CSV columns\"); }\n}\npublic class JsonParser extends DataParserTemplate {\n    @Override protected void parse() { System.out.println(\"Parsing JSON nodes\"); }\n}",
              explanation: "DataParserTemplate locks the 4-step workflow in a final method while delegating the parse() step to CsvParser and JsonParser subclasses."
            },
            tradeoffs: "• **Advantages:** Eliminates duplicated boilerplate and guarantees invariant step ordering and cleanup.\n• **Pitfalls:** Relies on inheritance, which binds behavior at compile time—when you need runtime flexibility without subclassing, combine a template method with lambda callbacks (like Spring's `JdbcTemplate`).",
            theyMightAskNext: [
              {
                "question": "How does Spring Framework use Template Method?",
                "answer": "`JdbcTemplate`, `RestTemplate`, and `TransactionTemplate` manage opening connections, committing/rolling back transactions, and closing resources—letting your code supply only the query or callback."
              },
              {
                "question": "How do Spring's `JdbcTemplate` and `TransactionTemplate` eliminate Template Method inheritance?",
                "answer": "Instead of forcing every DAO to subclass an abstract base class, Spring combines Template Method's fixed resource-handling skeleton with Strategy-style lambda callbacks (`jdbcTemplate.query(sql, rowMapper)`)."
              }
            ],
            usedInProduction: "Used in ETL data ingestion pipelines, report generators, Java's `AbstractList` / `HttpServlet` (`doGet`/`doPost`), and Spring's `JdbcTemplate`.",
            importantTakeaways: [
              "Mark the template method **`final`** so subclasses cannot break the required step sequence.",
              "Subclasses only fill in abstract or hook steps—the parent drives the workflow (Hollywood Principle).",
              "Prefer **Strategy callbacks** (lambdas) over Template Method inheritance when callers need runtime flexibility."
            ],
            relatedTopics: ["Strategy Pattern", "Factory Method", "Open/Closed Principle"]
          }
        }
      ]
    }
  ]
};
