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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Single Responsibility Principle (SRP) states a class should have one clear job and only one stakeholder reason to change. Mixing SQL persistence, tax math, and email formatting inside one class creates fragile coupling that breaks unrelated features during edits.",
            mentalModel: "A dedicated chef's knife beats an awkward multi-tool — sharpening the blade never risks breaking the corkscrew.",
            whatItIs: "**How to Spot & Refactor an SRP Violation Step-by-Step:**\n\n1. **Detect Multiple Change Reasons**: Watch for classes importing SQL clients, SMTP mailers, and business calculators together (`OrderGodService`).\n2. **Group Methods by Actor / Stakeholder**: Finance rules change pricing; DevOps changes DB schema; Marketing changes email copy.\n3. **Extract Cohesive Collaborators**: Split into `OrderCalculator` (domain logic), `OrderRepository` (DB persistence), and `NotificationService` (emails).\n4. **Orchestrate Cleanly**: Have a thin application service inject and coordinate those focused classes.",
            whyItExists: "High cohesion makes each class effortless to unit test in isolation, reuse cleanly, and merge without constant Git conflicts.",
            codeDemo: {
              language: "java",
              code: "// ❌ SRP VIOLATION: 3 reasons to change (business logic, DB, email formatting)\npublic class InvoiceService {\n    public void calculateTotal(Invoice inv) { /* math logic */ }\n    public void saveToDatabase(Invoice inv) { /* raw SQL INSERT */ }\n    public void sendEmailNotification(Invoice inv) { /* HTML email template */ }\n}\n\n// ✅ REFACTORED TO SRP: Each class has 1 single responsibility\npublic class InvoiceCalculator {\n    public BigDecimal calculateTotal(Invoice inv) { ... }\n}\n\npublic class InvoiceRepository {\n    public void save(Invoice inv) { ... }\n}\n\npublic class InvoiceNotifier {\n    public void sendNotification(Invoice inv) { ... }\n}"
            },
            tradeoffs: "• **Avoid Over-Fragmentation**: Splitting into dozens of tiny 5-line wrapper files adds indirection — keep tightly coupled steps for one actor cohesive.",
            theyMightAskNext: [
              {
                question: "How does SRP relate to Microservices?",
                answer: "SRP applies at the architectural service level as well: a microservice should model a single business domain capability (e.g. Order Service vs Notification Service vs Payment Service) with one team ownership."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Open/Closed Principle (OCP) states software modules should be open for extension when requirements grow, yet closed to editing battle-tested existing code. Replacing growing switch/if-else chains with Strategy interfaces lets you add behaviors purely by creating new classes.",
            mentalModel: "Like a standard wall outlet: you plug in a lamp, toaster, or charger cleanly without tearing open drywall to rewire house circuits.",
            whatItIs: "**How to Refactor Rigid Branching into OCP Step-by-Step:**\n\n1. **Spot Growing Conditionals**: Look for `switch(type)` or `if/else if` duplicated across pricing, payment, or shipping handlers.\n2. **Extract Common Contract**: Define a focused interface such as `PaymentStrategy.pay(amount)`.\n3. **Encapsulate Each Variant**: Move each branch into its own class (`CardPayment`, `UpiPayment`, `WalletPayment`) annotated for Spring auto-discovery (`Map<String, PaymentStrategy>`).\n4. **Extend Without Touches**: Supporting ApplePay later requires zero edits to existing payment classes.",
            whyItExists: "Editing a 200-line branching method risks breaking existing working flows and forces full regression re-testing.",
            codeDemo: {
              language: "java",
              code: "// ❌ OCP VIOLATION: Every new payment method requires modifying this method!\npublic class PaymentProcessor {\n    public void processPayment(String type, double amount) {\n        if (type.equals(\"CREDIT_CARD\")) { /* charge card */ }\n        else if (type.equals(\"PAYPAL\")) { /* redirect paypal */ }\n        else if (type.equals(\"CRYPTO\")) { /* crypto wallet */ }\n    }\n}\n\n// ✅ OCP IMPLEMENTATION via Strategy Pattern: Open for extension, closed for modification\npublic interface PaymentStrategy {\n    void pay(double amount);\n}\n\n@Component(\"CREDIT_CARD\")\npublic class CreditCardPayment implements PaymentStrategy {\n    public void pay(double amount) { /* specific logic */ }\n}\n\n@Component(\"CRYPTO\")\npublic class CryptoPayment implements PaymentStrategy {\n    public void pay(double amount) { /* specific logic */ }\n}\n\n// Factory auto-injects all strategies via Spring Map:\n@Service\npublic class PaymentService {\n    private final Map<String, PaymentStrategy> strategies;\n    public PaymentService(Map<String, PaymentStrategy> strategies) { this.strategies = strategies; }\n    public void execute(String type, double amount) {\n        strategies.get(type).pay(amount); // Zero switch-case! New payments require ZERO edits here!\n    }\n}"
            },
            tradeoffs: "• **YAGNI Guard**: Don't wrap trivial static 2-branch rules that never change in extra interfaces — apply OCP at true churn points.",
            theyMightAskNext: [
              {
                question: "What design patterns naturally promote OCP?",
                answer: "Strategy Pattern, Factory Method, Decorator Pattern, and Observer Pattern."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Liskov Substitution Principle (LSP) requires every subclass to honor its parent type's behavioral contracts seamlessly anywhere the parent is expected. Modeling Square as a subclass of Rectangle violates LSP because setting a Square's width silently overrides height and breaks caller postconditions.",
            mentalModel: "A wind-up rubber duck looks like a Duck, yet calling `fly()` throws `UnsupportedOperationException` — taxonomy tricks fail behavioral contracts.",
            whatItIs: "**LSP Behavioral Rules & Square-Rectangle Fix Step-by-Step:**\n\n1. **Check Preconditions & Postconditions**: Subclasses must never require stricter inputs, guarantee weaker outputs, or throw unexpected new checked exceptions.\n2. **Why `Square extends Rectangle` Fails**: Caller expects `rect.setWidth(5); rect.setHeight(4); assert area == 20;` — Square returns `16` (`4x4`) silently.\n3. **Verify Empty Stubs**: Throwing `UnsupportedOperationException` in an overridden interface method signals a broken hierarchy.\n4. **Fix via Clean Abstraction**: Implement a shared immutable `Shape { double area(); }` interface with independent `Rectangle` and `Square` types.",
            whyItExists: "Prevents silent polymorphic bugs when factory code passes concrete subtypes into generic business pipelines.",
            codeDemo: {
              language: "java",
              code: "// ❌ LSP VIOLATION: Square extends Rectangle\npublic class Rectangle {\n    protected int width, height;\n    public void setWidth(int w) { this.width = w; }\n    public void setHeight(int h) { this.height = h; }\n    public int getArea() { return width * height; }\n}\n\npublic class Square extends Rectangle {\n    @Override public void setWidth(int w) { this.width = w; this.height = w; } // Unexpected side-effect!\n    @Override public void setHeight(int h) { this.width = h; this.height = h; }\n}\n\n// Client code testing substitution:\nvoid testRectangle(Rectangle r) {\n    r.setWidth(5);\n    r.setHeight(4);\n    assert r.getArea() == 20; // 💥 FAILS FOR SQUARE! Square area is 16!\n}\n\n// ✅ FIX: Prefer composition or common Shape interface without stateful mutations\npublic interface Shape { int getArea(); }"
            },
            tradeoffs: "• **Composition Over Inheritance**: Respecting LSP often eliminates deep inheritance trees in favor of small composed capability interfaces.",
            theyMightAskNext: [
              {
                question: "What are the rules regarding Exceptions under LSP?",
                answer: "A subclass method should NOT throw checked exceptions that are broader or unhandled by the superclass method signature."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Interface Segregation Principle (ISP) states no client should be forced to depend on methods it never calls. Splitting bloated fat interfaces into small role-specific ones prevents classes from writing empty stubs or throwing UnsupportedOperationException.",
            mentalModel: "Splitting an awkward printer-scanner-coffee-maker machine into focused `Printer`, `Scanner`, and `Fax` stations so simple printers aren't forced to brew espresso.",
            whatItIs: "**How to Apply ISP Step-by-Step:**\n\n1. **Detect Fat Interfaces**: Audit interfaces like `Worker { work(); eat(); sleep(); }` or `SmartDevice { print(); scan(); fax(); }`.\n2. **Identify Partial Implementers**: Any class throwing dummy exceptions on half the methods proves the interface is over-bundled.\n3. **Split into Focused Role Contracts**: Break into `Workable`, `Feedable`, `Printable`, and `Scannable`.\n4. **Compose Roles Cleanly**: Humans implement both `Workable` & `Feedable`; Robots implement `Workable` only.",
            whyItExists: "Decouples callers from unnecessary dependencies, preventing harmless edits on one capability from forcing recompilation across unrelated classes.",
            codeDemo: {
              language: "java",
              code: "// ❌ FAT INTERFACE VIOLATION\npublic interface Worker {\n    void work();\n    void eat();\n    void sleep();\n}\n\npublic class RobotWorker implements Worker {\n    public void work() { /* assemble car */ }\n    public void eat() { /* robots don't eat! Empty dummy method */ }\n    public void sleep() { /* robots don't sleep! Empty dummy method */ }\n}\n\n// ✅ REFACTORED TO ISP: Role-based segregated interfaces\npublic interface Workable { void work(); }\npublic interface Feedable { void eat(); }\n\npublic class HumanWorker implements Workable, Feedable {\n    public void work() { ... }\n    public void eat() { ... }\n}\n\npublic class RobotWorker implements Workable {\n    public void work() { ... } // Clean! Only implements what it uses!\n}"
            },
            tradeoffs: "• **Avoid 1-Method Explosion**: Don't turn every getter into its own interface; group cohesive operations commonly used by the same client role.",
            theyMightAskNext: [
              {
                question: "How does the Java Standard Library demonstrate ISP?",
                answer: "Interfaces like `Readable`, `Appendable`, `Closeable`, `AutoCloseable`, and `Serializable` are clean, single-purpose interfaces that can be mixed and matched."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Dependency Inversion Principle (DIP) dictates that high-level business logic must depend on abstract interfaces rather than concrete low-level drivers. Dependency Injection (DI) is the concrete technique of supplying those interface implementations via constructors at runtime.",
            mentalModel: "• **DIP (Rule)**: Appliances plug into a standardized wall socket (interface) rather than soldering into power cables.\n• **DI (Action)**: Plugging the actual cord into the socket from outside.",
            whatItIs: "**How DIP + Constructor DI Decouple Architecture Step-by-Step:**\n\n1. **Remove Concrete `new` Inside Domain Logic**: Never instantiate `new MySqlOrderRepo()` inside `OrderService`.\n2. **Define Port Interface in Domain Layer**: Own `OrderRepository` in core business code rather than leaking JDBC types.\n3. **Invert Low-Level Module Dependency**: Concrete `PostgresOrderRepo` implements the domain `OrderRepository` interface.\n4. **Inject via Constructor**: Receive `OrderRepository` as a `private final` constructor parameter so unit tests drop in mocks trivially.",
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
              language: "java",
              code: "// ❌ DIP VIOLATION: High-level service directly depends on concrete MySQL repository!\npublic class NotificationService {\n    private MySQLUserRepository userRepo = new MySQLUserRepository(); // Tight coupling!\n}\n\n// ✅ DIP + DI BEST PRACTICE\n// 1. Abstraction (owned by business domain):\npublic interface UserRepository {\n    User findById(UUID id);\n}\n\n// 2. High-level service depends ONLY on abstraction:\n@Service\npublic class NotificationService {\n    private final UserRepository userRepo;\n\n    // Dependency Injection via constructor:\n    public NotificationService(UserRepository userRepo) {\n        this.userRepo = userRepo;\n    }\n}\n\n// 3. Low-level infrastructure implements abstraction:\n@Repository\npublic class PostgresUserRepository implements UserRepository { ... }"
            },
            tradeoffs: "• **Boilerplate on Trivial Code**: Adding interfaces when a helper will clearly never have a second implementation or mock adds pointless indirection.",
            theyMightAskNext: [
              {
                question: "What is Inversion of Control (IoC)?",
                answer: "A broader architectural concept where the framework controls the program's execution flow (Hollywood Principle: Don't call us, we'll call you), implemented via DI containers like Spring."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Law of Demeter (Principle of Least Knowledge) says a method should only invoke operations on its own fields, arguments, locally created objects, or itself—never reaching through long chains like `order.getCustomer().getAddress().getCity()`. Such train-wrecks create brittle coupling and frequent null crashes.",
            mentalModel: "Handing cash to a delivery clerk directly instead of reaching into their coat pocket, opening their wallet, and pulling change yourself.",
            whatItIs: "**How to Fix Law of Demeter Violations Step-by-Step:**\n\n1. **Hunt Train-Wreck Getters**: Flag multi-dot navigation digging inside foreign domain objects (`a.getB().getC().getD()`).\n2. **Apply Tell, Don't Ask**: Instead of pulling nested objects out to inspect fields, ask the immediate collaborator directly (`order.getShippingCity()`).\n3. **Encapsulate Structural Changes**: Keep `Address` refactorings inside `Customer` so 50 callers stay untouched.\n4. **Distinguish Fluent Streams / Builders**: Calling `list.stream().filter(...).map(...)` is NOT a violation—each step returns an expected pipeline transformation monad rather than leaking internal guts.",
            whyItExists: "Stops minor internal model refactors from shattering dozens of unrelated services across large codebases.",
            codeDemo: {
              language: "java",
              code: "// ❌ LAW OF DEMETER VIOLATION ('Train Wreck' chaining)\npublic String getCustomerCity(Order order) {\n    return order.getCustomer().getAddress().getCity(); // NullPointer risk & high coupling!\n}\n\n// ✅ FIX via Delegation ('Tell, Don't Ask'):\npublic class Order {\n    private Customer customer;\n    public String getCustomerCity() {\n        return customer.getCity(); // Order delegates to Customer\n    }\n}\npublic class Customer {\n    private Address address;\n    public String getCity() {\n        return address.getCity(); // Customer delegates to Address\n    }\n}\n\n// Client code:\nString city = order.getCustomerCity(); // Clean, encapsulated!"
            },
            tradeoffs: "• **Thin Wrapper Delegation Boilerplate**: Over-applying Tell, Don't Ask across DTO layers can add repetitive forwarding methods on container models.",
            theyMightAskNext: [
              {
                question: "What does Tell, Don't Ask mean?",
                answer: "Instead of querying an object's internal state and making decisions on its behalf, tell the object what you want it to do and let it manage its own internal state."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Build thread-safe Java Singletons cleanly with Enum Singletons (reflection-proof and serialization-safe), Bill Pugh static holder classes (lazy with zero sync locks), or Double-Checked Locking. In Double-Checked Locking, `volatile` prevents JVM instruction reordering from exposing half-initialized instances.",
            mentalModel: "Without `volatile`, locking the bakery kitchen stops two chefs from baking two cakes—yet instruction reordering could place a frosted hollow box onto the display counter before baking finishes.",
            whatItIs: "**Why Double-Checked Locking Needs `volatile` Step-by-Step:**\n\n1. **Unsynchronized Fast Read Check**: `if (instance == null)` avoids slow synchronization locks on 99.99% of reads once initialized.\n2. **Synchronized Lock + Second Check**: Only on cold start enter `synchronized (Singleton.class)` and re-check `if (instance == null)`.\n3. **Why `volatile` Prevents Half-Built Reads**: `new Singleton()` compiles into 3 steps (`1. allocate memory`, `2. run constructor`, `3. assign reference`). Without `volatile`, the JVM can swap steps 2 and 3, letting Thread B read a non-null yet half-constructed object!\n4. **Simpler Preferred Modern Alternatives**: Use **Enum Singleton** (`INSTANCE`) for JVM-guaranteed reflection/serialization safety, or **Bill Pugh** nested static `Holder` class for lazy lock-free load.",
            whyItExists: "Shared registries, config caches, and pools require safe once-only initialization under heavy multi-threaded startup bursts.",
            codeDemo: {
              language: "java",
              code: "// Approach 1: Double-Checked Locking (Classic Interview Question)\npublic class DclSingleton {\n    // VOLATILE IS MANDATORY to prevent instruction reordering!\n    private static volatile DclSingleton instance;\n    private DclSingleton() {}\n\n    public static DclSingleton getInstance() {\n        if (instance == null) { // 1st check (no locking)\n            synchronized (DclSingleton.class) {\n                if (instance == null) { // 2nd check (with lock)\n                    instance = new DclSingleton(); \n                    // Without volatile, bytecode: 1. Alloc memory -> 2. Assign reference -> 3. Init ctor\n                    // Thread B could see non-null instance before ctor finishes!\n                }\n            }\n        }\n        return instance;\n    }\n}\n\n// Approach 2: Bill Pugh Holder (Elegantly Lazy & Thread-Safe)\npublic class BillPughSingleton {\n    private BillPughSingleton() {}\n    private static class Holder {\n        private static final BillPughSingleton INSTANCE = new BillPughSingleton();\n    }\n    public static BillPughSingleton getInstance() {\n        return Holder.INSTANCE; // Class loaded only when called!\n    }\n}\n\n// Approach 3: Enum Singleton (Effective Java Recommendation - Immune to reflection/serialization attacks)\npublic enum EnumSingleton {\n    INSTANCE;\n    public void doWork() { ... }\n}"
            },
            tradeoffs: "• **Global Mutable State Anti-Pattern**: Manual static Singletons hide dependencies and hurt mock testing — prefer **Spring `@Service` singletons** injected via constructors.",
            theyMightAskNext: [
              {
                question: "How can reflection break a private constructor Singleton?",
                answer: "Using `constructor.setAccessible(true)` to instantiate a new instance. Defend by throwing an exception inside the constructor if an instance already exists, or use Enum singletons (the JVM prevents reflection instantiation on Enums)."
              }
            ],
            usedInProduction: "Enum singletons are used for shared lookup registries; Spring IoC singletons power 99% of business service beans.",
            relatedTopics: ["Java Memory Model", "Spring Bean Scopes", "Factory Method"]
          }
        },
        {
          id: "lld-create-2",
          question: "How does the Factory Method Pattern work and how does it decouple object creation from client code?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Factory Method encapsulates object instantiation behind a creator interface or method so subclasses decide which concrete product class to build. Callers depend purely on the product interface, decoupling business logic from hardcoded `new ConcreteClass()` calls.",
            mentalModel: "Ordering an economy rental car at the counter: you receive standard keys and drive cleanly without stepping onto the factory floor to pick Sedans vs Hybrids.",
            whatItIs: "**How Factory Method Decouples Creation Step-by-Step:**\n\n1. **Extract Common Product Interface**: Define `Notification { void send(String msg); }` implemented by `EmailNotification` and `SmsNotification`.\n2. **Create Factory Interface / Method**: Expose `Notification create(ChannelType type)` (or abstract subclass override `createTransport()`).\n3. **Hide Instantiation Details**: Centralize constructor arguments, pooling, or fallback selection inside the factory.\n4. **Inject Only Interface into Callers**: Business code calls `factory.create(channel).send(msg)` cleanly.",
            whyItExists: "Scattering `new SmsClient(apiKey, region)` across 40 controllers locks code to one concrete provider.",
            codeDemo: {
              language: "java",
              code: "// Product Interface\npublic interface Notification {\n    void send(String message);\n}\n\npublic class EmailNotification implements Notification {\n    public void send(String msg) { /* Send via SMTP */ }\n}\npublic class SmsNotification implements Notification {\n    public void send(String msg) { /* Send via Twilio */ }\n}\n\n// Factory Method Pattern\npublic class NotificationFactory {\n    public Notification createNotification(String channel) {\n        if (channel == null || channel.isEmpty()) return null;\n        return switch (channel.toUpperCase()) {\n            case \"EMAIL\" -> new EmailNotification();\n            case \"SMS\" -> new SmsNotification();\n            default -> throw new IllegalArgumentException(\"Unknown channel: \" + channel);\n        };\n    }\n}"
            },
            tradeoffs: "• **Extra Class Overhead**: Adds interfaces/subclasses overkill for stable simple objects whose constructors never vary.",
            theyMightAskNext: [
              {
                question: "How does Factory Method differ from Abstract Factory?",
                answer: "Factory Method creates ONE product using a single method or subclass. Abstract Factory is a factory of factories: it creates FAMILIES of related products (e.g. MacButton + MacCheckbox vs WindowsButton + WindowsCheckbox) without specifying their concrete classes."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Builder Pattern constructs complex objects with many optional parameters step-by-step via readable fluent method chaining before locking an immutable instance inside `build()`. It removes error-prone telescoping constructors and centralizes cross-field validation.",
            mentalModel: "Building a custom sandwich along a counter (`withBread().withCheese().build()`) instead of shouting 15 positional flags in one breath.",
            whatItIs: "**How Immutable Validation Builders Execute Step-by-Step:**\n\n1. **Make Product Immutable**: Make target fields `private final` and keep constructor private taking the Builder.\n2. **Provide Required Args in `Builder(...)`**: Accept mandatory parameters in the `Builder` constructor so impossible half-empty builders fail at compile time.\n3. **Chain Optional Setters**: Each fluent method (`.timeout(5000)`, `.retry(3)`) stores values on the builder and returns `this`.\n4. **Validate Cross-Field Rules in `build()`**: Check invariants (e.g. `endDate.isAfter(startDate)`) once before instantiating the immutable object.",
            whyItExists: "Constructors like `new User(id, name, null, null, true, 0, null)` invite subtle parameter-swap bugs across matching primitive types.",
            codeDemo: {
              language: "java",
              code: "public class UserProfile {\n    private final String username; // Immutable\n    private final String email;\n    private final int age;\n\n    private UserProfile(Builder builder) {\n        this.username = builder.username;\n        this.email = builder.email;\n        this.age = builder.age;\n    }\n\n    public static class Builder {\n        private String username;\n        private String email;\n        private int age;\n\n        public Builder username(String username) { this.username = username; return this; }\n        public Builder email(String email) { this.email = email; return this; }\n        public Builder age(int age) { this.age = age; return this; }\n\n        public UserProfile build() {\n            // Centralized Validation before object instantiation\n            if (username == null || username.isBlank()) throw new IllegalStateException(\"Username required\");\n            if (age < 18) throw new IllegalStateException(\"User must be 18+\");\n            return new UserProfile(this);\n        }\n    }\n}"
            },
            tradeoffs: "• **Boilerplate Cost**: Doubles class code verbally — use Lombok `@Builder` carefully (adding custom `build()` validation when invariants matter) or Java 17 Records for small aggregates.",
            theyMightAskNext: [
              {
                question: "Can a Builder return different concrete subclasses based on configuration?",
                answer: "Yes, the `build()` method can inspect configured parameters and return different polymorphic implementations of an interface."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Prototype creates new instances by copying an initialized template object rather than rebuilding from scratch. Shallow copies share nested object references (risking shared mutation side effects), while Deep copies clone the full nested graph independently.",
            mentalModel: "• **Shallow Copy**: Photocopying a sheet containing a shared Google Doc URL—editing the linked doc changes it for everyone.\n• **Deep Copy**: Downloading and printing full offline snapshots of all linked sheets.",
            whatItIs: "**How Prototype Cloning Works Safely Step-by-Step:**\n\n1. **Pre-Build Expensive Prototype Once**: Parse heavy configs, game meshes, or DB rules into one reusable template object.\n2. **Copy Primitives + Graph Safely**: Avoid Java's broken `Object.clone()`; implement explicit **Copy Constructors** (`new GameUnit(existing)`) or copy factories.\n3. **Duplicate Mutable Children**: Explicitly deep-clone lists and nested mutable fields (`this.tags = new ArrayList<>(other.tags)`).\n4. **Customize Differing Fields**: Tweak only `(x, y)` coordinates or name on the freshly cloned object.",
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
                question: "How do you achieve deep copying of complex cyclic object graphs?",
                answer: "Use JSON/Kryo serialization, or recursive copy constructors with an identity map tracking already-visited objects to prevent infinite recursion."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Object Pool maintains a bounded cache of expensive pre-warmed resources—such as JDBC connections, Netty byte buffers, or OS threads—that clients borrow and return rather than repeatedly allocating and destroying.",
            mentalModel: "Renting bowling shoes at the counter instead of manufacturing brand-new shoes for every bowler and throwing them in the trash 60 minutes later.",
            whatItIs: "**How High-Concurrency Object Pools Operate Step-by-Step:**\n\n1. **Pre-Warm Minimum Idle Objects**: Allocate costly TCP/TLS sockets (`minIdle = 10`) on startup before first traffic arrives.\n2. **Borrow Lock-Free (`acquire()`)**: Hand out a healthy free object (HikariCP checks `ThreadLocal` lock-free lists via `ConcurrentBag` first) or block up to `connectionTimeout`.\n3. **Reset & Validate Health**: Check liveness quickly (`keepalive` / `isValid`) so stale dead TCP sockets never reach business code.\n4. **Return Cleanly (`close()` Wrapper)**: `try-with-resources` calls proxy `close()`, resetting autoCommit/state and returning the object to the pool rather than tearing down the TCP socket.",
            whyItExists: "Establishing a fresh TLS DB handshake costs `20–50ms` and memory spikes; borrowing warm pooled handles finishes in microseconds.",
            codeDemo: {
              language: "java",
              code: "// Conceptual Generic Object Pool using BlockingQueue\npublic class GenericObjectPool<T> {\n    private final BlockingQueue<T> pool;\n    private final Supplier<T> creator;\n\n    public GenericObjectPool(int size, Supplier<T> creator) {\n        this.pool = new ArrayBlockingQueue<>(size);\n        this.creator = creator;\n        for (int i = 0; i < size; i++) pool.offer(creator.get());\n    }\n\n    public T acquire() throws InterruptedException {\n        return pool.take(); // Blocks if pool is empty\n    }\n\n    public void release(T object) {\n        if (object != null) pool.offer(object); // Returns to pool\n    }\n}"
            },
            tradeoffs: "• **Leak Exhaustion Risk**: Forgetting `try-with-resources` leaks borrowed slots permanently unless `leakDetectionThreshold` reclaims zombie handles.",
            theyMightAskNext: [
              {
                question: "How does HikariCP achieve faster connection pooling than Apache DBCP?",
                answer: "Using `ConcurrentBag` (lock-free thread-local caching of connections), bytecode-level micro-optimizations, and `FastList` to eliminate `ArrayList` bounds checks."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use Factory Method to build one single abstract product type cleanly. Use Abstract Factory when the system needs entire matching families of co-dependent products—guaranteeing components from Windows vs Mac UI kits or AWS vs GCP cloud SDKs never accidentally mismatch.",
            mentalModel: "Ordering an entire matching Modern Furniture Room Set (`Glass Table + Mesh Chair`) from one factory rather than mismatching a Victorian table with a neon gaming chair.",
            whatItIs: "**Factory Method vs Abstract Factory Structure Step-by-Step:**\n\n1. **Define Product Family Interfaces**: E.g., `CloudStorage` + `CloudQueue` + `SecretsClient`.\n2. **Create Abstract Factory Contract**: `interface CloudInfraFactory { CloudStorage storage(); CloudQueue queue(); }`.\n3. **Implement Cohesive Concrete Families**: `AwsFactory` returns S3 + SQS together; `GcpFactory` returns GCS + Pub/Sub together.\n4. **Bind Factory Once at Boot**: App business code injects `CloudInfraFactory`, remaining 100% blind to AWS vs GCP classes.",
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
                question: "How does Spring use Abstract Factory?",
                answer: "`BeanFactory` acts as an Abstract Factory producing beans of various types across different scopes."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Adapter Pattern wraps an incompatible third-party or legacy class to match your application's clean domain interface. Unlike rewriting callers when swapping SDKs, you write one thin translation wrapper mapping requests and responses cleanly.",
            mentalModel: "A $10 travel power adapter lets your US 2-prong laptop plug cleanly into a UK 3-pin hotel outlet without rewiring either your laptop or the hotel.",
            whatItIs: "**How Object Adapter Translation Works Step-by-Step:**\n\n1. **Define Clean Domain Port**: Your checkout depends strictly on `PaymentGateway { Receipt charge(Money amount); }`.\n2. **Wrap Incompatible Vendor SDK**: Third-party Stripe/Legacy XML uses `StripeApi.createCharge(long cents, String currency)`.\n3. **Implement Adapter with Composition**: `StripePaymentAdapter implements PaymentGateway` holds `StripeApi` privately, translates `Money -> cents`, maps vendor exceptions into domain errors, and returns `Receipt`.\n4. **Swap Providers Seamlessly**: Changing gateways means adding `AdyenAdapter` with zero edits to checkout services.",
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
                question: "How does Adapter differ from Facade?",
                answer: "Adapter makes an existing interface WORK with an incompatible expected interface (1-to-1 translation). Facade defines a SIMPLIFIED high-level interface over a complex subsystem of many classes."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Decorator Pattern attaches new responsibilities dynamically at runtime by wrapping an object inside layers sharing the same interface. It avoids combinatorial subclass explosion when stacking combinations like encryption, compression, buffering, and logging.",
            mentalModel: "Customizing coffee dynamically: wrap `BaseEspresso` with `MilkDecorator(CaramelDecorator(BaseEspresso))` instead of baking 32 static subclasses.",
            whatItIs: "**How Recursive Decorators Execute Step-by-Step:**\n\n1. **Share Common Interface**: Component (`DataSource`) and all Decorators implement `writeData(byte[])` and `readData()`.\n2. **Store Wrapped Component Reference**: Base `DataSourceDecorator` wraps a `protected DataSource wrappee` passed via constructor.\n3. **Intercept Before / After Delegation**: `EncryptionDecorator` encrypts bytes first -> delegates `wrappee.writeData(...)`; `CompressionDecorator` compresses first -> delegates.\n4. **Compose Arbitrary Runtime Stacks**: Clients stack `new Encryption(new Compression(new FileDataSource()))` cleanly.",
            whyItExists: "Combining just 5 toggleable behaviors via static inheritance requires up to `2^5 = 32` rigid subclasses.",
            codeDemo: {
              language: "java",
              code: "// Base Component Interface\npublic interface Coffee {\n    double getCost();\n    String getDescription();\n}\npublic class SimpleCoffee implements Coffee {\n    public double getCost() { return 2.0; }\n    public String getDescription() { return \"Coffee\"; }\n}\n\n// Abstract Decorator\npublic abstract class CoffeeDecorator implements Coffee {\n    protected final Coffee decoratedCoffee;\n    public CoffeeDecorator(Coffee coffee) { this.decoratedCoffee = coffee; }\n    public double getCost() { return decoratedCoffee.getCost(); }\n    public String getDescription() { return decoratedCoffee.getDescription(); }\n}\n\n// Concrete Decorator\npublic class MilkDecorator extends CoffeeDecorator {\n    public MilkDecorator(Coffee coffee) { super(coffee); }\n    @Override public double getCost() { return super.getCost() + 0.5; }\n    @Override public String getDescription() { return super.getDescription() + \", Milk\"; }\n}\n\n// Usage: Nesting decorators dynamically at runtime!\nCoffee myOrder = new MilkDecorator(new SimpleCoffee()); // Cost: 2.50"
            },
            tradeoffs: "• **Deep Stack Debugging & Identity**: Nesting 8 wrappers obscures stack traces and breaks `instanceof` or object identity checks against inner classes.",
            theyMightAskNext: [
              {
                question: "Where is the Decorator Pattern used in Java standard library?",
                answer: "The `java.io` stream hierarchy: `new BufferedReader(new InputStreamReader(new FileInputStream(\"data.txt\")))`."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Both Proxy and Decorator wrap a target object behind the same interface, yet serve opposite intents: Decorator stacks extra dynamic features onto an existing object passed in by the client, whereas Proxy intercepts and controls access (auth, lazy init, caching, remote RPC).",
            mentalModel: "• **Decorator**: Adding whipped cream and caramel syrup onto an ice cream cone.\n• **Proxy**: VIP bodyguard checking badges at the door before letting anyone speak to the celebrity inside.",
            whatItIs: "**Core Proxy Variants & How Access Control Works Step-by-Step:**\n\n1. **Protection Proxy**: Intercepts method call, verifies JWT/roles (e.g. `@PreAuthorize`), and throws `AccessDeniedException` before delegating.\n2. **Virtual (Lazy) Proxy**: Delays loading heavy 50MB files or DB child associations (`Hibernate Lazy Proxy`) until a getter is invoked.\n3. **Caching / Smart Proxy**: Checks Redis cache first and triggers logging, metrics, or `@Transactional` boundaries around the real target (`Spring AOP CGLIB`).\n4. **Remote Proxy**: Stub object transparently serializing parameters over gRPC/HTTP to a remote server.",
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
                question: "How does Spring Framework use Dynamic Proxies?",
                answer: "Spring wraps beans in JDK Dynamic Proxies (for interface-based beans) or CGLIB proxies (for class-based beans) to intercept method calls for `@Transactional`, `@Async`, and `@Secured`."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Facade Pattern exposes a clean, simplified high-level method over a complex multi-class subsystem. Clients make one readable call instead of coordinating initialization order, error cleanup, and wiring across a dozen internal classes.",
            mentalModel: "Pressing Watch Movie on a universal remote turns on the projector, lowers the screen, switches HDMI, and dims lights in sequence with one button.",
            whatItIs: "**How Facade Simplifies Multi-Service Orchestration:**\n\n1. **Identify Multi-Step Client Friction**: Every caller placing an order repeats `Inventory.reserve()`, `Tax.compute()`, `Payment.charge()`, and `Email.notify()`.\n2. **Create Orchestrating Facade**: Expose a clean `OrderPlacementFacade.placeOrder(cart)` handling sequence, compensating rollbacks, and logging.\n3. **Leave Low-Level Access Open**: Power users can still call internal subsystem classes directly when specialized behavior is needed.",
            whyItExists: "Lowers cognitive load, removes duplicated workflow boilerplate across callers, and isolates UI/controllers from subsystem refactors.",
            codeDemo: {
              language: "java",
              code: "// Complex Subsystem Classes\nclass AudioCodec { void decode() {} }\nclass VideoCodec { void compress() {} }\nclass BitrateOptimizer { void optimize() {} }\n\n// Facade providing simple 1-line API for clients\npublic class VideoConverterFacade {\n    public File convertVideo(String filename, String format) {\n        AudioCodec audio = new AudioCodec();\n        VideoCodec video = new VideoCodec();\n        BitrateOptimizer opt = new BitrateOptimizer();\n        \n        audio.decode();\n        video.compress();\n        opt.optimize();\n        return new File(filename + \".\" + format);\n    }\n}\n\n// Client usage: Simple & clean\nVideoConverterFacade converter = new VideoConverterFacade();\nFile mp4 = converter.convertVideo(\"vacation.mov\", \"mp4\");"
            },
            tradeoffs: "• **Watch for God Facades**: Do not dump unrelated methods from 15 domains into one monolithic `AppFacade` — split cohesive facades per subdomain.",
            theyMightAskNext: [
              {
                question: "How does SLF4J act as a Facade?",
                answer: "SLF4J (Simple Logging Facade for Java) is a facade that provides a standard logging interface (`Logger.info()`), routing calls to underlying logging engines like Logback, Log4j2, or java.util.logging."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Composite Pattern organizes objects into recursive tree hierarchies so clients call the exact same operations identically on individual leaves and nested containers.",
            mentalModel: "Right-clicking Get Folder Size on your desktop computes recursively whether the selection is one tiny text file (Leaf) or a folder holding 50 nested subfolders (Composite).",
            whatItIs: "**How Composite Trees Eliminate `instanceof` Branching:**\n\n1. **Define Common Component Interface**: Both Leaf and Container implement `FileSystemNode { long getSize(); }`.\n2. **Implement Leaf**: `FileNode` returns its direct `sizeBytes`.\n3. **Implement Composite Container**: `DirectoryNode` holds `List<FileSystemNode> children`, and its `getSize()` recursively sums `child.getSize()`.\n4. **Uniform Client Calls**: Calling `root.getSize()` traverses arbitrary nesting cleanly with zero `if (node instanceof Directory)` checks.",
            whyItExists: "Essential for modeling recursive part-whole structures like directory trees, UI view hierarchies, org charts, and expression ASTs.",
            codeDemo: {
              language: "java",
              code: "// Component\npublic interface FileSystemItem {\n    long getSize();\n    void print(String indent);\n}\n\n// Leaf\npublic class FileItem implements FileSystemItem {\n    private final String name;\n    private final long size;\n    public FileItem(String name, long size) { this.name = name; this.size = size; }\n    public long getSize() { return size; }\n    public void print(String indent) { System.out.println(indent + \"- File: \" + name); }\n}\n\n// Composite (Holds children)\npublic class DirectoryItem implements FileSystemItem {\n    private final String name;\n    private final List<FileSystemItem> children = new ArrayList<>();\n    public DirectoryItem(String name) { this.name = name; }\n    public void add(FileSystemItem item) { children.add(item); }\n\n    public long getSize() {\n        return children.stream().mapToLong(FileSystemItem::getSize).sum(); // Recursive calculation!\n    }\n    public void print(String indent) {\n        System.out.println(indent + \"+ Directory: \" + name);\n        children.forEach(c -> c.print(indent + \"  \"));\n    }\n}"
            },
            tradeoffs: "• **Weak Compile-Time Child Restrictions**: A general `Component` list accepts any child unless runtime validation restricts leaf/container rules.",
            theyMightAskNext: [
              {
                question: "What UI architectures rely on the Composite Pattern?",
                answer: "DOM tree in HTML browsers, UI component hierarchies in React/Swing/Flutter (where a `Container` can hold buttons, text, or nested containers)."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Flyweight Pattern cuts massive memory footprints by sharing immutable Intrinsic State across hundreds of thousands of objects while passing lightweight varying Extrinsic State as method arguments at render or compute time.",
            mentalModel: "Rendering 1,000,000 forest trees in a game: keep ONE shared 50MB pine texture/mesh model (Intrinsic), and pass cheap `(x, y, scale)` coordinates (Extrinsic) at draw calls.",
            whatItIs: "**How Flyweight Saves Gigabytes of RAM Step-by-Step:**\n\n1. **Split State Cleanly**: Separate heavy constant data (**Intrinsic**: glyph font bitmap, 3D mesh, terrain tile texture) from unique per-instance coordinates (**Extrinsic**: `(x, y)`).\n2. **Create Immutable Flyweight**: Mark shared fields `final` with zero setters so shared copies never corrupt peers.\n3. **Serve via Flyweight Factory Cache**: Cache shared objects in a `ConcurrentHashMap` keyed by type (`TreeFactory.getTreeType(\"Oak\")`).\n4. **Pass Extrinsic Args at Execution**: Lightweight coordinate objects pass `(x, y)` into `sharedTree.draw(canvas, x, y)`.",
            whyItExists: "Prevents instant `OutOfMemoryError` when rendering millions of fine-grained text glyphs, map markers, or particle effects.",
            codeDemo: {
              language: "java",
              code: "// Intrinsic Shared State (Heavy, Immutable)\npublic record TreeType(String name, String color, byte[] texture3D) {\n    public void draw(int x, int y) {\n        // Uses intrinsic texture + extrinsic x, y coordinates\n        System.out.println(\"Drawing \" + name + \" at (\" + x + \",\" + y + \")\");\n    }\n}\n\n// Flyweight Factory ensuring instances are shared\npublic class TreeFactory {\n    private static final Map<String, TreeType> types = new HashMap<>();\n    public static TreeType getTreeType(String name, String color, byte[] texture) {\n        return types.computeIfAbsent(name, k -> new TreeType(name, color, texture));\n    }\n}\n\n// Extrinsic Context (Lightweight)\npublic class Tree {\n    private int x, y;\n    private TreeType type; // Shared reference!\n    public Tree(int x, int y, TreeType type) { this.x = x; this.y = y; this.type = type; }\n    public void render() { type.draw(x, y); }\n}"
            },
            tradeoffs: "• **RAM vs CPU & Complexity Trade-Off**: Only use past `100,000+` heavy objects; computing extrinsic contexts adds CPU indirection.",
            theyMightAskNext: [
              {
                question: "How does Java use Flyweight in core classes?",
                answer: "`Integer.valueOf(int)` caches integer objects between -128 and 127; Java String Interning (`String.intern()`) shares identical string literals in the JVM String Pool."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Strategy Pattern encapsulates a family of interchangeable algorithms behind one interface so clients can swap approaches at runtime. While structurally similar to State, Strategy lets external clients pick an independent algorithm (such as FedEx vs UPS shipping), whereas State transitions internally across lifecycle stages.",
            mentalModel: "• **Strategy**: Picking Subway vs Bike vs Car to commute — choices stay independent.\n• **State**: Water turning dynamically into Ice -> Liquid -> Steam as temperature crosses thresholds.",
            whatItIs: "**How Strategy Composes Runtime Algorithms Step-by-Step:**\n\n1. **Define Strategy Interface**: `RouteStrategy { Route calculate(Point a, Point b); }`.\n2. **Build Independent Concrete Implementations**: `FastestDriveStrategy`, `ScenicBikeStrategy`, `AvoidTollsStrategy`.\n3. **Inject or Switch in Context**: Context holds `private RouteStrategy strategy` and delegates calls directly.\n4. **Swap Dynamically**: Client flips `navigator.setStrategy(new BikeStrategy())` cleanly without modifying navigator code.",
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
              language: "java",
              code: "// Strategy Interface\npublic interface RouteStrategy {\n    Route buildRoute(Point start, Point end);\n}\npublic class WalkingRouteStrategy implements RouteStrategy { ... }\npublic class DrivingRouteStrategy implements RouteStrategy { ... }\npublic class PublicTransitRouteStrategy implements RouteStrategy { ... }\n\n// Context\npublic class Navigator {\n    private RouteStrategy strategy;\n    public void setStrategy(RouteStrategy strategy) { this.strategy = strategy; }\n    public Route calculate(Point a, Point b) {\n        return strategy.buildRoute(a, b); // Swappable at runtime!\n    }\n}"
            },
            tradeoffs: "• **Client Must Understand Choices**: Callers must know enough about concrete strategies to choose the appropriate one.",
            theyMightAskNext: [
              {
                question: "How does Strategy compare with Template Method?",
                answer: "Strategy uses object COMPOSITION to swap an entire algorithm at runtime. Template Method uses INHERITANCE to let subclasses override specific steps of an algorithm while keeping the overarching skeleton fixed."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Observer Pattern builds a one-to-many publish-subscribe notification mechanism where subjects notify all registered listeners automatically on state changes. Prevent the classic Lapsed Listener memory leak using explicit unsubscribe hooks, WeakReferences (`WeakHashMap`), or managed event bus lifecycles.",
            mentalModel: "Subscribing to a YouTube channel: creators broadcast uploads to all subscribers automatically, yet closing an app window without unsubscribing leaves zombie references pinned unless cleared.",
            whatItIs: "**Safe Observer Lifecycle & Leak Prevention Step-by-Step:**\n\n1. **Define Listener Contract**: `EventListener { void onEvent(Event e); }`.\n2. **Maintain Thread-Safe Subscriber Registry**: Subjects keep `CopyOnWriteArrayList` (or `ConcurrentHashMap.newKeySet()`).\n3. **Prevent Lapsed Listener Memory Leaks**: Because subjects hold strong list references, UI screens/controllers discarded by clients never get Garbage Collected! Wrap ephemeral observers in `WeakReference` or enforce `AutoCloseable` unsubscribe.\n4. **Decouple Slow Observers Async**: Dispatch notifications onto background thread pools / queues so one slow email listener never blocks transaction commits.",
            whyItExists: "Decouples core publishers (`OrderPlaced`) cleanly from analytics, loyalty points, inventory, and email handlers.",
            codeDemo: {
              language: "java",
              code: "public interface StockObserver {\n    void onPriceUpdate(String stock, double price);\n}\n\npublic class StockTicker {\n    // Strong reference list can cause memory leaks if listeners never unsubscribe!\n    // Set<StockObserver> observers = Collections.newSetFromMap(new WeakHashMap<>());\n    private final List<StockObserver> observers = new CopyOnWriteArrayList<>();\n\n    public void register(StockObserver o) { observers.add(o); }\n    public void unregister(StockObserver o) { observers.remove(o); }\n\n    public void updatePrice(String stock, double price) {\n        for (StockObserver o : observers) {\n            o.onPriceUpdate(stock, price); // Notify all registered observers\n        }\n    }\n}"
            },
            tradeoffs: "• **Hidden Side-Effect Chains**: Cascading synchronous listeners make execution order unpredictable and stack debugging harder.",
            theyMightAskNext: [
              {
                question: "What is the difference between Push and Pull observer models?",
                answer: "Push passes all detailed event data directly in the callback parameters (`update(temp, humidity, pressure)`). Pull passes only a reference to the subject, letting observers fetch only the specific fields they care about."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The State Pattern replaces tangled multi-hundred-line switch statements in Finite State Machines by encapsulating each distinct state—and its valid outgoing transitions—into an independent polymorphic class.",
            mentalModel: "A smartphone power button acts completely differently depending on internal state (`ScreenOff` wakes phone; `Ringing` silences call; `Locked` turns screen dark).",
            whatItIs: "**How State Pattern Builds Clean FSMs Step-by-Step:**\n\n1. **Identify Events & States**: E.g., Vending Machine states (`Idle`, `HasMoney`, `Dispensing`) handling `insertCoin()`, `selectItem()`, `dispense()`.\n2. **Create Common `State` Interface**: Every state implements all valid/invalid user events.\n3. **Delegate From Context**: `VendingMachine` simply delegates `currentState.selectItem(this)` instead of switching on an enum.\n4. **Transition Cleanly**: Each concrete state either handles the event and transitions (`context.setState(dispensingState)`) or rejects invalid transitions gracefully (`Already dispensed!`).",
            whyItExists: "Adding a new state (like `REFUNDING` or `OUT_OF_STOCK`) stops forcing brittle edits across 20 separate `switch(state)` blocks.",
            codeDemo: {
              language: "java",
              code: "// State Interface\npublic interface OrderState {\n    void pay(OrderContext ctx);\n    void ship(OrderContext ctx);\n    void cancel(OrderContext ctx);\n}\n\npublic class CreatedState implements OrderState {\n    public void pay(OrderContext ctx) {\n        System.out.println(\"Payment processed.\");\n        ctx.setState(new PaidState()); // Transition to next state!\n    }\n    public void ship(OrderContext ctx) { throw new IllegalStateException(\"Cannot ship unpaid order!\"); }\n    public void cancel(OrderContext ctx) { ctx.setState(new CancelledState()); }\n}\n\npublic class PaidState implements OrderState {\n    public void pay(OrderContext ctx) { throw new IllegalStateException(\"Already paid!\"); }\n    public void ship(OrderContext ctx) { ctx.setState(new ShippedState()); }\n    public void cancel(OrderContext ctx) { /* trigger refund */ ctx.setState(new RefundedState()); }\n}"
            },
            tradeoffs: "• **Class Count Growth**: Don't build 6 state classes for a trivial 2-state boolean toggle — reserve State Pattern for complex multi-event transition machines.",
            theyMightAskNext: [
              {
                question: "Where should state transitions be defined: in the Context or in the Concrete States?",
                answer: "If transitions are fixed and sequential, states transitioning themselves promotes autonomy. If transitions are dynamic or driven by external business rules, managing transitions in the Context or an orchestrator is cleaner."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Command Pattern wraps a method invocation—target receiver, method, and arguments—into an autonomous Command object with `execute()` and `undo()`. Reifying actions as objects lets systems queue tasks, log audit trails, retry failures, and power multi-level Undo/Redo stacks.",
            mentalModel: "Waiter paper order tickets:\n• Turning a verbal dinner request into a physical slip lets the kitchen queue it, prioritize VIP slips, log it, or cancel it before plating.",
            whatItIs: "**How Command + Undo Stacks Work Step-by-Step:**\n\n1. **Encapsulate Action Interface**: Declare `Command { void execute(); void undo(); }`.\n2. **Capture Inverse State Inside Concrete Command**: E.g. `DeleteTextCommand` records deleted substring + caret offset during `execute()` so `undo()` reinserts it cleanly.\n3. **Maintain Undo & Redo Stacks in Invoker**: Invoker pushes executed commands onto `Deque<Command> undoStack` (clearing `redoStack` on new edits).\n4. **Combine with Memento When Inverse Math Is Hard**: For heavy state transforms (like blur filter on pixels), store compact pre-action snapshots via **Memento Pattern**.",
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
                question: "How does Command Pattern relate to the Memento Pattern?",
                answer: "The Command pattern encapsulates the action to be performed, while the Memento pattern captures and externalizes an object's internal state snapshot without violating encapsulation, often used together for undo history."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Chain of Responsibility routes a request sequentially through decoupled handler objects where each step can process, enrich, forward down the chain, or short-circuit immediately—powering HTTP middleware pipelines, Spring Security filters, and multi-level approval workflows.",
            mentalModel: "Airport security gates: Boarding Pass Check -> Baggage X-Ray -> Passport Customs. Any checkpoint can reject immediately without bothering later stations.",
            whatItIs: "**How Filter Pipelines Execute Step-by-Step:**\n\n1. **Define Handler Contract**: `Handler { setNext(Handler next); handle(Context ctx); }` (or Servlet `doFilter(req, res, chain)`).\n2. **Perform Focused Single Check**: `RateLimitHandler` checks Redis quota; `JwtAuthHandler` validates signature & sets user context.\n3. **Short-Circuit or Forward**: On invalid token, return `401 Unauthorized` immediately; if valid, invoke `next.handle(ctx)`.\n4. **Execute Post-Processing on Unwind**: Like Servlet filters, steps after `chain.doFilter()` run on the return trip (`response timing / compression`).",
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
                question: "How do Spring Security Filters implement Chain of Responsibility?",
                answer: "Via `SecurityFilterChain`: requests flow through `CorsFilter`, `CsrfFilter`, `JwtAuthFilter`, and `AuthorizationFilter`, each invoking `filterChain.doFilter(request, response)`."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Implement a bounded Producer-Consumer queue cleanly with a `ReentrantLock` paired with two separate `Condition` queues—`notFull` for blocked producers and `notEmpty` for blocked consumers—guarding waits inside `while` loops against spurious wakeups.",
            mentalModel: "A restaurant pass counter with 10 slots:\n• When all 10 slots are full, chefs nap on `notFull`; waiters picking up a plate tap `notFull.signal()` and vice versa.",
            whatItIs: "**How `ArrayBlockingQueue` Concurrency Works Step-by-Step:**\n\n1. **Acquire Mutual Exclusion Lock**: Producer calls `lock.lockInterruptibly()` before inspecting circular ring count.\n2. **Guard Condition in `while` Loop**: `while (count == items.length) notFull.await();` *(NEVER use `if`, preventing spurious wakeups or stolen slots!)*.\n3. **Enqueue & Advance Tail Index**: Place element at `putIndex`, wrap circular modulo, increment `count`.\n4. **Targeted Signal (`signal()`, Not `signalAll()`)**: Wake exactly **one** waiting consumer via `notEmpty.signal()` instead of waking 50 threads unnecessarily.\n5. **Always Unlock in `finally`**: Guarantee lock release even if an `InterruptedException` occurs.",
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
            tradeoffs: "• **Single Lock vs Split Lock**: One `ReentrantLock` is clean and sufficient up to medium contention; `LinkedBlockingQueue` splits `putLock` and `takeLock` to let producers and consumers operate concurrently.",
            theyMightAskNext: [
              {
                question: "Why is signal() preferred over signalAll() in this blocking queue?",
                answer: "Because adding 1 item only creates capacity for 1 waiting consumer; `signalAll()` wakes up 50 threads only for 49 of them to immediately re-enter sleep, causing wasteful context-switching thundering herd overhead."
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
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Template Method locks the fixed skeleton sequence of an algorithm inside a `final` base-class method while deferring variable steps to subclass overrides—enforcing the Hollywood Principle (don't call us, the framework calls your hooks).",
            mentalModel: "A master cake recipe: `preheat() -> mixCustomBatter() -> bake30Min() -> addCustomFrosting()` keeps timing locked while letting bakers swap Chocolate vs Vanilla.",
            whatItIs: "**How Template Method Enforces Safe Flow Step-by-Step:**\n\n1. **Declare `final` Template Method**: Parent class marks `public final void processData()` so subclasses can never accidentally break transaction boundaries or cleanup order.\n2. **Extract Fixed Common Plumbing**: Parent handles connection acquire, auth logging, `try/catch` rollback, and resource `close()`.\n3. **Provide Abstract Step & Optional Hooks**: Subclasses implement mandatory `parseRow()` and optionally override hooks like `beforeExport()`.\n4. **Framework Drives Control Flow**: Parent class invokes child hooks at exact lifecycle points (`JdbcTemplate`, `TransactionTemplate`).",
            whyItExists: "Eliminates copied try-catch-finally resource plumbing across dozens of similar ETL importers, parsers, or report generators.",
            codeDemo: {
              language: "java",
              code: "public abstract class DataParserTemplate {\n    // Template method: Marked final to preserve invariant step ordering!\n    public final void processData() {\n        readRawData();\n        parse();       // Hook overridden by subclasses\n        validate();\n        saveToDatabase();\n    }\n\n    protected abstract void parse(); // Subclass provides concrete parsing\n    private void readRawData() { System.out.println(\"Reading file from disk\"); }\n    private void validate() { System.out.println(\"Validating schema\"); }\n    private void saveToDatabase() { System.out.println(\"Saving records to DB\"); }\n}\n\npublic class CsvParser extends DataParserTemplate {\n    @Override protected void parse() { System.out.println(\"Parsing CSV columns\"); }\n}\npublic class JsonParser extends DataParserTemplate {\n    @Override protected void parse() { System.out.println(\"Parsing JSON nodes\"); }\n}"
            },
            tradeoffs: "• **Compile-Time Inheritance Rigidity**: Binds classes via inheritance; when runtime dynamic strategy swapping is needed, swap inheritance for **Strategy Pattern** composition.",
            theyMightAskNext: [
              {
                question: "How does Spring Framework use Template Method?",
                answer: "`JdbcTemplate`, `RestTemplate`, and `TransactionTemplate`: they handle connection acquisition, transaction commit/rollback, and cleanup, letting you supply only the query or row mapper callback."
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
