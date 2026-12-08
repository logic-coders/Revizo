import { Category } from "@/types";

export const designPatternsCategory: Category = {
  id: "jc-patterns",
  title: "SOLID, Design Patterns & Testing",
  icon: "🏗️",
  subTopics: [
    {
      id: "solid-principles",
      title: "SOLID Design Principles",
      questions: [
        {
          id: "jc-pat-5",
          question: "Explain Single Responsibility (SRP) and Open/Closed Principle (OCP) with Java/Spring examples",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Single Responsibility (SRP) means a class should have only one clear reason to change, keeping unrelated logic separate. Open/Closed (OCP) means code should be open for extension by adding new implementations, while closed to modifying existing tested code.",
            mentalModel: "**SRP**: A restaurant separates the chef, waiter, and cashier—changing how receipts are formatted shouldn't require retraining the chef. **OCP**: A power strip lets you plug in any new appliance (extension) without rewiring the wall outlet inside the building (modification).",
            whatItIs: "1. **Single Responsibility Principle (SRP)**:\n  - Keep each class focused on one cohesive business or technical responsibility—for example, `OrderValidator`, `OrderRepository`, and `EmailNotifier` instead of one massive `OrderGodService` doing SQL, PDF generation, and SMTP email.\n  - Smaller classes are easier to unit test, cause fewer Git merge conflicts, and don't break unrelated features when changed.\n\n2. **Open/Closed Principle (OCP)**:\n  - Replace growing `if (type.equals(\"STRIPE\")) ... else if (type.equals(\"PAYPAL\"))` blocks with a shared interface like `PaymentStrategy`.\n  - In Spring Boot, injecting `List<PaymentStrategy>` or `Map<String, PaymentStrategy>` means adding Apple Pay only requires creating a new `@Component` class—`CheckoutService` itself never needs to be edited or retested.",
            whyItExists: "Monolithic classes and long `if/else` chains force developers to edit working core code every time a new payment method or rule is added, increasing regression risk and slowing down teams.",
            codeDemo: {
              language: "java",
              code: "// Open/Closed Principle in Spring Boot: plug in new strategies with zero edits to Checkout!\npublic interface PaymentStrategy {\n    String type();\n    void pay(double amount);\n}\n\n@Service\npublic class CheckoutService {\n    private final Map<String, PaymentStrategy> strategies;\n\n    // Spring auto-wires every @Component implementing PaymentStrategy!\n    public CheckoutService(List<PaymentStrategy> list) {\n        this.strategies = list.stream().collect(Collectors.toMap(PaymentStrategy::type, s -> s));\n    }\n\n    public void checkout(String type, double amt) {\n        Optional.ofNullable(strategies.get(type))\n            .orElseThrow(() -> new IllegalArgumentException(\"Unsupported: \" + type))\n            .pay(amt);\n    }\n}",
              explanation: "Spring automatically collects every `@Component` implementing `PaymentStrategy` into the constructor `List`, so adding a new payment provider requires zero changes to `CheckoutService`."
            },
            tradeoffs: "• **Advantages**: Localized changes, clean unit tests, and easy plugin-style feature additions.\n• **Pitfalls**: Splitting SRP too aggressively into dozens of tiny 5-line classes hurts readability; group closely related operations together until their reasons to change actually diverge.",
            importantTakeaways: [
              "SRP means one cohesive reason to change—not literally one method per class.",
              "OCP relies on interfaces and polymorphism so new variants are added via new classes rather than editing `switch` blocks.",
              "Spring's `List<Interface>` or `Map<String, Interface>` injection makes OCP effortless."
            ],
            followUpQuestions: [
              {
                "question": "Does SRP mean a class can only have ONE method?",
                "answer": "No. SRP means one cohesive actor or reason to change. A `UserRepository` with `findById`, `save`, and `deleteById` still obeys SRP because all three methods serve user persistence."
              },
              {
                "question": "How does Spring's `Map<String, PaymentStrategy>` constructor injection implement Open/Closed Principle cleanly with zero `switch` blocks?",
                "answer": "Spring auto-wires every bean implementing `PaymentStrategy` into the map keyed by bean name (e.g., `@Service(\"UPI\")`). Supporting a new method only requires adding one new `@Service` class while `CheckoutService` stays untouched."
              }
            ],
            usedInProduction: "Plug-in payment and shipping calculators in e-commerce platforms, Spring Security filter chains, and rule/validator pipelines.",
            relatedTopics: ["Liskov Substitution & DIP", "Strategy Pattern", "Spring Dependency Injection"]
          }
        },
        {
          id: "jc-pat-6",
          question: "Explain Liskov Substitution (LSP), Interface Segregation (ISP), and Dependency Inversion (DIP)",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "LSP guarantees a subclass can replace its parent without breaking callers' expectations. ISP splits fat interfaces into small focused roles, and DIP makes business logic depend on abstractions (interfaces) instead of concrete infrastructure classes.",
            mentalModel: "**LSP**: If a contract promises any car drives when you press the gas, plugging in a toy car that throws an exception breaks trust. **ISP**: Don't force a bicycle rider to pass a helicopter exam. **DIP**: Plug your laptop into a standard AC outlet interface rather than soldering wires straight into the power plant.",
            whatItIs: "1. **Liskov Substitution Principle (LSP)**:\n  - Any subtype must honor the behavioral contract promised by its parent type—never surprise callers with `UnsupportedOperationException` on inherited methods or break parent invariants.\n  - Classic example: Having `Square extends Rectangle` breaks callers that expect `rect.setWidth(5); rect.setHeight(4);` to result in area `20`, not `16`.\n\n2. **Interface Segregation Principle (ISP)**:\n  - Break bloated interfaces (like `AllInOneWorker` with `work()` and `lunchBreak()`) into focused role interfaces (`Workable`, `Eatable`) so classes like `RobotWorker` aren't forced to implement empty or throwing stub methods.\n\n3. **Dependency Inversion Principle (DIP)**:\n  - High-level domain logic (`OrderService`) should not instantiate or depend directly on low-level drivers (`MySqlOrderRepo`). Instead, both depend on an `OrderRepository` interface owned by the domain—allowing Spring DI to swap Postgres, Mongo, or an in-memory test fake cleanly.",
            whyItExists: "Tight coupling to concrete database drivers and bloated interfaces makes unit testing slow and refactoring risky. LSP, ISP, and DIP keep modules swappable and free of runtime subtype surprises.",
            codeDemo: {
              language: "java",
              code: "// ISP: split focused roles\ninterface Workable { void work(); }\ninterface Eatable  { void lunchBreak(); }\nclass RobotWorker implements Workable { public void work() {} } // No forced eat()!\n\n// DIP: High-level service depends on abstraction, NOT concrete MySqlRepo\ninterface OrderRepository { void save(Order o); }\nclass OrderService {\n    private final OrderRepository repo; // Swappable: JPA, Mongo, or In-Memory fake!\n    OrderService(OrderRepository repo) { this.repo = repo; }\n}",
              explanation: "ISP prevents `RobotWorker` from implementing irrelevant `lunchBreak()` methods, while DIP lets `OrderService` work with any `OrderRepository` implementation."
            },
            tradeoffs: "• **Advantages**: Fast, isolated unit testing and clean module boundaries (Hexagonal/Clean Architecture).\n• **Pitfalls**: Creating single-method interfaces for every class when only one implementation will ever exist adds unnecessary boilerplate; even the JDK's `Collections.unmodifiableList()` bends strict LSP by throwing `UnsupportedOperationException` on `.add()`.",
            importantTakeaways: [
              "LSP ensures subtypes preserve parent behavior and don't throw unexpected `UnsupportedOperationException`s.",
              "ISP favors small, client-specific interfaces over fat general-purpose ones.",
              "DIP is the design rule (depend on interfaces); Dependency Injection (DI) is the constructor wiring mechanism that fulfills it."
            ],
            followUpQuestions: [
              {
                "question": "How is Dependency Inversion (DIP) different from Dependency Injection (DI)?",
                "answer": "**DIP** is the architectural principle of depending on abstractions (interfaces) rather than concrete classes. **DI** is the wiring technique—passing those dependencies into constructors via Spring or manual code—that makes DIP practical."
              },
              {
                "question": "Give a classic Liskov Substitution Principle (`LSP`) violation found inside Java's own JDK `Collection` hierarchy!",
                "answer": "`Collections.unmodifiableList(list)` and `Arrays.asList(...)` return a `List` whose `.add()` compiles cleanly but throws `UnsupportedOperationException` at runtime, breaking callers that assume any `List` can be mutated."
              }
            ],
            usedInProduction: "Spring Boot ports-and-adapters (Hexagonal Architecture) and fast JUnit unit testing with in-memory fakes or mocks.",
            relatedTopics: ["SRP & OCP", "Spring IoC Container", "Strategy Pattern"]
          }
        }
      ]
    },
    {
      id: "creational-patterns",
      title: "Creational Design Patterns (Singleton, Builder, Factory)",
      questions: [
        {
          id: "jc-pat-1",
          question: "Implement the Singleton design pattern — what are the different approaches and their trade-offs?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Singleton pattern ensures a class has only one instance and provides a global access point to it. In pure Java, an `enum` singleton is safest against threads, serialization, and reflection, while Bill Pugh's inner holder class gives lock-free lazy initialization.",
            mentalModel: "Imagine a country's single central reserve vault. Everyone uses that same vault, and implementing it as a Java `enum` puts JVM-enforced armor on the door so neither deserialization nor Java Reflection can manufacture a duplicate vault.",
            whatItIs: "1. **Eager Initialization (`private static final INSTANCE`)**:\n  - Created at class-load time. Thread-safe and simple, but allocates memory even if never used.\n\n2. **Double-Checked Locking (`volatile` required)**:\n  - Checks `instance == null` without locking, enters `synchronized`, checks `== null` again, and constructs the instance.\n  - **Why `volatile` is mandatory**: Without `volatile`, instruction reordering can publish a non-null pointer before the constructor finishes initializing fields.\n\n3. **Bill Pugh Static Inner Holder (Best Lazy Pure-Java Pattern)**:\n  - Places `INSTANCE` inside a `private static class Holder`. The JVM does not load `Holder` until `getInstance()` accesses it, and guarantees class initialization is thread-safe with zero `synchronized` overhead.\n\n4. **Enum Singleton (*Effective Java* Gold Standard)**:\n  - `public enum AppConfig { INSTANCE; }` is thread-safe, handles serialization automatically, and blocks reflection attacks (`Constructor.newInstance()` rejects enums).\n\n5. **Spring Singleton Scope**:\n  - Default Spring beans (`@Service`, `@Repository`) are one instance per `ApplicationContext` (not per JVM), cached in `DefaultSingletonBeanRegistry`.",
            whyItExists: "Shared managers like configuration registries, metrics collectors, and connection pools should not be recreated per call. Choosing the right Singleton implementation avoids subtle race conditions, reflection exploits, and serialization duplicates.",
            flowDiagram: {
              title: "Double-Checked Locking vs Enum / Bill Pugh Singleton Safety",
              subtitle: "How Java prevents multi-thread duplicate creation, reordering bugs, and reflection",
              steps: [
                {
                  step: 1,
                  icon: "🔍",
                  title: "Caller Invokes getInstance() (Check #1 Without Lock)",
                  desc: "If INSTANCE already exists (volatile read), return immediately with zero locking!"
                }
              ],
              branches: {
                condition: "Choose Singleton Implementation Strategy",
                options: [
                  {
                    label: "Double-Checked Locking (volatile)",
                    color: "amber",
                    badgeText: "⚡ LAZY BUT CAREFUL",
                    description: "Synchronizes only on initial null miss",
                    steps: [
                      {
                        step: "D1",
                        icon: "🔐",
                        title: "synchronized(Cls.class) + Check #2 == null -> new()",
                        desc: "Requires volatile to prevent publishing half-initialized fields"
                      }
                    ]
                  },
                  {
                    label: "Enum Singleton / Bill Pugh Holder",
                    color: "green",
                    badgeText: "✓ JVM CLASS-LOAD SAFE",
                    description: "Zero explicit synchronized code needed",
                    steps: [
                      {
                        step: "E1",
                        icon: "🛡️",
                        title: "JVM Guarantees Single Atomic Init",
                        desc: "Enum also blocks Reflection (setAccessible) and broken Deserialization!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE ENUM FOR PURE JAVA | USE @Service SINGLETON IN SPRING",
              terminalDesc: "Notice Spring singleton is one instance per ApplicationContext (not per JVM!)"
            },
            codeDemo: {
              language: "java",
              code: "// 1. Gold Standard: Enum Singleton (Reflection + Serialization + Thread-Safe)\npublic enum AppConfig {\n    INSTANCE;\n    private final Map<String, String> settings = new ConcurrentHashMap<>();\n    public void set(String k, String v) { settings.put(k, v); }\n}\n\n// 2. Lazy Holder (Bill Pugh) - zero lock overhead via JVM class-loading rule\npublic class LazyHolderSingleton {\n    private LazyHolderSingleton() {}\n    private static class Holder {\n        private static final LazyHolderSingleton INSTANCE = new LazyHolderSingleton();\n    }\n    public static LazyHolderSingleton getInstance() { return Holder.INSTANCE; }\n}",
              explanation: "Enum Singleton prevents reflection and serialization duplicates automatically, while Bill Pugh Holder gives lock-free lazy initialization via JVM class-loading guarantees."
            },
            tradeoffs: "• **Advantages**: Centralizes shared state and avoids redundant heavy initialization.\n• **Pitfalls**: Classic static singletons create hidden global dependencies that make parallel unit tests brittle—in Spring Boot, prefer constructor-injected `@Service` singleton beans instead.",
            comparisonTable: {
              title: "Singleton Approaches Trade-off Matrix",
              headers: ["Approach", "Lazy?", "Thread-Safe?", "Reflection-Safe?", "Serialization-Safe?"],
              rows: [
                ["Eager `static final`", "No", "Yes", "No", "No (needs readResolve)"],
                ["Double-Checked (`volatile`)", "Yes", "Yes (only with volatile!)", "No", "No (needs readResolve)"],
                ["Bill Pugh (Inner Class)", "Yes", "Yes", "No", "No (needs readResolve)"],
                ["Enum Singleton", "Eager at first ref", "Yes (JVM built-in)", "YES (JVM throws IAE)", "YES (JVM built-in)"]
              ]
            },
            importantTakeaways: [
              "Use an `enum` singleton in pure Java for built-in thread, reflection, and serialization safety.",
              "Use Bill Pugh's static inner class when you need lazy initialization without `synchronized` overhead.",
              "In Double-Checked Locking, `volatile` is mandatory to prevent publishing a partially constructed object."
            ],
            followUpQuestions: [
              {
                "question": "Why does `new Object()` NOT run atomically without `volatile` in Double-Checked Locking?",
                "answer": "`instance = new Singleton()` involves three steps: allocate memory, run the constructor to initialize fields, and assign the reference to `instance`. Without `volatile`, the JVM or CPU can reorder steps 2 and 3, letting another thread read a non-null reference whose fields are still `0` or `null`."
              },
              {
                "question": "Why isn't Bill Pugh Static Inner Class Singleton broken even under concurrent classloading across 16 threads?",
                "answer": "The JVM specification guarantees that class initialization (`<clinit>`) runs atomically under an internal classloader lock. Only one thread initializes `Holder.INSTANCE` while others wait briefly, giving safe lazy initialization with zero `synchronized` cost afterward."
              }
            ],
            usedInProduction: "`Runtime.getRuntime()`, SLF4J `LoggerFactory`, Spring `DefaultSingletonBeanRegistry`, and HikariCP registries.",
            relatedTopics: ["Java Memory Model volatile", "Spring Bean Scopes", "Factory Pattern"]
          }
        },
        {
          id: "jc-pat-2",
          question: "Implement the Builder design pattern and explain when to use it",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Builder pattern constructs complex immutable objects step by step using readable chained methods like `.retries(5).tag(\"vip\").build()`. It replaces unreadable constructors that take many optional parameters.",
            mentalModel: "Ordering a custom burrito in line: instead of rattling off 10 positional booleans (`new Burrito(true, false, true, null, ...)`), you specify named choices like `.rice(\"brown\").beans(\"black\").build()`, and `.build()` validates everything before handing back a sealed, immutable meal.",
            whatItIs: "1. **The Problem It Fixes (Telescoping Constructors)**:\n  - Calls like `new User(name, null, 30, null, \"NY\", \"CA\", true)` are hard to read and easy to break by swapping adjacent `String` parameters like city and state.\n\n2. **The 3 Parts of the Builder Pattern**:\n  - **Immutable Product**: The target class has a `private` constructor, `private final` fields, and defensive copies (`List.copyOf`).\n  - **Static Inner `Builder`**: Accepts mandatory fields in its constructor (enforced at compile time) and provides fluent methods returning `this` for optional parameters with sensible defaults.\n  - **`.build()` Validation**: Checks cross-field rules (e.g., `retries >= 0` or `startDate < endDate`) before instantiating the immutable product.\n\n3. **Standard Java Examples**:\n  - `HttpRequest.newBuilder()`, `StringBuilder`, Spring `WebClient.builder()`, and Lombok `@Builder`.",
            whyItExists: "Java does not support named optional arguments in method or constructor calls. The Builder pattern provides named, readable construction while keeping the resulting object immutable and thread-safe.",
            codeDemo: {
              language: "java",
              code: "public final class OrderRequest {\n    private final String id;          // required\n    private final int retries;        // optional\n    private final List<String> tags;  // immutable copy\n\n    private OrderRequest(Builder b) {\n        this.id = b.id;\n        this.retries = b.retries;\n        this.tags = List.copyOf(b.tags);\n    }\n\n    public static class Builder {\n        private final String id;\n        private int retries = 3;\n        private final List<String> tags = new ArrayList<>();\n\n        public Builder(String id) { this.id = Objects.requireNonNull(id); }\n        public Builder retries(int retries) { this.retries = retries; return this; }\n        public Builder tag(String tag) { this.tags.add(tag); return this; }\n        public OrderRequest build() {\n            if (retries < 0) throw new IllegalStateException(\"retries >= 0\");\n            return new OrderRequest(this);\n        }\n    }\n}\n// OrderRequest req = new OrderRequest.Builder(\"ORD-1\").retries(5).tag(\"vip\").build();",
              explanation: "Mandatory fields like `id` go in the `Builder` constructor for compile-time safety, while optional fields use defaults and cross-field rules are checked in `.build()`."
            },
            tradeoffs: "• **Advantages**: Self-documenting call sites, safe handling of optional defaults, and clean immutable objects.\n• **Pitfalls**: Adds extra boilerplate in plain Java—use Lombok `@Builder` (or a plain Java `record` if there are only a few fixed fields).",
            importantTakeaways: [
              "Use Builder when a class has 4+ parameters, especially optional ones or multiple parameters of the same type.",
              "Put required parameters in the `Builder` constructor and validate cross-field invariants inside `.build()`.",
              "Make defensive copies (`List.copyOf`) when building immutable objects."
            ],
            followUpQuestions: [
              {
                "question": "How is Builder different from a Java `record`?",
                "answer": "A Java `record` removes boilerplate when all fields are fixed and passed together. When a `record` has many optional fields, you can pair it with a `static Builder` (or Lombok `@Builder` on the constructor) for readable construction."
              },
              {
                "question": "Where should mandatory field invariants be validated cleanly inside a Builder Pattern (`Constructor` vs `.build()`)?",
                "answer": "Enforce required non-null fields directly in the `Builder` constructor (`new OrderRequest.Builder(id)`) so missing fields fail at compile time, and validate cross-field invariants (like `startDate.isBefore(endDate)`) inside `.build()` before constructing the object."
              }
            ],
            usedInProduction: "`HttpRequest.newBuilder()`, Spring `WebClient.builder()`, Protobuf generated builders, and Lombok `@Builder` DTOs.",
            relatedTopics: ["Immutable Class", "Factory Pattern", "Java Records"]
          }
        },
        {
          id: "jc-pat-7",
          question: "What is the difference between Factory Method and Abstract Factory Design Patterns?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Factory Method uses a single creation method to produce one product type, such as returning an `EmailNotifier` or `SmsNotifier`. Abstract Factory groups multiple factory methods to produce a compatible family of related products, such as AWS storage and AWS queue together.",
            mentalModel: "**Factory Method** is a coffee machine with one button that outputs an Espresso or a Latte (`Coffee`). **Abstract Factory** is a room furniture kit (`ModernRoomFactory` vs `VictorianRoomFactory`) guaranteed to give you a matching chair, table, and sofa from the same collection.",
            whatItIs: "1. **Factory Method (One Product Type)**:\n  - Hides `new ConcreteClass()` behind a factory method or subclass override returning a common interface (`Notification`).\n  - Callers ask for `createNotifier(\"SMS\")` without knowing the concrete implementation class.\n  - JDK examples: `List.of()`, `EnumSet.of()`, `Calendar.getInstance()`.\n\n2. **Abstract Factory (A Suite of Matching Products)**:\n  - Acts as a factory of factories—an interface exposing multiple creation methods (`storage()`, `queue()`, `db()`) implemented per environment (`AwsFactory`, `GcpFactory`).\n  - Guarantees callers never accidentally mix incompatible components, such as pairing AWS S3 storage with a GCP Pub/Sub queue.\n  - JDK examples: `DocumentBuilderFactory.newInstance()`, Spring `BeanFactory`.",
            whyItExists: "Sprinkling `new StripeClient()` or `new AwsS3Storage()` throughout business code locks you into concrete vendors. Factory patterns centralize instantiation behind interfaces so implementations can be swapped easily.",
            flowDiagram: {
              title: "Factory Method (1 Product) vs Abstract Factory (Product Family)",
              subtitle: "Decoupling caller code from concrete `new` instantiations",
              steps: [
                {
                  step: 1,
                  icon: "🏭",
                  title: "Business Service Requests Interface Without Calling `new Concrete()`",
                  desc: "Depends strictly on abstract factory / product contracts"
                }
              ],
              branches: {
                condition: "Single Product Variant or Whole Compatible Suite?",
                options: [
                  {
                    label: "Factory Method (1 Product Type)",
                    color: "blue",
                    badgeText: "▸ SINGLE PRODUCT FAMILY",
                    description: "Returns 1 concrete Notification / Parser",
                    steps: [
                      {
                        step: "F1",
                        icon: "🔔",
                        title: "createNotifier(\"EMAIL\") -> EmailNotifier",
                        desc: "Hides subclass instantiation logic cleanly"
                      }
                    ]
                  },
                  {
                    label: "Abstract Factory (Related Suite)",
                    color: "green",
                    badgeText: "✓ MATCHING PRODUCT SUITE",
                    description: "Multi-cloud / UI theme families",
                    steps: [
                      {
                        step: "A1",
                        icon: "☁️",
                        title: "AwsFactory -> S3Blob + SqsQueue + RdsClient",
                        desc: "Guarantees all produced components match the same family"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "SWAPPABLE IMPLEMENTATIONS AT ZERO CALLER COST",
              terminalDesc: "Often paired cleanly with Spring @ConditionalOnProperty beans"
            },
            comparisonTable: {
              title: "Factory Method vs Abstract Factory",
              headers: ["Attribute", "Factory Method", "Abstract Factory"],
              rows: [
                ["Creates", "1 product interface", "Family of related products together"],
                ["Mechanism", "Single factory / subclass method", "Interface grouping multiple factory methods"],
                ["Adding New Variant", "Easy (1 new class)", "Add whole new factory implementation"],
                ["Adding New Product Type", "N/A", "Harder (must update every factory)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "interface CloudStorage { void upload(String f); }\ninterface CloudQueue   { void push(String m); }\n\n// Abstract Factory ensuring Storage & Queue come from the SAME cloud provider:\ninterface CloudProviderFactory {\n    CloudStorage storage();\n    CloudQueue   queue();\n}\n\nclass AwsFactory implements CloudProviderFactory {\n    public CloudStorage storage() { return f -> System.out.println(\"S3: \" + f); }\n    public CloudQueue   queue()   { return m -> System.out.println(\"SQS: \" + m); }\n}",
              explanation: "Services wired with `CloudProviderFactory` always receive a matching `CloudStorage` and `CloudQueue` from the same cloud provider."
            },
            tradeoffs: "• **Advantages**: Cleanly decouples creation logic from business rules and enforces compatibility across product suites.\n• **Pitfalls**: Avoid creating heavy Abstract Factory hierarchies when a simple static helper (`User.of(...)`) or Spring `@Bean` with `@ConditionalOnProperty` already solves the problem.",
            importantTakeaways: [
              "Factory Method creates one product interface; Abstract Factory creates a family of related, compatible products.",
              "Adding a new product type to an Abstract Factory requires updating every concrete factory implementation.",
              "In Spring Boot, `@ConditionalOnProperty` or `@Profile` often replaces manual Abstract Factory boilerplate."
            ],
            followUpQuestions: [
              {
                "question": "Where do Factory patterns show up inside the Java Standard Library?",
                "answer": "`Optional.of()`, `List.of()`, `EnumSet.allOf()`, `Executors.newVirtualThreadPerTaskExecutor()`, and `DocumentBuilderFactory.newInstance()`."
              },
              {
                "question": "Compare Spring's `BeanFactory` vs Factory Method pattern cleanly.",
                "answer": "Factory Method encapsulates creating a single product type in Java code, whereas Abstract Factory guarantees compatible product suites. Spring's `BeanFactory` generalizes both into a declarative IoC container that instantiates and wires any registered bean by configuration."
              }
            ],
            usedInProduction: "Multi-cloud SDK abstractions, JDBC `DriverManager` / `DataSource`, and Spring `BeanFactory`.",
            relatedTopics: ["SOLID Open/Closed", "Builder Pattern", "Strategy Pattern"]
          }
        }
      ]
    },
    {
      id: "behavioral-structural-patterns",
      title: "Strategy, Decorator & Observer Patterns",
      questions: [
        {
          id: "jc-pat-8",
          question: "Explain Strategy Pattern vs Decorator Pattern — how are they used in Java & Spring?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Strategy pattern swaps out one core algorithm at runtime behind a shared interface, such as choosing a payment method or sort `Comparator`. The Decorator pattern wraps an object inside layers of the same interface to stack extra behaviors like buffering, logging, or caching.",
            mentalModel: "**Strategy**: Choosing which mode of transport gets you to work—car, train, or bike (`routeStrategy.travel()`). **Decorator**: Layering winter clothes (`Raincoat(Sweater(TShirt))`)—each outer layer adds waterproofing or warmth while still acting like wearable clothing.",
            whatItIs: "1. **Strategy Pattern (Swapping the Core Algorithm)**:\n  - Defines a family of interchangeable algorithms behind one interface (like `DiscountStrategy` or `Comparator`).\n  - Eliminates giant `if/else` chains and accepts inline lambdas in Java 8+ (`list.sort(Comparator.comparing(...))`).\n  - Usually one active strategy is chosen at runtime via a Spring `Map<String, Strategy>` or parameter.\n\n2. **Decorator Pattern (Stacking Extra Layers)**:\n  - A wrapper class implements the same interface AND holds a reference to another instance of that interface.\n  - Each wrapper runs extra logic before or after delegating to the wrapped object—avoiding subclass explosion like `CachedRetriedLoggedHttpClient`.\n  - Used throughout `java.io` (`new BufferedReader(new InputStreamReader(new FileInputStream(...)))`) and Resilience4j (`Decorators.ofSupplier(...)`).",
            whyItExists: "Without composition patterns like Strategy and Decorator, teams end up with rigid `if/else` blocks or combinatorially exploding subclasses (`EncryptedCompressedBufferedStream`) for every feature combination.",
            flowDiagram: {
              title: "Strategy (Swap Core) vs Decorator (Wrap Layers)",
              subtitle: "Structural difference between delegating to 1 interchangeable algorithm vs onion-skin wrapping",
              steps: [
                {
                  step: 1,
                  icon: "🎯",
                  title: "Design Requirement: Flexible Runtime Behavior",
                  desc: "Avoid hardcoding all combinations via subclass inheritance"
                }
              ],
              branches: {
                condition: "Swap One Core Algorithm OR Stack Multiple Extra Layers?",
                options: [
                  {
                    label: "Strategy Pattern (Swap Core)",
                    color: "blue",
                    badgeText: "▸ REPLACE ALGORITHM",
                    description: "Context -> 1 chosen implementation",
                    steps: [
                      {
                        step: "S1",
                        icon: "💳",
                        title: "PricingService -> HolidayDiscount OR VipDiscount",
                        desc: "Selects 1 strategy at runtime; trivial to pass via lambda or Map bean"
                      }
                    ]
                  },
                  {
                    label: "Decorator Pattern (Wrap Skin)",
                    color: "green",
                    badgeText: "✓ STACK EXTRA LAYERS",
                    description: "Outer wraps Inner -> delegates + enhances",
                    steps: [
                      {
                        step: "D1",
                        icon: "🧅",
                        title: "Cache(Metrics(Retry(HttpClient)))",
                        desc: "Each wrapper implements Client interface, intercepts call, delegates inward"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "FAVOR COMPOSITION + INTERFACES OVER SUBCLASS INHERITANCE",
              terminalDesc: "Spring Web `@Cacheable`, Security FilterChain, and Java `BufferedReader` are classic Decorators"
            },
            comparisonTable: {
              title: "Strategy vs Decorator",
              headers: ["Aspect", "Strategy Pattern", "Decorator Pattern"],
              rows: [
                ["Intent", "Swap the *what/how* algorithm completely", "Stack *additional* features dynamically"],
                ["Chaining", "Normally 1 active strategy at a time", "Layered chain: A wraps B wraps C"],
                ["Knows About Target?", "Context delegates core logic to Strategy", "Decorator wraps concrete/other Decorator"],
                ["JDK Examples", "`Comparator`, `ThreadPoolExecutor` RejectedPolicy", "`BufferedInputStream`, `Collections.synchronizedMap`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Decorator: stack encryption & compression around any DataWriter cleanly!\ninterface DataWriter { void write(String data); }\n\nclass PlainWriter implements DataWriter {\n    public void write(String d) { System.out.println(\"Disk write: \" + d); }\n}\nclass LoggingWriter implements DataWriter {\n    private final DataWriter wrapped; // Same interface wrapped!\n    LoggingWriter(DataWriter w) { this.wrapped = w; }\n    public void write(String d) { System.out.println(\"[LOG]\"); wrapped.write(d); }\n}\n\nDataWriter pipeline = new LoggingWriter(new PlainWriter());",
              explanation: "`LoggingWriter` wraps any `DataWriter` cleanly and can stack with encryption, retry, or compression wrappers in any order."
            },
            tradeoffs: "• **Advantages**: Favors flexible runtime composition over rigid class inheritance.\n• **Pitfalls**: Deeply nested Decorator chains produce long stack traces when debugging; Strategy requires a lookup map or factory when many variants exist.",
            importantTakeaways: [
              "Strategy changes the guts (replaces one core algorithm); Decorator changes the skin (stacks extra behaviors around an object).",
              "In Java 8+, single-method Strategies are often passed directly as lambdas.",
              "Java's `java.io` streams and Spring AOP proxies are real-world Decorator applications."
            ],
            followUpQuestions: [
              {
                "question": "How is Spring AOP / Proxy different from a manual Decorator?",
                "answer": "Manual Decorators are wired explicitly by calling `new Wrapper(new Target())` in code. Spring AOP automatically generates dynamic JDK or CGLIB wrapper proxies at startup whenever beans carry annotations like `@Transactional`, `@Cacheable`, or `@Async`."
              },
              {
                "question": "How does `java.io` combine Decorator extensively (`new BufferedReader(new InputStreamReader(new FileInputStream(...)))`) vs Strategy in `Comparator`?",
                "answer": "`java.io` stacks streams implementing identical contracts (`InputStream` or `Reader`) so each layer adds buffering or encoding (**Decorator**). `Collections.sort(list, comparator)` swaps out the sorting comparison rule independently (**Strategy**)."
              }
            ],
            usedInProduction: "Java I/O streams, Spring Security FilterChain, Resilience4j `Decorators.ofSupplier(...)`, and `Comparator` strategies.",
            relatedTopics: ["SOLID Open/Closed", "Composition over Inheritance", "Spring AOP Proxies"]
          }
        },
        {
          id: "jc-pat-9",
          question: "Explain the Observer Pattern and how Event-Driven messaging works in Java & Spring",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Observer pattern lets a publisher broadcast events to interested listeners without knowing who they are. In Spring Boot, use `ApplicationEventPublisher` with `@EventListener` or `@TransactionalEventListener`—and use Kafka or an Outbox for cross-service reliability.",
            mentalModel: "A YouTube creator (**Subject**) does not email every viewer personally. Viewers subscribe and click the notification bell (**Observers**), so every time a new video drops, subscribers get notified automatically without the creator changing their workflow.",
            whatItIs: "1. **How Observer Decouples Services**:\n  - `CheckoutService` publishes one `OrderCompletedEvent(orderId)` without injecting `EmailService`, `InventoryService`, `LoyaltyService`, and `AnalyticsService`.\n  - Each listener registers independently and reacts when the event fires.\n\n2. **Why `java.util.Observable` Was Deprecated (Java 9+)**:\n  - It was a concrete class (wasting Java's single inheritance slot), synchronized methods coarsely, and passed untyped `Object` payloads.\n\n3. **Spring Boot `@EventListener` & Transaction Safety**:\n  - By default, `@EventListener` runs **synchronously** on the caller's thread inside the caller's database transaction.\n  - Adding `@Async` offloads slow work (like sending emails), and `@TransactionalEventListener(phase = AFTER_COMMIT)` guarantees listeners never fire if the database transaction rolls back.",
            whyItExists: "Directly calling 10 downstream side effects from `CheckoutService` bloats constructors, slows API responses, and couples unrelated features together. Event listeners keep core workflows clean and extensible.",
            codeDemo: {
              language: "java",
              code: "// Modern Spring Observer with Record event:\npublic record OrderCompletedEvent(String orderId, String userEmail) {}\n\n@Service class CheckoutService {\n    private final ApplicationEventPublisher publisher;\n    CheckoutService(ApplicationEventPublisher p) { this.publisher = p; }\n\n    @Transactional public void complete(Order o) {\n        // save order...\n        publisher.publishEvent(new OrderCompletedEvent(o.id(), o.email()));\n    }\n}\n\n@Component class EmailReceiptListener {\n    @Async\n    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\n    public void onOrder(OrderCompletedEvent ev) { /* safely send receipt! */ }\n}",
              explanation: "Using `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` ensures a customer never receives a receipt email if the order transaction rolls back."
            },
            tradeoffs: "• **Advantages**: Clean decoupling and easy addition of new side-effect listeners without touching `CheckoutService`.\n• **Pitfalls**: In-memory `@Async` Spring events are lost if the JVM crashes mid-flight—for durable cross-service events, persist to a **Transactional Outbox** table and publish to Kafka.",
            importantTakeaways: [
              "Avoid legacy `java.util.Observable`; use Spring `ApplicationEventPublisher` + `@EventListener` inside a monolith.",
              "Plain `@EventListener` runs synchronously on the publisher's thread—add `@Async` for slow work.",
              "Always pair DB writes with `@TransactionalEventListener(AFTER_COMMIT)` (or Transactional Outbox for Kafka) so rolled-back writes don't trigger phantom side effects."
            ],
            followUpQuestions: [
              {
                "question": "Does Spring `@EventListener` run synchronously or asynchronously by default?",
                "answer": "It runs **synchronously** on the publisher's thread and within its active transaction. Add `@Async` (with `@EnableAsync`) or `@TransactionalEventListener(phase = AFTER_COMMIT)` when listeners should run after commit or off the request thread."
              },
              {
                "question": "Why can naive in-memory Observer listeners cause memory leaks or slow API responses in Java?",
                "answer": "First, if a publisher keeps strong references to short-lived listeners (like UI or session objects) that never unsubscribe, those listeners leak in memory. Second, synchronous listeners execute sequentially on the caller's thread, slowing down the API response."
              }
            ],
            usedInProduction: "Spring `ApplicationEventPublisher` for domain events, UI/reactive subscribers (`Flux`), and Kafka/EventBridge fan-out across microservices.",
            relatedTopics: ["SOLID SRP/OCP", "Transactional Outbox", "Kafka Event-Driven Architecture"]
          }
        }
      ]
    },
    {
      id: "immutability-serialization",
      title: "Immutability & Serialization",
      questions: [
        {
          id: "jc-pat-3",
          question: "How do you create an immutable class in Java?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Make the class `final`, mark all fields `private final`, omit setters, and defensively copy mutable objects like `Date` or `List` when entering the constructor and leaving getters. Java 16+ `record`s automate most of this, though mutable fields still need defensive copies.",
            mentalModel: "An immutable object is a museum document sealed under glass: visitors can read it (`getters`), nobody can swap pages via subclassing (`final` class), and anyone asking for an attached folder gets a fresh photocopy (**defensive copy**) rather than the master.",
            whatItIs: "1. **Mark the class `final`**: Prevents subclasses from overriding getters to return mutated state.\n2. **Make all fields `private final`**: Ensures fields are assigned once in the constructor. The Java Memory Model guarantees `final` fields are safely visible to other threads without synchronization.\n3. **Provide no setters or mutating methods**: Any update operation must return a new instance instead.\n4. **Defensive copy IN (Constructor)**: Copy mutable inputs like `new Date(d.getTime())` or `List.copyOf(skills)` so callers cannot modify your object afterward through their original reference.\n5. **Defensive copy OUT (Getters)**: Return a copy of mutable fields (`new Date(joinDate.getTime())`) rather than exposing internal references.\n\n• **Java `record` nuance**: A `record Team(List<String> members)` only makes the `members` reference `final` (shallow immutability). Add a compact constructor `members = List.copyOf(members);` for deep immutability.",
            whyItExists: "Shared mutable objects cause race conditions, require defensive locking, and break `HashMap`/`HashSet` lookups if a key's fields change after insertion. Immutability makes objects inherently thread-safe and predictable.",
            codeDemo: {
              language: "java",
              code: "public final class ImmutableEmployee {\n    private final String name;\n    private final Date joinDate;\n    private final List<String> skills;\n\n    public ImmutableEmployee(String name, Date joinDate, List<String> skills) {\n        this.name = name;\n        this.joinDate = new Date(joinDate.getTime()); // Defensive copy IN\n        this.skills = List.copyOf(skills);            // Unmodifiable true copy IN\n    }\n\n    public Date getJoinDate() { return new Date(joinDate.getTime()); } // Copy OUT!\n    public List<String> getSkills() { return skills; } // Already unmodifiable\n}",
              explanation: "Because `Date` and `List` are copied on construction and `joinDate` is copied on retrieval, mutating the caller's original objects cannot alter `ImmutableEmployee`."
            },
            tradeoffs: "• **Advantages**: Thread-safe without locks, safe `HashMap` keys, and zero accidental aliasing bugs.\n• **Pitfalls**: Updating a field requires allocating a new object copy, though modern JVM Eden GC collects short-lived copies cheaply.",
            importantTakeaways: [
              "Follow the 5 rules: `final` class, `private final` fields, no setters, defensive copies in, and defensive copies out.",
              "Prefer `java.time.LocalDate` / `Instant` (already immutable) over mutable `java.util.Date`.",
              "In Java `record`s, wrap incoming `List`/`Map` parameters with `List.copyOf()` / `Map.copyOf()` inside a compact constructor."
            ],
            followUpQuestions: [
              {
                "question": "Why is `Collections.unmodifiableList(list)` dangerous inside an immutable constructor without copying?",
                "answer": "`Collections.unmodifiableList(list)` only creates a read-only view over the caller's original list. If the caller keeps a reference to `list` and calls `list.add(\"hack\")`, your \"immutable\" object changes silently. Use `List.copyOf(list)` instead."
              },
              {
                "question": "Why must you store `new Date(inputDate.getTime())` defensively instead of `this.birthDate = birthDate` inside an Immutable class?",
                "answer": "`java.util.Date` is mutable (`setTime()` / `setYear()`). If you store the caller's `Date` directly, they can mutate it later through their reference—or mutate it through the reference returned by a getter. Defensive copying (or using immutable `LocalDate`) prevents both."
              }
            ],
            usedInProduction: "`String`, `java.time.LocalDate`, Guava `ImmutableMap`, Spring `@ConfigurationProperties` constructor binding, and Java `record`s.",
            relatedTopics: ["String Immutability", "Java Records", "Defensive Copying"]
          }
        },
        {
          id: "jc-pat-4",
          question: "What is the difference between Serializable and Externalizable?",
          difficulty: "Medium",
          frequency: 3,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`Serializable` is a marker interface where the JVM serializes non-`transient` fields automatically via reflection. `Externalizable` gives you manual control via `writeExternal()` and `readExternal()`, skipping reflection for speed but requiring a `public` no-arg constructor.",
            mentalModel: "`Serializable` is hiring movers to box up your entire house automatically—convenient, slower, and risky if you forget to hide private papers (`transient`). `Externalizable` is packing a small, exact binary manifest yourself—faster and tighter, but manual.",
            whatItIs: "1. **`Serializable` (Automatic JVM Serialization)**:\n  - A marker interface with zero methods. The JVM inspects every non-`static`, non-`transient` field via reflection.\n  - Always declare `private static final long serialVersionUID = 1L;` so minor class edits don't break saved bytes with `InvalidClassException`.\n  - Mark passwords or derived caches `transient` so the JVM skips them.\n\n2. **`Externalizable` (Manual High-Control Serialization)**:\n  - Extends `Serializable` and requires implementing `writeExternal(ObjectOutput)` and `readExternal(ObjectInput)` plus a **`public` no-arg constructor**.\n  - You read and write exact fields in the exact same order, bypassing reflection and ignoring `transient`.\n\n3. **Why Modern Systems Avoid Java Binary Serialization**:\n  - Java's `ObjectInputStream` can execute malicious gadget chains during deserialization, creating severe Remote Code Execution (RCE) vulnerabilities. Modern services use JSON (Jackson), Protobuf, or Avro instead.",
            whyItExists: "Java introduced `Serializable` in 1.1 for RMI and HTTP session replication, and `Externalizable` let performance-sensitive systems avoid reflection overhead before schema-based formats like Protobuf and JSON became standard.",
            comparisonTable: {
              title: "Serializable vs Externalizable",
              headers: ["Feature", "Serializable", "Externalizable"],
              rows: [
                ["Methods to Implement", "None (Marker interface)", "writeExternal() & readExternal()"],
                ["Performance", "Slower (reflection-heavy)", "Faster (explicit direct I/O)"],
                ["Public No-Arg Constructor?", "Not required", "MANDATORY (JVM instantiates first)"],
                ["`transient` Keyword", "Skips field cleanly", "Ignored (you control every byte)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Modern preference: Jackson / JSON or Protobuf; when using Java binary Externalizable:\npublic class CompactOrder implements Externalizable {\n    private String id;\n    private transient String secret; // Ignored by Externalizable!\n\n    public CompactOrder() {} // REQUIRED public no-arg constructor!\n\n    @Override public void writeExternal(ObjectOutput out) throws IOException {\n        out.writeUTF(id); // Only writes id cleanly!\n    }\n    @Override public void readExternal(ObjectInput in) throws IOException {\n        this.id = in.readUTF(); // Exact same read order!\n    }\n}",
              explanation: "`Externalizable` writes and reads only the fields you choose in matching order, requiring a `public` no-arg constructor so the JVM can instantiate the object before calling `readExternal()`."
            },
            tradeoffs: "• **Advantages**: `Serializable` needs minimal code; `Externalizable` avoids reflection overhead.\n• **Pitfalls**: Native Java `ObjectInputStream` is brittle across class refactors and carries severe RCE security risks on untrusted payloads—prefer Jackson JSON, Protobuf, or Avro, and use Java 9+ `ObjectInputFilter` if binary serialization is unavoidable.",
            importantTakeaways: [
              "`Serializable` is automatic (reflection + `transient` + `serialVersionUID`); `Externalizable` is manual (`writeExternal`/`readExternal` + `public` no-arg constructor).",
              "Always declare an explicit `serialVersionUID` on `Serializable` classes.",
              "Never deserialize untrusted bytes with `ObjectInputStream`—prefer JSON (Jackson) or Protobuf."
            ],
            followUpQuestions: [
              {
                "question": "What happens if `serialVersionUID` is omitted on a Serializable class?",
                "answer": "The JVM auto-computes a hash from the class name, fields, and methods. Adding even one helper method or field changes that hash, causing deserialization of older payloads to fail with `InvalidClassException`."
              },
              {
                "question": "What security catastrophic vulnerability exists with Java native `ObjectInputStream.readObject()`, and why did systems migrate to JSON / Protobuf?",
                "answer": "Deserializing untrusted Java byte streams allows attackers to chain `readObject()` hooks across classpath libraries (**Gadget Chains**) to trigger Remote Code Execution (RCE) before your code even casts the object. JSON and Protobuf only parse passive data fields, eliminating arbitrary code execution."
              }
            ],
            usedInProduction: "Modern backends use Jackson (REST JSON), Protobuf (gRPC), or Avro (Kafka) instead of native Java `ObjectInputStream`.",
            relatedTopics: ["Jackson JSON", "Protobuf & gRPC", "Singleton readResolve"]
          }
        }
      ]
    },
    {
      id: "testing",
      title: "JUnit 5 & Mockito",
      questions: [
        {
          id: "jc-jvm-3",
          question: "What is the difference between mocking and stubbing in Mockito?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Stubbing programs a fake dependency to return canned answers (`when(repo.find(1)).thenReturn(user)`) so your test has controlled input data. Mocking verification checks behavior afterward (`verify(emailClient, times(1)).send(...)`) to prove your code called a collaborator as expected.",
            mentalModel: "Stubbing is a prerecorded answering machine that feeds controlled test responses into your code. Mock verification is checking the phone bill afterward to confirm you dialed the payment gateway exactly once and never called delete.",
            whatItIs: "1. **Stubbing (Setting Up Inputs)**:\n  - Use `when(mock.call()).thenReturn(val)` or BDD-style `given(mock.call()).willReturn(val)` to supply test data or simulate exceptions (`.thenThrow(...)`).\n  - Any unstubbed method on a `@Mock` safely returns default values (`null`, `0`, `false`, or an empty collection).\n\n2. **Mocking Verification (Checking Side Effects)**:\n  - Use `verify(mock, times(1)).send(...)` or `verify(mock, never()).delete(...)` after running the method under test to confirm important side-effect calls actually occurred.\n\n3. **`@Mock` vs `@Spy` vs `@InjectMocks`**:\n  - **`@Mock`**: A 100% fake proxy—no real method code runs.\n  - **`@Spy`**: Wraps a real object so real methods execute unless selectively stubbed with `doReturn(val).when(spy).method()`.\n  - **`@InjectMocks`**: Instantiates the class under test and injects your `@Mock` and `@Spy` fields into it.",
            whyItExists: "Unit tests must run in milliseconds without connecting to real Postgres databases, Kafka clusters, or Stripe APIs. Stubbing isolates inputs and mock verification confirms external side effects deterministically.",
            codeDemo: {
              language: "java",
              code: "@ExtendWith(MockitoExtension.class)\nclass OrderServiceTest {\n    @Mock private PaymentGateway paymentGateway;\n    @Mock private OrderRepository orderRepository;\n    @InjectMocks private OrderService orderService;\n\n    @Test\n    void shouldProcessOrder() {\n        // 1. Stubbing: provide canned data\n        given(orderRepository.findById(\"1\")).willReturn(Optional.of(new Order(\"1\", 99.0)));\n        given(paymentGateway.charge(\"1\", 99.0)).willReturn(true);\n\n        // 2. Act & State Assertion\n        assertTrue(orderService.checkout(\"1\"));\n\n        // 3. Behavior Verification\n        verify(paymentGateway, times(1)).charge(\"1\", 99.0);\n        verify(orderRepository, never()).delete(any());\n    }\n}",
              explanation: "Follows Arrange-Act-Assert cleanly: stubs repository and gateway inputs (`given().willReturn()`), asserts the return value, and verifies external side effects (`verify`)."
            },
            tradeoffs: "• **Advantages**: Fast, deterministic tests with zero external infrastructure dependencies.\n• **Pitfalls**: Calling `verify()` on every internal helper method creates brittle tests that break during harmless refactors—assert return values and state first, and `verify()` only critical external side effects (emails, charges, events).",
            importantTakeaways: [
              "Stubbing defines fake return values (`given/when`); verification asserts collaborator calls happened (`verify`).",
              "Prefer asserting returned state over over-verifying internal method calls.",
              "On `@Spy` objects, use `doReturn(...).when(spy).method()` to avoid executing the real method during setup."
            ],
            followUpQuestions: [
              {
                "question": "Why use `doReturn().when(spy)` instead of `when(spy.method())` on `@Spy` objects?",
                "answer": "Because `when(spy.method())` evaluates `spy.method()` in Java before passing it to `when()`, which actually runs the real method once—risking unwanted side effects or exceptions. `doReturn(...).when(spy).method()` skips executing the real method."
              },
              {
                "question": "Contrast `@Mock` vs `@Spy` vs `@InjectMocks` cleanly inside JUnit 5 Mockito tests.",
                "answer": "`@Mock` creates a completely fake dummy returning default values (`null`/`0`); `@Spy` wraps a real instance calling real methods unless selectively stubbed; `@InjectMocks` creates the test target and injects those mocks/spies via its constructor or fields."
              }
            ],
            usedInProduction: "Core Spring Boot test pyramid: `@ExtendWith(MockitoExtension.class)` for fast business-logic unit tests, paired with `@WebMvcTest` and Testcontainers for integration tests.",
            relatedTopics: ["Spring Boot Testing", "Testcontainers", "Dependency Inversion"]
          }
        }
      ]
    }
  ]
};
