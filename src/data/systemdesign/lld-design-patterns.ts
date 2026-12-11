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
              "code": "// ✅ Clean SRP: Each class has 1 clear job matching the UML diagram\npublic class InvoiceCalculator {\n    public BigDecimal calculateTotal(Invoice inv) {\n        return inv.getSubtotal().multiply(new BigDecimal(\"1.18\")); // 18% tax rule only\n    }\n}\n\npublic class InvoiceRepository {\n    public void save(Invoice inv) {\n        System.out.println(\"Saving invoice #\" + inv.getId() + \" to PostgreSQL\");\n    }\n}\n\npublic class InvoiceNotifier {\n    public void sendNotification(Invoice inv) {\n        System.out.println(\"Emailing receipt for $\" + inv.getTotal());\n    }\n}\n\npublic class InvoiceFacade {\n    private final InvoiceCalculator calculator = new InvoiceCalculator();\n    private final InvoiceRepository repository = new InvoiceRepository();\n    private final InvoiceNotifier notifier = new InvoiceNotifier();\n\n    public void process(Invoice inv) {\n        inv.setTotal(calculator.calculateTotal(inv));\n        repository.save(inv);\n        notifier.sendNotification(inv);\n    }\n}",
              "explanation": "Each specialist owns one changing concern—tax updates touch only InvoiceCalculator, while database swaps touch only InvoiceRepository."
            },
            tradeoffs: "• **Advantages:** High cohesion, fast 1ms unit tests without heavy mocks, and clean team ownership.\n• **Pitfalls:** Over-splitting a tiny 5-line step into dozens of wrapper files adds pointless indirection—keep operations that always change together in the same class.",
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
              code: "// ❌ LAW OF DEMETER VIOLATION ('Train Wreck' chaining)\npublic String getCustomerCity(Order order) {\n    return order.getCustomer().getAddress().getCity(); // NullPointer risk & high coupling!\n}\n\n// ✅ FIX via Delegation ('Tell, Don't Ask'):\npublic class Order {\n    private Customer customer;\n    public String getCustomerCity() {\n        return customer.getCity(); // Order delegates to Customer\n    }\n}\npublic class Customer {\n    private Address address;\n    public String getCity() {\n        return address.getCity(); // Customer delegates to Address\n    }\n}\n\n// Client code:\nString city = order.getCustomerCity(); // Clean, encapsulated!" ,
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
            quickAnswer: "Build thread-safe Java Singletons with an `Enum` (reflection-proof), a Bill Pugh static holder (lazy with no locking), or Double-Checked Locking. In Double-Checked Locking, `volatile` stops CPU reordering from exposing a half-built object.",
            mentalModel: "Without `volatile`, locking the bakery kitchen stops two chefs from baking two cakes—but instruction reordering can still place an empty frosted box onto the display counter before the cake inside is finished.",
            whatItIs: "A Singleton guarantees that a class has only **one shared instance** in memory and provides a single global access point (`getInstance()`).\n\n**Three Thread-Safe Ways to Build It in Java:**\n1. **Double-Checked Locking (with `volatile`):** First checks `instance == null` without taking a lock for fast reads. If null, it enters a `synchronized` block, checks `instance == null` a second time, and creates the object. Making `instance` **`volatile`** is mandatory because `new DclSingleton()` actually happens in three steps: allocate memory, run constructor, and assign the reference. Without `volatile`, the JVM can reorder those steps—assigning the reference *before* the constructor finishes—causing a second thread to read a half-initialized object.\n2. **Bill Pugh Static Holder (Preferred Lazy Approach):** Places `INSTANCE` inside a `private static class SingletonHolder`. The JVM only loads that inner class the first time `getInstance()` is called, guaranteeing thread-safe lazy initialization with zero `synchronized` overhead.\n3. **Enum Singleton (Most Bulletproof):** `public enum EnumSingleton { INSTANCE; }` is guaranteed by the JVM to instantiate once, and the JVM blocks reflection and deserialization from creating a second copy.",
            whyItExists: "Shared configuration registries, metrics counters, and thread pools must initialize safely exactly once even when dozens of threads request them at the same instant during startup.",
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
            mentalModel: "When you reserve an economy rental car at a counter, the agent hands you a key to a sedan or hatchback behind the scenes—you just drive using the standard steering wheel and pedals.",
            whatItIs: "**Before vs. After (Sending an OTP Alert):**\n• **Before:** Every service that sends an alert writes `if (type.equals(\"SMS\")) new TwilioSmsClient(apiKey).send(msg); else new SmtpEmailClient(...).send(msg);`. If you switch from Twilio to AWS SNS later, you have to hunt down and edit dozens of files.\n• **After (Factory Method):** Put creation inside `NotificationFactory.createNotification(channel)`, and have callers work strictly with the `Notification` interface.\n\n**How It Works Step-by-Step:**\n1. **Define a Product Contract:** `Notification` exposes one clean method: `void send(String message)`.\n2. **Implement Concrete Products:** `EmailNotification` (SMTP) and `SmsNotification` (Twilio) both implement `Notification`.\n3. **Centralize Creation:** `AlertService` asks `NotificationFactory.createNotification(\"SMS\")`, which picks and builds `new SmsNotification()`.\n4. **Execute Polymorphically:** `AlertService` calls `notification.send(\"OTP: 4812\")` without ever knowing which concrete class was created.",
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
            mentalModel: "Ordering a custom sandwich down a counter—`.bread(\"Sourdough\").cheese(\"Cheddar\").toasted(true).build()`—is far clearer and safer than shouting 12 positional yes/no flags in one breath.",
            whatItIs: "**Before vs. After (User Profile Creation):**\n• **Before (Telescoping Constructor):** `new UserProfile(\"alice\", \"a@b.com\", null, true, false, 25, null)` is hard to read and easy to break—accidentally swapping two adjacent `String` or `boolean` arguments compiles fine and causes silent bugs.\n• **After (Immutable Builder):** A mutable static `Builder` gathers fields by name, validates rules once in `build()`, and passes itself to a `private` `UserProfile` constructor.\n\n**How It Works Step-by-Step:**\n1. **Chain Named Setters:** `new UserProfile.Builder().username(\"alice\").email(\"a@b.com\").age(25)` stores staging values inside the `Builder` object.\n2. **Validate in `build()`:** Before creating the final object, `build()` verifies cross-field rules (`username` is not blank and `age >= 18`), throwing an `IllegalStateException` if anything is invalid.\n3. **Lock Immutability:** `new UserProfile(this)` copies values into `private final` fields with no setters, making the resulting `UserProfile` completely thread-safe.",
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
            quickAnswer: "The Prototype Pattern creates new objects by cloning an existing configured template rather than building them from scratch. A shallow copy only duplicates top-level references (sharing nested mutable objects), whereas a deep copy recursively duplicates the entire object graph independently.",
            mentalModel: "**Shallow Copy** is photocopying a page that holds a shared Google Doc link—if someone edits the doc, everyone's link shows the change. **Deep Copy** is printing out full independent offline copies of every linked document too.",
            whatItIs: "When constructing an object requires heavy work—such as loading a 3D mesh, parsing XML config, or running database queries—building 1,000 copies from scratch is slow. Prototype solves this by building one template once and cloning it.\n\n**How Shallow vs. Deep Copy Works (Game Unit Example):**\n1. **Pre-Load a Template:** `CharacterSpawner` builds one fully geared `Archer` prototype at startup.\n2. **Avoid the Shallow Copy Trap:** If a clone simply copies `this.inventory = proto.inventory`, both `Archer #1` and `Archer #2` point to the exact same `ArrayList<Item>` in heap memory. When `Archer #2` drops a sword, `Archer #1` loses their sword too!\n3. **Use a Deep Copy Constructor:** Inside `new GameCharacter(proto)`, loop through `proto.inventory` and create `new Item(item)` for each element. Now every clone owns completely isolated gear.\n\n**Java Tip:** Prefer an explicit **Copy Constructor** (`new GameCharacter(original)`) over `Object.clone()`, which skips normal constructors and struggles with `final` fields.",
            whyItExists: "Re-running expensive setup steps (database lookups, file parsing, or heavy initialization) for thousands of nearly identical objects wastes CPU time and latency.",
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
              code: "public class GameCharacter implements Cloneable {\n    private String name;\n    private List<Item> inventory; // Nested mutable object\n\n    // Deep Copy Constructor (Recommended over Java clone())\n    public GameCharacter(GameCharacter prototype) {\n        this.name = prototype.name;\n        // Deep copy nested list so modifying clone inventory does NOT affect original:\n        this.inventory = new ArrayList<>();\n        for (Item item : prototype.inventory) {\n            this.inventory.add(new Item(item));\n        }\n    }\n}",
              explanation: "The copy constructor creates a brand-new ArrayList and new Item instances so mutating a clone's inventory never affects the original prototype."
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
            mentalModel: "Bowling alleys rent out shared bowling shoes instead of manufacturing a brand-new pair for every customer and throwing them away an hour later.",
            whatItIs: "Opening a new TCP/TLS database connection takes **20–50 milliseconds** and consumes kernel sockets. Under 1,000 requests per second, creating fresh connections per request would crush both your app and the database.\n\n**How a Pool Works Step-by-Step (`GenericObjectPool`):**\n1. **Pre-Warm at Startup:** Creating `new GenericObjectPool<>(5, creator)` opens 5 live database connections upfront and places them into a bounded `ArrayBlockingQueue`.\n2. **Borrow (`acquire()`):** A worker thread calls `pool.take()` and gets an already-warm connection in microseconds. If all 5 connections are busy, the 6th thread waits cleanly instead of overloading the database.\n3. **Return (`release()`):** Inside a `try / finally` block, the worker returns the connection with `pool.offer(conn)` so the next request can reuse it immediately.\n\n**How HikariCP Optimizes This:** HikariCP reduces lock contention with a `ConcurrentBag` (caching connections per thread when possible) and triggers `leakDetectionThreshold` alerts if a caller forgets to return a borrowed connection.",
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
            mentalModel: "Buying a matching Modern Living Room Set (`Glass Table + Mesh Chair`) from one showroom guarantees the pieces fit together, rather than accidentally pairing a Victorian dining table with a neon gaming chair.",
            whatItIs: "**Why One Factory Method Isn't Enough:**\nImagine building a cross-platform desktop UI with buttons and checkboxes. If `createButton()` and `createCheckbox()` live in separate unrelated factories, a bug could render a `MacButton` next to a `WinCheckbox`.\n\n**How Abstract Factory Fixes It Step-by-Step:**\n1. **Declare Product Interfaces:** `Button` and `Checkbox` define platform-neutral `render()` methods.\n2. **Bundle Creation in One Factory Interface:** `GUIFactory` declares both `createButton()` and `createCheckbox()`.\n3. **Implement Matching Families:** `MacFactory` returns `MacButton` + `MacCheckbox`; `WindowsFactory` returns `WinButton` + `WinCheckbox`.\n4. **Configure Once at Startup:** `ApplicationUI` receives a single `GUIFactory` instance at boot and builds an entire consistent UI without knowing the OS.",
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
            mentalModel: "A travel power adapter lets your two-prong US laptop charger plug cleanly into a three-pin UK wall socket without rewiring either your laptop or the hotel room.",
            whatItIs: "**Before vs. After (Stripe Payment Example):**\n• **Before:** Your checkout code expects `PaymentGateway.charge(customerId, BigDecimal amount)` in dollars. Stripe's SDK instead provides `StripeApi.makePayment(token, long cents)`. Calling `StripeApi` directly forces Stripe's method names and cent math into every order and subscription class.\n• **After (Adapter):** Create `StripePaymentAdapter`, which implements your clean `PaymentGateway` interface while holding a private reference to `StripeApi`.\n\n**How It Works Step-by-Step:**\n1. **Caller Speaks Domain Language:** `CheckoutService` calls `gateway.charge(\"cust_1\", new BigDecimal(\"10.50\"))`.\n2. **Adapter Translates Units & Signatures:** `StripePaymentAdapter` converts `$10.50` into `1050L` cents.\n3. **Delegate to Vendor SDK:** It calls `stripeApi.makePayment(\"cust_1\", 1050L)` internally.\n\n**Object Adapter vs. Class Adapter:** Always prefer **Object Adapter** (composition, holding a `StripeApi` field) over Class Adapter (inheritance), because Java forbids multiple class inheritance and composition works seamlessly with any `StripeApi` subclass.",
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
            quickAnswer: "The Decorator Pattern adds new behaviors to an object dynamically at runtime by wrapping it inside layers that share the same interface. This lets you stack features like milk, caramel, logging, or compression without creating a subclass for every combination.",
            mentalModel: "Instead of pre-printing 32 separate coffee menus for every topping combo, you start with a base espresso and layer add-ons like `new MilkDecorator(new CaramelDecorator(new SimpleCoffee()))`.",
            whatItIs: "**Why Inheritance Fails Here (Before vs. After):**\n• **Before (Subclass Explosion):** Suppose a coffee shop has 5 optional add-ons (milk, soy, caramel, whip, espresso shot). Modeling every combination as a subclass (`MilkCaramelCoffee`, `SoyWhipCoffee`, ...) requires up to `2^5 = 32` rigid classes.\n• **After (Decorator Stacking):** Each add-on is a single wrapper class—5 add-ons mean just 5 small classes that you can combine in any order at runtime.\n\n**How It Works Step-by-Step:**\n1. **Share One Interface:** Both `SimpleCoffee` and `CoffeeDecorator` implement `Coffee` (`getCost()` and `getDescription()`).\n2. **Wrap via Composition:** `CoffeeDecorator` holds a `Coffee` reference inside it—so it both *is-a* `Coffee` and *has-a* `Coffee`.\n3. **Delegate and Enhance:** `MilkDecorator` calls `super.getCost()` (which asks the wrapped object) and adds `0.50`, returning `2.50` and `\"Coffee, Milk\"`.\n4. **Stack Freely:** Wrapping another decorator around it simply adds another layer to the call chain.",
            whyItExists: "Using static inheritance to combine optional features creates an exponential number of subclasses (`2^N` combinations) and locks feature choices at compile time.",
            codeDemo: {
              language: "java",
              code: "// Base Component Interface\npublic interface Coffee {\n    double getCost();\n    String getDescription();\n}\npublic class SimpleCoffee implements Coffee {\n    public double getCost() { return 2.0; }\n    public String getDescription() { return \"Coffee\"; }\n}\n\n// Abstract Decorator\npublic abstract class CoffeeDecorator implements Coffee {\n    protected final Coffee decoratedCoffee;\n    public CoffeeDecorator(Coffee coffee) { this.decoratedCoffee = coffee; }\n    public double getCost() { return decoratedCoffee.getCost(); }\n    public String getDescription() { return decoratedCoffee.getDescription(); }\n}\n\n// Concrete Decorator\npublic class MilkDecorator extends CoffeeDecorator {\n    public MilkDecorator(Coffee coffee) { super(coffee); }\n    @Override public double getCost() { return super.getCost() + 0.5; }\n    @Override public String getDescription() { return super.getDescription() + \", Milk\"; }\n}\n\n// Usage: Nesting decorators dynamically at runtime!\nCoffee myOrder = new MilkDecorator(new SimpleCoffee()); // Cost: 2.50",
              explanation: "CoffeeDecorator implements Coffee while wrapping another Coffee instance, allowing add-ons like MilkDecorator to layer behavior dynamically."
            },
            tradeoffs: "• **Advantages:** Mix and match behaviors at runtime with linear class count instead of exponential subclasses.\n• **Pitfalls:** Nesting many wrappers makes debugging stack traces noisy and breaks `instanceof` or object-identity checks against the inner concrete class.",
            theyMightAskNext: [
              {
                "question": "Where is the Decorator Pattern used in Java standard library?",
                "answer": "In `java.io` streams: `new BufferedReader(new InputStreamReader(new FileInputStream(\"data.txt\")))` wraps buffering and character decoding around a raw file byte stream."
              },
              {
                "question": "Why does wrapping decorators hurt object equality (`equals()`) or `instanceof` checks?",
                "answer": "An outer `MilkDecorator` wrapper is not an `instanceof SimpleCoffee`, and `equals()` fails if callers compare wrapper identity to the unwrapped object—keep callers coding strictly against the interface."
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
            mentalModel: "**Decorator** is adding whipped cream and sprinkles onto an ice cream cone you already hold. **Proxy** is a VIP bouncer checking your badge at the door before letting you reach the person inside.",
            whatItIs: "Because both patterns implement the target interface and delegate to a wrapped object, their UML diagrams look nearly identical—the real difference is **intent and lifecycle control**.\n\n**How Proxy Works Step-by-Step (Lazy Image Loading Example):**\n1. **Fast Startup (`new ProxyImage(\"4k_photo.png\")`):** The proxy stores only the filename string—zero disk reads and zero heavy memory allocation yet.\n2. **User Scrolls to the Image:** The UI calls `image.display()`.\n3. **Gatekeeper Loads On Demand:** `ProxyImage` checks `if (realImage == null)`, constructs `new RealImage(filename)` (triggering `loadFromDisk()` once), caches it, and forwards `display()`.\n\n**4 Classic Proxy Types:**\n• **Virtual Proxy:** Delays expensive creation until first use (Hibernate lazy collections).\n• **Protection Proxy:** Verifies user roles or permissions before forwarding.\n• **Caching Proxy:** Returns a cached response when available.\n• **Remote Proxy:** Represents a service living on another server (gRPC or Feign stubs).",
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
            quickAnswer: "The Facade Pattern provides a single, simple method that hides a complex multi-class subsystem underneath. Instead of forcing every caller to wire ten internal classes in the exact right order, clients make one clean call.",
            mentalModel: "Pressing \"Watch Movie\" on a universal remote turns on the projector, lowers the screen, switches HDMI inputs, and dims the lights in sequence with one button.",
            whatItIs: "**Before vs. After (Video Conversion Example):**\n• **Before:** Every controller or batch job that exports a video must manually instantiate `AudioCodec`, `VideoCodec`, and `BitrateOptimizer`, and call `decode()`, `compress()`, and `optimize()` in the exact right order. If the codec team renames a step later, every caller breaks.\n• **After (Facade):** `VideoConverterFacade` exposes one clean method: `convertVideo(filename, format)`.\n\n**How It Works Step-by-Step:**\n1. **Simple Entry Point:** The client calls `converter.convertVideo(\"vacation.mov\", \"mp4\")`.\n2. **Internal Orchestration:** The facade creates and wires `AudioCodec`, `VideoCodec`, and `BitrateOptimizer` in the mandatory sequence.\n3. **Optional Direct Access:** Power users who need custom codec flags can still talk to the subsystem classes directly—the facade simply covers the common 90% workflow.",
            whyItExists: "Forcing callers to orchestrate multi-step subsystem setup duplicates fragile boilerplate everywhere and tightly couples UI or API layers to internal library changes.",
            codeDemo: {
              language: "java",
              code: "// Complex Subsystem Classes\nclass AudioCodec { void decode() {} }\nclass VideoCodec { void compress() {} }\nclass BitrateOptimizer { void optimize() {} }\n\n// Facade providing simple 1-line API for clients\npublic class VideoConverterFacade {\n    public File convertVideo(String filename, String format) {\n        AudioCodec audio = new AudioCodec();\n        VideoCodec video = new VideoCodec();\n        BitrateOptimizer opt = new BitrateOptimizer();\n        \n        audio.decode();\n        video.compress();\n        opt.optimize();\n        return new File(filename + \".\" + format);\n    }\n}\n\n// Client usage: Simple & clean\nVideoConverterFacade converter = new VideoConverterFacade();\nFile mp4 = converter.convertVideo(\"vacation.mov\", \"mp4\");",
              explanation: "VideoConverterFacade hides three internal codec steps behind a single convertVideo() call for callers."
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
            mentalModel: "Right-clicking \"Get Size\" on your desktop works the exact same way whether you click a single 50 KB text file or a folder containing 50 nested subfolders.",
            whatItIs: "**Before vs. After (File System Size Calculation):**\n• **Before:** Any code computing total size has to check `if (item instanceof File) ... else if (item instanceof Directory) { loop and recurse ... }` everywhere it touches the tree.\n• **After (Composite):** Both `FileItem` (Leaf) and `DirectoryItem` (Composite) implement `FileSystemItem` with `getSize()` and `print()`.\n\n**How It Works Step-by-Step:**\n1. **Define One Uniform Interface:** `FileSystemItem` declares `long getSize()` and `void print(String indent)`.\n2. **Handle the Leaf Case:** `FileItem.getSize()` simply returns its own `size` in bytes.\n3. **Handle the Composite Case Recursively:** `DirectoryItem` holds a `List<FileSystemItem>` (which can contain files *and* nested directories) and computes `children.stream().mapToLong(FileSystemItem::getSize).sum()`.\n4. **Call Uniformly:** Callers invoke `root.getSize()` and the tree automatically sums down to every nested leaf with zero `instanceof` branching.",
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
            quickAnswer: "The Flyweight Pattern slashes memory usage when rendering hundreds of thousands of similar objects by sharing their heavy, unchanging data (intrinsic state) in one cached instance while passing unique per-object data (extrinsic state) as method arguments.",
            mentalModel: "Rendering 1,000,000 trees in a game: keep **one** shared 50 MB pine mesh and texture in memory (`TreeType`), and pass only lightweight `(x, y)` coordinates when drawing each tree.",
            whatItIs: "If 1,000,000 `Tree` objects each stored their own 50 MB 3D texture, the program would need 50 TB of RAM and crash instantly with `OutOfMemoryError`.\n\n**How Flyweight Fixes It Step-by-Step:**\n1. **Split State in Two:**\n  - **Intrinsic State (Shared & Immutable):** Heavy 3D mesh, species name, and color live once inside `TreeType`.\n  - **Extrinsic State (Unique & Lightweight):** Only `(x, y)` coordinates live inside each `Tree` instance.\n2. **Share via Flyweight Factory:** `TreeFactory.getTreeType(\"Oak\", ...)` caches and reuses the exact same `Oak` `TreeType` object for every oak tree on the map.\n3. **Pass Context at Call Time:** `tree.render()` calls `sharedType.draw(x, y)`—passing the coordinates in as method parameters.\n\n**Memory Math:** Instead of `1,000,000 x 50 MB`, you store `1 x 50 MB` + `1,000,000 x ~16 bytes` = **~66 MB total**.",
            whyItExists: "Allocating duplicate copies of heavy shared assets (fonts, 3D textures, map tiles, or character glyphs) across millions of fine-grained objects quickly exhausts heap memory and triggers `OutOfMemoryError`.",
            codeDemo: {
              language: "java",
              code: "// Intrinsic Shared State (Heavy, Immutable)\npublic record TreeType(String name, String color, byte[] texture3D) {\n    public void draw(int x, int y) {\n        // Uses intrinsic texture + extrinsic x, y coordinates\n        System.out.println(\"Drawing \" + name + \" at (\" + x + \",\" + y + \")\");\n    }\n}\n\n// Flyweight Factory ensuring instances are shared\npublic class TreeFactory {\n    private static final Map<String, TreeType> types = new HashMap<>();\n    public static TreeType getTreeType(String name, String color, byte[] texture) {\n        return types.computeIfAbsent(name, k -> new TreeType(name, color, texture));\n    }\n}\n\n// Extrinsic Context (Lightweight)\npublic class Tree {\n    private int x, y;\n    private TreeType type; // Shared reference!\n    public Tree(int x, int y, TreeType type) { this.x = x; this.y = y; this.type = type; }\n    public void render() { type.draw(x, y); }\n}",
              explanation: "TreeFactory caches one immutable TreeType per species while millions of lightweight Tree objects store only (x, y) coordinates and a shared reference."
            },
            tradeoffs: "• **Advantages:** Cuts RAM usage by orders of magnitude when managing hundreds of thousands of similar objects.\n• **Pitfalls:** Adds indirection and slightly more CPU work to pass extrinsic state around—only use Flyweight when profiling shows massive object-count memory pressure, and keep intrinsic state strictly immutable.",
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
            mentalModel: "**Strategy** is choosing Subway, Bike, or Car to commute—each option is independent and chosen by you. **State** is water turning from Ice to Liquid to Steam as temperature changes.",
            whatItIs: "**Before vs. After (Maps Navigation Example):**\n• **Before:** `Navigator.calculateRoute()` contains giant `if (mode.equals(\"WALK\")) ... else if (mode.equals(\"DRIVE\")) ...` branches. Adding Transit or Bike routing forces edits to `Navigator`.\n• **After (Strategy):** Extract each routing algorithm into its own `RouteStrategy` class (`WalkingRouteStrategy`, `DrivingRouteStrategy`).\n\n**How It Works Step-by-Step:**\n1. **Pick a Strategy:** The user taps Driving mode, so the caller passes `navigator.setStrategy(new DrivingRouteStrategy())`.\n2. **Delegate Execution:** `navigator.calculate(\"Home\", \"Airport\")` simply calls `strategy.buildRoute(a, b)`, returning the highway route (6 mins).\n3. **Swap Mid-Session:** When the user switches to Walking, `navigator.setStrategy(new WalkingRouteStrategy())` changes behavior instantly with zero edits to `Navigator`.\n\n**Java 8+ Tip:** When a Strategy interface has only one method, you can annotate it with `@FunctionalInterface` and pass a lambda directly (such as `amount -> amount * 0.9`) instead of writing small boilerplate classes.",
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
            mentalModel: "Subscribing to a YouTube channel notifies every subscriber when a new video drops—but if you close a dashboard screen without unsubscribing, the channel keeps holding a dead reference to that screen in memory.",
            whatItIs: "**How It Works Step-by-Step (Stock Ticker Example):**\n1. **Subscribe:** A dashboard widget registers itself via `ticker.register(dashboard)`. `StockTicker` stores listeners in a `CopyOnWriteArrayList` so unsubscribing mid-notification never throws a `ConcurrentModificationException`.\n2. **Broadcast Changes:** When `ticker.updatePrice(\"AAPL\", 215.0)` runs, it loops through every registered `StockObserver` and calls `onPriceUpdate(\"AAPL\", 215.0)`.\n3. **Prevent the Lapsed Listener Memory Leak:** Because `StockTicker` holds a strong reference to every listener in its list, closing a UI screen without calling `ticker.unregister(dashboard)` prevents the garbage collector from freeing that screen—eventually causing an `OutOfMemoryError`.\n\n**Two Clean Fixes:**\n• Always call `unregister()` inside a lifecycle cleanup hook (`close()` or `@PreDestroy`).\n• Or store listeners in a weak-reference set (`Collections.newSetFromMap(new WeakHashMap<>())`), allowing GC to reclaim listeners once no screen holds them.",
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
            mentalModel: "A smartphone power button behaves differently based on the phone's current state: when `ScreenOff` it wakes the display, when `Ringing` it silences the call, and when `Unlocked` it locks the screen.",
            whatItIs: "**Before vs. After (Order Lifecycle Example):**\n• **Before:** `Order.pay()`, `Order.ship()`, and `Order.cancel()` each contain sprawling `if (status == CREATED) ... else if (status == PAID) ...` blocks. Adding a new state like `REFUNDING` forces edits across every method in `Order`.\n• **After (State Pattern):** `OrderContext` holds a single `OrderState` reference and delegates `pay()`, `ship()`, and `cancel()` directly to the active state object.\n\n**How It Works Step-by-Step:**\n1. **Start in `CreatedState`:**\n  - Calling `ship(ctx)` throws `IllegalStateException(\"Cannot ship unpaid order!\")` right away.\n  - Calling `pay(ctx)` processes payment and advances the machine with `ctx.setState(new PaidState())`.\n2. **Now in `PaidState`:**\n  - Calling `pay(ctx)` again throws `\"Already paid!\"`.\n  - Calling `ship(ctx)` transitions to `ShippedState`.\n\n**Memory Optimization:** When state classes hold no per-order fields, share stateless singletons (like `PaidState.INSTANCE`) instead of allocating a new state object on every transition.",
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
            mentalModel: "A waiter's paper order ticket turns a spoken dinner request into a physical slip that the kitchen can queue, prioritize, replay if dropped, or cancel before plating.",
            whatItIs: "**How It Works Step-by-Step (`Ctrl+Z` Text Editor Example):**\n1. **Turn an Action Into an Object:** `BoldCommand` implements `Command` (`execute()` and `undo()`) and stores a reference to the `TextEditor` receiver plus a `previousState` field.\n2. **Execute and Record History:** `CommandManager.executeCommand(new BoldCommand(editor))` saves `previousState = \"Hello\"`, updates the editor to `\"<b>Hello</b>\"`, and pushes the command onto a LIFO `history` stack.\n3. **Undo Cleanly:** When the user presses `Ctrl+Z`, `CommandManager.undo()` pops the top `BoldCommand` and calls `undo()`, restoring `\"Hello\"` without the toolbar button knowing anything about text formatting.\n\n**Command vs. Memento:** Use Command's inverse logic when changes are small and reversible (`+5` / `-5`). For complex edits like blurring pixels on a canvas, pair Command with the **Memento Pattern** to save full state snapshots.",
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
            mentalModel: "Airport security checkpoints—Boarding Pass Check, then Baggage X-Ray, then Passport Control. Any station can reject a passenger immediately without bothering the stations behind it.",
            whatItIs: "**Before vs. After (HTTP Security Pipeline Example):**\n• **Before:** Every controller endpoint manually checks rate limits, validates JWT tokens, and verifies user roles before running business logic—duplicating security code across 50 endpoints.\n• **After (Chain of Responsibility):** Link independent `Middleware` handlers (`RateLimit` -> `JwtAuth` -> `RoleCheck` -> `Controller`) where each holds a `next` reference.\n\n**How It Works Step-by-Step:**\n1. **Build the Chain:** `Middleware.link(new RateLimitMiddleware(), new RoleCheckMiddleware())` wires each handler's `next` pointer.\n2. **Inspect & Short-Circuit:** When a request arrives, `RateLimitMiddleware.check()` verifies the user's quota. If exceeded, it returns `false` (HTTP 429) immediately without touching auth or the database.\n3. **Forward Downstream:** If valid, it calls `checkNext(user, role)`, passing execution cleanly to the next filter and finally to the controller.",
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
            mentalModel: "A restaurant kitchen pass counter with 10 slots: when all 10 slots are full, chefs rest on the `notFull` bench until a waiter picks up a dish and taps them; when empty, waiters rest on the `notEmpty` bench.",
            whatItIs: "**Why `ReentrantLock` + `Condition` Beats `synchronized`:**\nWith `synchronized`, `wait()` and `notifyAll()` share a single wait-set—waking up *all* waiting threads even when a producer only needs to wake *one* consumer. `ReentrantLock` lets you create two targeted queues (`notFull` and `notEmpty`).\n\n**How It Works Step-by-Step (`CustomBlockingQueue`):**\n1. **Producer Calls `put(item)`:** Acquires `lock`, then runs `while (count == items.length) notFull.await()`. Checking inside a `while` loop (never `if`!) is mandatory because a thread can wake up spuriously or another producer can steal the free slot before it re-acquires the lock.\n2. **Write & Signal Consumers:** Inserts `item` into the circular ring buffer, increments `count`, and calls `notEmpty.signal()` to wake exactly **one** waiting consumer.\n3. **Consumer Calls `take()`:** Acquires `lock`, waits via `while (count == 0) notEmpty.await()`, reads the oldest item, calls `notFull.signal()` to wake one waiting producer, and always unlocks inside `finally`.",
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
            mentalModel: "A master cake recipe keeps the sequence locked—preheat, mix custom batter, bake 30 minutes, add custom frosting—while letting bakers plug in Chocolate or Vanilla batter.",
            whatItIs: "**Before vs. After (ETL Data Parser Example):**\n• **Before:** `CsvImporter` and `JsonImporter` each duplicate identical code to open a file, validate schema, and commit records to PostgreSQL, differing only in how they parse raw lines.\n• **After (Template Method):** Move the shared workflow into an abstract `DataParserTemplate` class and mark `processData()` as `final`.\n\n**How It Works Step-by-Step:**\n1. **Lock the Skeleton (`final processData()`):** The parent enforces the exact sequence: `readRawData()` -> `parse()` -> `validate()` -> `saveToDatabase()`. Marking it `final` guarantees no subclass can reorder or skip validation.\n2. **Defer Only Variable Steps:** `protected abstract void parse()` is left abstract so `CsvParser` parses CSV columns and `JsonParser` parses JSON nodes.\n3. **Hollywood Principle in Action:** Callers invoke `parser.processData()` on the parent, and the parent calls down into the subclass's `parse()` hook when ready.\n\n**Template Method vs. Strategy:** Template Method uses **inheritance** (fixed skeleton chosen at compile time), while Strategy uses **composition** (swapping whole algorithms at runtime).",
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
