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
            quickAnswer: "**Single Responsibility (SRP)** means every class should have **one clear reason to change** (don't bundle SQL saving, PDF generation, and SMTP emailing into one `GodInvoiceService`). **Open/Closed Principle (OCP)** means classes should be **open for extension, closed for modification** — add new payment gateways or discount rules by adding a new interface implementation rather than editing giant `if/else` blocks.",
            mentalModel: "**SRP**: A restaurant has a chef, a waiter, and a cashier — changing how invoices print shouldn't require retraining the chef. **OCP**: A power strip accepts any new appliance plug (extension) without breaking open the wall socket wiring (modification).",
            whatItIs: "• **S — Single Responsibility Principle (SRP)**:\n  - Each class owns ONE cohesive domain concern (`OrderValidator`, `OrderRepository`, `EmailNotifier`).\n  - Keeps services small, easy to test cleanly in JUnit, and free of merge conflicts.\n\n• **O — Open/Closed Principle (OCP)**:\n  - Replace brittle `switch (paymentType)` chains with polymorphism + an interface (`PaymentProcessor`).\n  - In Spring Boot, inject `List<PaymentProcessor>` or `Map<String, PaymentProcessor>` so adding `ApplePayProcessor` requires ZERO edits to existing `CheckoutService` code!",
            whyItExists: "Stops monolith God classes and long `switch/if-else` statements where every small feature tweak risks breaking unrelated business logic.",
            codeDemo: {
              language: "java",
              code: "// Open/Closed Principle in Spring Boot: plug in new strategies with zero edits to Checkout!\npublic interface PaymentStrategy {\n    String type();\n    void pay(double amount);\n}\n\n@Service\npublic class CheckoutService {\n    private final Map<String, PaymentStrategy> strategies;\n\n    // Spring auto-wires every @Component implementing PaymentStrategy!\n    public CheckoutService(List<PaymentStrategy> list) {\n        this.strategies = list.stream().collect(Collectors.toMap(PaymentStrategy::type, s -> s));\n    }\n\n    public void checkout(String type, double amt) {\n        Optional.ofNullable(strategies.get(type))\n            .orElseThrow(() -> new IllegalArgumentException(\"Unsupported: \" + type))\n            .pay(amt);\n    }\n}",
              explanation: "Spring's automatic `List<Interface>` constructor injection makes implementing OCP effortless — add `@Component class CryptoPayment implements PaymentStrategy` and `CheckoutService` handles it automatically."
            },
            tradeoffs: "• Over-splitting SRP into dozens of 5-line micro-classes (classitis) hurts readability — group closely cohesive rules together until change drivers actually diverge.",
            followUpQuestions: [
              {
                "question": "Does SRP mean a class can only have ONE method?",
                "answer": "No! It means one cohesive actor / business reason to change. A `UserRepository` having `findById`, `save`, and `delete` still follows SRP because all belong strictly to user persistence."
              },
              {
                "question": "How does Spring's `Map<String, PaymentStrategy>` constructor injection implement Open/Closed Principle cleanly with zero `switch` blocks?",
                "answer": "Spring auto-wires every `@Service(\"CREDIT_CARD\")` bean implementing `PaymentStrategy` right into the map (`strategies.get(type).pay(...)`)—adding `'UPI'` requires strictly creating one new bean class without touching coordinator code!"
              }
            ],
            usedInProduction: "Plug-in payment/shipping calculators in e-commerce platforms and Spring validator chains.",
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
            quickAnswer: "**LSP** guarantees a subclass can cleanly replace its parent without breaking expectations (don't make `ReadOnlyList.add()` throw `UnsupportedOperationException` if callers expect writable lists). **ISP** splits bloated interfaces into focused small roles (`Readable` / `Writable`). **DIP** makes high-level business logic depend on **abstractions (interfaces)**, not concrete infrastructure classes (e.g., `UserService -> UserRepository`, not `MySqlDriver`).",
            mentalModel: "**LSP**: If a contract promises any car drives when you press the gas, plugging in a toy car that throws `CrashException` violates trust. **ISP**: Don't force a bike-only driver's license to test helicopter flying. **DIP**: Plug your laptop into a standard AC outlet interface, not hard-wired copper wires inside the power plant.",
            whatItIs: "• **L — Liskov Substitution Principle (LSP)**:\n  - Subtypes must honor the parent's behavioral contract (never strengthen preconditions, weaken invariants, or throw surprise `UnsupportedOperationException` on promised parent actions).\n  - Classic trap: `Square extends Rectangle` breaks callers assuming `setWidth()` leaves height independent!\n\n• **I — Interface Segregation Principle (ISP)**:\n  - Prefer compact role interfaces (`Printer`, `Scanner`) over bloated `SmartAllInOneMachine` forcing empty stub implementations.\n\n• **D — Dependency Inversion Principle (DIP)**:\n  - High-level policy (`OrderService`) and low-level details (`PostgresOrderRepo`) BOTH depend on the `OrderRepository` abstraction — the core of Clean/Hexagonal Architecture and Spring DI!",
            whyItExists: "Makes modules swappable (Postgres <-> In-Memory fake in unit tests) and eliminates runtime subtype surprises.",
            codeDemo: {
              language: "java",
              code: "// ISP: split focused roles\ninterface Workable { void work(); }\ninterface Eatable  { void lunchBreak(); }\nclass RobotWorker implements Workable { public void work() {} } // No forced eat()!\n\n// DIP: High-level service depends on abstraction, NOT concrete MySqlRepo\ninterface OrderRepository { void save(Order o); }\nclass OrderService {\n    private final OrderRepository repo; // Swappable: JPA, Mongo, or In-Memory fake!\n    OrderService(OrderRepository repo) { this.repo = repo; }\n}",
              explanation: "ISP keeps `RobotWorker` clean of unused methods, while DIP allows injecting any `OrderRepository` implementation seamlessly."
            },
            tradeoffs: "• Even JDK's own `Collections.unmodifiableList()` compromises strict LSP slightly (`add()` throws `UnsupportedOperationException` at runtime) — which is why modern libraries separate read-only vs mutable contracts where clarity matters.",
            followUpQuestions: [
              {
                "question": "How is Dependency Inversion (DIP) different from Dependency Injection (DI)?",
                "answer": "**DIP** is the architectural design principle (*depend on interfaces, not concrete classes*). **DI** is the wiring technique (passing those dependencies in via constructors rather than calling `new`), which makes obeying DIP easy."
              },
              {
                "question": "Give a classic Liskov Substitution Principle (`LSP`) violation found inside Java's own JDK `Collection` hierarchy!",
                "answer": "`Collections.unmodifiableList(list)` returns a `List` whose `.add()` compiles cleanly yet throws `UnsupportedOperationException` at runtime—surprising callers trusting `List` mutability contracts (`which drove immutable Value types`)."
              }
            ],
            usedInProduction: "Spring Boot ports-and-adapters (Hexagonal Architecture) and clean microservice unit testing.",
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
            quickAnswer: "Singleton ensures only **one instance** exists with a global access point. The cleanest bullet-proof Java implementation is **Enum Singleton (`enum Singleton { INSTANCE; }`)** because the JVM guarantees thread safety, serialization safety, and blocks reflection attacks natively (or **Bill Pugh Static Inner Holder** for lazy class initialization; **Spring Singleton Scope** handles one-per-`ApplicationContext` cleanly in Spring apps).",
            mentalModel: "Imagine a country's single central reserve vault — everyone references the exact same vault, and using an **Enum Singleton** puts JVM physics behind the vault door so neither deserialization nor Java Reflection can forge a duplicate copy!",
            whatItIs: "1. **Eager (`private static final`)**:\n  - Created at class loading\n  - Thread-safe, simple, wastes RAM if unused.\n2. **Synchronized Method**: Lazy and safe, but every `getInstance()` call acquires a slow lock bottleneck.\n3. **Double-Checked Locking (`volatile` REQUIRED)**:\n  - Checks `null` outside lock -> synchronizes once -> checks `null` again.\n  - **`volatile` is critical** to stop JVM instruction reordering from exposing a half-constructed object!\n4. **Bill Pugh (Static Inner Holder Class)**: Thread-safe lazy initialization guaranteed by JVM class-loading without explicit locks (class `Holder` loads only on first `getInstance()`!).\n5. **Enum Singleton (*Effective Java* Best Choice)**: Inherently thread-safe, serialization-safe, and **reflection-proof** (`Constructor.newInstance()` throws `IllegalArgumentException` on enums!).\n6. **Spring Singleton Scope**: Default one-bean-per-`ApplicationContext` (NOT per-JVM!), stored inside Spring's `ConcurrentHashMap` cache.",
            whyItExists: "Coordinates shared global managers (`Runtime.getRuntime()`, metrics collectors, connection pools) — though in Spring Boot, constructor-injected singleton beans avoid global static coupling.",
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
              explanation: "Enum Singleton eliminates double-checked locking boilerplate and reflection bugs, while Bill Pugh Holder delays initialization cleanly until first access."
            },
            tradeoffs: "• Global singletons hide dependencies and complicate parallel unit testing — inside Spring Boot, prefer constructor-injected beans over manual static singletons.",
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
            followUpQuestions: [
              {
                "question": "Why does `new Object()` NOT run atomically without `volatile` in Double-Checked Locking?",
                "answer": "`instance = new Singleton()` executes 3 instructions: (1) allocate memory, (2) run constructor, (3) assign pointer to `instance`. Without `volatile`, the JVM/CPU can reorder steps 2 and 3 — letting Thread B read a non-null pointer whose fields are still `0`/`null`!"
              },
              {
                "question": "Why isn't Bill Pugh Static Inner Class Singleton broken even under concurrent classloading across 16 threads?",
                "answer": "The JVM specification strictly guarantees **class initialization (`<clinit>`) is thread-safe and executed atomically once** via an internal classloader lock—delivering lazy zero-`synchronized`-overhead instantiation until `getInstance()` accesses `Holder.INSTANCE`!"
              }
            ],
            usedInProduction: "`Runtime.getRuntime()`, SLF4J `LoggerFactory`, Spring `DefaultSingletonBeanRegistry`, HikariCP registries.",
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
            quickAnswer: "The Builder pattern constructs complex immutable objects step-by-step via readable chained methods (`.timeout(5s).header(...).build()`), replacing error-prone constructors with 6+ optional parameters (**telescoping constructor anti-pattern**). Real Java examples: `HttpRequest.newBuilder()`, `StringBuilder`, `WebClient.builder()`, and Lombok `@Builder`.",
            mentalModel: "Ordering a custom burrito in line: instead of barking 10 positional booleans (`new Burrito(true, false, true, null, ...)`), you call readable named steps `.rice(\"brown\").beans(\"black\").build()`, where `.build()` checks validity and hands back a sealed immutable burrito!",
            whatItIs: "• **Problem Solved (Telescoping Constructors)**: `new User(name, null, 30, null, \"NY\", true)` is unreadable and swaps same-type Strings silently (`city` vs `state`).\n\n• **3 Core Parts (Effective Java Inner Builder)**:\n  - **Immutable Product**: Private constructor + `private final` fields + defensive copies (`List.copyOf`).\n**Static Inner `Builder`:**\n• Takes mandatory params in its constructor\n• Exposes fluent setters returning `this` for optional fields.\n  - **`.build()` Validation**: Enforces cross-field invariants cleanly *before* creating the Product.",
            whyItExists: "Java lacks named optional method arguments (unlike Kotlin/Python); Builder delivers named readable parameters alongside thread-safe immutability.",
            codeDemo: {
              language: "java",
              code: "public final class OrderRequest {\n    private final String id;          // required\n    private final int retries;        // optional\n    private final List<String> tags;  // immutable copy\n\n    private OrderRequest(Builder b) {\n        this.id = b.id;\n        this.retries = b.retries;\n        this.tags = List.copyOf(b.tags);\n    }\n\n    public static class Builder {\n        private final String id;\n        private int retries = 3;\n        private final List<String> tags = new ArrayList<>();\n\n        public Builder(String id) { this.id = Objects.requireNonNull(id); }\n        public Builder retries(int retries) { this.retries = retries; return this; }\n        public Builder tag(String tag) { this.tags.add(tag); return this; }\n        public OrderRequest build() {\n            if (retries < 0) throw new IllegalStateException(\"retries >= 0\");\n            return new OrderRequest(this);\n        }\n    }\n}\n// OrderRequest req = new OrderRequest.Builder(\"ORD-1\").retries(5).tag(\"vip\").build();",
              explanation: "Required fields sit in the `Builder` constructor while optional defaults live cleanly inside fluent chain methods validated in `.build()`."
            },
            tradeoffs: "• Adds boilerplate field duplication in plain Java — use **Lombok `@Builder`** (plus `@Builder.Default` / `@Singular`) or a Java `record` when few optional fields exist.",
            followUpQuestions: [
              {
                "question": "How is Builder different from a Java `record`?",
                "answer": "`record` reduces data boilerplate when all fields are fixed and simple; combining a `record` with a `static Builder` (or Lombok `@Builder` on a record constructor) handles optional fields cleanly."
              },
              {
                "question": "Where should mandatory field invariants be validated cleanly inside a Builder Pattern (`Constructor` vs `.build()`)?",
                "answer": "Require mandatory non-null IDs directly in `Order.builder(orderId, userId)` (enforced cleanly at **compile time**!) and validate cross-field invariants (`startDate < endDate`) inside `.build()` before returning the immutable target."
              }
            ],
            usedInProduction: "`HttpRequest.newBuilder()`, Spring `WebClient.builder()`, Protobuf messages, Lombok DTOs.",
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
            quickAnswer: "**Factory Method** uses one creation method (or factory helper) to instantiate **one specific product family** (e.g., `NotificationFactory.create(\"SMS\")` -> returns `Notification`). **Abstract Factory** groups multiple related factory methods together to create **entire matching suites of products** (e.g., `CloudInfraFactory` creates matching `Storage` + `Queue` + `Database` for AWS vs Azure without mixing incompatible cloud parts!).",
            mentalModel: "**Factory Method** is a coffee machine with one button returning either Espresso or Latte (`Coffee` interface). **Abstract Factory** is an IKEA room-set kit (`ModernRoomFactory` vs `VictorianRoomFactory`) guaranteed to produce matching Chair + Table + Sofa from the exact same style family!",
            whatItIs: "• **Simple / Factory Method Pattern**:\n  - Encapsulates object creation (`new`) behind an interface (`Shape` / `PaymentGateway`).\n  - Removes brittle `new Stripe()` hardcoding from business services.\n  - Built into JDK: `Calendar.getInstance()`, `NumberFormat.getInstance()`, `List.of()`, `EnumSet.of()`.\n\n• **Abstract Factory Pattern**:\n  - Factory of factories — produces a **family of related/compatible dependencies**.\n  - Ensures client code never accidentally mixes `AwsS3Storage` with `GcpPubSubQueue`.\n  - Built into JDK: `DocumentBuilderFactory.newInstance()`, Spring's `BeanFactory`.",
            whyItExists: "Follows **Open/Closed** and **Dependency Inversion** by separating object creation complexity from core domain logic.",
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
              explanation: "Client services wired with `CloudProviderFactory` never accidentally pair an AWS queue with a GCP storage client."
            },
            tradeoffs: "• Don't add a heavy Abstract Factory when a simple Spring `@Bean` or static helper (`User.of(...)`) suffices.",
            followUpQuestions: [
              {
                "question": "Where do Factory patterns show up inside the Java Standard Library?",
                "answer": "`Optional.of()`, `List.of()`, `EnumSet.allOf()`, `Executors.newVirtualThreadPerTaskExecutor()`, and `DocumentBuilderFactory.newInstance()`."
              },
              {
                "question": "Compare Spring's `BeanFactory` vs Factory Method pattern cleanly.",
                "answer": "Simple/Factory Method centralizes single-product instantiation (`NotificationFactory.create(EMAIL)`), whereas Abstract Factory (`WinUiFactory` vs `MacUiFactory`) guarantees consistent matching families (`Button + Checkbox`); Spring IoC generalizes configuration registries declaratively."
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
            quickAnswer: "**Strategy** swaps the **core algorithm** dynamically at runtime (e.g., `Comparator`, `CompressionStrategy`, choosing `CreditCard` vs `UPI` pay), replacing `if/else` chains cleanly. **Decorator** wraps an object inside layers implementing the **same interface** to stack **extra behaviors/responsibilities** dynamically (e.g., `BufferedReader(new FileReader())`, Spring Security filters, Caffeine caching decorator).",
            mentalModel: "• **Strategy**: Choosing *which mode of transport* gets you there — Car, Train, or Plane (`routeStrategy.travel()`).\n• **Decorator**: Putting layers of winter clothes onto yourself (`Raincoat(Sweater(TShirt))`) — each outer layer adds warmth/waterproofing while still being *wearable clothing*!",
            whatItIs: "• **Strategy Pattern (Behavioral — Interchangeable Guts)**:\n  - Defines an algorithm family behind a common `@FunctionalInterface` or interface.\n  - Eliminates giant `if (mode == ZIP) ... else if (mode == GZIP)` branches.\n  - Can pass a lambda inline in Java 8+ (`list.sort(Comparator.comparing(...))`)!\n\n• **Decorator Pattern (Structural — Stackable Onion Skins)**:\n  - Wrapper class **implements AND holds** the exact same interface.\n  - Stacks features cleanly at runtime without subclass explosion (`CachedRetryHttpClient` = `RetryDecorator(LoggingDecorator(BasicHttpClient))`).\n  - Powers Java `java.io` (`new BufferedInputStream(new GZIPInputStream(new FileInputStream(...)))`).",
            whyItExists: "Avoids inheritance explosion (`LoggedRetriedCompressedBufferedReader` subclasses!) while letting teams compose or swap behavior cleanly.",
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
              explanation: "`LoggingWriter` wraps any `DataWriter` cleanly and can stack with `EncryptedWriter`, `RetryWriter`, etc., in any combination."
            },
            tradeoffs: "• Heavy Decorator stacks make debugging stack frames deeper\n• Strategy needs a registry/factory lookup if many algorithms exist.",
            followUpQuestions: [
              {
                "question": "How is Spring AOP / Proxy different from a manual Decorator?",
                "answer": "Manual Decorators wrap objects explicitly at instantiation time; Spring AOP automatically generates dynamic JDK/CGLIB wrapper proxies at startup based on annotations (`@Transactional`, `@Cacheable`, `@Async`)."
              },
              {
                "question": "How does `java.io` combine Decorator extensively (`new BufferedReader(new InputStreamReader(new FileInputStream(...)))`) vs Strategy in `Comparator`?",
                "answer": "`java.io` wraps streams dynamically adding buffering or GZIP layers implementing identical `InputStream` contracts (`Decorator`), whereas `Collections.sort(list, comparator)` delegates an orthogonal comparison algorithm cleanly (`Strategy`)."
              }
            ],
            usedInProduction: "Java I/O streams, Spring `BeanFactory`, Resilience4j functional decorators (`Decorators.ofSupplier(...)`), and `Comparator` strategies.",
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
            quickAnswer: "The Observer Pattern defines a one-to-many **publisher-subscriber** relationship: when the Subject changes state, it notifies registered Listeners automatically without coupling the publisher to specific subscriber classes. In modern Spring Boot, avoid deprecated `java.util.Observable` — use **`ApplicationEventPublisher`** + **`@EventListener`** (or **`@TransactionalEventListener`** + Kafka for microservices).",
            mentalModel: "A YouTube channel (**Subject**) doesn't personally email every viewer; subscribers hit the notification bell (**Listeners**), and whenever a new video drops, everyone gets pinged without the creator rewriting their video!",
            whatItIs: "• **How Observer Decouples Code**:\n  - `OrderService` publishes `OrderPlacedEvent(orderId)` once.\n  - Separate `InventoryListener`, `AnalyticsListener`, and `EmailListener` react independently.\n\n• **Why `java.util.Observable` Was Deprecated (Java 9+)**: It was a concrete **class** (blocking other inheritance), synchronized everything blindly, and didn't specify rich typed payloads.\n\n• **Spring Boot `@EventListener` & Pitfall**:\n  - Synchronous by default on caller thread unless marked **`@Async`**.\n  - Use **`@TransactionalEventListener(phase = AFTER_COMMIT)`** so emails/Kafka events only fire if the DB transaction ACTUALLY commits!",
            whyItExists: "Stops `OrderService` constructors from accumulating 12 injected dependencies (`Email`, `Push`, `Loyalty`, `Audit`, `Warehouse`, `Analytics`...).",
            codeDemo: {
              language: "java",
              code: "// Modern Spring Observer with Record event:\npublic record OrderCompletedEvent(String orderId, String userEmail) {}\n\n@Service class CheckoutService {\n    private final ApplicationEventPublisher publisher;\n    CheckoutService(ApplicationEventPublisher p) { this.publisher = p; }\n\n    @Transactional public void complete(Order o) {\n        // save order...\n        publisher.publishEvent(new OrderCompletedEvent(o.id(), o.email()));\n    }\n}\n\n@Component class EmailReceiptListener {\n    @Async\n    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\n    public void onOrder(OrderCompletedEvent ev) { /* safely send receipt! */ }\n}",
              explanation: "`@TransactionalEventListener(AFTER_COMMIT)` guarantees customers never get an order confirmation email if the SQL transaction rolls back!"
            },
            tradeoffs: "• In-process events vanish if the JVM crashes mid-async execution — for cross-service durability, save to a **Transactional Outbox** table and publish to Kafka!",
            followUpQuestions: [
              {
                "question": "Does Spring `@EventListener` run synchronously or asynchronously by default?",
                "answer": "**Synchronously** inside the publisher's thread and transaction! Add `@Async` + `@EnableAsync` (or `AFTER_COMMIT`) when slow work shouldn't delay the HTTP response."
              },
              {
                "question": "Why can naive in-memory Observer listeners cause memory leaks or slow API responses in Java?",
                "answer": "1. Subjects hold strong references retaining dead UI/session listeners forever unless unregistered cleanly (`WeakReference` / `.unsubscribe()`). 2. Synchronous listeners slow core writes unless pushed onto async executors or Spring `@TransactionalEventListener(AFTER_COMMIT)`!"
              }
            ],
            usedInProduction: "Spring `ApplicationEventPublisher`, GUI listeners, Reactive streams (`Flux`/`Subscriber`), and Kafka/EventBridge fan-out.",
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
            quickAnswer: "Declare the class **`final`** (so subclasses can't override getters cleanly), make all fields **`private final`**, provide **no setters**, and make **defensive copies** (`List.copyOf()`, `new Date(d.getTime())`) both entering the constructor and leaving getters. Java 16+ **`record`s** handle most boilerplate automatically, but still need defensive copies for mutable fields like `List` or `Date`!",
            mentalModel: "A museum document locked in glass: visitors can read it (`getters`), subclasses can't swap pages (`final` class), and anyone asking for a folder gets a fresh photocopy (**defensive copy**), never the master.",
            whatItIs: "**The 5 Golden Rules:**\n1. **`final` class**: Blocks sneaky subclass mutation overrides.\n2. **`private final` fields**: Single assignment at construction time (**JMM final-field freeze guarantee** makes safe publishing lock-free!).\n3. **Zero mutator/setter methods**.\n4. **Defensive copy IN (Constructor)**: Duplicate passed mutable objects (`new Date(d.getTime())`, `List.copyOf(list)`).\n5. **Defensive copy OUT (Getters)**: Never return raw internal `Date` or mutable `List` references!\n\n• **Records Nuance**: A `record(List<String> items)` makes only the list *reference* `final` (shallow immutability) — override the compact constructor with `items = List.copyOf(items)` for true deep immutability.",
            whyItExists: "Eliminates multi-thread locking overhead, guarantees reliable `HashMap` / `HashSet` key hashes, and stops silent shared-state aliasing bugs.",
            codeDemo: {
              language: "java",
              code: "public final class ImmutableEmployee {\n    private final String name;\n    private final Date joinDate;\n    private final List<String> skills;\n\n    public ImmutableEmployee(String name, Date joinDate, List<String> skills) {\n        this.name = name;\n        this.joinDate = new Date(joinDate.getTime()); // Defensive copy IN\n        this.skills = List.copyOf(skills);            // Unmodifiable true copy IN\n    }\n\n    public Date getJoinDate() { return new Date(joinDate.getTime()); } // Copy OUT!\n    public List<String> getSkills() { return skills; } // Already unmodifiable\n}",
              explanation: "Mutating the caller's original `Date` or `List` after constructing `ImmutableEmployee` leaves the object completely untouched."
            },
            tradeoffs: "• Requires allocating a new copy on changes (e.g. `withAge(...)`), though modern Eden GC handles small immutable objects almost for free.",
            followUpQuestions: [
              {
                "question": "Why is `Collections.unmodifiableList(list)` dangerous inside an immutable constructor without copying?",
                "answer": "Because `unmodifiableList` wraps the original list as a **live view** — if the caller still holds `list` and runs `list.add(\"hack\")`, your immutable object mutates secretly! Always use `List.copyOf(list)` or `new ArrayList<>(list)`."
              },
              {
                "question": "Why must you store `new Date(inputDate.getTime())` defensively instead of `this.birthDate = birthDate` inside an Immutable class?",
                "answer": "`java.util.Date` is mutable (`date.setYear(...)` exists!)—if callers retain a reference to the passed-in constructor argument OR mutate getter returns, your immutable invariants shatter! Defensive copies + Java 8 `LocalDate` fix this cleanly."
              }
            ],
            usedInProduction: "`String`, `java.time.LocalDate`, Guava `ImmutableMap`, Spring `@ConfigurationProperties` constructor binding, Java `record`s.",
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
            quickAnswer: "`Serializable` is a zero-method **marker interface** where the JVM serializes all non-`transient` fields automatically via reflection (`serialVersionUID` checks version match). `Externalizable` extends `Serializable` and gives you complete manual binary control through **`writeExternal()`** and **`readExternal()`** (faster, skips reflection, requires a **`public` no-arg constructor**). Modern APIs prefer **JSON (Jackson)** or **Protobuf** to avoid Java deserialization security exploits.",
            mentalModel: "`Serializable` is movers boxing your entire house automatically (slow, might accidentally pack secret notes unless marked `transient`). `Externalizable` is you writing a tight binary manifest of exactly 3 fields (`faster`, manual). JSON/Protobuf is shipping clean language-neutral cards safely.",
            whatItIs: "• **`Serializable`**:\n• Marker interface (`0` methods)\n• JVM saves every non-`static`, non-`transient` field via reflection.\n  - Declare `private static final long serialVersionUID = 1L;` explicitly so adding minor fields doesn't trigger `InvalidClassException`.\n  - Skip sensitive fields using **`transient`** (or override `readObject`/`writeObject`).\n\n• **`Externalizable`**:\n  - Requires **`writeExternal(ObjectOutput)`**, **`readExternal(ObjectInput)`**, AND a **`public` no-arg constructor**.\n  - You read/write exact fields manually in identical order -> zero reflection overhead, ignores `transient`.\n\n• **Security Warning**: Never deserialize untrusted byte streams with Java `ObjectInputStream` (gadget-chain RCE vulnerabilities!) — use **Jackson JSON**, **Protobuf**, or **Java 9+ `ObjectInputFilter`**.",
            whyItExists: "Built in Java 1.1 for RMI and servlet sessions; Externalizable tuned high-volume legacy pipelines before Protobuf/Kryo took over.",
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
              explanation: "Externalizable omits unused/sensitive fields cleanly without needing `transient`, provided the class offers a public no-arg constructor."
            },
            tradeoffs: "• **Java Serialization Security**: Vulnerable to remote code execution if deserializing untrusted network payloads — Java architects even plan long-term deprecation in favor of structured Record serialization.",
            followUpQuestions: [
              {
                "question": "What happens if `serialVersionUID` is omitted on a Serializable class?",
                "answer": "The JVM hashes class fields/signatures automatically — even adding one helper field or method alters the UID, failing deserialization of stored bytes with `InvalidClassException`."
              },
              {
                "question": "What security catastrophic vulnerability exists with Java native `ObjectInputStream.readObject()`, and why did systems migrate to JSON / Protobuf?",
                "answer": "Untrusted Java Deserialization executes arbitrary magic **Gadget Chains** (`readObject()` invokes classpath classes before type casting!) leading directly to Remote Code Execution (RCE)—modern backends ban binary `Serializable` for JSON/Protobuf + `ObjectInputFilter` allowlists!"
              }
            ],
            usedInProduction: "Modern backends use Jackson (REST JSON) or Protobuf (gRPC) / Avro (Kafka) rather than native `ObjectInputStream`.",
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
            quickAnswer: "**Stubbing** sets canned return values (`when(repo.find(1)).thenReturn(user)` / BDD `given(...).willReturn(...)`) so your test has fake input data. **Mocking verification** checks side effects and interactions (`verify(emailClient, times(1)).send(...)`) to prove collaborator methods were actually invoked cleanly.",
            mentalModel: "Stubbing is a prerecorded answering machine handing back test responses so your unit stays isolated. Mocking verification is a call log auditing whether you actually dialed the payment gateway once (and not twice!).",
            whatItIs: "• **Stubbing (Setup Fake Answers)**:\n  - Program collaborator responses via `when(mock.fn()).thenReturn(val)` or `given(mock.fn()).willReturn(val)`.\n  - Unstubbed methods default safely to `null`, `0`, `false`, or empty collections.\n\n• **Mocking Verification (Audit Calls)**:\n  - Confirm collaborator calls happened via `verify(mock, times(1)).fn(args)` or `never()`.\n\n• **`@Mock` vs `@Spy` vs `@InjectMocks`**:\n  - `@Mock`: 100% fake proxy (no real methods execute).\n  - `@Spy`: Wraps a **real** object so real methods run unless selectively stubbed (`doReturn(val).when(spy).fn()`).\n  - `@InjectMocks`: Creates the class under test and injects your `@Mock`/`@Spy` fields into its constructor.",
            whyItExists: "Keeps JUnit unit tests fast (milliseconds) and deterministic without calling live Postgres databases, Kafka brokers, or Stripe APIs.",
            codeDemo: {
              language: "java",
              code: "@ExtendWith(MockitoExtension.class)\nclass OrderServiceTest {\n    @Mock private PaymentGateway paymentGateway;\n    @Mock private OrderRepository orderRepository;\n    @InjectMocks private OrderService orderService;\n\n    @Test\n    void shouldProcessOrder() {\n        // 1. Stubbing: provide canned data\n        given(orderRepository.findById(\"1\")).willReturn(Optional.of(new Order(\"1\", 99.0)));\n        given(paymentGateway.charge(\"1\", 99.0)).willReturn(true);\n\n        // 2. Act & State Assertion\n        assertTrue(orderService.checkout(\"1\"));\n\n        // 3. Behavior Verification\n        verify(paymentGateway, times(1)).charge(\"1\", 99.0);\n        verify(orderRepository, never()).delete(any());\n    }\n}",
              explanation: "Combines clean BDD stubbing (`given().willReturn()`), return-value assertion, and focused interaction checks (`verify`)."
            },
            tradeoffs: "• Overusing `verify()` on every internal call creates brittle tests that fail on harmless refactors — assert **state/output** first and `verify()` only external side effects (emails, charges, events).",
            followUpQuestions: [
              {
                "question": "Why use `doReturn().when(spy)` instead of `when(spy.method())` on `@Spy` objects?",
                "answer": "Because `when(spy.method())` actually executes the real Java method once before recording the stub — which can trigger unwanted side effects or throw NPEs! `doReturn(...).when(spy).method()` skips executing the real method."
              },
              {
                "question": "Contrast `@Mock` vs `@Spy` vs `@InjectMocks` cleanly inside JUnit 5 Mockito tests.",
                "answer": "`@Mock` creates a 100% empty dummy returning defaults (`null`/`0`); `@Spy` wraps a **real** object calling genuine methods unless explicitly `doReturn(...).when(spy)...` stubbed; `@InjectMocks` injects those mocks automatically into the tested class constructor."
              }
            ],
            usedInProduction: "Core Spring Boot test pyramid: `@ExtendWith(MockitoExtension.class)` for ultra-fast business logic tests, paired with `@WebMvcTest` and Testcontainers.",
            relatedTopics: ["Spring Boot Testing", "Testcontainers", "Dependency Inversion"]
          }
        }
      ]
    }
  ]
};
