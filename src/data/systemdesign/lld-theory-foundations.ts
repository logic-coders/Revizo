import { Category } from "@/types";

export const lldTheoryFoundationsCategory: Category = {
  id: "lld-theory-foundations",
  title: "LLD Foundations: OOP, Relationships, Coupling & UML",
  icon: "🧱",
  subTopics: [
    {
      id: "lld-oop-fundamentals",
      title: "OOP Fundamentals, Classes, Interfaces & Abstract Classes",
      questions: [
        {
          id: "sd-lld-theory-oop-1",
          question:
            "How do the four OOP pillars (Encapsulation, Abstraction, Inheritance, Polymorphism) translate into clean Low-Level Design?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-15",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "In LLD, Encapsulation protects invariants inside classes, Abstraction hides volatile implementation details behind interfaces, Inheritance shares reusable base behavior only for true IS-A hierarchies, and Polymorphism lets services swap behaviors (e.g., pricing or payment strategies) at runtime without `if/else` chains.",
            mentalModel:
              "Think of a car dashboard: the pedals and steering wheel are Abstraction, the sealed engine control unit is Encapsulation, swapping a petrol engine for an electric motor using the same pedal interface is Polymorphism, and specialized Vehicle subclasses sharing common chassis fields is Inheritance.",
            whatItIs:
              "**1. Encapsulation:** Bundle state and the methods that mutate it together, keeping fields `private` so callers cannot put an object into an invalid state (e.g., a `BankAccount` only changes `balance` through `deposit()` and `withdraw()`).\n\n**2. Abstraction:** Expose *what* a component does (`PaymentProcessor.charge()`) while hiding *how* it does it (Stripe HTTP call vs Razorpay SDK).\n\n**3. Inheritance:** Share common structure and behavior from a parent class (`Account -> SavingsAccount, CurrentAccount`). Overuse creates rigid hierarchies.\n\n**4. Polymorphism:** Call the same method on a parent/interface reference and let runtime dispatch execute the right subclass behavior.",
            whyItExists:
              "Without OOP discipline, business rules leak into controllers and utility functions, creating god classes where changing one rule (like adding a new discount or payment method) breaks unrelated code.",
            internalWorking:
              "At runtime, the JVM resolves polymorphic calls via **dynamic method dispatch (vtable lookup)** on the actual heap object type, while compile-time checks validate the contract on the reference type.",
            codeDemo: {
              language: "java",
              code: `public interface PaymentProcessor {
    boolean charge(String orderId, double amount);
}

public class StripeProcessor implements PaymentProcessor {
    @Override
    public boolean charge(String orderId, double amount) {
        // Encapsulated Stripe API call
        return amount > 0;
    }
}

public class CheckoutService {
    private final PaymentProcessor processor; // Abstraction + Polymorphism

    public CheckoutService(PaymentProcessor processor) {
        this.processor = processor;
    }

    public boolean pay(String orderId, double amount) {
        return processor.charge(orderId, amount);
    }
}`,
              explanation:
                "CheckoutService depends only on the PaymentProcessor abstraction. Swapping Stripe for UPI requires zero changes to CheckoutService.",
            },
            tradeoffs:
              "Over-engineering every tiny class with unnecessary interfaces adds extra wrapper layers. Apply interfaces at boundaries that vary (external gateways, pricing rules, storage backends).",
            usedInProduction:
              "Every Spring Boot and Java enterprise service uses interface-based polymorphism for payment gateways, notification channels, and repository layers.",
            importantTakeaways: [
              "Encapsulation protects object invariants; never expose mutable collections directly via getters.",
              "Program to an interface, not an implementation.",
              "Prefer polymorphism over type-checking switch/if-else blocks.",
            ],
            relatedTopics: [
              { title: "Classes, Interfaces & Abstract Classes", id: "sd-lld-theory-oop-2" },
              { title: "Open/Closed Principle (OCP)", id: "lld-solid-2" },
            ],
          },
        },
        {
          id: "sd-lld-theory-oop-2",
          question:
            "Classes, Objects, Interfaces vs Abstract Classes: How do you choose between an Interface and an Abstract Class in LLD?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-15",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "Use an **Interface** to define a capability contract (`Comparable`, `NotificationChannel`) that unrelated classes can implement (multiple inheritance of type). Use an **Abstract Class** when closely related classes share common mutable state, constructor initialization, and a partial template workflow.",
            mentalModel:
              "An Abstract Class says 'what you ARE' (e.g., `Vehicle` with `plateNumber` and `chassisId`), whereas an Interface says 'what you CAN DO' (e.g., `ElectricChargeable`, `Trackable`).",
            whatItIs:
              "- **Class & Object:** A class is the compile-time blueprint (fields + methods); an object is a runtime heap instance with identity, state, and behavior.\n- **Interface:** Pure behavioral contract (plus `default`/`static` helpers). Cannot hold instance fields or constructors; a class can implement multiple interfaces.\n- **Abstract Class:** Partial implementation that can hold `protected` fields, constructors, and both concrete and `abstract` methods; a class can extend only one abstract class in Java.",
            whyItExists:
              "Choosing an abstract class when you only need a contract locks subclasses out of extending any other base class. Conversely, using an interface when 5 subclasses duplicate the exact same state fields and constructor validation causes code duplication.",
            comparisonTable: {
              title: "Interface vs Abstract Class in LLD",
              headers: ["Dimension", "Interface", "Abstract Class"],
              rows: [
                ["Purpose", "Capability / Role contract (CAN-DO)", "Shared base identity & state (IS-A)"],
                ["Instance State", "No instance fields (only constants)", "Supports mutable/final instance fields"],
                ["Constructors", "None", "Yes, enforces subclass initialization"],
                ["Multiple Inheritance", "A class can implement many", "Single class inheritance only"],
                ["Best For", "Strategies, Gateways, Listeners", "Template Method, Domain Base Entities"],
              ],
            },
            codeDemo: {
              language: "java",
              code: `public interface Trackable {
    String currentLocation();
}

public abstract class Vehicle {
    protected final String licensePlate;

    protected Vehicle(String licensePlate) {
        this.licensePlate = licensePlate;
    }

    public abstract double calculateParkingFee(long hours);
}

public class ElectricCar extends Vehicle implements Trackable {
    public ElectricCar(String plate) { super(plate); }

    @Override
    public double calculateParkingFee(long hours) { return hours * 20.0; }

    @Override
    public String currentLocation() { return "Floor-2-EV-04"; }
}`,
              explanation:
                "Vehicle provides shared state (licensePlate) and constructor enforcement, while Trackable adds an independent capability.",
            },
            usedInProduction:
              "Java Collections (`List` interface + `AbstractList` skeletal implementation) and Spring Security (`UserDetails` interface).",
            importantTakeaways: [
              "Start with an interface for service contracts and strategies.",
              "Introduce an abstract base class only when subclasses truly share state or template steps.",
            ],
            relatedTopics: [
              { title: "Association, Aggregation & Composition", id: "sd-lld-theory-rel-1" },
              { title: "Template Method Pattern", id: "lld-behav-7" },
            ],
          },
        },
        {
          id: "sd-lld-theory-oop-3",
          question:
            "How do Object Lifecycle, Immutability, and equals()/hashCode() prevent subtle bugs in LLD?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-15",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "Designing value objects (like `Money`, `Coordinate`, or `TicketId`) as **immutable** with consistent `equals()` and `hashCode()` makes them thread-safe, prevents accidental state corruption across callers, and guarantees they behave reliably as `HashMap` or `HashSet` keys.",
            mentalModel:
              "If a `HashMap` key mutates after insertion, its `hashCode()` changes and the entry becomes lost in the wrong bucket forever. Immutable keys make that bug impossible.",
            whatItIs:
              "**Object Lifecycle:** Creation (`new` / Factory) -> Initialization (Constructor validates invariants) -> Active Use -> Unreachable -> Garbage Collection.\n\n**Immutability Rules in Java:**\n1. Mark the class `final` (or use a `record`).\n2. Make all fields `private final`.\n3. Provide no setters.\n4. Perform defensive copies on mutable inputs/outputs (like `List` or `Date`).",
            whyItExists:
              "In concurrent LLD systems (Parking Lot, BookMyShow, Splitwise), shared mutable objects cause race conditions and inconsistent cache/map lookups.",
            codeDemo: {
              language: "java",
              code: `public record Money(long minorUnits, String currency) {
    public Money {
        if (minorUnits < 0) throw new IllegalArgumentException("Negative money");
        if (currency == null || currency.isBlank()) throw new IllegalArgumentException("Currency required");
    }

    public Money add(Money other) {
        if (!this.currency.equals(other.currency)) {
            throw new IllegalArgumentException("Currency mismatch");
        }
        return new Money(this.minorUnits + other.minorUnits, this.currency);
    }
}`,
              explanation:
                "Java records automatically generate final fields, value-based equals(), and consistent hashCode(), while the compact constructor enforces invariants at creation time.",
            },
            usedInProduction:
              "Financial ledgers, seat coordinates, and cache keys in high-concurrency Java services.",
            importantTakeaways: [
              "Always override hashCode() whenever you override equals().",
              "Prefer immutable value objects (`record`) for IDs, Money, and DateRanges.",
            ],
            relatedTopics: [
              { title: "Builder Pattern", id: "lld-create-3" },
              { title: "Prototype & Deep Copy", id: "lld-create-4" },
            ],
          },
        },
      ],
    },
    {
      id: "lld-relationships-coupling",
      title: "Class Relationships, Coupling, Cohesion & Composition over Inheritance",
      questions: [
        {
          id: "sd-lld-theory-rel-1",
          question:
            "Explain Association, Aggregation, Composition, and Dependency with ownership lifetimes and UML notation.",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-15",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "All four represent relationships between classes, ordered from weakest to strongest ownership: **Dependency** (uses temporarily in a method), **Association** (long-lived reference), **Aggregation** (weak HAS-A where child survives parent deletion), and **Composition** (strong HAS-A where parent owns the child's lifecycle).",
            mentalModel:
              "A `Driver` *uses* a `Car` (Association), a `Library` *holds* `Books` that still exist if the branch closes (Aggregation), and a `House` *owns* `Rooms` that cannot exist without the house (Composition).",
            whatItIs:
              "- **Dependency (`- - >`):** Class A mentions Class B as a method parameter or local variable.\n- **Association (`───>`):** Class A holds a field reference to Class B (`Order -> Customer`).\n- **Aggregation (`◇───`):** Hollow diamond. Parent groups children, but children are created externally and can outlive the parent (`Department ◇── Professor`).\n- **Composition (`◆───`):** Filled diamond. Parent creates and exclusively owns children (`ParkingLot ◆── ParkingFloor ◆── ParkingSpot`).",
            whyItExists:
              "Clarifying ownership in interviews tells you which class is responsible for creating, validating, and deleting child entities, and prevents memory leaks or orphaned records.",
            codeDemo: {
              language: "java",
              code: `// Composition: ParkingLot creates and owns ParkingFloors
public class ParkingLot {
    private final List<ParkingFloor> floors = new ArrayList<>();
    private final PricingStrategy pricing; // Aggregation / Association (injected)

    public ParkingLot(int floorCount, PricingStrategy pricing) {
        this.pricing = pricing;
        for (int i = 1; i <= floorCount; i++) {
            floors.add(new ParkingFloor(i));
        }
    }

    // Dependency: Ticket is created/used inside this method interaction
    public Ticket park(Vehicle v) {
        return new Ticket(v.getPlate());
    }
}`,
              explanation:
                "ParkingFloors are constructed inside ParkingLot (Composition), PricingStrategy is injected from outside (Aggregation), and Vehicle is passed per call (Dependency).",
            },
            classDiagram: {
              title: "UML Class Relationships Spectrum",
              subtitle: "Click Play to step through Dependency, Association, Aggregation, and Composition",
              designPatterns: ["Composition", "Aggregation", "Dependency"],
              classes: [
                {
                  name: "ParkingLot",
                  stereotype: "class",
                  description: "Root aggregate owning floors and referencing a pricing strategy.",
                  attributes: [
                    { visibility: "-", name: "floors", type: "List<ParkingFloor>" },
                    { visibility: "-", name: "pricing", type: "PricingStrategy" },
                  ],
                  methods: [{ visibility: "+", name: "park", parameters: "v: Vehicle", returnType: "Ticket" }],
                },
                {
                  name: "ParkingFloor",
                  stereotype: "class",
                  description: "Owned child created and destroyed with ParkingLot.",
                  attributes: [{ visibility: "-", name: "floorNumber", type: "int" }],
                  methods: [{ visibility: "+", name: "findFreeSpot", parameters: "", returnType: "ParkingSpot" }],
                },
                {
                  name: "PricingStrategy",
                  stereotype: "interface",
                  description: "Injected strategy that exists independently of ParkingLot.",
                  attributes: [],
                  methods: [{ visibility: "+", name: "calculate", parameters: "hours: long", returnType: "double" }],
                },
                {
                  name: "Vehicle",
                  stereotype: "class",
                  description: "External entity passed temporarily to park().",
                  attributes: [{ visibility: "-", name: "plate", type: "String" }],
                  methods: [{ visibility: "+", name: "getPlate", parameters: "", returnType: "String" }],
                },
              ],
              relationships: [
                { from: "ParkingLot", to: "ParkingFloor", type: "composition", label: "owns", multiplicity: "1..*" },
                { from: "ParkingLot", to: "PricingStrategy", type: "aggregation", label: "uses injected", multiplicity: "1" },
                { from: "ParkingLot", to: "Vehicle", type: "dependency", label: "accepts in park()" },
              ],
            },
            usedInProduction:
              "Domain-Driven Design (DDD) uses Composition boundaries to define Aggregate Roots and database cascade rules.",
            importantTakeaways: [
              "Composition = strong lifecycle ownership (filled diamond).",
              "Aggregation = shared/injected reference (hollow diamond).",
              "Dependency = method-level temporary usage (dashed arrow).",
            ],
            relatedTopics: [
              { title: "Coupling, Cohesion & Composition over Inheritance", id: "sd-lld-theory-rel-2" },
              { title: "UML Class Diagrams", id: "sd-lld-theory-uml-1" },
            ],
          },
        },
        {
          id: "sd-lld-theory-rel-2",
          question:
            "Explain Coupling vs Cohesion, and why 'Favor Composition over Inheritance' is a core LLD rule.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-15",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "**High Cohesion** means a class has a single, tightly focused responsibility; **Low Coupling** means classes depend on small abstractions rather than concrete internals. **Composition over Inheritance** achieves both by assembling behaviors via pluggable fields instead of fragile subclass hierarchies.",
            mentalModel:
              "Inheritance is like welding parts together at compile time; Composition is like plugging USB-C accessories in and out at runtime.",
            whatItIs:
              "- **Cohesion:** How closely the methods and fields inside one class belong together. Low cohesion = 'God class' doing auth, billing, and email.\n- **Coupling:** How strongly two classes depend on each other's implementation details.\n- **Fragile Base Class Problem:** Changing a parent class method silently breaks subclasses. Adding `Flying` and `Swimming` via inheritance causes combinatorial class explosion (`FlyingCar`, `AmphibiousCar`, `FlyingAmphibiousCar`).",
            whyItExists:
              "Software requirements change constantly. Inheritance locks behavior at compile time; composition lets you swap behaviors dynamically and test each component in isolation.",
            codeDemo: {
              language: "java",
              code: `// Composition over Inheritance: assemble capabilities instead of subclassing
public interface DriveBehavior { void drive(); }
public interface FlyBehavior { void fly(); }

public class ModularVehicle {
    private final DriveBehavior driveBehavior;
    private final FlyBehavior flyBehavior; // nullable or NoOpFly

    public ModularVehicle(DriveBehavior driveBehavior, FlyBehavior flyBehavior) {
        this.driveBehavior = driveBehavior;
        this.flyBehavior = flyBehavior;
    }

    public void move() {
        driveBehavior.drive();
        flyBehavior.fly();
    }
}`,
              explanation:
                "Instead of creating 2^N subclasses for every combination of capabilities, ModularVehicle composes DriveBehavior and FlyBehavior.",
            },
            classDiagram: {
              title: "Composition Over Inheritance",
              subtitle: "Composing behaviors avoids exponential subclass hierarchies",
              designPatterns: ["Composition", "Strategy"],
              classes: [
                {
                  name: "ModularVehicle",
                  stereotype: "class",
                  description: "Delegates movement to composed behavior interfaces.",
                  attributes: [
                    { visibility: "-", name: "driveBehavior", type: "DriveBehavior" },
                    { visibility: "-", name: "flyBehavior", type: "FlyBehavior" },
                  ],
                  methods: [{ visibility: "+", name: "move", parameters: "", returnType: "void" }],
                },
                {
                  name: "DriveBehavior",
                  stereotype: "interface",
                  description: "Pluggable ground movement strategy.",
                  attributes: [],
                  methods: [{ visibility: "+", name: "drive", parameters: "", returnType: "void" }],
                },
                {
                  name: "FlyBehavior",
                  stereotype: "interface",
                  description: "Pluggable aerial movement strategy.",
                  attributes: [],
                  methods: [{ visibility: "+", name: "fly", parameters: "", returnType: "void" }],
                },
              ],
              relationships: [
                { from: "ModularVehicle", to: "DriveBehavior", type: "composition", label: "delegates" },
                { from: "ModularVehicle", to: "FlyBehavior", type: "composition", label: "delegates" },
              ],
            },
            usedInProduction:
              "Game engines (Entity-Component-System), Java I/O Decorators, and Spring Boot service composition.",
            importantTakeaways: [
              "Aim for High Cohesion inside classes and Loose Coupling between classes.",
              "Use inheritance only for genuine, stable IS-A relationships; use composition for everything else.",
            ],
            relatedTopics: [
              { title: "Single Responsibility Principle (SRP)", id: "lld-solid-1" },
              { title: "Bridge Pattern", id: "sd-lld-pat-1" },
            ],
          },
        },
        {
          id: "sd-lld-theory-rel-3",
          question:
            "How do Dependency Injection (DI), Loose Coupling, and Extensibility make LLD codebases easy to test and evolve?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-15",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "**Dependency Injection (DI)** passes a class's dependencies from the outside (preferring **constructor injection**) rather than constructing them with `new` inside the class. This enforces loose coupling, makes unit testing trivial with mocks, and enables extensibility without modifying existing code.",
            mentalModel:
              "A lamp with a wall plug (DI) can be powered by a wall outlet, a generator, or a battery pack. A lamp soldered directly into the wall (`new ConcreteDependency()`) cannot be moved or tested separately.",
            whatItIs:
              "- **Constructor Injection (Preferred):** Guarantees required dependencies are non-null and immutable (`final`).\n- **Setter Injection:** Useful only for optional or dynamically reconfigurable dependencies.\n- **Extensibility:** Adding a new feature (e.g., `WhatsAppNotificationChannel`) requires creating one new class and wiring it in — zero edits to `NotificationService`.",
            whyItExists:
              "Hardcoding `new MySqlRepository()` inside `OrderService` makes it impossible to unit-test `OrderService` without a live MySQL database.",
            codeDemo: {
              language: "java",
              code: `public interface OrderRepository {
    void save(String orderId);
}

public class OrderService {
    private final OrderRepository repository;

    // Constructor Injection: explicit, immutable, easy to mock in unit tests
    public OrderService(OrderRepository repository) {
        this.repository = Objects.requireNonNull(repository);
    }

    public void placeOrder(String orderId) {
        repository.save(orderId);
    }
}`,
              explanation:
                "In production, inject PostgresOrderRepository; in unit tests, inject an in-memory FakeOrderRepository.",
            },
            usedInProduction:
              "Spring IoC container, Guice, and manual constructor wiring in machine coding interviews.",
            importantTakeaways: [
              "Always prefer constructor injection over field injection.",
              "DI is the mechanism; Dependency Inversion Principle (DIP) is the design rule.",
            ],
            relatedTopics: [
              { title: "Dependency Inversion vs Dependency Injection", id: "lld-solid-5" },
              { title: "Factory Method Pattern", id: "lld-create-2" },
            ],
          },
        },
      ],
    },
    {
      id: "lld-uml-diagrams",
      title: "UML Diagrams: Class, Sequence, Activity & State Diagrams",
      questions: [
        {
          id: "sd-lld-theory-uml-1",
          question:
            "How do you read and draw UML Class Diagrams (visibility, stereotypes, multiplicity, and arrows) in LLD interviews?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-12-15",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "A **UML Class Diagram** shows the static structure of a system: each box has three compartments (Class Name + Stereotype, Attributes, Methods), prefixed with `+` (public), `-` (private), or `#` (protected), connected by standardized arrows for Inheritance, Implementation, Composition, Aggregation, and Dependency.",
            mentalModel:
              "A Class Diagram is the architectural floor plan of your code — it shows every room (class), its contents (fields/methods), and how rooms connect before you pour concrete (write Java).",
            whatItIs:
              "- **Visibility Symbols:** `+` public, `-` private, `#` protected.\n- **Stereotypes:** `«interface»`, `«abstract»`, `«enum»`.\n- **Arrows:**\n  - Solid line + hollow triangle: `extends` (Inheritance)\n  - Dashed line + hollow triangle: `implements` (Realization)\n  - Solid line + filled diamond: Composition (strong ownership)\n  - Solid line + hollow diamond: Aggregation (weak ownership)\n  - Dashed arrow: Dependency (method-level usage)\n- **Multiplicity:** `1`, `0..1`, `1..*`, `0..*`.",
            whyItExists:
              "Interviewers expect you to sketch or explain classes and their relationships cleanly in 5–10 minutes before jumping into code.",
            codeDemo: {
              language: "java",
              code: `public enum TicketStatus { ACTIVE, PAID }

public interface FeeCalculator {
    double compute(long minutes);
}

public class HourlyFeeCalculator implements FeeCalculator {
    @Override
    public double compute(long minutes) {
        return Math.ceil(minutes / 60.0) * 5.0;
    }
}`,
              explanation:
                "Notice how enum, interface, and implements map directly to UML stereotypes and dashed-triangle arrows.",
            },
            classDiagram: {
              title: "UML Notation Reference Blueprint",
              subtitle: "Click Play to inspect implements, composition, and dependency arrows",
              designPatterns: ["Strategy"],
              classes: [
                {
                  name: "FeeCalculator",
                  stereotype: "interface",
                  description: "Interface contract rendered with «interface» stereotype.",
                  attributes: [],
                  methods: [{ visibility: "+", name: "compute", parameters: "minutes: long", returnType: "double" }],
                },
                {
                  name: "HourlyFeeCalculator",
                  stereotype: "class",
                  description: "Concrete implementation connected via dashed hollow-triangle arrow.",
                  attributes: [{ visibility: "-", name: "ratePerHour", type: "double" }],
                  methods: [{ visibility: "+", name: "compute", parameters: "minutes: long", returnType: "double" }],
                },
                {
                  name: "Ticket",
                  stereotype: "class",
                  description: "Uses FeeCalculator and holds TicketStatus.",
                  attributes: [
                    { visibility: "-", name: "id", type: "String" },
                    { visibility: "-", name: "status", type: "TicketStatus" },
                  ],
                  methods: [{ visibility: "+", name: "close", parameters: "calc: FeeCalculator", returnType: "double" }],
                },
                {
                  name: "TicketStatus",
                  stereotype: "enum",
                  description: "Enumeration of valid ticket lifecycle states.",
                  attributes: [],
                  methods: [],
                },
              ],
              relationships: [
                { from: "HourlyFeeCalculator", to: "FeeCalculator", type: "implements", label: "realizes" },
                { from: "Ticket", to: "TicketStatus", type: "composition", label: "has status", multiplicity: "1" },
                { from: "Ticket", to: "FeeCalculator", type: "dependency", label: "computes fee" },
              ],
            },
            usedInProduction:
              "Design docs (RFCs), whiteboarding interviews, and automated documentation from domain models.",
            importantTakeaways: [
              "Always separate Interfaces («interface») from concrete classes.",
              "Show multiplicity (1, 1..*) on composition and aggregation links.",
            ],
            relatedTopics: [
              { title: "UML Sequence, Activity & State Diagrams", id: "sd-lld-theory-uml-2" },
              { title: "Association, Aggregation & Composition", id: "sd-lld-theory-rel-1" },
            ],
          },
        },
        {
          id: "sd-lld-theory-uml-2",
          question:
            "When should you use UML Sequence, Activity, and State Diagrams alongside a Class Diagram?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-15",
          questionType: "Fundamentals",
          answer: {
            quickAnswer:
              "A Class Diagram shows **static structure**, while **Sequence Diagrams** show time-ordered method calls between objects, **Activity Diagrams** show parallel/branching workflows, and **State Diagrams** show valid lifecycle transitions (e.g., Vending Machine or Order states).",
            mentalModel:
              "Class Diagram = cast of characters; Sequence Diagram = the script of one scene; State Diagram = every mood/phase one character can transition through.",
            whatItIs:
              "- **Sequence Diagram:** Lifelines (objects) + horizontal arrows (synchronous calls, return messages, async events). Ideal for tracing `parkVehicle()` or `bookSeat()`.\n- **Activity Diagram:** Flowcharts with decision diamonds and fork/join bars for parallel steps (e.g., payment + inventory reservation).\n- **State Diagram:** States (`CREATED`, `PAID`, `SHIPPED`, `CANCELLED`) and guarded transitions. Directly maps to the **State Design Pattern**.",
            whyItExists:
              "A Class Diagram alone does not prove your concurrency locking or state transitions are bug-free; walking through a Sequence or State diagram catches race conditions early.",
            flowDiagram: {
              title: "Runtime Sequence: Vehicle Entry -> Spot Allocation -> Ticket",
              steps: [
                { step: 1, title: "EntryGate -> ParkingLot.parkVehicle(v)", desc: "Caller invokes facade entry point" },
                { step: 2, title: "ParkingLot -> Strategy.findSpot(v)", desc: "Polymorphic spot selection" },
                { step: 3, title: "Spot.assignVehicle(v) [synchronized]", desc: "Atomic spot state update" },
                { step: 4, title: "new Ticket(v, spot) -> return", desc: "Ticket issued with entry timestamp" },
              ],
            },
            codeDemo: {
              language: "java",
              code: `// State Diagram transitions enforced in code
public enum OrderState {
    CREATED, PAID, SHIPPED, CANCELLED;

    public boolean canTransitionTo(OrderState next) {
        return switch (this) {
            case CREATED -> next == PAID || next == CANCELLED;
            case PAID -> next == SHIPPED || next == CANCELLED;
            case SHIPPED, CANCELLED -> false;
        };
    }
}`,
              explanation:
                "Encoding your UML State Diagram transitions inside an enum or State pattern prevents illegal transitions like CANCELLED -> SHIPPED.",
            },
            usedInProduction:
              "Payment state machines, checkout sagas, ATM/Vending Machine LLD interviews, and API sequence RFCs.",
            importantTakeaways: [
              "Use Sequence Diagrams to verify object interactions and lock ordering.",
              "Use State Diagrams whenever an entity has >= 3 lifecycle states and guarded transitions.",
            ],
            relatedTopics: [
              { title: "UML Class Diagrams", id: "sd-lld-theory-uml-1" },
              { title: "State Design Pattern", id: "lld-behav-3" },
            ],
          },
        },
      ],
    },
  ],
};
